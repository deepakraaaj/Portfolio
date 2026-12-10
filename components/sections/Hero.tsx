"use client";

import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { ArrowDown, Download, Mail } from "lucide-react";
import { profileData } from "@/data/portfolio";

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

/** Real, checkable numbers. Each one maps to a story in the Journey section. */
const proof = [
  {
    figure: "700",
    unit: "employees",
    detail: "on the ERPNext system I led from scratch to go-live, across 4 factory units",
  },
  {
    figure: "<1",
    unit: "week",
    detail: "to build RFID weapon tracking solo for a defence camp, deployed on-site",
  },
  {
    figure: "2",
    unit: "stations",
    detail: "railway stations ran my crowd monitoring backend during a major 2025 event",
  },
  {
    figure: "26,000",
    unit: "tank trucks",
    detail: "covered by the journey risk platform I am building now for a national fuel company",
    current: true,
  },
];

const quietLink =
  "inline-flex items-center gap-1.5 rounded-sm text-sm text-zinc-600 underline-offset-4 transition-colors hover:text-zinc-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:text-zinc-100";

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  return (
    // reducedMotion="user" drops the slide for people who ask for less motion.
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="hero-name"
        className="relative w-full bg-white pt-20 pb-16 transition-colors duration-300 dark:bg-zinc-950 sm:pt-28 md:pb-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* The headline: where the work has actually run. */}
          <motion.p
            {...enter(0)}
            className="max-w-[18ch] text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance text-zinc-900 dark:text-zinc-50 sm:text-5xl md:text-6xl lg:text-[4.5rem]"
          >
            I&rsquo;ve shipped software to a defence camp, a national railway network and a factory floor.
          </motion.p>

          {/* Name and title: secondary to the headline, but unmistakable. */}
          <motion.div {...enter(0.12)} className="mt-10 border-l-2 border-indigo-600 pl-4 dark:border-indigo-400 sm:mt-12 sm:pl-5">
            <h1 id="hero-name" className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
              {profileData.name}
              <span className="block text-zinc-500 dark:text-zinc-400 sm:ml-3 sm:inline">
                {profileData.role}
              </span>
            </h1>
            <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-lg">
              {profileData.tagline}
            </p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              {profileData.recruiterNote}
            </p>
          </motion.div>

          {/* One primary action; everything else stays quiet. */}
          <motion.div
            {...enter(0.22)}
            className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8"
          >
            <a
              href="#journey"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:hover:text-zinc-950 sm:w-auto"
            >
              See the work
              <ArrowDown className="h-4 w-4 transition-transform motion-safe:group-hover:translate-y-0.5" aria-hidden="true" />
            </a>

            <nav aria-label="Resume and contact" className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href="/Deepakraj_B_Software_Engineer_Resume.pdf" download className={quietLink}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Resume
              </a>
              <a href={`mailto:${profileData.email}`} className={quietLink}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email
              </a>
              <a href={profileData.github} target="_blank" rel="noopener noreferrer" className={quietLink}>
                <GithubIcon className="h-4 w-4" />
                GitHub
              </a>
              <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className={quietLink}>
                <LinkedinIcon className="h-4 w-4" />
                LinkedIn
              </a>
            </nav>
          </motion.div>

          {/* Proof row: four numbers a recruiter can repeat to a hiring manager. */}
          <motion.dl
            {...enter(0.34)}
            className="mt-14 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-zinc-200 pt-8 dark:border-zinc-800 min-[420px]:grid-cols-2 lg:grid-cols-4 sm:mt-16"
          >
            {proof.map((item) => (
              <div key={item.unit} className="flex flex-col">
                <dt className="flex items-baseline gap-1.5 text-zinc-900 dark:text-zinc-50">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">{item.figure}</span>
                  <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{item.unit}</span>
                  {item.current && (
                    <span className="ml-1 inline-flex items-center gap-1.5 self-center text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 motion-safe:animate-pulse dark:bg-indigo-400" aria-hidden="true" />
                      Now
                    </span>
                  )}
                </dt>
                <dd className="mt-1.5 max-w-[34ch] text-sm leading-snug text-zinc-600 dark:text-zinc-400">
                  {item.detail}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>
    </MotionConfig>
  );
}
