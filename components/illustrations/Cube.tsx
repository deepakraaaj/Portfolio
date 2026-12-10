import React from "react";

/**
 * Isometric puzzle-cube illustration, drawn in its solved state.
 *  - "3x3" / "4x4": standard stickered cube (white top, green left, red right).
 *  - "mirror": a 3x3 mirror cube, one metallic colour with uneven block sizes,
 *    which is what makes it a shape puzzle instead of a colour puzzle.
 */
type Variant = "3x3" | "4x4" | "mirror";

// Isometric axes for a cube of edge 1 (y points down in SVG).
const C = Math.cos(Math.PI / 6);
const X = [C, 0.5];
const Y = [-C, 0.5];
const Z = [0, 1];

type Face = {
  origin: number[];
  u: number[];
  v: number[];
  fill: string;
  /** Cut positions along u and v, from 0 to 1. */
  cutsU: number[];
  cutsV: number[];
};

const even = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

// Mirror cube: the uneven cuts on each visible face (a classic 3x3 mirror layout).
const MIRROR = {
  top: { u: [0, 0.22, 0.6, 1], v: [0, 0.3, 0.72, 1] },
  left: { u: [0, 0.22, 0.6, 1], v: [0, 0.42, 0.8, 1] },
  right: { u: [0, 0.3, 0.72, 1], v: [0, 0.42, 0.8, 1] },
};

function faces(variant: Variant, id: string): Face[] {
  const O = [0, 0];
  // Cuts line up across shared edges: top.u = left.u (X), top.v = right.u (Y), left.v = right.v (Z).
  if (variant === "mirror") {
    return [
      { origin: O, u: X, v: Y, fill: `url(#${id}-top)`, cutsU: MIRROR.top.u, cutsV: MIRROR.top.v },
      { origin: Y, u: X, v: Z, fill: `url(#${id}-left)`, cutsU: MIRROR.left.u, cutsV: MIRROR.left.v },
      { origin: X, u: Y, v: Z, fill: `url(#${id}-right)`, cutsU: MIRROR.right.u, cutsV: MIRROR.right.v },
    ];
  }
  const n = variant === "3x3" ? 3 : 4;
  return [
    { origin: O, u: X, v: Y, fill: "#f4f4f5", cutsU: even(n), cutsV: even(n) },
    { origin: Y, u: X, v: Z, fill: "#16a34a", cutsU: even(n), cutsV: even(n) },
    { origin: X, u: Y, v: Z, fill: "#dc2626", cutsU: even(n), cutsV: even(n) },
  ];
}

export default function Cube({
  variant,
  className,
  title,
}: {
  variant: Variant;
  className?: string;
  title: string;
}) {
  const id = `cube-${variant}`;
  const gap = variant === "4x4" ? 0.022 : 0.028;
  const radius = variant === "mirror" ? 0.02 : 0.035;

  return (
    <svg viewBox="-1.02 -0.06 2.04 2.12" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f4f5" />
          <stop offset="1" stopColor="#a1a1aa" />
        </linearGradient>
        <linearGradient id={`${id}-left`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d4d4d8" />
          <stop offset="1" stopColor="#71717a" />
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a1a1aa" />
          <stop offset="1" stopColor="#52525b" />
        </linearGradient>
      </defs>

      {/* Black body of the cube, visible through the gaps between pieces */}
      <polygon
        points={[
          [0, 0], [C, 0.5], [C, 1.5], [0, 2], [-C, 1.5], [-C, 0.5],
        ].map((p) => p.join(",")).join(" ")}
        fill="#18181b"
      />

      {faces(variant, id).map((f, fi) => (
        <g
          key={fi}
          transform={`matrix(${f.u[0]} ${f.u[1]} ${f.v[0]} ${f.v[1]} ${f.origin[0]} ${f.origin[1]})`}
        >
          {f.cutsU.slice(0, -1).map((u0, i) =>
            f.cutsV.slice(0, -1).map((v0, j) => {
              const u1 = f.cutsU[i + 1];
              const v1 = f.cutsV[j + 1];
              return (
                <rect
                  key={`${i}-${j}`}
                  x={u0 + gap}
                  y={v0 + gap}
                  width={u1 - u0 - gap * 2}
                  height={v1 - v0 - gap * 2}
                  rx={radius}
                  fill={f.fill}
                />
              );
            })
          )}
        </g>
      ))}
    </svg>
  );
}
