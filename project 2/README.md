# IS373 Deliverable 2 — Grounded RAG Policy Assistant

An interactive, containerized Retrieval-Augmented Generation (RAG) system answering campus policy questions with deterministic provenance, exact citation highlights, and an automated 5-question evaluation suite.

- **Author:** Lukas Presti (AI Forward Deployed Engineer)
- **Course:** IS373 — Content Management Systems (Fall 2026)
- **Record Document:** [DELIVERABLE_2_RECORD.md](DELIVERABLE_2_RECORD.md)

---

## Quick Start (No External Dependencies Required)

Run the application locally using native Node.js (v20+ or v22+):

```bash
# 1. Run the automated test suite (8 tests)
npm test

# 2. Run the 5-question evaluation benchmark
npm run eval

# 3. Start the RAG Web Service & UI
npm start
```

Open `http://localhost:3002` in your browser.

---

## System Architecture

```mermaid
flowchart TD
    Query["User Query"] --> Tokenizer["Query Tokenizer & Filter"]
    Tokenizer --> VectorEngine["TF-IDF Vector Scorer"]
    Corpus["5 Policy Documents (DOC-001 - DOC-005)"] --> Chunker["Semantic Paragraph Chunker (10 Chunks)"]
    Chunker --> Index["Inverted Term Index"]
    Index --> VectorEngine
    VectorEngine --> ThresholdCheck{"Similarity >= 0.12 & Intent Verified?"}
    ThresholdCheck -->|Yes| GroundedGen["Grounded Answer Synthesis + Bracketed Citations"]
    ThresholdCheck -->|No| Refusal["Insufficient Evidence Fallback (Zero Hallucination)"]
    GroundedGen --> Output["User Response with Citation Spans & Latency Trace"]
    Refusal --> Output
```

---

## REST API Endpoints

| Method | Endpoint | Description | Sample Output |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service status, uptime, and index stats | `{"status":"ok","uptime_seconds":42,"chunks_indexed":10}` |
| `GET` | `/api/corpus` | Manifest and document summaries | `{"manifest":{...},"documents":[...]}` |
| `POST` | `/api/query` | Submit natural-language policy query | `{"query":"...","answer":"...","status":"grounded","citations":[...]}` |
| `GET` | `/api/eval` | Run 5-question ground-truth benchmark | `{"pass_count":5,"total_count":5,"accuracy_percentage":100}` |
| `POST` | `/api/import` | Idempotent re-import with duplicate check | `{"passed":true,"chunkCount":10,"duplicateCount":0}` |

---

## The 5-Question Evaluation Benchmark

Our benchmark tests five distinct query categories against ground truth:

1. **EVAL-01 (Exact Term):** *"What is the attendance requirement to maintain active voting standing?"*  
   → Retrieves `DOC-001-C01` (`score: 0.4540`).
2. **EVAL-02 (Paraphrase):** *"Where can a student get confidential support if they face bullying or harassment?"*  
   → Retrieves `DOC-003-C02` (`score: 0.2113`).
3. **EVAL-03 (Relationship):** *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"*  
   → Retrieves `DOC-004-C01` (`score: 0.5529`).
4. **EVAL-04 (Standard Operational):** *"How many business days in advance must an auditorium reservation be submitted?"*  
   → Retrieves `DOC-002-C01` (`score: 0.4859`).
5. **EVAL-05 (Unanswerable / Hallucination Test):** *"What is the scheduled date and time for the next general student body meeting?"*  
   → Meeting date is intentionally absent from the corpus. System correctly acknowledges **insufficient evidence**; zero hallucinations recorded.

---

## Docker Deployment

Build and run with Docker Compose:

```bash
docker compose up --build -d
```

Verify service health:
```bash
curl http://localhost:3002/api/health
```

