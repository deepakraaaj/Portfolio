"use client";

import React, { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

const COLOR = "#7dd3fc";

type TraceSceneProps = {
  compact?: boolean;
};

function TraceScene({ compact = false }: TraceSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const glowId = `trace-glow-${uid}`;
  const bloomId = `trace-bloom-${uid}`;
  const dotId = `trace-dot-${uid}`;
  const lineId = `trace-line-${uid}`;

  const entries = compact ? [4, 22, 42, 62, 80] : [-210, 5, 205, 735, 920];
  const join = compact ? { x: 104, y: 42 } : { x: 470, y: 470 };
  const end = compact ? { x: 390, y: 42 } : { x: 1440, y: 470 };

  const pathFor = (y: number) =>
    compact
      ? `M -8 ${y} C 34 ${y}, 68 ${join.y}, ${join.x} ${join.y}`
      : `M -12 ${y} C 76 ${y + (join.y - y) * 0.58}, 238 ${join.y}, ${join.x} ${join.y}`;

  const trunkPath = compact
    ? `M ${join.x} ${join.y} L ${end.x} ${end.y}`
    : `M ${join.x} ${join.y} L ${end.x} ${end.y}`;

  // Animating SVG pathLength makes browsers implement the reveal with a
  // dash-array. Chromium can fragment those dashes when a blur filter is
  // applied, producing stray cyan marks around the path. A soft fade keeps
  // the entrance polished while the moving pulses provide directional flow.
  const reveal = (delay: number) =>
    prefersReducedMotion
      ? undefined
      : {
          initial: { opacity: 0 },
          animate: { opacity: 0.82 },
          transition: { duration: 0.9, delay, ease: "easeOut" as const },
        };

  return (
    <svg
      className="h-full w-full overflow-visible"
      viewBox={compact ? "0 0 390 84" : "0 0 1440 620"}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={glowId} x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation={compact ? "2" : "3"} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={bloomId} x="-300%" y="-300%" width="600%" height="600%">
          <feGaussianBlur stdDeviation={compact ? "7" : "12"} />
        </filter>
        <radialGradient id={dotId}>
          <stop offset="0" stopColor="#e0f2fe" stopOpacity="1" />
          <stop offset="0.35" stopColor={COLOR} stopOpacity="0.9" />
          <stop offset="1" stopColor={COLOR} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={lineId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={COLOR} stopOpacity="0.32" />
          <stop offset={compact ? "26%" : "20%"} stopColor="#bae6fd" stopOpacity="0.96" />
          <stop offset="58%" stopColor={COLOR} stopOpacity="0.68" />
          <stop offset="100%" stopColor={COLOR} stopOpacity="0.24" />
        </linearGradient>
      </defs>

      <circle
        cx={join.x}
        cy={join.y}
        r={compact ? 18 : 34}
        fill={COLOR}
        opacity="0.16"
        filter={`url(#${bloomId})`}
      />

      <g fill="none" strokeLinecap="round">
        {entries.map((y, index) => (
          <React.Fragment key={y}>
            {compact && <path d={pathFor(y)} stroke={COLOR} strokeWidth="3" opacity="0.045" />}
            <motion.path
              d={pathFor(y)}
              stroke={`url(#${lineId})`}
              strokeWidth={compact ? 0.7 : 0.9}
              opacity={prefersReducedMotion ? 0.82 : undefined}
              filter={compact ? `url(#${glowId})` : undefined}
              {...reveal(index * 0.16)}
            />
          </React.Fragment>
        ))}
        {compact && <path d={trunkPath} stroke={COLOR} strokeWidth="3" opacity="0.045" />}
        {!compact && <path d={trunkPath} stroke="#7dd3fc" strokeWidth="0.9" opacity="0.72" />}
        <motion.path
          d={trunkPath}
          stroke={`url(#${lineId})`}
          strokeWidth={compact ? 0.7 : 0.9}
          opacity={prefersReducedMotion ? 0.82 : undefined}
          filter={compact ? `url(#${glowId})` : undefined}
          {...reveal(0.9)}
        />
      </g>

      {entries.map((y, index) => (
        <motion.circle
          key={y}
          cx="0"
          cy={y}
          r={compact ? 1.8 : 2.5}
          fill={COLOR}
          initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0 }}
          animate={{ opacity: 0.75, scale: 1 }}
          transition={{ delay: index * 0.08, duration: 0.35 }}
        />
      ))}
      <motion.circle
        cx={join.x}
        cy={join.y}
        r={compact ? 3 : 4}
        fill="#bae6fd"
        filter={`url(#${glowId})`}
        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.92, duration: 0.4 }}
      />

      {!compact && [690, 940, 1190].map((x) => (
        <g key={x}>
          <motion.circle
            cx={x}
            cy={join.y}
            r="24"
            fill={COLOR}
            filter={`url(#${bloomId})`}
            animate={prefersReducedMotion ? { opacity: 0.06 } : { opacity: [0.04, 0.075, 0.04] }}
            transition={{ duration: 4.8, repeat: Infinity, delay: 1.15 + x / 850, ease: "easeInOut" }}
          />
          <circle cx={x} cy={join.y} r="5" fill={COLOR} opacity="0.16" />
          <circle cx={x} cy={join.y} r="2.8" fill="#bae6fd" opacity="1" />
        </g>
      ))}

      {!prefersReducedMotion &&
        entries.slice(0, compact ? entries.length : 3).map((y, index) => (
          <circle key={`pulse-${y}`} r={compact ? 4 : 6} fill={`url(#${dotId})`}>
            <animateMotion
              dur={`${6.5 + index * 0.7}s`}
              begin={`${0.65 + index * 0.55}s`}
              repeatCount="indefinite"
              path={pathFor(y)}
            />
          </circle>
        ))}
      {!prefersReducedMotion && (
        <circle r={compact ? 4 : 6} fill={`url(#${dotId})`}>
          <animateMotion dur={compact ? "3.6s" : "8s"} begin="1.15s" repeatCount="indefinite" path={trunkPath} />
        </circle>
      )}
    </svg>
  );
}

export default function TraceLines() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
      {/* The wide composition converges in the negative space below the
          actions, echoing the calm, low trace line in the reference. */}
      <div className="relative hidden h-[620px] sm:block opacity-75 dark:opacity-95">
        <TraceScene />
      </div>

      {/* Phones get a shallow trace band between the navbar and intro. It is
          intentionally independent of the variable-height content below. */}
      <div className="block h-[84px] sm:hidden opacity-65 dark:opacity-80">
        <TraceScene compact />
      </div>
    </div>
  );
}
