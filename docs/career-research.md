# 1. Individual portfolio + career research

> Course: IS373 — Content Management Systems & Web Presence (Fall 2026)  
> Student: Lukas Presti  
> Target Role Direction: AI Forward Deployed Engineer (FDE) / Applied AI Engineer  
> Portfolio URL: Hosted deployment on `blandbred.org` / Local Next.js starter  
> Date of Research Baseline: November 3, 2026 (postings re-checked and two replaced December 7, 2026)  

---

## 1. Research and Baseline

### Original Employer Postings

*Re-researched 2026-12-07: two of the November links had stopped working, so all three postings below were re-checked or replaced on that date. Details are paraphrased from each live posting (AI assisted with formatting; original postings verified on 2026-12-07). The superseded November entries are listed at the end of this section.*

#### Posting 1: Forward Deployed Engineering (Internship Target)
- **Employer**: Palantir Technologies
- **Exact Title**: Forward Deployed Software Engineer, Internship - Commercial
- **Original URL**: https://jobs.lever.co/palantir/4d29249a-d7e8-4c39-880d-3b35d7b2f6f6
- **Date Checked**: December 7, 2026 (live posting; no posting date shown)
- **Eligibility & Level**: Internship. Must be graduating in December 2027 or Spring 2028. **I graduate Fall 2027 (December 2027), so I'm in this window.**
- **Location & Arrangement**: New York, NY; on-site; 25–50% travel depending on team.
- **Required Qualifications**:
  - Proficiency in one or more programming languages (e.g. Python, Java, C++, TypeScript/JavaScript).
  - Graduation in December 2027 or Spring 2028.
- **Preferred Qualifications**:
  - Engineering degree, preferably in Computer Science, ECE, Mathematics, Software Engineering, Physics, or Data Science.
- **Three Responsibilities (in my own words)**:
  1. *Embed with a customer*: Own a problem end-to-end, from the first customer conversation to shipping software that changes how they operate.
  2. *Build for their reality*: Build custom applications, LLM workflows, and production tools on large, messy data.
  3. *Own relationships*: Work with everyone from day-to-day users to executives, and help make architecture and design decisions with other engineers.
