"use client";

import React from "react";
import { motion } from "framer-motion";
import { projectsData } from "@/data/portfolio";
import ProjectCard from "../project-cards/ProjectCard";
import SectionHeading from "../SectionHeading";

export default function Projects() {
  return (
    <section id="projects" className="py-16 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-12"
        >
          <SectionHeading
            eyebrow="03 / Work"
            title="Featured Projects"
            description="Production solutions designed, developed, and deployed to solve real operational requirements — each with its system workflow mapped out."
          />

          {/* Projects List */}
          <div className="space-y-8">
            {projectsData.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
