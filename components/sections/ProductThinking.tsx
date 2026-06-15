"use client";

import React from "react";
import { motion } from "framer-motion";
import { GitBranch } from "lucide-react";
import RoughProductThinking from "../illustrations/RoughProductThinking";
import SectionHeading from "../SectionHeading";

export default function ProductThinking() {
  return (
    <section id="approach" className="py-16 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-10"
        >
          <SectionHeading
            eyebrow="04 / Method"
            title="How I Build Products"
            description="Good engineering starts with understanding the human problem. Here's the loop I run on every build."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Descriptive text */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
                <GitBranch className="w-5 h-5" />
                <span className="text-xs font-semibold tracking-wider font-mono uppercase">
                  Engineering Workflow
                </span>
              </div>
              
              <p className="text-zinc-700 dark:text-zinc-300 text-base leading-relaxed font-sans">
                Product engineering requires a structured, logical methodology. I focus on translating real-world operational problems into systematic, step-by-step software workflows. 
              </p>
              
              <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed font-sans">
                By understanding requirements first, mapping out structural flows, and continuously validating edge cases, I ensure the solutions delivered are robust, maintainable, and aligned with user expectations.
              </p>
            </div>

            {/* Right Column: Hand-drawn diagram */}
            <div className="lg:col-span-7">
              <RoughProductThinking />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
