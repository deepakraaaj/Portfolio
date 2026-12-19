"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CircleCheck, Download, Loader2, Mail } from "lucide-react";

interface DownloadGateProps {
  productId: string;
  productName: string;
  builds: { id: string; label: string }[];
}

type Step = "idle" | "details" | "code" | "ready";
type Build = { id: string; label: string; url: string };
type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const GENERIC = "Something went wrong. Please try again.";
const MESSAGES: Record<string, string> = {
  rate_limited: "Too many requests. Try again in an hour.",
  email_failed: "Couldn't send the email. Please try again.",
  wrong: "That code isn't right.",
  expired: "Code expired. Request a new one.",
  locked: "Too many wrong tries. Request a new code.",
};
const CODE_LENGTH = 6;

async function post<T>(path: string, body: unknown): Promise<Result<T>> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) return { ok: true, data };
    return { ok: false, error: typeof data?.error === "string" ? data.error : "unknown" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-400";
const tintBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-indigo-400/30 dark:bg-indigo-400/10 dark:text-indigo-200 dark:hover:bg-indigo-400/20 dark:focus-visible:outline-indigo-400";
const linkBtn =
  "inline-flex items-center gap-1 rounded-md text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-zinc-100";
const field =
  "mt-1.5 block w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20";

export default function DownloadGate({ productId, productName, builds }: DownloadGateProps) {
  const reduce = useReducedMotion();
  const uid = useId();
  const [step, setStep] = useState<Step>("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ready, setReady] = useState<Build[]>([]);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const androidOnly = builds.length === 1 && builds[0].id === "android";
  const startLabel = androidOnly ? "Get Android APK" : "Download";

  const message = (code: string, fallback = GENERIC) => MESSAGES[code] ?? fallback;
  const clearCode = () => setDigits(Array(CODE_LENGTH).fill(""));
  const focusBox = (i: number) => boxes.current[i]?.focus();
  // Boxes are disabled while a request runs, so focus that has to wait for one is applied after render.
  const pendingFocus = useRef<number | null>(null);
  // Steps mount only after the previous one has animated out, so focus is handed over in a
  // callback ref on the next step's first control instead of right after setStep.
  const focusNext = useRef<"start" | "ready" | null>(null);
  const takeFocus = (target: "start" | "ready") => (el: HTMLElement | null) => {
    if (el && focusNext.current === target) {
      focusNext.current = null;
      el.focus();
    }
  };
  useEffect(() => {
    if (pendingFocus.current === null || busy) return;
    boxes.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  });

  const requestCode = async () => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    setNotice(null);
    const r = await post("/api/download/request", { productId, name: name.trim(), email: email.trim() });
    setBusy(false);
    if (!r.ok) {
      setError(message(r.error, r.error === "invalid" ? "Check your name and email, then try again." : GENERIC));
      return false;
    }
    clearCode();
    return true;
  };

  const onDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await requestCode()) setStep("code"); // the first box takes focus when it mounts
  };

  const onResend = async () => {
    if (await requestCode()) {
      setNotice(`We sent a new code to ${email.trim()}.`);
      pendingFocus.current = 0;
    }
  };

  const verify = async (code: string) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const r = await post<{ builds: Build[] }>("/api/download/verify", { productId, email: email.trim(), code });
    setBusy(false);
    if (r.ok) {
      setReady(r.data.builds ?? []);
      focusNext.current = "ready";
      setStep("ready");
      return;
    }
    setError(message(r.error));
    if (r.error === "wrong") {
      clearCode();
      pendingFocus.current = 0;
    }
  };

  // Writes digits from box `start` onward; submits once all six are filled.
  const fill = (start: number, raw: string) => {
    const incoming = raw.replace(/\D/g, "");
    const next = [...digits];
    if (!incoming) {
      next[start] = "";
      setDigits(next);
      return;
    }
    const from = incoming.length >= CODE_LENGTH ? 0 : start;
    incoming
      .slice(0, CODE_LENGTH - from)
      .split("")
      .forEach((d, k) => (next[from + k] = d));
    setDigits(next);
    const filled = next.findIndex((d) => !d);
    if (filled === -1) {
      boxes.current[CODE_LENGTH - 1]?.blur();
      verify(next.join(""));
    } else {
      focusBox(Math.min(from + incoming.length, CODE_LENGTH - 1));
    }
  };

  const onBoxKey = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = "";
      setDigits(next);
      focusBox(i - 1);
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      focusBox(i - 1);
    } else if (e.key === "ArrowRight" && i < CODE_LENGTH - 1) {
      e.preventDefault();
      focusBox(i + 1);
    }
  };

  const swap = {
    initial: { opacity: 0, y: reduce ? 0 : 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const } },
    exit: { opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.15 } },
  };

  const errorLine = error && (
    <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">
      {error}
    </p>
  );

  return (
    <div className={step === "idle" ? "contents" : "order-last w-full basis-full"}>
      <AnimatePresence mode="wait" initial={false}>
        {step === "idle" && (
          <motion.button
            key="idle"
            ref={takeFocus("start")}
            {...swap}
            type="button"
            onClick={() => {
              setStep("details");
              setError(null);
            }}
            className={tintBtn}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {startLabel}
          </motion.button>
        )}

        {step === "details" && (
          <motion.form
            key="details"
            {...swap}
            onSubmit={onDetails}
            className="gate-card rounded-2xl p-4 sm:p-5"
            aria-labelledby={`${uid}-details`}
          >
            <p id={`${uid}-details`} className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Get {productName} free
            </p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              I&apos;ll email you a 6-digit code. Enter it here to unlock{" "}
              {builds.map((b) => b.label).join(", ")}.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Name
                <input
                  className={field}
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoFocus
                />
              </label>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email
                <input
                  className={field}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
            </div>
            {errorLine}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="submit" disabled={busy} className={primaryBtn}>
                {busy ? (
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                ) : (
                  <Mail className="h-4 w-4" aria-hidden="true" />
                )}
                Send me a code
              </button>
              <button
                type="button"
                className={linkBtn}
                onClick={() => {
                  focusNext.current = "start";
                  setStep("idle");
                }}
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}

        {step === "code" && (
          <motion.div key="code" {...swap} className="gate-card rounded-2xl p-4 sm:p-5">
            <p id={`${uid}-code`} className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Check your email
            </p>
            <p className="mt-1 break-words text-sm text-zinc-600 dark:text-zinc-400">
              Enter the 6-digit code we sent to{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{email.trim()}</span>.
            </p>

            <div
              role="group"
              aria-labelledby={`${uid}-code`}
              className="mt-4 flex gap-1.5 sm:gap-2"
              onPaste={(e) => {
                e.preventDefault();
                fill(0, e.clipboardData.getData("text"));
              }}
            >
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  value={d}
                  onChange={(e) => fill(i, e.target.value.slice(d ? 1 : 0) || e.target.value)}
                  onKeyDown={(e) => onBoxKey(e, i)}
                  onFocus={(e) => e.target.select()}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  autoFocus={i === 0}
                  pattern="[0-9]*"
                  maxLength={i === 0 ? CODE_LENGTH : 1}
                  disabled={busy}
                  aria-label={`Digit ${i + 1} of ${CODE_LENGTH}`}
                  aria-invalid={error === MESSAGES.wrong || undefined}
                  className={`otp-box h-12 w-10 min-w-0 flex-1 rounded-xl border text-center font-mono text-xl font-semibold tabular-nums text-zinc-900 outline-none transition-[border-color,box-shadow,background-color] focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60 sm:h-14 sm:max-w-12 sm:text-2xl dark:text-zinc-50 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20 ${
                    d
                      ? "border-indigo-300 bg-indigo-50/60 dark:border-indigo-400/40 dark:bg-indigo-400/10"
                      : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950"
                  }`}
                />
              ))}
            </div>

            {errorLine}
            <p aria-live="polite" className="mt-3 min-h-0 text-sm text-emerald-700 empty:hidden dark:text-emerald-400">
              {notice}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <button
                type="button"
                disabled={busy || digits.some((x) => !x)}
                onClick={() => verify(digits.join(""))}
                className={primaryBtn}
              >
                {busy && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />}
                Verify
              </button>
              <span className="text-zinc-500 dark:text-zinc-400">Expires in 10 min</span>
              <button type="button" disabled={busy} onClick={onResend} className={linkBtn}>
                Resend
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setError(null);
                  setNotice(null);
                }}
                className={`${linkBtn} sm:ml-auto`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Use a different email
              </button>
            </div>
          </motion.div>
        )}

        {step === "ready" && (
          <motion.div key="ready" {...swap} className="gate-card gate-card--ready rounded-2xl p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50" role="status">
              <motion.span
                initial={{ scale: reduce ? 1 : 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 22, delay: 0.05 }}
                className="inline-flex"
              >
                <CircleCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </motion.span>
              Verified. Your download is ready.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ready.map((b, i) => (
                <a key={b.id} ref={i === 0 ? takeFocus("ready") : undefined} href={b.url} className={primaryBtn}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {b.label}
                </a>
              ))}
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              We&apos;ve also emailed you a link: 3 downloads within 24 hours.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
