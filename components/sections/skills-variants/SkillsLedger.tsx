"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { skillGroups } from "@/data/portfolio";
import { caseStudies } from "@/data/caseStudies";
import SectionHeading from "../../SectionHeading";

/**
 * Which project each capability's proof line comes from. Keyed by category;
 * a category missing here simply renders without a project reference.
 */
const PROOF_PROJECT: Record<string, string> = {
  "LLMs & NL2SQL": "ai-chat-voice",
  "Backend & Databases": "journey-risk",
  "ERPNext": "erpnext-manufacturing",
  "Frontend & Mobile": "rfid-weapon-tracking",
  "Cloud & Deployment": "crowd-monitoring",
};

/** "Name: Subtitle" or "Name - Subtitle" -> "Name" */
const shortTitle = (title: string) => title.split(/ - |: /)[0];

function projectFor(category: string) {
  const id = PROOF_PROJECT[category];
  return id ? caseStudies.find((p) => p.id === id) : undefined;
}

function Stack({ core, items }: { core: string[]; items: string[] }) {
  const all = [
    ...core.map((name) => ({ name, core: true })),
    ...items.map((name) => ({ name, core: false })),
  ];
  return (
    <p className="font-mono text-[13px] leading-7">
      {all.map((s, i) => (
        <React.Fragment key={s.name}>
          {i > 0 && (
            <span aria-hidden className="text-zinc-300 dark:text-zinc-700">
              {" / "}
            </span>
          )}
          <span
            className={
              s.core
                ? "font-semibold text-zinc-900 dark:text-zinc-100"
                : "text-zinc-500 dark:text-zinc-400"
            }
          >
            {s.name}
          </span>
        </React.Fragment>
      ))}
    </p>
  );
}

export default function SkillsLedger() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="skills" className="py-16 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeading
          eyebrow="Toolkit"
          title="Stack, with receipts"
          description="Each line is a capability, the tools behind it, and the project where it shipped."
        />

        <motion.dl
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="border-b border-zinc-200 dark:border-zinc-800"
        >
          {skillGroups.map((group) => {
            const project = projectFor(group.category);
            return (
              <div
                key={group.category}
                className="grid grid-cols-1 gap-x-10 gap-y-3 border-t border-zinc-200 dark:border-zinc-800 py-7 md:grid-cols-12"
              >
                <dt className="md:col-span-3 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {group.category}
                </dt>

                <dd className="md:col-span-5">
                  <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 max-w-prose">
                    {group.proof}
                  </p>
                  {project && (
                    <a
                      href={`#${project.id}`}
                      className="mt-2 inline-block text-sm text-zinc-500 dark:text-zinc-400 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 transition-colors hover:text-indigo-600 hover:decoration-indigo-400 dark:hover:text-indigo-400 dark:hover:decoration-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 rounded-sm"
                    >
                      {shortTitle(project.title)}
                    </a>
                  )}
                </dd>

                <dd className="md:col-span-4">
                  <Stack core={group.core} items={group.items} />
                </dd>
              </div>
            );
          })}
        </motion.dl>
      </div>
    </section>
  );
}
