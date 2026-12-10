import React from "react";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="w-full border-t border-zinc-200 bg-white py-8 transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 text-sm text-zinc-500 sm:px-6 lg:px-8 dark:text-zinc-400">
        <p>&copy; {currentYear} Deepakraj B</p>
        {/* "#top" scrolls to the start of the document per the HTML spec, no matching id needed. */}
        <a
          href="#top"
          className="rounded-sm underline-offset-4 transition-colors hover:text-zinc-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:hover:text-zinc-100"
        >
          Back to top
        </a>
      </div>
    </footer>
  );
}
