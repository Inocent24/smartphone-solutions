"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";

/** Floating header card: a strip of real shop details, then name, links and WhatsApp. Below 1024px the links move into a Menu panel. `base` is "/" on pages other than home, so the section links lead back to it. */
export function SiteNav({ base = "" }: { base?: "" | "/" }) {
  const { hero, nav, contact } = content;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header ref={rootRef} className="site-hdr">
      <div className="site-util t-small">
        <a href={contact.mapsHref} target="_blank" rel="noopener noreferrer">
          {contact.address}
        </a>
        <a href={contact.reviewHref} target="_blank" rel="noopener noreferrer">
          {contact.reviewLabel}
        </a>
      </div>
      <div className="site-row">
        <Link href={base ? "/" : "#top"} className="site-logo">
          {hero.brand}
        </Link>
        <nav aria-label="Main navigation" className="site-links">
          {nav.map((l) => (
            <Link key={l.href} href={`${base}${l.href}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="site-cta">
          <ContactButton label={hero.contactLabel} href={hero.contactHref} />
        </div>
        <button type="button" className="site-menu-btn t-small" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)}>
          Menu
        </button>
      </div>
      {open && (
        <div id="site-menu" ref={panelRef} className="site-panel">
          {nav.map((l) => (
            <Link key={l.href} href={`${base}${l.href}`} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <a href={hero.contactHref} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            {hero.contactLabel}
          </a>
        </div>
      )}
    </header>
  );
}
