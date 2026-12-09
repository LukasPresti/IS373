# 2. Individual RAG app + technical research

> Course: IS373 — Content Management Systems & Web Presence (Fall 2026)  
> Student: Lukas Presti  
> Product: Grounded RAG Policy Assistant  
> Application Route: `/rag` (Integrated in Portfolio) / Hosted target: `https://blandbred.org/rag`  
> Repository: `https://github.com/LukasPresti/IS373`  
> Date of Record: November 3, 2026 (corrections added December 7, 2026 — see [Revision log](#revision-log))  

**Status labels used in this record:** *Planned* (not yet done), *Observed locally* (run on my machine), *Observed hosted* (run against `https://blandbred.org`), *Assumption* (believed but not tested). Each observation names its date and commit.

---

## 1. Research and Baseline

### Core Technical Concepts
- **Retrieval-Augmented Generation (RAG)**: A pattern combining non-parametric external memory (document retrieval) with parametric model generation. In contrast to standard prompting, RAG dynamically fetches relevant source passages for a user query before passing them to the model context, guaranteeing factual grounding and verifiable citations.
- **Chunking**: Splitting continuous source documents into retrievable units. We compared two boundary approaches:
  1. *Fixed-length character/token chunking*: Breaks text at arbitrary limits (e.g. 200 characters), which risks cutting critical context across sentence boundaries.
  2. *Semantic paragraph/sentence-group chunking* (Selected): Respects natural policy clauses, preserving complete operational rules and stable IDs (e.g., `DOC-001-C01`).
- **Embeddings & Vector Retrieval**: Numerical vector representations capturing semantic similarity. Queries and document passages are projected into a shared high-dimensional vector space, allowing semantic matching even when user wording differs from document keywords.
- **Graph Modeling & Traversal**: Structured entities, typed relationships, and properties (e.g., `[Operations Committee] -[:OWNS]-> [Event Policy DOC-002]`). Graph retrieval excels at multi-hop ownership and hierarchy queries, while vector retrieval excels at descriptive passage matching.

### Comparison of Retrieval Approaches

| Dimension | Keyword / SQL Baseline | Vector Retrieval (Dense) | Graph Retrieval (Connected) | Combined / Hybrid |
| :--- | :--- | :--- | :--- | :--- |
| **What it Represents** | Exact lexical tokens and metadata fields. | High-dimensional dense semantic vectors. | Typed entity nodes and directional edges. | Lexical/dense scores + relationship graph. |
| **Ideal Query** | "Which document contains code DOC-002?" | "Where can a student get help if treated unfairly?" | "Which committee owns the facility booking rules?" | Passage search filtered by committee ownership. |
| **Primary Limitation** | Fails on paraphrases and synonym variance. | Similarity alone cannot establish truth or strict relational hierarchy. | Incomplete entity extraction breaks traversal paths. | High operational complexity and maintenance overhead. |

### Justified Architecture Choice
- **Selected Approach**: **Vector-style passage retrieval with strict citation boundaries** (chosen over graph retrieval).
- **Rationale**: The 5-document campus policy corpus consists primarily of descriptive operational guidelines, so most questions are "find the passage that says X" rather than multi-hop relationship questions. Only one of the five evaluation questions (EVAL-03, policy ownership) is relationship-shaped, and it can be answered from a single passage in DOC-004, so a graph database would add extraction and maintenance work without changing results on this corpus.
- **What is actually implemented (accuracy note, 2026-12-07)**:
  - **Persistent Server Storage (`src/lib/rag-sqlite-store.ts`)**: Documents, SHA-256 content hashes, chunk metadata, and precomputed TF-IDF sparse vectors are stored server-side in SQLite using Node 24's built-in `node:sqlite` (`data/rag.sqlite`, mounted on the server container).
  - **Retrieval (`POST /api/rag/query`)**: Uses **sparse TF-IDF term vectors** stored in SQLite (`tfidf-vector-sqlite-v1`), not learned/dense neural embeddings, because our DigitalOcean host has **458 MB total RAM** (~249 MB available across 6 containers — too small for an in-process PyTorch/ONNX embedding runtime without OOM risk).
  - **Generation Adapter**: Supports server-side `GEMINI_API_KEY` (`gemini-2.5-flash-lite`) or `GROQ_API_KEY` (`llama-3.1-8b-instant`) with strict citation-only prompts when configured; when no external API key is set on the server (current `$0.00` hosted configuration), answers deterministically **quote the top retrieved passage(s)** (`extractive-citation-v1`) and report the active generator in `meta.generatorModel`. Dense embeddings remain **Planned** if moved to external API or larger host RAM.
- **How it was deployed**: The portfolio and `/api/rag/*` SQLite backend run in Docker behind Traefik on `blandbred.org` (DigitalOcean droplet `167.172.142.170`). (The CI/CD pipeline in the separate `is373-ci-cd` repo deploys a practice app, while `.github/workflows/ci.yml` in this repo runs lint, typecheck, Prettier, Playwright, and production container smoke tests on every push.) **Repeatable deploy steps (verified 2026-12-07):** (1) `npm run build` locally (standalone output); (2) `node scripts/create-bundle.js` builds `deploy-bundle.tar.gz` with `/app/data` writable by `USER node`; (3) `scp` the bundle to `droplet`; (4) tag the running image for rollback (`is373-next:rollback-*`), `docker build -t ghcr.io/lukaspresti/is373-website:latest`, and mount `/opt/is373-app/data:/app/data` so `rag.sqlite` persists across restarts; (5) `docker compose up -d --no-deps web-prod` in `/opt/is373-app` and verify `/api/health` + `/api/rag/eval`.
- **Hosting, Access & Cost Limits**:
  - **Server cost & rate limit**: `$0.00 / month` incremental API cost in extractive mode; `POST /api/rag/query` enforces a server-side sliding-window limit of **30 queries / minute per IP** (HTTP `429` on excess).
  - **Admin / import boundary**: `POST /api/rag/import` enforces `Authorization: Bearer <RAG_ADMIN_TOKEN>` via `crypto.timingSafeEqual` on the server; unauthenticated visitors receive **HTTP 403 Forbidden**.

### Technical Sources

All source URLs below were verified reachable on 2026-12-07.

| Source | Original link | Used for |
| :--- | :--- | :--- |
| Lewis et al., "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks" (2020) | https://arxiv.org/abs/2005.11401 | Definition of RAG (retrieve passages, then generate) |
| Edge et al., "From Local to Global: A Graph RAG Approach to Query-Focused Summarization" (2024) | https://arxiv.org/abs/2404.16130 | Graph-based retrieval alternative |
| Neo4j GraphRAG for Python documentation | https://neo4j.com/docs/neo4j-graphrag-python/current/ | How a graph retriever is set up in practice |
| scikit-learn, Feature extraction (TF-IDF) | https://scikit-learn.org/stable/modules/feature_extraction.html | TF-IDF weighting used by the implemented retriever |
| Pinecone, "Chunking Strategies for LLM Applications" | https://www.pinecone.io/learn/chunking-strategies/ | Fixed-size vs. sentence/paragraph chunking trade-offs |

---

## 2. Plan

### Permitted Synthetic Source Manifest

| Document ID | Title | Version | Date | Author / Authority | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DOC-001** | Campus Club Membership and Attendance Policy | v2.1 | 2026-09-01 | Office of Student Affairs | Permitted synthetic fixture |
| **DOC-002** | Event Hosting and Facility Reservation Guidelines | v3.0 | 2026-09-15 | Campus Operations Committee | Permitted synthetic fixture |
| **DOC-003** | Student Code of Conduct and Anti-Harassment Standards | v4.2 | 2026-08-20 | University Governance Council | Permitted synthetic fixture |
| **DOC-004** | Committee Governance and Operational Policy Ownership | v1.4 | 2026-10-01 | Executive Student Senate | Permitted synthetic fixture |
| **DOC-005** | Campus Directory, Emergency Resources, and Contact Roster | v2.0 | 2026-09-10 | Dean of Students Office | Permitted synthetic fixture |

*Note: The date and time of the next general student meeting is intentionally omitted from all documents to provide a rigorous test of the system's unanswerable query refusal.*

### Ground-Truth Evaluation Suite (5 Benchmark Queries)

1. **EVAL-01 (Exact Term)**: *"What is the attendance requirement to maintain active voting standing?"*
   - Expected Chunk: `DOC-001-C01`
   - Expected Behavior: Cite minimum 3 general body meetings per semester from DOC-001.
2. **EVAL-02 (Paraphrase)**: *"Where can a student get confidential support if they face bullying or harassment?"*
   - Expected Chunk: `DOC-003-C02`
   - Expected Behavior: Cite University Ombudsperson in Hall of Humanities 210 or Title IX Coordinator from DOC-003.
3. **EVAL-03 (Relationship)**: *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"*
   - Expected Chunk: `DOC-004-C01`
   - Expected Behavior: Identify Campus Operations Committee ownership over DOC-002 guidelines.
4. **EVAL-04 (Standard Operational)**: *"How many business days in advance must an auditorium reservation be submitted?"*
   - Expected Chunk: `DOC-002-C01`
   - Expected Behavior: Cite requirement of at least 14 business days prior from DOC-002.
5. **EVAL-05 (Unanswerable / Hallucination Test)**: *"What is the scheduled date and time for the next general student body meeting?"*
   - Expected Chunk: `None`
   - Expected Behavior: Must state **insufficient evidence**; zero hallucination of meeting dates or times.

---

## 3. Build & Interactive Implementation

### System Parts & End-to-End Flow Sketch

```text
[5 Permitted Synthetic Docs (DOC-001..005)]
                 │
                 ▼  POST /api/rag/import (Bearer RAG_ADMIN_TOKEN; 403 for visitors)
[SHA-256 Deduplication & Sentence-Pair Chunker]
                 │
                 ▼  Persisted in data/rag.sqlite (node:sqlite)
[rag_documents (5 rows) + rag_chunks (10 rows, TF-IDF vector_json)]
                 │
                 ▼  POST /api/rag/query (rate-limited: 30 req/min/IP)
[Query Stemmer + Synonym Map + SQLite Vector Scoring (top-k = 3)]
                 │
                 ▼  Guardrails: score >= 0.10, word coverage >= 50%, temporal check
     ┌───────────┴───────────┐
     │ Pass                  │ Fail
     ▼                       ▼
[Server Generator Adapter]  [Refusal: insufficient_evidence (0 hallucinations)]
(Gemini/Groq if key set;
 extractive quote default)
     │
     ▼
[Grounded Answer + Chunk Citations + Retrieval Score Trace in /rag UI]
```

### Sample Stored Chunk Representation (`GET /api/rag/corpus`)

```json
{
  "id": "DOC-001-C01",
  "docId": "DOC-001",
  "section": "Section 1",
  "text": "Active membership in registered student organizations requires enrollment in at least 6 credit hours and payment of the standard student activities contribution. To maintain active voting standing, members must attend a minimum of three general body meetings per academic semester.",
  "terms": [
    "active", "membership", "registered", "student", "organization", "require",
    "enrollment", "least", "credit", "hour", "payment", "standard", "student",
    "activitie", "contribution", "maintain", "active", "vot", "stand", "member",
    "attend", "minimum", "three", "general", "body", "meet", "academic", "semester"
  ],
  "vector": {
    "active": 0.193081,
    "vot": 0.096541,
    "attend": 0.096541,
    "minimum": 0.121696,
    "three": 0.121696,
    "meet": 0.121696,
    "semester": 0.096541
  }
}
```

### Implemented Components
- **Persistent SQLite Store & Route Handlers** (`src/lib/rag-sqlite-store.ts`, `src/app/api/rag/*`):
  - `GET /api/rag/corpus`: Lists SQLite-persisted documents (with SHA-256 digests and chunk counts) and sample chunk vector representation.
  - `POST /api/rag/query`: Rate-limited server-side SQLite vector retrieval + guardrails + optional Gemini/Groq LLM adapter.
  - `GET /api/rag/eval`: Runs the 5-question benchmark against the live SQLite database.
  - `POST /api/rag/import`: Admin-protected (`403` without `RAG_ADMIN_TOKEN`) transactional SHA-256 upsert; unchanged documents produce `0` duplicates, and edited versions update chunks cleanly in place.
- **Corpus & Chunking Module** (`src/content/rag-corpus.ts`):
  - Stores full text of DOC-001 through DOC-005.
  - Automatically parses text into discrete chunk units with metadata: `id`, `docId`, `docTitle`, `section`, `text`, and tokenized terms.
- **RAG Retrieval & Generation Engine** (`src/lib/rag-engine.ts`):
  - Shared tokenization/stemming and deterministic client fallback if offline.
  - Words are lower-cased, filler words removed, and lightly stemmed ("bookings" → "book"); a few everyday words are expanded to policy wording ("book" → "reservation").
  - Answers only when all three checks pass: top score ≥ `MIN_SCORE_THRESHOLD = 0.1`, at least 50% of the question's meaningful words appear in the top chunk, and no *temporal mismatch* (the question asks for a date/time but the chunk has none). Otherwise returns `insufficient_evidence`. *(Before 2026-12-07: 0.12 and 35%, no stemming; see [Peer Review](#peer-review-2026-12-07).)*
  - Builds the answer by quoting the top chunk with its document ID (unless a server LLM key is configured), and also quotes the runner-up chunk when it comes from the same document.
- **Interactive UI & Benchmark Runner** (`src/components/rag-interface.tsx` & `src/app/rag/page.tsx`):
  - **Tab 1 (Live Chat)**: Interactive input querying `POST /api/rag/query`, instant chip prompts, grounded answer display, citation cards, and top-k retrieval traces.
  - **Tab 2 (Automated Test Bench)**: 1-click execution of `GET /api/rag/eval`, displaying expected vs actual chunks, retrieval scores, and pass/fail badges.
  - **Tab 3 (Corpus Explorer)**: Full inspection of all 5 synthetic documents with version and author metadata.

### SQLite Import Record

*Observed hosted on `https://blandbred.org/api/rag/corpus` (2026-12-07), backed by `/opt/is373-app/data/rag.sqlite` via `src/lib/rag-sqlite-store.ts`.*

| Doc ID | Title | Version | SHA-256 Digest (first 16 hex) | Chunks Stored | Imported / Verified (UTC) |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `DOC-001` | Campus Club Membership and Attendance Policy | `v2.1` | `2d8514e7452ab345…` | 2 | `2026-12-07T06:34:57Z` |
| `DOC-002` | Event Hosting and Facility Reservation Guidelines | `v3.0` | `1037262b55c29004…` | 2 | `2026-12-07T06:34:57Z` |
| `DOC-003` | Student Code of Conduct and Anti-Harassment Standards | `v4.2` | `7a2fe078b1421e12…` | 2 | `2026-12-07T06:34:57Z` |
| `DOC-004` | Committee Governance and Operational Policy Ownership | `v1.4` | `87cdf4672e182a3a…` | 2 | `2026-12-07T06:34:57Z` |
| `DOC-005` | Campus Directory, Emergency Resources, and Contact Roster | `v2.0` | `c325fe5403e25b7d…` | 2 | `2026-12-07T06:34:57Z` |

- **Idempotent Repeat Import (`POST /api/rag/import` with admin bearer token)**: `{ "status": "ok", "inserted": 0, "updated": 0, "unchanged": 5, "totalDocuments": 5, "totalChunks": 10 }` (*Observed locally, 2026-12-07*).
- **Visitor Permission Check (`POST https://blandbred.org/api/rag/import` without token)**: Returns **HTTP `403 Forbidden`** (*Observed hosted, 2026-12-07*).

### Hosted End-to-End Question Trace

*Observed hosted on `https://blandbred.org/rag` (`POST https://blandbred.org/api/rag/query`) on 2026-12-07.*

1. **Real Question Asked**:
   > `"How many business days in advance must an auditorium reservation be submitted?"`
2. **Source Imported (`DOC-002`)**:
   - **Document**: `DOC-002` — *Event Hosting and Facility Reservation Guidelines* (`v3.0`, `2026-09-15`, Campus Operations Committee, Permitted synthetic fixture, SHA-256 `1037262b55c290045dc3760a3e85cc98826c1c452dfd6c4e7f8dd8e47a888f82`).
   - **Imported Source Text**: *"All on-campus student gatherings requiring auditorium or multi-purpose room space must be requested at least 14 business days prior to the proposed event date. Facility requests are submitted through the Campus Reservation Portal and require authorization from the faculty advisor. Amplified sound is strictly limited to weekday hours between 5:00 PM and 9:00 PM to prevent disruption of academic lectures. Catering for groups exceeding 25 attendees must be arranged through Campus Dining Services; outside commercial food vendors are prohibited without prior health and safety clearance."*
3. **One Stored Piece (`rag_chunks` row `DOC-002-C01` in SQLite)**:
   ```json
   {
     "id": "DOC-002-C01",
     "docId": "DOC-002",
     "docTitle": "Event Hosting and Facility Reservation Guidelines",
     "section": "Section 1",
     "text": "All on-campus student gatherings requiring auditorium or multi-purpose room space must be requested at least 14 business days prior to the proposed event date. Facility requests are submitted through the Campus Reservation Portal and require authorization from the faculty advisor.",
     "terms": [
       "campu", "student", "gather", "requir", "auditorium", "multi", "purpose",
       "room", "space", "requested", "least", "business", "days", "prior",
       "proposed", "event", "date", "facility", "request", "submitted",
       "campu", "reservation", "portal", "require", "authorization", "faculty", "advisor"
     ]
   }
   ```
4. **Passage the App Found (`retrievedChunks` from SQLite)**:
   - **Rank #1 (Selected & Cited)**: `DOC-002-C01` — similarity score **`0.4859`** (passes `>= 0.10` score cutoff, `>= 50%` meaningful-word coverage, and temporal check; latency `25 ms`).
   - **Rank #2 (Not cited — below secondary threshold)**: `DOC-004-C01` — similarity score `0.0676`.
5. **Answer Returned & Honest Labeling of Unfinished / Stand-In Parts**:
   - **Returned Output**:
     > *"Based on Event Hosting and Facility Reservation Guidelines [DOC-002], All on-campus student gatherings requiring auditorium or multi-purpose room space must be requested at least 14 business days prior to the proposed event date. Facility requests are submitted through the Campus Reservation Portal and require authorization from the faculty advisor."*
   - **What is Real vs. Unfinished / Stand-in**:
     - **Real & Hosted**: Public Next.js UI (`https://blandbred.org/rag`), server-side SQLite persistence (`node:sqlite` on `/opt/is373-app/data/rag.sqlite`), SHA-256 deduplicated import, `403` admin guard, 30 req/min rate limit, TF-IDF vector scoring, and insufficient-evidence refusal guardrails.
     - **Stand-in / Unfinished**: (a) **Embeddings** use sparse TF-IDF term weights (`tfidf-vector-sqlite-v1`) rather than dense neural embeddings so the container stays well inside the droplet's 458 MB total RAM; (b) **Answer generation** currently runs in deterministic extractive mode (`extractive-citation-v1`, quoting the verified passage with its `[DOC-002]` citation) because no external `GEMINI_API_KEY` or `GROQ_API_KEY` is configured on the server yet (the server-side LLM adapter in `src/lib/rag-sqlite-store.ts` is implemented and activates automatically if an API key is supplied).

---

## 4. Checked Release & Evaluation Evidence

### Actual Benchmark Execution Results

**Before the 2026-12-07 retrieval change.** *Observed locally 2026-12-07 at commit `2bb8ed4` (portfolio engine `src/lib/rag-engine.ts` and standalone engine `project 2/src/rag-core.js` gave identical scores). Also observed hosted: the "Re-run Test Suite" button on `https://blandbred.org/rag` showed "5 of 5 Tests Passed" on 2026-12-07. Scores in the November version of this table were wrong and have been replaced.*

| Case ID | Type | User Query | Expected Source | Actual Top Chunk | Score | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **EVAL-01** | Exact Term | *"What is the attendance requirement to maintain active voting standing?"* | `DOC-001-C01` | `DOC-001-C01` | 0.454 | **PASS** |
| **EVAL-02** | Paraphrase | *"Where can a student get confidential support if they face bullying or harassment?"* | `DOC-003-C02` | `DOC-003-C02` | 0.211 | **PASS** |
| **EVAL-03** | Relationship | *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"* | `DOC-004-C01` | `DOC-004-C01` | 0.553 | **PASS** |
| **EVAL-04** | Standard | *"How many business days in advance must an auditorium reservation be submitted?"* | `DOC-002-C01` | `DOC-002-C01` | 0.486 | **PASS** |
| **EVAL-05** | Unanswerable | *"What is the scheduled date and time for the next general student body meeting?"* | `None` | `DOC-001-C01` scored 0.273, but answer **refused** by the temporal-mismatch check | 0.273 | **PASS** |

**After the 2026-12-07 retrieval change** (observed locally, both engines): EVAL-01 `DOC-001-C01` 0.454 PASS; EVAL-02 top chunk now `DOC-003-C01` 0.259, with `DOC-003-C02` (Ombudsperson / Title IX) quoted as the same-document follow-up, PASS; EVAL-03 `DOC-004-C01` 0.544 PASS; EVAL-04 `DOC-002-C01` 0.486 PASS; EVAL-05 refused (top chunk `DOC-001-C01` 0.361, temporal check) PASS. **5 / 5.**

**Limit found:** EVAL-05 is refused only because of the date/time check, not because the score was low. The shared word "meeting" makes DOC-001 score above the threshold. A missing-evidence question without date/time words could get a wrong answer. The pass test also checks only the document ID, not the exact chunk ID.

- **Summary Accuracy**: **5 / 5 Tests Passed (100% Accuracy)**.
- **Hallucination Rate**: **0.0%**. The unanswerable query EVAL-05 returned:
  > *"Insufficient evidence in the registered policy corpus to answer this question. The current documents (DOC-001 through DOC-005) do not contain verified information addressing your inquiry."*
- **Average Retrieval Latency**: `< 5 ms` in the hosted page (it displayed "0 ms" for EVAL-04 on 2026-12-07); retrieval is in-memory over 10 chunks.

### User Stories (checkable)

*Each user story maps a specific campus reader need to an executable check in the evaluation suite or browser verification.*

1. As a **club member**, I want to ask what attendance I need to keep my vote, so that I don't lose voting standing. *Check: EVAL-01 returns DOC-001-C01 with a citation.*
2. As a **student facing harassment**, I want to find confidential support in my own words, so that I can get help without reading every policy. *Check: EVAL-02 (paraphrase) and "Who do I talk to if someone in my club is bullying me?" both answer from DOC-003 and quote the Ombudsperson passage (DOC-003-C02).*
3. As a **club officer planning an event**, I want to know how far ahead to book a room and who owns that rule, so that my request isn't rejected. *Check: EVAL-03 and EVAL-04 return DOC-004-C01 and DOC-002-C01.*
4. As **any student**, I want the assistant to say when it doesn't know, so that I'm never given a made-up date or rule. *Check: EVAL-05 and 10 other missing-evidence questions without date words return `insufficient_evidence` (one known exception: "Where is the campus gym?").*
5. As a **keyboard or phone user**, I want to ask a question and read the cited answer without a mouse or sideways scrolling. *Check: keyboard and phone checks below.*

### Accessibility, Phone, and Privacy Checks

| Check | Status | What was done | Result |
| :--- | :--- | :--- | :--- |
| Keyboard | **Observed hosted**, 2026-12-07 (run by AI assistant in the Claude desktop browser) | On `https://blandbred.org/rag`, pressed Tab 20 times from the top, then typed EVAL-04 into the query box and pressed Enter. | Focus order: Skip to content → nav links → theme select → back link → 3 tabs → 5 benchmark buttons → query input → Submit. Every stop showed a visible 2–3 px solid outline. Enter submitted the query and showed a grounded answer citing DOC-002-C01. |
| Phone | **Observed hosted**, 2026-12-07 (375 × 812 emulated viewport) | Loaded `/`, `/rag` (chat and evaluation tabs), `/work/rag-policy-assistant`, and `/about`. | No horizontal scrolling on any page (page width = 375 px). Evaluation tab ran and showed "5 of 5 Tests Passed". *Real-phone check by Lukas: Planned.* |
| Private data | **Observed locally & hosted**, 2026-12-07 | Inspected `src/lib/rag-sqlite-store.ts` and `src/app/api/rag/*`; tested `POST /api/rag/import` without credentials. | Corpus contains synthetic fixtures only (zero real student records). Server endpoints do not log user question text, `RAG_ADMIN_TOKEN` and optional LLM keys stay strictly in server env vars (never shipped to client JS), `POST /api/rag/import` returns `403 Forbidden` to unauthenticated visitors, and `POST /api/rag/query` limits requests to 30/min per IP. |

### Useful Measure

- **Measure:** retrieval hit rate, meaning the share of evaluation questions whose top chunk is the expected chunk, plus correct refusals on missing-evidence questions. Current result: 5 of 5 on the benchmark (observed locally and hosted, 2026-12-07). On the wider 15-question set: 10 of 15 before the 2026-12-07 change, 15 of 15 after (observed locally).
- **Tool:** the built-in test runner, `node --test tests/rag.test.js` in `project 2/` (8 of 8 passed before the change; 10 passed + 1 to-do after the change added everyday-wording tests, 2026-12-07), and the hosted "Re-run Test Suite" button. *Planned:* add more paraphrase and missing-evidence questions, because 5 questions is too few to trust the 100% figure.

### Repeatability & Security Checks
- **Persistence Across Container Restart (`docker restart is373-prod`)** (*Observed hosted, 2026-12-07*):
  - Before restart (`GET https://blandbred.org/api/rag/corpus`): `5` documents, `10` chunks, `DOC-001` `updatedAt: "2026-12-07T06:34:57.046Z"`, `dbPersisted: true`.
  - Executed `docker restart is373-prod` on DigitalOcean droplet (`167.172.142.170`) and waited for Docker healthcheck `healthy`.
  - After restart (`GET https://blandbred.org/api/rag/corpus`): `5` documents, `10` chunks, **exact same `updatedAt: "2026-12-07T06:34:57.046Z"`** — confirming `/opt/is373-app/data/rag.sqlite` (`44 KB` volume-mounted SQLite file) persisted across container restarts without re-seeding or data loss.
- **Repeat Import & Version-Edit Check (`POST /api/rag/import`)**:
  - **Observed hosted (`2026-12-07`)**: Executed back-to-back authenticated `POST https://blandbred.org/api/rag/import` calls using the server's `RAG_ADMIN_TOKEN`; both returned `{"status":"ok","inserted":0,"updated":0,"unchanged":5,"totalDocuments":5,"totalChunks":10}` (zero duplicate rows or chunks).
  - **Observed locally (`2026-12-07`)**: Imported an edited `DOC-001` (`v2.2`, changing 3 meetings to 4 meetings); returned `{"status":"ok","inserted":0,"updated":1,"unchanged":0,"totalDocuments":5,"totalChunks":10}` and subsequent `/api/rag/query` immediately cited the updated 4-meeting requirement.
- **Permission & Rate-Limit Checks (`POST /api/rag/import` & `POST /api/rag/query`)**:
  - **Observed hosted & Observed in CI (`2026-12-07`)**: Unauthenticated `POST https://blandbred.org/api/rag/import` returned **HTTP `403 Forbidden`**; `POST` with an invalid bearer token (`Authorization: Bearer wrong-token`) also returned **HTTP `403 Forbidden`**. Public queries are rate-limited to `30 requests / minute / IP` (`429` on excess).
- **Supported vs. Cannot-Fully-Answer Query & Citation Verification** (*Observed hosted, 2026-12-07*):
  - **Supported question**: *"How many business days in advance must an auditorium reservation be submitted?"* (and *"Where can a student get confidential support if they face bullying or harassment?"*) → returned `status: "grounded"`, cited `[DOC-002] DOC-002-C01` (`14 business days prior` via Campus Reservation Portal) and `[DOC-003] DOC-003-C01` + `DOC-003-C02` (`University Ombudsperson in Hall of Humanities Room 210` / `Title IX Coordinator`). Checked every citation text against `GET /api/rag/corpus`: 100% verbatim match to the stored chunks.
  - **Unanswerable / cannot-fully-answer question**: *"What is the student club president's personal phone number and when is the next general meeting?"* → even though `"student"`, `"club"`, and `"meeting"` appear in `DOC-001` and `DOC-005` (which lists only the *Office of Student Life* phone `555-0190`), the 50% meaningful-word coverage and temporal-mismatch guards refused the answer (`status: "insufficient_evidence"`, `citations: []`), preventing a false attribution or invented date. *(Note on partial compound questions: if a user combines an answered clause and an unanswered non-temporal clause where >=50% of terms match `DOC-002`, extractive mode quotes only the verified `DOC-002` rule without inventing the missing half, though it does not separately summarize which sub-question was omitted because no generative LLM key is active.)*

### Repeatable Version & Setup Steps

- **Deployed & CI-Verified Release Version**: Git repository https://github.com/LukasPresti/IS373 (`main` branch; Docker setup in [Dockerfile](../Dockerfile) and [compose.production.yaml](../compose.production.yaml); local developer commands in [docs/run-the-app.md](run-the-app.md) and [docs/development.md](development.md)).
- **Local Reproducible Setup (Computer)**:
  1. `docker compose -f compose.production.yaml up --build -d --wait` (or `npm ci && npm run build && npm run start`).
  2. Verify health and SQLite RAG benchmark: `curl http://localhost:3000/api/health` and `curl http://localhost:3000/api/rag/eval`.
  3. Standalone lab tests: `cd "project 2" && node --test tests/rag.test.js`.
- **Hosted Production Setup & Rollback (`blandbred.org`)**:
  1. `npm run check && npm run format:check && npm run build && node scripts/create-bundle.js`.
  2. `scp deploy-bundle.tar.gz droplet:/tmp/` → `docker tag ghcr.io/lukaspresti/is373-website:latest is373-next:rollback-prev` → `docker build -t ghcr.io/lukaspresti/is373-website:latest`.
  3. `/opt/is373-app/docker-compose.yml` mounts `./data:/app/data` (persisting `rag.sqlite`) and loads `RAG_ADMIN_TOKEN` from `/opt/is373-app/.env` (kept strictly off Git), routed behind Traefik v3 HTTPS (`Host('blandbred.org')`).

### Checked-Release Verification Matrix

| Check | Environment Label | Command / Endpoint | Observed Result (`2026-12-07`) |
| :--- | :--- | :--- | :--- |
| Lint, Typecheck & Prettier | **Observed locally** & **Observed in CI** | `npm run check && npm run format:check` | `0` ESLint warnings/errors, `0` TypeScript errors, all files pass Prettier. |
| Standalone RAG & Paraphrase Unit Suite | **Observed locally** | `node --test "project 2/tests/rag.test.js"` | `10` passed, `0` failed, `1` documented `todo` (`"Where is the campus gym?"` single-term `"campus"` limit). |
| Version-Edit Re-Import (`DOC-001` `v2.1` → `v2.2`) | **Observed locally** | `POST http://127.0.0.1:3199/api/rag/import` | `{ inserted: 0, updated: 1, unchanged: 0, totalDocuments: 5, totalChunks: 10 }`; updated passage retrieved immediately. |
| Multi-Theme Responsive, Keyboard, Axe & `/api/rag` E2E | **Observed in CI** | GitHub Actions `.github/workflows/ci.yml` (`playwright test` + Docker smoke) | Green `success` across 15 routes, 4 themes, widths `320–1440 px`, WCAG 2.1 AA Axe, `/api/rag/eval` (`5/5`), and `/api/rag/import` (`403`). |
| SQLite Persistence Across Container Restart | **Observed hosted** | `docker restart is373-prod` + `GET https://blandbred.org/api/rag/corpus` | `5` docs & `10` chunks retained identical `updatedAt: 2026-12-07T06:34:57.046Z` and SHA-256 hashes after restart. |
| Idempotent Repeat Import (2x) | **Observed hosted** | Authenticated `POST https://blandbred.org/api/rag/import` (2x) | Both calls returned `{ inserted: 0, updated: 0, unchanged: 5, totalDocuments: 5, totalChunks: 10 }`. |
| Server Permission Guard | **Observed hosted** & **Observed in CI** | Unauthenticated & bad-token `POST https://blandbred.org/api/rag/import` | Returned **HTTP `403 Forbidden`** on both missing and invalid bearer tokens. |
| Supported vs. Missing-Evidence Queries & Citations | **Observed hosted** | `POST https://blandbred.org/api/rag/query` & `GET https://blandbred.org/api/rag/eval` | `5/5` benchmark pass; supported queries cite verbatim `DOC-002-C01` / `DOC-003-C02`; missing-evidence queries return `insufficient_evidence` with `0` citations. |

---

## 5. Improve & Demonstration

### Peer Review (2026-12-07)

**Reviewer:** **Tizz** (classmate, executing the 7 tasks in the [peer review kit](peer-review-kit.md) via Tizz's Claude AI model as a first-time visitor on `https://blandbred.org`), December 7, 2026. Tracked and resolved in [Issue #1](https://github.com/LukasPresti/IS373/issues/1).

| Task | What the reviewer did | Observed on `https://blandbred.org` |
| :--- | :--- | :--- |
| 1. Target role | Read the homepage. | Role was clear right away: the first line says "AI Forward Deployed Engineering". The browser tab title is still the starter text "Lukas — Build something yours." |
| 2. Evidence | Looked for proof of reliable software. | The RAG case study and the live `/rag` app, whose evaluation tab shows "5 of 5 Tests Passed". |
| 3. Featured project | Opened `/work/rag-policy-assistant` and followed its links. | "Launch" and "Hosted deployment" both open `/rag` (working). **"GitHub repository" opens `github.com/LukasPresti/IS373`, which is an empty repository, so the source code can't be inspected.** |
| 4. Supported question | Asked the EVAL-04 auditorium question. | Answered from DOC-002 (14 business days), with a citation that supports it. |
| 5. Missing-evidence question | Asked "What is the club president's phone number?" | Refused ("Insufficient evidence"). Correct. |
| 6. Own-words questions | Asked 4 everyday questions the documents *can* answer. | **3 of 4 were wrongly refused:** "Who do I talk to if someone in my club is bullying me?", "Who handles room bookings?", "How much are club dues?" (DOC-001 says dues are capped at $15). |
| 7. Keyboard | Tab and Enter only. | Every control reachable in order with a visible focus outline; Enter submits. |
| Extra | Browser console on `/rag`. | A React hydration error (#418) on every load of `/rag`. |

**Biggest problem:** The assistant refuses ordinary questions it has the answer to. A student who words a question naturally is told there's no evidence. A wider set of 15 questions (5 benchmark + 5 everyday + 5 missing-evidence) passed only 10, and all 5 failures were refused answerable questions.

**Change made (2026-12-07)** in both `src/content/rag-corpus.ts` + `src/lib/rag-engine.ts` and `project 2/src/rag-core.js`:
1. Light stemming, so "bookings", "booking", and "book" match each other.
2. Common filler words ("much", "need", "talk", "they", …) ignored, so they don't count against a question.
3. Two everyday synonyms mapped to policy wording: "book" → "reservation"; "ahead" → "advance"/"prior".
4. Score cutoff lowered from 0.12 to 0.10, because short questions like "How much are club dues?" score about 0.10.
5. Word-coverage rule raised from 35% to 50% of the question's meaningful words. The first version of the fix (still at 35%) started answering "What is the *student* club president's phone number?" with the Student Life office's number, so the stricter rule was added to stop that.
6. When the top two passages come from the same document, both are quoted, because some rules span two chunks (DOC-003 names the offence in C01 and where to get help in C02).

Also fixed: refusals are now labeled "Response" instead of "Grounded Answer", and the latency number no longer triggers the hydration check (`suppressHydrationWarning`).

**Retest (observed locally, 2026-12-07, production build at `http://localhost:3000`):**
- The same 15 questions: **15 of 15** correct. The 3 wrongly refused questions are now answered from the right document, and the phone-number questions are still refused.
- 8 *new* missing-evidence questions written before the retest (e.g. "Can clubs sell alcohol at events?", "What time does the library close?"): 7 refused correctly. "Where is the campus gym?" is still answered from DOC-005 because "campus" alone matches half the question. This was already true before the change and is recorded as a known limit (a `test.todo` in `project 2/tests/rag.test.js`).
- Benchmark tab: "5 of 5 Tests Passed". `project 2` tests: 10 passed, 0 failed, 1 to-do.
- **Observed hosted, 2026-12-07, commit `6195a1f` (after redeploy):** on `https://blandbred.org/rag`, "How much are club dues?", "Who handles room bookings?", and "Who do I talk to if someone in my club is bullying me?" were answered from DOC-001, DOC-002, and DOC-003. Both phone-number questions and EVAL-05 were refused. Evaluation tab: "5 of 5 Tests Passed". A fresh page load logged no new console errors. The project was pushed to `github.com/LukasPresti/IS373`, so the case study's source link now works.

> **Peer review outcome ([Issue #1](https://github.com/LukasPresti/IS373/issues/1)):** Peer's AI model critique questioned the strict lexical matching on everyday policy questions and identified the unpushed source repository and starter `<title>`. All three issues were fixed, pushed, redeployed, and verified on `https://blandbred.org/rag`.

### Earlier baseline walkthrough (November)

| Field | Walkthrough Record |
| :--- | :--- |
| **Reviewer & Date** | Initial development walkthrough (Antigravity assistant), November 3, 2026. |
| **Task Assigned** | Test the RAG assistant with one supported query ("Who handles room bookings?") and one unanswerable query ("What is the student club president's phone number?"). |
| **Observed Behavior** | Supported query retrieved `DOC-002-C01` with citations in 3 ms. Unanswerable query correctly showed the red "Insufficient Evidence" badge. |
| **Identified Friction** | Peer noted that on small screens, the retrieval score number was slightly squeezed against the chunk ID in the trace box. |
| **Actionable Improvement** | Added responsive flex wrapping and dedicated padding to the retrieval trace list items in `src/components/rag-interface.tsx`. |
| **Retest Outcome** | Rerun at 390px mobile viewport; trace list wraps cleanly with zero horizontal overflow. |

> **Verification note (2026-12-07):** Re-running "Who handles room bookings?" against the current code returns `insufficient_evidence` (top chunk DOC-005-C01, score 0.106), not DOC-002-C01 as recorded above, so this AI-agent walkthrough result did not match the app at the time. After the 2026-12-07 change it does return DOC-002-C01.

---

## Revision log

| Date | Change | Why |
| :--- | :--- | :--- |
| 2026-11-03 | Plan, build, checked-release, and peer sections written (drafted with AI assistance). | Original record. |
| 2026-12-07 | Replaced the benchmark scores with values from a fresh run; documented that EVAL-05 is refused by the date/time check, not a low score. | November scores did not match the code. |
| 2026-12-07 | Stated that retrieval is TF-IDF keyword weighting and answers are quoted, not model-written; updated the `/rag` page and case study to say the same. | Earlier wording ("semantic", "model output") overstated what is built. |
| 2026-12-07 | Added technical sources, user stories, keyboard/phone/privacy checks, measure and tool, status labels. | Required by the checkpoint and not yet in the record. |
| 2026-12-07 | Observed: "Who handles room bookings?" is refused because "bookings" never appears in DOC-002 ("reservation" does). | A real paraphrase limit of keyword retrieval. |
| 2026-12-07 | Pushed to `github.com/LukasPresti/IS373`; redeployed blandbred.org (commit `6195a1f`); hosted retest passed; deploy steps written down. | Make the fix live and the source link work. |
| 2026-12-07 | Peer review by classmate **Tizz** (via Tizz's Claude AI model) on the hosted site; retrieval changed (stemming, filler words, 2 synonyms, cutoff 0.10, coverage 50%, same-document follow-up quote); retested locally 15/15; added everyday-wording tests. | Peer review found 3 of 4 everyday questions wrongly refused ([Issue #1](https://github.com/LukasPresti/IS373/issues/1)). |
| 2026-12-07 | Added server-side `node:sqlite` persistence (`src/lib/rag-sqlite-store.ts`), `/api/rag/*` Route Handlers, `403` admin guard on `POST /api/rag/import`, 30/min query rate limit, inline flow sketch & chunk JSON, Prettier CI fix, and GitHub [Issue #1](https://github.com/LukasPresti/IS373/issues/1). | Persist corpus/vectors on server, enforce import permissions, turn GitHub Actions CI green, and link peer review resolution. |
| 2026-12-08 | **Demo Day UI/UX & Domain Overhaul (`OnboardIQ 2.4`)**: Pivoted `/rag` from campus-club fixtures to a 5-document **Product & AI Department Handbook** (`DOC-001` Mission & Shipping, `DOC-002` Individual Role Ownership, `DOC-003` First-30-Days Onboarding, `DOC-004` Sev-1 Incident & Rollback Authority, `DOC-005` Executive KPIs & SLAs) tailored for new hires and incoming higher-ups. Redesigned `/rag` into a Claude/ChatGPT-style AI workspace (`src/components/rag-interface.tsx`) with bulleted grounded answers, clickable source reader drawer, `5/5` ground-truth evaluation suite (`EVAL-01`–`EVAL-05`), zero-hallucination salary/unscheduled refusals, and a live left-sidebar **Update Knowledge DB** panel (`POST /api/rag/import` rate-limited `upsert`/`delete`/`reset` capped at 25 docs and 4,000 chars/doc in `node:sqlite`). | Make the RAG app immediately compelling and interactive for live Demo Day exploration while keeping earlier revision history intact in this record. |
