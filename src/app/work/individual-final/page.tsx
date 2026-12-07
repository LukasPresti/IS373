import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Individual Final — Portfolio & Grounded RAG Assistant",
  description:
    "Combined IS373 Individual Final page linking the career-informed portfolio article and the SQLite-backed RAG Policy Assistant article, peer review Issue #1 changes, live demos, and source code.",
};

export default function IndividualFinalPage() {
  return (
    <div className="section-pad">
      <Link className="text-link" href="/work">
        ← All work &amp; case studies
      </Link>

      <div className="page-intro">
        <p className="eyebrow">
          IS373 INDIVIDUAL FINAL / DELIVERABLES 1 &amp; 2
        </p>
        <h1>Career-Informed Portfolio &amp; Grounded RAG Assistant</h1>
        <p className="intro-copy">
          One combined overview linking my two individual project articles,
          employer-driven design decisions, SQLite retrieval-to-citation trace,
          classmate peer review (GitHub Issue #1) and resulting fixes, live
          interactive routes, and repository source code.
        </p>
      </div>

      <div
        className="callout"
        style={{ marginTop: "1.5rem", marginBottom: "2rem" }}
      >
        <strong>Two Individual Project Articles Linked From This Page</strong>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
            marginTop: "1rem",
          }}
        >
          <div
            style={{
              padding: "1.25rem",
              border: "1px solid var(--border)",
              background: "var(--background)",
            }}
          >
            <p className="eyebrow">DELIVERABLE 1 ARTICLE</p>
            <h2 style={{ fontSize: "1.35rem", marginTop: "0.35rem" }}>
              1. Portfolio + Career Research
            </h2>
            <p style={{ fontSize: "0.92rem", marginTop: "0.5rem" }}>
              Target role (AI Forward Deployed Engineer), three live employer
              postings (Palantir FDSE Intern, OpenAI NYC FDE, Anthropic Product
              Engineer), Evidence-First layout choice, and accessibility checks.
            </p>
            <div
              className="button-row"
              style={{ marginTop: "0.85rem", flexWrap: "wrap" }}
            >
              <Button asChild>
                <Link href="/work/portfolio-career-research">
                  Read Portfolio Article ↗
                </Link>
              </Button>
              <a
                className="text-link"
                href="https://github.com/LukasPresti/IS373/blob/main/docs/career-research.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                Career research record ↗
              </a>
            </div>
          </div>

          <div
            style={{
              padding: "1.25rem",
              border: "1px solid var(--border)",
              background: "var(--background)",
            }}
          >
            <p className="eyebrow">DELIVERABLE 2 ARTICLE</p>
            <h2 style={{ fontSize: "1.35rem", marginTop: "0.35rem" }}>
              2. Grounded RAG Policy Assistant
            </h2>
            <p style={{ fontSize: "0.92rem", marginTop: "0.5rem" }}>
              Vector vs. graph retrieval analysis, 5 permitted synthetic policy
              documents in SQLite, chunking &amp; citation trace, 5-query
              evaluation bench, and missing-evidence refusal guardrails.
            </p>
            <div
              className="button-row"
              style={{ marginTop: "0.85rem", flexWrap: "wrap" }}
            >
              <Button asChild>
                <Link href="/work/rag-policy-assistant">
                  Read RAG App Article ↗
                </Link>
              </Button>
              <Link className="text-link" href="/rag">
                Try Live RAG App (/rag) ↗
              </Link>
              <a
                className="text-link"
                href="https://github.com/LukasPresti/IS373/blob/main/docs/rag-technical-research.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                RAG technical record ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        className="button-row"
        style={{ marginBottom: "2.5rem", flexWrap: "wrap" }}
      >
        <Link
          className="text-link"
          href="/rag"
          style={{ fontWeight: 700, textDecoration: "underline" }}
        >
          Try Live RAG Policy Assistant (/rag) ↗
        </Link>
        <Link className="text-link" href="/">
          Open Hosted Portfolio Homepage ↗
        </Link>
        <a
          className="text-link"
          href="https://github.com/LukasPresti/IS373"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Repository (Code &amp; Tests) ↗
        </a>
        <a
          className="text-link"
          href="https://github.com/LukasPresti/IS373/issues/1"
          target="_blank"
          rel="noopener noreferrer"
        >
          Peer Review Issue #1 (Classmate Tizz) ↗
        </a>
        <a
          className="text-link"
          href="https://github.com/LukasPresti/IS373/actions"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Actions CI Checks ↗
        </a>
        <a
          className="text-link"
          href="/api/rag/corpus"
          target="_blank"
          rel="noopener noreferrer"
        >
          Live SQLite Import JSON (/api/rag/corpus) ↗
        </a>
      </div>

      <div className="case-sections">
        <section>
          <p className="eyebrow">01 / DELIVERABLE 1 — WHAT I BUILT &amp; WHY</p>
          <h2>Employer-Driven Portfolio Design</h2>
          <p>
            <strong>Target role &amp; reader:</strong> Engineering hiring
            managers and technical recruiters evaluating candidates for{" "}
            <strong>AI Forward Deployed Engineering (FDE)</strong> and Applied
            AI internships (eligible as a December 2027 graduate).
          </p>
          <p>
            <strong>Employer evidence behind design:</strong> Comparing{" "}
            <a
              className="text-link"
              href="https://jobs.lever.co/palantir/4d29249a-d7e8-4c39-880d-3b35d7b2f6f6"
              target="_blank"
              rel="noopener noreferrer"
            >
              Palantir’s Commercial FDSE Internship
            </a>{" "}
            (end-to-end problem ownership and production LLM tools) alongside
            OpenAI’s NYC FDE role (systems{" "}
            <em>
              “where correctness, latency, explainability, and control matter”
            </em>
            ) and Anthropic’s Full-Stack Product Engineer posting led me to
            choose an <strong>Evidence-First layout</strong> over a narrative
            bio. The homepage states my target role immediately, places{" "}
            <code>/rag</code> in the top navigation bar for one-click technical
            verification, and marks unfinished or sample work honestly (such as{" "}
            <Link
              className="text-link"
              href="/work/collaborative-content-engine"
            >
              Deliverable 3 — In Progress
            </Link>{" "}
            and the starter teaching briefs).
          </p>
        </section>

        <section>
          <p className="eyebrow">02 / DELIVERABLE 2 — WHAT I BUILT &amp; WHY</p>
          <h2>SQLite RAG Architecture, Vector vs. Graph &amp; Source Trace</h2>
          <p>
            <strong>Vector vs. graph decision:</strong> I compared dense vector
            retrieval, entity-relationship graph traversal, and lexical keyword
            search. Because our 5 permitted synthetic campus policy documents (
            <code>DOC-001</code>–<code>DOC-005</code>) consist of self-contained
            operational clauses (and even ownership question{" "}
            <code>EVAL-03</code> is answered by one passage in{" "}
            <code>DOC-004-C01</code>), passage-level vector scoring fits better
            than maintaining a separate entity-extraction graph.
          </p>
          <p>
            <strong>
              Source → import → SQLite storage → retrieval → citation:
            </strong>{" "}
            Documents are imported via <code>POST /api/rag/import</code>{" "}
            (guarded by <code>RAG_ADMIN_TOKEN</code>, returning HTTP{" "}
            <code>403</code> to visitors) with SHA-256 deduplication into{" "}
            <code>/opt/is373-app/data/rag.sqlite</code> (
            <code>node:sqlite</code>, verified persistent across{" "}
            <code>docker restart</code>). Asking{" "}
            <em>
              “How many business days in advance must an auditorium reservation
              be submitted?”
            </em>{" "}
            retrieves stored chunk <code>DOC-002-C01</code> at similarity score{" "}
            <code>0.4859</code>, cites <code>[DOC-002]</code> (14 business days
            prior via the Campus Reservation Portal), and lets the user click{" "}
            <strong>Open source document [DOC-002]</strong> to inspect the full
            policy text. Missing-evidence queries (such as meeting dates omitted
            from all 5 docs or a club president’s personal phone number) trigger
            an explicit <code>insufficient_evidence</code> refusal with zero
            hallucinations.
          </p>
        </section>

        <section>
          <p className="eyebrow">03 / PEER REVIEW &amp; VERIFIED CHANGES</p>
          <h2>GitHub Issue #1 (Classmate Tizz) → Fix → Retest</h2>
          <p>
            On December 7, 2026, classmate <strong>Tizz</strong> ran the 7-task
            first-time visitor walkthrough against <code>blandbred.org</code>{" "}
            using Tizz’s Claude AI model (documented in{" "}
            <a
              className="text-link"
              href="https://github.com/LukasPresti/IS373/issues/1"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Issue #1 ↗
            </a>
            ). Tizz’s review uncovered three concrete problems: (1) 3 of 4
            natural-wording policy questions (
            <em>“Who handles room bookings?”</em>,{" "}
            <em>“How much are club dues?”</em>,{" "}
            <em>“Who do I talk to if someone in my club is bullying me?”</em>)
            were wrongly refused; (2) the browser <code>&lt;title&gt;</code>{" "}
            still read starter text; and (3) the repository link was not yet
            pushed.
          </p>
          <p>
            <strong>Changes &amp; retest:</strong> I added light stemming,
            conversational stop-word removal, domain synonym mapping (
            <code>book</code> → <code>reservation</code>), a 50% meaningful-word
            coverage rule (preventing office phone numbers from answering
            student-president phone queries), server-side{" "}
            <code>node:sqlite</code> persistence with <code>403</code> import
            protection, and updated page metadata titles. Retesting passed{" "}
            <code>5/5</code> on the hosted benchmark (
            <a
              className="text-link"
              href="/api/rag/eval"
              target="_blank"
              rel="noopener noreferrer"
            >
              /api/rag/eval ↗
            </a>
            ), <code>15/15</code> on the wider everyday + missing-evidence set,
            and all checks in GitHub Actions CI.
          </p>
        </section>

        <section>
          <p className="eyebrow">
            04 / HONEST LIMITS, AI HELP &amp; NEXT STEPS
          </p>
          <h2>System Boundaries &amp; Individual Ownership</h2>
          <p>
            <strong>Honest stand-ins &amp; limits:</strong> To stay safely
            inside our DigitalOcean droplet’s 458 MB total RAM without paid API
            bills, retrieval uses sparse TF-IDF vectors in SQLite rather than
            dense neural embeddings, and answers default to deterministic
            passage quoting (<code>extractive-citation-v1</code>) unless a
            server-side <code>GEMINI_API_KEY</code> or <code>GROQ_API_KEY</code>{" "}
            is configured. One single-word boilerplate overlap limit remains
            documented as a test to-do (<em>“Where is the campus gym?”</em>{" "}
            matches <code>DOC-005</code> on <em>“campus”</em>).
          </p>
          <p>
            <strong>AI collaboration &amp; own contribution:</strong> I used AI
            assistants (Antigravity, Claude Code) for implementation
            scaffolding, test automation, and record formatting, while
            personally selecting the FDE direction, verifying live employer
            postings, running Docker and Traefik deployments on{" "}
            <code>blandbred.org</code>, and validating every local, CI, and
            hosted check. Group work is presented separately on{" "}
            <Link
              className="text-link"
              href="/work/collaborative-content-engine"
            >
              /work/collaborative-content-engine ↗
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
