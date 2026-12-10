/**
 * Project case studies: how each problem was approached and solved.
 * Every fact here must trace to the resumes in ../HTML or to projectsData.
 */
export type ProjectKind = "client" | "internal" | "github";

export interface CaseStudy {
  id: string;
  /** Client project (delivered for a customer) or internal product/tool at KritiLabs. */
  kind: ProjectKind;
  title: string;
  /** Who it was for, described without naming the client, e.g. "Defence camp". */
  client: string;
  /** e.g. "Team lead", "Solo build", "Backend". */
  role: string;
  /** e.g. "2024", "2025", "In progress". */
  when: string;
  /** One-line hook a recruiter reads first. */
  headline: string;
  /** What was broken / the situation before. */
  problem: string;
  /** How the problem was approached: requirements, key decisions, constraints. */
  approach: string[];
  /** What was actually built. */
  solution: string[];
  /** Outcome / impact. Facts only. */
  outcome: string[];
  /** Optional headline numbers, e.g. { value: "26,000", label: "tank trucks" }. */
  stats: { value: string; label: string }[];
  stack: string[];
  /** Short flow of the system, e.g. ["RFID scan", "Offline app", "Audit log"]. */
  flow: string[];
  /** Optional date shown on the timeline, e.g. "Mar 2026". */
  dateLabel?: string;
  /** Optional external links, e.g. source code and live demo. */
  links?: { label: string; href: string }[];
}

