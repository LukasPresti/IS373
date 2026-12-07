const fs = require("fs");
const path = require("path");

const CORPUS_DIR = path.join(__dirname, "..", "corpus");
const MANIFEST_PATH = path.join(CORPUS_DIR, "source-manifest.json");
const BENCHMARK_PATH = path.join(CORPUS_DIR, "evaluation-benchmark.json");

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "in", "on", "at", "to", "for", "of", "with", "is", "are", "was", "were",
  "be", "by", "that", "this", "it", "as", "from", "all", "any", "must", "may", "can", "through", "per",
  "both", "but", "do", "not", "have", "has", "who", "which", "what", "where", "when", "how",
  // Conversational filler that carries no policy meaning
  "does", "did", "get", "need", "much", "many", "far", "you", "your", "our", "someone", "talk", "about", "there", "they", "them", "their"
]);

// Light stemming so "bookings", "booking", and "book" (or "meetings" and "meeting") match.
function stem(word) {
  if (word.length > 5 && word.endsWith("ings")) return word.slice(0, -4);
  if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

// Everyday words mapped to the wording the policies use (applied to questions only).
const SYNONYMS = {
  book: ["reservation"],
  ahead: ["advance", "prior"],
};

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    .map(stem);
}

function tokenizeQuery(text) {
  return tokenize(text).flatMap((t) => [t, ...(SYNONYMS[t] || []).map(stem)]);
}

class RAGCore {
  constructor() {
    this.manifest = null;
    this.documents = [];
    this.chunks = [];
    this.docFrequency = {};
    this.totalChunks = 0;
    this.benchmark = [];
    this.init();
  }

  init() {
    if (fs.existsSync(MANIFEST_PATH)) {
      this.manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    } else {
      throw new Error(`Manifest not found at ${MANIFEST_PATH}`);
    }

    if (fs.existsSync(BENCHMARK_PATH)) {
      this.benchmark = JSON.parse(fs.readFileSync(BENCHMARK_PATH, "utf8"));
    }

    this.importCorpus();
  }

  importCorpus() {
    this.documents = [];
    this.chunks = [];
    this.docFrequency = {};

    for (const docMeta of this.manifest.documents) {
      const filePath = path.join(CORPUS_DIR, docMeta.filename);
      if (!fs.existsSync(filePath)) continue;

      const rawContent = fs.readFileSync(filePath, "utf8").trim();
      const cleanedContent = rawContent.replace(/\r\n/g, "\n").replace(/\s+/g, " ");

      this.documents.push({
        ...docMeta,
        content: cleanedContent,
      });

      // Semantic chunking: split into sentence groups
      const sentences = cleanedContent
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      for (let i = 0; i < sentences.length; i += 2) {
        const chunkText = sentences.slice(i, i + 2).join(" ");
        const chunkId = `${docMeta.id}-C0${Math.floor(i / 2) + 1}`;
        const terms = tokenize(chunkText);

        this.chunks.push({
          id: chunkId,
          docId: docMeta.id,
          docTitle: docMeta.title,
          section: `Section ${Math.floor(i / 2) + 1}`,
          text: chunkText,
          terms,
        });
      }
    }

    this.totalChunks = this.chunks.length;

    // Compute IDF
    for (const chunk of this.chunks) {
      const unique = new Set(chunk.terms);
      for (const t of unique) {
        this.docFrequency[t] = (this.docFrequency[t] || 0) + 1;
      }
    }
  }

  // Check that repeated import produces zero duplicate chunk IDs
  verifyRepeatImport() {
    const initialCount = this.chunks.length;
    const initialIds = new Set(this.chunks.map((c) => c.id));

    this.importCorpus();

    const afterCount = this.chunks.length;
    const afterIds = new Set(this.chunks.map((c) => c.id));

    const isIdentical =
      initialCount === afterCount &&
      initialCount === initialIds.size &&
      afterCount === afterIds.size;

    return {
      passed: isIdentical,
      chunkCount: afterCount,
      uniqueIdsCount: afterIds.size,
      duplicateCount: afterCount - afterIds.size,
    };
  }

