import { PageIntro } from "@/components/page-intro";
import { RAGInterface } from "@/components/rag-interface";
import Link from "next/link";

export const metadata = {
  title: "RAG Policy Assistant — Deliverable 2",
  description:
    "An interactive retrieval-augmented generation application answering queries grounded in a 5-document campus policy corpus with citation traces.",
};

export default function RAGPage() {
  return (
    <div className="section-pad">
      <Link className="text-link" href="/work/rag-policy-assistant">
        ← Back to RAG Case Study
      </Link>
      <PageIntro
        number="DELIVERABLE 2 / WORKING RAG APPLICATION"
        title="Grounded Policy Assistant"
      >
        <p>
          A retrieval-augmented generation (RAG) system answering campus policy
          questions grounded in five synthetic (made-up, permitted) policy
          documents. Includes traceable chunk retrieval, citation highlights,
          and an automated evaluation suite testing ground-truth recall and
          unanswerable query resistance.
        </p>
        <p>
          Current limits: retrieval uses TF-IDF keyword weighting, not learned
          embeddings, and answers quote the best-matching source passage rather
          than being written by a language model. Questions phrased with
          different words than the policy text may be refused.
        </p>
      </PageIntro>

      <RAGInterface />

      <div
        style={{
          marginTop: "3rem",
          padding: "1.5rem",
          background: "var(--muted)",
          borderRadius: "8px",
          border: "1px solid var(--border)",
        }}
      >
        <h3>System Architecture &amp; Verifiable Guarantees</h3>
        <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem", fontSize: "0.9rem", lineHeight: 1.7 }}>
          <li>
            <strong>Deterministic Provenance:</strong> Every claim links back to a
            stable chunk ID (e.g. <code>DOC-001-C01</code>) and parent document.
          </li>
          <li>
            <strong>Hallucination Resistance:</strong> Unanswerable queries (e.g.,
            inquiring about meeting dates omitted from the corpus) trigger an
            explicit insufficient-evidence fallback rather than speculative text.
          </li>
          <li>
            <strong>Zero-Leak Server Isolation:</strong> Content is parsed and
            evaluated locally without transmitting private student or campus
            information to external unapproved APIs.
          </li>
          <li>
            <strong>Automated Evaluation Suite:</strong> The 5-question benchmark
            verifies exact-term, paraphrase, relationship, and negative-case
            handling.
          </li>
        </ul>
      </div>
    </div>
  );
}

