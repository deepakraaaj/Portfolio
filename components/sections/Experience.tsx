"use client";

import React from "react";
import { motion } from "framer-motion";
import { Briefcase, Calendar } from "lucide-react";
import { experienceData } from "@/data/portfolio";
import SectionHeading from "../SectionHeading";

export default function Experience() {
  return (
    <section id="experience" className="py-16 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-10"
        >
          <SectionHeading
            eyebrow="02 / Journey"
            title="Professional Experience"
            description="Where I've been building, and the kind of problems I've owned end-to-end."
          />

          {/* Timeline */}
          <div className="relative border-l border-zinc-300 dark:border-zinc-800 ml-4 md:ml-6 space-y-12">
            {experienceData.map((exp, index) => (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative pl-8 md:pl-10"
              >
                {/* Timeline Dot */}
                <span className="absolute -left-[11px] top-1.5 flex items-center justify-center w-5 h-5 rounded-full bg-white dark:bg-zinc-950 border border-indigo-600 dark:border-indigo-500 ring-4 ring-zinc-50 dark:ring-zinc-900/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-500" />
                </span>

                {/* Experience Card */}
                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 md:p-8 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                        {exp.role}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-1 text-sm text-zinc-500 dark:text-zinc-400 font-sans">
                        <span className="flex items-center">
                          <Briefcase className="w-4 h-4 mr-1.5 text-zinc-400" />
                          {exp.company}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1 rounded-md border border-indigo-100 dark:border-indigo-900/50 w-fit">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" />
                      {exp.duration}
                    </div>
                  </div>

                  <p className="text-zinc-600 dark:text-zinc-300 text-sm md:text-base leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
