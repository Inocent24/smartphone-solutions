"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type RefObject } from "react";

// three.js is large: the chunk is only requested after first paint, once the browser is idle.
const DuoPhone = dynamic(() => import("./DuoPhone"), { ssr: false });

type Props = { scrollRef: RefObject<HTMLElement | null>; label: string; posterSrc: string; className?: string };

export function HeroPhone({ scrollRef, label, posterSrc, className }: Props) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const start = () => setGo(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 300);
    return () => window.clearTimeout(id);
  }, []);

  if (!go) {
    return (
      <div className={className} role="img" aria-label={label}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={posterSrc} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} onError={(e) => (e.currentTarget.style.display = "none")} />
      </div>
    );
  }
  return <DuoPhone scrollRef={scrollRef} label={label} posterSrc={posterSrc} className={className} />;
}
