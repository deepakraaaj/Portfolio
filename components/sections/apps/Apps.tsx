"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { apps, filterApps, type AppCategory } from "@/data/apps";
import SectionHeading from "../../SectionHeading";
import AppTile from "./AppTile";
import AppModal from "./AppModal";

type Chip = "All" | AppCategory;
const CHIPS: Chip[] = ["All", "Mobile", "Web", "Desktop", "AI"];

export default function Apps() {
  const [chip, setChip] = useState<Chip>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const openApp = apps.find((a) => a.id === openId);
  const closeModal = useCallback(() => setOpenId(null), []);
  // Safari and Firefox on macOS don't focus a button on click, so remember the tile itself.
  const opener = useRef<HTMLElement | null>(null);
  const openTile = useCallback((id: string, el: HTMLElement) => {
    opener.current = el;
    setOpenId(id);
  }, []);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visible = filterApps(apps, chip);

  // Arrow, Home and End keys move between chips, as the ARIA tabs pattern expects.
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const last = CHIPS.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(targets, e.key)) return;
    e.preventDefault();
    const next = targets[e.key];
    setChip(CHIPS[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="apps"
        aria-labelledby="apps-heading"
        className="relative w-full overflow-hidden bg-white py-16 transition-colors duration-300 dark:bg-zinc-950 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              titleId="apps-heading"
              eyebrow="Apps"
              title="Things I built and shipped"
              description={`${apps.length} apps and tools I designed and built on my own. Open one to see why it exists, how it works, and how to try it.`}
            />

            <div
              role="tablist"
              aria-label="Filter apps by platform"
              className="flex max-w-full shrink-0 gap-0.5 self-center overflow-x-auto sm:gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900 md:self-end"
            >
              {CHIPS.map((c, i) => {
                const active = chip === c;
                const count = filterApps(apps, c).length;
                return (
                  <button
                    key={c}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`apps-tab-${c}`}
                    aria-selected={active}
                    aria-controls="apps-grid"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setChip(c)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 sm:gap-1.5 py-1.5 sm:px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:focus-visible:outline-indigo-400 ${
                      active
                        ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:ring-zinc-700"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {c}
                    <span
                      className={`tabular-nums text-xs ${
                        active ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="apps-grid"
            role="tabpanel"
            aria-labelledby={`apps-tab-${chip}`}
            className="mt-10 grid grid-flow-dense grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:auto-rows-[minmax(11.5rem,auto)] lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((app, i) => (
                <AppTile key={app.id} app={app} index={i} onOpen={openTile} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <AnimatePresence onExitComplete={() => opener.current?.focus({ preventScroll: true })}>
        {openApp && <AppModal key={openApp.id} app={openApp} onClose={closeModal} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
