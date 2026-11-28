"use client";

import { useState, type ReactNode } from "react";

/**
 * The hero photo grid with a pause/play button (WCAG 2.2.2). The columns also pause on hover and keyboard focus (CSS).
 * An explicit choice wins over hover: data-paused="true" holds them, "false" keeps them running even under the pointer.
 */
export function HeroPhotos({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState<boolean | null>(null);
  const isPaused = paused === true;
  return (
    <div className="hero-grid" data-paused={paused === null ? undefined : String(paused)}>
      <div aria-hidden className="hero-cols">
        {children}
      </div>
      <button
        type="button"
        className="hero-pause"
        aria-pressed={isPaused}
        aria-label={isPaused ? "Play photo animation" : "Pause photo animation"}
        onClick={() => setPaused(!isPaused)}
      >
        <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          {isPaused ? <path d="M8 5v14l11-7z" /> : <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}
        </svg>
      </button>
    </div>
  );
}