- **Supporting Excerpt**: "As an Intern, you will be entrusted with responsibility on day 1." (Section: The Forward Deployed Engineer, Internship)
- **Existing Evidence**: The RAG Policy Assistant (`/rag`), built end-to-end from a defined reader and task to a hosted app with a 5-question evaluation; containerized Next.js portfolio with CI.
- **Skill Gap**: Working with real, messy customer data (my corpus is 5 clean synthetic documents) and with real LLM workflows (my app quotes passages and doesn't call a model).
- **Dated Next Action**: Address the remaining partial-term false positive (`"Where is the campus gym?"`, which currently matches `DOC-005` on `"campus"` alone) by **December 10, 2026**.

---

#### Posting 2: Forward Deployed Engineering (Experienced Reference Role)
- **Employer**: OpenAI
- **Exact Title**: Forward Deployed Engineer (FDE), Financial Services- NYC
- **Original URL**: https://openai.com/careers/forward-deployed-engineer-(fde)-financial-services-nyc-new-york-city/
- **Date Checked**: December 7, 2026 (live posting; no posting date shown)
- **Eligibility & Level**: Experienced role, 5+ years of software, ML, or technical deployment experience. *Long-term reference; I'm not eligible as an undergraduate.*
- **Location & Arrangement**: New York; hybrid, 3 days a week in office; up to 50% travel.
- **Required Qualifications** (the posting lists these under "You might thrive in this role if you"; it has no separate required list):
  - 5+ years of engineering or deployment experience with customer-facing ownership in financial services or other regulated industries.
  - Has owned complex AI or data systems end-to-end, from scoping to production adoption.
  - Writes production-grade backend and frontend code in Python, JavaScript, or similar.
  - Has deployed systems powered by LLMs and understands evaluation and guardrails.
- **Preferred Qualifications**: Not listed separately. Related items in the same list include familiarity with financial workflows (research, trading, risk, compliance) and clear communication with risk, compliance, and executive stakeholders.
- **Three Responsibilities (in my own words)**:
  1. *Scope the problem*: Lead discovery from pre-sales through production, turning vague business problems into requirements with measurable outcomes.
  2. *Ship and control*: Design and ship production AI systems, with launch criteria, access controls, and audit trails suited to regulated environments.
  3. *Evaluate and iterate*: Run evaluation loops measuring accuracy, latency, coverage, and false positives, and use the results to drive changes.
- **Supporting Excerpt**: "where correctness, latency, explainability, and control matter." (Section: About the role)
- **Existing Evidence**: My RAG app's evaluation suite measures retrieval accuracy and refuses unsupported questions; the record documents a false-positive risk I found (EVAL-05).
- **Skill Gap**: Access controls and audit trails for sensitive data; evaluation at larger scale than 5 questions.
- **Dated Next Action**: Document which RAG import actions should be server-protected, and how, in the RAG record by **December 10, 2026**.

---

#### Posting 3: AI Product Engineering (Second Role Family, Reference Role)
- **Employer**: Anthropic
- **Exact Title**: Senior Software Engineer, Full-stack (Product Engineering org)
- **Original URL**: https://job-boards.greenhouse.io/anthropic/jobs/5174743008
- **Date Checked**: December 7, 2026 (live posting; first published 2026-04-08 per the job board's data; rolling applications, no deadline)
- **Eligibility & Level**: Senior, minimum 6 years of full-stack experience. *Long-term reference; I'm not eligible as an undergraduate.*
- **Location & Arrangement**: San Francisco, New York City, or Seattle; in an office at least 25% of the time.
- **Required Qualifications** ("You might be a good fit if you"):
  - 6+ years of practical full-stack engineering experience.
  - Has led design and delivery of complex consumer or B2B user-facing products.
  - Proficient in modern frontend and backend development (e.g. React, TypeScript).
  - Product-focused approach: robust, scalable, easy-to-use solutions.
- **Preferred Qualifications**: Not listed separately. The same list includes startup or 0-to-1 experience and establishing engineering standards and component architectures.
- **Three Responsibilities (in my own words)**:
  1. *Own the user experience end-to-end*: Build product features across the stack with real ownership, working with product, design, and research.
  2. *Own technical quality*: Be responsible for performance, accessibility, reliability, and developer experience.
  3. *Turn new model capabilities into products*: Including retrieval and "context" features that let an assistant use an organization's documents.
- **Supporting Excerpt**: "own technical quality across the stack (performance, accessibility, reliability, and developer experience)" (Section: About the role)
- **Existing Evidence**: Next.js/React/TypeScript portfolio with semantic theme tokens; keyboard and 375 px phone checks passed on the hosted site (2026-12-07).
- **Skill Gap**: Shipping to real users at scale; measuring performance in production.
- **Dated Next Action**: Run a Lighthouse performance and accessibility check on `https://blandbred.org/rag` and record the scores by **December 10, 2026**.

---

#### Superseded November Postings (kept for the record)

| Posting | November link | Status on 2026-12-07 |
| :--- | :--- | :--- |
| Palantir, Commercial FDSE Intern | https://www.palantir.com/careers/students/ | General students page, not the posting; replaced by the direct Lever link above (same role). |
| OpenAI, Forward Deployed Engineer | https://openai.com/careers/forward-deployed-engineer | Opens the general Careers page; replaced by the Financial Services NYC posting. |
| Anthropic, Product Engineer, Computer Use / Applied AI | https://www.anthropic.com/careers/product-engineer | 404 Not Found; replaced by Senior Software Engineer, Full-stack. |

### Comparison of Two Career Directions

| Comparison Dimension | Direction 1: Forward Deployed Engineering (FDE) | Direction 2: AI Product Engineering |
| :--- | :--- | :--- |
| **Regular Daily Work** | Customer discovery interviews, bespoke data pipeline integration, on-site/remote deployment, debugging client-specific operational workflows. | Building core app UI/UX, implementing streaming API clients, iterating on design systems, running A/B tests on feature adoption. |
| **Attractions & Trade-offs** | **Attraction**: Direct human impact, high business relevance, rapid prototyping.<br>**Trade-off**: High context-switching, client travel, variable customer tech stacks. | **Attraction**: Deep ownership of a single product surface, focus on interface polish.<br>**Trade-off**: Less direct customer exposure, bounded to product roadmap priorities. |
| **Demonstrated Evidence Today** | Docker containerization, automated CI/CD deployment pipelines, system health checks, reproducible server configurations. | Next.js App Router architecture, semantic theme token engine, responsive design, WCAG-compliant UI components. |
| **Course Gap IS373 Can Address** | Tracing a complete content-to-delivery pipeline with role-enforced server permissions and multi-service deployment. | Authoring a traceable retrieval pipeline (RAG), evaluating prompt accuracy, and designing citation-backed UI states. |
| **Next Action & Date** | Finalize team collaboration contract and CI/CD server deployment spec by **Nov 17, 2026**. | Build evaluation suite with 5 ground-truth query-answer pairs by **Nov 10, 2026**. |

#### Provisional Career Direction Choice
**Provisional Target**: **AI Forward Deployed Engineer (FDE)** (with strong Applied AI / RAG focus).  
**Rationale**: FDE bridges customer problem discovery, rapid software implementation, and production deployment. This directly reflects the three deliverables of IS373: discovering reader needs for a personal portfolio (Deliverable 1), architecting a grounded retrieval tool to solve a specific information problem (Deliverable 2), and delivering a containerized, multi-user system collaboratively (Deliverable 3).

#### Career Reflection
The full career reflection is submitted privately in Canvas and is not kept in this public record.

#### Published Professional Goal & Evidence
> "Aspiring AI Forward Deployed Engineer building reliable, containerized web applications and retrieval-augmented tools. Focused on grounded data pipelines, automated CI/CD testing, and transparent user interfaces."

---

## 2. Turn Findings into Design Decisions

### Target Reader and Desired Action
- **Target Reader**: An engineering manager or technical recruiter hiring for AI Forward Deployed Engineering (FDSE) or Applied AI internships / junior roles.
- **What They Should Understand**: This candidate understands how to take ambiguous requirements, engineer reliable containerized web systems, implement grounded AI retrieval pipelines with verifiable citations, and work effectively in a team with automated CI/CD.
- **Primary Desired Action**: Inspect the technical case studies, review the GitHub repositories and automated test results, and invite the candidate to an interview via email.

---

### Responsibility-to-Evidence Mapping

| # | Employer Responsibility (FDE / AI Eng) | Concrete Portfolio Evidence (IS373 Deliverables) | How Credibility is Established |
| :--- | :--- | :--- | :--- |
| **1** | **User Problem Discovery & Workflow Scoping**<br>*(Deconstruct messy operational needs into bounded specs)* | **Deliverable 2 Case Study: RAG Policy Assistant**<br>- Explicit reader & task statement.<br>- Defined corpus scope (5 synthetic policy docs).<br>- Documented rejected scope (no speculative external APIs). | Transparent problem statement, explicit system boundaries, and clear identification of what is built vs simulated. |
| **2** | **Retrieval Pipeline Engineering & Evaluation**<br>*(Build grounded search and benchmark response quality)* | **Deliverable 2 Working Demo & Evaluation Benchmark**<br>- Chunking & embedding architecture documentation.<br>- 5-question evaluation suite with expected source IDs.<br>- Traceable citation rendering in UI.<br>- Explicit fallback test for unanswerable queries. | Query-to-source traces; passing automated verification; honest "insufficient evidence" handling rather than hallucinations. |
| **3** | **Production Delivery & Team Collaboration**<br>*(Deploy reliable containerized services with CI)* | **Deliverable 3 Case Study: Collaborative Content Engine (Infrastructure Foundation)**<br>- Multi-stage Docker containerization (`Dockerfile`, `compose.production.yaml`).<br>- Automated GitHub Actions CI workflow (`.github/workflows/ci.yml`).<br>- Reverse proxy HTTPS deployment via Traefik on `blandbred.org` + FastAPI server-enforced roles (`my-app-studio`).<br>- Shared multi-user editorial queue clearly labeled as planned in team record. | Live `/api/health` checks, inspectable CI workflow YAML, repeatable deploy/rollback script, and clear separation of built infrastructure vs. planned group workflow. |

---

### Comparison of Two Lightweight Layout Options

We compared two layout treatments for the homepage and case study presentations using the exact same project evidence:

```
+------------------------------------+    +------------------------------------+
|  LAYOUT A: EVIDENCE-FIRST (CHOSEN) |    |  LAYOUT B: NARRATIVE WORKFLOW      |
+------------------------------------+    +------------------------------------+
| [Headline & Immediate Role]        |    | [Hero Introduction & Personal Bio] |
| [Technical Overview & Live Demo]   |    | [Background & Career Story]        |
| [Architecture & Verification Grid] |    | [Design Journey & Philosophy]      |
| [Passing Tests & Docker Traces]    |    | [Case Studies as Narratives]       |
| [Source Links & Contact Action]    |    | [Reflection & Contact Form]        |
+------------------------------------+    +------------------------------------+
```

- **Layout Option A (Evidence-First Architecture)**:
  - **Structure**: High-contrast headline -> Immediate role definition -> Technical project cards with direct links to live routes and GitHub repos -> Architecture decision matrices -> Verifiable test commands and Docker run instructions.
  - **Reader Experience**: Technical recruiters can verify candidate competence within 30 seconds of skimming.
- **Layout Option B (Narrative / Journey-First Workflow)**:
  - **Structure**: Extended personal narrative -> Philosophy of AI augmentation -> Chronological project stories -> Ideation sketches -> Testing and takeaways.
  - **Reader Experience**: Engaging for design critique, but forces engineering reviewers to scroll extensively to find technical evidence and code links.
- **Selection Decision & Rationale**: **Layout Option A (Evidence-First)** was selected. Technical recruiters and FDE hiring managers evaluate dozens of portfolios daily. Putting architecture decisions, container verification commands, and live inspectable links upfront aligns with the **Sage** brand archetype and Cialdini's **Authority** principle.

---

### Portfolio Content Outline & Architecture

1. **Header & Global Shell**:
   - Wordmark: `PRESTI.` (Lukas Presti).
   - Navigation: Work (`/work`), RAG App (`/rag`), About (`/about`), Field guide (`/learn`), Make it yours (`/studio`).
   - Accessible Theme Switcher: Persistent across navigation, supporting Base, Brutalist, Swiss, and Punk themes.
2. **Homepage (`/`)**:
   - Hero: `ENGINEERING THE FUTURE.` — Positioning statement for AI Forward Deployed Engineering.
   - Primary Call to Action: Direct links to explore featured case studies and view code.
   - Featured Technical Work:
     - *Deliverable 2: RAG Policy Assistant* (planned in November; now labeled "Working RAG Application" and live at `/rag`).
     - *Deliverable 3: Collaborative Content Engine* (planned in November; now labeled "Shared Team System"; team evidence lives in the group record).
     - *Foundational Design Studies*: Campus Compass, Independent Press, Everyday Objects (honestly labeled as teaching briefs).
3. **Case Study Routes (`/work/[slug]`)**:
   - Eyebrow with discipline and honest project status badge (e.g. `PLANNED COURSE PROJECT`, `TEACHING BRIEF`).
   - Cover illustration/schematic.
   - Project metadata: Problem, Process, Architecture/Outcome, Reflection & System Limits.
   - Verifiable links: GitHub Repository, Live Demo / Embedded Route, and Verification Commands.
4. **About Page (`/about`)**:
   - Accurate introduction, technical skills (Docker, Next.js, CI/CD, Python/TypeScript), target role direction, and working professional contact links (GitHub `@LukasPresti` and LinkedIn, keeping personal email out of the public repo).
5. **Footer**:
   - `PRESTI / PORTFOLIO` with quick links and copyright.

### How One Employer Posting Shaped the Portfolio Design

- **Selected Posting**: **Palantir Technologies — Forward Deployed Software Engineer, Internship - Commercial** (supported by OpenAI's NYC FDE posting emphasizing systems *"where correctness, latency, explainability, and control matter"*).
- **Employer Requirement Observed**: Palantir's posting states interns *"own a problem end-to-end, from the first customer conversation to shipping software"* and build *"LLM workflows, and production tools"* alongside day-to-day users and engineers.
- **Concrete Design Choices Driven by This Posting**:
  1. **Immediate Role & Value Proposition Above the Fold (`/`)**: Instead of a generic student bio, the homepage opens with `AI FORWARD DEPLOYED ENGINEERING` and a one-sentence summary of bridging AI workflows with containerized engineering, followed immediately by inspectable project cards (**Evidence-First Layout**).
  2. **Top-Level Navigation to a Live Retrieval Tool (`/rag`)**: Added `RAG App` directly into the global header (`Work`, `RAG App`, `About`, `Field guide`, `Make it yours`) so an FDE reviewer can test retrieval citations, latency (`ms`), and refusal guardrails within one click.
  3. **Explicit In-Progress & Sample Badges on Every Case Study (`/work` & `/work/[slug]`)**:
     - `Grounded RAG Policy Assistant`: labeled **`Deliverable 2 — Working RAG Application`** (live at `/rag`).
     - `Collaborative Content Engine`: labeled **`Deliverable 3 — In Progress (Infrastructure Built; Team Queue Planned)`** so built Docker/CI/Traefik work is distinguished from unfinished team editorial features.
     - `Campus Compass`, `Independent Press`, `Everyday Objects`: labeled **`Teaching Brief — Sample (In Progress / Not Completed Work)`** so starter exercises are never mistaken for completed client work.

---

## 3. Build and Checked-Release Status

### Codebase Checks Performed
All checks executed locally using Node.js and verified clean:

1. **Linting Check (`npm run lint` / ESLint)**:
   - Configured `eslint.config.mjs` to ignore external subprojects (`is373-ci-cd/**`, `hosting/**`).
   - Result: `0 errors, 0 warnings` across all Next.js application source files.
2. **Typecheck (`npm run typecheck` / TypeScript)**:
   - Generated route types via `next typegen` and executed `tsc --noEmit`.
   - Result: `0 type errors`.
3. **Production Build (`npm run build` / Next.js Turbopack)**:
   - Compiled client and server bundles.
   - Successfully compiled all static and dynamic routes (including `/`, `/about`, `/work`, `/work/[slug]`, `/rag`, `/api/health`, `/api/rag/*`, `/studio`, and `/learn/*`):
     - `/` (Static)
     - `/_not-found` (Static)
     - `/about` (Static)
     - `/api/health` (Dynamic server route)
     - `/learn`, `/learn/archetypes`, `/learn/design-styles`, `/learn/persuasion` (Static)
     - `/studio` (Static)
     - `/work` (Static)
     - `/work/[slug]` (SSG dynamic pages for all registered project slugs)
4. **Accessibility & Responsive Checks**:
   - Semantic theme tokens (`bg-background`, `text-foreground`, `border-border`) preserved.
   - Neutral Base theme fully functional alongside Brutalist, Swiss, and Punk styles.
   - Skip to content navigation link accessible via keyboard `Tab`.

### Hosted Checks

*Checked-Release verification across Local, GitHub Actions CI, and Hosted (`https://blandbred.org`), 2026-12-07:*

| Check Area | Environment Label | What Was Checked | Observed Result |
| :--- | :--- | :--- | :--- |
| **Individual case study & links** | **Observed hosted** (`2026-12-07`) | Opened `https://blandbred.org/work/rag-policy-assistant` and tested `Launch Interactive RAG Assistant` (`/rag`), `Hosted deployment` (`/rag`), and `GitHub repository` (`https://github.com/LukasPresti/IS373`). | All routes returned HTTP `200 OK`; case study displays problem, SQLite retrieval process, 5-query outcome, and live demo/code links. |
| **Group case study & links** | **Observed hosted** (`2026-12-07`) | Opened `https://blandbred.org/work/collaborative-content-engine` and tested `Hosted deployment` (`https://blandbred.org/api/health`) and `GitHub repository` (`https://github.com/LukasPresti/IS373`). | Returned HTTP `200 OK`; badge clearly states `DELIVERABLE 3 — IN PROGRESS (INFRASTRUCTURE BUILT; TEAM QUEUE PLANNED)` separating my live Docker/CI/Traefik work from the planned group editorial queue. |
| **Contact & profile links** | **Observed hosted** (`2026-12-07`) | Opened `https://blandbred.org/about` and tested GitHub (`https://github.com/LukasPresti`) and LinkedIn (`https://linkedin.com/in/lukaspresti`) contact links. | Returned HTTP `200 OK`; personal email kept off the public page by design while GitHub and LinkedIn serve as working professional contact routes. |
| **Keyboard navigation** | **Observed in CI** & **Observed hosted** (`2026-12-07`) | CI ran `tests/portfolio.spec.ts` (`Tab` → `Skip to content` → `Enter` focuses `<main>`, plus WCAG 2.1 AA Axe checks across all 4 themes); hosted check pressed `Tab` 20x across `/` and `/rag` and submitted a query with `Enter`. | Visible focus ring on every interactive control in reading order (`Skip to content` → header nav → theme selector → case study links / RAG tabs → query input → submit). Zero Axe violations. |
| **Phone / mobile readability** | **Observed in CI** & **Observed hosted** (`2026-12-07`) | CI Playwright tested widths `320 px`, `390 px`, `768 px`, and `1440 px` across all 4 themes (`scrollWidth <= innerWidth`); hosted check verified `/`, `/work/rag-policy-assistant`, `/work/collaborative-content-engine`, `/about`, and `/rag` at `375 × 812`. | Zero horizontal overflow (`scrollWidth === 375 px`); cards, navigation, citations, and benchmark tables stack cleanly in a single readable column. *(Physical phone spot-check: Planned before Dec 10.)* |
| **Employer posting links** | **Observed** (`2026-12-07`) | Re-verified all three employer URLs (Palantir Lever, OpenAI NYC FDE, Anthropic Greenhouse). | All three active URLs returned HTTP `200 OK` (superseded broken November URLs preserved in archive table). |

### Public Access & Security Boundary
- All public pages are accessible without requiring recruiter account creation or authentication.
- Server health endpoint `/api/health` returns HTTP 200 without exposing environment secrets.
- Administration actions and data imports remain strictly server-isolated.

---

## 4. Real Peer Review Protocol

*Status: **Completed on 2026-12-07** using the [peer review kit](peer-review-kit.md), where classmate **Tizz** ran their Claude AI model against `https://blandbred.org` as a first-time visitor (tracked, fixed, and retested in [Issue #1](https://github.com/LukasPresti/IS373/issues/1)).*

### Walkthrough Tasks Assigned to Peer
Give the peer reviewer the following three tasks without coaching or prompting:
1. **Task 1 (Role Identification)**: Skim the homepage for 15 seconds. What specific career role is this candidate targeting?
2. **Task 2 (Evidence Discovery)**: Find one concrete piece of evidence demonstrating that the candidate can build reliable software.
3. **Task 3 (Project Inspection)**: Navigate to a featured project and locate its source code or live deployment route.

### Peer Review Log (2026-12-07)

| Observation Field | Record |
| :--- | :--- |
| **Reviewer & Date** | **Tizz** (classmate, via Tizz's Claude AI model using `docs/peer-review-kit.md`), December 7, 2026, on `https://blandbred.org`. |
| **Task 1 Observation** | Role identified immediately from the homepage's first line, "AI Forward Deployed Engineering". The browser tab title, though, still read the starter text "Lukas — Build something yours." |
| **Task 2 Observation** | Opened the Grounded RAG Policy Assistant case study and its live demo; the evaluation tab shows "5 of 5 Tests Passed". |
| **Task 3 Observation** | Demo link (`/rag`) works. The "GitHub repository" link goes to `github.com/LukasPresti/IS373`, which was an **empty repository** at review time, so the source couldn't be inspected. |
| **Identified Friction Points** | (1) Empty GitHub repository behind the source-code link. (2) Tab title didn't say who I am or what role I'm targeting. (3) In the RAG app, 3 of 4 everyday questions were wrongly refused (details in the [RAG record](rag-technical-research.md#peer-review-2026-12-07) and [Issue #1](https://github.com/LukasPresti/IS373/issues/1)). |
| **Actionable Change Made** | Tab title changed to "Lukas Presti — AI Forward Deployed Engineering Portfolio" (`src/app/layout.tsx`); page titles now end in "— Lukas Presti". RAG retrieval and server SQLite persistence fixed (see RAG record). Pushed this project to `github.com/LukasPresti/IS373` so the source link works. |
| **Retest Result** | Observed hosted 2026-12-07 after redeploying commits `6195a1f` and `5dc286b`: tab title reads "… — Lukas Presti"; the RAG app answers the everyday questions from SQLite; the project is live on `github.com/LukasPresti/IS373`, so the case study's "GitHub repository" link opens the code. |

---

## 5. AI Collaboration and Handoff

- **Prompt & Context Provided**: Provided the full IS373 Deliverable 1 prompt, course milestones, and verified employer postings from Palantir, OpenAI, and Anthropic.
- **Suggestions Accepted**:
  - Adopted the **Sage** brand archetype to emphasize objective, evidence-driven AI engineering.
  - Selected the **Evidence-First Layout** to optimize for technical recruiter scanability.
  - Excluded untracked subproject directories from the top-level ESLint config to keep CI verification deterministic.
- **Suggestions Questioned & Corrected**:
  - Rejected any automated creation of mock testimonials or claims of finished professional experience. All student deliverable case studies are strictly labeled as "Planned Course Project" or "In Development" to maintain total honesty.
- **Verification Performed**:
  - `npm.cmd run check` -> Clean pass (0 errors).
  - `npm.cmd run format:check` -> Clean pass (Prettier verified).
  - `npm.cmd run build` -> Clean pass (all static and dynamic routes built).
- **Next Bounded Task**: Run Lighthouse performance/accessibility verification on `https://blandbred.org/rag` and prepare final Demo Day walkthrough before **December 10, 2026**.

### December 8, 2026 — Demo Day Portfolio UI/UX Overhaul
- **Observation & Reason**: Watching in-class presentations highlighted that hiring managers scan a portfolio in ~15 seconds ("elevator pitch on a train"). Dense academic text buried the live software and collaborative group work.
- **Changes Shipped**:
  1. **3-Screen Full-Page Scrollytelling Homepage (`src/components/scrolly-home.tsx`)**: Deep Navy & Sky Blue dark engineering theme with an interactive cursor-reactive sky-blue dot backdrop (`src/components/interactive-dot-grid.tsx`). Scroll 1 shows the elevator pitch (`Try OnboardIQ AI →`, `GitHub ↗`, `LinkedIn ↗`, `Resume PDF`) + *"What I bring to an engineering team"*; Scroll 2 spotlights the Group Project (**`BriefFlow — Editorial Review & Publishing Engine`**) and Lukas's Platform & CI/CD ownership; Scroll 3 showcases three shipped systems (**`CloudStack Auth`**, **`EdgeCalc Service`** at `calc.blandbred.org`, and **`Zero-Downtime CI Gate`**).
  2. **Minimal Floating Pill Navbar (`src/components/header.tsx`)**: Streamlined to `Portfolio`, `● OnboardIQ AI`, and an emphasized `Group Project` pill.
  3. **Preserved Deliverables & Accessibility**: Kept `/work/individual-final`, `/work/portfolio-career-research`, `/work/rag-policy-assistant`, and `/work/collaborative-content-engine` aligned and passing WCAG 2.1 AA Playwright + Axe checks across `320 px`–`1440 px`.
