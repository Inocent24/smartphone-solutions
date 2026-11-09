import Link from "next/link";
import { content } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";
import { SiteNav } from "@/components/ui/SiteNav";

type Tile = "violet" | "iris" | "stone" | "paper" | "char" | keyof typeof content.parts;

// Three columns of five tiles. Each is rendered twice so the -50% scroll loops without a seam.
const COLUMNS: { cls: string; tiles: Tile[] }[] = [
  { cls: "c1", tiles: ["violet", "board", "plateau", "stone", "cells"] },
  { cls: "c2", tiles: ["iris", "cells", "char", "board", "violet"] },
  { cls: "c3", tiles: ["plateau", "paper", "iris", "cells", "stone"] },
];

function TileView({ tile }: { tile: Tile }) {
  if (tile === "violet" || tile === "iris" || tile === "stone" || tile === "paper" || tile === "char") return <div className={`m-cell m-${tile}`} />;
  return (
    <div className="m-cell m-part">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, decorative */}
      <img src={content.parts[tile].src} alt="" decoding="async" />
    </div>
  );
}

export function HeroSection() {
  const { hero } = content;
  return (
    <section id="top" className="hero">
      <div className="hero-hdr">
        <SiteNav />
      </div>
      <div className="hero-copy">
        <h1 className="hero-title">
          {hero.headingLines.map((line, i) => (
            <span key={line} className="ln">
              <span style={{ animationDelay: `${0.3 + i * 0.085}s` }}>{line}</span>
            </span>
          ))}
        </h1>
        <p className="t-body hero-rise" style={{ animationDelay: "0.75s" }}>
          {hero.tagline}
        </p>
        <div className="hero-acts hero-rise" style={{ animationDelay: "0.9s" }}>
          <ContactButton label={hero.contactLabel} href={hero.contactHref} />
          <Link href="#services" className="hero-link t-small">
            {hero.secondaryLabel}
            <span aria-hidden className="hero-arrow">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
      <div aria-hidden className="hero-grid">
        {COLUMNS.map((col) => (
          <div key={col.cls} className={`m-col ${col.cls}`}>
            {[0, 1].flatMap((copy) => col.tiles.map((t, i) => <TileView key={`${copy}-${i}`} tile={t} />))}
          </div>
        ))}
      </div>
    </section>
  );
}
