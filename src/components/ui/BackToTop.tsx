"use client";

import { useEffect, useState } from "react";

/** Back to the top (owner, 2026-11-23: on every page of every project). Square REPAIRS-green button with a white arrow and a black ring (.btn / .btn-ring), bottom-right, shown after
 *  one screen of scrolling; violet on hover (chip unchanged), violet ring on keyboard focus (owner, 2026-11-28); the light box-shadow gap keeps it readable over dark sections. Smooth scroll unless reduced motion. */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to the top"
      tabIndex={shown ? 0 : -1}
      className={`fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-none btn btn-ring shadow-[0_0_0_3px_var(--ground),0_8px_24px_rgba(11,18,21,0.25)] transition-[opacity,transform,background-color,color] duration-200 ease-out motion-reduce:transition-none md:bottom-8 md:right-8 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <span aria-hidden className="btn-chip h-8 w-8">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}
