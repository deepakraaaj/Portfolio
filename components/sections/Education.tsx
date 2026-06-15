"use client";

import React from "react";
import { motion } from "framer-motion";
import { GraduationCap, MapPin, Calendar, Award } from "lucide-react";
import { educationData } from "@/data/portfolio";
import SectionHeading from "../SectionHeading";

export default function Education() {
  return (
    <section className="py-16 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-10"
        >
          <SectionHeading eyebrow="07 / Foundation" title="Education" />

          {/* Education Card */}
          <div className="space-y-6">
            {educationData.map((edu) => (
              <div
                key={edu.institution}
                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 md:p-8 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Info */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                          {edu.institution}
                        </h3>
                        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                          {edu.degree}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400 font-sans pl-1">
                      <span className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-zinc-400" />
                        {edu.location}
                      </span>
                    </div>
                  </div>

                  {/* Metadata: CGPA and Duration */}
                  <div className="flex flex-col sm:flex-row md:flex-col items-start gap-2.5">
                    <div className="flex items-center text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-lg shadow-2xs">
                      <Award className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                      CGPA: {edu.cgpa}
                    </div>

                    <div className="flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" />
                      {edu.duration}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
