import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Link expired | Deepakraj B", robots: { index: false } };

export default async function ExpiredPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { reason } = await searchParams;
  const used = reason === "used";

  return (
    <main className="flex grow items-center justify-center bg-white px-4 py-24 transition-colors duration-300 dark:bg-zinc-950">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-balance text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          {used ? "All 3 downloads used" : "This link has expired"}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
          {used
            ? "This link has reached its 3-download limit. Request a fresh one from the app's page any time."
            : "Download links last 24 hours. Request a fresh one from the app's page, it only takes a minute."}
        </p>
        <Link
          href="/#apps"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Back to apps
        </Link>
      </div>
    </main>
  );
}
