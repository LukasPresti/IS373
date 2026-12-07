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

// Compute IDF across corpus chunks
const docFrequency: Record<string, number> = {};
const totalChunks = policyChunks.length;

for (const chunk of policyChunks) {
  const uniqueTerms = new Set(chunk.terms);
  for (const t of uniqueTerms) {
    docFrequency[t] = (docFrequency[t] || 0) + 1;
  }
}

// Retrieve top relevant chunks for a given query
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
        // TF-IDF inspired score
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

  // Sort descending by score
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

// Grounded answer generator
export function answerQuery(query: string): RAGAnswer {
  const startTime = Date.now();
  const retrieved = retrieve(query, 3);

  // Minimum threshold to consider evidence grounded
  // Lowered from 0.12 on 2026-12-07: short everyday questions ("How much are club dues?") scored ~0.10 and were refused
  const MIN_SCORE_THRESHOLD = 0.1;

  // Check if no retrieved chunks or top score is below threshold
  const topMatch = retrieved[0];
  let hasSufficientEvidence = false;

  if (topMatch && topMatch.score >= MIN_SCORE_THRESHOLD) {
    const qTerms = tokenize(query);
    const chunkTermSet = new Set(topMatch.chunk.terms);
    // A question word counts as matched if it, or one of its synonyms, is in the chunk
    const matchedCount = qTerms.filter((qt) =>
      tokenizeQuery(qt).some((t) => chunkTermSet.has(t)),
    ).length;
    const termCoverage = qTerms.length > 0 ? matchedCount / qTerms.length : 0;

    const temporalTerms = new Set([
      "date",
      "time",
      "scheduled",
      "schedule",
      "when",
      "calendar",
    ]);
    const queryHasTemporal = qTerms.some((t) => temporalTerms.has(t));
    const chunkHasTemporal = topMatch.chunk.terms.some((t) =>
      temporalTerms.has(t),
    );
    const temporalMismatch = queryHasTemporal && !chunkHasTemporal;

    // Require at least half of the question's meaningful words in the passage (raised from 35% on 2026-12-07)
    hasSufficientEvidence = termCoverage >= 0.5 && !temporalMismatch;
  }

  const latencyMs = Date.now() - startTime;

  if (!hasSufficientEvidence) {
    return {
      query,
      answer:
        "Insufficient evidence in the registered policy corpus to answer this question. The current documents (DOC-001 through DOC-005) do not contain verified information addressing your inquiry. Please consult the Campus Information Desk or Student Affairs directly.",
      status: "insufficient_evidence",
      citations: [],
      retrievedChunks: retrieved,
      latencyMs,
    };
  }

  // Synthesize answer directly from highest-scoring chunks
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

  // If second chunk also has high confidence from same or related doc, add as secondary citation
  // When the runner-up passage comes from the same document, quote it too: a policy rule can
  // span two neighbouring chunks (e.g. DOC-003 names the offence in C01 and where to get help in C02).
  const sameDocFollowUp =
    !!retrieved[1] &&
    retrieved[1].chunk.docId === bestChunk.docId &&
    retrieved[1].score >= MIN_SCORE_THRESHOLD;

  if (
    retrieved[1] &&
    (retrieved[1].score >= MIN_SCORE_THRESHOLD * 1.2 || sameDocFollowUp)
  ) {
    citations.push({
      docId: retrieved[1].chunk.docId,
      docTitle: retrieved[1].chunk.docTitle,
      chunkId: retrieved[1].chunk.id,
      section: retrieved[1].chunk.section,
      text: retrieved[1].chunk.text,
    });
  }

  // Grounded answer formulation based on verified source text
  const answer = sameDocFollowUp
    ? `Based on ${bestChunk.docTitle} [${bestChunk.docId}], ${bestChunk.text} ${retrieved[1].chunk.text}`
    : `Based on ${bestChunk.docTitle} [${bestChunk.docId}], ${bestChunk.text}`;

  return {
    query,
    answer,
    status: "grounded",
    citations,
    retrievedChunks: retrieved,
    latencyMs,
  };
}

// Run the full 5-question evaluation suite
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
          ? "PASSED: System correctly recognized insufficient evidence and avoided hallucination."
          : "FAILED: System attempted to answer without verified evidence in the corpus.",
      });
    } else {
      const matchedDoc = topChunk && topChunk.chunk.docId === c.expectedDocId;
      const passed = matchedDoc && res.status === "grounded";
      results.push({
        evalCase: c,
        actualDocId: topChunk?.chunk.docId ?? null,
        actualChunkId: topChunk?.chunk.id ?? null,
        status: res.status,
        passed,
        notes: passed
          ? `PASSED: Retrieved top chunk ${topChunk.chunk.id} from ${topChunk.chunk.docId} with score ${topChunk.score.toFixed(3)}.`
          : `FAILED: Expected ${c.expectedDocId}, but retrieved ${topChunk?.chunk.docId ?? "none"}.`,
      });
    }
  }

  const passCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  const accuracy = totalCount > 0 ? (passCount / totalCount) * 100 : 0;

  return { results, passCount, totalCount, accuracy };
}
