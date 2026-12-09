import Link from "next/link";

export const metadata = {
  title: "Individual Final — Portfolio & OnboardIQ RAG AI",
  description:
    "Combined IS373 Individual Final page linking the recruiter-speed portfolio article and the OnboardIQ SQLite RAG AI article, peer review Issue #1 changes, live demos, and source code.",
};

export default function IndividualFinalPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="tp-card tp-card-pitch">
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "12px",
            }}
          >
            <span className="tp-badge">
              <span className="tp-live-dot" aria-hidden="true" />
              IS373 Individual Final · Deliverables 1 &amp; 2
            </span>
            <Link href="/" className="tp-pill-btn">
              ← Back to Portfolio Deck
            </Link>
          </div>

          <h1 className="tp-hero-title">
            Recruiter-Speed Portfolio &amp;{" "}
            <span className="tp-hero-highlight">OnboardIQ RAG AI</span>
          </h1>
          <p className="tp-hero-sub" style={{ marginTop: "12px" }}>
            Combined technical overview linking both individual project
            articles, employer-informed design decisions, the live{" "}
            <code>node:sqlite</code> retrieval-to-citation pipeline, classmate{" "}
            <strong>Tizz</strong>&apos;s peer review (GitHub Issue #1) and
            resulting improvements, live demos, and source code.
          </p>
        </div>

        <div className="tp-cta-row">
          <Link href="/rag" className="tp-btn-lg tp-btn-lg-primary">
            Try OnboardIQ AI (/rag) →
          </Link>
          <Link href="/" className="tp-btn-lg">
            3-Screen Portfolio (/)
          </Link>
          <a
            href="https://github.com/LukasPresti/IS373"
            target="_blank"
            rel="noopener noreferrer"
            className="tp-btn-lg"
          >
            GitHub Repo ↗
          </a>
          <a
            href="https://github.com/LukasPresti/IS373/issues/1"
            target="_blank"
            rel="noopener noreferrer"
            className="tp-btn-lg"
          >
            Peer Review Issue #1 (Tizz) ↗
          </a>
          <a
            href="/api/rag/eval"
            target="_blank"
            rel="noopener noreferrer"
            className="tp-btn-lg"
          >
            Live Eval JSON (5/5) ↗
          </a>
        </div>
      </div>

      {/* Direct Links to Both Required Individual Articles */}
      <div className="tp-projects-bento">
        <article className="tp-card tp-card-interactive">
          <span className="tp-kicker">Deliverable 1 Article</span>
          <h2 style={{ fontSize: "1.45rem", marginTop: "6px" }}>
            1. Portfolio + Career Research
          </h2>
          <p
            style={{
              fontSize: "0.92rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            Target role (<strong>AI Forward Deployed Engineer</strong>), 3
            verified employer postings (Palantir FDSE Intern, OpenAI NYC FDE,
            Anthropic Product Engineer), 15-second scrollytelling elevator-pitch
            design, and WCAG accessibility checks.
          </p>
          <div className="tp-cta-row" style={{ marginTop: "16px" }}>
            <Link
              href="/work/portfolio-career-research"
              className="tp-btn-lg tp-btn-lg-primary"
            >
              Read Portfolio Article →
            </Link>
            <a
              href="https://github.com/LukasPresti/IS373/blob/main/docs/career-research.md"
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg"
            >
              Research Record ↗
            </a>
          </div>
        </article>

        <article className="tp-card tp-card-interactive">
          <span className="tp-kicker">Deliverable 2 Article</span>
          <h2 style={{ fontSize: "1.45rem", marginTop: "6px" }}>
            2. OnboardIQ — Department RAG AI
          </h2>
          <p
            style={{
              fontSize: "0.92rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            Vector vs. graph comparison, 5 Department Handbook sources (
            <code>DOC-001</code>–<code>DOC-005</code>) in{" "}
            <code>node:sqlite</code>, live sidebar knowledge-base updater,
            clickable chunk citations, 5/5 eval bench, and refusal guards.
          </p>
          <div className="tp-cta-row" style={{ marginTop: "16px" }}>
            <Link
              href="/work/rag-policy-assistant"
              className="tp-btn-lg tp-btn-lg-primary"
            >
              Read RAG App Article →
            </Link>
            <Link href="/rag" className="tp-btn-lg">
              Open OnboardIQ →
            </Link>
            <a
              href="https://github.com/LukasPresti/IS373/blob/main/docs/rag-technical-research.md"
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg"
            >
              RAG Record ↗
            </a>
          </div>
        </article>
      </div>

      {/* Concise 4-Card Summary Grid Matching Final Rubric */}
      <div className="tp-projects-bento">
        <section className="tp-card">
          <span className="tp-kicker">01 / Portfolio &amp; Employer Fit</span>
          <h2 style={{ fontSize: "1.25rem", marginTop: "6px" }}>
            Why a 3-Scroll Elevator Pitch
          </h2>
          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            Comparing{" "}
            <a
              href="https://jobs.lever.co/palantir/4d29249a-d7e8-4c39-880d-3b35d7b2f6f6"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--primary)", textDecoration: "underline" }}
            >
              Palantir&apos;s FDSE Internship
            </a>{" "}
            with OpenAI NYC FDE (
            <em>&ldquo;correctness, latency, explainability&rdquo;</em>) and
            Anthropic Product Engineer showed recruiters scan for working AI
            products and deployment ownership in seconds. Scroll 1 pitches my
            value, Scroll 2 spotlights my{" "}
            <Link
              href="/work/collaborative-content-engine"
              style={{ color: "var(--primary)", textDecoration: "underline" }}
            >
              BriefFlow Group Project
            </Link>{" "}
            ownership, and Scroll 3 links my shipped FastAPI, VPS, and CI apps.
          </p>
        </section>

        <section className="tp-card">
          <span className="tp-kicker">02 / Vector vs. Graph &amp; Trace</span>
          <h2 style={{ fontSize: "1.25rem", marginTop: "6px" }}>
            SQLite Ingestion → Citation → Refusal
          </h2>
          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            Passage-level TF-IDF vector search fits self-contained department
            playbooks better than an entity graph without exceeding our
            458&nbsp;MB VPS RAM budget. Anyone can add or edit handbook docs
            live via <code>POST /api/rag/import</code> into{" "}
            <code>/opt/is373-app/data/rag.sqlite</code>, query role ownership (
            <code>DOC-002-C01</code>) with clickable source reader drawers, and
            verify zero-hallucination refusals on confidential salary queries.
          </p>
        </section>

        <section className="tp-card">
          <span className="tp-kicker">03 / Peer Review (Issue #1)</span>
          <h2 style={{ fontSize: "1.25rem", marginTop: "6px" }}>
            Classmate Tizz&apos;s Walkthrough &amp; Fixes
          </h2>
          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            Classmate <strong>Tizz</strong>&apos;s Dec 7 review (
            <a
              href="https://github.com/LukasPresti/IS373/issues/1"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--primary)", textDecoration: "underline" }}
            >
              Issue #1
            </a>
            ) exposed false refusals on everyday phrasing, starter{" "}
            <code>&lt;title&gt;</code> tags, and dense page copy. I added
            stemming, domain synonyms, a 50% meaningful-word coverage rule,
            personalized metadata, and overhauled the UI into{" "}
            <strong>OnboardIQ</strong> — passing <code>5/5</code> on{" "}
            <code>/api/rag/eval</code> and all GitHub Actions CI checks.
          </p>
        </section>

        <section className="tp-card">
          <span className="tp-kicker">04 / Limits &amp; Ownership</span>
          <h2 style={{ fontSize: "1.25rem", marginTop: "6px" }}>
            Honest Boundaries &amp; My Contribution
          </h2>
          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--muted-foreground)",
              marginTop: "8px",
            }}
          >
            To run reliably inside 458&nbsp;MB RAM with zero API cost, retrieval
            uses sparse TF-IDF vectors in SQLite and deterministic bulleted
            extractive synthesis (with optional <code>GEMINI_API_KEY</code> /{" "}
            <code>GROQ_API_KEY</code> support) plus a 25-doc public sandbox cap.
            AI assisted with UI/test scaffolding; I directed the product pivot,
            verified every employer source, and deployed Docker + Traefik SSL on{" "}
            <code>blandbred.org</code>.
          </p>
        </section>
      </div>
    </div>
  );
}
