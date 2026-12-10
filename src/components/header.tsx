"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Portfolio", slideIndex: 0 },
  { href: "/rag", label: "OnboardIQ AI", live: true },
  { href: "/#group-work", label: "Group Project", slideIndex: 1 },
];

export function Header() {
  const path = usePathname();
  const isHome = path === "/";
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isHome) return;

    const onSlideChange = (e: Event) => {
      const idx = (e as CustomEvent<number>).detail;
      if (typeof idx !== "number") return;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        navItems.forEach((item, i) => {
          const el = linkRefs.current[i];
          if (!el || typeof item.slideIndex !== "number") return;
          const active =
            idx === item.slideIndex || (item.slideIndex === 0 && idx === 2);
          el.setAttribute("data-active", active ? "true" : "false");
          if (active) {
            el.setAttribute("aria-current", "page");
          } else {
            el.removeAttribute("aria-current");
          }
        });
      });
    };

    window.addEventListener("deck-slide-change", onSlideChange);
    return () => {
      window.removeEventListener("deck-slide-change", onSlideChange);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isHome]);

  return (
    <header className={isHome ? "eo-navbar" : "tp-navbar"}>
      <Link
        className={isHome ? "eo-brand" : "tp-brand"}
        href="/"
        aria-label="Lukas Presti home"
        onClick={(e) => {
          if (isHome) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent("deck-jump", { detail: 0 }));
          }
        }}
      >
        <span
          className={isHome ? "eo-brand-mark" : "tp-monogram"}
          aria-hidden="true"
        >
          LP
        </span>
        <span>Lukas Presti</span>
      </Link>

      <nav
        className={isHome ? "eo-nav-links" : "tp-nav-links"}
        aria-label="Main navigation"
      >
        {navItems.map((item, idx) => {
          const isCurrent = isHome
            ? item.slideIndex === 0
            : !item.href.includes("#") &&
              (path === item.href || path.startsWith(item.href + "/"));

          return (
            <Link
              key={item.href}
              ref={(el) => {
                linkRefs.current[idx] = el;
              }}
              href={item.href}
              className={isHome ? "eo-nav-link" : "tp-nav-link"}
              data-active={isCurrent ? "true" : "false"}
              aria-current={isCurrent ? "page" : undefined}
              onClick={(e) => {
                if (isHome && item.href === "/#group-work") {
                  e.preventDefault();
                  window.dispatchEvent(
                    new CustomEvent("deck-jump", { detail: 1 }),
                  );
                } else if (isHome && item.href === "/") {
                  e.preventDefault();
                  window.dispatchEvent(
                    new CustomEvent("deck-jump", { detail: 0 }),
                  );
                }
              }}
            >
              {item.live && <span className="tp-live-dot" aria-hidden="true" />}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
