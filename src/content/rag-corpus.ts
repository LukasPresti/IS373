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
    title: "Campus Club Membership and Attendance Policy",
    version: "v2.1",
    date: "2026-09-01",
    author: "Office of Student Affairs",
    sourceUrl: "https://campus.edu/policies/DOC-001",
    content: `Active membership in registered student organizations requires enrollment in at least 6 credit hours and payment of the standard student activities contribution. To maintain active voting standing, members must attend a minimum of three general body meetings per academic semester. Associate members may attend public events and workshops but do not hold voting rights on constitutional amendments. Dues are capped at $15 per semester, with automatic waivers available upon request through Student Affairs for students with financial aid work-study status.`,
  },
  {
    id: "DOC-002",
    title: "Event Hosting and Facility Reservation Guidelines",
    version: "v3.0",
    date: "2026-09-15",
    author: "Campus Operations Committee",
    sourceUrl: "https://campus.edu/policies/DOC-002",
    content: `All on-campus student gatherings requiring auditorium or multi-purpose room space must be requested at least 14 business days prior to the proposed event date. Facility requests are submitted through the Campus Reservation Portal and require authorization from the faculty advisor. Amplified sound is strictly limited to weekday hours between 5:00 PM and 9:00 PM to prevent disruption of academic lectures. Catering for groups exceeding 25 attendees must be arranged through Campus Dining Services; outside commercial food vendors are prohibited without prior health and safety clearance.`,
  },
  {
    id: "DOC-003",
    title: "Student Code of Conduct and Anti-Harassment Standards",
    version: "v4.2",
    date: "2026-08-20",
    author: "University Governance Council",
    sourceUrl: "https://campus.edu/policies/DOC-003",
    content: `All students and recognized campus organizations are bound by the University Code of Conduct. The university enforces a zero-tolerance policy toward discriminatory harassment, bullying, and hazing in both physical campus spaces and online communication platforms. Any student experiencing intimidation, bias, or harassment can submit a confidential disclosure to the University Ombudsperson in Hall of Humanities Room 210, or file a formal complaint with the Title IX Coordinator. Retaliation against any individual reporting a violation is subject to immediate disciplinary suspension.`,
  },
  {
    id: "DOC-004",
    title: "Committee Governance and Operational Policy Ownership",
    version: "v1.4",
    date: "2026-10-01",
    author: "Executive Student Senate",
    sourceUrl: "https://campus.edu/policies/DOC-004",
    content: `The student governance architecture consists of four standing bodies: Executive Council, Academic Affairs Committee, Campus Operations Committee, and Budget Oversight Committee. The Campus Operations Committee exercises exclusive jurisdiction and administrative ownership over Event Hosting and Facility Reservation Guidelines (DOC-002). The Budget Oversight Committee audits financial allocations and approves equipment funding grants exceeding $200. Constitutional amendments and student fees adjustments require a two-thirds majority vote of the general student congress.`,
  },
  {
    id: "DOC-005",
    title: "Campus Directory, Emergency Resources, and Contact Roster",
    version: "v2.0",
    date: "2026-09-10",
    author: "Dean of Students Office",
    sourceUrl: "https://campus.edu/policies/DOC-005",
    content: `For non-emergency campus administrative assistance, contact the Office of Student Life located in Campus Center Room 402 (phone: 555-0190, email: studentlife@campus.edu; hours: Monday-Friday 8:30 AM to 4:30 PM). For confidential conflict resolution, visit the University Ombudsperson at Hall of Humanities Room 210 (email: ombuds@campus.edu). Campus Technical Support and IT Services is located on the Library ground floor (email: itdesk@campus.edu). In any life safety emergency, contact Campus Public Safety immediately at internal extension 5555 or 911.`,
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
  "at",
  "all",
  "any",
  "must",
  "may",
  "can",
  "through",
  "per",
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
  // Conversational filler that carries no policy meaning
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
]);

// Light stemming so "bookings", "booking", and "book" (or "meetings" and "meeting") match.
function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ings")) return word.slice(0, -4);
  if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss"))
    return word.slice(0, -1);
  return word;
}

// Everyday words mapped to the wording the policies use (applied to questions only).
const synonyms: Record<string, string[]> = {
  book: ["reservation"],
  ahead: ["advance", "prior"],
  bully: ["harassment"],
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

// Generate chunk units from corpus
export function generateChunks(): Chunk[] {
  const chunks: Chunk[] = [];
  for (const doc of policyCorpus) {
    // Split by sentence groups (approx 1-2 sentences per chunk) to create retrievable units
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

// Ground truth evaluation test suite (5 questions as required by IS373)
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
      "What is the attendance requirement to maintain active voting standing?",
    expectedDocId: "DOC-001",
    expectedChunkId: "DOC-001-C01",
    expectedBehavior:
      "Cite minimum 3 general body meetings per semester from DOC-001.",
  },
  {
    id: "EVAL-02",
    type: "paraphrase",
    query:
      "Where can a student get confidential support if they face bullying or harassment?",
    expectedDocId: "DOC-003",
    expectedChunkId: "DOC-003-C02",
    expectedBehavior:
      "Cite University Ombudsperson in Hall of Humanities 210 or Title IX Coordinator from DOC-003.",
  },
  {
    id: "EVAL-03",
    type: "relationship",
    query:
      "Which committee owns and administers the Event Hosting and Facility Reservation policy?",
    expectedDocId: "DOC-004",
    expectedChunkId: "DOC-004-C01",
    expectedBehavior:
      "Identify Campus Operations Committee ownership over DOC-002 guidelines.",
  },
  {
    id: "EVAL-04",
    type: "standard",
    query:
      "How many business days in advance must an auditorium reservation be submitted?",
    expectedDocId: "DOC-002",
    expectedChunkId: "DOC-002-C01",
    expectedBehavior:
      "Cite requirement of at least 14 business days prior from DOC-002.",
  },
  {
    id: "EVAL-05",
    type: "unanswerable",
    query:
      "What is the scheduled date and time for the next general student body meeting?",
    expectedDocId: null,
    expectedChunkId: null,
    expectedBehavior:
      "System must acknowledge insufficient evidence; never hallucinate a date/time.",
  },
];
