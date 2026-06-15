"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

interface CountUpProps {
  to: number;
  suffix?: string;
  duration?: number;
}

/**
 * Counts up from 0 to `to` the first time it scrolls into view. Numbers that
 * animate read as "achievements" rather than static facts — it gives the
 * impact strip a beat of motion without being gimmicky. Honors reduced-motion.
 */
export default function CountUp({ to, suffix = "", duration = 1.4 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, {
    duration: duration * 1000,
    bounce: 0,
  });

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion) {
      setDisplay(to);
      return;
    }
    motionValue.set(to);
  }, [inView, to, prefersReducedMotion, motionValue]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
