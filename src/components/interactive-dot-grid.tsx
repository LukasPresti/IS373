"use client";

import { useEffect, useRef } from "react";

export function InteractiveDotGrid() {
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = highlightRef.current;
    if (!el) return;

    let targetX = -9999;
    let targetY = -9999;
    let lastDrawnX = -9999;
    let lastDrawnY = -9999;

    const updateMask = () => {
      rafRef.current = null;
      if (targetX === lastDrawnX && targetY === lastDrawnY) return;
      lastDrawnX = targetX;
      lastDrawnY = targetY;

      if (targetX < -1000) {
        el.style.opacity = "0";
        return;
      }

      const mask = `radial-gradient(230px circle at ${targetX}px ${targetY}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 42%, transparent 100%)`;
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
      el.style.opacity = "1";
    };

    const handleMove = (e: PointerEvent) => {
      const rx = Math.round(e.clientX);
      const ry = Math.round(e.clientY);
      if (rx === targetX && ry === targetY) return;
      targetX = rx;
      targetY = ry;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updateMask);
      }
    };

    const handleLeave = () => {
      targetX = -9999;
      targetY = -9999;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updateMask);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div className="tp-dot-backdrop" aria-hidden="true">
      <div className="tp-dot-layer-base" />
      <div ref={highlightRef} className="tp-dot-layer-active" />
    </div>
  );
}
