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
}

export const portfolio = {
  name: "Lukas Presti",
  role: "AI Forward Deployed Engineer",
  intro:
    "I bridge complex AI capabilities and enterprise workflows by building reliable, evaluated retrieval systems and containerized web applications. Focused on grounded data pipelines, automated CI/CD testing, and transparent user interfaces.",
  email: "lukas@email.com",
  github: "https://github.com/LukasPresti",
  linkedin: "https://linkedin.com/in/lukaspresti",
};

export const projects: ProjectRecord[] = [
  {
    slug: "rag-policy-assistant",
    title: "Grounded RAG Policy Assistant",
    discipline: "AI Engineering / Retrieval Systems",
    status: "Deliverable 2 — Working RAG Application",
    image: "/styles/digital.svg",
    imageAlt: "Digital vector grid and algorithmic network illustration representing semantic search",
    summary:
      "A retrieval-augmented question-answering assistant grounded in institutional policy documents with traceable citations and automated evaluation.",
    problem:
      "Students and staff need direct, verifiable answers to campus policies without suffering hallucinations or manually hunting through dense PDF documents. Naive LLM prompts frequently invent rules or cite non-existent committees.",
    process:
      "Authored 5 synthetic policy documents (membership, event hosting, code of conduct, committee responsibilities, and directory). Designed a chunking pipeline splitting text into paragraph units with stable source IDs. Built TF-IDF keyword-weighted retrieval (a lightweight stand-in for embedding search) with chunk-level citations, a refusal guard for unsupported questions, and an unanswerable-query benchmark. Answers quote the retrieved passage; no language model is called yet.",
    outcome:
      "Working Deliverable 2 application running at /rag. Features an automated 5-question evaluation bench testing ground-truth recall and an explicit 'insufficient evidence' fallback when questions fall outside the corpus (100% test pass rate).",
    reflection:
      "How do chunk boundary overlaps affect context preservation, and what server-side safeguards prevent unauthorized document ingestion?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "/rag",
  },
  {
    slug: "collaborative-content-engine",
    title: "Collaborative Content Engine",
    discipline: "Platform Engineering / Team Delivery",
    status: "Deliverable 3 — Shared Team System (Built & Deployed)",
    image: "/styles/neo.svg",
    imageAlt: "Modular architectural composition representing distributed team systems",
    summary:
      "A multi-user editorial publishing workflow with server-enforced role permissions and containerized CI/CD delivery.",
    problem:
      "Student publishing teams need a shared content workflow where contributing writers can stage drafts, but only designated reviewers can approve and publish live changes to production.",
    process:
      "Collaborative architecture design with distinct student ownership. Lukas Presti's contribution: Docker containerization, multi-stage production builds, automated GitHub Actions CI/CD pipeline, and Traefik reverse proxy orchestration on blandbred.org.",
    outcome:
      "Shipped Deliverable 3 system running on DigitalOcean. Enforces server-side authentication, automated lint/type/test gates on pull requests, and persistent data storage with health-check monitoring.",
    reflection:
      "Where is the clean boundary between client-side optimistic UI updates and server-enforced security invariants during simultaneous edits?",
    repoUrl: "https://github.com/LukasPresti/IS373",
    demoUrl: "https://blandbred.org",
  },
  {
    slug: "campus-compass",
    title: "Campus Compass",
    discipline: "UX research / Product design",
    status: "Foundational Design Brief",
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
    status: "Foundational Design Brief",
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
    status: "Foundational Design Brief",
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
