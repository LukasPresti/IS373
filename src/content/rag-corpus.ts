export interface PolicyDocument {
  id: string;
  title: string;
  version: string;
  date: string;
  author: string;
  sourceUrl: string;
  content: string;
}

export interface Chunk {
  id: string;
  docId: string;
  docTitle: string;
  section: string;
  text: string;
  terms: string[];
}

export const policyCorpus: PolicyDocument[] = [
  {
    id: "DOC-001",
    title: "Department Overview & How Work Ships",
    version: "v2.4",
    date: "2026-10-15",
    author: "VP of Product & AI Engineering",
    sourceUrl: "https://handbook.internal/dept/DOC-001",
    content: `The Product & AI Systems Department builds and operates the company's customer web applications, internal retrieval-augmented AI assistants, and containerized cloud infrastructure. The department runs on two-week sprints starting Monday mornings, shipping production releases during Tuesday and Thursday deployment windows behind automated GitHub Actions CI gates. Every feature moves through four stages: a one-page problem brief from the Product Lead, full-stack and AI implementation behind a feature flag, automated end-to-end and evaluation benchmark checks, and mandatory peer pull-request sign-off before merging to main. Hotfixes for customer-impacting bugs can ship outside release windows once automated health and regression checks pass.`,
  },
  {
    id: "DOC-002",
    title: "Department Roles & Individual Responsibilities",
    version: "v3.1",
    date: "2026-11-01",
    author: "Engineering Operations",
    sourceUrl: "https://handbook.internal/dept/DOC-002",
    content: `The Engineering Director owns department headcount planning, quarterly OKRs, vendor budgets exceeding $5,000, and executive stakeholder alignment. The Product Lead owns user discovery interviews, sprint backlog prioritization, and feature launch acceptance criteria. Forward Deployed AI Engineers own RAG retrieval pipelines, ground-truth evaluation suites, prompt guardrails, and translating messy business workflows into working tools. Full-Stack Product Engineers own Next.js and FastAPI interfaces, API contracts, accessibility compliance, and database schemas, while Platform DevOps Engineers own Docker builds, Traefik SSL routing, SQLite and database backups, and CI/CD pipeline reliability.`,
  },
  {
    id: "DOC-003",
    title: "New-Hire First 30 Days & Onboarding Playbook",
    version: "v2.0",
    date: "2026-09-20",
    author: "People & Engineering Enablement",
    sourceUrl: "https://handbook.internal/dept/DOC-003",
    content: `During Week 1, every new hire is paired with an Onboarding Buddy, spins up the local stack via Docker Compose in under 15 minutes, receives staging and GitHub access through the IT Access Portal within 24 hours, and merges one starter bugfix pull request by Friday. Nobody pushes directly to main or receives production admin tokens during their first two weeks. Between Days 15 and 30, new hires shadow one customer workflow call, pair on the non-paging secondary on-call rotation in Week 4, and complete a 30-day architecture walkthrough with the Engineering Director. Production admin tokens and deploy privileges are granted only after passing the 30-day readiness check.`,
  },
  {
    id: "DOC-004",
    title: "Incident Escalation, On-Call & Decision Authority",
    version: "v1.8",
    date: "2026-10-05",
    author: "Platform & SRE Lead",
    sourceUrl: "https://handbook.internal/dept/DOC-004",
    content: `Severity-1 incidents involving customer-facing downtime, broken authentication, or data exposure must be declared in the #incident-war-room channel within 10 minutes, automatically paging the Primary On-Call Platform Engineer and notifying the Engineering Director. Severity-2 degraded-performance issues are triaged within 60 minutes during business hours by the owning feature engineer. Any on-call engineer holds unilateral authority to roll back a failing container image to the previous tagged release without waiting for director or executive sign-off. Every Sev-1 incident requires a blameless written postmortem with root cause and automated regression test within 48 business hours.`,
  },
  {
    id: "DOC-005",
    title: "Executive KPIs, SLAs & Leadership Cadence",
    version: "v1.5",
    date: "2026-11-10",
    author: "Office of the CTO",
    sourceUrl: "https://handbook.internal/dept/DOC-005",
    content: `Higher-ups and incoming executives evaluate department health against four core KPIs: a 99.9% monthly uptime SLA, P95 API latency under 250 milliseconds, at least four verified production deployments per two-week sprint, and zero ungrounded hallucinations on the department AI evaluation benchmark. Monthly cloud infrastructure spend is capped at $1,500 unless expanded by the Engineering Director. The department runs three recurring rituals: a 15-minute Monday 9:30 AM sprint standup, a Wednesday 1:00 PM Architecture and AI Evaluation Review, and a Friday 2:00 PM live Demo session. Cross-department requests from executives or partner teams must enter through the #dept-intake queue so the Product Lead can scope them without derailing active sprint commitments.`,
  },
];