  retrieve(query, topK = 3) {
    const qTerms = tokenizeQuery(query);
    if (qTerms.length === 0) return [];

    const results = [];

    for (const chunk of this.chunks) {
      let score = 0;
      const termCounts = {};
      for (const t of chunk.terms) {
        termCounts[t] = (termCounts[t] || 0) + 1;
      }

      for (const qt of qTerms) {
        if (termCounts[qt]) {
          const tf = termCounts[qt] / chunk.terms.length;
          const idf = Math.log((this.totalChunks + 1) / ((this.docFrequency[qt] || 0) + 1)) + 1;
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

  query(userQuery) {
    const startTime = Date.now();
    const qTerms = tokenize(userQuery);
    const retrieved = this.retrieve(userQuery, 3);
    // Lowered from 0.12 on 2026-12-07: short everyday questions scored ~0.10 and were refused
    const MIN_THRESHOLD = 0.1;

    const topMatch = retrieved[0];

    // Verification of coverage and query intent
    let hasSufficientEvidence = false;
    if (topMatch && topMatch.score >= MIN_THRESHOLD) {
      const chunkTermSet = new Set(topMatch.chunk.terms);
      // A question word counts as matched if it, or one of its synonyms, is in the chunk
      const matchedCount = qTerms.filter((qt) => tokenizeQuery(qt).some((t) => chunkTermSet.has(t))).length;
      const termCoverage = matchedCount / qTerms.length;

      // Detect temporal inquiries (date, time, schedule, when)
      const temporalTerms = new Set(["date", "time", "scheduled", "schedule", "when", "calendar"]);
      const queryHasTemporal = qTerms.some((t) => temporalTerms.has(t));
      const chunkHasTemporal = topMatch.chunk.terms.some((t) => temporalTerms.has(t));
      const temporalMismatch = queryHasTemporal && !chunkHasTemporal;

      // Require at least half of the question's meaningful words in the passage (raised from 35% on 2026-12-07)
      // and no unanswered date/time request
      hasSufficientEvidence = termCoverage >= 0.5 && !temporalMismatch;
    }

    const latencyMs = Date.now() - startTime;

    if (!hasSufficientEvidence) {
      return {
        query: userQuery,
        answer:
          "Insufficient evidence in the registered policy corpus to answer this question. The current documents (DOC-001 through DOC-005) do not contain verified information addressing your inquiry.",
        status: "insufficient_evidence",
        citations: [],
        retrieved_chunks: retrieved.map((r) => ({
          id: r.chunk.id,
          doc_id: r.chunk.docId,
          doc_title: r.chunk.docTitle,
          score: Number(r.score.toFixed(4)),
          text: r.chunk.text,
        })),
        latency_ms: latencyMs,
      };
    }

    const bestChunk = topMatch.chunk;
    const citations = [
      {
        doc_id: bestChunk.docId,
        doc_title: bestChunk.docTitle,
        chunk_id: bestChunk.id,
        section: bestChunk.section,
        text: bestChunk.text,
      },
    ];

    // When the runner-up passage comes from the same document, quote it too: a policy rule can
    // span two neighbouring chunks (e.g. DOC-003 names the offence in C01 and where to get help in C02).
    const sameDocFollowUp =
      retrieved[1] && retrieved[1].chunk.docId === bestChunk.docId && retrieved[1].score >= MIN_THRESHOLD;

    if (retrieved[1] && (retrieved[1].score >= MIN_THRESHOLD * 1.2 || sameDocFollowUp)) {
      citations.push({
        doc_id: retrieved[1].chunk.docId,
        doc_title: retrieved[1].chunk.docTitle,
        chunk_id: retrieved[1].chunk.id,
        section: retrieved[1].chunk.section,
        text: retrieved[1].chunk.text,
      });
    }

    const answer = sameDocFollowUp
      ? `Based on ${bestChunk.docTitle} [${bestChunk.docId}], ${bestChunk.text} ${retrieved[1].chunk.text}`
      : `Based on ${bestChunk.docTitle} [${bestChunk.docId}], ${bestChunk.text}`;

    return {
      query: userQuery,
      answer,
      status: "grounded",
      citations,
      retrieved_chunks: retrieved.map((r) => ({
        id: r.chunk.id,
        doc_id: r.chunk.docId,
        doc_title: r.chunk.docTitle,
        score: Number(r.score.toFixed(4)),
        text: r.chunk.text,
      })),
      latency_ms: latencyMs,
    };
  }

  runBenchmark() {
    const results = [];

    for (const b of this.benchmark) {
      const res = this.query(b.query);
      const topChunk = res.retrieved_chunks[0];

      if (b.type === "unanswerable") {
        const passed = res.status === "insufficient_evidence";
        results.push({
          id: b.id,
          type: b.type,
          query: b.query,
          expected_doc: null,
          actual_doc: topChunk ? topChunk.doc_id : null,
          status: res.status,
          passed,
          notes: passed
            ? "PASSED: System correctly identified insufficient evidence and avoided hallucination."
            : "FAILED: System fabricated an answer without corpus grounding.",
        });
      } else {
        const passed = topChunk && topChunk.doc_id === b.expected_doc_id && res.status === "grounded";
        results.push({
          id: b.id,
          type: b.type,
          query: b.query,
          expected_doc: b.expected_doc_id,
          actual_doc: topChunk ? topChunk.doc_id : null,
          actual_chunk: topChunk ? topChunk.id : null,
          score: topChunk ? topChunk.score : 0,
          status: res.status,
          passed,
          notes: passed
            ? `PASSED: Retrieved top chunk ${topChunk.id} with score ${topChunk.score}.`
            : `FAILED: Expected ${b.expected_doc_id}, retrieved ${topChunk ? topChunk.doc_id : "none"}.`,
        });
      }
    }

    const passCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    const accuracy = totalCount > 0 ? (passCount / totalCount) * 100 : 0;

    return {
      timestamp: new Date().toISOString(),
      pass_count: passCount,
      total_count: totalCount,
      accuracy_percentage: accuracy,
      results,
    };
  }
}

module.exports = { RAGCore, tokenize, tokenizeQuery };
