import type { Metadata } from "next";
import { content, siteUrl, type Service } from "@/content";
import { SiteNav } from "@/components/ui/SiteNav";
import { ContactFooter } from "@/components/sections/ContactFooter";

export const metadata: Metadata = {
  title: `All services | ${content.hero.brand}`,
  description: content.meta.servicesDescription,
  ...(siteUrl ? { alternates: { canonical: "/services" } } : {}),
  openGraph: { title: `All services | ${content.hero.brand}`, description: content.meta.servicesDescription },
};

// Each group is its own band, alternating light and dark like the home page. `tile` is one tone step off the band.
const BANDS: Record<string, { band: string; tile: string; dark: boolean }> = {
  repairs: { band: "bg-[#0B1215] text-[#F7F9F8]", tile: "bg-[#1C2428]", dark: true },
  software: { band: "bg-[#F7F9F8] text-[#0B1215]", tile: "bg-[#E3EBE6]", dark: false },
  printing: { band: "bg-[#E3EBE6] text-[#0B1215]", tile: "bg-[#F7F9F8]", dark: false },
  websites: { band: "bg-[#065F46] text-[#F7F9F8]", tile: "bg-[#047857]", dark: true },
};

/**
 * All services, grouped: a sticky bar of jump links (plain anchors, no script), then one band per group with
 * its name on the left and a tile per service on the right (stacked on phones). Prices show only where known.
 */
export default function ServicesPage() {
  const s = content.services;
  const byName = new Map<string, Service>(s.items.map((item) => [item.name, item]));
  const printPhoto = content.promo.photos.find((ph) => ph.src.includes("a3"));
  // a picture of each group's work where one exists; `shape` keeps the photo's own proportions, except repairs,
  // which stays 16:9 on phones but fills the full height of the service list beside it from md up (owner, 2026-11-28)
  const groupPhotos: Record<string, { src: string; alt: string; w: number; h: number; shape: string } | undefined> = {
    repairs: { ...s.photos.repairs, shape: "aspect-[16/9] md:aspect-auto md:h-full" },
    software: { ...s.photos.software, shape: "aspect-square" },
    printing: printPhoto && { ...printPhoto, shape: "aspect-square" },
  };

  return (
    <main className="bg-[#F7F9F8] text-[#0B1215]" style={{ overflowX: "clip" }}>
      <div className="frame">
        <SiteNav base="/" />
        <h1 id="main" tabIndex={-1} className="h2-display mt-8 md:mt-12">{s.allHeading}</h1>
      </div>

      {/* sticky jump bar: thumb-sized, scrolls sideways on phones */}
      <nav aria-label="Service groups" className="sticky top-0 z-20 mt-6 bg-[#F7F9F8] py-3 md:mt-10">
        <div className="frame flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {s.groups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="t-small inline-flex min-h-11 shrink-0 items-center whitespace-nowrap bg-[#E3EBE6] px-4 font-medium transition-[background-color,color,transform] duration-150 ease-out hover:bg-[#E25098] hover:text-[#0B1215] active:scale-[0.97]"
            >
              {g.name}
            </a>
          ))}
        </div>
      </nav>

      {s.groups.map((g) => {
        const look = BANDS[g.id];
        const items = g.items.map((name) => byName.get(name)).filter((x): x is Service => Boolean(x));
        const pic = groupPhotos[g.id];
        return (
          <section
            key={g.id}
            id={g.id}
            aria-labelledby={`${g.id}-title`}
            className={`${look.dark ? "on-dark " : ""}scroll-mt-16 py-[var(--gap-half)] ${look.band}`}
          >
            {/* heading across the top, then the picture beside the services (stacked on phones) */}
            <div className="frame">
              <h2 id={`${g.id}-title`} className="text-[clamp(2.5rem,6vw,4.5rem)] font-black uppercase leading-[0.95] tracking-[-0.02em]">
                {g.name}
              </h2>
            </div>
            <div className="frame mt-6 grid gap-8 md:mt-10 md:grid-cols-12 md:gap-10">
              {/* groups with a picture of their work show it beside the services; the others give the list the full width */}
              {pic && (
                <div className={`md:col-span-4 ${g.id === "printing" ? "hidden md:block" : ""} ${g.id === "repairs" ? "md:h-full" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                  <img
                    src={pic.src}
                    alt={pic.alt}
                    width={pic.w}
                    height={pic.h}
                    loading="lazy"
                    decoding="async"
                    className={`w-full rounded-[20px] object-cover ${pic.shape}`}
                  />
                </div>
              )}
              <ul className={`flex flex-col gap-3 md:gap-4 ${pic ? "md:col-span-8" : "md:col-span-12"}`}>
                {items.map((item) => (
                  <li key={item.name} className={`flex flex-col gap-3 rounded-[20px] p-6 md:flex-row md:items-start md:justify-between md:gap-10 md:p-8 ${look.tile}`}>
                    <div className="flex min-w-0 flex-col gap-2">
                      <h3 className="t-title font-medium">{item.name}</h3>
                      <p className="t-body max-w-xl">{item.description}</p>
                    </div>
                    {item.price && <p className="shrink-0 text-[clamp(1.5rem,3vw,2.25rem)] font-black leading-none tracking-[-0.01em]">{item.price}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
      <ContactFooter />
    </main>
  );
}
