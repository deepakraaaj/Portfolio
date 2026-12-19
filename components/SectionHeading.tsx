"use client";

import React from "react";
import { motion } from "framer-motion";

interface SectionHeadingProps {
  /** Small uppercase label above the title, e.g. "03 / Work". */
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional id on the title, for aria-labelledby on the section. */
  titleId?: string;
}

/**
 * One consistent heading treatment for every section: a mono eyebrow, a bold
 * title, and an animated gradient underline that draws itself in on scroll.
 * Consistency here is what makes a portfolio feel "designed" rather than
 * assembled.
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  titleId,
}: SectionHeadingProps) {
  return (
    <div className="text-center md:text-left">
      <span className="text-xs font-bold font-mono tracking-[0.2em] text-indigo-600 dark:text-indigo-400 uppercase">
        {eyebrow}
      </span>
      <h2 id={titleId} className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 font-mono">
        {title}
      </h2>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="h-1 w-16 origin-left bg-linear-to-r from-indigo-600 to-violet-500 dark:from-indigo-500 dark:to-violet-400 mt-3 mx-auto md:mx-0 rounded-full"
      />
      {description && (
        <p className="mt-4 text-sm sm:text-base text-zinc-500 dark:text-zinc-400 font-sans max-w-2xl mx-auto md:mx-0 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
