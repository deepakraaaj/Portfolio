export interface GithubProject {
  id: string;
  title: string;
  repo: string;
  live?: string;
  started: string;
  year: string;
  headline: string;
  problem: string;
  approach: string[];
  solution: string[];
  stack: string[];
  flow: string[];
}

export const githubProjects: GithubProject[] = [
  {
    id: "gh-syncatch",
    title: "SynCatch: Desktop Focus Workspace",
    repo: "https://github.com/deepakraaaj/SynCatch",
    live: "https://syncatch.vercel.app/",
    started: "2026-03-17",
    year: "2026",
    headline: "A desktop app for finishing one mission at a time.",
    problem:
      "Most productivity tools are built to capture everything, which makes it hard to stay on the one task that matters.",
    approach: [
      "Offline-first local SQLite by default, with optional Supabase auth and cloud sync.",
      "Three separate windows: the main planner, an always-on-top HUD for the active task, and a global Quick Add popup.",
      "An AI assistant that works the app through tool calls instead of only chatting.",
    ],
    solution: [
      "Missions and tasks with subtasks, timers, energy and a Definition of Done, plus a What Now? view.",
      "Journal with mood and gratitude tracking, and a Tiptap rich-text notepad.",
      "Deep-work session logging, distraction tracking and momentum charts, shipped as .deb, AppImage, Windows and Android builds.",
    ],
    stack: [
      "Tauri 2",
      "Rust",
      "React 19",
      "TypeScript",
      "Zustand",
      "Tiptap",
      "TailwindCSS",
      "SQLite",
      "Supabase",
      "Cerebras",
    ],
    flow: [
      "Capture a task from anywhere with Ctrl+Shift+Space.",
      "Group tasks under a mission and pick the next action.",
      "Start a focus session; the HUD keeps the task visible on every workspace.",
      "Data is written to local SQLite and synced to Supabase when signed in.",
      "Review sessions, distractions and journal entries in analytics.",
    ],
  },
  {
    id: "gh-trustlens-ai",
    title: "TrustLens AI: Review Trust Checker",
    repo: "https://github.com/deepakraaaj/TrustLens-AI-",
    started: "2026-08-08",
    year: "2026",
    headline: "A Chrome extension that scores whether a product rating deserves trust.",
    problem:
      "Marketplace star ratings include reviews about the wrong product, duplicates and rating bursts, and nothing on the page warns the shopper.",
    approach: [
      "Score the rating itself, not just individual reviews, and do not treat AI-assisted writing as evidence of a fake review.",
      "Keep every score explainable: each one traces back to a named signal with a plain-language reason.",
      "Run embeddings and sentiment locally with open models, so the core pipeline needs no external LLM call.",
    ],
    solution: [
      "WXT Manifest V3 extension with an Amazon adapter that extracts the product and visible reviews.",
      "FastAPI backend with relevance, duplicate, sentiment-mismatch and rating-burst engines feeding a rule-based trust score.",
      "Popup that shows marketplace rating vs trust-adjusted rating, a signal breakdown and flagged reviews, with pytest coverage on each engine.",
    ],
    stack: [
      "TypeScript",
      "React",
      "WXT",
      "Python",
      "FastAPI",
      "Pydantic",
      "sentence-transformers",
      "Hugging Face Transformers",
      "scikit-learn",
      "pandas",
      "pytest",
    ],
    flow: [
      "Shopper opens an Amazon product page and clicks Scan.",
      "The extension extracts the product details and visible reviews.",
      "The backend checks relevance, near-duplicates, sentiment vs stars and rating bursts.",
      "Signals are weighted into a trust score and a trust-adjusted rating.",
      "The popup shows BUY, CAUTION or AVOID with the reasons.",
    ],
  },
  {
    id: "gh-nyc-taxi-etl",
    title: "NYC Taxi ETL Pipeline",
    repo: "https://github.com/deepakraaaj/nyc-taxi-etl-pipeline",
    started: "2026-11-03",
    year: "2026",
    headline: "Loads millions of NYC taxi trips into a validated DuckDB star schema.",
    problem:
      "Raw public taxi trip data is messy, with bad timestamps, impossible values and duplicates that break analysis if loaded as-is.",
    approach: [
      "Quarantine rejected rows with the rule they broke instead of deleting them.",
      "Replace each month in one transaction so re-runs and backfills never duplicate data.",
      "Run quality gates and referential-integrity checks inside the load, rolling back on any failure.",
    ],
    solution: [
      "Extract, transform, quality and load modules behind a CLI, with rules and thresholds in config.yaml.",
      "fact_trips with zone, date and payment-type dimensions, plus an etl_run_log table for every run.",
      "SQL analytics exported to CSV and charts, pytest tests run in GitHub Actions, and a Dockerfile.",
    ],
    stack: ["Python", "DuckDB", "pandas", "SQL", "pytest", "Docker", "GitHub Actions"],
    flow: [
      "Download monthly TLC parquet files with retries and an atomic cache.",
      "Cast types, apply validation rules and derive duration, speed and tip percent.",
      "Send failing rows to quarantine_trips with the violated rule.",
      "Check row counts, null rates and ranges, then load the month in one transaction.",
      "Run the SQL in sql/ to produce reports.",
    ],
  },
  {
    id: "gh-bro-voice-control",
    title: "Bro: Hands-Free Voice Control for Ubuntu",
    repo: "https://github.com/deepakraaaj/Bro",
    started: "2026-11-11",
    year: "2026",
    headline: "Control an Ubuntu laptop by voice, running on a normal CPU.",
    problem:
      "When your hands or keyboard cannot be used, there is no simple way to drive a Linux desktop.",
    approach: [
      "A rule-based router handles most commands instantly, with a 26M tool-calling model only for odd phrasing.",
      "Questions go to a local Ollama model, and the mic stays closed until you ask.",
      "Risky actions need a spoken yes, and a safety filter refuses sudo, disk formatting and destructive shell commands.",
    ],
    solution: [
      "Top-bar button over D-Bus, a keyboard shortcut and an optional offline Hey Jarvis wake word.",
      "Actions for apps, browser and YouTube, media, Wi-Fi, Bluetooth, volume, keyboard and mouse, and timers.",
      "systemd user service plus a test harness that fakes the system for recorded command and safety checks.",
    ],
    stack: [
      "Python",
      "Ollama",
      "Cactus Needle",
      "openWakeWord",
      "Piper TTS",
      "SpeechRecognition",
      "D-Bus",
      "systemd",
    ],
    flow: [
      "Click Bro, press Ctrl+Alt+Space or say Hey Jarvis.",
      "Audio is transcribed with Google speech-to-text.",
      "The router matches a built-in action, or asks the Needle model or local LLM.",
      "Names are matched against installed apps, saved Wi-Fi and paired Bluetooth devices.",
      "Bro replies with a Piper voice and an on-screen bubble.",
    ],
  },
  {
    id: "gh-anchor-recovery",
    title: "Anchor: Recovery Companion",
    repo: "https://github.com/deepakraaaj/anchor-recovery",
    live: "https://anchor-recovery-seven.vercel.app",
    started: "2026-11-20",
    year: "2026",
    headline: "Gemini-powered support for people facing substance use, and their caregivers.",
    problem:
      "In a craving or overdose scare, people cannot search or read long pages, and existing resources are long and text-heavy.",
    approach: [
      "Zero-typing flows: tap a situation and intensity, speak, or take a photo.",
      "Deterministic safety rules can only raise urgency, and helpline numbers come from a verified list, never from the model.",
      "No fake output: if Gemini is down the API returns 503 with real helplines.",
    ],
    solution: [
      "Express API with zod validation, Helmet CSP, rate limiting and an LRU cache for explainers.",
      "Features for step-by-step interventions, voice check-in, photo safety scan, emergency phone scripts and learning topics in English, Hindi and Tamil.",
      "Vanilla JS frontend with no build step, read-aloud output, a Dockerfile for Cloud Run and node:test API tests.",
    ],
    stack: [
      "JavaScript",
      "Node.js",
      "Express",
      "Gemini API",
      "zod",
      "Helmet",
      "Docker",
      "Cloud Run",
      "Vercel",
    ],
    flow: [
      "User taps a situation, records a voice check-in or takes a photo.",
      "The server validates the request and wraps profile text as data.",
      "Gemini returns structured JSON for the intervention or analysis.",
      "Safety rules escalate overdose and crisis cases.",
      "The answer is shown and can be read aloud, with SOS helplines always visible.",
    ],
  },
];
