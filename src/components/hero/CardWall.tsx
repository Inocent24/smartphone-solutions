"use client";

import { useEffect, useRef } from "react";
import { content } from "@/content";

/*
 * The motion of docs/reference/Promo-02.mp4, rebuilt in CSS 3D with the shop's own content. One 16s loop:
 * a single card -> cards unspool onto a curved wall -> slow drift -> push in on one card -> whip back ->
 * gather into a tilted fan -> back to the single card. The viewer stands inside the curve, so side cards look closer.
 */
const LOOP = 16;
type Key = readonly [time: number, value: number];

const smooth = (x: number) => x * x * x * (x * (6 * x - 15) + 10);

function track(keys: readonly Key[], t: number) {
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1] = keys[i];
    if (t <= t1) return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}

type CardData = { name?: string; part?: { src: string } };

const { board, cells, plateau } = content.parts;
const names = content.services.items.map((s) => s.name);
// 14 cards; index 7 is the push-in card, so it has to be the most detailed picture.
const CARDS: CardData[] = [
  { name: names[0] },
  { part: board },
  { name: names[1] },
  { name: names[2] },
  { part: cells },
  { name: names[3] },
  { name: names[4] },
  { part: plateau },
  { name: names[5] },
  { name: content.products.categories[0].category }, // product names sit on light cards: Charcoal fails on Ultra Violet
  { name: names[6] },
  { name: names[7] },
  { name: content.products.categories[2].category },
  { name: names[8] },
];
const N = CARDS.length;
const FOCUS = 7;

const SPREAD: readonly Key[] = [[0, 0], [1, 0], [3.2, 1], [11.6, 1], [13, 0], [LOOP, 0]];
const ROT: readonly Key[] = [[0, 0], [1, 0], [3.2, 2], [7, 4.6], [8.5, FOCUS], [10.2, FOCUS + 0.05], [13, N], [LOOP, N]];
const FAN: readonly Key[] = [[0, 0], [11.8, 0], [13, 1], [14.8, 1], [15.8, 0], [LOOP, 0]];

export function CardWall({ className = "" }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let P = 900; // perspective, also the wall's resting radius
    let cardW = 240;
    let step = 0.3;
    let zoomMax = 3;

    const draw = (time: number) => {
      const spread = track(SPREAD, time);
      const rot = track(ROT, time);
      const fan = track(FAN, time);
      const zoom = track([[0, 0.72], [1, 0.72], [3.2, 1], [7, 1], [8.5, zoomMax], [10.2, zoomMax * 1.05], [11.6, 1], [13, 0.85], [15, 0.85], [LOOP, 0.72]], time);
      const R = P / zoom;
      CARDS.forEach((_, i) => {
        const el = cardRefs.current[i];
        if (!el) return;
        const u = ((((i - rot + N / 2) % N) + N) % N) - N / 2; // wrapped distance from the front card, in cards
        const angle = u * step * spread;
        const fanU = Math.min(Math.max(u, 0), 5); // cards behind the front one fan out to the right; the rest stay hidden under it
        const x = fanU * cardW * 0.16 * fan - cardW * 0.4 * fan;
        const tilt = (fanU * 2.4 - 8) * fan;
        el.style.transform = `translateZ(${P}px) rotateY(${angle}rad) translateZ(${-R}px) translateX(${x}px) rotateZ(${tilt}deg)`;
        el.style.zIndex = String(100 - Math.round(Math.abs(u) * 2));
        el.style.visibility = Math.abs(angle) > 1.25 ? "hidden" : "visible";
      });
    };

    let last = -1;
    const measure = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      cardW = Math.min(H * 0.62 * 0.78, W * 0.46);
      const cardH = cardW / 0.78;
      P = Math.max(W * 0.62, 420);
      step = 2 * Math.atan((cardW + 14) / 2 / P);
      zoomMax = Math.max(W / cardW, H / cardH) * 1.04;
      stage.style.perspective = `${P}px`;
      stage.style.setProperty("--card-w", `${cardW}px`);
      if (last >= 0) draw(last);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    // Reduced motion: one still frame of the wall, no loop.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      last = 5;
      draw(last);
      stage.style.opacity = "1";
      return () => ro.disconnect();
    }

    let raf = 0;
    let start = 0;
    let onScreen = true;
    const frame = (now: number) => {
      if (!start) start = now;
      last = ((now - start) / 1000) % LOOP;
      draw(last);
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (onScreen && !document.hidden) {
        start = performance.now() - Math.max(last, 0) * 1000; // resume where it stopped
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(stage);
    document.addEventListener("visibilitychange", run);
    stage.style.opacity = "1";
    run();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  return (
    <div ref={stageRef} aria-hidden className={`relative overflow-hidden opacity-0 transition-opacity duration-500 ${className}`}>
      {CARDS.map((card, i) => {
        // alternate surfaces so neighbours stay distinct on the Porcelain ground
        const light = card.part !== undefined || i % 3 === 0;
        return (
          <div
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className={`absolute left-1/2 top-1/2 flex items-end overflow-hidden rounded-2xl ${light ? "bg-[#E4E1D8] text-[#232629]" : "bg-[#6A00FA] text-[#F8F7F4]"}`}
            style={{
              width: "var(--card-w, 240px)",
              aspectRatio: "0.78",
              marginLeft: "calc(var(--card-w, 240px) / -2)",
              marginTop: "calc(var(--card-w, 240px) / -1.56)",
              padding: "calc(var(--card-w, 240px) * 0.08)",
              fontSize: "calc(var(--card-w, 240px) * 0.125)",
              lineHeight: 1.15,
              backfaceVisibility: "hidden",
            }}
          >
            {card.part ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, decorative
              <img src={card.part.src} alt="" decoding="async" className="absolute inset-0 m-auto max-h-[80%] max-w-[86%] object-contain" />
            ) : (
              <span className="font-medium">{card.name}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
