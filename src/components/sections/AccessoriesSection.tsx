import Link from "next/link";
import { content, waLink } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

// Cards are photo only (owner's call, 2026-11-14): no visible words. The whole card is the WhatsApp order link,
// and its name comes from aria-label so screen readers still hear the category.
export function AccessoriesSection() {
  const p = content.accessories;
  const featured = p.featured.flatMap((name) => p.categories.filter((c) => c.category === name));
  return (
    <section id="accessories" className="frame relative z-10 -mt-10 rounded-t-[40px] bg-[#E3EBE6] pb-[var(--gap-half)] pt-[calc(var(--gap-half)*1.4)]">
      <FadeIn>
        <h2 className="h2-display hero-heading">{p.heading}</h2>
      </FadeIn>
      <ul className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:gap-4 lg:grid-cols-4">
        {featured.map((cat, i) => {
          const href = waLink(cat.whatsapp);
          const img = p.categoryPhotos[cat.category];
          return (
            <FadeIn as="li" key={cat.category} delay={i * 0.06}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={`${cat.category}: ${p.ctaLabel}`}
                className="group block aspect-[4/5] overflow-hidden rounded-[28px] transition-transform duration-150 ease-out active:scale-[0.98] bg-[#E3EBE6] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#047857]"
              >
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element -- static asset, sized by the card
                  <img
                    src={img.src}
                    alt=""
                    width={img.w}
                    height={img.h}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.04]"
                  />
                )}
              </a>
            </FadeIn>
          );
        })}
      </ul>
      <div className="mt-8 md:mt-10">
        <Link
          href="/accessories"
          className="btn-ring t-small inline-flex min-h-12 items-center rounded-none bg-[#8F00FF] px-8 py-3 font-medium text-[#F7F9F8] transition-[background-color,color,transform] duration-150 hover:bg-[#6A00BF] hover:text-[#F7F9F8] active:bg-[#6A00BF] active:scale-[0.97]"
        >
          {p.allLabel}
        </Link>
      </div>
    </section>
  );
}
