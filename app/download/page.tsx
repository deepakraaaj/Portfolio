import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { getDeps } from "@/lib/download/deps";
import { downloadable, fileUrl } from "@/lib/download/http";
import { verifyToken } from "@/lib/download/token";

export const metadata: Metadata = { title: "Your download | Deepakraj B", robots: { index: false } };

const shell =
  "flex grow items-center justify-center bg-white px-4 py-24 transition-colors duration-300 dark:bg-zinc-950";
const heading =
  "text-3xl font-semibold tracking-[-0.03em] text-balance text-zinc-900 dark:text-zinc-50 sm:text-4xl";
const body = "mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300";
const backLink =
  "mt-10 inline-block text-sm font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-4 hover:text-indigo-600 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-indigo-400";

// Opened from the emailed link. Verifies the token server-side but never consumes a
// download: only /api/download/file does that, when a button is clicked.
export default async function DownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;

  let secret: string;
  let now: number;
  try {
    const deps = getDeps();
    secret = deps.secret;
    now = deps.now();
  } catch {
    return (
      <main className={shell}>
        <div className="w-full max-w-md text-center">
          <h1 className={heading}>Downloads are temporarily unavailable</h1>
          <p className={body}>Please try your link again in a little while.</p>
          <Link href="/#apps" className={backLink}>Back to apps</Link>
        </div>
      </main>
    );
  }

  const payload = typeof token === "string" ? verifyToken(token, secret, now) : null;
  const product = payload ? downloadable(payload.pid) : null;
  if (!payload || !product || typeof token !== "string") redirect("/download/expired");

  return (
    <main className={shell}>
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-medium tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
          Your download is ready
        </p>
        <h1 className={`mt-3 ${heading}`}>{product.name}</h1>
        <p className={body}>Pick your platform. This link works for 3 downloads within 24 hours.</p>
        <ul className="mt-8 flex flex-col gap-3">
          {product.builds.map((b) => (
            <li key={b.id}>
              <a
                href={fileUrl(token, b.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <Download aria-hidden className="size-5" />
                {b.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/#apps" className={backLink}>Back to apps</Link>
      </div>
    </main>
  );
}
