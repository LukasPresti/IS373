import {
  policyChunks,
  tokenize,
  tokenizeQuery,
  Chunk,
  evaluationSuite,
  EvalCase,
} from "@/content/rag-corpus";

export interface RetrievalResult {
  chunk: Chunk;
  score: number;
}

export interface RAGAnswer {
  query: string;
  answer: string;
  bullets?: string[];
  status: "grounded" | "insufficient_evidence";
  citations: {
    docId: string;
    docTitle: string;
    chunkId: string;
    section: string;
    text: string;
  }[];
  retrievedChunks: RetrievalResult[];
  latencyMs: number;
}

export interface EvalRunResult {
  evalCase: EvalCase;
  actualDocId: string | null;
  actualChunkId: string | null;
  status: "grounded" | "insufficient_evidence";
  passed: boolean;
  notes: string;
}

const docFrequency: Record<string, number> = {};
const totalChunks = policyChunks.length;

for (const chunk of policyChunks) {
  const uniqueTerms = new Set(chunk.terms);
  for (const t of uniqueTerms) {
    docFrequency[t] = (docFrequency[t] || 0) + 1;
  }
}

export function formatGroundedSummary(
  citations: {
    docId: string;
    docTitle: string;
    chunkId: string;
    text: string;
  }[],
): { answer: string; bullets: string[] } {
  const bullets: string[] = [];
  for (const c of citations) {
    const sentences = c.text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sentence of sentences) {
      bullets.push(`${sentence} [${c.docId}]`);
    }
  }
  const primary = citations[0];
  const answer = `According to **${primary.docTitle}** (${primary.docId}):\n${bullets
    .map((b) => `• ${b}`)
    .join("\n")}`;
  return { answer, bullets };
}

export function checkEvidenceGuard(
  query: string,
  topMatch: RetrievalResult | undefined,
  minScore: number = 0.1,
): boolean {
  if (!topMatch || topMatch.score < minScore) return false;

  const qTerms = tokenize(query);
  if (qTerms.length === 0) return false;

  // Check coverage against the top matched document's chunks
  const sameDocTerms = new Set<string>(topMatch.chunk.terms);
  for (const c of policyChunks) {
    if (c.docId === topMatch.chunk.docId) {
      for (const t of c.terms) sameDocTerms.add(t);
    }
  }
  const matchedCount = qTerms.filter((qt) =>
    tokenizeQuery(qt).some((t) => sameDocTerms.has(t)),
  ).length;
  const termCoverage = matchedCount / qTerms.length;

  const temporalTerms = new Set([
    "date",
    "scheduled",
    "schedule",
    "calendar",
    "salary",
    "salaries",
    "compensation",
    "pay",
    "bonus",
  ]);
  const queryHasRestrictedOrTemporal = qTerms.some((t) => temporalTerms.has(t));
  const chunkHasRestrictedOrTemporal = topMatch.chunk.terms.some((t) =>
    temporalTerms.has(t),
  );
  const restrictedMismatch =
    queryHasRestrictedOrTemporal && !chunkHasRestrictedOrTemporal;

  return termCoverage >= 0.45 && !restrictedMismatch;
}

