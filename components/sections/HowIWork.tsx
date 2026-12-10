"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { caseStudies } from "@/data/caseStudies";
import SectionHeading from "../SectionHeading";

/**
 * Each principle points at the case-study lines that show it in practice.
 * `step` is an index into that study's `approach` array, so the example text
 * always comes straight from data/caseStudies.ts. Ordered by where it happens
 * in a project: before building, while building, on the output, after launch.
 */
const principles: {
  line: string;
  examples: { id: string; step: number }[];
}[] = [
  {
    line: "Before I build, I go and talk to the people who will use it.",
    examples: [
      { id: "rfid-weapon-tracking", step: 0 },
      { id: "erpnext-manufacturing", step: 1 },
    ],
  },
  {
    line: "I build for the conditions the software will actually run in.",
    examples: [{ id: "rfid-weapon-tracking", step: 1 }],
  },
  {
    line: "If an LLM's output can do damage, it gets checked before it runs.",
    examples: [
      { id: "ai-chat-voice", step: 2 },
      { id: "ai-chat-voice", step: 3 },
    ],
  },
  {
    line: "A result should end in a decision someone can act on.",
    examples: [{ id: "journey-risk", step: 1 }],
  },
  {
    line: "Go-live isn't the end. I stay and fix what users run into.",
    examples: [{ id: "erpnext-manufacturing", step: 3 }],
  },
];

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:focus-visible:outline-indigo-400";

export default function HowIWork() {
  const reduce = useReducedMotion();

  const rows = principles.map((p) => ({
    line: p.line,
    examples: p.examples.flatMap(({ id, step }) => {
      const study = caseStudies.find((s) => s.id === id);
      const text = study?.approach[step];
      return study && text ? [{ id, title: study.title, client: study.client, text }] : [];
    }),
  }));

  return (
    <section
      id="approach"
      className="py-16 sm:py-20 bg-white dark:bg-zinc-950 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Approach"
          title="How I work"
          description="A few things I do on every project, and where each one came from."
        />

        <ol className="mt-12 border-b border-zinc-200 dark:border-zinc-800">
          {rows.map((row, i) => (
            <motion.li
              key={row.line}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.05 }}
              className="grid grid-cols-[2rem_1fr] sm:grid-cols-[3rem_1fr] md:grid-cols-[3rem_minmax(0,5fr)_minmax(0,6fr)] gap-x-3 sm:gap-x-4 md:gap-x-10 gap-y-4 border-t border-zinc-200 dark:border-zinc-800 py-7 sm:py-9"
            >
              <span
                aria-hidden="true"
                className="pt-1 font-mono text-sm tabular-nums text-indigo-600 dark:text-indigo-400"
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <p className="text-lg sm:text-xl md:text-[1.375rem] font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50 text-balance">
                {row.line}
              </p>

              <div className="col-start-2 md:col-start-3 space-y-4">
                {row.examples.map((ex, j) => (
                  <div key={`${ex.id}-${j}`}>
                    {(j === 0 || row.examples[j - 1].id !== ex.id) && (
                      <>
                        <a
                          href={`#${ex.id}`}
                          className={`text-sm font-medium text-zinc-700 dark:text-zinc-300 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 hover:text-indigo-600 hover:decoration-indigo-400 dark:hover:text-indigo-400 transition-colors ${focusRing}`}
                        >
                          {ex.title}
                        </a>
                        <span className="block text-xs text-zinc-500 mt-0.5">
                          {ex.client}
                        </span>
                      </>
                    )}
                    <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-prose">
                      {ex.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
