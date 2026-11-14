import Link from "next/link";
import { content, extraPhotos, type Photo } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";
import { SiteNav } from "@/components/ui/SiteNav";

// Owner's product photos fill the tiles (photo only, no words), between our own 3D part renders.
const ph = content.products.photos;
const PHOTOS = {
  chargers: ph.Chargers,
  cables: ph.Cables,
  cases: ph.Cases,
  protectors: ph.Protectors,
  earbuds: ph["AirPods-compatible earbuds"],
  laptop: ph["Laptop charger"],
  kit: extraPhotos.chargerKit,
} satisfies Record<string, Photo>;

type Tile = keyof typeof PHOTOS | keyof typeof content.parts;

// Three columns of five tiles. Each is rendered twice so the -50% scroll loops without a seam.
const COLUMNS: { cls: string; tiles: Tile[] }[] = [
  { cls: "c1", tiles: ["cases", "board", "earbuds", "kit", "cells"] },
  { cls: "c2", tiles: ["cables", "plateau", "protectors", "laptop", "chargers"] },
  { cls: "c3", tiles: ["laptop", "cells", "cases", "board", "earbuds"] },
];

function TileView({ tile }: { tile: Tile }) {
  if (tile in PHOTOS)
    return (
      <div className="m-cell m-photo">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, decorative */}
        <img src={PHOTOS[tile as keyof typeof PHOTOS].src} alt="" decoding="async" />
      </div>
    );
  const part = content.parts[tile as keyof typeof content.parts];
  return (
    <div className="m-cell m-part">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, decorative */}
      <img src={part.src} alt="" decoding="async" />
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
