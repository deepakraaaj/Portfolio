export interface SkillGroup {
  category: string;
  /** One line of shipped evidence, so the skills read as proof, not a list. */
  proof: string;
  /** The headline skills, shown emphasised. */
  core: string[];
  /** Supporting skills, shown quieter. */
  items: string[];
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
  role: "Software Engineer",
  roles: ["Software Engineer"],
  tagline: "I go on-site, learn how the work actually runs, and turn messy operational problems into systems people use.",
  recruiterNote: "Software Engineer at KritiLabs, Chennai, since July 2024. B.Tech CSE, SASTRA, 2020 to 2024.",
  location: "Chennai, Tamil Nadu",
  email: "deepakrajbm@zohomail.in",
  phone: "9500756675",
  summary: "Software Engineer at KritiLabs, Chennai, since July 2024. I led a small team that took ERPNext from scratch to go-live for a 700-employee, 4-unit manufacturer, built an RFID weapon-tracking system solo in under a week for a defence camp, and wrote backend services for crowd monitoring at 2 railway stations during a major 2025 event. I also built an NL2SQL assistant on LangGraph with SQLGlot guardrails, and I am now building a journey risk platform for a national fuel company's ~26,000 tank trucks. I work across Java, Python, React, Android and SQL.",
  github: "https://github.com/deepakraaaj/",
  linkedin: "https://www.linkedin.com/in/deepakraj-b-62a875201/"
};

export const skillGroups: SkillGroup[] = [
  {
    category: "LLMs & NL2SQL",
    proof: "Built an NL2SQL assistant in LangGraph over MySQL and PostgreSQL, with SQLGlot blocking DROP, DELETE and UPDATE.",
    core: ["LangGraph", "NL2SQL", "LangChain"],
    items: ["SQLGlot", "Pydantic", "FastMCP / MCP", "ChromaDB", "AWS Bedrock", "Redmine API"]
  },
  {
    category: "Backend & Databases",
    proof: "Building the FastAPI risk service for a ~26,000-truck fuel fleet: each trip gets PROCEED, CAUTION or HOLD_REVIEW.",
    core: ["Python", "FastAPI", "PostgreSQL"],
    items: ["Java", "Spring Boot", "Django", "REST APIs", "WebSockets", "Webhooks", "MySQL", "Redis", "SQL"]
  },
  {
    category: "ERPNext",
    proof: "Led the small team that took ERPNext from scratch to go-live for a 700-employee, 4-unit manufacturer.",
    core: ["ERPNext", "Frappe"],
    items: ["Custom Doctypes", "BOMs & Work Orders", "Barcode Scanner Integration", "Requirement Gathering"]
  },
  {
    category: "Frontend & Mobile",
    proof: "Replaced a defence camp's paper weapon ledger with a React dashboard and an offline Android RFID app, built solo in under a week.",
    core: ["React", "TypeScript", "Android"],
    items: ["JavaScript", "Next.js", "Tailwind CSS", "Leaflet.js", "Offline-First"]
  },
  {
    category: "Cloud & Deployment",
    proof: "Built backend services for a crowd monitoring system that ran at 2 railway stations during a major 2025 event.",
    core: ["Docker", "AWS (EC2, S3)", "Linux"],
    items: ["Nginx", "CI/CD", "Git", "Postman", "On-site Deployment"]
  }
];

export const experienceData: Experience[] = [
  {
    company: "KritiLabs Technologies Private Limited, Chennai",
    role: "Software Engineer",
    duration: "July 2024 – Present",
    description: "Worked on product development across AI-enabled systems, RFID tracking, video analytics, ERP workflows, and automation tools. Contributed to requirement understanding, workflow design, frontend and backend development, debugging, and delivery of practical real-world solutions."
  }
];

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
