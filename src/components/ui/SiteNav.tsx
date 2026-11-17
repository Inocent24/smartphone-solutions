"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { content, categorySlug } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";

/** Floating header card: name, links and the same Contact us button as the hero (address and review links live in the footer, top strip removed 2026-11-14). Below 1024px the links move into a Menu panel. `base` is "/" on pages other than home, so the section links lead back to it. */
export function SiteNav({ base = "" }: { base?: "" | "/" }) {
  const { hero, nav, services, accessories } = content;
  const menus: Record<string, { label: string; href: string }[]> = {
    "#services": services.groups.map((g) => ({ label: g.name, href: `/services#${g.id}` })),
    "#accessories": accessories.categories.map((c) => ({ label: c.category, href: `/accessories#${categorySlug(c.category)}` })),
  };
  // "you are here": the nav entry for the current page (impeccable critique, 2026-11-15). The home page counts as Home.
  const pathname = usePathname();
  const current = pathname?.startsWith("/services") ? "#services" : pathname?.startsWith("/accessories") ? "#accessories" : pathname === "/" ? "#top" : null;
  const here = (href: string) => (href === current ? ({ "aria-current": "page" } as const) : {});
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
          {/* SIM-card logo with the gold chip (2026-11-17); the alt text keeps the shop's name for screen readers and search */}
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src="/brand/logo.svg" alt={hero.brand} width={952} height={232} />
        </Link>
        <nav aria-label="Main navigation" className="site-links">
          {nav.map((l) => {
            const menu = menus[l.href];
            if (!menu) {
              return (
                <Link key={l.href} href={`${base}${l.href}`} {...here(l.href)}>
                  {l.label}
                </Link>
              );
            }
            // Services and Accessories: hovering (or tabbing into) the link opens a short list of the main groups
            return (
              <div key={l.href} className="site-drop">
                <Link href={`${base}${l.href}`} {...here(l.href)}>
                  {l.label}
                </Link>
                <div className="site-drop-panel">
                  <ul className="site-drop-card">
                    {menu.map((m) => (
                      <li key={m.href}>
                        <Link href={m.href}>{m.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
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
            <Link key={l.href} href={`${base}${l.href}`} onClick={() => setOpen(false)} {...here(l.href)}>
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
