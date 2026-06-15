"use client";

import React from "react";
import { motion } from "framer-motion";
import { BadgeCheck } from "lucide-react";
import { certificationsData } from "@/data/portfolio";
import SectionHeading from "../SectionHeading";

export default function Certifications() {
  return (
    <section className="py-16 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-10"
        >
          <SectionHeading
            eyebrow="06 / Credentials"
            title="Certifications"
            description="Continuous learning across ML, engineering, and full-stack development."
          />

          {/* List/Grid of Certifications */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {certificationsData.map((cert, i) => (
              <motion.div
                key={cert.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex items-center space-x-4 hover:border-indigo-300 dark:hover:border-indigo-700/60 hover:shadow-sm transition-all duration-300"
              >
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                  <BadgeCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                    {cert.title}
                  </h3>
                  {cert.issuer && (
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 font-sans">
                      by {cert.issuer}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
