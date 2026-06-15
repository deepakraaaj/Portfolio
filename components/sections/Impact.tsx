"use client";

import React from "react";
import { motion } from "framer-motion";
import { impactMetrics } from "@/data/portfolio";
import CountUp from "../CountUp";

/**
 * A tight band of animated numbers right after the summary. Recruiters scan
 * for signal — concrete, honest numbers (systems shipped, deployments, speed)
 * give them that signal in under a second.
 */
export default function Impact() {
  return (
    <section className="py-14 bg-white dark:bg-zinc-950 border-b border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-200/60 dark:bg-zinc-800/60">
          {impactMetrics.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="bg-white dark:bg-zinc-950 p-6 md:p-8 flex flex-col gap-2 group"
            >
              <div className="text-3xl md:text-5xl font-extrabold font-mono tracking-tight bg-linear-to-br from-indigo-600 to-violet-500 dark:from-indigo-400 dark:to-violet-300 bg-clip-text text-transparent">
                <CountUp to={metric.value} suffix={metric.suffix} />
              </div>
              <div className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 leading-snug font-sans">
                {metric.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
