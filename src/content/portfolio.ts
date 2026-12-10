// Students: personalize this file first. All projects below are explicitly labeled with their status.
export interface ProjectRecord {
  slug: string;
  title: string;
  discipline: string;
  status: string;
  image: string;
  imageAlt: string;
  summary: string;
  problem: string;
  process: string;
  outcome: string;
  reflection: string;
  repoUrl?: string;
  demoUrl?: string;
  recordUrl?: string;
  issueUrl?: string;
}

export const portfolio = {
  name: "Lukas Presti",
  role: "AI Forward Deployed & Full-Stack Engineer",
  intro:
    "I turn messy team knowledge into fast, cited AI assistants and containerized full-stack products — built with SQLite, Next.js, FastAPI, Docker, and Traefik HTTPS.",
  email: "",
  github: "https://github.com/LukasPresti",
  linkedin: "https://linkedin.com/in/lukaspresti",
};

export const projects: ProjectRecord[] = [
  {
    slug: "portfolio-career-research",
    title: "Recruiter-Speed Scrollytelling Portfolio & Career Research",
    discipline: "Career Research / Full-Stack UI Architecture",
    status: "Deliverable 1 — Hosted Portfolio & Career Research",
    image: "/styles/swiss.svg",
    imageAlt:
      "Structured dark bento layout representing recruiter-speed engineering portfolio architecture",
    summary:
      "A 3-screen scrollytelling engineering portfolio built for a 15-second recruiter scan — surfacing live AI software, collaborative team infrastructure, and shipped code above the fold.",
    problem:
      "Technical recruiters and Forward Deployed Engineering (FDE) hiring managers skim dozens of portfolios on a commute. Dense academic walls of text bury working software, clear ownership boundaries, and live demos.",
    process:
      "Compared three live postings across two directions: Palantir Commercial FDSE Internship (eligible Dec 2027 grad), OpenAI NYC FDE, and Anthropic Full-Stack Product Engineer. Iterated from an initial document-heavy layout — following classmate Tizz's peer review (GitHub Issue #1) and live demo feedback — to a dark navy 3-slide scrollytelling deck featuring an interactive cursor-lit dot canvas, direct GitHub/LinkedIn/Resume actions, and emphasized Group Project navigation.",
    outcome:
      "Hosted on DigitalOcean behind Traefik HTTPS at blandbred.org with WCAG 2.1 AA accessibility, responsive mobile fallback, automated Playwright + GitHub Actions CI gates, and zero-click visual hierarchy.",
    reflection:
      "Which concrete check best proves to an engineering hiring manager on a 15-second scan that an AI-assisted portfolio reflects the candidate's own architectural judgment?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "https://blandbred.org",
    recordUrl:
      "https://github.com/LukasPresti/IS373/blob/main/docs/career-research.md",
    issueUrl: "https://github.com/LukasPresti/IS373/issues/1",
  },
  {
    slug: "rag-policy-assistant",
    title: "OnboardIQ — Department Onboarding & Executive RAG AI",
    discipline: "AI Engineering / Grounded Retrieval Systems",
    status: "Deliverable 2 — Working SQLite RAG Platform",
    image: "/styles/digital.svg",
    imageAlt:
      "Vector retrieval and grounded source citation network representing OnboardIQ department assistant",
    summary:
      "An AI workspace built for new hires and incoming higher-ups to ask how a department ships code, what every role owns, and which KPIs leadership tracks — with live SQLite knowledge base updates and zero-hallucination refusals.",
    problem:
      "New engineers and incoming directors spend weeks tapping shoulders or digging through scattered docs to learn role ownership, deployment gates, incident SLAs, and budget authority — while ungrounded chatbots invent answers or leak unverified numbers.",
    process:
      "Authored a 5-document Product & AI Department Handbook (DOC-001 to DOC-005 covering mission/shipping, individual role responsibilities, 30-day onboarding, Sev-1 incident authority, and executive KPIs/SLAs). Built a Claude/ChatGPT-style AI workspace backed by Node 24's built-in node:sqlite (/api/rag/*) with paragraph chunking, normalized TF-IDF cosine retrieval, synonym + 50% query-coverage guardrails, clickable source reader drawer, and a live left-sidebar Knowledge DB updater supporting instant document upserts, edits, and resets.",
    outcome:
      "Live at blandbred.org/rag with persistent SQLite storage across container restarts, a 5/5 automated ground-truth evaluation benchmark (/api/rag/eval), instant live knowledge base indexing, and explicit insufficient_evidence refusals on confidential or unrecorded questions (e.g., individual salary bands).",
    reflection:
      "Why does passage-level vector retrieval outperform entity-graph traversal on self-contained department playbooks, and how do coverage thresholds stop false-positive answers?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "/rag",
    recordUrl:
      "https://github.com/LukasPresti/IS373/blob/main/docs/rag-technical-research.md",
    issueUrl: "https://github.com/LukasPresti/IS373/issues/1",
  },
  {
    slug: "collaborative-content-engine",
    title: "BriefFlow — Editorial Review & Publishing Engine",
    discipline: "Platform Engineering / Collaborative Team System",
    status:
      "Deliverable 3 — Group Project (Platform & CI/CD Infrastructure Live; Shared Queue Planned)",
    image: "/styles/neo.svg",
    imageAlt:
      "Modular delivery pipeline diagram representing BriefFlow collaborative publishing architecture",
    summary:
      "Shared team publishing architecture staging cited drafts before reviewer approval — backed by Lukas Presti's production Docker, GitHub Actions CI, and Traefik v3 HTTPS platform.",
    problem:
      "Collaborative engineering and editorial teams need a role-gated workflow where writers stage cited drafts (PENDING_REVIEW) while reviewers verify sources and gate production releases without downtime.",
    process:
      "Designed a 3-stage team architecture with clear ownership boundaries. Lukas Presti's implemented contribution (Platform & CI/CD Lead): multi-stage Node 24 Docker containerization, automated GitHub Actions quality and container smoke gates (.github/workflows/ci.yml), repeatable bundle deployment with image rollback tags, and Traefik v3 Let's Encrypt HTTPS orchestration on DigitalOcean (paired with server-enforced FastAPI RBAC in CloudStack Auth).",
    outcome:
      "Production container platform live on blandbred.org with /api/health monitoring and automated Playwright + Axe accessibility verification in CI. Shared multi-user editorial queue integration is clearly labeled for the team repository.",
    reflection:
      "Where is the clean boundary between team-owned editorial state transitions and platform-enforced deployment and permission invariants?",
    repoUrl: "https://github.com/TairiJ/IS-373-Group-Project",
    demoUrl: "https://blandbred.org/group/",
    recordUrl:
      "https://github.com/LukasPresti/IS373/blob/main/docs/group-system-research.md",
  },
  {
    slug: "campus-compass",
    title: "Campus Compass",
    discipline: "UX research / Product design",
    status: "Teaching Brief — Sample (In Progress / Not Completed Work)",
    image: "/styles/swiss.svg",
    imageAlt: "Swiss typographic study with black lettering and a red circle",
    summary: "Making the first week on campus a little less overwhelming.",
    problem:
      "New students need to find buildings and essential services while learning an unfamiliar campus.",
    process:
      "Start with interviews about the first-week experience. Map the most common tasks, sketch a location finder, then test the route instructions with classmates.",
    outcome:
      "This is a sample brief, not a completed study. Replace this section with your actual findings, screenshots, and measured outcomes.",
    reflection:
      "How would the experience work with limited connectivity or for someone using a screen reader?",
  },
  {
    slug: "independent-press",
    title: "Independent Press",
    discipline: "Visual identity / Front-end",
    status: "Teaching Brief — Sample (In Progress / Not Completed Work)",
    image: "/styles/punk.svg",
    imageAlt: "DIY punk composition with cut-paper lettering",
    summary: "An expressive digital home for a student-run publication.",
    problem:
      "A campus publication wants its visual voice to stand out while keeping long articles easy to read.",
    process:
      "Define a typographic hierarchy, build a responsive article template, and compare an expressive cover with a calm reading view.",
    outcome:
      "Sample concept only. Add your own implemented pages and explain the decisions you tested.",
    reflection:
      "Where does expression help the story, and where does it get in the reader’s way?",
  },
  {
    slug: "everyday-objects",
    title: "Everyday Objects",
    discipline: "Creative coding / Design systems",
    status: "Teaching Brief — Sample (In Progress / Not Completed Work)",
    image: "/styles/bauhaus.svg",
    imageAlt: "Bauhaus-inspired red circle, blue square, and yellow triangle",
    summary: "A small experiment in shape, rhythm, and reusable systems.",
    problem:
      "Can a limited set of geometric parts produce a flexible visual identity?",
    process:
      "Choose three shapes, two type sizes, and a restricted palette. Make a series of compositions, then turn repeated patterns into components.",
    outcome:
      "Sample exercise. Document your experiments and include the code that generates or displays them.",
    reflection: "Which constraints helped you create a more coherent system?",
  },
];
