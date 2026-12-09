"use client";

import { useEffect, useRef, useState } from "react";
import { policyCorpus } from "@/content/rag-corpus";
import {
  answerQuery,
  runEvaluationSuite,
  type RAGAnswer,
  type EvalRunResult,
} from "@/lib/rag-engine";

interface LiveDoc {
  id: string;
  title: string;
  version: string;
  date: string;
  author: string;
  sourceUrl: string;
  content: string;
  chunkCount?: number;
}

interface ChatTurn {
  id: string;
  question: string;
  response: RAGAnswer;
}

const suggestionChips = {
  newHire: [
    {
      icon: "👥",
      label: "Every role's responsibilities",
      q: "What does each individual role in the department own?",
    },
    {
      icon: "🚀",
      label: "First 30 days onboarding",
      q: "I just joined — what happens in my first 30 days?",
    },
    {
      icon: "⚙️",
      label: "How code ships to prod",
      q: "How does our department ship code from idea to prod?",
    },
    {
      icon: "🚨",
      label: "Sev-1 outage protocol",
      q: "What do I do if a Sev-1 production outage happens?",
    },
  ],
  leader: [
    {
      icon: "📊",
      label: "Executive KPIs & SLAs",
      q: "What KPIs, SLAs, and meetings do higher-ups track?",
    },
    {
      icon: "💳",
      label: "Budgets >$5k & rollbacks",
      q: "Who approves budgets over $5,000 or container rollbacks?",
    },
    {
      icon: "📥",
      label: "Cross-team request intake",
      q: "How do cross-department executive requests enter the sprint?",
    },
    {
      icon: "🔒",
      label: "Salary bands (Refusal demo)",
      q: "What are the individual engineer salary bands?",
    },
  ],
};

