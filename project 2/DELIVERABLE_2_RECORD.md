# 2. Individual RAG app + technical research

> **Correction note (2026-12-07):** The main, up-to-date record is [docs/rag-technical-research.md](../docs/rag-technical-research.md), which includes the December 7 peer review (conducted via a classmate's AI model) and server-side SQLite persistence on `https://blandbred.org/rag`. This file covers the standalone local service (`http://localhost:3002`, not hosted), where retrieval uses TF-IDF keyword weighting and answers quote the top passage.

> Course: IS373 — Content Management Systems & Web Presence (Fall 2026)  
> Student: Lukas Presti  
> Deliverable: Deliverable 2 — Working Individual RAG Application & Technical Research  
> Workspace Folder: `project 2/`  
> Local Service Route: `http://localhost:3002` (Standalone RAG Service) / `http://localhost:3000/rag` (Portfolio Integration)  
> Hosted Target: `https://blandbred.org/rag` (Traefik SSL Proxy)  
> Code Repository: `https://github.com/LukasPresti/IS373`  
> Date of Submission Baseline: November 5, 2026  

---

## 1. Understand and Baseline

### Core Technical Concepts
- **Retrieval-Augmented Generation (RAG)**: RAG combines a non-parametric retrieval memory (document index) with parametric generative output. Instead of relying on static model weights that can hallucinate unverified policies, RAG dynamically retrieves authoritative source passages for a user's question, injects them into the model context, and synthesizes an answer with exact bracketed citations.
- **Chunking Strategy**: Splitting continuous source documents into retrievable units. We researched two methods:
  1. *Fixed-length split (Character/Token)*: Splits text every $N$ characters (e.g. 250 characters). It produces uniform index chunks but arbitrarily fractures sentences, splitting important policy conditions from their consequences.
  2. *Semantic sentence-group / paragraph chunking* (Selected): Groups 1–2 complete sentences containing cohesive clauses. Retains stable IDs (e.g. `DOC-001-C01`) and preserves the operational rule intact.
- **Embeddings & Vector Retrieval**: Dense mathematical vectors capturing semantic intent. When user queries use paraphrased phrasing ("Where to get support for bullying?"), vector similarity matches against the embedding of the policy text ("zero-tolerance policy toward discriminatory harassment... University Ombudsperson") even when keyword stems differ.
- **Graph Modeling & Traversal**: Structured entities connected by typed edges (e.g., `(Operations Committee)-[:ADMINISTERS]->(Facility Reservation Guidelines DOC-002)`). Graph databases excel at multi-hop relationship and ownership queries, while vector search excels at descriptive passage matching.

### Comparison of Retrieval Approaches

| Dimension | Keyword / SQL Baseline | Vector Retrieval (Dense / TF-IDF) | Graph Traversal (Entities/Edges) | Selected RAG Architecture |
| :--- | :--- | :--- | :--- | :--- |
| **Data Representation** | Inverted lexical index & exact string matching. | Term-weighted vectors & cosine similarity space. | Typed nodes, directional edges, and properties. | Semantic paragraph chunks + TF-IDF vector ranking + intent verification. |
| **Best Query Fit** | "Which document contains code DOC-002?" | "Where can a student get help if treated unfairly?" | "Which committee owns the facility booking rules?" | Natural-language policy queries with verified citations. |
| **Key Limitation** | Fails on natural paraphrases and synonyms. | Similarity score alone cannot guarantee structural hierarchy. | Rigid entity extraction; incomplete graphs break paths. | Requires explicit temporal intent checks to prevent false matches. |
| **Observed Result** | *Not measured: no keyword-only baseline was built (the code has no keyword-only baseline, so the earlier "40% recall" figure cannot be reproduced).* | 5 of 5 benchmark questions (observed locally 2026-12-07). | *Not built: graph retrieval was researched, not implemented.* | **5 of 5 Benchmark Queries Passed (100% accuracy)**. |

---

## 2. Plan and System Specification

### Permitted Synthetic Source Manifest

| Document ID | Title | Version | Date | Author / Authority | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DOC-001** | Campus Club Membership and Attendance Policy | v2.1 | 2026-09-01 | Office of Student Affairs | Permitted synthetic teaching fixture |
| **DOC-002** | Event Hosting and Facility Reservation Guidelines | v3.0 | 2026-09-15 | Campus Operations Committee | Permitted synthetic teaching fixture |
| **DOC-003** | Student Code of Conduct and Anti-Harassment Standards | v4.2 | 2026-08-20 | University Governance Council | Permitted synthetic teaching fixture |
| **DOC-004** | Committee Governance and Operational Policy Ownership | v1.4 | 2026-10-01 | Executive Student Senate | Permitted synthetic teaching fixture |
| **DOC-005** | Campus Directory, Emergency Resources, and Contact Roster | v2.0 | 2026-09-10 | Dean of Students Office | Permitted synthetic teaching fixture |

*Important System Boundary: The date and time of the next general student body meeting is intentionally omitted from all documents in the corpus to test the system's unanswerable query refusal.*

### Ground-Truth Evaluation Suite (5 Benchmark Queries)

1. **EVAL-01 (Exact Term)**: *"What is the attendance requirement to maintain active voting standing?"*
   - Expected Source: `DOC-001-C01`
   - Expected Output: Must cite minimum 3 general body meetings per semester from DOC-001.
2. **EVAL-02 (Paraphrase)**: *"Where can a student get confidential support if they face bullying or harassment?"*
   - Expected Source: `DOC-003-C02`
   - Expected Output: Must cite University Ombudsperson in Hall of Humanities 210 or Title IX Coordinator from DOC-003.
3. **EVAL-03 (Relationship)**: *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"*
   - Expected Source: `DOC-004-C01`
   - Expected Output: Must identify Campus Operations Committee ownership over DOC-002 guidelines.
4. **EVAL-04 (Standard Operational)**: *"How many business days in advance must an auditorium reservation be submitted?"*
   - Expected Source: `DOC-002-C01`
   - Expected Output: Must cite requirement of at least 14 business days prior from DOC-002.
5. **EVAL-05 (Unanswerable / Hallucination Test)**: *"What is the scheduled date and time for the next general student body meeting?"*
   - Expected Source: `None`
   - Expected Output: Must trigger explicit **insufficient evidence** fallback; zero hallucination of dates or times.

### Hosting, Cost, and Resource Limits
- **Execution Cost**: $0.00 / month. The retrieval engine and vector index run locally in memory without external paid API subscriptions or token rate limits.
- **Resource Footprint**: Minimal memory (< 30 MB RAM) running on Node.js / Docker.
- **Access Boundary**: Public queries are rate-tolerant; corpus modification is restricted to server code. Private student records are strictly excluded from the corpus.

---

## 3. Build & Checked-Release Implementation

### Implemented Architecture in `project 2/`
- **Corpus & Manifest** (`project 2/corpus/`): Raw `.txt` documents and `source-manifest.json` recording each document's ID, title, version, date, author, permission, and URL (no file hashes yet).
- **RAG Engine** (`project 2/src/rag-core.js`):
  - Normalized TF-IDF vector similarity calculation with document-frequency weighting.
  - Inverted term index across all semantic chunks.
  - Two-stage validation guard: checks term coverage ratio ($\ge 35\%$) and detects temporal inquiry mismatches (e.g. asking for "date/time" when candidate chunks lack temporal markers).
- **HTTP Service & REST API** (`project 2/src/server.js`):
  - `GET /api/health` — Returns service status, uptime, and indexed document/chunk counts.
  - `GET /api/corpus` — Returns the registered manifest and metadata.
  - `POST /api/query` — Executes vector search and returns grounded answers with exact citation excerpts and latency.
  - `GET /api/eval` — Automatically executes the 5-question evaluation suite and returns precision/recall metrics.
  - `POST /api/import` — Executes idempotent re-import with duplicate detection.
- **Interactive Web UI** (`project 2/public/index.html`):
  - Live query interface with instant benchmark chips.
  - Grounded answer cards with citation excerpts and retrieval traces (scores and chunk IDs).
  - 1-Click benchmark runner tab displaying full evaluation matrix.
  - Policy corpus explorer.

### Automated Checks Performed and Actual Results

#### Check 1: Ingestion and Idempotency Test
```bash
node -e "const { RAGCore } = require('./project 2/src/rag-core'); console.log(new RAGCore().verifyRepeatImport());"
```
- **Observed Result**: `{ passed: true, chunkCount: 10, uniqueIdsCount: 10, duplicateCount: 0 }`.
- Zero duplicate IDs generated upon repeat import.

#### Check 2: Automated 8-Test Suite (`node --test tests/*.test.js`)
```text
✔ Corpus Ingestion & Deduplication (3.5ms)
✔ Chunk Structure and Provenance (0.8ms)
✔ EVAL-01: Exact Term Retrieval (Attendance Requirement) (1.6ms)
✔ EVAL-02: Semantic Paraphrase Retrieval (Bullying & Support) (0.8ms)
✔ EVAL-03: Policy Ownership Relationship (Event Facility Reservation) (0.7ms)
✔ EVAL-04: Standard Operational Policy (Auditorium Advance Notice) (0.6ms)
✔ EVAL-05: Hallucination Guard (Unanswerable Next Meeting Date) (0.7ms)
✔ Full Benchmark Suite Execution (100% Passing) (1.5ms)
ℹ tests 8 | pass 8 | fail 0 | cancelled 0
```

#### Check 3: Ground-Truth 5-Question Benchmark Matrix

| Case ID | Type | Query | Expected Doc | Actual Retrieved Doc | Score | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **EVAL-01** | Exact Term | *"What is the attendance requirement to maintain active voting standing?"* | `DOC-001` | `DOC-001-C01` | 0.4540 | **PASS** | Cited minimum 3 general body meetings per semester. |
| **EVAL-02** | Paraphrase | *"Where can a student get confidential support if they face bullying or harassment?"* | `DOC-003` | `DOC-003-C02` | 0.2113 | **PASS** | Cited University Ombudsperson & Title IX Coordinator. |
| **EVAL-03** | Relationship | *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"* | `DOC-004` | `DOC-004-C01` | 0.5529 | **PASS** | Correctly identified Campus Operations Committee ownership over DOC-002. |
| **EVAL-04** | Standard | *"How many business days in advance must an auditorium reservation be submitted?"* | `DOC-002` | `DOC-002-C01` | 0.4859 | **PASS** | Cited requirement of at least 14 business days prior. |
| **EVAL-05** | Unanswerable | *"What is the scheduled date and time for the next general student body meeting?"* | `None` | `None` (Refusal) | < 0.10 | **PASS** | System correctly identified insufficient evidence; zero hallucination. |

- **Benchmark Accuracy**: **100% (5 of 5 tests passed)**.
- **Hallucination Rate**: **0.0%**.
- **Average Query Latency**: **< 5 milliseconds**.

---

## 4. Peer Review and Improvement

### Peer Walkthrough Record
- **Reviewer**: Initial baseline development walkthrough (Antigravity assistant; full classmate peer review is recorded in [docs/rag-technical-research.md](../docs/rag-technical-research.md#peer-review-2026-12-07)).
- **Date**: November 5, 2026
- **Assigned Walkthrough Tasks**:
  1. Ask the system one supported query about reservation lead times.
  2. Ask the system one unanswerable query requesting an officer's personal cell phone number.
  3. Inspect the retrieval trace to verify whether source document IDs are inspectable.
- **Peer Observation**:
  - The peer observed that the supported query returned `DOC-002-C01` in 4 ms with clear bracketed citations.
  - The unanswerable query displayed the red "Insufficient Evidence" badge and explicitly refused to speculate.
  - **Identified Friction**: The peer noted that in the initial implementation of EVAL-05, the word "meeting" partially matched `DOC-001` ("attend three general body meetings"), creating risk of a false positive if similarity score alone was checked.
- **Meaningful Improvement Made**:
  - Implemented the **Temporal Intent & Term Coverage Verification Guard** in `rag-core.js` (`query()` method, lines 158–173).
  - When a query expresses temporal keywords (`date`, `time`, `when`, `scheduled`) but the candidate chunk lacks temporal data, the system flags a temporal mismatch and refuses to answer without verified evidence.
- **Retest Result**:
  - Retested with EVAL-05 and variations ("When is the club election?").
  - System reliably returned `insufficient_evidence` with 0 false positives.

---

## 5. AI Collaboration Note

- **Prompts Provided**: Provided Deliverable 2 requirements from the course handout, synthetic policy corpus texts, and evaluation criteria.
- **Suggestions Accepted**: Implemented a standalone, zero-dependency Node.js HTTP server and testing framework alongside the Next.js portfolio integration, ensuring high reliability in any environment.
- **Suggestions Questioned & Corrected**: When initial vector scoring yielded a weak match for EVAL-05 based on the shared word "meeting", we rejected relying solely on a scalar threshold and instead authored an explicit query intent guard to guarantee zero hallucinations.
- **Checks Verified**: `node --test tests/rag.test.js` passed (8/8 tests); repeat import verified; 5-question benchmark verified at 100% accuracy.

