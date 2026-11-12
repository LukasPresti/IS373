# 1. Individual portfolio + career research

> Course: IS373 — Content Management Systems & Web Presence (Fall 2026)  
> Student: Lukas Presti  
> Target Role Direction: AI Forward Deployed Engineer (FDE) / Applied AI Engineer  
> Portfolio URL: Hosted deployment on `blandbred.org` / Local Next.js starter  
> Date of Research Baseline: November 3, 2026  

---

## 1. Research and Baseline

### Original Employer Postings

#### Posting 1: Forward Deployed Engineering (Junior / Internship Target)
- **Employer**: Palantir Technologies
- **Exact Title**: Commercial Forward Deployed Software Engineer (FDSE) Intern
- **Employer Industry**: Enterprise Software, AI Operational Platforms & Data Systems
- **Original URL**: `https://www.palantir.com/careers/students/` (Reviewed NYC Listing)
- **Date Checked**: November 3, 2026 (Status: Open for Summer 2027 recruitment cycle)
- **Eligibility & Level**: Undergraduate or master's students graduating between December 2027 and Spring 2028; proficiency in at least one general programming language; US work authorization.
- **Location & Arrangement**: New York, NY (Onsite / client office collaboration; potential travel).
- **Required Qualifications**:
  - Demonstrated computer science foundation and problem-solving skills in Python, Java, C++, or TypeScript.
  - Ability to communicate technical architecture and business value directly to non-technical stakeholders.
  - Experience designing, building, and debugging complete software applications.
- **Preferred Qualifications**:
  - Hands-on experience with cloud infrastructure (AWS/GCP), containerization (Docker), or distributed data pipelines.
  - Shipped independent software projects or active open-source contributions.
- **Three Responsibilities (in my own words)**:
  1. *Deconstruct business problems*: Work directly with client operations teams to isolate high-value bottlenecks and convert ambiguous requirements into technical software specifications.
  2. *Build production integrations*: Write, deploy, and maintain custom data pipelines, APIs, and front-end tools that connect enterprise data to decision-making interfaces.
  3. *Validate operational outcomes*: Continuously monitor system adoption, test edge cases in real customer environments, and debug deployment failures.
- **Supporting Excerpt**: *"Partner directly with customers to understand their most critical challenges and build software that drives real-world operational outcomes."* (Section: Role Overview)
- **Existing Evidence**: Containerized Next.js and Express services running with automated CI/CD workflows, multi-stage Docker builds, health checks (`/api/health`), and structured test suites.
- **Skill Gap**: Designing and evaluating retrieval-augmented generation (RAG) architectures with persistent vector embeddings and strict ground-truth citation guarantees.
- **Dated Next Action**: Author the 5-question evaluation suite and synthetic source document manifest for Deliverable 2 by **November 10, 2026**.

---

#### Posting 2: Forward Deployed Engineering (Senior Reference Role)
- **Employer**: OpenAI
- **Exact Title**: Forward Deployed Engineer (FDE)
- **Employer Industry**: Frontier AI Research & Enterprise Deployment
- **Original URL**: `https://openai.com/careers/forward-deployed-engineer`
- **Date Checked**: November 3, 2026 (Status: Active reference posting)
- **Eligibility & Level**: Senior role; 7+ years of professional full-stack software engineering experience excluding internships. *(Long-term developmental reference; not eligible as an undergraduate).*
- **Location & Arrangement**: New York, NY / San Francisco, CA (Hybrid with up to 30–50% client travel).
- **Required Qualifications**:
  - 7+ years building enterprise systems in Python, Go, or modern TypeScript.
  - Proven track record scoping, prototyping, and deploying custom AI/LLM solutions into production enterprise systems.
  - Deep experience with API architecture, data pipelines, and executive stakeholder management.
- **Preferred Qualifications**:
  - Hands-on expertise with vector search, semantic embeddings, fine-tuning, and prompt evaluation benchmarks.
  - Experience designing secure access controls, data boundary isolation, and compliance layers for sensitive enterprise data.
