"use client";

import { useState } from "react";
import { content, categorySlug } from "@/content";

const ALL = "All";

/**
 * The shop: a sticky row of category buttons (thumb-sized, scrolls sideways on phones) over one photo grid per
 * category. Without script every category shows, so nothing is hidden. Each item shows its photo and name.
 */
export function ShopGrid() {
  const p = content.products;
  const [active, setActive] = useState<string>(ALL);
  const tabs = [ALL, ...p.categories.map((c) => c.category)];
  const shown = active === ALL ? p.categories : p.categories.filter((c) => c.category === active);

  return (
    <div className="pb-[var(--gap-half)]">
      {/* sticky so the categories stay one tap away while scrolling a long list */}
      <div className="sticky top-0 z-20 bg-[#F7F9F8] py-3">
        <div role="toolbar" aria-label="Product categories" className="frame flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
          const single = n === 1;
          const span = n >= 3 || shown.length === 1 ? "lg:col-span-12" : "lg:col-span-6";
          const cols = single ? "grid-cols-1" : n === 2 ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-2" : "grid-cols-2 md:grid-cols-3";
          return (
            <section key={cat.category} id={categorySlug(cat.category)} aria-labelledby={`cat-${cat.category}`} className={`scroll-mt-24 ${span}`}>
              <h2 id={`cat-${cat.category}`} className="t-title font-medium">
                {cat.category}
              </h2>
              <ul className={`mt-5 grid gap-x-3 gap-y-8 md:mt-6 md:gap-x-4 ${cols}`}>
                {cat.items.map((name) => {
                  const img = p.photos[name];
                  return (
                    <li
                      key={name}
                      // one item: a wide tile, photo left and details right, instead of a lone half-width square
                      className={single ? "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4 md:gap-6" : "flex flex-col"}
                    >
                      {img ? (
                        <div className="aspect-square overflow-hidden rounded-[20px] bg-white p-3 md:p-4">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                          <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                        </div>
                      ) : (
                        // no photo yet: the item's name set large on charcoal, never a stand-in picture
                        <div className="flex aspect-square items-end rounded-[20px] bg-[#232629] p-4 md:p-5">
                          <span aria-hidden className="text-[clamp(1.25rem,5vw,2.25rem)] font-black uppercase leading-[0.95] tracking-[-0.02em] text-[#F7F9F8]">
                            {name}
                          </span>
                        </div>
                      )}
                      {/* name only (owner's call, 2026-11-14): no price note, no order button */}
                      <h3 className={`font-medium leading-snug ${single ? "t-title" : "t-body mt-3"}`}>{name}</h3>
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
