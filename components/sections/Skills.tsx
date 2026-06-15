"use client";

import React from "react";
import { motion } from "framer-motion";
import { Cpu, Box, Wrench, ShieldAlert } from "lucide-react";
import { skillGroups } from "@/data/portfolio";
import SectionHeading from "../SectionHeading";

// Map categories to appropriate professional icons
const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Technical Skills":
      return <Cpu className="w-5 h-5 text-indigo-500" />;
    case "Frameworks":
      return <Box className="w-5 h-5 text-indigo-500" />;
    case "Tools":
      return <Wrench className="w-5 h-5 text-indigo-500" />;
    default:
      return <ShieldAlert className="w-5 h-5 text-indigo-500" />;
  }
};

export default function Skills() {
  return (
    <section id="skills" className="py-16 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-10"
        >
          <SectionHeading
            eyebrow="01 / Toolkit"
            title="Skills & Expertise"
            description="The languages, frameworks, and tools I reach for to take an idea from requirement to running system."
          />

          {/* Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skillGroups.map((group, i) => (
              <motion.div
                key={group.category}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 transition-all duration-300 hover:border-indigo-300 dark:hover:border-indigo-700/60 hover:shadow-sm"
              >
                <div className="flex items-center space-x-2.5 mb-4">
                  {getCategoryIcon(group.category)}
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 font-mono">
                    {group.category}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-md transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
