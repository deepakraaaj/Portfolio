export type AppCategory = "Mobile" | "Web" | "Desktop" | "AI";
export type WatermarkIcon =
  | "hourglass" | "route" | "knight" | "branch" | "blueprint" | "heart" | "anchor" | "bolt"
  | "imageLock" | "mic" | "clipboard" | "lens" | "plug" | "taxi" | "wave";

export interface AppProduct {
  id: string;
  name: string;
  pitch: string;
  tag: string;
  categories: AppCategory[];
  flagship: boolean;
  watermark: WatermarkIcon;
  live?: string;
  source?: string; // only for public repos
  screenshot?: string; // "/apps/<id>.png" (light, or the only one)
  screenshotDark?: string; // "/apps/<id>-dark.png", shown in dark mode when present
  logo?: string; // "/apps/logos/<id>.svg|png"
  accent: string; // sampled from the real logo where there is one
  why: string;
  how: string[];
  stack: string[];
  builds?: { id: string; label: string }[]; // client-safe build list
}

const gh = (repo: string) => `https://github.com/deepakraaaj/${repo}`;

export const apps: AppProduct[] = [
  {
    id: "syncatch",
    name: "SynCatch",
    pitch: "Finish one mission at a time.",
    tag: "Desktop focus workspace",
    categories: ["Desktop", "Mobile"],
    flagship: true,
    watermark: "hourglass",
    live: "https://syncatch.vercel.app/",
    source: gh("SynCatch"),
    accent: "#82E7DC",
    logo: "/apps/logos/syncatch.svg",
    screenshot: "/apps/syncatch.png",
    why: "Most productivity tools are built to capture everything, which makes it hard to stay on the one task that matters.",
    how: [
      "Offline-first local SQLite by default, with optional cloud sync.",
      "Three windows: the planner, an always-on-top HUD for the active task, and a global Quick Add popup.",
      "An AI assistant that works the app through tool calls instead of only chatting.",
    ],
    stack: ["Tauri 2", "Rust", "React 19", "TypeScript", "SQLite", "Supabase"],
    builds: [
      { id: "android", label: "Android APK" },
      { id: "linux", label: "Linux (.deb)" },
      { id: "windows", label: "Windows (.exe)" },
    ],
  },
  {
    // COPY: needs owner review
    id: "thodari",
    name: "Thodari",
    pitch: "Never lose anyone on the trip.",
    tag: "Group location for rides and treks",
    categories: ["Mobile", "Web"],
    flagship: true,
    watermark: "route",
    source: gh("GroupTrace"),
    accent: "#10A070",
    logo: "/apps/logos/thodari.png",
    why: "On rides, treks and trips, people fall behind and nobody notices until it is too late. Thodari is Tamil for 'follow along'.",
    how: [
      "Everyone in the group shares their location.",
      "You know the moment someone falls behind, and where they are.",
    ],
    stack: ["Android", "Web"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: needs owner review
    id: "knightscope",
    name: "KnightScope",
    pitch: "Learn from your own chess mistakes.",
    tag: "Chess game review and practice",
    categories: ["Mobile", "Web"],
    flagship: true,
    watermark: "knight",
    live: "https://knightscope-delta.vercel.app",
    accent: "#81B64C",
    logo: "/apps/logos/knightscope.svg",
    screenshot: "/apps/knightscope.png",
    screenshotDark: "/apps/knightscope-dark.png",
    why: "Every game teaches you something, but it is hard to spot the mistakes you keep repeating.",
    how: [
      "Reviews your finished games with Stockfish on your own device.",
      "Remembers repeated mistakes and turns them into practice positions from your own games.",
      "One codebase for a web app (installable PWA), Android and iOS, with no accounts, API keys or servers.",
    ],
    stack: ["TypeScript", "Stockfish", "Capacitor", "PWA", "Vitest", "Playwright"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: needs owner review
    id: "raceum",
    name: "Raceum",
    pitch: "Build resumes that fit the job.",
    tag: "AI resume builder",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "branch",
    live: "https://raceum.vercel.app",
    source: gh("CareerCommit"),
    accent: "#A855F7",
    logo: "/apps/logos/raceum.svg",
    screenshot: "/apps/raceum.png",
    screenshotDark: "/apps/raceum-dark.png",
    why: "Tailoring a resume to each job is slow, and old versions get lost.",
    how: [
      "Keeps a version history of every resume.",
      "Parses an existing resume and matches it against a job description.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase"],
  },
  {
    // COPY: needs owner review
    id: "specarc",
    name: "SpecArc",
    pitch: "Turn rough ideas into build-ready briefs.",
    tag: "AI product briefs and architecture",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "blueprint",
    source: gh("Vellarc"),
    accent: "#6D4CF2",
    logo: "/apps/logos/specarc.svg",
    why: "Rough product ideas are hard to hand to a team until someone writes them down properly.",
    how: [
      "An AI interview turns a rough idea into a build-ready brief.",
      "Generates architecture diagrams alongside the brief.",
    ],
    stack: ["React", "Supabase", "Gemini"],
  },
  {
    // COPY: needs owner review
    id: "thunai",
    name: "Thunai",
    pitch: "A recovery companion that speaks your language.",
    tag: "Multilingual AI recovery companion",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "heart",
    live: "https://web-three-nu-14.vercel.app",
    source: gh("Thunai"),
    accent: "#ec4899",
    screenshot: "/apps/thunai.png",
    why: "People in recovery need support in their own language, and caregivers need to know when something is wrong.",
    how: [
      "Multilingual, location-aware AI companion with Thunai and Sahara conversations.",
      "One-tap SOS, savings motivation, and realtime caregiver alerts.",
    ],
    stack: ["Supabase", "AI", "Realtime alerts"],
  },
  {
    id: "anchor",
    name: "Anchor",
    pitch: "Calm, tap-first help in a craving.",
    tag: "Recovery companion",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "anchor",
    live: "https://anchor-recovery-seven.vercel.app",
    source: gh("anchor-recovery"),
    accent: "#7FE0C8",
    logo: "/apps/logos/anchor.svg",
    screenshot: "/apps/anchor.png",
    screenshotDark: "/apps/anchor-dark.png",
    why: "In a craving or overdose scare, people cannot search or read long pages, and existing resources are long and text-heavy.",
    how: [
      "Zero-typing flows: tap a situation and intensity, speak, or take a photo.",
      "Safety rules can only raise urgency, and helpline numbers come from a verified list, never from the model.",
      "If Gemini is down it returns real helplines instead of fake output.",
    ],
    stack: ["Node.js", "Express", "Gemini API", "Docker", "Cloud Run"],
  },
  {
    // COPY: needs owner review
    id: "omnidot",
    name: "OmniDot",
    pitch: "Small automations and daily goals.",
    tag: "Local-first Android automations",
    categories: ["Mobile"],
    flagship: false,
    watermark: "bolt",
    source: gh("OmniDot"),
    accent: "#1FC7B2",
    logo: "/apps/logos/omnidot.svg",
    why: "Small daily automations and goals should not need an account or a cloud service.",
    how: [
      "Local-first: your data stays on your phone.",
      "Event-triggered workflows and lock-screen dot views.",
    ],
    stack: ["Android"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: needs owner review
    id: "gallery",
    name: "Gallery",
    pitch: "An offline gallery with a hidden vault.",
    tag: "Private offline photo gallery",
    categories: ["Mobile"],
    flagship: false,
    watermark: "imageLock",
    accent: "#E0915A",
    logo: "/apps/logos/gallery.svg",
    why: "Photos you want kept private should not depend on an internet connection or a cloud service.",
    how: [
      "Works fully offline, and the app has no internet permission.",
      "A hidden, encrypted Private space for sensitive photos.",
    ],
    stack: ["Android"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    id: "bro",
    name: "Bro",
    pitch: "Control your Linux laptop by voice.",
    tag: "Hands-free voice control for Ubuntu",
    categories: ["Desktop", "AI"],
    flagship: false,
    watermark: "mic",
    source: gh("Bro"),
    accent: "#ef4444",
    why: "When your hands or keyboard cannot be used, there is no simple way to drive a Linux desktop.",
    how: [
      "A rule-based router handles most commands instantly, with a small model only for odd phrasing.",
      "The mic stays closed until you ask, and risky actions need a spoken yes.",
      "Runs on a normal CPU, with questions answered by a local Ollama model.",
    ],
    stack: ["Python", "Ollama", "openWakeWord", "Piper TTS", "systemd"],
  },
  {
    // COPY: needs owner review
    id: "stash",
    name: "Stash",
    pitch: "Clipboard history for Linux.",
    tag: "Win+V style clipboard manager",
    categories: ["Desktop"],
    flagship: false,
    watermark: "clipboard",
    source: gh("stash"),
    accent: "#a855f7",
    screenshot: "/apps/stash.png",
    why: "Linux has no built-in clipboard history like the Windows Win+V popup.",
    how: [
      "An instant Super+V popup with your recent text and images.",
      "Pin items and auto-paste. Ready for GNOME Wayland.",
    ],
    stack: ["Linux", "GNOME Wayland"],
  },
  {
    id: "trustlens",
    name: "TrustLens AI",
    pitch: "Know if a star rating deserves trust.",
    tag: "Chrome extension for review trust",
    categories: ["AI"],
    flagship: false,
    watermark: "lens",
    source: gh("TrustLens-AI-"),
    accent: "#22c55e",
    why: "Marketplace star ratings include reviews about the wrong product, duplicates and rating bursts, and nothing on the page warns the shopper.",
    how: [
      "Scores the rating itself, with every score traced to a named signal and a plain-language reason.",
      "Runs embeddings and sentiment locally with open models, so the core needs no external LLM call.",
      "The popup shows BUY, CAUTION or AVOID with the reasons.",
    ],
    stack: ["TypeScript", "WXT", "Python", "FastAPI", "scikit-learn"],
  },
  {
    // COPY: needs owner review
    id: "fastmcp",
    name: "FastMCP",
    pitch: "Let AI agents safely query business data.",
    tag: "Multi-app MCP server",
    categories: ["AI"],
    flagship: false,
    watermark: "plug",
    source: gh("FastMCP"),
    accent: "#06b6d4",
    why: "Enterprise AI agents need a safe way to find and use data across several applications.",
    how: [
      "One MCP server for multiple apps, with schema discovery and workflows.",
      "Guarded SQL execution, served with vLLM.",
    ],
    stack: ["FastMCP", "vLLM", "SQL"],
  },
  {
    id: "nyctaxi",
    name: "NYC Taxi ETL",
    pitch: "Millions of taxi trips, cleaned and loaded.",
    tag: "Data pipeline",
    categories: ["AI"],
    flagship: false,
    watermark: "taxi",
    source: gh("nyc-taxi-etl-pipeline"),
    accent: "#eab308",
    why: "Raw public taxi trip data is messy, with bad timestamps, impossible values and duplicates that break analysis if loaded as-is.",
    how: [
      "Rejected rows are quarantined with the rule they broke instead of deleted.",
      "Each month is replaced in one transaction, so re-runs never duplicate data.",
      "Quality gates run inside the load and roll back on any failure.",
    ],
    stack: ["Python", "DuckDB", "pandas", "SQL", "Docker", "GitHub Actions"],
  },
  {
    // COPY: needs owner review
    id: "soundcraft",
    name: "SoundCraft Studio",
    pitch: "Music theory and arrangement, on your desktop.",
    tag: "Music theory and arrangement engine",
    categories: ["Desktop"],
    flagship: false,
    watermark: "wave",
    source: gh("SoundTrack"),
    accent: "#d946ef",
    why: "Working out harmony and arrangement by hand is slow.",
    how: ["A desktop music theory, harmony and arrangement engine built natively in C++ with JUCE."],
    stack: ["C++", "JUCE"],
  },
];

export function filterApps(list: AppProduct[], chip: "All" | AppCategory): AppProduct[] {
  return chip === "All" ? list : list.filter((a) => a.categories.includes(chip));
}
