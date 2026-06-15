"use client";

import React from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";
import { profileData } from "@/data/portfolio";
import RoughHeroWorkflow from "../illustrations/RoughHeroWorkflow";

export default function Summary() {
  return (
    <section id="about" className="py-16 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          <div className="flex items-center space-x-2 text-zinc-400 dark:text-zinc-500">
            <Terminal className="w-5 h-5 font-mono" />
            <span className="text-xs font-semibold tracking-wider font-mono uppercase">
              Profile Summary
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-6 md:p-8 shadow-xs relative overflow-hidden">
            {/* Design accents */}
            <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600 dark:bg-indigo-500" />
            
            <p className="text-zinc-800 dark:text-zinc-200 text-base md:text-lg leading-relaxed font-sans">
              {profileData.summary}
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="text-left text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 font-mono uppercase">
              Product Delivery Workflow
            </div>
            <RoughHeroWorkflow />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
