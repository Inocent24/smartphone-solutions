"use client";

import { useEffect, useRef } from "react";
import { content } from "@/content";
import { BrandTile } from "@/components/ui/BrandTile";

const PARTS = [content.parts.plateau, content.parts.cells, content.parts.board, content.parts.display, content.parts.spine] as const;
const TILE = "h-[200px] w-[300px] shrink-0 md:h-[270px] md:w-[420px]";

type Item = { kind: "name"; title: string } | { kind: "part"; part: (typeof PARTS)[number] };

/** Name tiles and part-render tiles alternate; every name is a real service or catalogue item. */
function interleave(names: readonly string[], offset: number): Item[] {
  return names.flatMap((title, i): Item[] => [{ kind: "name", title }, { kind: "part", part: PARTS[(i + offset) % PARTS.length] }]);
}

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1 = useRef<HTMLDivElement>(null);
  const row2 = useRef<HTMLDivElement>(null);
  const a = interleave(content.marquee.row1, 0);
  const b = interleave(content.marquee.row2, 2);

  useEffect(() => {
    const update = () => {
      const sec = sectionRef.current;
      if (!sec) return;
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const offset = (window.scrollY - top + window.innerHeight) * 0.3;
      // row 1 drifts right from well off-screen left; row 2 drifts left from the left edge: neither ever shows an empty end
      if (row1.current) row1.current.style.transform = `translateX(${offset - 700}px)`;
      if (row2.current) row2.current.style.transform = `translateX(${-offset}px)`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const row = (list: Item[], ref: React.RefObject<HTMLDivElement | null>, hidden: boolean) => (
    <div ref={ref} className="flex w-max gap-3" style={{ willChange: "transform" }} aria-hidden={hidden || undefined}>
      {list.map((t, i) =>
        t.kind === "name" ? (
          <BrandTile key={i} title={t.title} className={`${TILE} rounded-2xl`} />
        ) : (
          <div key={i} className={`${TILE} flex items-center justify-center rounded-2xl bg-[#EFEDE7] p-6 md:p-8`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.part.src} alt={hidden ? "" : t.part.alt} width={t.part.w} height={t.part.h} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
          </div>
        ),
      )}
    </div>
  );

  return (
    <section ref={sectionRef} aria-label="What we do" className="flex flex-col gap-3 bg-[#F8F7F4] section-pad" style={{ overflow: "hidden" }}>
      {row(a, row1, false)}
      {row(b, row2, true)}
    </section>
  );
}
