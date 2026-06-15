"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/**
 * A thin gradient progress bar pinned to the very top of the viewport that
 * fills as the visitor scrolls — a small, constant signal of "how much story
 * is left" that recruiters subconsciously appreciate.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[60] h-0.5 origin-left bg-linear-to-r from-indigo-500 via-violet-500 to-emerald-400"
    />
  );
}
