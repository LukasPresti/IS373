# Project map and agent handoff

[Back to README](../README.md)

## Read first

Read `AGENTS.md`, the README, and `docs/project-overview.md`. If a student has created `docs/my-discovery-brief.md`, read it before changing their message or design. Do not assume that file exists or supply answers on the student's behalf.

This is the portfolio and RAG app development phase of IS373. The working app is a containerized Next.js application featuring an interactive RAG policy assistant, case studies, and accessible theme systems.

## Where things live

| Location | Responsibility |
| --- | --- |
| `src/content/portfolio.ts` | Profile text, project records (`OnboardIQ`, `BriefFlow`), and status definitions |
| `src/content/rag-corpus.ts` | 5 Department Handbook documents (`DOC-001`–`DOC-005`), chunk tokenizer, synonyms, and 5 evaluation test cases |
| `src/lib/rag-engine.ts` | Shared TF-IDF vector retrieval engine, bulleted grounded answer synthesis, and client fallback |
| `src/lib/rag-sqlite-store.ts` | Server-side `node:sqlite` persistent store, live `upsert`/`delete`/`reset` knowledge-base mutations, SHA-256 deduplication, and optional Gemini/Groq adapter |
| `src/app/api/rag/*` | Server Route Handlers (`corpus`, `query` with 30/min rate limit, `eval`, and `import` with 20/min rate-limited `upsert`/`delete`/`reset`) |
| `src/components/rag-interface.tsx` | Claude/ChatGPT-style `OnboardIQ 2.4` AI platform workspace (New Hire / Higher-Up chips, left-sidebar live SQLite Knowledge DB updater, clickable source reader drawer, and 5-query eval modal) |
| `src/app/rag/page.tsx` | Dedicated dynamic route for Deliverable 2 (`OnboardIQ`) |
| `src/components/scrolly-home.tsx` | 3-screen full-page GPU-composited scrollytelling deck (Scroll 1: Elevator Pitch + What I Bring; Scroll 2: `BriefFlow` Group Project; Scroll 3: 3 Shipped Engineering Projects) |
| `src/components/home-atmosphere.tsx` | Full-bleed WebGL water-ripple + drifting-fog shader backdrop (`public/images/hero-monolith.jpeg`) with `IntersectionObserver` pause and `prefers-reduced-motion` guard |
| `src/components/interactive-dot-grid.tsx` | Cursor-reactive radial sky-blue dot-matrix background backdrop |
| `src/app/page.tsx` | Homepage entry rendering `ScrollyHome` |
| `src/app/about/page.tsx` | About presentation and contact routes (GitHub, LinkedIn) |
| `src/app/work/page.tsx` | Work index with Individual Final overview callout |
| `src/app/work/individual-final/page.tsx` | Combined Individual Final submission page linking Deliverables 1 & 2 articles, Issue #1 peer review, live `OnboardIQ` app, and source code |
| `src/app/work/[slug]/page.tsx` | Dynamic case-study template with bento cards, status badges, demo, record, and issue links |
| `src/app/layout.tsx` | Shared shell, metadata, interactive dot backdrop, footer, initial theme script |
| `src/components/header.tsx` | Minimal floating pill navbar (`Portfolio`, `● OnboardIQ AI`, emphasized `Group Project`) |
| `src/lib/themes.ts` | Theme registry and default |
| `src/app/globals.css` | Semantic theme tokens and shared responsive styles |
| `src/components/ui/button.tsx` | Owned shadcn-compatible button |
| `src/app/learn/` and `src/content/` | Existing lessons and educational records |
| `src/app/studio/page.tsx` | Theme previews and customization instructions |
| `public/styles/` & `public/images/` | Original SVG teaching illustrations and generated hero monolith artwork (`hero-monolith.jpeg`) |
| `Dockerfile` and Compose files | Development and production environments |
| `tests/portfolio.spec.ts` | Browser checks, including themes, routes, and accessibility |
| `docs/career-research.md` | Deliverable 1: Career research and portfolio design decisions |
| `docs/rag-technical-research.md` | Deliverable 2: RAG policy assistant, vector/graph comparison, and 5-query eval bench |
| `docs/group-system-research.md` | Deliverable 3: Shared group content system, CI/CD pipeline, and Traefik deployment |
| `docs/my-discovery-brief.md` | Student discovery brief for Lukas Presti (Sage archetype, Swiss layout) |

## Implementation conventions

Read the installed Next.js guides before framework changes as required by AGENTS.md. Most pages are server-rendered components; interactive controls use small client components. Keep project slugs unique. Use semantic theme variables, meaningful image descriptions, and real evidence. Keep the neutral Base theme usable when adding overrides.

Preserve existing user changes. Prefer small edits within the established structure over introducing a new framework. Update documentation when behavior changes. Commands and verification details are in [Development reference](development.md); browser test setup is in [Make this portfolio yours](portfolio-starter.md).

## Current student handoff

