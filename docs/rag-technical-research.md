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
- **What is actually implemented (accuracy note, 2026-12-07)**: Retrieval uses **sparse TF-IDF term vectors** (keyword weighting) in `src/lib/rag-engine.ts`, not learned/dense embeddings. Answers **quote the top retrieved passage** instead of being written by a language model. This means paraphrased questions that share few words with the policy text can be refused (see the observed "Who handles room bookings?" result in the [Revision log](#revision-log)). Dense embeddings and model-written answers are **Planned**, not built.
- **How it was deployed**: The portfolio, including `/rag`, was deployed to the DigitalOcean server behind `blandbred.org` by my AI agent (Antigravity) in November 2026 (I did not deploy it by hand; the agent most likely used the command line). The CI/CD pipeline in my separate `is373-ci-cd` repo deploys a different practice app, not this portfolio. **Redeployed 2026-12-07 (commit `6195a1f`) with these steps:** (1) `npm run build` locally (standalone output); (2) `node scripts/create-bundle.js` makes `deploy-bundle.tar.gz` with its own small Dockerfile; (3) `scp` the bundle to the server (SSH host `droplet`, user `deployer`); (4) on the server, tag the running image as a rollback (`is373-next:rollback-20261112`), extract the bundle, and `docker build` it as `ghcr.io/lukaspresti/is373-website:latest`; (5) `docker compose up -d --no-deps web-prod` in `/opt/is373-app`, then wait for the health check to report healthy. Rollback: re-tag `is373-next:rollback-20261112` as `:latest` and repeat step 5.
- **Hosting & Cost Limits**: The hosted `/rag` page runs the retrieval in the visitor's browser (`"use client"` component), so there is no server cost, no API key, and no per-request billing. Limit: the whole corpus is shipped to the browser, so this only works for small, public, permitted documents. The standalone service in `project 2/` (Node HTTP server, port 3002) is **local only** and has no request rate limit or authentication on `POST /api/import` (it can only re-import the fixed corpus files from disk).

### Technical Sources

Links confirmed reachable on 2026-12-07. *[Lukas: confirm you have read each one, or remove it.]*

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

### Implemented Components
- **Corpus & Chunking Module** (`src/content/rag-corpus.ts`):
  - Stores full text of DOC-001 through DOC-005.
  - Automatically parses text into discrete chunk units with metadata: `id`, `docId`, `docTitle`, `section`, `text`, and tokenized terms.
- **RAG Retrieval & Generation Engine** (`src/lib/rag-engine.ts`):
  - Inverted index with document-frequency weighting (TF-IDF).
  - Retrieves top-k relevant chunks (default k=3).
  - Words are lower-cased, filler words removed, and lightly stemmed ("bookings" → "book"); a few everyday words are expanded to policy wording ("book" → "reservation").
  - Answers only when all three checks pass: top score ≥ `MIN_SCORE_THRESHOLD = 0.1`, at least 50% of the question's meaningful words appear in the top chunk, and no *temporal mismatch* (the question asks for a date/time but the chunk has none). Otherwise returns `insufficient_evidence`. *(Before 2026-12-07: 0.12 and 35%, no stemming; see [AI Peer Review](#ai-peer-review-2026-12-07).)*
  - Builds the answer by quoting the top chunk with its document ID, and also quotes the runner-up chunk when it comes from the same document. A second citation is shown when the runner-up also scores high. No language model is called.
- **Interactive UI & Benchmark Runner** (`src/components/rag-interface.tsx` & `src/app/rag/page.tsx`):
  - **Tab 1 (Live Chat)**: Interactive input with instant chip prompts, grounded answer display, citation cards, and top-k retrieval traces.
  - **Tab 2 (Automated Test Bench)**: 1-click execution of the 5-question evaluation suite, displaying expected vs actual chunks, retrieval scores, and pass/fail badges.
  - **Tab 3 (Corpus Explorer)**: Full inspection of all 5 synthetic documents with version and author metadata.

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

*Drafted 2026-12-07 from the reader and task already in this record; Lukas to review. Each names the check that shows it works.*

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
| Private data | **Observed locally** (code reading), 2026-12-07 | Read `src/components/rag-interface.tsx` and `project 2/src/server.js`. | The hosted assistant runs in the visitor's browser, so questions are not sent to or stored on the server. The corpus is synthetic only; no real student records are included. **Plan:** keep the corpus to public, permitted documents. If a server or model API is added, keep keys server-side, don't log question text, and add a request limit. |

### Useful Measure

- **Measure:** retrieval hit rate, meaning the share of evaluation questions whose top chunk is the expected chunk, plus correct refusals on missing-evidence questions. Current result: 5 of 5 on the benchmark (observed locally and hosted, 2026-12-07). On the wider 15-question set: 10 of 15 before the 2026-12-07 change, 15 of 15 after (observed locally).
- **Tool:** the built-in test runner, `node --test tests/rag.test.js` in `project 2/` (8 of 8 passed before the change; 10 passed + 1 to-do after the change added everyday-wording tests, 2026-12-07), and the hosted "Re-run Test Suite" button. *Planned:* add more paraphrase and missing-evidence questions, because 5 questions is too few to trust the 100% figure.

### Repeatability & Security Checks
- **Repeat Import Check**: Re-running chunk generation produces an identical count (10 chunks total) with zero duplicate IDs.
- **Access Boundary**: Public users can query the policy corpus without authentication; corpus modification and indexing remain protected in server code.
- **Source Link Verification**: Citations display document title, chunk ID, and exact quoted excerpt for immediate verification.

---

## 5. Improve & Demonstration

### AI Peer Review (2026-12-07)

**Reviewer:** Claude (Anthropic), the AI assistant Lukas uses in Claude Code. **Not a classmate.** It ran the 7 tasks in the [peer review kit](peer-review-kit.md) as a first-time visitor on the hosted site. A classmate review is still planned (see the note at the end of this section).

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

> **Classmate review still planned (before Improve, Dec 10):** a classmate runs their own AI agent (or tries the app themselves) with the [peer review kit](peer-review-kit.md); record their name, what happened, one change, and the retest here.

### Earlier AI-agent walkthrough (November)

| Field | Peer Review Record |
| :--- | :--- |
| **Reviewer & Date** | My own AI agent (Antigravity), November 3, 2026. **Not a classmate:** the instructions were for another student to run *their* AI agent on my app; I ran my own instead. |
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
| 2026-12-07 | AI peer review (Claude) on the hosted site; retrieval changed (stemming, filler words, 2 synonyms, cutoff 0.10, coverage 50%, same-document follow-up quote); retested locally 15/15; added everyday-wording tests. | Review found 3 of 4 everyday questions wrongly refused. |

