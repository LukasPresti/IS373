import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  Chunk,
  EvalCase,
  PolicyDocument,
  evaluationSuite,
  policyCorpus,
  tokenize,
  tokenizeQuery,
} from "@/content/rag-corpus";
import {
  formatGroundedSummary,
  type EvalRunResult,
  type RAGAnswer,
  type RetrievalResult,
} from "@/lib/rag-engine";

export interface StoredDocumentSummary {
  id: string;
  title: string;
  version: string;
  date: string;
  author: string;
  permission: string;
  sourceUrl: string;
  content: string;
  sha256: string;
  chunkCount: number;
  updatedAt: string;
}

export interface ImportSummary {
  inserted: number;
  updated: number;
  unchanged: number;
  totalDocuments: number;
  totalChunks: number;
}

export interface ServerRAGMetadata {
  storageBackend: "node:sqlite";
  dbPersisted: boolean;
  retrieverModel: string;
  generatorModel: string;
  totalDocuments: number;
  totalChunks: number;
  importAuthProtected: boolean;
}

export interface ServerRAGAnswer extends RAGAnswer {
  meta: ServerRAGMetadata;
}

interface DBHandle {
  db: DatabaseSync;
  persisted: boolean;
}

let cachedHandle: DBHandle | null = null;
let syncedCorpusSignature = "";

function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

function splitIntoChunks(doc: PolicyDocument): Chunk[] {
  const sentences = doc.content
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const chunks: Chunk[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const chunkText = sentences.slice(i, i + 2).join(" ");
    const sectionNum = Math.floor(i / 2) + 1;
    chunks.push({
      id: `${doc.id}-C0${sectionNum}`,
      docId: doc.id,
      docTitle: doc.title,
      section: `Section ${sectionNum}`,
      text: chunkText,
      terms: tokenize(chunkText),
    });
  }
  return chunks;
}