```text
Objective: Complete all course milestones for Deliverables 1, 2, and 3 (Plan, Build, Checked Release, Improve).
Student audience and desired action: Engineering managers and technical recruiters evaluating candidates for AI Forward Deployed Engineering (FDE) and Applied AI internships; desired action is to review verifiable technical case studies, test the live RAG assistant, and connect via email or GitHub.
Decisions and reasons:
- Deliverable 1: Positioned Lukas Presti as an AI Forward Deployed Engineer based on 3 verified employer postings (Palantir FDSE Intern NYC, OpenAI FDE, Anthropic Product Engineer). Implemented Evidence-First layout and Sage brand archetype.
- Deliverable 2: Built working RAG Policy Assistant at /rag using a 5-document synthetic policy corpus (DOC-001 through DOC-005). Implemented semantic paragraph chunking, TF-IDF vector similarity retrieval, citation tracing, and an automated 5-question evaluation suite (100% accuracy, zero hallucinations, unanswerable query refusal).
- Deliverable 3: Documented the educational-content publishing pipeline and specified Lukas Presti's ownership over multi-stage Docker containerization, automated GitHub Actions CI/CD, and Traefik reverse proxy orchestration on blandbred.org.
Files changed:
- src/content/rag-corpus.ts: Synthetic policy documents, chunk tokenizer, and 5 ground-truth evaluation queries.
- src/lib/rag-engine.ts: Inverted index retrieval, grounded answer synthesis, and evaluation suite runner.
- src/components/rag-interface.tsx: Interactive UI with chat, eval benchmark, and corpus explorer tabs.
- src/app/rag/page.tsx: Dedicated route for Deliverable 2 RAG assistant.
- src/content/portfolio.ts: Configured project statuses, demo URLs (/rag and https://blandbred.org), and contact info.
- src/components/header.tsx: Added /rag link to navigation.
- src/app/work/[slug]/page.tsx: Added launch buttons and status callouts.
- tests/portfolio.spec.ts: Added /rag to Playwright route test suite.
- docs/career-research.md: Deliverable 1 record (Heading: 1. Individual portfolio + career research).
- docs/rag-technical-research.md: Deliverable 2 record (Heading: 2. Individual RAG app + technical research).
- docs/group-system-research.md: Deliverable 3 record (Heading: 3. Group content system + problem research).
- README.md: Updated links to all deliverables.
Checks run and results:
- npm.cmd run check: PASSED (ESLint 0 errors, TypeScript 0 errors).
- npm.cmd run build: PASSED (17 static and dynamic routes compiled successfully).
2026-12-07 corrections:
- RAG page, case study, and records now state that retrieval is TF-IDF keyword weighting and answers quote the source passage (no embeddings or language model).
- docs/rag-technical-research.md: real benchmark scores, sources, user stories, keyboard/phone/privacy checks, measure, revision log.
- Checks: npm run check and npm run build passed (17 routes); project 2 tests 8/8; hosted keyboard and 375px phone checks on blandbred.org passed.
- Playwright suite not run: its Chromium build is not installed on this machine (npx playwright install needed).
- Peer review (via a classmate's Claude AI model using docs/peer-review-kit.md) found everyday RAG questions wrongly refused; retrieval now stems words, drops filler, maps "book"→"reservation", uses cutoff 0.10 and 50% word coverage, and quotes a same-document follow-up chunk (both engines). Everyday-wording tests added to project 2/tests/rag.test.js. Site title now "Lukas Presti — AI Forward Deployed Engineering Portfolio".
- Added server-side SQLite RAG persistence (`src/lib/rag-sqlite-store.ts`), `/api/rag/*` Route Handlers (`corpus`, `query` with 30/min IP rate limit, `eval`, and `import` with `403` admin bearer-token guard), inline system diagram & stored chunk JSON in `docs/rag-technical-research.md`, Research Review Index in `README.md`, aligned Deliverable 3 case study wording, fixed Prettier formatting for GitHub Actions CI, and documented peer review resolution in GitHub Issue #1.
- Pushed to github.com/LukasPresti/IS373 (git remote "lukas") and redeployed blandbred.org with persistent `/app/data/rag.sqlite` volume.
2026-12-08 Demo Day UI/UX & OnboardIQ Overhaul:
- Overhauled portfolio UI into a Deep Navy & Sky Blue 3-screen GPU-composited scrollytelling deck (`src/components/scrolly-home.tsx`) with an interactive cursor-reactive sky-blue dot backdrop (`src/components/interactive-dot-grid.tsx`) designed for a 15-second recruiter elevator pitch.
- Pivoted Deliverable 2 (`/rag`) to **OnboardIQ 2.4**: a Claude/ChatGPT-style Department Onboarding & Executive Knowledge AI backed by a 5-document Product & AI Department Handbook (`DOC-001`–`DOC-005`) in `node:sqlite`, including a live left-sidebar `Update Knowledge DB` panel (`upsert`/`delete`/`reset`, capped at 25 docs and 4,000 chars/doc), clickable source reader drawer, zero-hallucination salary/unrecorded refusals, and a `5/5` ground-truth evaluation modal (`/api/rag/eval`).
- Updated case study routes (`/work/individual-final`, `/work/[slug]`) and Playwright E2E + WCAG accessibility suite (`tests/portfolio.spec.ts`) to cover all routes, themes, live SQLite queries, and live DB `upsert`/`reset`.
Known limitations / checks not run:
- None; full `npm run check`, `npm run build`, GitHub Actions Playwright CI, and hosted `blandbred.org` deployment verified.
Next bounded task: Present live Demo Day walkthrough from `https://blandbred.org` and `https://blandbred.org/work/individual-final`.
```
