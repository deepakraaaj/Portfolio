"use client";

import React, { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import {
  easeIn,
  easeOut,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * Scroll-animated 3D puzzle cube (CSS 3D transforms, no canvas).
 *  - It spins as it passes through the viewport and settles in an isometric
 *    view (white top, green left, red right) when it reaches the middle.
 *  - "3x3" / "4x4": stickers start scrambled and pop to their solved colour
 *    one by one on the way in.
 *  - "mirror": silver pieces of uneven size slide from jumbled offsets into
 *    the aligned, solved shape.
 *
 * Scroll progress is written to one CSS variable (--p) on the cube; every
 * sticker reads it through calc(), so React never re-renders while scrolling.
 */
type Variant = "3x3" | "4x4" | "mirror";
type FaceName = "front" | "back" | "right" | "left" | "top" | "bottom";

/** Cube edge as a share of the container's shorter side, in cqmin. */
const EDGE = 54;
const cq = (fraction: number) => `${(fraction * EDGE).toFixed(3)}cqmin`;

const FACES: FaceName[] = ["front", "back", "right", "left", "top", "bottom"];

const FACE_ROTATION: Record<FaceName, string> = {
  front: "",
  back: "rotateY(180deg)",
  right: "rotateY(90deg)",
  left: "rotateY(-90deg)",
  top: "rotateX(90deg)",
  bottom: "rotateX(-90deg)",
};

// Same scheme as Cube.tsx: white top, green front (left in the iso view), red right.
const SOLVED: Record<FaceName, string> = {
  top: "#f4f4f5",
  front: "#16a34a",
  right: "#dc2626",
  back: "#2563eb",
  left: "#ea580c",
  bottom: "#facc15",
};

// Brushed-silver shading per face for the mirror cube (lighter on top, as in Cube.tsx).
const SILVER: Record<FaceName, string> = {
  top: "linear-gradient(135deg, #f4f4f5, #a1a1aa)",
  front: "linear-gradient(135deg, #d4d4d8, #71717a)",
  right: "linear-gradient(225deg, #a1a1aa, #52525b)",
  back: "linear-gradient(135deg, #a1a1aa, #52525b)",
  left: "linear-gradient(225deg, #d4d4d8, #71717a)",
  bottom: "linear-gradient(135deg, #a1a1aa, #3f3f46)",
};

/*
 * Mirror cube cuts in cube space (0..1): x left->right, y top->bottom,
 * z back->front. They match Cube.tsx's MIRROR constant: top.u = X,
 * left.v / right.v = Y, top.v / right.u = Z (measured from the back).
 */
const MX = [0, 0.22, 0.6, 1];
const MY = [0, 0.42, 0.8, 1];
const MZ = [0, 0.3, 0.72, 1];
const flip = (cuts: number[]) => cuts.map((c) => 1 - c).reverse();

/** Each face's cuts along its own u (screen right) and v (screen down), so opposite faces agree. */
const MIRROR_CUTS: Record<FaceName, [number[], number[]]> = {
  front: [MX, MY],
  back: [flip(MX), MY],
  right: [flip(MZ), MY],
  left: [MZ, MY],
  top: [MX, MZ],
  bottom: [MX, flip(MZ)],
};

type Sticker = {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  solved: string;
  scrambled: string;
  /** Scroll progress at which this sticker solves. */
  t: number;
  /** Mirror only: jumbled offset (fraction of edge) and tilt (deg). */
  dx: number;
  dy: number;
  rot: number;
};

/** Small deterministic PRNG, so server and client render the same scramble. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const even = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

// Solving happens between these progress values; 0.5 is "centred in the viewport".
const SOLVE_FROM = 0.16;
const SOLVE_TO = 0.44;

function buildStickers(variant: Variant): Record<FaceName, Sticker[]> {
  const rand = mulberry32(variant === "3x3" ? 3303 : variant === "4x4" ? 4404 : 9909);
  const n = variant === "4x4" ? 4 : 3;
  const faces = {} as Record<FaceName, Sticker[]>;

  for (const face of FACES) {
    const [cu, cv] = variant === "mirror" ? MIRROR_CUTS[face] : [even(n), even(n)];
    faces[face] = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        faces[face].push({
          u0: cu[i],
          u1: cu[i + 1],
          v0: cv[j],
          v1: cv[j + 1],
          solved: SOLVED[face],
          scrambled: SOLVED[face],
          t: -1,
          dx: (rand() - 0.5) * 0.16,
          dy: (rand() - 0.5) * 0.16,
          rot: (rand() - 0.5) * 24,
        });
      }
    }
  }

  // On a 3x3 the centres never move, so they start (and stay) solved.
  const movable = FACES.flatMap((f) =>
    faces[f].filter((_, idx) => !(variant === "3x3" && idx === 4))
  );

  // Scramble: a shuffle of the real colour pool, so colour counts stay correct.
  if (variant !== "mirror") {
    const pool = shuffle(movable.map((s) => s.solved), rand);
    movable.forEach((s, k) => (s.scrambled = pool[k]));
  }

  // Stagger: each piece gets its own moment to solve, in a seeded random order.
  shuffle(movable, rand).forEach((s, k) => {
    s.t = SOLVE_FROM + ((SOLVE_TO - SOLVE_FROM) * k) / Math.max(1, movable.length - 1);
  });

  return faces;
}

const STICKERS: Record<Variant, Record<FaceName, Sticker[]>> = {
  "3x3": buildStickers("3x3"),
  "4x4": buildStickers("4x4"),
  mirror: buildStickers("mirror"),
};

const ISO = "rotateX(-35.26deg) rotateY(-45deg)";

const noopSubscribe = () => () => {};

export default function Cube3D({
  variant,
  title,
  className,
}: {
  variant: Variant;
  title: string;
  className?: string;
}) {
  // The server can't know the visitor's motion preference, so it always renders the
  // animated cube. Only honour reduced motion after hydration, so the first client
  // render matches the server HTML.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const prefersReduced = useReducedMotion() ?? false;
  const reduce = hydrated && prefersReduced;
  const rootRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const lastP = useRef(-1);

  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start end", "end start"] });

  // About 1.25 turns on Y and a gentle tilt on X, holding the iso view around the centre.
  const stops = [0, 0.45, 0.55, 1];
  const ease = [easeOut, (t: number) => t, easeIn];
  const rotY = useTransform(scrollYProgress, stops, [-405, -45, -45, 45], { ease });
  const rotX = useTransform(scrollYProgress, stops, [18, -35.26, -35.26, -16], { ease });
  const spin = useMotionTemplate`rotateX(${rotX}deg) rotateY(${rotY}deg)`;

  const writeProgress = (v: number) => {
    // Quantised, so the sticker styles only recalc when progress really moves.
    const p = Math.round(Math.min(Math.max(v, 0), 1) * 400) / 400;
    if (p === lastP.current) return;
    lastP.current = p;
    cubeRef.current?.style.setProperty("--p", String(p));
  };
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!reduce) writeProgress(v);
  });
  useEffect(() => {
    if (!reduce) writeProgress(scrollYProgress.get());
  }, [reduce, scrollYProgress]);

  const gap = variant === "4x4" ? 0.022 : variant === "mirror" ? 0.02 : 0.028;
  const radius = cq(variant === "mirror" ? 0.02 : 0.035);
  const faces = STICKERS[variant];

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={title}
      className={`relative ${className ?? ""}`}
      style={{ containerType: "size" }}
    >
      <div aria-hidden="true" className="absolute inset-0" style={{ perspective: cq(6.5) }}>
        <motion.div
          ref={cubeRef}
          className="absolute"
          style={{
            width: cq(1),
            height: cq(1),
            left: `calc(50% - ${cq(0.5)})`,
            top: `calc(50% - ${cq(0.5)})`,
            transformStyle: "preserve-3d",
            transform: reduce ? ISO : spin,
            willChange: reduce ? undefined : "transform",
          }}
        >
          {FACES.map((face) => (
            <div
              key={face}
              className="absolute inset-0 bg-[#18181b] ring-1 ring-black/30 dark:ring-white/10"
              style={{
                transform: `${FACE_ROTATION[face]} translateZ(${cq(0.5)})`,
                backfaceVisibility: "hidden",
                borderRadius: cq(0.03),
              }}
            >
              {faces[face].map((s, k) =>
                variant === "mirror" ? (
                  <MirrorPiece key={k} s={s} face={face} gap={gap} radius={radius} still={reduce} />
                ) : (
                  <ColourSticker key={k} s={s} gap={gap} radius={radius} still={reduce} />
                )
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function box(s: Sticker, gap: number, radius: string): CSSProperties {
  return {
    position: "absolute",
    left: `${(s.u0 + gap) * 100}%`,
    top: `${(s.v0 + gap) * 100}%`,
    width: `${(s.u1 - s.u0 - gap * 2) * 100}%`,
    height: `${(s.v1 - s.v0 - gap * 2) * 100}%`,
    borderRadius: radius,
  };
}

/** Scrambled colour underneath; the solved colour scales in once --p passes --t. */
function ColourSticker({ s, gap, radius, still }: { s: Sticker; gap: number; radius: string; still: boolean }) {
  if (still || s.scrambled === s.solved) {
    return <span style={{ ...box(s, gap, radius), background: s.solved }} />;
  }
  return (
    <span
      style={{ ...box(s, gap, radius), background: s.scrambled, overflow: "hidden", "--t": s.t } as CSSProperties}
    >
      <span
        style={{
          position: "absolute",
          inset: 0,
          background: s.solved,
          transform: "scale(clamp(0, calc((var(--p, 0) - var(--t)) * 40), 1))",
        }}
      />
    </span>
  );
}

/** Uneven silver piece; --k goes 1 -> 0 (jumbled -> aligned) as --p passes --t. */
function MirrorPiece({
  s,
  face,
  gap,
  radius,
  still,
}: {
  s: Sticker;
  face: FaceName;
  gap: number;
  radius: string;
  still: boolean;
}) {
  const style: CSSProperties = { ...box(s, gap, radius), background: SILVER[face] };
  if (still) return <span style={style} />;
  return (
    <span
      style={
        {
          ...style,
          "--t": s.t,
          "--k": "clamp(0, calc((var(--t) - var(--p, 0)) * 10), 1)",
          transform: `translate(calc(var(--k) * ${cq(s.dx)}), calc(var(--k) * ${cq(s.dy)})) rotate(calc(var(--k) * ${s.rot.toFixed(2)}deg))`,
        } as CSSProperties
      }
    />
  );
}
