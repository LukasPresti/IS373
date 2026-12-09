"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname();

  const navItems = [
    { href: "/", label: "Portfolio", live: false, accent: false },
    { href: "/rag", label: "OnboardIQ AI", live: true, accent: false },
    {
      href: "/#group-work",
      label: "Group Project",
      live: false,
      accent: true,
    },
  ];

  return (
    <header className="tp-navbar">
      <Link className="tp-brand" href="/" aria-label="Lukas Presti home">
        <span className="tp-monogram" aria-hidden="true">
          LP
        </span>
        <span>Lukas Presti</span>
      </Link>

      <nav className="tp-nav-links" aria-label="Main navigation">
        {navItems.map((item) => {
          const isCurrent =
            item.href === "/"
              ? path === "/"
              : !item.href.includes("#") &&
                (path === item.href || path.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className="tp-nav-link"
              aria-current={isCurrent ? "page" : undefined}
              onClick={(e) => {
                if (path === "/" && item.href === "/#group-work") {
                  e.preventDefault();
                  window.dispatchEvent(
                    new CustomEvent("deck-jump", { detail: 1 }),
                  );
                } else if (path === "/" && item.href === "/") {
                  e.preventDefault();
                  window.dispatchEvent(
                    new CustomEvent("deck-jump", { detail: 0 }),
                  );
                }
              }}
              style={
                item.accent
                  ? {
                      background: "var(--secondary)",
                      color: "var(--primary)",
                      border: "1px solid var(--border)",
                      fontWeight: 800,
                    }
                  : undefined
              }
            >
              {item.live && <span className="tp-live-dot" aria-hidden="true" />}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
