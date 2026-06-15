"use client";

import React from "react";
import { motion } from "framer-motion";
import { FolderGit, GitCommit, TrendingUp } from "lucide-react";
import { Project } from "@/data/portfolio";
import ReactFlowWorkflow from "../illustrations/ReactFlowWorkflow";

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -4 }}
      className="group relative bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 md:p-8 flex flex-col gap-6 transition-colors duration-300 hover:border-indigo-400/70 dark:hover:border-indigo-500/60 hover:shadow-lg hover:shadow-indigo-500/5"
    >
      {/* Soft gradient glow on hover */}
      <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-br from-indigo-500/5 to-transparent" />

      {/* Meta details */}
      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider font-mono text-indigo-600 dark:text-indigo-400 uppercase">
            {project.domain}
          </span>
          <h3 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-zinc-50 font-mono mt-1">
            {project.title}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
          <FolderGit className="w-4 h-4" />
          <span>PROD-SYS-{project.id.toUpperCase()}</span>
        </div>
      </div>

      {/* Core descriptions */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Descriptions */}
        <div className="lg:col-span-7 space-y-4">
          {/* Impact highlight — the one line a recruiter remembers */}
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 px-3.5 py-2.5">
            <TrendingUp className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 leading-snug">
              {project.impact}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
              Overview
            </h4>
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
              My Contribution
            </h4>
            <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300 font-medium">
              {project.contribution}
            </p>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 text-[11px] font-medium bg-zinc-200/50 dark:bg-zinc-800/50 border border-zinc-300/30 dark:border-zinc-700/30 text-zinc-600 dark:text-zinc-400 rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Workflow Diagram */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <h4 className="text-xs font-bold font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <GitCommit className="w-3.5 h-3.5" /> System Workflow Path
          </h4>
          <ReactFlowWorkflow steps={project.workflow} id={project.id} />
        </div>
      </div>
    </motion.div>
  );
}
