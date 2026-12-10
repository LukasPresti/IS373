"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function HomeAtmosphere() {
  const path = usePathname();
  const isHome = path === "/";
  const artRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        const el = artRef.current;
        if (!el) return;
        el.style.willChange = "transform";
        el.style.transform = `translate3d(0, -${idx * 4}%, 0) scale(1.09)`;

        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          if (artRef.current) artRef.current.style.willChange = "auto";
        }, 980);
      });
    };

    window.addEventListener("deck-slide-change", onSlideChange);
    return () => {
      window.removeEventListener("deck-slide-change", onSlideChange);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isHome]);

  if (!isHome) return null;

  return (
    <div className="eo-backdrop" aria-hidden="true">
      <div
        ref={artRef}
        className="eo-backdrop-art"
        style={{ transform: "translate3d(0, 0, 0) scale(1.09)" }}
      >
        <Image
          src="/images/hero-monolith.jpg"
          alt=""
          fill
          priority
          quality={82}
          sizes="100vw"
          style={{
            objectFit: "cover",
            objectPosition: "66% center",
          }}
        />
      </div>
      <div className="eo-backdrop-scrim" />
    </div>
  );
}
