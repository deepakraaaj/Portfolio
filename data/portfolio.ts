export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Project {
  id: string;
  title: string;
  domain: string;
  description: string;
  contribution: string;
  impact: string;
  tags: string[];
  workflow: string[];
}

export interface Metric {
  value: number;
  suffix: string;
  label: string;
}

export interface Experience {
  company: string;
  role: string;
  duration: string;
  description: string;
}

export interface Certification {
  title: string;
  issuer?: string;
}

export interface Education {
  institution: string;
  location: string;
  degree: string;
  cgpa: string;
  duration: string;
}

export interface Profile {
  name: string;
  role: string;
  roles: string[];
  tagline: string;
  recruiterNote: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  github: string;
  linkedin: string;
}

export const profileData: Profile = {
  name: "Deepakraj B",
  role: "Software Developer",
  roles: [
    "Software Developer",
    "Product Engineer",
    "AI Workflow Builder",
    "Full-Stack Problem Solver",
  ],
  tagline: "I turn real operational problems into software people actually use — from RFID on an Army camp to AI agents that answer in plain language.",
  recruiterNote: "A quick snapshot of my role, stack, and recent work.",
  location: "Chennai, Tamil Nadu",
  email: "deepakrajbm@zohomail.in",
  phone: "9500756675",
  summary: "Software Developer with strong problem-solving ability and hands-on experience in product development, AI-enabled systems, automation workflows, and real-world business applications. Skilled at requirement understanding, system thinking, debugging, validation, and delivering practical solutions using Java, Python, React, Android, SQL, and modern engineering tools in a product-based company environment.",
  github: "https://github.com/deepakraaaj/",
  linkedin: "https://www.linkedin.com/in/deepakraj-b-62a875201/"
};

export const impactMetrics: Metric[] = [
  { value: 5, suffix: "", label: "Production systems shipped" },
  { value: 2, suffix: "", label: "National-scale deployments" },
  { value: 14, suffix: " days", label: "Fastest full-stack delivery" },
  { value: 6, suffix: "+", label: "Domains delivered across" },
];

export const skillGroups: SkillGroup[] = [
  {
    category: "Technical Skills",
    items: ["System Design", "Python", "JavaScript", "PostgreSQL", "MySQL", "REST APIs", "HTML", "CSS"]
  },
  {
    category: "Frameworks",
    items: ["Spring Boot", "FastAPI", "LangGraph", "LangChain", "React", "Next.js", "Android", "Frappe", "ERPNext"]
  },
  {
    category: "Tools",
    items: ["Git", "Docker", "Redis", "Redmine", "Postman", "AWS EC2"]
  },
  {
    category: "Others",
    items: ["AI Product Development", "Agentic Workflows", "NL2SQL", "Requirement Analysis", "API Design", "Debugging"]
  }
];

export const experienceData: Experience[] = [
  {
    company: "Kritilabs Technologies Private Limited, Chennai",
    role: "Software Developer",
    duration: "July 2024 – Present",
    description: "Worked on product development across AI-enabled systems, RFID tracking, video analytics, ERP workflows, and automation tools. Contributed to requirement understanding, workflow design, frontend and backend development, debugging, and delivery of practical real-world solutions."
  }
];