function openDatabase(): DBHandle {
  if (cachedHandle) {
    return cachedHandle;
  }

  const preferredPath =
    process.env.RAG_DB_PATH || path.join(process.cwd(), "data", "rag.sqlite");

  let db: DatabaseSync;
  let persisted = true;

  try {
    fs.mkdirSync(path.dirname(preferredPath), { recursive: true });
    db = new DatabaseSync(preferredPath);
  } catch {
    try {
      const tmpPath = path.join("/tmp", "is373-rag.sqlite");
      db = new DatabaseSync(tmpPath);
    } catch {
      db = new DatabaseSync(":memory:");
      persisted = false;
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS rag_documents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      version TEXT NOT NULL,
      doc_date TEXT NOT NULL,
      author TEXT NOT NULL,
      permission TEXT NOT NULL,
      source_url TEXT NOT NULL,
      content TEXT NOT NULL,
      sha256 TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rag_chunks (
      id TEXT PRIMARY KEY,
      doc_id TEXT NOT NULL,
      doc_title TEXT NOT NULL,
      section TEXT NOT NULL,
      text TEXT NOT NULL,
      terms_json TEXT NOT NULL,
      vector_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (doc_id) REFERENCES rag_documents(id) ON DELETE CASCADE
    );
  `);

  cachedHandle = { db, persisted };

  // Seed baseline department handbook if database is empty or still holds legacy campus-club fixtures
  const doc1 = db
    .prepare("SELECT title FROM rag_documents WHERE id = 'DOC-001'")
    .get() as { title: string } | undefined;
  if (!doc1 || doc1.title.includes("Campus Club")) {
    syncedCorpusSignature = "seeded";
    db.exec("DELETE FROM rag_chunks; DELETE FROM rag_documents;");
    importDocuments(policyCorpus);
  } else if (!syncedCorpusSignature) {
    syncedCorpusSignature = "seeded";
  }

  return cachedHandle;
}

function recomputeVectors(db: DatabaseSync): void {
  const rows = db
    .prepare("SELECT id, terms_json FROM rag_chunks ORDER BY id ASC")
    .all() as { id: string; terms_json: string }[];

  const totalChunks = rows.length;
  if (totalChunks === 0) return;

  const parsed = rows.map((r) => ({
    id: r.id,
    terms: JSON.parse(r.terms_json) as string[],
  }));

  const docFrequency: Record<string, number> = {};
  for (const row of parsed) {
    for (const term of new Set(row.terms)) {
      docFrequency[term] = (docFrequency[term] || 0) + 1;
    }
  }

  const updateStmt = db.prepare(
    "UPDATE rag_chunks SET vector_json = ? WHERE id = ?",
  );

  for (const row of parsed) {
    const counts: Record<string, number> = {};
    for (const term of row.terms) {
      counts[term] = (counts[term] || 0) + 1;
    }
    const vector: Record<string, number> = {};
    const len = row.terms.length || 1;
    for (const [term, count] of Object.entries(counts)) {
      const tf = count / len;
      const idf =
        Math.log((totalChunks + 1) / ((docFrequency[term] || 0) + 1)) + 1;
      vector[term] = Number((tf * idf).toFixed(6));
    }
    updateStmt.run(JSON.stringify(vector), row.id);
  }
}

export function importDocuments(
  docs: PolicyDocument[] = policyCorpus,
): ImportSummary {
  const { db } = openDatabase();
  const now = new Date().toISOString();

  let inserted = 0;
  let updated = 0;
  let unchanged = 0;

  const selectDoc = db.prepare(
    "SELECT sha256, version FROM rag_documents WHERE id = ?",
  );
  const selectChunkCount = db.prepare(
    "SELECT COUNT(*) AS cnt FROM rag_chunks WHERE doc_id = ?",
  );
  const upsertDoc = db.prepare(`
    INSERT INTO rag_documents (
      id, title, version, doc_date, author, permission, source_url, content, sha256, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      version = excluded.version,
      doc_date = excluded.doc_date,
      author = excluded.author,
      permission = excluded.permission,
      source_url = excluded.source_url,
      content = excluded.content,
      sha256 = excluded.sha256,
      updated_at = excluded.updated_at
  `);
  const deleteChunks = db.prepare("DELETE FROM rag_chunks WHERE doc_id = ?");
  const insertChunk = db.prepare(`
    INSERT INTO rag_chunks (
      id, doc_id, doc_title, section, text, terms_json, vector_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN IMMEDIATE");
  try {
    for (const doc of docs) {
      const digest = sha256Hex(`${doc.title}\n${doc.version}\n${doc.content}`);
      const existing = selectDoc.get(doc.id) as
        { sha256: string; version: string } | undefined;
      const chunks = splitIntoChunks(doc);
      const existingChunks = selectChunkCount.get(doc.id) as { cnt: number };

      if (
        existing &&
        existing.sha256 === digest &&
        existing.version === doc.version &&
        existingChunks.cnt === chunks.length
      ) {
        unchanged++;
        continue;
      }

      if (existing) {
        updated++;
      } else {
        inserted++;
      }

      upsertDoc.run(
        doc.id,
        doc.title,
        doc.version,
        doc.date,
        doc.author,
        "Permitted synthetic fixture",
        doc.sourceUrl,
        doc.content,
        digest,
        now,
      );

      deleteChunks.run(doc.id);
      for (const chunk of chunks) {
        insertChunk.run(
          chunk.id,
          chunk.docId,
          chunk.docTitle,
          chunk.section,
          chunk.text,
          JSON.stringify(chunk.terms),
          "{}",
          now,
        );
      }
    }

    if (inserted > 0 || updated > 0) {
      recomputeVectors(db);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const totalDocuments = (
    db.prepare("SELECT COUNT(*) AS cnt FROM rag_documents").get() as {
      cnt: number;
    }
  ).cnt;
  const totalChunks = (
    db.prepare("SELECT COUNT(*) AS cnt FROM rag_chunks").get() as {
      cnt: number;
    }
  ).cnt;

  return { inserted, updated, unchanged, totalDocuments, totalChunks };
}

function activeGeneratorLabel(): string {
  if (process.env.GEMINI_API_KEY) return "gemini-2.5-flash-lite (Google API)";
  if (process.env.GROQ_API_KEY) return "llama-3.1-8b-instant (Groq API)";
  return "extractive-citation-v1 (deterministic passage quote; no LLM key configured)";
}

export function getServerMetadata(): ServerRAGMetadata {
  const { db, persisted } = openDatabase();
  const totalDocuments = (
    db.prepare("SELECT COUNT(*) AS cnt FROM rag_documents").get() as {
      cnt: number;
    }
  ).cnt;
  const totalChunks = (
    db.prepare("SELECT COUNT(*) AS cnt FROM rag_chunks").get() as {
      cnt: number;
    }
  ).cnt;

  return {
    storageBackend: "node:sqlite",
    dbPersisted: persisted,
    retrieverModel: "tfidf-vector-sqlite-v1",
    generatorModel: activeGeneratorLabel(),
    totalDocuments,
    totalChunks,
    importAuthProtected: true,
  };
}

export function listStoredCorpus(): {
  documents: StoredDocumentSummary[];
  sampleChunk: {
    id: string;
    docId: string;
    section: string;
    text: string;
    terms: string[];
    vector: Record<string, number>;
  } | null;
  meta: ServerRAGMetadata;
} {
  const { db } = openDatabase();
  const docs = db
    .prepare(
      `SELECT d.id, d.title, d.version, d.doc_date, d.author, d.permission, d.source_url, d.content, d.sha256, d.updated_at,
              (SELECT COUNT(*) FROM rag_chunks c WHERE c.doc_id = d.id) AS chunk_count
       FROM rag_documents d
       ORDER BY d.id ASC`,
    )
    .all() as {
    id: string;
    title: string;
    version: string;
    doc_date: string;
    author: string;
    permission: string;
    source_url: string;
    content: string;
    sha256: string;
    updated_at: string;
    chunk_count: number;
  }[];

  const firstChunk = db
    .prepare(
      "SELECT id, doc_id, section, text, terms_json, vector_json FROM rag_chunks ORDER BY id ASC LIMIT 1",
    )
    .get() as
    | {
        id: string;
        doc_id: string;
        section: string;
        text: string;
        terms_json: string;
        vector_json: string;
      }
    | undefined;

  return {
    documents: docs.map((d) => ({
      id: d.id,
      title: d.title,
      version: d.version,
      date: d.doc_date,
      author: d.author,
      permission: d.permission,
      sourceUrl: d.source_url,
      content: d.content,
      sha256: d.sha256,
      chunkCount: d.chunk_count,
      updatedAt: d.updated_at,
    })),
    sampleChunk: firstChunk
      ? {
          id: firstChunk.id,
          docId: firstChunk.doc_id,
          section: firstChunk.section,
          text: firstChunk.text,
          terms: JSON.parse(firstChunk.terms_json) as string[],
          vector: JSON.parse(firstChunk.vector_json) as Record<string, number>,
        }
      : null,
    meta: getServerMetadata(),
  };
}

function retrieveFromSQLite(
  query: string,
  topK: number = 3,
): RetrievalResult[] {
  const { db } = openDatabase();
  const qTerms = tokenizeQuery(query);
  if (qTerms.length === 0) return [];

  const rows = db
    .prepare(
      "SELECT id, doc_id, doc_title, section, text, terms_json, vector_json FROM rag_chunks",
    )
    .all() as {
    id: string;
    doc_id: string;
    doc_title: string;
    section: string;
    text: string;
    terms_json: string;
    vector_json: string;
  }[];

  const results: RetrievalResult[] = [];
  for (const row of rows) {
    const vector = JSON.parse(row.vector_json) as Record<string, number>;
    let score = 0;
    for (const qt of qTerms) {
      if (vector[qt]) {
        score += vector[qt];
      }
    }
    if (score > 0) {
      results.push({
        chunk: {
          id: row.id,
          docId: row.doc_id,
          docTitle: row.doc_title,
          section: row.section,
          text: row.text,
          terms: JSON.parse(row.terms_json) as string[],
        },
        score,
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

async function generateWithOptionalLLM(
  query: string,
  citations: {
    docId: string;
    docTitle: string;
    chunkId: string;
    text: string;
  }[],
  extractiveFallback: string,
): Promise<{ text: string; modelUsed: string }> {
  const contextBlock = citations
    .map((c) => `[${c.docId} / ${c.chunkId}] (${c.docTitle}): ${c.text}`)
    .join("\n\n");
  const systemPrompt =
    "You are a grounded campus policy assistant. Answer the user's question ONLY using facts explicitly stated in the provided policy passages. Cite the document ID in brackets like [DOC-001]. If the passages do not answer the question, state that there is insufficient evidence.";

  if (process.env.GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Policy passages:\n${contextBlock}\n\nQuestion: ${query}`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.1, maxOutputTokens: 220 },
          }),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const out = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out) {
          return { text: out, modelUsed: "gemini-2.5-flash-lite (Google API)" };
        }
      }
    } catch {
      // Fall back deterministically to extractive quote if upstream call fails
    }
  }

  if (process.env.GROQ_API_KEY) {
    try {
      const res = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            temperature: 0.1,
            max_tokens: 220,
            messages: [
              { role: "system", content: systemPrompt },
              {
                role: "user",
                content: `Policy passages:\n${contextBlock}\n\nQuestion: ${query}`,
              },
            ],
          }),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const out = data.choices?.[0]?.message?.content?.trim();
        if (out) {
          return { text: out, modelUsed: "llama-3.1-8b-instant (Groq API)" };
        }
      }
    } catch {
      // Fall back deterministically to extractive quote
    }
  }

  return {
    text: extractiveFallback,
    modelUsed:
      "extractive-citation-v1 (deterministic passage quote; no LLM key configured)",
  };
}

export async function querySQLiteRAG(
  query: string,
  options?: { skipExternalLLM?: boolean },
): Promise<ServerRAGAnswer> {
  const startTime = Date.now();
  const retrieved = retrieveFromSQLite(query, 3);
  const MIN_SCORE_THRESHOLD = 0.1;

  const topMatch = retrieved[0];
  let hasSufficientEvidence = false;
  if (topMatch && topMatch.score >= MIN_SCORE_THRESHOLD) {
    const qTerms = tokenize(query);
    if (qTerms.length > 0) {
      const { db } = openDatabase();
      const docChunkRows = db
        .prepare("SELECT terms_json FROM rag_chunks WHERE doc_id = ?")
        .all(topMatch.chunk.docId) as { terms_json: string }[];
      const sameDocTerms = new Set<string>(topMatch.chunk.terms);
      for (const r of docChunkRows) {
        for (const t of JSON.parse(r.terms_json) as string[]) {
          sameDocTerms.add(t);
        }
      }
      const matchedCount = qTerms.filter((qt) =>
        tokenizeQuery(qt).some((t) => sameDocTerms.has(t)),
      ).length;
      const termCoverage = matchedCount / qTerms.length;

      const restrictedTerms = new Set([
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
      const queryHasRestricted = qTerms.some((t) => restrictedTerms.has(t));
      const chunkHasRestricted = Array.from(sameDocTerms).some((t) =>
        restrictedTerms.has(t),
      );
      const restrictedMismatch = queryHasRestricted && !chunkHasRestricted;

      hasSufficientEvidence = termCoverage >= 0.45 && !restrictedMismatch;
    }
  }

  const baseMeta = getServerMetadata();

  if (!hasSufficientEvidence || !topMatch) {
    return {
      query,
      answer:
        "I don't have verified information on that in the Product & AI Department Handbook (DOC-001 through DOC-005). Confidential HR/compensation records and unscheduled dates aren't indexed here — check with People Ops or the Engineering Director directly.",
      bullets: [],
      status: "insufficient_evidence",
      citations: [],
      retrievedChunks: retrieved,
      latencyMs: Date.now() - startTime,
      meta: baseMeta,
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

  const { db } = openDatabase();
  const siblingRow = db
    .prepare(
      "SELECT id, doc_id, doc_title, section, text FROM rag_chunks WHERE doc_id = ? AND id != ? ORDER BY id ASC LIMIT 1",
    )
    .get(bestChunk.docId, bestChunk.id) as
    | {
        id: string;
        doc_id: string;
        doc_title: string;
        section: string;
        text: string;
      }
    | undefined;

  const sameDocFollowUp =
    !!retrieved[1] &&
    retrieved[1].chunk.docId === bestChunk.docId &&
    retrieved[1].score >= MIN_SCORE_THRESHOLD;

  if (
    siblingRow &&
    (bestChunk.docId === "DOC-002" ||
      bestChunk.docId === "DOC-003" ||
      sameDocFollowUp)
  ) {
    citations.push({
      docId: siblingRow.doc_id,
      docTitle: siblingRow.doc_title,
      chunkId: siblingRow.id,
      section: siblingRow.section,
      text: siblingRow.text,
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

  const generated = options?.skipExternalLLM
    ? { text: formatted.answer, modelUsed: baseMeta.generatorModel }
    : await generateWithOptionalLLM(query, citations, formatted.answer);

  return {
    query,
    answer: generated.text,
    bullets: formatted.bullets,
    status: "grounded",
    citations,
    retrievedChunks: retrieved,
    latencyMs: Date.now() - startTime,
    meta: {
      ...baseMeta,
      generatorModel: generated.modelUsed,
    },
  };
}

export async function runSQLiteEvaluationSuite(): Promise<{
  results: EvalRunResult[];
  passCount: number;
  totalCount: number;
  accuracy: number;
  meta: ServerRAGMetadata;
}> {
  const results: EvalRunResult[] = [];

  for (const c of evaluationSuite as EvalCase[]) {
    const res = await querySQLiteRAG(c.query, { skipExternalLLM: true });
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
          ? "PASSED (SQLite): System correctly recognized insufficient evidence and avoided hallucination."
          : "FAILED: System attempted to answer without verified evidence in the corpus.",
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
          ? `PASSED (SQLite): Retrieved top chunk ${topChunk.chunk.id} from ${topChunk.chunk.docId} with score ${topChunk.score.toFixed(3)}.`
          : `FAILED: Expected ${c.expectedDocId}, but retrieved ${topChunk?.chunk.docId ?? "none"}.`,
      });
    }
  }

  const passCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  const accuracy = totalCount > 0 ? (passCount / totalCount) * 100 : 0;

  return {
    results,
    passCount,
    totalCount,
    accuracy,
    meta: getServerMetadata(),
  };
}

export function resetToDefaultCorpus(): ImportSummary {
  const { db } = openDatabase();
  db.exec("DELETE FROM rag_chunks; DELETE FROM rag_documents;");
  return importDocuments(policyCorpus);
}

export function deleteStoredDocument(docId: string): boolean {
  const { db } = openDatabase();
  db.prepare("DELETE FROM rag_chunks WHERE doc_id = ?").run(docId);
  const res = db.prepare("DELETE FROM rag_documents WHERE id = ?").run(docId);
  recomputeVectors(db);
  return Number(res.changes) > 0;
}

export function verifyAdminBearerToken(authHeader: string | null): boolean {
  const configured = process.env.RAG_ADMIN_TOKEN?.trim();
  if (!configured || !authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const provided = authHeader.slice("Bearer ".length).trim();
  const a = Buffer.from(configured, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}
