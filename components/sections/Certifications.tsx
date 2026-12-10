import React from "react";
import { certificationsData } from "@/data/portfolio";

export default function Certifications() {
  return (
    <section
      aria-labelledby="certifications-heading"
      className="w-full bg-white py-14 transition-colors duration-300 dark:bg-zinc-950"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-10 gap-y-4 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
        <h2
          id="certifications-heading"
          className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 md:col-span-3"
        >
          Certifications
        </h2>

        <ul className="md:col-span-9">
          {certificationsData.map((cert) => (
            <li
              key={cert.title}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-b border-zinc-200 py-2.5 first:pt-0 dark:border-zinc-800"
            >
              <span className="text-[15px] text-zinc-800 dark:text-zinc-200">{cert.title}</span>
              {cert.issuer && (
                <span className="text-sm text-zinc-500 dark:text-zinc-400">{cert.issuer}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
