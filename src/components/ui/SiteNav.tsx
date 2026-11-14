"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";

/** Floating header card: name, links and the same Contact us button as the hero (address and review links live in the footer, top strip removed 2026-11-14). Below 1024px the links move into a Menu panel. `base` is "/" on pages other than home, so the section links lead back to it. */
export function SiteNav({ base = "" }: { base?: "" | "/" }) {
  const { hero, nav, services } = content;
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
      <div className="site-row">
        <Link href={base ? "/" : "#top"} className="site-logo">
          {hero.brand}
        </Link>
        <nav aria-label="Main navigation" className="site-links">
          {nav.map((l) =>
            l.href === "#services" ? (
              // Services: hovering (or tabbing into) it opens a panel listing every service, by group
              <div key={l.href} className="site-drop">
                <Link href={`${base}${l.href}`}>{l.label}</Link>
                <div className="site-drop-panel">
                  <div className="site-drop-card">
                    {services.groups.map((g) => (
                      <div key={g.id}>
                        <Link href={`/services#${g.id}`} className="site-drop-group">
                          {g.name}
                        </Link>
                        <ul>
                          {g.items.map((item) => (
                            <li key={item}>
                              <Link href={`/services#${g.id}`}>{item}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={l.href} href={`${base}${l.href}`}>
                {l.label}
              </Link>
            ),
          )}
        </nav>
        {/* same button as the hero (WhatsApp); outside .site-links so the plain-link hover colour doesn't apply */}
        <div className="hidden lg:block">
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