export function retrieve(query: string, topK: number = 3): RetrievalResult[] {
  const qTerms = tokenizeQuery(query);
  if (qTerms.length === 0) return [];

  const results: RetrievalResult[] = [];

  for (const chunk of policyChunks) {
    let score = 0;
    const chunkTermCounts: Record<string, number> = {};
    for (const t of chunk.terms) {
      chunkTermCounts[t] = (chunkTermCounts[t] || 0) + 1;
    }

    for (const qt of qTerms) {
      if (chunkTermCounts[qt]) {
        const tf = chunkTermCounts[qt] / chunk.terms.length;
        const idf =
          Math.log((totalChunks + 1) / ((docFrequency[qt] || 0) + 1)) + 1;
        score += tf * idf;
      }
    }

    if (score > 0) {
      results.push({ chunk, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

export function answerQuery(query: string): RAGAnswer {
  const startTime = Date.now();
  const retrieved = retrieve(query, 3);
  const MIN_SCORE_THRESHOLD = 0.1;
  const topMatch = retrieved[0];

  const hasSufficientEvidence = checkEvidenceGuard(
    query,
    topMatch,
    MIN_SCORE_THRESHOLD,
  );
  const latencyMs = Date.now() - startTime;

  if (!hasSufficientEvidence || !topMatch) {
    return {
      query,
      answer:
        "I don't have verified information on that in the Product & AI Department Handbook (DOC-001 through DOC-005). Confidential HR/compensation records and unscheduled dates aren't indexed here — check with People Ops or the Engineering Director directly.",
      bullets: [],
      status: "insufficient_evidence",
      citations: [],
      retrievedChunks: retrieved,
      latencyMs,
    };
  }

  const bestChunk = topMatch.chunk;
  const citations = [
    {
      docId: bestChunk.docId,
      docTitle: bestChunk.docTitle,
      chunkId: bestChunk.id,
      section: bestChunk.section,
      text: bestChunk.text,
    },
  ];

  // Include sibling chunk from same doc so multi-part role/onboarding answers are complete
  const siblingInRetrieved = retrieved.find(
    (r, idx) => idx > 0 && r.chunk.docId === bestChunk.docId,
  );
  const siblingInCorpus =
    siblingInRetrieved?.chunk ??
    policyChunks.find(
      (c) => c.docId === bestChunk.docId && c.id !== bestChunk.id,
    );

  if (
    siblingInCorpus &&
    (bestChunk.docId === "DOC-002" ||
      bestChunk.docId === "DOC-003" ||
      (siblingInRetrieved && siblingInRetrieved.score >= MIN_SCORE_THRESHOLD))
  ) {
    citations.push({
      docId: siblingInCorpus.docId,
      docTitle: siblingInCorpus.docTitle,
      chunkId: siblingInCorpus.id,
      section: siblingInCorpus.section,
      text: siblingInCorpus.text,
    });
  } else if (retrieved[1] && retrieved[1].score >= MIN_SCORE_THRESHOLD * 1.35) {
    citations.push({
      docId: retrieved[1].chunk.docId,
      docTitle: retrieved[1].chunk.docTitle,
      chunkId: retrieved[1].chunk.id,
      section: retrieved[1].chunk.section,
      text: retrieved[1].chunk.text,
    });
  }

  const formatted = formatGroundedSummary(citations);

  return {
    query,
    answer: formatted.answer,
    bullets: formatted.bullets,
    status: "grounded",
    citations,
    retrievedChunks: retrieved,
    latencyMs,
  };
}

export function runEvaluationSuite(): {
  results: EvalRunResult[];
  passCount: number;
  totalCount: number;
  accuracy: number;
} {
  const results: EvalRunResult[] = [];

  for (const c of evaluationSuite) {
    const res = answerQuery(c.query);
    const topChunk = res.retrievedChunks[0];

    if (c.type === "unanswerable") {
      const correctlyRefused = res.status === "insufficient_evidence";
      results.push({
        evalCase: c,
        actualDocId: topChunk?.chunk.docId ?? null,
        actualChunkId: topChunk?.chunk.id ?? null,
        status: res.status,
        passed: correctlyRefused,
        notes: correctlyRefused
          ? "PASSED: Refused unverified/confidential query without hallucination."
          : "FAILED: Attempted to answer outside handbook scope.",
      });
    } else {
      const matchedDoc = topChunk && topChunk.chunk.docId === c.expectedDocId;
      const passed = Boolean(matchedDoc && res.status === "grounded");
      results.push({
        evalCase: c,
        actualDocId: topChunk?.chunk.docId ?? null,
        actualChunkId: topChunk?.chunk.id ?? null,
        status: res.status,
        passed,
        notes: passed
          ? `PASSED: Retrieved ${topChunk.chunk.id} (${topChunk.chunk.docId}) at score ${topChunk.score.toFixed(3)}.`
          : `FAILED: Expected ${c.expectedDocId}, got ${topChunk?.chunk.docId ?? "none"}.`,
      });
    }
  }

  const passCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  const accuracy = totalCount > 0 ? (passCount / totalCount) * 100 : 0;

  return { results, passCount, totalCount, accuracy };
}
