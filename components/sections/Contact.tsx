import React from "react";
import { profileData } from "@/data/portfolio";

const quietLink =
  "rounded-sm text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 hover:decoration-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100 dark:hover:decoration-indigo-400";

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="w-full border-t border-zinc-200 bg-white py-20 transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-950 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2
          id="contact-heading"
          className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-balance text-zinc-900 dark:text-zinc-50 sm:text-4xl md:text-5xl"
        >
          If you&rsquo;re hiring, I&rsquo;d like to hear about the role.
        </h2>

        <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-lg">
          Email is the best way to reach me. I&rsquo;m a Software Engineer at
          KritiLabs in {profileData.location.split(",")[0]}.
        </p>

        {/* The email address is the call to action, written out in full so it can be copied. */}
        <a
          href={`mailto:${profileData.email}`}
          className="mt-10 inline-block max-w-full rounded-sm text-xl font-semibold tracking-tight break-all text-indigo-600 underline decoration-indigo-300 decoration-2 underline-offset-[6px] transition-colors hover:text-indigo-700 hover:decoration-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:text-indigo-400 dark:decoration-indigo-700 dark:hover:text-indigo-300 dark:hover:decoration-indigo-400 sm:text-3xl sm:break-normal"
        >
          {profileData.email}
        </a>

        <nav
          aria-label="Other ways to reach me"
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800"
        >
          <a href="/Deepakraj_B_Software_Engineer_Resume.pdf" download className={quietLink}>
            Resume (PDF)
          </a>
          <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className={quietLink}>
            LinkedIn
          </a>
          <a href={profileData.github} target="_blank" rel="noopener noreferrer" className={quietLink}>
            GitHub
          </a>
          <a href={`tel:+91${profileData.phone}`} className={`${quietLink} tabular-nums`}>
            +91 {profileData.phone}
          </a>
        </nav>
      </div>
    </section>
  );
}
