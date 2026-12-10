"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { caseStudies, type CaseStudy, type ProjectKind } from "@/data/caseStudies";
import { educationData, experienceData } from "@/data/portfolio";
import { githubProjects } from "@/data/githubProjects";
import SectionHeading from "../SectionHeading";
import Cube3D from "../illustrations/Cube3D";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 dark:focus-visible:outline-indigo-400";

/**
 * Only these dates are known. Every other project is placed by order alone,
 * so it gets no date label rather than a guessed one.
 */
const KNOWN_DATES: Record<string, string> = {
  "crowd-monitoring": "2025",
};
const NOW_ID = "journey-risk";

type Filter = "all" | ProjectKind | "hobby";
const KIND_LABEL: Record<ProjectKind, string> = {
  client: "Client project",
  internal: "Internal product",
  github: "Problem solving · GitHub",
};
const KIND_COLOR: Record<ProjectKind, string> = {
  client: "text-indigo-700 dark:text-indigo-300",
  internal: "text-emerald-700 dark:text-emerald-400",
  github: "text-sky-700 dark:text-sky-400",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Personal GitHub projects, shaped like case studies so they share the card. */
const GITHUB_STUDIES: CaseStudy[] = githubProjects.map((g) => {
  const [y, m] = g.started.split("-");
  const dateLabel = `${MONTHS[Number(m) - 1]} ${y}`;
  return {
    id: g.id,
    kind: "github",
    title: g.title,
    client: "Personal project",
    role: "Built end to end",
    when: `Started ${dateLabel}`,
    headline: g.headline,
    problem: g.problem,
    approach: g.approach,
    solution: g.solution,
    outcome: [],
    stats: [],
    stack: g.stack,
    flow: g.flow,
    dateLabel,
    links: [
      { label: "Code on GitHub", href: g.repo },
      ...(g.live ? [{ label: "Live demo", href: g.live }] : []),
    ],
  };
});

/** Dated personal projects (2026) come after the last undated work project, before the current one. */
const TIMELINE: CaseStudy[] = (() => {
  const nowIdx = caseStudies.findIndex((c) => c.id === NOW_ID);
  const before = nowIdx === -1 ? caseStudies : caseStudies.slice(0, nowIdx);
  const after = nowIdx === -1 ? [] : caseStudies.slice(nowIdx);
  return [...before, ...GITHUB_STUDIES, ...after];
})();

/*
 * Geometry. Mobile: line on the left, content indented past it.
 * md+: a date gutter on the left, then the line, then the content.
 * The marker column is 12px wide; the 1px line sits at its centre.
 */
const itemPad = "pl-8 md:pl-[8.5rem]";
const markerX = "left-0 md:left-[7rem]";

/** Date (or "Now") label: inline above the item on mobile, in the gutter on md+. */
function DateLabel({
  children,
  now,
  top = "md:top-0",
}: {
  children: React.ReactNode;
  now?: boolean;
  top?: string;
}) {
  return (
    <p
      className={`mb-2 md:mb-0 md:absolute ${top} md:left-0 md:w-[5.75rem] md:text-right font-mono text-xs tabular-nums ${
        now
          ? "text-indigo-700 dark:text-indigo-300 font-semibold"
          : "text-zinc-500 dark:text-zinc-400"
      }`}
    >
      {children}
    </p>
  );
}

type MarkerKind = "milestone" | "project" | "now" | "cube";

function Marker({ kind, top }: { kind: MarkerKind; top: string }) {
  if (kind === "now") {
    return (
      <span
        aria-hidden="true"
        className={`absolute ${markerX} ${top} flex h-3 w-3 items-center justify-center`}
      >
        <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500/50 motion-safe:animate-ping" />
        <span className="relative h-3 w-3 rounded-full bg-indigo-600 dark:bg-indigo-400 ring-4 ring-zinc-50 dark:ring-zinc-900" />
      </span>
    );
  }
  if (kind === "cube") {
    // A small amber square: off-the-clock stops read differently from work.
    return (
      <span
        aria-hidden="true"
        className={`absolute ${markerX} ${top} h-3 w-3 rotate-45 rounded-[2px] bg-amber-400 ring-4 ring-zinc-50 dark:ring-zinc-900`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`absolute ${markerX} ${top} h-3 w-3 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-900 ${
        kind === "milestone"
          ? "border border-zinc-400 bg-zinc-50 dark:border-zinc-500 dark:bg-zinc-900"
          : "bg-zinc-900 dark:bg-zinc-100"
      }`}
    />
  );
}

/** Off-the-clock stops: the puzzle-cube thread that runs alongside the work. */
const CUBES = {
  first: {
    variant: "3x3",
    date: "12th std",
    title: "Solved my first 3×3 cube",
    body: "Started solving the 3×3 in 12th standard.",
  },
  fourByFour: {
    variant: "4x4",
    date: "Final year",
    title: "Moved up to the 4×4",
    body: "Solved the 4×4 in my final year at university. More pieces, plus parity cases the 3×3 never has.",
  },
  mirror: {
    variant: "mirror",
    date: "2025",
    title: "Solved the mirror cube",
    body: "Every piece is the same colour, so you solve it by shape alone.",
  },
} as const;

function CubeStop({ cube }: { cube: (typeof CUBES)[keyof typeof CUBES] }) {
  return (
    <li className={`relative ${itemPad}`}>
      <Marker kind="cube" top="top-[0.35rem]" />
      <DateLabel>{cube.date}</DateLabel>
      <div className="flex items-center gap-4 sm:gap-5">
        <Cube3D
          variant={cube.variant}
          title={`${cube.variant === "mirror" ? "Mirror" : cube.variant} cube, solved`}
          className="h-20 w-20 sm:h-28 sm:w-28 shrink-0 drop-shadow-sm"
        />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
            Hobby · off the clock
          </p>
          <h3 className="mt-0.5 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {cube.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 max-w-[58ch]">
            {cube.body}
          </p>
        </div>
      </div>
    </li>
  );
}

/** Small, uncarded stop on the line: college and joining KritiLabs. */
function Milestone({
  date,
  title,
  meta,
  body,
}: {
  date: string;
  title: string;
  meta: string;
  body?: string;
}) {
  return (
    <li className={`relative ${itemPad}`}>
      <Marker kind="milestone" top="top-[0.2rem]" />
      <DateLabel>{date}</DateLabel>
      <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-300">{meta}</p>
      {body && (
        <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 max-w-[62ch]">
          {body}
        </p>
      )}
    </li>
  );
}

function Stats({ stats }: { stats: CaseStudy["stats"] }) {
  if (stats.length === 0) return null;
  return (
    <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
      {stats.slice(0, 3).map((s) => (
        <div key={s.label} className="min-w-0 flex flex-col-reverse justify-end">
          <dt className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-[16ch]">
            {s.label}
          </dt>
          <dd className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The system in one line: nodes joined by hairlines, wrapping on narrow screens. */
function Flow({ steps }: { steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <div className="mt-5">
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
        How the system flows
      </p>
      <ol className="flex flex-wrap items-center gap-y-2 font-mono text-xs text-zinc-700 dark:text-zinc-300">
        {steps.map((step, i) => (
          <li key={`${step}-${i}`} className="flex items-center">
            <span className="rounded-sm border border-zinc-300 dark:border-zinc-700 px-2 py-1 bg-zinc-50 dark:bg-zinc-900">
              {step}
            </span>
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="relative mx-1.5 h-px w-5 bg-indigo-400/70 dark:bg-indigo-500/60"
              >
                <span className="absolute -right-px -top-[3px] h-[7px] w-px bg-indigo-400/70 dark:bg-indigo-500/60" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Bullets({ items, strong }: { items: string[]; strong?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className={`relative pl-5 leading-relaxed before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-zinc-400 dark:before:bg-zinc-600 ${
            strong
              ? "text-zinc-900 dark:text-zinc-100 font-medium"
              : "text-zinc-600 dark:text-zinc-300"
          }`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Problem, Approach, What I built, Outcome: a numbered progression on hairline rules. */
function Narrative({ study }: { study: CaseStudy }) {
  const steps: { label: string; body: React.ReactNode; show: boolean }[] = [
    {
      label: "Problem",
      show: Boolean(study.problem),
      body: (
        <p className="leading-relaxed text-zinc-600 dark:text-zinc-300">
          {study.problem}
        </p>
      ),
    },
    {
      label: "Approach",
      show: study.approach.length > 0,
      body: <Bullets items={study.approach} />,
    },
    {
      label: "What I built",
      show: study.solution.length > 0 || study.flow.length > 0,
      body: (
        <>
          <Bullets items={study.solution} />
          <Flow steps={study.flow} />
        </>
      ),
    },
    {
      label: "Outcome",
      show: study.outcome.length > 0,
      body: <Bullets items={study.outcome} strong />,
    },
  ];

  return (
    <ol className="text-sm sm:text-[15px]">
      {steps
        .filter((s) => s.show)
        .map((s, i) => (
          <li
            key={s.label}
            className="grid grid-cols-1 sm:grid-cols-[8.5rem_1fr] gap-x-6 gap-y-2 border-t border-zinc-200 dark:border-zinc-800 py-5"
          >
            <h4 className="flex items-baseline gap-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 tabular-nums">
                {i + 1}
              </span>
              {s.label}
            </h4>
            <div className="min-w-0 max-w-[68ch]">{s.body}</div>
          </li>
        ))}
    </ol>
  );
}

function ProjectCard({ study }: { study: CaseStudy }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const isNow = study.id === NOW_ID;
  const date = isNow ? "Now" : (KNOWN_DATES[study.id] ?? study.dateLabel);
  const titleId = `journey-${study.id}-title`;
  const panelId = `journey-${study.id}-details`;

  return (
    <li className={`relative ${itemPad}`}>
      <Marker
        kind={isNow ? "now" : "project"}
        top="top-[1.65rem] md:top-[1.85rem]"
      />
      {date && (
        <DateLabel now={isNow} top="md:top-[1.6rem]">
          {date}
        </DateLabel>
      )}

      <article
        id={study.id}
        aria-labelledby={titleId}
        className={`rounded-lg border bg-white dark:bg-zinc-950 p-4 sm:p-6 transition-colors ${
          isNow
            ? "border-indigo-300 hover:border-indigo-400 dark:border-indigo-800 dark:hover:border-indigo-700"
            : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
        }`}
      >
        <p
          className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${KIND_COLOR[study.kind]}`}
        >
          {KIND_LABEL[study.kind]}
        </p>
        <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          {[study.client, study.role, study.when].filter(Boolean).join(" · ")}
        </p>
        <h3
          id={titleId}
          className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 text-balance"
        >
          {study.title}
        </h3>
        <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-[62ch]">
          {study.headline}
        </p>

        <Stats stats={study.stats} />

        {study.stack.length > 0 && (
          <p className="mt-5 font-mono text-xs leading-relaxed text-zinc-500">
            <span className="sr-only">Built with: </span>
            {study.stack.join(" / ")}
          </p>
        )}

        {study.links && study.links.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {study.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-medium text-zinc-800 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-600 dark:text-zinc-200 dark:decoration-zinc-600 dark:hover:decoration-zinc-300 rounded-sm ${focusRing}`}
              >
                {l.label}
                <span className="sr-only"> for {study.title} (opens in a new tab)</span>
              </a>
            ))}
          </p>
        )}

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={`mt-5 inline-flex items-center gap-2 rounded-sm text-sm font-medium text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-100 transition-colors ${focusRing}`}
        >
          <Plus
            aria-hidden="true"
            className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-45" : ""}`}
          />
          {open ? "Hide the approach" : "How I approached it"}
          <span className="sr-only">: {study.title}</span>
        </button>

        <div id={panelId}>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: 0.35, ease: [0.4, 0, 0.2, 1] }
                }
                className="overflow-hidden"
              >
                <div className="pt-5">
                  <Narrative study={study} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </article>
    </li>
  );
}

export default function Journey() {
  const edu = educationData[0];
  const job = experienceData[0];
  const [filter, setFilter] = useState<Filter>("all");
  const show = (f: Filter) => filter === "all" || filter === f;
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: TIMELINE.length + Object.keys(CUBES).length },
    { id: "client", label: "Client projects", count: caseStudies.filter((c) => c.kind === "client").length },
    { id: "internal", label: "Internal products", count: caseStudies.filter((c) => c.kind === "internal").length },
    { id: "github", label: "Problem solving", count: GITHUB_STUDIES.length },
    { id: "hobby", label: "Hobby", count: Object.keys(CUBES).length },
  ];

  return (
    <section
      id="journey"
      className="py-16 sm:py-20 bg-zinc-50 dark:bg-zinc-900 border-y border-zinc-200/50 dark:border-zinc-800/50 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Journey"
          title="From SASTRA to today"
          description="Oldest first: college, joining KritiLabs, then every project in the order it happened. Each one is marked: client projects and internal products at KritiLabs, problem solving (my own GitHub projects, built end to end), and hobby. Use the filters to see just one kind."
        />

        <div
          role="group"
          aria-label="Filter the timeline"
          className="mt-8 flex flex-wrap gap-2"
        >
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${focusRing} ${
                filter === f.id
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500"
              }`}
            >
              {f.label}
              <span className="ml-1.5 font-mono text-xs opacity-60">{f.count}</span>
            </button>
          ))}
        </div>

        <div className="relative mt-10">
          {/* The line itself, centred on the 12px marker column. */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-8 left-[5.5px] md:left-[calc(7rem+5.5px)] w-px bg-zinc-300 dark:bg-zinc-700"
          />
          <ol className="relative space-y-10 sm:space-y-12">
            {show("hobby") && <CubeStop cube={CUBES.first} />}

            {edu && (
              <Milestone
                date={edu.duration.replace(/\s*–\s*/, "–")}
                title={edu.institution}
                meta={`${edu.degree} · CGPA ${edu.cgpa}`}
              />
            )}

            {show("hobby") && <CubeStop cube={CUBES.fourByFour} />}

            {job && (
              <Milestone
                date="Jul 2024"
                title="Joined KritiLabs, Chennai"
                meta={job.role}
                body={job.description}
              />
            )}

            {TIMELINE.map((study) => (
              <React.Fragment key={study.id}>
                {show(study.kind) && <ProjectCard study={study} />}
                {/* Mirror cube: 2025, after the 2025 crowd monitoring project. */}
                {study.id === "crowd-monitoring" && show("hobby") && (
                  <CubeStop cube={CUBES.mirror} />
                )}
              </React.Fragment>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
