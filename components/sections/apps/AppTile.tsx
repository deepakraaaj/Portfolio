"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import type { AppProduct } from "@/data/apps";
import Watermark from "./Watermark";

interface AppTileProps {
  app: AppProduct;
  /** Position in the current list; only used to stagger the entrance. */
  index: number;
  /** Gets the tile element too, so focus can return to it when the popup closes. */
  onOpen: (id: string, el: HTMLElement) => void;
  ref?: React.Ref<HTMLButtonElement>;
}

/** The real logo when we have one, otherwise the watermark icon on the product's accent. */
export function AppLogo({ app, size = 40 }: { app: AppProduct; size?: number }) {
  if (app.logo) {
    return (
      <Image
        src={app.logo}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-xl shadow-sm ring-1 ring-black/5 dark:ring-white/10"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="app-logo-fallback flex shrink-0 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10"
      style={{ width: size, height: size }}
    >
      <Watermark icon={app.watermark} strokeWidth={1.75} className="h-1/2 w-1/2" />
    </span>
  );
}

export function LiveBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      Live
    </span>
  );
}

export default function AppTile({ app, index, onOpen, ref }: AppTileProps) {
  const reduce = useReducedMotion();
  const big = app.flagship;
  const delay = reduce ? 0 : Math.min(index, 10) * 0.05;

  // The glow follows the pointer through CSS variables, so moving it never re-renders React.
  const onPointerMove = reduce
    ? undefined
    : (e: React.PointerEvent<HTMLButtonElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
      };

  return (
    <motion.button
      ref={ref}
      type="button"
      layoutId={"app-" + app.id}
      aria-haspopup="dialog"
      aria-label={`${app.name}, ${app.pitch}`}
      onClick={(e) => onOpen(app.id, e.currentTarget)}
      onPointerMove={onPointerMove}
      initial={{ opacity: 0, y: reduce ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: { duration: 0.18 } }}
      transition={{
        opacity: { duration: 0.45, delay },
        y: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
        layout: { type: "spring", stiffness: 380, damping: 34 },
      }}
      style={{ "--accent": app.accent, borderRadius: 16 } as React.CSSProperties}
      className={`app-tile group relative isolate flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,translate] duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-safe:hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none dark:focus-visible:outline-indigo-400 ${
        big
          ? "min-h-[19rem] p-6 sm:col-span-2 sm:p-7 lg:row-span-2 lg:min-h-0"
          : "min-h-40 p-5 sm:min-h-[11.5rem]"
      }`}
    >
      {/* Resting tint near the watermark, so colour shows on touch screens too. */}
      <span aria-hidden="true" className="app-tile__glow pointer-events-none absolute inset-0 -z-10" />
      {big && <span aria-hidden="true" className="app-tile__grid pointer-events-none absolute inset-0 -z-10" />}
      <span aria-hidden="true" className="app-tile__spot pointer-events-none absolute inset-0 -z-10" />

      <Watermark
        icon={app.watermark}
        strokeWidth={big ? 1 : 1.25}
        className={`app-tile__mark pointer-events-none absolute -z-10 transition-transform duration-700 ease-out motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105 ${
          big
            ? "-right-10 -bottom-12 h-64 w-64 sm:h-80 sm:w-80 lg:-right-12 lg:-bottom-14"
            : "-right-6 -bottom-7 h-32 w-32"
        }`}
      />

      <span className="flex items-start gap-3">
        <AppLogo app={app} size={big ? 48 : 40} />
        <span className="min-w-0 flex-1 pt-0.5">
          <span
            className={`block truncate font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 ${
              big ? "text-xl sm:text-2xl" : "text-base"
            }`}
          >
            {app.name}
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-zinc-500 dark:text-zinc-400 sm:text-sm">
            {app.tag}
          </span>
        </span>
        {big && app.live && <LiveBadge />}
      </span>

      <span
        className={`block text-pretty text-zinc-700 dark:text-zinc-300 ${
          big
            ? "mt-8 max-w-[18ch] text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-zinc-900 dark:text-zinc-50 sm:text-4xl lg:mt-auto"
            : "mt-4 text-sm leading-snug"
        }`}
      >
        {app.pitch}
      </span>

      {big && (
        <span className="mt-4 block max-w-[44ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {app.why}
        </span>
      )}

      {big && app.stack.length > 0 && (
        <span className="mt-4 block text-xs text-zinc-500 dark:text-zinc-400">
          Built with{" "}
          <span className="text-zinc-700 dark:text-zinc-300">{app.stack.join(", ")}</span>
        </span>
      )}

      <span className={`flex flex-wrap items-center gap-1.5 ${big ? "mt-5" : "mt-auto pt-4"}`}>
        {!big && app.live && <LiveBadge />}
        {app.categories.map((c) => (
          <span
            key={c}
            className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {c}
          </span>
        ))}
        {app.builds && app.builds.length > 0 && (
          <span className="app-tile__chip inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium">
            <Download className="h-3 w-3" aria-hidden="true" />
            {app.builds.length > 1 ? `${app.builds.length} downloads` : "Download"}
          </span>
        )}
        <ArrowUpRight
          aria-hidden="true"
          className="ml-auto h-4 w-4 text-zinc-400 transition-all duration-300 group-hover:text-zinc-900 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 dark:text-zinc-500 dark:group-hover:text-zinc-50"
        />
      </span>
    </motion.button>
  );
}
