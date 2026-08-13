"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Mail, Download, Phone, MapPin } from "lucide-react";
import { profileData } from "@/data/portfolio";
import TraceLines from "@/components/illustrations/TraceLines";

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={props.className}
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
    className={props.className}
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

/** Cycles through the role variants with a soft slide/fade. */
function RoleRotator() {
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % profileData.roles.length);
    }, 2600);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <span className="relative inline-flex h-[1.3em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={profileData.roles[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="bg-linear-to-r from-indigo-600 to-violet-500 dark:from-indigo-400 dark:to-violet-300 bg-clip-text text-transparent"
        >
          {profileData.roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Slow-moving blurred colour blobs + grid — quiet depth behind the intro. */
function AuroraBackground() {
  const prefersReducedMotion = useReducedMotion();
  const float = prefersReducedMotion
    ? {}
    : {
        animate: {
          x: [0, 30, -20, 0],
          y: [0, -25, 20, 0],
          scale: [1, 1.1, 0.95, 1],
        },
        transition: { duration: 18, repeat: Infinity, ease: "easeInOut" as const },
      };
  const float2 = prefersReducedMotion
    ? {}
    : {
        animate: {
          x: [0, -35, 25, 0],
          y: [0, 20, -15, 0],
          scale: [1, 0.95, 1.1, 1],
        },
        transition: { duration: 22, repeat: Infinity, ease: "easeInOut" as const },
      };

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(ellipse_80%_65%_at_52%_18%,rgba(30,58,138,0.20),transparent_68%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.045)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_72%)]" />
      <motion.div
        {...float}
        className="absolute -top-24 left-1/4 h-72 w-72 md:h-96 md:w-96 rounded-full bg-indigo-400/25 dark:bg-blue-700/10 blur-3xl"
      />
      <motion.div
        {...float2}
        className="absolute top-10 right-1/4 h-72 w-72 md:h-96 md:w-96 rounded-full bg-violet-400/20 dark:bg-indigo-600/10 blur-3xl"
      />
      {/* Traveling signal traces — a nod to LangSmith's trace visualization look */}
      <TraceLines />
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative w-full py-16 md:py-24 bg-white dark:bg-zinc-950 transition-colors duration-300 overflow-hidden">
      <AuroraBackground />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Availability + location pill */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 backdrop-blur px-3.5 py-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-300 shadow-sm"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Open to opportunities
          <span className="text-zinc-300 dark:text-zinc-700">•</span>
          <MapPin className="w-3 h-3" />
          {profileData.location}
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mt-6 text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 font-mono"
        >
          {profileData.name}
        </motion.h1>

        {/* Rotating role */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-4 text-xl sm:text-2xl md:text-3xl font-bold font-mono text-zinc-800 dark:text-zinc-200"
        >
          <RoleRotator />
        </motion.div>

        {/* Tagline — the emotional hook */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-5 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-sans leading-relaxed"
        >
          {profileData.tagline}
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <a
            href="#projects"
            className="group w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm font-semibold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-all hover:shadow-lg hover:shadow-indigo-500/25 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            View Projects
            <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>

          <a
            href="#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 border border-zinc-300 dark:border-zinc-800 text-sm font-semibold rounded-lg text-zinc-700 dark:text-zinc-300 bg-white/70 dark:bg-zinc-900/60 backdrop-blur hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Contact Me
            <Mail className="ml-2 w-4 h-4" />
          </a>

          <a
            href="#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm font-semibold rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:outline-none"
          >
            Download Resume
            <Download className="ml-2 w-4 h-4" />
          </a>
        </motion.div>

        {/* Recruiter At-a-Glance Cheat Sheet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-14 text-left max-w-4xl mx-auto bg-white/60 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 shadow-sm backdrop-blur-md relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-6 border-b border-zinc-200/80 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-xs font-bold font-mono tracking-wider text-zinc-900 dark:text-zinc-50 uppercase">
                At a Glance
              </h3>
            </div>
            <p className="sm:ml-auto text-xs text-zinc-500 dark:text-zinc-400 font-sans">
              {profileData.recruiterNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Column 1: Role & Experience */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                Role &amp; Experience
              </h4>
              <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Software Developer
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Kritilabs Technologies <br /> (July 2024 – Present)
                </p>
                <p className="text-xs leading-relaxed">
                  Specializing in end-to-end product delivery, RFID logistics, AI workflows &amp; real-world integrations.
                </p>
              </div>
            </div>

            {/* Column 2: Tech Stack Highlights */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                Core Stack
              </h4>
              <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                <div>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Languages:</span> Java, Python, JS, SQL
                </div>
                <div>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Backend &amp; AI:</span> Spring Boot, FastAPI, LangGraph, LangChain, REST APIs
                </div>
                <div>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Frontend &amp; Tools:</span> React, Next.js, Android, Leaflet.js, Git, Docker
                </div>
              </div>
            </div>

            {/* Column 3: Production Impact */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                Featured Impact
              </h4>
              <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300 list-disc list-inside">
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Indian Army (RFID):</span> Delivered weapons tracking Android app + Java backend in 2 weeks.
                </li>
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Indian Railways (AI):</span> Deployed crowd monitoring system at 2 key stations.
                </li>
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">AI Agents (NL2SQL):</span> Integrated LangGraph automation routines for internal tools.
                </li>
              </ul>
            </div>
          </div>

          {/* Quick Social / Direct Contact Actions */}
          <div className="mt-8 pt-4 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
              <a
                href={`mailto:${profileData.email}`}
                className="inline-flex items-center text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-mono"
              >
                <Mail className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                {profileData.email}
              </a>
              <a
                href={`tel:${profileData.phone}`}
                className="inline-flex items-center text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-mono"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                +91 {profileData.phone}
              </a>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-mono"
              >
                <GithubIcon className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                GitHub
              </a>
              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-mono"
              >
                <LinkedinIcon className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                LinkedIn
              </a>
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="mt-10 text-center"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
            Scroll for interactive system workflows &amp; project case studies
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              ↓
            </motion.span>
          </span>
        </motion.div>
      </div>
    </section>
  );
}
