"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";

const sections = [
  { id: "page-intro", label: "01 · Intro" },
  { id: "group-work", label: "02 · Group Project" },
  { id: "projects", label: "03 · More Projects" },
];

export function ScrollyHome() {
  const activeSlideRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupLinkRef = useRef<HTMLAnchorElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const dotBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wheelLockRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animRafRef = useRef<number | null>(null);
  const releaseWillChangeTimerRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const applySlideVisuals = useCallback((clamped: number) => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
    }

    animRafRef.current = window.requestAnimationFrame(() => {
      animRafRef.current = null;
      const track = trackRef.current;
      if (track) {
        track.style.willChange = "transform";
        track.style.transform = `translate3d(0, -${clamped * 100}%, 0)`;

        if (releaseWillChangeTimerRef.current) {
          clearTimeout(releaseWillChangeTimerRef.current);
        }
        releaseWillChangeTimerRef.current = setTimeout(() => {
          if (trackRef.current) trackRef.current.style.willChange = "auto";
        }, 820);
      }

      slideRefs.current.forEach((slideEl, i) => {
        if (!slideEl) return;
        slideEl.setAttribute("data-visible", i === clamped ? "true" : "false");
      });

      dotBtnRefs.current.forEach((btn, i) => {
        if (!btn) return;
        const active = i === clamped;
        btn.setAttribute("data-active", active ? "true" : "false");
        if (active) {
          btn.setAttribute("aria-current", "step");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
    });

    window.dispatchEvent(
      new CustomEvent("deck-slide-change", { detail: clamped }),
    );
  }, []);

  const jumpTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, idx));
      activeSlideRef.current = clamped;

      if (typeof window !== "undefined") {
        applySlideVisuals(clamped);

        const target = slideRefs.current[clamped];
        if (window.innerWidth <= 960 && target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    },
    [applySlideVisuals],
  );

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
            if (activeSlideRef.current !== idx) {
              activeSlideRef.current = idx;
              applySlideVisuals(idx);
            }
          }
        }
      },
      { threshold: 0.45 },
    );

    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [applySlideVisuals]);

  // Controlled one-page-per-gesture wheel + keyboard navigation on desktop (zero React state)
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 960) return;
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
    if (
      groupLinkRef.current &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      groupLinkRef.current.href = "http://localhost:8000";
    }
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("deck-jump", handleDeckJump);

    return () => {
      viewport.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("deck-jump", handleDeckJump);
      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
      }
      if (releaseWillChangeTimerRef.current) {
        clearTimeout(releaseWillChangeTimerRef.current);
      }
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, [jumpTo]);

  return (
    <div ref={viewportRef} className="deck-viewport eo-deck">
      {/* Floating Right-Edge 3-Dot Scrollytelling Navigator */}
      <nav className="deck-dots eo-dots" aria-label="Page sections">
        {sections.map((s, idx) => (
          <button
            key={s.id}
            ref={(el) => {
              dotBtnRefs.current[idx] = el;
            }}
            type="button"
            className="deck-dot-btn"
            data-active={idx === 0 ? "true" : "false"}
            aria-label={s.label}
            aria-current={idx === 0 ? "step" : undefined}
            onClick={() => jumpTo(idx)}
          >
            <span className="deck-dot-label">{s.label}</span>
            <span className="deck-dot" />
          </button>
        ))}
      </nav>

      <div
        ref={trackRef}
        className="deck-track"
        style={{ transform: "translate3d(0, 0, 0)" }}
      >
        {/* ====================================================================
            SCROLL 1: Atmospheric Editorial Intro + "What I Bring" Panel
            ==================================================================== */}
        <section
          id="page-intro"
          data-slide-index={0}
          ref={(el) => {
            slideRefs.current[0] = el;
          }}
          className="deck-slide eo-slide"
          data-visible="true"
          aria-label="Elevator pitch"
        >
          <div className="eo-hero-grid">
            <div className="eo-editorial-col">
              <div className="eo-kicker">
                <span className="tp-live-dot" aria-hidden="true" />
                NJIT &apos;27 · SEEKING SWE &amp; FORWARD DEPLOYED AI ROLES
              </div>

              <h1 className="eo-headline">
                Building grounded{" "}
                <span className="eo-headline-accent">AI systems.</span>
              </h1>

              <div className="eo-rule" aria-hidden="true" />

              <p className="eo-copy">
                Hi, I&apos;m <strong>Lukas Presti</strong>. I turn scattered
                team knowledge into fast, cited AI workspaces and containerized
                production web software — engineered to be trusted on day one.
              </p>

              <div className="eo-cta-cluster">
                <Link href="/rag" className="eo-circle-cta">
                  <span className="eo-circle-icon" aria-hidden="true">
                    →
                  </span>
                  <span>TRY ONBOARDIQ AI</span>
                </Link>

                <div className="eo-ghost-links">
                  <a
                    href="https://github.com/LukasPresti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eo-ghost-link"
                  >
                    GITHUB ↗
                  </a>
                  <a
                    href="https://linkedin.com/in/lukaspresti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eo-ghost-link"
                  >
                    LINKEDIN ↗
                  </a>
                  <a href="#resume" id="resume" className="eo-ghost-link">
                    RESUME PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="tp-side-stack eo-right-panel">
              <div className="eo-glass-card">
                <div className="eo-glass-head">
                  <h2>What I bring to an engineering team</h2>
                </div>
                <div className="eo-bring-list">
                  <div className="eo-bring-row">
                    <span className="eo-bring-index">01</span>
                    <div>
                      <strong>Grounded RAG &amp; Evals</strong>
                      <p>
                        Cited SQLite retrieval that refuses to hallucinate
                        missing facts.
                      </p>
                    </div>
                  </div>
                  <div className="eo-bring-row">
                    <span className="eo-bring-index">02</span>
                    <div>
                      <strong>Full-Stack Product Speed</strong>
                      <p>
                        Clean Next.js &amp; FastAPI apps with RBAC and CI tests.
                      </p>
                    </div>
                  </div>
                  <div className="eo-bring-row">
                    <span className="eo-bring-index">03</span>
                    <div>
                      <strong>Self-Hosted DevOps</strong>
                      <p>
                        Docker, GitHub Actions CI, and Traefik SSL on Linux.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="eo-tag-row" aria-label="Core technologies">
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
                    <span key={tech} className="eo-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Signature bottom-left vertical SCROLL cue matching inspiration */}
          <button
            type="button"
            className="eo-scroll-cue deck-next-cue"
            onClick={() => jumpTo(1)}
            aria-label="Scroll to Group Project"
          >
            <span className="eo-scroll-text">SCROLL · GROUP PROJECT</span>
            <span className="eo-scroll-stem" aria-hidden="true">
              <span className="eo-scroll-dot" />
            </span>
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
          className="deck-slide eo-slide"
          data-visible="false"
          aria-label="Group engineering project"
        >
          <div className="deck-slide-inner eo-hero-grid">
            <div className="eo-editorial-col">
              <div className="eo-kicker">
                02 / GROUP PROJECT · MY ROLE: PLATFORM &amp; CI/CD LEAD
              </div>

              <h2 className="eo-headline eo-headline-md">
                BriefFlow{" "}
                <span className="eo-headline-accent">Publishing Engine.</span>
              </h2>

              <div className="eo-rule" aria-hidden="true" />

              <p className="eo-copy">
                Shared editorial workflow where writers stage cited drafts and
                reviewers gate releases. <strong>My ownership:</strong>{" "}
                multi-stage Docker containers, automated GitHub Actions quality
                gates, and zero-downtime Traefik HTTPS deployment on Linux.
              </p>

              <div className="eo-cta-cluster">
                <a
                  ref={groupLinkRef}
                  href={
                    process.env.NEXT_PUBLIC_GROUP_APP_URL ||
                    "https://blandbred.org/group/"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eo-circle-cta"
                >
                  <span className="eo-circle-icon" aria-hidden="true">
                    →
                  </span>
                  <span>OPEN GROUP PROJECT</span>
                </a>
                <div className="eo-ghost-links">
                  <Link
                    href="/work/collaborative-content-engine"
                    className="eo-ghost-link"
                  >
                    CASE STUDY →
                  </Link>
                  <a
                    href="https://github.com/TairiJ/IS-373-Group-Project"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eo-ghost-link"
                  >
                    GITHUB REPO ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="sc-stage-panel eo-glass-panel">
              <div className="eo-panel-bar">
                <span className="eo-panel-url">
                  briefflow · delivery-pipeline
                </span>
                <span className="eo-panel-badge">★ TEAM SYSTEM</span>
              </div>

              <div className="eo-pipe-list">
                <div className="eo-pipe-step">
                  <span className="eo-pipe-num">1</span>
                  <div style={{ flex: 1 }}>
                    <strong>Source Ingestion &amp; Drafts</strong>
                    <p>
                      Writers stage cited briefings (<code>PENDING_REVIEW</code>
                      )
                    </p>
                  </div>
                  <span className="eo-tag">Team</span>
                </div>

                <div className="eo-pipe-step">
                  <span className="eo-pipe-num">2</span>
                  <div style={{ flex: 1 }}>
                    <strong>Editorial Approval Gate</strong>
                    <p>
                      Reviewers verify sources; unauthorized publish →{" "}
                      <code>403</code>
                    </p>
                  </div>
                  <span className="eo-tag">Team</span>
                </div>

                <div className="eo-pipe-step eo-pipe-owned">
                  <span className="eo-pipe-num eo-pipe-num-gold">3</span>
                  <div style={{ flex: 1 }}>
                    <strong>Docker + CI + Traefik SSL Prod</strong>
                    <p>Node 24 container, CI smoke gates &amp; live HTTPS</p>
                  </div>
                  <span className="eo-tag eo-tag-gold">Lukas Owned</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="eo-scroll-cue deck-next-cue"
            onClick={() => jumpTo(2)}
            aria-label="Scroll to More Shipped Projects"
          >
            <span className="eo-scroll-text">SCROLL · OTHER PROJECTS</span>
            <span className="eo-scroll-stem" aria-hidden="true">
              <span className="eo-scroll-dot" />
            </span>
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
          className="deck-slide deck-slide-last eo-slide"
          data-visible="false"
          aria-label="Other shipped engineering projects"
        >
          <div className="deck-slide-inner">
            <div className="eo-projects-header">
              <div>
                <div className="eo-kicker">03 / MORE SHIPPED WORK</div>
                <h2 className="eo-headline eo-headline-sm">
                  Other Engineering{" "}
                  <span className="eo-headline-accent">Projects.</span>
                </h2>
              </div>
              <Link href="/work/individual-final" className="eo-ghost-link">
                ALL TECHNICAL RECORDS →
              </Link>
            </div>

            <div className="tp-mini-strip" style={{ marginBottom: 0 }}>
              <article className="eo-glass-card eo-project-card">
                <div>
                  <span className="eo-tag eo-tag-gold">
                    01 · Security &amp; RBAC
                  </span>
                  <h3>CloudStack Auth</h3>
                  <p>
                    FastAPI authentication service with Argon2id password
                    hashing, CSRF-protected JWT cookies, and server-checked
                    member/admin permissions.
                  </p>
                  <div className="eo-tag-row">
                    <span className="eo-tag">Python / FastAPI</span>
                    <span className="eo-tag">Argon2id + JWT</span>
                    <span className="eo-tag">SQLite</span>
                  </div>
                </div>
                <a
                  href="https://github.com/LukasPresti/my-app-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eo-circle-cta eo-circle-cta-sm"
                >
                  <span className="eo-circle-icon" aria-hidden="true">
                    ↗
                  </span>
                  <span>VIEW CODE</span>
                </a>
              </article>

              <article className="eo-glass-card eo-project-card">
                <div>
                  <span className="eo-tag eo-tag-gold">
                    02 · Cloud Microservice
                  </span>
                  <h3>EdgeCalc Service</h3>
                  <p>
                    Containerized API microservice deployed on an Ubuntu VPS
                    behind Traefik with automated Let&apos;s Encrypt TLS and
                    isolated Docker networking.
                  </p>
                  <div className="eo-tag-row">
                    <span className="eo-tag">Docker</span>
                    <span className="eo-tag">Traefik SSL</span>
                    <span className="eo-tag">Ubuntu VPS</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
                  <a
                    href="https://calc.blandbred.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eo-circle-cta eo-circle-cta-sm"
                  >
                    <span className="eo-circle-icon" aria-hidden="true">
                      ↗
                    </span>
                    <span>LIVE APP</span>
                  </a>
                  <a
                    href="https://github.com/LukasPresti/my-server-studio2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eo-ghost-link"
                  >
                    REPO ↗
                  </a>
                </div>
              </article>

              <article className="eo-glass-card eo-project-card">
                <div>
                  <span className="eo-tag eo-tag-gold">
                    03 · Automated Delivery
                  </span>
                  <h3>Zero-Downtime CI Gate</h3>
                  <p>
                    GitHub Actions pipeline enforcing lint, TypeScript,
                    Playwright WCAG accessibility audits, production container
                    smoke tests, and rollback tags.
                  </p>
                  <div className="eo-tag-row">
                    <span className="eo-tag">GitHub Actions</span>
                    <span className="eo-tag">Playwright</span>
                    <span className="eo-tag">Axe WCAG</span>
                  </div>
                </div>
                <a
                  href="https://github.com/LukasPresti/IS373/actions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eo-circle-cta eo-circle-cta-sm"
                >
                  <span className="eo-circle-icon" aria-hidden="true">
                    ↗
                  </span>
                  <span>LIVE CI RUNS</span>
                </a>
              </article>
            </div>
          </div>

          <div className="eo-footer-wrap">
            <button
              type="button"
              className="eo-ghost-link"
              style={{ border: "none", background: "transparent" }}
              onClick={() => jumpTo(0)}
            >
              ↑ BACK TO TOP
            </button>

            <div className="eo-inline-footer">
              <div>
                <strong>Lukas Presti</strong> · Forward Deployed AI &amp;
                Full-Stack Engineering (NJIT &apos;27)
              </div>
              <div className="eo-ghost-links">
                <Link href="/rag" className="eo-ghost-link">
                  OnboardIQ AI
                </Link>
                <Link href="/work/individual-final" className="eo-ghost-link">
                  Records
                </Link>
                <a
                  href="https://github.com/LukasPresti"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eo-ghost-link"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://linkedin.com/in/lukaspresti"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eo-ghost-link"
                >
                  LinkedIn ↗
                </a>
                <a href="#resume" className="eo-ghost-link">
                  Resume
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
