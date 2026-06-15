"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sliders, Network, ShieldCheck, AlertCircle, Boxes, Gauge } from "lucide-react";
import { aiEngineeringApproach } from "@/data/portfolio";
import SectionHeading from "../SectionHeading";

const getApproachIcon = (title: string) => {
  switch (title) {
    case "Context Design":
      return <Sliders className="w-5 h-5 text-indigo-500" />;
    case "Workflow Orchestration":
      return <Network className="w-5 h-5 text-indigo-500" />;
    case "Validation":
      return <ShieldCheck className="w-5 h-5 text-indigo-500" />;
    case "Error Handling":
      return <AlertCircle className="w-5 h-5 text-indigo-500" />;
    case "Integration":
      return <Boxes className="w-5 h-5 text-indigo-500" />;
    default:
      return <Gauge className="w-5 h-5 text-indigo-500" />;
  }
};

export default function AiThinking() {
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
          <SectionHeading
            eyebrow="05 / Craft"
            title="AI Engineering Approach"
            description={aiEngineeringApproach.intro}
          />

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aiEngineeringApproach.cards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 hover:border-indigo-300 dark:hover:border-indigo-700/60 hover:shadow-sm transition-all duration-300"
              >
                <div className="flex items-center space-x-3 mb-3">
                  {getApproachIcon(card.title)}
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                    {card.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {card.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
