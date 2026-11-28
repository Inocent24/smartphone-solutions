"use client";

import { useState } from "react";
import { content, categorySlug, formatPrice } from "@/content";

const ALL = "All";

/**
 * The shop: a sticky row of category buttons (thumb-sized, scrolls sideways on phones) over one photo grid per
 * category. Without script every category shows, so nothing is hidden. Each item shows its photo and name, plus its price once one is set.
 */
export function ShopGrid() {
  const p = content.accessories;
  const [active, setActive] = useState<string>(ALL);
  const tabs = [ALL, ...p.categories.map((c) => c.category)];
  const shown = active === ALL ? p.categories : p.categories.filter((c) => c.category === active);

  return (
    <div className="pb-[var(--gap-half)]">
      {/* sticky so the categories stay one tap away while scrolling a long list */}
      <div className="sticky top-0 z-20 bg-[#F7F9F8] py-3">
        <div role="toolbar" aria-label="Accessory categories" className="frame flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => {
            const on = t === active;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(t)}
                className={`t-small min-h-11 shrink-0 whitespace-nowrap px-4 font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${
                  on ? "bg-[#0B1215] text-[#F7F9F8]" : "bg-[#E3EBE6] text-[#0B1215] hover:bg-[#E25098] hover:text-[#0B1215]"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* laptops: categories share rows (3+ items take a full row, 1-2 items take half) so no row is half empty */}
      <div className="frame mt-6 flex flex-col gap-14 md:mt-10 md:gap-20 lg:grid lg:grid-cols-12 lg:gap-x-4 lg:gap-y-20">
        {shown.map((cat) => {
          const n = cat.items.length;
          // laptops: every tile is a quarter of the page wide (impeccable critique, 2026-11-15) — 3+ items take a full row
          // of four; 1-2 items take half a row as two quarter-width columns, so two small categories share a row
          const full = n >= 3 || shown.length === 1;
          const span = full ? "lg:col-span-12" : "lg:col-span-6";
          const cols = full ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-2";
          return (
            <section key={cat.category} id={categorySlug(cat.category)} aria-labelledby={`cat-${cat.category}`} className={`scroll-mt-24 ${span}`}>
              <h2 id={`cat-${cat.category}`} className="t-title font-medium">
                {cat.category}
              </h2>
              <ul className={`mt-5 grid gap-x-3 gap-y-8 md:mt-6 md:gap-x-4 ${cols}`}>
                {cat.items.map((name) => {
                  const img = p.photos[name];
                  const price = p.prices[name];
                  return (
                    // every item uses the same tile, single items included (impeccable critique, 2026-11-15)
                    <li key={name} className="flex flex-col">
                      {img ? (
                        <div className="aspect-square overflow-hidden rounded-[20px] bg-neutral-100">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                          <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        </div>
                      ) : (
                        // photos fill their tile edge to edge, like the home page cards. No photo yet: a white tile with the item's name in it, never a stand-in picture
                        // (was a dark charcoal block that read as a placeholder; impeccable critique, 2026-11-15)
                        <div className="flex aspect-square items-center justify-center rounded-[20px] bg-white p-4 text-center md:p-6">
                          <span aria-hidden className="text-[clamp(1.125rem,2vw,1.75rem)] font-black uppercase leading-[0.95] tracking-[-0.02em] text-[#232629]">
                            {name}
                          </span>
                        </div>
                      )}
                      {/* name, then the price once the owner sets one in the local dashboard (2026-11-17); no order button (owner's call, 2026-11-14) */}
                      <h3 className="t-body mt-3 font-medium leading-snug">{name}</h3>
                      {price !== undefined && <p className="t-small mt-1 font-medium text-[#047857]">{formatPrice(price)}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
