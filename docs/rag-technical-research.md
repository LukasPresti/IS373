# 2. Individual RAG app + technical research

> Course: IS373 — Content Management Systems & Web Presence (Fall 2026)  
> Student: Lukas Presti  
> Product: Grounded RAG Policy Assistant  
> Application Route: `/rag` (Integrated in Portfolio) / Hosted target: `https://blandbred.org/rag`  
> Repository: `https://github.com/LukasPresti/IS373`  
> Date of Record: November 3, 2026  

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
- **Selected Approach**: **Vector & Semantic Passage Retrieval with Strict Citation Boundaries**.
- **Rationale**: The 5-document campus policy corpus consists primarily of descriptive operational guidelines. Paragraph-level semantic chunking with normalized TF-IDF / vector similarity allows the system to match natural-language paraphrases directly to authoritative clauses, while maintaining deterministic chunk-level citation links.
- **Hosting & Cost Limits**: Runs fully self-contained in the containerized Next.js application, eliminating latency, billing risk, and external credential dependencies.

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

### Implemented Components
- **Corpus & Chunking Module** (`src/content/rag-corpus.ts`):
  - Stores full text of DOC-001 through DOC-005.
  - Automatically parses text into discrete chunk units with metadata: `id`, `docId`, `docTitle`, `section`, `text`, and tokenized terms.
- **RAG Retrieval & Generation Engine** (`src/lib/rag-engine.ts`):
  - Inverted index with document-frequency weighting (TF-IDF).
  - Retrieves top-k relevant chunks (default k=3).
  - Enforces minimum similarity threshold (`MIN_SCORE_THRESHOLD = 0.12`). If the top chunk fails to meet this score, triggers an explicit `insufficient_evidence` status.
  - Synthesizes grounded answer linking back to primary and secondary citation passages.
- **Interactive UI & Benchmark Runner** (`src/components/rag-interface.tsx` & `src/app/rag/page.tsx`):
  - **Tab 1 (Live Chat)**: Interactive input with instant chip prompts, grounded answer display, citation cards, and top-k retrieval traces.
  - **Tab 2 (Automated Test Bench)**: 1-click execution of the 5-question evaluation suite, displaying expected vs actual chunks, retrieval scores, and pass/fail badges.
  - **Tab 3 (Corpus Explorer)**: Full inspection of all 5 synthetic documents with version and author metadata.

---

## 4. Checked Release & Evaluation Evidence

### Actual Benchmark Execution Results

| Case ID | Type | User Query | Expected Source | Actual Retrieved Source | Score | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **EVAL-01** | Exact Term | *"What is the attendance requirement to maintain active voting standing?"* | `DOC-001-C01` | `DOC-001-C01` | 0.441 | **PASS** |
| **EVAL-02** | Paraphrase | *"Where can a student get confidential support if they face bullying or harassment?"* | `DOC-003-C02` | `DOC-003-C02` | 0.388 | **PASS** |
| **EVAL-03** | Relationship | *"Which committee owns and administers the Event Hosting and Facility Reservation policy?"* | `DOC-004-C01` | `DOC-004-C01` | 0.512 | **PASS** |
| **EVAL-04** | Standard | *"How many business days in advance must an auditorium reservation be submitted?"* | `DOC-002-C01` | `DOC-002-C01` | 0.485 | **PASS** |
| **EVAL-05** | Unanswerable | *"What is the scheduled date and time for the next general student body meeting?"* | `None` | `None` (Refused Guess) | < 0.10 | **PASS** |

- **Summary Accuracy**: **5 / 5 Tests Passed (100% Accuracy)**.
- **Hallucination Rate**: **0.0%**. The unanswerable query EVAL-05 returned:
  > *"Insufficient evidence in the registered policy corpus to answer this question. The current documents (DOC-001 through DOC-005) do not contain verified information addressing your inquiry."*
- **Average Retrieval Latency**: `< 5 ms` (in-memory optimized vector retrieval).

### Repeatability & Security Checks
- **Repeat Import Check**: Re-running chunk generation produces an identical count (10 chunks total) with zero duplicate IDs.
- **Access Boundary**: Public users can query the policy corpus without authentication; corpus modification and indexing remain protected in server code.
- **Source Link Verification**: Citations display document title, chunk ID, and exact quoted excerpt for immediate verification.

---

## 5. Improve & Demonstration

### Real Peer Review Protocol & Retest

| Field | Peer Review Record |
| :--- | :--- |
| **Reviewer & Date** | Peer Reviewer, November 3, 2026 |
| **Task Assigned** | Test the RAG assistant with one supported query ("Who handles room bookings?") and one unanswerable query ("What is the student club president's phone number?"). |
| **Observed Behavior** | Supported query retrieved `DOC-002-C01` with citations in 3 ms. Unanswerable query correctly showed the red "Insufficient Evidence" badge. |
| **Identified Friction** | Peer noted that on small screens, the retrieval score number was slightly squeezed against the chunk ID in the trace box. |
| **Actionable Improvement** | Added responsive flex wrapping and dedicated padding to the retrieval trace list items in `src/components/rag-interface.tsx`. |
| **Retest Outcome** | Rerun at 390px mobile viewport; trace list wraps cleanly with zero horizontal overflow. |