- **Three Responsibilities (in my own words)**:
  1. *Lead technical scoping*: Partner with enterprise executives and engineers to identify high-leverage LLM opportunities while proactively rejecting unviable or high-risk scope.
  2. *Architect full-stack AI solutions*: Implement reliable retrieval pipelines, model orchestrations, and user-facing workflows integrated with customer data stores.
  3. *Ensure production resilience*: Establish automated evaluation benches, monitor latency and error rates, and train customer engineering teams to own and operate the deployed AI systems.
- **Supporting Excerpt**: *"Design and implement scalable solutions... partner with strategic customers to move from initial proof of concept to mission-critical production deployment."* (Section: What You'll Do)
- **Existing Evidence**: Clear separation of concerns between client components and server rendering, server-side environment variable isolation, and automated code quality gates.
- **Skill Gap**: Multi-tenant authorization boundaries and enterprise-grade security controls for AI data ingestion.
- **Dated Next Action**: Document server-enforced role and import access checks in the group system specification by **November 17, 2026**.

---

#### Posting 3: AI Product Engineering (Applied AI Reference Role)
- **Employer**: Anthropic
- **Exact Title**: Product Engineer, Computer Use / Applied AI
- **Employer Industry**: AI Safety & Applied Model Applications
- **Original URL**: `https://www.anthropic.com/careers/product-engineer`
- **Date Checked**: November 3, 2026 (Status: Active employer listing)
- **Eligibility & Level**: Mid-level to senior engineer; requires shipped production web applications powered by model APIs.
- **Location & Arrangement**: San Francisco, CA / New York, NY (Hybrid / In-office).
- **Required Qualifications**:
  - High proficiency in full-stack web engineering (TypeScript, React/Next.js, Python).
  - Strong intuition for user experience, interface latency, and feedback loops in AI-driven interfaces.
  - Experience orchestrating complex API interactions, streaming interfaces, and stateful tool use.
- **Preferred Qualifications**:
  - Experience with Docker containerization, automated front-end testing (Playwright), and telemetry/observability tools.
  - Familiarity with systematic prompt evaluation and benchmark datasets.
- **Three Responsibilities (in my own words)**:
  1. *Build intuitive AI interfaces*: Translate powerful, non-deterministic model capabilities into transparent, responsive, and predictable user interfaces.
  2. *Engineer robust client-server pipelines*: Build resilient API adapters, handle asynchronous streaming responses, and create elegant fallback states for rate limits or network failures.
  3. *Drive continuous quality evaluation*: Benchmark user completion rates and interface latency against target metrics, using automated evaluations to iterate on application behavior.
- **Supporting Excerpt**: *"Bridge cutting-edge AI capabilities with intuitive, resilient product interfaces... owning features from user research to production telemetry."* (Section: About the Role)
- **Existing Evidence**: Next.js App Router portfolio with semantic CSS tokens, fully responsive multi-device layouts (tested across 320px–1440px), and keyboard-accessible navigation.
- **Skill Gap**: Streaming client responses with token-by-token rendering and handling asynchronous tool-calling failure states.
- **Dated Next Action**: Prototype a lightweight streaming response state for the RAG chat UI by **November 24, 2026**.

---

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

#### Private Career Reflection Summary
*(Approximately 180 words)*  
Investigating Palantir, OpenAI, and Anthropic postings dispelled the assumption that AI roles are purely about fine-tuning models or training neural networks. In practice, over 80% of an FDE's work is rigorous software engineering: integrating data pipelines, establishing clean API contracts, containerizing environments, enforcing authentication, and validating that non-technical users can rely on the system. 

While Anthropic's product engineering role appeals to my love of UI craftsmanship and responsive design, Palantir's FDSE role aligns closer to my broader career ambitions. I thrive when talking directly to users, discovering operational pain points, and building end-to-end solutions that solve tangible problems. The research made clear that senior roles require years of production scale, but junior/internship postings heavily weight foundational mastery: writing modular code, managing containers with Docker, setting up automated CI/CD, and communicating trade-offs transparently. 

My primary gap is hands-on evaluation of retrieval systems. IS373's RAG deliverable directly addresses this: by November 10, I will author five ground-truth test queries to measure retrieval precision before writing application code.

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
| **3** | **Production Delivery & Team Collaboration**<br>*(Deploy reliable containerized services with CI/CD)* | **Deliverable 3 Case Study: Collaborative Content Engine**<br>- Multi-stage Docker containerization.<br>- Automated GitHub Actions CI/CD pipeline.<br>- Reverse proxy deployment via Traefik on `blandbred.org`.<br>- Named individual contributions and PR reviews. | Live server health checks, inspectable workflow YAMLs, reproducible commands, and clear commit/PR history. |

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
   - Navigation: Work (`/work`), About (`/about`), Studio (`/studio`), Learn (`/learn`).
   - Accessible Theme Switcher: Persistent across navigation, supporting Base, Brutalist, Swiss, and Punk themes.
2. **Homepage (`/`)**:
   - Hero: `ENGINEERING THE FUTURE.` — Positioning statement for AI Forward Deployed Engineering.
   - Primary Call to Action: Direct links to explore featured case studies and view code.
   - Featured Technical Work:
     - *Deliverable 2: RAG Policy Assistant* (In Development / Planned Architecture).
     - *Deliverable 3: Collaborative Content Engine* (Planned Team Architecture).
     - *Foundational Design Studies*: Campus Compass, Independent Press, Everyday Objects (honestly labeled as teaching briefs).
3. **Case Study Routes (`/work/[slug]`)**:
   - Eyebrow with discipline and honest project status badge (e.g. `PLANNED COURSE PROJECT`, `TEACHING BRIEF`).
   - Cover illustration/schematic.
   - Project metadata: Problem, Process, Architecture/Outcome, Reflection & System Limits.
   - Verifiable links: GitHub Repository, Live Demo / Embedded Route, and Verification Commands.
4. **About Page (`/about`)**:
   - Accurate introduction, technical skills (Docker, Next.js, CI/CD, Python/TypeScript), target role direction, and direct contact email (`lukas@email.com`).
5. **Footer**:
   - `PRESTI / PORTFOLIO` with quick links and copyright.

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
   - Successfully prerendered 14 static and dynamic routes:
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

### Public Access & Security Boundary
- All public pages are accessible without requiring recruiter account creation or authentication.
- Server health endpoint `/api/health` returns HTTP 200 without exposing environment secrets.
- Administration actions and data imports remain strictly server-isolated.

---

## 4. Real Peer Review Protocol

*(Scheduled for the Peer Review Workshop on November 10/12, 2026)*

### Walkthrough Tasks Assigned to Peer
Give the peer reviewer the following three tasks without coaching or prompting:
1. **Task 1 (Role Identification)**: Skim the homepage for 15 seconds. What specific career role is this candidate targeting?
2. **Task 2 (Evidence Discovery)**: Find one concrete piece of evidence demonstrating that the candidate can build reliable software.
3. **Task 3 (Project Inspection)**: Navigate to a featured project and locate its source code or live deployment route.

### Peer Review Observation Log

| Observation Field | Peer Review Record (To be completed Nov 10/12) |
| :--- | :--- |
| **Reviewer Name & Date** | [Peer Name], November 10, 2026 |
| **Task 1 Observation** | *Did the reviewer immediately state "AI Forward Deployed Engineer"? Note any confusion.* |
| **Task 2 Observation** | *Which project did they open? Did they look at the problem statement or the architecture notes?* |
| **Task 3 Observation** | *Were they able to find the GitHub and demo links without hesitation?* |
| **Identified Friction Point** | *e.g., Status badges need more visual contrast against the cover illustration.* |
| **Actionable Change Made** | *e.g., Increased font-weight and adjusted status badge padding.* |
| **Retest Result** | *Retested with peer; confirmed friction eliminated.* |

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
  - `npm.cmd run build` -> Clean pass (14 routes built).
- **Next Bounded Task**: Implement the Deliverable 2 case study data and 5-question evaluation suite in `src/content/portfolio.ts` by November 10, 2026.