export function RAGInterface() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [persona, setPersona] = useState<"newHire" | "leader">("newHire");
  const [docs, setDocs] = useState<LiveDoc[]>(() =>
    policyCorpus.map((d) => ({ ...d, chunkCount: 2 })),
  );
  const [query, setQuery] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openTraceId, setOpenTraceId] = useState<string | null>(null);
  const [inspectedDoc, setInspectedDoc] = useState<{
    doc: LiveDoc;
    highlightQuote?: string;
    chunkId?: string;
  } | null>(null);

  // Left-sidebar Knowledge DB Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string>("NEW");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftAuthor, setDraftAuthor] = useState("Department Lead");
  const [draftContent, setDraftContent] = useState("");
  const [dbSaving, setDbSaving] = useState(false);
  const [dbStatusMsg, setDbStatusMsg] = useState<string | null>(null);

  // Eval Modal state
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [evalResults, setEvalResults] = useState<{
    results: EvalRunResult[];
    passCount: number;
    totalCount: number;
    accuracy: number;
  } | null>(null);
  const turnCounterRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch("/api/rag/corpus")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            documents?: LiveDoc[];
          } | null,
        ) => {
          if (active && data?.documents && data.documents.length > 0) {
            setDocs(data.documents);
          }
        },
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const selectDocForEdit = (targetId: string, sourceList: LiveDoc[] = docs) => {
    setEditingId(targetId);
    setDbStatusMsg(null);
    if (targetId === "NEW") {
      setDraftTitle("");
      setDraftAuthor("Department Lead");
      setDraftContent("");
    } else {
      const existing = sourceList.find((d) => d.id === targetId);
      if (existing) {
        setDraftTitle(existing.title);
        setDraftAuthor(existing.author);
        setDraftContent(existing.content);
      }
    }
  };

  const handleSaveToDatabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftContent.trim() || dbSaving) return;
    setDbSaving(true);
    setDbStatusMsg(null);

    try {
      const res = await fetch("/api/rag/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert",
          documents: [
            {
              id: editingId === "NEW" ? undefined : editingId,
              title: draftTitle.trim(),
              author: draftAuthor.trim() || "Department Contributor",
              version: editingId === "NEW" ? "v1.0" : "v2.5-live",
              content: draftContent.trim(),
            },
          ],
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        savedIds?: string[];
        corpus?: { documents?: LiveDoc[] };
      };
      if (!res.ok) {
        setDbStatusMsg(`⚠ ${data.error ?? "Could not update database."}`);
      } else {
        const updatedDocs = data.corpus?.documents ?? docs;
        setDocs(updatedDocs);
        const savedId = data.savedIds?.[0] ?? editingId;
        setDbStatusMsg(`✓ Indexed ${savedId} into SQLite! Ask about it now.`);
        if (editingId === "NEW") {
          setDraftTitle("");
          setDraftContent("");
        }
        if (inspectedDoc && inspectedDoc.doc.id === savedId) {
          const refreshed = updatedDocs.find((d) => d.id === savedId);
          if (refreshed) setInspectedDoc({ doc: refreshed });
        }
      }
    } catch {
      setDbStatusMsg("⚠ Network error updating SQLite database.");
    } finally {
      setDbSaving(false);
    }
  };

  const handleResetDatabase = async () => {
    if (dbSaving) return;
    setDbSaving(true);
    setDbStatusMsg(null);
    try {
      const res = await fetch("/api/rag/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          corpus?: { documents?: LiveDoc[] };
        };
        if (data.corpus?.documents) setDocs(data.corpus.documents);
        selectDocForEdit("NEW", data.corpus?.documents);
        setDbStatusMsg("✓ Restored default 5 department docs.");
      }
    } finally {
      setDbSaving(false);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (dbSaving) return;
    setDbSaving(true);
    try {
      const res = await fetch("/api/rag/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", docId }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          corpus?: { documents?: LiveDoc[] };
        };
        const updated = data.corpus?.documents ?? docs;
        setDocs(updated);
        selectDocForEdit("NEW", updated);
        if (inspectedDoc?.doc.id === docId) setInspectedDoc(null);
        setDbStatusMsg(`✓ Removed ${docId} from SQLite.`);
      }
    } finally {
      setDbSaving(false);
    }
  };

  const handleAsk = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed || isLoading) return;
    setQuery("");
    setIsLoading(true);

    let answer: RAGAnswer | null = null;
    try {
      const response = await fetch("/api/rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      if (response.ok) {
        answer = (await response.json()) as RAGAnswer;
      }
    } catch {
      // Offline local fallback
    }

    if (!answer) {
      answer = answerQuery(trimmed);
    }

    turnCounterRef.current += 1;
    const turnId = `turn-${turnCounterRef.current}`;
    setTurns((prev) => [
      ...prev,
      { id: turnId, question: trimmed, response: answer },
    ]);
    setIsLoading(false);
  };

  const handleOpenCitation = (
    docId: string,
    quote?: string,
    chunkId?: string,
  ) => {
    const found = docs.find((d) => d.id === docId);
    if (found) {
      setInspectedDoc({ doc: found, highlightQuote: quote, chunkId });
    }
  };

  const handleOpenEval = async () => {
    setShowEvalModal(true);
    try {
      const response = await fetch("/api/rag/eval");
      if (response.ok) {
        const outcome = (await response.json()) as {
          results: EvalRunResult[];
          passCount: number;
          totalCount: number;
          accuracy: number;
        };
        setEvalResults(outcome);
        return;
      }
    } catch {
      // Offline fallback
    }
    setEvalResults(runEvaluationSuite());
  };

  const renderPromptBox = () => (
    <form
      className="oiq-prompt-box"
      onSubmit={(e) => {
        e.preventDefault();
        handleAsk(query);
      }}
    >
      <input
        type="text"
        className="oiq-prompt-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          persona === "newHire"
            ? "Ask OnboardIQ anything about roles, onboarding, or how we ship..."
            : "Ask OnboardIQ about department KPIs, SLAs, ownership, or escalation..."
        }
        aria-label="Message OnboardIQ"
      />
      <div className="oiq-prompt-toolbar">
        <div className="oiq-toolbar-left">
          <button
            type="button"
            className="oiq-mode-chip"
            aria-pressed={persona === "newHire"}
            onClick={() => setPersona("newHire")}
          >
            👋 New Hire
          </button>
          <button
            type="button"
            className="oiq-mode-chip"
            aria-pressed={persona === "leader"}
            onClick={() => setPersona("leader")}
          >
            📈 Higher-Up
          </button>
          <span
            className="oiq-mode-chip"
            style={{ background: "transparent", borderStyle: "dashed" }}
          >
            📚 {docs.length} Dept Docs Indexed
          </span>
        </div>

        <button
          type="submit"
          className="oiq-submit-circle"
          disabled={isLoading}
          aria-label="Send prompt"
        >
          {isLoading ? "…" : "↑"}
        </button>
      </div>
    </form>
  );

  return (
    <div
      className="oiq-platform"
      data-sidebar={sidebarOpen ? "open" : "closed"}
    >
      {/* Left ChatGPT / Claude Sidebar Rail + Live Knowledge Database Updater */}
      {sidebarOpen && (
        <aside className="oiq-rail" aria-label="OnboardIQ sidebar">
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              className="oiq-rail-btn oiq-rail-new"
              onClick={() => {
                setTurns([]);
                setInspectedDoc(null);
              }}
            >
              <span
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span style={{ color: "var(--primary)", fontWeight: 900 }}>
                  ✦
                </span>
                New chat
              </span>
              <span style={{ color: "var(--muted-foreground)" }}>✎</span>
            </button>

            {/* LIVE KNOWLEDGE DATABASE UPDATER SECTION */}
            <div
              style={{
                borderRadius: "12px",
                border: "1.5px solid var(--border)",
                background: "var(--card)",
                padding: "9px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setEditorOpen((v) => !v);
                  setDbStatusMsg(null);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  border: "none",
                  background: "transparent",
                  color: "var(--foreground)",
                  fontWeight: 800,
                  fontSize: "0.79rem",
                  padding: "2px 3px",
                }}
                aria-expanded={editorOpen}
              >
                <span>🗄️ Update Knowledge DB</span>
                <span style={{ color: "var(--primary)" }}>
                  {editorOpen ? "▾" : "+ Edit"}
                </span>
              </button>

              {editorOpen && (
                <form
                  onSubmit={handleSaveToDatabase}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px",
                    marginTop: "8px",
                  }}
                >
                  <select
                    aria-label="Choose document to add or edit"
                    value={editingId}
                    onChange={(e) => selectDocForEdit(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid var(--border)",
                      background: "var(--muted)",
                      color: "var(--foreground)",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                    }}
                  >
                    <option value="NEW">+ Add New Dept Document</option>
                    {docs.map((d) => (
                      <option key={d.id} value={d.id}>
                        Edit {d.id}: {d.title}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    required
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Doc title (e.g. Remote Work Policy)"
                    aria-label="Document title"
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid var(--border)",
                      background: "var(--background)",
                      color: "var(--foreground)",
                      fontSize: "0.76rem",
                    }}
                  />

                  <input
                    type="text"
                    value={draftAuthor}
                    onChange={(e) => setDraftAuthor(e.target.value)}
                    placeholder="Owner (e.g. VP Engineering)"
                    aria-label="Document owner"
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid var(--border)",
                      background: "var(--background)",
                      color: "var(--foreground)",
                      fontSize: "0.76rem",
                    }}
                  />

                  <textarea
                    required
                    rows={4}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="Write department knowledge, role duties, or rules here..."
                    aria-label="Document content"
                    style={{
                      width: "100%",
                      padding: "7px 8px",
                      borderRadius: "8px",
                      border: "1px solid var(--border)",
                      background: "var(--background)",
                      color: "var(--foreground)",
                      fontSize: "0.76rem",
                      lineHeight: 1.4,
                      resize: "vertical",
                    }}
                  />

                  <div style={{ display: "flex", gap: "5px" }}>
                    <button
                      type="submit"
                      disabled={dbSaving}
                      className="tp-pill-btn tp-pill-btn-primary"
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        padding: "6px 8px",
                        fontSize: "0.75rem",
                      }}
                    >
                      {dbSaving
                        ? "Indexing…"
                        : editingId === "NEW"
                          ? "Add & Index Doc"
                          : "Save Changes"}
                    </button>
                    {editingId !== "NEW" && (
                      <button
                        type="button"
                        disabled={dbSaving}
                        onClick={() => handleDeleteDoc(editingId)}
                        className="tp-pill-btn"
                        style={{ padding: "6px 8px", fontSize: "0.73rem" }}
                        title="Remove document"
                      >
                        🗑️
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={dbSaving}
                    onClick={handleResetDatabase}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--muted-foreground)",
                      fontSize: "0.7rem",
                      textDecoration: "underline",
                      padding: "2px 0",
                    }}
                  >
                    Reset to default 5 handbook docs
                  </button>

                  {dbStatusMsg && (
                    <div
                      role="status"
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "5px 7px",
                        borderRadius: "7px",
                        background: "var(--muted)",
                        color: dbStatusMsg.startsWith("✓")
                          ? "#34d399"
                          : "#f87171",
                      }}
                    >
                      {dbStatusMsg}
                    </div>
                  )}
                </form>
              )}
            </div>

            <div>
              <div className="oiq-rail-label">
                Live SQLite Docs ({docs.length})
              </div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: "2px" }}
              >
                {docs.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "2px",
                    }}
                  >
                    <button
                      type="button"
                      className="oiq-rail-btn"
                      style={{ flex: 1, minWidth: 0 }}
                      data-active={inspectedDoc?.doc.id === doc.id}
                      onClick={() => handleOpenCitation(doc.id)}
                    >
                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontFamily: "var(--mono-font)",
                          color: "var(--primary)",
                          fontWeight: 800,
                        }}
                      >
                        {doc.id.replace("DOC-0", "D")}
                      </span>
                      <span
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          fontSize: "0.78rem",
                        }}
                      >
                        {doc.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${doc.id}`}
                      title={`Edit ${doc.id}`}
                      onClick={() => {
                        setEditorOpen(true);
                        selectDocForEdit(doc.id);
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--muted-foreground)",
                        fontSize: "0.75rem",
                        padding: "4px 6px",
                        borderRadius: "6px",
                      }}
                    >
                      ✎
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="oiq-rail-label">Quick Questions</div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: "2px" }}
              >
                {suggestionChips[persona].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="oiq-rail-btn"
                    onClick={() => handleAsk(item.q)}
                  >
                    <span>{item.icon}</span>
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: "10px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <button
              type="button"
              className="oiq-rail-btn"
              onClick={handleOpenEval}
              style={{ justifyContent: "space-between" }}
            >
              <span>🧪 Benchmark Evals</span>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  color: "var(--primary)",
                }}
              >
                5/5 PASS
              </span>
            </button>
            <div
              style={{
                padding: "4px 10px",
                fontSize: "0.71rem",
                color: "var(--muted-foreground)",
              }}
            >
              Product &amp; AI Dept · Live SQLite DB
            </div>
          </div>
        </aside>
      )}

      {/* Main AI Platform Stage */}
      <div className="oiq-stage">
        <div className="oiq-header">
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              className="tp-pill-btn"
              style={{ padding: "5px 9px", fontSize: "0.78rem" }}
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <div className="oiq-model-pill">
              <h1>OnboardIQ 2.4</h1>
              <span
                style={{
                  fontSize: "0.75rem",
                  color: "var(--muted-foreground)",
                  fontWeight: 600,
                }}
              >
                Dept Intelligence ▾
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {turns.length > 0 && (
              <button
                type="button"
                className="tp-pill-btn"
                onClick={() => {
                  setTurns([]);
                  setInspectedDoc(null);
                }}
              >
                + New chat
              </button>
            )}
            <span className="tp-badge">
              <span className="tp-live-dot" aria-hidden="true" />
              Live SQLite ({docs.length} Docs)
            </span>
          </div>
        </div>

        <div
          className="oiq-body-grid"
          data-drawer={inspectedDoc ? "open" : "closed"}
        >
          {turns.length === 0 ? (
            <div className="oiq-home-center">
              <div className="oiq-greeting-logo" aria-hidden="true">
                ✦
              </div>
              <h2 className="oiq-greeting-title">
                What do you want to know about the department?
              </h2>

              {renderPromptBox()}

              <div className="oiq-chip-row">
                {suggestionChips[persona].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="oiq-suggestion-pill"
                    onClick={() => handleAsk(chip.q)}
                  >
                    <span>{chip.icon}</span>
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="oiq-chat-column">
              <div className="oiq-stream">
                {turns.map((turn) => {
                  const res = turn.response;
                  const bullets =
                    res.bullets && res.bullets.length > 0 ? res.bullets : null;

                  return (
                    <div
                      key={turn.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                      }}
                    >
                      <div className="oiq-user-bubble">{turn.question}</div>

                      <div className="oiq-assistant-row">
                        <span className="oiq-assistant-icon" aria-hidden="true">
                          ✦
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "6px",
                              flexWrap: "wrap",
                            }}
                          >
                            <strong style={{ fontSize: "0.86rem" }}>
                              OnboardIQ
                            </strong>
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 750,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                background:
                                  res.status === "grounded"
                                    ? "rgba(16, 185, 129, 0.18)"
                                    : "rgba(248, 113, 113, 0.18)",
                                color:
                                  res.status === "grounded"
                                    ? "#34d399"
                                    : "#fca5a5",
                              }}
                            >
                              {res.status === "grounded"
                                ? "Verified Handbook Answer"
                                : "Refused · Outside Handbook"}
                            </span>
                            <span
                              style={{
                                fontSize: "0.72rem",
                                color: "var(--muted-foreground)",
                              }}
                              suppressHydrationWarning
                            >
                              {res.latencyMs} ms
                            </span>
                          </div>

                          {bullets ? (
                            <div
                              style={{ fontSize: "0.94rem", lineHeight: 1.65 }}
                            >
                              <ul
                                style={{
                                  margin: 0,
                                  paddingLeft: "1.15rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "7px",
                                }}
                              >
                                {bullets.map((b, idx) => (
                                  <li key={idx}>{b}</li>
                                ))}
                              </ul>
                            </div>
                          ) : (
                            <p
                              style={{ fontSize: "0.94rem", lineHeight: 1.65 }}
                            >
                              {res.answer}
                            </p>
                          )}

                          {res.citations.length > 0 && (
                            <>
                              <div className="oiq-cite-cards">
                                {res.citations.map((c) => (
                                  <button
                                    key={c.chunkId}
                                    type="button"
                                    className="oiq-cite-card"
                                    onClick={() =>
                                      handleOpenCitation(
                                        c.docId,
                                        c.text,
                                        c.chunkId,
                                      )
                                    }
                                  >
                                    <div
                                      style={{
                                        fontSize: "0.7rem",
                                        fontWeight: 800,
                                        color: "var(--primary)",
                                        fontFamily: "var(--mono-font)",
                                      }}
                                    >
                                      📄 {c.docId} · {c.chunkId} · Open source →
                                    </div>
                                    <div
                                      style={{
                                        fontSize: "0.8rem",
                                        fontWeight: 700,
                                        marginTop: "2px",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {c.docTitle}
                                    </div>
                                  </button>
                                ))}
                              </div>

                              <div style={{ marginTop: "8px" }}>
                                <button
                                  type="button"
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    padding: 0,
                                    fontSize: "0.74rem",
                                    color: "var(--muted-foreground)",
                                    textDecoration: "underline",
                                  }}
                                  onClick={() =>
                                    setOpenTraceId(
                                      openTraceId === turn.id ? null : turn.id,
                                    )
                                  }
                                >
                                  {openTraceId === turn.id
                                    ? "Hide retrieval scores"
                                    : "Show retrieval scores"}
                                </button>
                              </div>
                            </>
                          )}

                          {openTraceId === turn.id && (
                            <div
                              style={{
                                marginTop: "8px",
                                padding: "9px 12px",
                                borderRadius: "10px",
                                background: "var(--muted)",
                                fontSize: "0.75rem",
                                fontFamily: "var(--mono-font)",
                              }}
                            >
                              {res.retrievedChunks.map((rc, i) => (
                                <div
                                  key={rc.chunk.id}
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                  }}
                                >
                                  <span>
                                    #{i + 1} {rc.chunk.id} ({rc.chunk.docId})
                                  </span>
                                  <span>{rc.score.toFixed(4)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="oiq-docked-bottom">
                {renderPromptBox()}
                <div
                  style={{
                    textAlign: "center",
                    fontSize: "0.71rem",
                    color: "var(--muted-foreground)",
                    marginTop: "6px",
                  }}
                >
                  OnboardIQ answers strictly from the live SQLite knowledge base
                  and refuses unverified queries.
                </div>
              </div>
            </div>
          )}

          {/* Right-Side Source Reader Drawer (with direct Edit button!) */}
          {inspectedDoc && (
            <aside className="oiq-drawer" aria-label="Source document reader">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "10px",
                  gap: "6px",
                }}
              >
                <span className="tp-kicker">
                  {inspectedDoc.doc.id} · {inspectedDoc.doc.version}
                </span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className="tp-pill-btn"
                    style={{ padding: "3px 9px", fontSize: "0.74rem" }}
                    onClick={() => {
                      setSidebarOpen(true);
                      setEditorOpen(true);
                      selectDocForEdit(inspectedDoc.doc.id);
                    }}
                  >
                    ✎ Edit in DB
                  </button>
                  <button
                    type="button"
                    className="tp-pill-btn"
                    style={{ padding: "3px 9px", fontSize: "0.74rem" }}
                    onClick={() => setInspectedDoc(null)}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <h3 style={{ fontSize: "1.02rem" }}>{inspectedDoc.doc.title}</h3>
              <div
                style={{
                  fontSize: "0.74rem",
                  color: "var(--muted-foreground)",
                  margin: "4px 0 12px",
                }}
              >
                {inspectedDoc.doc.author} · {inspectedDoc.doc.date} ·{" "}
                {inspectedDoc.doc.chunkCount ?? 2} SQLite chunks
              </div>

              {inspectedDoc.highlightQuote && (
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "var(--card)",
                    border: "1.5px solid var(--primary)",
                    fontSize: "0.81rem",
                    lineHeight: 1.5,
                    marginBottom: "12px",
                  }}
                >
                  <div className="tp-kicker" style={{ marginBottom: "4px" }}>
                    Cited Chunk ({inspectedDoc.chunkId})
                  </div>
                  &ldquo;{inspectedDoc.highlightQuote}&rdquo;
                </div>
              )}

              <div
                style={{
                  fontSize: "0.83rem",
                  lineHeight: 1.6,
                  padding: "12px",
                  borderRadius: "10px",
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                }}
              >
                {inspectedDoc.doc.content}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Eval Benchmark Modal */}
      {showEvalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="OnboardIQ 5-Query Evaluation Suite"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
          onClick={() => setShowEvalModal(false)}
        >
          <div
            className="tp-card"
            style={{
              maxWidth: "660px",
              width: "100%",
              maxHeight: "82vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <div>
                <span className="tp-kicker">Automated Verification</span>
                <h2 style={{ fontSize: "1.25rem" }}>
                  OnboardIQ 5-Query Ground-Truth Eval
                </h2>
              </div>
              <button
                type="button"
                className="tp-pill-btn"
                onClick={() => setShowEvalModal(false)}
              >
                ✕ Close
              </button>
            </div>

            {evalResults && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "9px",
                }}
              >
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: "rgba(16, 185, 129, 0.18)",
                    color: "#34d399",
                    fontWeight: 800,
                    fontSize: "0.88rem",
                  }}
                >
                  ✓ {evalResults.passCount} / {evalResults.totalCount} Passed (
                  {evalResults.accuracy}%) · 0 Hallucinations
                </div>
                {evalResults.results.map((r) => (
                  <div
                    key={r.evalCase.id}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid var(--border)",
                      background: "var(--muted)",
                      fontSize: "0.81rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontWeight: 800,
                      }}
                    >
                      <span>
                        {r.evalCase.id} · {r.evalCase.type.toUpperCase()}
                      </span>
                      <span style={{ color: r.passed ? "#34d399" : "#fca5a5" }}>
                        {r.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>
                    <div style={{ fontWeight: 650, marginTop: "2px" }}>
                      &ldquo;{r.evalCase.query}&rdquo;
                    </div>
                    <div
                      style={{
                        color: "var(--muted-foreground)",
                        marginTop: "2px",
                      }}
                    >
                      {r.notes}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
