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
  role: "AI Forward Deployed Engineer",
  intro:
    "I bridge complex AI capabilities and enterprise workflows by building reliable, evaluated retrieval systems and containerized web applications. Focused on grounded data pipelines, automated CI/CD testing, and transparent user interfaces.",
  email: "",
  github: "https://github.com/LukasPresti",
  linkedin: "https://linkedin.com/in/lukaspresti",
};

export const projects: ProjectRecord[] = [
  {
    slug: "portfolio-career-research",
    title: "Evidence-First FDE Portfolio & Career Research",
    discipline: "Career Research / Web Systems Architecture",
    status: "Deliverable 1 — Hosted Portfolio & Career Research",
    image: "/styles/swiss.svg",
    imageAlt:
      "Swiss typographic grid composition representing structured evidence-first information architecture",
    summary:
      "A containerized Next.js portfolio designed from three verified AI engineering job postings to surface verifiable code, tests, and live retrieval traces within 15 seconds.",
    problem:
      "Technical recruiters and Forward Deployed Engineering (FDE) hiring managers review dozens of student sites daily. Narrative-heavy portfolios bury working software, architectural trade-offs, and honest system boundaries.",
    process:
      "Analyzed three live postings across two role families: Palantir FDSE Internship (eligible Dec 2027 grad), OpenAI NYC FDE (senior reference), and Anthropic Full-Stack Product Engineer (senior reference). Compared FDE vs. Product Engineering directions and Evidence-First vs. Narrative layouts. Adopted the Sage brand archetype, placed live /rag navigation and status-badged project cards above the fold, and labeled in-progress and sample briefs transparently.",
    outcome:
      "Hosted on DigitalOcean behind Traefik HTTPS at blandbred.org with multi-theme WCAG 2.1 AA accessibility, green GitHub Actions CI, and classmate peer review by Tizz (GitHub Issue #1) that drove metadata title and repository link fixes.",
    reflection:
      "Which concrete check best proves to an engineering hiring manager that an AI-assisted portfolio reflects the candidate's own architectural judgment rather than unverified boilerplate?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "https://blandbred.org",
    recordUrl:
      "https://github.com/LukasPresti/IS373/blob/main/docs/career-research.md",
    issueUrl: "https://github.com/LukasPresti/IS373/issues/1",
  },
  {
    slug: "rag-policy-assistant",
    title: "Grounded RAG Policy Assistant",
    discipline: "AI Engineering / Retrieval Systems",
    status: "Deliverable 2 — Working RAG Application",
    image: "/styles/digital.svg",
    imageAlt:
      "Digital vector grid and algorithmic network illustration representing semantic search",
    summary:
      "A retrieval-augmented question-answering assistant grounded in institutional policy documents with traceable citations and automated evaluation.",
    problem:
      "Students and staff need direct, verifiable answers to campus policies without suffering hallucinations or manually hunting through dense PDF documents. Naive LLM prompts frequently invent rules or cite non-existent committees.",
    process:
      "Authored 5 synthetic policy documents (membership, event hosting, code of conduct, committee responsibilities, and directory). Designed a chunking pipeline splitting text into paragraph units with stable source IDs. Built a persistent SQLite-backed retrieval API (/api/rag/*) using normalized TF-IDF cosine vectors, server-enforced admin import authorization, request rate limiting, chunk-level citations, a refusal guard for unsupported questions, and an optional Gemini/Groq generation adapter (defaulting to deterministic passage quoting when no external API key is set).",
    outcome:
      "Working Deliverable 2 application running at /rag with server-side SQLite persistence. Features an automated 5-question evaluation bench testing ground-truth recall, idempotent repeat-import verification, and an explicit 'insufficient evidence' fallback when questions fall outside the corpus (5/5 benchmark pass rate).",
    reflection:
      "How do chunk boundary overlaps affect context preservation, and what server-side safeguards prevent unauthorized document ingestion?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "/rag",
    recordUrl:
      "https://github.com/LukasPresti/IS373/blob/main/docs/rag-technical-research.md",
    issueUrl: "https://github.com/LukasPresti/IS373/issues/1",
  },
  {
    slug: "collaborative-content-engine",
    title: "Collaborative Content Engine",
    discipline: "Platform Engineering / Team Delivery",
    status:
      "Deliverable 3 — In Progress (Infrastructure Built; Team Queue Planned)",
    image: "/styles/neo.svg",
    imageAlt:
      "Modular architectural composition representing distributed team systems",
    summary:
      "Containerized hosting, automated CI checks, and reverse-proxy infrastructure supporting a planned multi-user editorial publishing workflow.",
    problem:
      "Student publishing teams need a shared content workflow where contributing writers can stage drafts, while designated reviewers approve and publish verified briefings to production.",
    process:
      "Collaborative architecture design with distinct student ownership. Lukas Presti's implemented contribution: multi-stage Docker containerization, GitHub Actions CI verification (.github/workflows/ci.yml), repeatable bundle deployment with image rollback, and Traefik HTTPS reverse proxy orchestration on blandbred.org (plus standalone FastAPI server-enforced accounts/roles foundation in my-app-studio).",
    outcome:
      "Infrastructure foundation live on DigitalOcean behind Traefik HTTPS with /api/health monitoring and automated lint/type/format/Playwright/container smoke checks in GitHub Actions. Shared multi-user editorial queue integration is planned in the separate team deliverable.",
    reflection:
      "Where is the clean boundary between client-side optimistic UI updates and server-enforced security invariants during simultaneous edits?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "https://blandbred.org/api/health",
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
