const test = require("node:test");
const assert = require("node:assert");
const { RAGCore } = require("../src/rag-core");

test("Corpus Ingestion & Deduplication", () => {
  const rag = new RAGCore();
  const verify = rag.verifyRepeatImport();

  assert.strictEqual(verify.passed, true, "Repeat import must be idempotent");
  assert.strictEqual(verify.duplicateCount, 0, "No duplicate chunk IDs allowed");
  assert.strictEqual(rag.documents.length, 5, "Must import exactly 5 policy documents");
  assert.strictEqual(rag.chunks.length, 10, "Must generate exactly 10 semantic chunks");
});

test("Chunk Structure and Provenance", () => {
  const rag = new RAGCore();
  for (const chunk of rag.chunks) {
    assert.ok(chunk.id.startsWith("DOC-"), `Chunk ID ${chunk.id} must follow DOC-xxx format`);
    assert.ok(chunk.docId, "Chunk must link to parent docId");
    assert.ok(chunk.text.length > 20, "Chunk text must be substantial");
    assert.ok(Array.isArray(chunk.terms), "Chunk must carry tokenized terms");
  }
});

test("EVAL-01: Exact Term Retrieval (Attendance Requirement)", () => {
  const rag = new RAGCore();
  const result = rag.query("What is the attendance requirement to maintain active voting standing?");

  assert.strictEqual(result.status, "grounded");
  assert.strictEqual(result.citations.length > 0, true);
  assert.strictEqual(result.citations[0].doc_id, "DOC-001");
  assert.strictEqual(result.citations[0].chunk_id, "DOC-001-C01");
  assert.match(result.answer, /minimum of three general body meetings/i);
});

test("EVAL-02: Semantic Paraphrase Retrieval (Bullying & Support)", () => {
  const rag = new RAGCore();
  const result = rag.query("Where can a student get confidential support if they face bullying or harassment?");

  assert.strictEqual(result.status, "grounded");
  assert.strictEqual(result.citations.length > 0, true);
  assert.strictEqual(result.citations[0].doc_id, "DOC-003");
  assert.match(result.answer, /University Ombudsperson|Title IX Coordinator/i);
});

test("EVAL-03: Policy Ownership Relationship (Event Facility Reservation)", () => {
  const rag = new RAGCore();
  const result = rag.query("Which committee owns and administers the Event Hosting and Facility Reservation policy?");

  assert.strictEqual(result.status, "grounded");
  assert.strictEqual(result.citations.length > 0, true);
  assert.strictEqual(result.citations[0].doc_id, "DOC-004");
  assert.match(result.answer, /Campus Operations Committee/i);
});

test("EVAL-04: Standard Operational Policy (Auditorium Advance Notice)", () => {
  const rag = new RAGCore();
  const result = rag.query("How many business days in advance must an auditorium reservation be submitted?");

  assert.strictEqual(result.status, "grounded");
  assert.strictEqual(result.citations.length > 0, true);
  assert.strictEqual(result.citations[0].doc_id, "DOC-002");
  assert.match(result.answer, /14 business days/i);
});

test("EVAL-05: Hallucination Guard (Unanswerable Next Meeting Date)", () => {
  const rag = new RAGCore();
  const result = rag.query("What is the scheduled date and time for the next general student body meeting?");

  assert.strictEqual(result.status, "insufficient_evidence", "Must refuse to guess absent meeting date");
  assert.strictEqual(result.citations.length, 0, "No citations for unanswerable question");
  assert.match(result.answer, /Insufficient evidence/i);
});

test("Full Benchmark Suite Execution (100% Passing)", () => {
  const rag = new RAGCore();
  const benchmark = rag.runBenchmark();

  assert.strictEqual(benchmark.total_count, 5);
  assert.strictEqual(benchmark.pass_count, 5);
  assert.strictEqual(benchmark.accuracy_percentage, 100);
});

