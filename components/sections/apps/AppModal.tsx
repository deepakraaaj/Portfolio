"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Cog, Download, Lightbulb, X } from "lucide-react";
import type { AppProduct } from "@/data/apps";
import { AppLogo, LiveBadge } from "./AppTile";
import DownloadGate, { primaryBtn } from "./DownloadGate";
import Watermark from "./Watermark";

interface AppModalProps {
  app: AppProduct;
  onClose: () => void;
}

const SM = "(min-width: 640px)";
const subscribeSm = (cb: () => void) => {
  const mq = window.matchMedia(SM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-sm transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:focus-visible:outline-indigo-400";
function BlockTitle({ icon: Icon, children, id }: { icon: typeof Cog; children: string; id: string }) {
  return (
    <h3 id={id} className="flex items-center gap-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
      <span className="modal-block-icon flex h-7 w-7 items-center justify-center rounded-lg" aria-hidden="true">
        <Icon className="h-4 w-4" strokeWidth={2} />
      </span>
      {children}
    </h3>
  );
}

export default function AppModal({ app, onClose }: AppModalProps) {
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const sm = useSyncExternalStore(subscribeSm, () => window.matchMedia(SM).matches, () => true);
  const titleId = `app-modal-title-${app.id}`;

  // Focus in and lock scroll. Apps returns focus to the tile once the exit animation ends.
  useEffect(() => {
    const { body, documentElement: html } = document;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const gap = window.innerWidth - html.clientWidth;
    body.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = dialogRef.current.contains(active);
      if (e.shiftKey && (active === first || active === dialogRef.current || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const hasGetIt = Boolean(app.live || app.builds?.length || app.source);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-zinc-950/55 backdrop-blur-[6px] dark:bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />

      <motion.div
        ref={dialogRef}
        layoutId={"app-" + app.id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        transition={{ layout: { type: "spring", stiffness: 340, damping: 34 } }}
        style={{ "--accent": app.accent, borderRadius: sm ? 28 : 0 } as React.CSSProperties}
        className="app-modal relative flex h-dvh w-full flex-col overflow-hidden bg-white shadow-2xl outline-none sm:h-auto sm:max-h-[min(56rem,calc(100dvh-3rem))] sm:max-w-3xl sm:border sm:border-zinc-200 dark:bg-zinc-900 sm:dark:border-zinc-700/80"
      >
        <motion.div
          className="flex min-h-0 flex-1 flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.25, delay: reduce ? 0 : 0.12 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${app.name}`}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200/80 bg-white/80 text-zinc-600 shadow-sm backdrop-blur-md transition-colors hover:bg-white hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:outline-indigo-400 sm:right-4 sm:top-4"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {/* Header */}
            <header className="relative overflow-hidden px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
              <span aria-hidden="true" className="app-modal__glow pointer-events-none absolute inset-0" />
              <Watermark
                icon={app.watermark}
                strokeWidth={1}
                className="app-modal__mark pointer-events-none absolute -right-16 -top-20 h-80 w-80 -rotate-12"
              />
              <div className="relative flex items-center gap-4 pr-12">
                <AppLogo app={app} size={64} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">{app.tag}</span>
                    {app.live && <LiveBadge />}
                  </div>
                  <h2
                    id={titleId}
                    className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50 sm:text-4xl"
                  >
                    {app.name}
                  </h2>
                </div>
              </div>
              <p className="relative mt-5 max-w-[30ch] text-balance text-xl font-medium leading-snug tracking-[-0.015em] text-zinc-800 dark:text-zinc-200 sm:text-2xl">
                {app.pitch}
              </p>
            </header>

            {/* Screenshot, or the product's mark on its own colour */}
            <div className="px-5 sm:px-8">
              {app.screenshot ? (
                <div
                  className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950"
                  style={{ backgroundImage: `radial-gradient(ellipse at center, ${app.accent}33, transparent 70%)` }}
                >
                  <Image
                    src={app.screenshot}
                    alt={`${app.name} screenshot`}
                    fill
                    sizes="(min-width: 640px) 704px, 100vw"
                    className={`object-contain drop-shadow-xl ${app.screenshotDark ? "dark:hidden" : ""}`}
                  />
                  {app.screenshotDark && (
                    <Image
                      src={app.screenshotDark}
                      alt={`${app.name} screenshot`}
                      fill
                      sizes="(min-width: 640px) 704px, 100vw"
                      className="hidden object-contain drop-shadow-xl dark:block"
                    />
                  )}
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="app-modal__panel relative isolate flex h-44 items-center justify-center overflow-hidden rounded-2xl border sm:h-56"
                >
                  <span className="app-modal__grid absolute inset-0 -z-10" />
                  {[0, 1, 2].map((r) => (
                    <motion.span
                      key={r}
                      className="app-modal__ring absolute -z-10 rounded-full"
                      style={{ width: 150 + r * 110, height: 150 + r * 110 }}
                      initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.9, delay: reduce ? 0 : 0.2 + r * 0.09, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ))}
                  <motion.span
                    className="app-modal__medallion flex h-24 w-24 items-center justify-center rounded-[28px] sm:h-28 sm:w-28"
                    initial={{ scale: reduce ? 1 : 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20, delay: reduce ? 0 : 0.18 }}
                  >
                    <Watermark icon={app.watermark} strokeWidth={1.5} className="h-12 w-12 sm:h-14 sm:w-14" />
                  </motion.span>
                </div>
              )}
            </div>

            {/* Why it exists / How it works */}
            <div className="grid gap-4 px-5 pt-6 sm:grid-cols-5 sm:gap-5 sm:px-8">
              <section aria-labelledby={`${titleId}-why`} className="modal-block rounded-2xl p-5 sm:col-span-2">
                <BlockTitle icon={Lightbulb} id={`${titleId}-why`}>
                  Why it exists
                </BlockTitle>
                <p className="mt-3 text-pretty text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {app.why}
                </p>
              </section>
              <section aria-labelledby={`${titleId}-how`} className="modal-block rounded-2xl p-5 sm:col-span-3">
                <BlockTitle icon={Cog} id={`${titleId}-how`}>
                  How it works
                </BlockTitle>
                <ul className="mt-3 space-y-2.5">
                  {app.how.map((h) => (
                    <li
                      key={h}
                      className="relative pl-4 text-pretty text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300"
                    >
                      <span aria-hidden="true" className="modal-bullet absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full" />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Get it */}
            {(hasGetIt || app.stack.length > 0) && (
              <section aria-labelledby={`${titleId}-get`} className="mx-5 mt-4 rounded-2xl get-it p-5 sm:mx-8 sm:mt-5 sm:p-6">
                <BlockTitle icon={Download} id={`${titleId}-get`}>
                  Get it
                </BlockTitle>
                {hasGetIt && (
                  <div className="mt-4 flex flex-wrap items-start gap-2.5">
                    {app.live && (
                      <a href={app.live} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
                        Open live app
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                    {app.builds && app.builds.length > 0 && (
                      <DownloadGate productId={app.id} productName={app.name} builds={app.builds} />
                    )}
                    {app.source && (
                      <a href={app.source} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
                        <GithubMark className="h-4 w-4" />
                        Source code
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
                {app.stack.length > 0 && (
                  <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
                    Built with <span className="text-zinc-800 dark:text-zinc-200">{app.stack.join(", ")}</span>
                  </p>
                )}
              </section>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>,
    document.body,
  );
}

/** lucide dropped brand icons, so the GitHub mark is inlined. */
function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
