import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

/** Two owner-supplied promo photos side by side, straight after the hero (replaced the marquee, 2026-11-14). */
export function PromoSection() {
  return (
    <section aria-label="Featured" className="frame section-pad bg-[#fafcfe]">
      {/* section background is the photos' own #fafcfe, so the tiles blend into it Apple-style (owner, 2026-11-28).
          It is a light section: no on-dark, and no rounded top (a 40px corner over the near-identical #f7f9f8 page would be invisible). */}
      {/* desktop (md+): the two tiles span the full .frame width as a 2-column grid, 6:5 photos on matching #fafcfe white,
          so no strips are left at the sides (owner, 2026-11-28). */}
      {/* phones: an Apple-style swipe row (user, 2026-11-17; bigger cards and edge-to-edge bleed, user request 2026-11-28).
          Cards are 88vw wide; the scroller takes negative margins equal to the .frame gutter (--m) and the same padding back,
          so the row reaches the right screen edge and scrolls under the left gutter, while scroll-padding-left snaps the
          first card to the page's text edge and the right padding lets the last card snap fully into view.
          Tablets and laptops (md+) reset all of that and use the full-width two-column grid. */}
      <div className="-mx-[var(--m)] flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-[var(--m)] px-[var(--m)] pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:scroll-pl-0 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
        {content.promo.photos.map((img, i) => (
          <FadeIn key={img.src} delay={i * 0.1} y={30} className="w-[88vw] shrink-0 snap-start md:w-auto">
            <a
              href={img.href}
              target={img.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              aria-label={`${img.label}. ${img.alt}`}
              className="group block overflow-hidden rounded-[28px] bg-[#fafcfe] transition-transform duration-150 ease-out active:scale-[0.98] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#047857]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
              <img
                src={img.src}
                alt=""
                width={img.w}
                height={img.h}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover md:aspect-[6/5] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.03]"
              />
            </a>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
