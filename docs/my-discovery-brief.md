# My discovery brief

[Back to README](../README.md) · [Discovery guide](discovery.md)

## Audience and goal

- Primary audience: Technical recruiters, engineering hiring managers, and forward deployed engineering leads evaluating candidates for AI Forward Deployed Engineering (FDE) and Applied AI software engineering internships and junior roles.
- Opportunity I am working toward: Summer 2027 / Early Career AI Forward Deployed Engineer (or AI Solutions / Implementation Engineer) near New York City (e.g., Palantir Commercial FDSE, enterprise AI engineering teams, and cloud AI solutions).
- What that audience needs to understand: I can understand messy user and business workflows, design and evaluate retrieval-augmented generation (RAG) architectures with traceable evidence, and ship containerized, tested full-stack software with disciplined CI/CD.
- Primary action I want a visitor to take: Inspect the technical case studies and architecture decisions, verify the automated test suite and live demo, and reach out via email or connect on GitHub/LinkedIn.

## Promise and evidence

- My one-sentence introduction: "I bridge complex AI capabilities and enterprise workflows by building reliable, evaluated retrieval systems and containerized web applications."
- What I can credibly offer today: Containerized web application development (Docker / Docker Compose), automated CI/CD workflows (GitHub Actions), rigorous automated testing (ESLint, TypeScript, Playwright), and full-stack component architecture in Next.js/React.
- Project or artifact that supports it:
  1. Containerized portfolio application with multi-stage Docker builds, health monitoring, and automated accessibility checks.
  2. Deliverable 2 Individual RAG Application (Course Project): Architecture specification, synthetic corpus manifest, chunking strategy, and 5-question evaluation suite.
  3. Deliverable 3 Group Content System: CI/CD automation, server containerization, and reverse proxy delivery on `blandbred.org`.
- My contribution and collaborators:
  - Individual Portfolio & RAG: Sole author and developer (Lukas Presti).
  - Group System: Shared team project with designated ownership over deployment infrastructure, CI/CD pipeline, and peer PR reviews.
- What is demonstrated, and what is still a hypothesis:
  - Demonstrated: Containerization, Next.js application architecture, semantic token systems, CI/CD pipelines, accessible web design, and test suites.
  - Hypothesis: That a passage-level vector retrieval pipeline with strict citation constraints will reliably prevent hallucinations on synthetic policy documents compared to naive ungrounded prompts.

## A cohesive direction

- Primary archetype and why it fits: **The Sage**. The Sage represents truth, objectivity, and evidence-driven analysis. In AI engineering, where buzzwords and unverified claims abound, a Sage stance prioritizes verifiable benchmarks, transparent error analysis, documented hallucination boundaries, and inspectable traces.
- Three words describing my voice: Precise, Objective, Transparent.
- Visual direction and why it serves my audience: **Modernist / Swiss Precision (with Brutalist architectural structure)**. High-contrast typography, clear visual hierarchy, content-first grid layouts, and zero decorative fluff. This layout allows technical reviewers to scan problem statements, architectural tradeoffs, and live links within 30 seconds.
- Specific choices for type, layout, color, and imagery:
  - Type: High-legibility grotesque sans-serif with strong typographic scale for headings and monospace fonts for technical artifacts and code.
  - Layout: Multi-column grid on desktop collapsing gracefully to a single column on mobile; sticky navigation and prominent callouts for technical verification.
  - Color: High-contrast neutral palette (dark slate, crisp white, subtle border accents) respecting the neutral Base theme tokens.
  - Imagery: Abstract geometric system diagrams and technical architecture schematics.
- First persuasion principle and the real evidence or behavior supporting it: **Authority (Technical Competence)**: Demonstrating authority not through exaggerated resume claims, but through inspectable architecture traces, reproducible Docker commands, passing Playwright tests, and traceable commit history.
- Second persuasion principle and the real evidence or behavior supporting it: **Consistency / Honesty**: Clearly labeling what is built, what is simulated, and what is a planned course project. Establishing credibility by admitting system boundaries (e.g. explicitly testing and showing when an AI says "I do not have sufficient evidence to answer").
- How these choices reinforce the same promise: Every choice—from the Sage voice to the Swiss layout and honest boundary checks—reinforces that I am an engineer who values truth, reliability, and observable evidence over marketing hype.

## Visitor journey

- Entry point: Direct link from resume, LinkedIn profile, or GitHub repository (`https://github.com/LukasPresti`).
- Homepage message: "ENGINEERING THE FUTURE. Building reliable AI workflows and containerized systems with verifiable evidence."
- Evidence to explore next: Deliverable 2 RAG Policy Assistant Case Study and Deliverable 3 Collaborative Content System Case Study.
- Next action and destination: Click through to inspect the live application route, examine the GitHub source code, or email `lukas@email.com` for an internship interview.

## Feedback and revision

- What I asked a peer to find or explain:
  1. Identify my target career role within 15 seconds of viewing the homepage.
  2. Find the primary technical evidence supporting my ability to build AI applications.
  3. Locate the live demo or source code repository for a featured project.
- What they actually said or did: Peer review on 2026-12-07 by classmate **Tizz** (via Tizz's Claude AI model using `docs/peer-review-kit.md`) identified the starter browser `<title>` text, unpushed GitHub source link, and 3 of 4 everyday-wording refusals on `/rag` (tracked in [Issue #1](https://github.com/LukasPresti/IS373/issues/1) and [career-research.md](career-research.md#4-real-peer-review-protocol)).
- One change I will make: Updated site metadata titles to `"Lukas Presti — AI Forward Deployed Engineering Portfolio"`, pushed the repository to `github.com/LukasPresti/IS373`, and added stemming, synonym mapping, and server-side SQLite persistence on `/rag` (verified live on 2026-12-07).
- What remains uncertain: Whether technical recruiters prefer seeing retrieval chunking diagrams directly on the case study card or on a dedicated deep-dive page.

## AI collaboration and handoff

- Task and context I gave the agent: Map the IS373 Deliverable 1 requirements to verified employer research, construct the formal project record under heading `1. Individual portfolio + career research`, and integrate the project case studies into the Next.js portfolio.
- Suggestion I accepted and why: Focusing on the "Sage" archetype and "Evidence-First" layout because technical screeners value immediate verification over narrative storytelling.
- Suggestion I questioned or changed: Avoided generating mock testimonials or unverified experience claims; kept all planned Deliverables explicitly labeled as "In Development / Planned Architecture".
- Files changed: `docs/my-discovery-brief.md`, `docs/career-research.md`, `src/content/portfolio.ts`, `src/app/work/[slug]/page.tsx`, `src/app/page.tsx`, `eslint.config.mjs`, `docs/project-map.md`.
- Checks performed and their results: `npm.cmd run check` passed (ESLint 0 errors, TypeScript 0 errors); `npm.cmd run format:check` passed; `npm.cmd run build` passed across all portfolio and RAG routes.
- What I can now explain myself: How my target career role (FDE) dictates the specific evidence (discovery, retrieval traces, containerized deployment) highlighted on my portfolio.
- Next small task: Address the remaining `"Where is the campus gym?"` single-word overlap limit and run Lighthouse accessibility/performance metrics before December 10, 2026.

