"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const sections = [
  { id: "page-intro", label: "01 · Intro" },
  { id: "group-work", label: "02 · Group Project" },
  { id: "projects", label: "03 · More Projects" },
];

export function ScrollyHome() {
  const [activeSlide, setActiveSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const wheelLockRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, idx));
    activeSlideRef.current = clamped;
    setActiveSlide(clamped);
    const target = slideRefs.current[clamped];
    if (typeof window !== "undefined" && window.innerWidth <= 960 && target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth > 960) return;
    const els = slideRefs.current.filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(
              (entry.target as HTMLElement).dataset.slideIndex ?? 0,
            );
            activeSlideRef.current = idx;
            setActiveSlide(idx);
          }
        }
      },
      { threshold: 0.45 },
    );

    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Controlled one-page-per-gesture wheel + keyboard navigation on desktop
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 960) return;
      // Allow browser zoom (Ctrl + wheel)
      if (e.ctrlKey || e.metaKey) return;

      e.preventDefault();

      if (wheelLockRef.current) return;

      wheelAccumRef.current += e.deltaY;
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 140);

      // Trigger crisp single-slide transition as soon as gesture crosses 32px
      if (Math.abs(wheelAccumRef.current) < 32) return;

      const direction = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;

      const nextIdx = Math.max(
        0,
        Math.min(sections.length - 1, activeSlideRef.current + direction),
      );

      if (nextIdx === activeSlideRef.current) return;

      wheelLockRef.current = true;
      jumpTo(nextIdx);

      setTimeout(() => {
        wheelLockRef.current = false;
      }, 620);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth <= 960) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        jumpTo(activeSlideRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        jumpTo(activeSlideRef.current - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        jumpTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        jumpTo(sections.length - 1);
      }
    };

    const syncHash = () => {
      if (window.location.hash === "#group-work") {
        jumpTo(1);
      } else if (window.location.hash === "#projects") {
        jumpTo(2);
      }
    };

    const handleDeckJump = (e: Event) => {
      const idx = (e as CustomEvent<number>).detail;
      if (typeof idx === "number") jumpTo(idx);
    };

    syncHash();
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("deck-jump", handleDeckJump);

    return () => {
      viewport.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("deck-jump", handleDeckJump);
    };
  }, []);

  return (
    <div ref={viewportRef} className="deck-viewport">
      {/* Floating Right-Edge 3-Dot Scrollytelling Navigator */}
      <nav className="deck-dots" aria-label="Page sections">
        {sections.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className="deck-dot-btn"
            data-active={activeSlide === idx}
            aria-label={s.label}
            aria-current={activeSlide === idx ? "step" : undefined}
            onClick={() => jumpTo(idx)}
          >
            <span className="deck-dot-label">{s.label}</span>
            <span className="deck-dot" />
          </button>
        ))}
      </nav>

      <div
        className="deck-track"
        style={{ transform: `translate3d(0, -${activeSlide * 100}%, 0)` }}
      >
        {/* ====================================================================
            SCROLL 1: Main Intro Pitch + "What I Bring" Section
            ==================================================================== */}
        <section
          id="page-intro"
          data-slide-index={0}
          ref={(el) => {
            slideRefs.current[0] = el;
          }}
          className="deck-slide"
          data-visible={activeSlide === 0}
          aria-label="Elevator pitch"
        >
          <div className="tp-bento-hero" style={{ marginBottom: 0 }}>
            <div className="tp-card tp-card-pitch">
              <div>
                <span className="tp-badge">
                  <span className="tp-live-dot" aria-hidden="true" />
                  NJIT &apos;27 · Seeking SWE &amp; Forward Deployed AI Roles
                </span>
                <h1 className="tp-hero-title" style={{ marginTop: "16px" }}>
                  I build{" "}
                  <span className="tp-hero-highlight">grounded AI apps</span>{" "}
                  &amp; ship production web systems.
                </h1>
                <p className="tp-hero-sub" style={{ marginTop: "14px" }}>
                  Hi, I&apos;m <strong>Lukas Presti</strong>. I turn messy team
                  knowledge into fast, cited AI assistants and containerized
                  full-stack products — built to be trusted on day one.
                </p>
              </div>

              <div>
                <div className="tp-cta-row">
                  <Link href="/rag" className="tp-btn-lg tp-btn-lg-primary">
                    Try OnboardIQ AI →
                  </Link>
                  <a
                    href="https://github.com/LukasPresti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://linkedin.com/in/lukaspresti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    LinkedIn ↗
                  </a>
                  <a href="#resume" id="resume" className="tp-btn-lg">
                    Resume PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="tp-side-stack">
              <div className="tp-card" style={{ height: "100%" }}>
                <h2 style={{ fontSize: "1.3rem" }}>
                  What I bring to an engineering team
                </h2>
                <div className="tp-snapshot-list">
                  <div className="tp-snapshot-row">
                    <span className="tp-snapshot-icon" aria-hidden="true">
                      🧠
                    </span>
                    <div>
                      <strong>Grounded RAG &amp; Evals</strong>
                      <div style={{ color: "var(--muted-foreground)" }}>
                        Cited retrieval that refuses to hallucinate missing
                        facts.
                      </div>
                    </div>
                  </div>
                  <div className="tp-snapshot-row">
                    <span className="tp-snapshot-icon" aria-hidden="true">
                      ⚡
                    </span>
                    <div>
                      <strong>Full-Stack Product Speed</strong>
                      <div style={{ color: "var(--muted-foreground)" }}>
                        Clean Next.js &amp; FastAPI apps with RBAC and SQLite.
                      </div>
                    </div>
                  </div>
                  <div className="tp-snapshot-row">
                    <span className="tp-snapshot-icon" aria-hidden="true">
                      🐳
                    </span>
                    <div>
                      <strong>Self-Hosted DevOps</strong>
                      <div style={{ color: "var(--muted-foreground)" }}>
                        Docker, GitHub Actions CI, and Traefik HTTPS on Linux.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="tp-chip-cloud" aria-label="Core technologies">
                  {[
                    "TypeScript",
                    "Next.js",
                    "Python",
                    "FastAPI",
                    "SQLite",
                    "Docker",
                    "Traefik",
                    "CI/CD",
                  ].map((tech) => (
                    <span key={tech} className="tp-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="deck-next-cue"
            onClick={() => jumpTo(1)}
          >
            <span>02 · Group Engineering Project</span>
            <span aria-hidden="true">↓</span>
          </button>
        </section>

        {/* ====================================================================
          SCROLL 2: Emphasized Group Work (BriefFlow)
          ==================================================================== */}
        <section
          id="group-work"
          data-slide-index={1}
          ref={(el) => {
            slideRefs.current[1] = el;
          }}
          className="deck-slide"
          data-visible={activeSlide === 1}
          aria-label="Group engineering project"
        >
          <div className="deck-slide-inner">
            <div style={{ marginBottom: "14px" }}>
              <span className="tp-kicker">02 / Collaborative Engineering</span>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)" }}>
                Group Project — Team Publishing Pipeline
              </h2>
            </div>

            <div
              className="tp-card tp-ai-spotlight"
              style={{ borderColor: "var(--primary)" }}
            >
              <div>
                <span
                  className="tp-badge"
                  style={{
                    background: "var(--primary)",
                    color: "var(--primary-foreground)",
                    borderColor: "var(--primary)",
                  }}
                >
                  ★ Team Deliverable · My Role: Platform &amp; CI/CD Lead
                </span>

                <h3 style={{ fontSize: "1.55rem", marginTop: "14px" }}>
                  BriefFlow — Editorial Review &amp; Publishing Engine
                </h3>
                <p
                  style={{
                    fontSize: "0.96rem",
                    color: "var(--muted-foreground)",
                    marginTop: "10px",
                  }}
                >
                  Shared publishing workflow where writers stage cited drafts
                  and reviewers gate live releases.{" "}
                  <strong>My ownership:</strong> multi-stage Docker containers,
                  automated GitHub Actions test gates, and zero-downtime Traefik
                  SSL deployment on DigitalOcean.
                </p>

                <div className="tp-chip-cloud" style={{ marginTop: "14px" }}>
                  <span className="tp-chip">Docker Multi-Stage</span>
                  <span className="tp-chip">GitHub Actions CI</span>
                  <span className="tp-chip">Traefik v3 HTTPS</span>
                  <span className="tp-chip">Role-Gated Workflow</span>
                </div>

                <div className="tp-cta-row" style={{ marginTop: "20px" }}>
                  <Link
                    href="/work/collaborative-content-engine"
                    className="tp-btn-lg tp-btn-lg-primary"
                  >
                    View Group Case Study →
                  </Link>
                  <a
                    href="https://github.com/LukasPresti/IS373"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    GitHub Repo ↗
                  </a>
                </div>
              </div>

              <div className="sc-stage-panel" style={{ animation: "none" }}>
                <div className="sc-window-bar">
                  <div className="sc-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="sc-window-url">
                    briefflow · delivery-pipeline
                  </span>
                  <span className="sc-pill-ok">★ TEAM SYSTEM</span>
                </div>

                <div className="sc-stage-body">
                  <div className="sc-pipe-step">
                    <div className="sc-pipe-num">1</div>
                    <div style={{ flex: 1 }}>
                      <strong>Source Ingestion &amp; Drafts</strong>
                      <div className="sc-muted">
                        Writers stage cited briefings (
                        <code>PENDING_REVIEW</code>)
                      </div>
                    </div>
                    <span className="sc-tag-neutral">Team</span>
                  </div>

                  <div className="sc-pipe-connector" aria-hidden="true" />

                  <div className="sc-pipe-step">
                    <div className="sc-pipe-num">2</div>
                    <div style={{ flex: 1 }}>
                      <strong>Editorial Approval Gate</strong>
                      <div className="sc-muted">
                        Reviewers verify sources; unauthorized publish →{" "}
                        <code>403</code>
                      </div>
                    </div>
                    <span className="sc-tag-neutral">Team</span>
                  </div>

                  <div className="sc-pipe-connector" aria-hidden="true" />

                  <div className="sc-pipe-step sc-pipe-owned">
                    <div className="sc-pipe-num sc-pipe-num-owned">3</div>
                    <div style={{ flex: 1 }}>
                      <strong>Docker + CI + Traefik SSL Prod</strong>
                      <div className="sc-muted">
                        Node 24 container, CI smoke gates &amp; live HTTPS
                      </div>
                    </div>
                    <span className="sc-tag-owned">Lukas Owned</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="deck-next-cue"
            onClick={() => jumpTo(2)}
          >
            <span>03 · Three More Shipped Projects</span>
            <span aria-hidden="true">↓</span>
          </button>
        </section>

        {/* ====================================================================
          SCROLL 3: The 3 Other Shipped Projects
          ==================================================================== */}
        <section
          id="projects"
          data-slide-index={2}
          ref={(el) => {
            slideRefs.current[2] = el;
          }}
          className="deck-slide deck-slide-last"
          data-visible={activeSlide === 2}
          aria-label="Other shipped engineering projects"
        >
          <div className="deck-slide-inner">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "12px",
                marginBottom: "16px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <span className="tp-kicker">03 / More Shipped Work</span>
                <h2 style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)" }}>
                  Other Engineering Projects
                </h2>
              </div>
              <Link href="/work/individual-final" className="tp-pill-btn">
                All Technical Records →
              </Link>
            </div>

            <div className="tp-mini-strip" style={{ marginBottom: 0 }}>
              <article
                className="tp-card tp-card-interactive"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                <div>
                  <span className="tp-kicker">01 · Security &amp; RBAC</span>
                  <h3 style={{ fontSize: "1.3rem", marginTop: "6px" }}>
                    CloudStack Auth
                  </h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--muted-foreground)",
                      marginTop: "8px",
                    }}
                  >
                    FastAPI authentication service with Argon2id password
                    hashing, CSRF-protected JWT cookies, and server-checked
                    member/admin permissions.
                  </p>
                  <div className="tp-chip-cloud">
                    <span className="tp-chip">Python / FastAPI</span>
                    <span className="tp-chip">Argon2id + JWT</span>
                    <span className="tp-chip">SQLite</span>
                  </div>
                </div>
                <div className="tp-cta-row">
                  <a
                    href="https://github.com/LukasPresti/my-app-studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    View Code ↗
                  </a>
                </div>
              </article>

              <article
                className="tp-card tp-card-interactive"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                <div>
                  <span className="tp-kicker">02 · Cloud Microservice</span>
                  <h3 style={{ fontSize: "1.3rem", marginTop: "6px" }}>
                    EdgeCalc Service
                  </h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--muted-foreground)",
                      marginTop: "8px",
                    }}
                  >
                    Containerized API microservice deployed on an Ubuntu VPS
                    behind Traefik with automated Let&apos;s Encrypt TLS and
                    isolated Docker networking.
                  </p>
                  <div className="tp-chip-cloud">
                    <span className="tp-chip">Docker</span>
                    <span className="tp-chip">Traefik SSL</span>
                    <span className="tp-chip">Ubuntu VPS</span>
                  </div>
                </div>
                <div className="tp-cta-row">
                  <a
                    href="https://calc.blandbred.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg tp-btn-lg-primary"
                  >
                    Live App ↗
                  </a>
                  <a
                    href="https://github.com/LukasPresti/my-server-studio2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    Repo ↗
                  </a>
                </div>
              </article>

              <article
                className="tp-card tp-card-interactive"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                <div>
                  <span className="tp-kicker">03 · Automated Delivery</span>
                  <h3 style={{ fontSize: "1.3rem", marginTop: "6px" }}>
                    Zero-Downtime CI Gate
                  </h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--muted-foreground)",
                      marginTop: "8px",
                    }}
                  >
                    GitHub Actions pipeline enforcing lint, TypeScript,
                    Playwright WCAG accessibility audits, production container
                    smoke tests, and rollback tags.
                  </p>
                  <div className="tp-chip-cloud">
                    <span className="tp-chip">GitHub Actions</span>
                    <span className="tp-chip">Playwright</span>
                    <span className="tp-chip">Axe WCAG</span>
                  </div>
                </div>
                <div className="tp-cta-row">
                  <a
                    href="https://github.com/LukasPresti/IS373/actions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-btn-lg"
                  >
                    Live CI Runs ↗
                  </a>
                </div>
              </article>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
            }}
          >
            <button
              type="button"
              className="deck-next-cue"
              onClick={() => jumpTo(0)}
            >
              <span>↑ Back to Top</span>
            </button>

            <div className="deck-inline-footer">
              <div>
                <strong>Lukas Presti</strong> · Forward Deployed AI &amp;
                Full-Stack Engineering (NJIT &apos;27)
              </div>
              <div className="tp-footer-links">
                <Link href="/rag">OnboardIQ AI</Link>
                <Link href="/work/individual-final">Records</Link>
                <a
                  href="https://github.com/LukasPresti"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://linkedin.com/in/lukaspresti"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
                <a href="#resume">Resume</a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