export const projectsData: Project[] = [
  {
    id: "sentinel-kote",
    title: "Sentinel Kote - Offline RFID-Based Weapon Inventory Tracking System",
    domain: "Indian Army / Inventory Tracking / RFID",
    description: "Built an offline RFID-based weapon inventory tracking system to replace manual ledger-based issue and return workflows. Gathered requirements directly from Army camp soldiers and delivered the Android app, React UI, and Java backend end-to-end within 2 weeks. Implemented guided UI walkthroughs for faster user onboarding.",
    contribution: "End-to-end development of the Android app, React UI, and Java backend within 2 weeks after gathering direct requirements from Army camp soldiers.",
    impact: "Replaced paper ledgers for a live Army camp — full stack shipped in 14 days.",
    tags: ["RFID", "Android", "React", "Java Backend", "Offline System", "Inventory Tracking"],
    workflow: ["Manual Ledger", "RFID Scan", "Offline App", "Inventory Log", "Audit Tracking"]
  },
  {
    id: "crowd-monitoring",
    title: "Crowd Monitoring - Indian Railways",
    domain: "Indian Railways / AI Video Analytics / Crowd Monitoring",
    description: "Worked on an AI video analytics-based crowd monitoring solution for Indian Railways, deployed at Naini and Prayagraj Chheoki railway stations. Supported real-time crowd visibility, monitoring workflows, and scalable operational tracking through the REMP platform.",
    contribution: "Contributed to crowd visibility features, monitoring workflows, and operational tracking integrations.",
    impact: "Deployed and running live at 2 Indian Railways stations.",
    tags: ["AI Video Analytics", "Crowd Monitoring", "REMP Platform", "Dashboard", "Monitoring Workflows"],
    workflow: ["CCTV Feed", "AI Video Analytics", "Crowd Monitoring", "Dashboard", "Operational Tracking"]
  },
  {
    id: "i-kendrait",
    title: "I-Kendrait - Vehicle Tracking and Smart Lock Management",
    domain: "Fleet Operations / Vehicle Tracking / Smart Locking",
    description: "Built responsive UI screens for vehicle tracking, trip history, alerts, and live API-based status updates. Integrated map-based tracking using React and Leaflet.js to improve fleet visibility and operational monitoring. Also worked on OTP-based smart lock operations, real-time lock status, remote control, and approval-based access flows.",
    contribution: "Built responsive UI screens, integrated Leaflet.js maps, and developed OTP workflows and remote lock control flows.",
    impact: "Real-time fleet visibility with OTP-secured remote lock control.",
    tags: ["React", "Leaflet.js", "APIs", "Vehicle Tracking", "Smart Lock", "OTP Workflow"],
    workflow: ["Vehicle Tracking", "Map View", "Trip History", "Alerts", "Smart Lock", "Approval Flow"]
  },
  {
    id: "autosdlc",
    title: "AutoSDLC - PRD to Epic, Stories, Tasks and Redmine Automation",
    domain: "AI Automation / SDLC / Project Management",
    description: "Built an automation system that converts PRDs into structured Epics, User Stories, and development Tasks. Integrated task creation with Redmine to move planning outputs directly into project execution workflows and reduce manual SDLC documentation effort.",
    contribution: "Built the automated generation pipeline from PRDs to Redmine tasks.",
    impact: "Turns a PRD into Epics, stories, and live Redmine tasks automatically.",
    tags: ["AI Automation", "SDLC", "Redmine", "PRD", "Agile Workflow"],
    workflow: ["PRD", "Epic", "User Stories", "Tasks", "Redmine"]
  },
  {
    id: "ai-chat-voice",
    title: "AI Chat and Voice Assistant for Organizational Data Access",
    domain: "AI Workflow / NL2SQL / Internal Data Access",
    description: "Created an advanced chat and voice assistant that simplifies data access across HR, Product, Cargo, and Asset Management systems. Worked on natural language interaction, workflow routing, database interaction, and structured response generation.",
    contribution: "Implemented NL2SQL routing, LangGraph workflow routing, database query generation, and FastAPI backend integration.",
    impact: "Plain-language and voice data access across 4 internal systems.",
    tags: ["AI Workflows", "NL2SQL", "LangGraph", "FastAPI", "SQL", "Redis"],
    workflow: ["User Query", "Intent Understanding", "Workflow Routing", "Data Access", "Response"]
  }
];

export const productThinkingSteps = [
  { step: 1, title: "Understand the real user problem" },
  { step: 2, title: "Break the requirement into workflows" },
  { step: 3, title: "Identify edge cases" },
  { step: 4, title: "Design the system flow" },
  { step: 5, title: "Build the working solution" },
  { step: 6, title: "Validate and debug" },
  { step: 7, title: "Improve based on real usage" }
];

export const aiEngineeringApproach = {
  intro: "Building AI-enabled systems is not just about prompting. I focus on context design, workflow orchestration, validation, error handling, fallback flows, integration, and real-world usability.",
  cards: [
    { title: "Context Design", description: "Structuring dynamic context windows and prompt schemas for precise agent steering." },
    { title: "Workflow Orchestration", description: "Building multi-agent state machines to handle complex decision trees." },
    { title: "Validation", description: "Validating outputs programmatically to ensure adherence to data schemas and business rules." },
    { title: "Error Handling", description: "Designing graceful degradation paths when LLM calls fail or hallucinate." },
    { title: "Integration", description: "Connecting AI agents to databases, issue trackers like Redmine, and internal tools." },
    { title: "Usability", description: "Ensuring AI features are reliable, fast, and seamlessly fit user daily workflows." }
  ]
};

export const certificationsData: Certification[] = [
  { title: "Machine Learning" },
  { title: "Python Crash Course", issuer: "Google" },
  { title: "Software Engineering", issuer: "IBM" },
  { title: "Backend Development", issuer: "Meta" },
  { title: "Frontend Development", issuer: "Meta" }
];

export const educationData: Education[] = [
  {
    institution: "Sastra Deemed to be University",
    location: "Kumbakonam, Thanjavur, Tamil Nadu",
    degree: "Bachelor of Technology - Computer Science Engineering",
    cgpa: "7.2955",
    duration: "2020 – 2024"
  }
];