export const caseStudies: CaseStudy[] = [
  // Chronological: oldest first, as confirmed by the owner (exact dates unknown).
  {
    id: "erpnext-manufacturing",
    kind: "client",
    title: "ERPNext Implementation for a Manufacturer",
    client: "700-employee manufacturer, 4 units",
    role: "Team lead",
    when: "Live",
    headline: "Led a small team taking ERPNext from scratch to go-live across 4 units.",
    problem:
      "A 700-employee manufacturer running 4 units needed one ERP for BOMs, work orders, inventory and roles, set up from scratch.",
    approach: [
      "Owned both sides of the rollout: the functional setup (BOMs, work orders, inventory, roles) and the technical build.",
      "Gathered requirements directly from shop-floor and office users before customising anything.",
      "Connected mobile barcode scanners to Frappe so stock and production data stopped being typed in by hand.",
      "After go-live, fixed end-user issues without breaking live operations."
    ],
    solution: [
      "Custom Frappe doctypes, reports and scripts on top of standard ERPNext manufacturing.",
      "REST API and webhook integrations linking mobile barcode scanners and inventory flows to Frappe.",
      "Role setup across the 4 units for shop-floor and office users."
    ],
    outcome: [
      "Took ERPNext from scratch to go-live, then supported end users on the live system.",
      "Barcode scanner integration cut manual data entry on the shop floor."
    ],
    stats: [
      { value: "700", label: "employees on the system" },
      { value: "4", label: "manufacturing units" }
    ],
    stack: ["Python", "Frappe", "ERPNext", "MySQL", "REST APIs", "Webhooks"],
    flow: ["Requirements", "Functional setup", "Custom doctypes", "Scanner integration", "Go-live", "Support"]
  },
  {
    id: "rfid-weapon-tracking",
    kind: "client",
    title: "RFID Weapon Tracking",
    client: "Defence camp",
    role: "Solo build",
    when: "Pilot",
    headline: "An RFID pilot to replace a defence camp's paper weapon ledger, built solo in under a week.",
    problem:
      "Weapon check-in and check-out at a defence camp was recorded in paper ledgers.",
    approach: [
      "Gathered requirements directly from the soldiers who issue and return weapons.",
      "Made the Android scanner app offline-first so no scan is lost without internet.",
      "Added guided UI walkthroughs for faster onboarding in field conditions."
    ],
    solution: [
      "Android app for handheld RFID scanners with instant scan feedback, working offline.",
      "React dashboard for inventory, check-in/out status and audit logs.",
      "Java backend with REST APIs behind both clients."
    ],
    outcome: [
      "Ran as a pilot at the camp for weapon check-in and check-out, as a replacement for the paper ledger.",
      "Received appreciation from the camp's commanding officer."
    ],
    stats: [
      { value: "< 1 week", label: "from start to pilot" },
      { value: "1", label: "developer, full stack" }
    ],
    stack: ["React", "Android", "Java", "REST APIs", "RFID"],
    flow: ["RFID scan", "Offline Android app", "Java backend", "React dashboard", "Audit log"]
  },
  {
    id: "fleet-tracking-smart-lock",
    kind: "client",
    title: "Fleet Tracking and Smart Locks",
    client: "Oil & gas tanker fleets",
    role: "Frontend",
    when: "At KritiLabs",
    headline: "Live fleet map plus OTP and approval-gated remote smart locks.",
    problem:
      "Fleet operators needed live vehicle positions, trip history and alerts, plus control over smart locks on the vehicles.",
    approach: [
      "Put tracking on a map with React and Leaflet.js so operators see the fleet at a glance.",
      "Gated lock operations behind OTP and approval-based access flows."
    ],
    solution: [
      "Responsive React screens for vehicle tracking, trip history, alerts and live API-driven status.",
      "Leaflet.js map view for real-time vehicle positions.",
      "Smart lock screens: real-time lock status, remote control, OTP and approval flows."
    ],
    outcome: ["Used for vehicle tracking and smart lock control on oil & gas tanker fleets."],
    stats: [],
    stack: ["React", "Leaflet.js", "REST APIs", "Java", "Spring Boot"],
    flow: ["Vehicle GPS", "Map view", "Trip history", "Alerts", "Smart lock", "OTP approval"]
  },
  {
    id: "crowd-monitoring",
    kind: "client",
    title: "Railway Crowd Monitoring",
    client: "National railway operator",
    role: "Backend",
    when: "Pilot, 2025",
    headline: "Backend for a crowd monitoring pilot at two railway stations during a major 2025 event.",
    problem:
      "Station staff at two busy railway stations needed to see crowd levels and manage passenger flow during a major 2025 event.",
    approach: [
      "Used AI video analytics on station camera feeds to measure crowd levels.",
      "Fed results into the company's monitoring platform for monitoring workflows and operational tracking."
    ],
    solution: [
      "Backend services for the crowd monitoring system.",
      "Crowd visibility features and monitoring workflows for station staff."
    ],
    outcome: ["Ran as a pilot at two railway stations during a major 2025 event."],
    stats: [{ value: "2", label: "railway stations" }],
    stack: ["Python", "Video Analytics", "REST APIs"],
    flow: ["CCTV feed", "Video analytics", "Crowd levels", "Dashboard", "Station staff"]
  },
  {
    id: "prd-to-tasks",
    kind: "internal",
    title: "PRD-to-Tasks Automation",
    client: "Internal tooling",
    role: "Builder",
    when: "At KritiLabs",
    headline: "Turns a PRD into Epics, stories and tasks, then files them in Redmine.",
    problem:
      "Breaking each PRD into Epics, user stories and tasks, then entering them in Redmine, was manual documentation work.",
    approach: [
      "Validated LLM output against Pydantic schemas with automatic retries, so every run produces the same structure.",
      "Wrote Pytest evaluation suites to measure parsing accuracy across different requirement formats.",
      "Pushed results straight into Redmine so planning output lands where the team works."
    ],
    solution: [
      "Parser that turns a PRD into Epics, user stories, acceptance criteria and development tasks.",
      "Modular prompt templates with Pydantic validation and retry.",
      "Redmine REST API integration that fills backlogs and task boards."
    ],
    outcome: ["PRDs become Redmine Epics, stories and tasks automatically, reducing manual SDLC documentation."],
    stats: [],
    stack: ["Python", "FastAPI", "LangChain", "Pydantic", "Redmine REST API", "Pytest"],
    flow: ["PRD", "Epics", "User stories", "Tasks", "Redmine"]
  },
  {
    id: "ai-chat-voice",
    kind: "internal",
    title: "AI Chat Assistant for Business Data (NL2SQL)",
    client: "Internal business teams",
    role: "Backend and AI workflow",
    when: "Shipped",
    headline: "Plain-language questions turned into validated, read-only SQL over company databases.",
    problem:
      "Data across HR, Product, Cargo and Asset Management systems sat in MySQL and PostgreSQL, reachable only by people who could write SQL.",
    approach: [
      "Modelled the flow as a LangGraph workflow behind a FastAPI service, so each step could be checked separately.",
      "Grounded generation in the real schema with a schema lookup step before writing SQL.",
      "Added SQLGlot guardrails because generated SQL could be destructive: DROP, DELETE and UPDATE are blocked.",
      "Validated each query and fed failures into an error-correction loop instead of returning bad results."
    ],
    solution: [
      "LangGraph pipeline: intent, schema lookup, SQL generation, validation, correction, execution.",
      "SQLGlot AST checks that reject destructive statements before anything runs.",
      "Redis for conversation session state and schema metadata caching.",
      "Chat and voice interfaces for asking questions in plain language."
    ],
    outcome: ["Shipped as a chat and voice assistant covering HR, Product, Cargo and Asset Management data."],
    stats: [{ value: "4", label: "business systems queryable in plain language" }],
    stack: ["Python", "FastAPI", "LangGraph", "SQLGlot", "Redis", "MySQL", "PostgreSQL", "Docker"],
    flow: ["User question", "Schema lookup", "SQL generation", "SQLGlot guardrail", "Execute", "Answer"]
  },
  {
    id: "journey-risk",
    kind: "client",
    title: "Journey Risk Platform",
    client: "National fuel company",
    role: "Backend and risk model",
    when: "In progress",
    headline: "Grading tank-truck routes Red, Yellow or Green before and during each trip.",
    problem:
      "The client moves fuel with ~26,000 tank trucks over ~1,50,000 routes, and each trip needs a risk call before dispatch and alerts on the road.",
    approach: [
      "Designed a five-layer risk model that grades each route section Red, Yellow or Green.",
      "Reduced the pre-trip result to one decision per trip: PROCEED, CAUTION or HOLD_REVIEW.",
      "Pulled in external signals: TomTom truck routing, live incidents, accident blackspots and disaster alerts."
    ],
    solution: [
      "A FastAPI service that combines routing and hazard data into a per-section risk grade.",
      "Pre-trip decision endpoint returning PROCEED / CAUTION / HOLD_REVIEW for a planned route.",
      "In-trip alerts driven by AIS-140 GPS data and sent to the in-cab voice box."
    ],
    outcome: ["In active development."],
    stats: [
      { value: "~26,000", label: "tank trucks" },
      { value: "~1,50,000", label: "routes" },
      { value: "5", label: "risk layers per route section" }
    ],
    stack: ["Python", "FastAPI", "TomTom", "OpenStreetMap", "AWS Bedrock"],
    flow: ["Planned route", "Risk layers", "Red / Yellow / Green", "Pre-trip decision", "AIS-140 GPS", "In-cab alert"]
  }
];
