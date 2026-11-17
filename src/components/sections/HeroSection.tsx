import { content, extraPhotos, type Photo } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";
import { SiteNav } from "@/components/ui/SiteNav";

// Owner's product photos (Desktop/products) fill every tile: photo only, no words.
const ph = content.accessories.photos;
const PHOTOS = {
  chargers: ph.Chargers,
  cables: ph.Cables,
  cases: ph.Cases,
  protectors: ph.Protectors,
  earbuds: ph.AirPods,
  laptop: ph["Laptop charger"],
  kit: extraPhotos.chargerKit,
  headphones: ph.Headphones,
  macbook: extraPhotos.macbookCharger,
  earbudsBlack: extraPhotos.earbudsBlack,
  chargerIphone: extraPhotos.chargerIphone,
  chargerWhite: extraPhotos.chargerWhite,
} satisfies Record<string, Photo>;

type Tile = keyof typeof PHOTOS;

// Two columns (owner's call, 2026-11-14) of product photos.
// Each column is rendered twice so the -50% scroll loops without a seam.
const COLUMNS: { cls: string; tiles: Tile[] }[] = [
  { cls: "c1", tiles: ["cases", "headphones", "earbuds", "chargerIphone", "chargers"] },
  { cls: "c2", tiles: ["cables", "macbook", "protectors", "kit", "earbudsBlack", "chargerWhite", "laptop"] },
];

function TileView({ tile }: { tile: Tile }) {
  return (
    <div className="m-cell m-photo">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, decorative */}
        <img src={PHOTOS[tile].src} alt="" decoding="async" />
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
              {/* the last line ("repairs") is raspberry pink like the button arrow; large type keeps it readable */}
              <span
                style={{
                  animationDelay: `${0.15 + i * 0.07}s`,
                  ...(i === hero.headingLines.length - 1 ? { color: "#E25098" } : {}),
                }}
              >
                {/* "&" takes the emerald of the Contact button */}
                {line.split("&").map((part, j) =>
                  j === 0 ? part : (
                    <span key={j}>
                      <span style={{ color: "#047857" }}>&amp;</span>
                      {part}
                    </span>
                  ),
                )}
              </span>
            </span>
          ))}
        </h1>
        <p className="t-body hero-rise" style={{ animationDelay: "0.4s" }}>
          {hero.tagline}
        </p>
        <div className="hero-acts hero-rise" style={{ animationDelay: "0.5s" }}>
          <ContactButton label={hero.contactLabel} href={hero.contactHref} />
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