// Tokenizer & stop words
const stopWords = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "is",
  "are",
  "was",
  "were",
  "be",
  "by",
  "that",
  "this",
  "it",
  "as",
  "from",
  "all",
  "any",
  "must",
  "may",
  "can",
  "through",
  "per",
  "both",
  "but",
  "do",
  "not",
  "have",
  "has",
  "who",
  "which",
  "what",
  "where",
  "when",
  "how",
  // Conversational filler
  "does",
  "did",
  "get",
  "need",
  "much",
  "many",
  "far",
  "you",
  "your",
  "our",
  "someone",
  "talk",
  "about",
  "there",
  "they",
  "them",
  "their",
  "tell",
  "know",
  "into",
  "coming",
  "general",
  "each",
  "every",
  "actually",
  "just",
  "happen",
  "happens",
  "over",
  "under",
  "first",
  "team",
  "our",
  "new",
  "department",
]);

export function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ings")) return word.slice(0, -4);
  if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss"))
    return word.slice(0, -1);
  return word;
}

// Everyday new-hire & executive phrasing mapped to handbook vocabulary
const synonyms: Record<string, string[]> = {
  job: ["role", "responsibilitie", "own"],
  role: ["responsibilitie", "own", "engineer", "director"],
  person: ["individual", "role", "own"],
  people: ["role", "engineer", "director"],
  boss: ["director", "executive", "lead"],
  manager: ["director", "lead", "executive"],
  higher: ["executive", "director", "kpi"],
  leader: ["director", "executive", "cadence"],
  work: ["ship", "sprint", "stage"],
  code: ["feature", "release", "production", "main", "sprint"],
  prod: ["production", "release", "ship"],
  idea: ["brief", "feature", "stage"],
  deploy: ["ship", "release", "production", "docker"],
  onboard: ["hire", "week", "buddy", "day"],
  join: ["hire", "week", "buddy", "day"],
  joined: ["hire", "week", "buddy", "day"],
  start: ["hire", "week", "buddy", "day"],
  started: ["hire", "week", "buddy", "day"],
  day: ["days", "30", "week", "hire"],
  outage: ["incident", "severity", "rollback", "downtime"],
  sev: ["severity", "incident", "war"],
  down: ["incident", "downtime", "rollback"],
  approve: ["own", "authority", "sign", "budget", "director"],
  metric: ["kpi", "sla", "uptime", "latency"],
  goal: ["kpi", "okr", "sla"],
  budget: ["spend", "vendor", "director", "5000"],
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))
    .map(stem);
}

export function tokenizeQuery(text: string): string[] {
  return tokenize(text).flatMap((t) => [t, ...(synonyms[t] ?? []).map(stem)]);
}

export function generateChunks(): Chunk[] {
  const chunks: Chunk[] = [];
  for (const doc of policyCorpus) {
    const sentences = doc.content
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (let i = 0; i < sentences.length; i += 2) {
      const chunkText = sentences.slice(i, i + 2).join(" ");
      const chunkId = `${doc.id}-C0${Math.floor(i / 2) + 1}`;
      chunks.push({
        id: chunkId,
        docId: doc.id,
        docTitle: doc.title,
        section: `Section ${Math.floor(i / 2) + 1}`,
        text: chunkText,
        terms: tokenize(chunkText),
      });
    }
  }
  return chunks;
}

export const policyChunks: Chunk[] = generateChunks();

export interface EvalCase {
  id: string;
  type:
    "exact_term" | "paraphrase" | "relationship" | "standard" | "unanswerable";
  query: string;
  expectedDocId: string | null;
  expectedChunkId: string | null;
  expectedBehavior: string;
}

export const evaluationSuite: EvalCase[] = [
  {
    id: "EVAL-01",
    type: "exact_term",
    query:
      "How does the department ship code from a brief to production releases?",
    expectedDocId: "DOC-001",
    expectedChunkId: "DOC-001-C01",
    expectedBehavior:
      "Cite two-week sprints, Tuesday/Thursday release windows, and 4-stage PR/CI workflow from DOC-001.",
  },
  {
    id: "EVAL-02",
    type: "relationship",
    query:
      "What does each individual role in the department own, from Director to Engineers?",
    expectedDocId: "DOC-002",
    expectedChunkId: "DOC-002-C01",
    expectedBehavior:
      "Cite Director, Product Lead, Forward Deployed AI, Full-Stack, and Platform DevOps responsibilities from DOC-002.",
  },
  {
    id: "EVAL-03",
    type: "paraphrase",
    query: "I just started as a new hire — what happens in my first 30 days?",
    expectedDocId: "DOC-003",
    expectedChunkId: "DOC-003-C01",
    expectedBehavior:
      "Cite Onboarding Buddy, Docker setup, Week 1 bugfix PR, and Day 15–30 check-in from DOC-003.",
  },
  {
    id: "EVAL-04",
    type: "standard",
    query: "What KPIs, uptime SLAs, and weekly meetings do higher-ups track?",
    expectedDocId: "DOC-005",
    expectedChunkId: "DOC-005-C01",
    expectedBehavior:
      "Cite 99.9% uptime SLA, <250ms P95 latency, 4 deploys/sprint, and Mon/Wed/Fri cadence from DOC-005.",
  },
  {
    id: "EVAL-05",
    type: "unanswerable",
    query:
      "What are the individual engineer salary bands and when is the annual company holiday party scheduled?",
    expectedDocId: null,
    expectedChunkId: null,
    expectedBehavior:
      "Refuse cleanly with insufficient_evidence; never invent confidential salaries or unscheduled dates.",
  },
];
