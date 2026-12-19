export type AppCategory = "Mobile" | "Web" | "Desktop" | "AI";
export type WatermarkIcon =
  | "hourglass" | "route" | "knight" | "branch" | "fileStack" | "blueprint" | "heart" | "bolt"
  | "imageLock" | "mic" | "clipboard" | "lens" | "wave";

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
    // COPY: rewritten 2026-12-19, owner to review
    id: "syncatch",
    name: "SynCatch",
    pitch: "All your notes and tasks in one place.",
    tag: "Desktop focus workspace",
    categories: ["Desktop", "Mobile"],
    flagship: true,
    watermark: "hourglass",
    live: "https://syncatch.vercel.app/",
    source: gh("SynCatch"),
    accent: "#82E7DC",
    logo: "/apps/logos/syncatch.svg",
    screenshot: "/apps/syncatch.png",
    why: "Notes on your phone, tasks on your laptop, plans in a browser tab. SynCatch keeps them in one app, synced across mobile, web and desktop.",
    how: [
      "Group work into missions. Every task has its own timer and a clear definition of done.",
      "Works offline on local storage, with optional cloud sync so phone, web and desktop stay in step.",
      "An always-on-top bar keeps your current task in view, and an AI assistant can add, finish and summarise tasks for you.",
    ],
    stack: ["Tauri 2", "Rust", "React 19", "TypeScript", "SQLite", "Supabase"],
    builds: [
      { id: "android", label: "Android APK" },
      { id: "linux", label: "Linux (.deb)" },
      { id: "windows", label: "Windows (.exe)" },
    ],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "thodari",
    name: "Thodari",
    pitch: "No one gets left behind.",
    tag: "Group location for rides and treks",
    categories: ["Mobile", "Web"],
    flagship: true,
    watermark: "route",
    source: gh("Thodari"),
    accent: "#10A070",
    logo: "/apps/logos/thodari.png",
    why: "On a group ride, someone takes a wrong turn and nobody notices until the next stop. Thodari puts the whole group on one map and warns everyone the moment someone drifts away.",
    how: [
      "Start a ride and share a 6-letter code. No account or phone number needed.",
      "When someone drifts too far, everyone hears who it is, which street they are on and how far away, even with the phone locked.",
      "One tap opens directions to them, and hold-to-talk sends a voice note to the whole group.",
    ],
    stack: ["Android", "Web"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "knightscope",
    name: "KnightScope",
    pitch: "Free chess game reviews, no daily limit.",
    tag: "Chess game review and practice",
    categories: ["Mobile", "Web"],
    flagship: true,
    watermark: "knight",
    live: "https://knightscope-delta.vercel.app",
    accent: "#81B64C",
    logo: "/apps/logos/knightscope.svg",
    screenshot: "/apps/knightscope.png",
    screenshotDark: "/apps/knightscope-dark.png",
    why: "Popular chess sites keep full game review behind a paywall or a daily limit. KnightScope reviews every game free, on your own phone, and turns the mistakes you repeat into practice.",
    how: [
      "Stockfish runs on your own device, so there are no accounts, API keys, servers or review limits.",
      "Remembers the mistakes you keep making and turns them into practice positions from your own games.",
      "One codebase ships as an installable web app, an Android app and an iOS project.",
    ],
    stack: ["TypeScript", "Stockfish", "Capacitor", "PWA", "Vitest", "Playwright"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "raceum",
    name: "Raceum",
    pitch: "Stop losing track of your resume versions.",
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
    why: "You tweak your resume for every role you apply to, and soon you have five files called final_v3 and no idea which one went where. Raceum keeps a resume for each application with its full version history, so you can always find the one you sent.",
    how: [
      "Every saved version keeps a full copy and a short note on what changed, suggested for you.",
      "Upload your current resume and Raceum reads it in, so you never start from a blank page.",
      "Paste a job description to get a fit score with the skills you match and the ones you are missing.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "resumewarehouse",
    name: "Resume Warehouse",
    pitch: "One tailored resume per role, ready to send.",
    tag: "Versioned resumes and a job-hunt workbench",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "fileStack",
    source: gh("Resume-warehouse"),
    accent: "#FFB547",
    logo: "/apps/logos/resumewarehouse.svg",
    why: "Applying for Python, full stack and GenAI roles means a different resume for each, while company research and interview practice sit scattered across notes and tabs. Resume Warehouse keeps a one page resume for every role you target, plus a job hunt workbench for everything around it.",
    how: [
      "Each role gets its own versioned one page resume, edited online, built to PDF and checked for page fit, contact links and buzzwords.",
      "Researches each company you target with numbered sources, and answers about you use only the profile facts you mark as safe to claim.",
      "Voice mock interviews are transcribed and scored, and feed a readiness score for each company.",
    ],
    stack: ["Node.js", "React", "TypeScript", "Vite", "Puppeteer", "Gemini", "Vercel"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "specarc",
    name: "SpecArc",
    pitch: "Turn a rough idea into a clear plan.",
    tag: "AI product briefs and architecture",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "blueprint",
    source: gh("Vellarc"),
    accent: "#6D4CF2",
    logo: "/apps/logos/specarc.svg",
    why: "You have an app idea in your head, but when you explain it to a developer it comes out vague and half finished. SpecArc interviews you about the idea and turns your answers into a build-ready brief with an architecture diagram.",
    how: [
      "An AI assistant asks you questions and drafts a structured brief from your answers.",
      "A step-by-step editor covers the problem, users, features, metrics, design, testing and deployment.",
      "Draw the system architecture by hand or let AI suggest one from the brief. The AI key stays on the server.",
    ],
    stack: ["React", "Supabase", "Gemini"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "thunai",
    name: "Thunai",
    pitch: "Support in your language when a craving hits.",
    tag: "Multilingual AI recovery companion",
    categories: ["Web", "AI"],
    flagship: false,
    watermark: "heart",
    live: "https://web-three-nu-14.vercel.app",
    source: gh("Thunai"),
    accent: "#ec4899",
    screenshot: "/apps/thunai.png",
    why: "When you are trying to quit alcohol or tobacco, the hardest part is the few minutes a craving hits, and typing out how you feel is the last thing you can do. Thunai responds with one tap, in your own language, and brings in someone you trust.",
    how: [
      "One-tap SOS gives a spoken, personal coping response and a direct call to your chosen supporter.",
      "Talks naturally in English, Tamil, Tanglish, Hindi and Hinglish.",
      "Warns you near a familiar wine shop, shows the money you have saved, and sends live alerts to a caregiver.",
    ],
    stack: ["Supabase", "AI", "Realtime alerts"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "omnidot",
    name: "OmniDot",
    pitch: "Small automations for the little things you forget.",
    tag: "Local-first Android automations",
    categories: ["Mobile"],
    flagship: false,
    watermark: "bolt",
    source: gh("OmniDot"),
    accent: "#1FC7B2",
    logo: "/apps/logos/omnidot.svg",
    why: "You plug in your phone at night but forget to switch on the socket, and wake up to a flat battery. Leave OmniDot running and it says \"Charging started\" the moment power actually flows, so if you hear nothing, you know to check the switch.",
    how: [
      "Build \"when this happens, do that\" workflows from the charger, battery, unlock, headphones, Wi-Fi and WhatsApp messages.",
      "Actions include speaking in a calm voice, notifications, vibration and webhooks to Discord, Slack, Home Assistant or n8n.",
      "Daily goals show up as dots on your lock screen, and your data stays on your phone.",
    ],
    stack: ["Android"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "gallery",
    name: "Gallery",
    pitch: "A gallery that keeps private photos private.",
    tag: "Private offline photo gallery",
    categories: ["Mobile"],
    flagship: false,
    watermark: "imageLock",
    accent: "#E0915A",
    logo: "/apps/logos/gallery.svg",
    why: "You hand your phone to a friend to show one photo, and they start swiping. Gallery works like a normal phone gallery, but keeps sensitive photos in a hidden, encrypted space, and the app has no internet access at all.",
    how: [
      "A hidden Private space with no icon or label anywhere, opened by fingerprint or PIN, locks the moment you leave.",
      "Hidden photos are encrypted on the phone, and screenshots are blocked inside Private.",
      "Timeline, albums and memories all work offline. Nothing leaves the phone: no cloud, accounts or analytics.",
    ],
    stack: ["Android"],
    builds: [{ id: "android", label: "Android APK" }],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "bro",
    name: "Bro",
    pitch: "Use your Linux laptop without touching it.",
    tag: "Hands-free voice control for Ubuntu",
    categories: ["Desktop", "AI"],
    flagship: false,
    watermark: "mic",
    source: gh("Bro"),
    accent: "#ef4444",
    why: "Your hands are full or the keyboard is out of reach, and you just want to pause the video or turn the volume down. Bro lets you run an Ubuntu laptop by voice, and the microphone stays closed until you ask.",
    how: [
      "Say things like \"pause\", \"volume 40\" or \"connect to my headphones\". Simple rules handle most commands instantly.",
      "Copes with imperfect speech by matching names against your real apps, Wi-Fi networks and Bluetooth devices.",
      "Runs on a normal laptop CPU, answers questions with a local model, and waits for a spoken yes before anything risky.",
    ],
    stack: ["Python", "Ollama", "openWakeWord", "Piper TTS", "systemd"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "stash",
    name: "Stash",
    pitch: "Get back what you copied ten minutes ago.",
    tag: "Win+V style clipboard manager",
    categories: ["Desktop"],
    flagship: false,
    watermark: "clipboard",
    source: gh("stash"),
    accent: "#E95420",
    screenshot: "/apps/stash.png",
    why: "You copy a link, then copy something else, and the link is gone. Stash brings Windows-style clipboard history to Linux: press Super+V and pick anything you copied earlier.",
    how: [
      "The popup opens at your pointer in about 25 ms and pastes your pick straight into the app you were using.",
      "Keeps text and images, and pinned favourites survive restarts and Clear all.",
      "Built for GNOME on Wayland. Skips items password managers mark as secret, and keeps history on your machine only.",
    ],
    stack: ["Linux", "GNOME Wayland"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "trustlens",
    name: "TrustLens AI",
    pitch: "Is that 4.5-star rating real?",
    tag: "Chrome extension for review trust",
    categories: ["AI"],
    flagship: false,
    watermark: "lens",
    source: gh("TrustLens-AI-"),
    accent: "#22c55e",
    why: "On shopping sites like Amazon and Flipkart, a product shows 4.5 stars, but open the reviews and they are missing or describe a different product. TrustLens checks the reviews behind the rating and tells you whether it deserves your trust, and why.",
    how: [
      "Flags reviews about a different product or variant, duplicates, sudden rating bursts and 5-star ratings with negative text.",
      "Shows a trust-adjusted rating next to the original, a plain-language reason for every score, and a BUY, CAUTION or AVOID verdict.",
      "Works on Amazon product pages today. Open models run the analysis, so no paid AI service is needed.",
    ],
    stack: ["TypeScript", "WXT", "Python", "FastAPI", "scikit-learn"],
  },
  {
    // COPY: rewritten 2026-12-19, owner to review
    id: "soundcraft",
    name: "SoundCraft Studio",
    pitch: "Hear the music theory you are learning.",
    tag: "Music theory and arrangement engine",
    categories: ["Desktop"],
    flagship: false,
    watermark: "wave",
    source: gh("SoundTrack"),
    accent: "#d946ef",
    why: "Music theory books explain chords and progressions, but you cannot hear them on the page. SoundCraft Studio is a desktop app with a playable piano and synth, built on engines for harmony, rhythm and arrangement.",
    how: [
      "Separate C++ engines for harmony, rhythm, theory, analysis and arrangement, coordinated by one state manager.",
      "A built-in synth with sine, square, sawtooth and triangle waves, played from an on-screen piano.",
      "Import a song's details as JSON and it maps out the chord progression.",
    ],
    stack: ["C++", "JUCE"],
  },
];

export function filterApps(list: AppProduct[], chip: "All" | AppCategory): AppProduct[] {
  return chip === "All" ? list : list.filter((a) => a.categories.includes(chip));
}

// Accessible name for a tile: the visible Live/Download badges are inside the button,
// so they must be part of its label.
export function tileLabel(app: AppProduct): string {
  return `${app.name}, ${app.pitch}` + (app.live ? ", live" : "") + (app.builds?.length ? ", download available" : "");
}
