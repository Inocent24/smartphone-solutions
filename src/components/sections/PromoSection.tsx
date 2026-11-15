import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

/** Two owner-supplied promo photos side by side, straight after the hero (replaced the marquee, 2026-11-14). */
export function PromoSection() {
  return (
    <section aria-label="Featured" className="on-dark frame section-pad rounded-t-[40px] bg-[#0B1215]">
      {/* capped at ~490px per photo and centred, so two adverts no longer fill a laptop screen (impeccable critique, 2026-11-15) */}
      <div className="mx-auto grid max-w-[1000px] gap-3 md:grid-cols-2 md:gap-4">
        {content.promo.photos.map((img, i) => (
          <FadeIn key={img.src} delay={i * 0.1} y={30}>
            <a
              href={img.href}
              target={img.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              aria-label={`${img.label}. ${img.alt}`}
              className="group block overflow-hidden rounded-[28px] transition-transform duration-150 ease-out active:scale-[0.98] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#047857]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
              <img
                src={img.src}
                alt=""
                width={img.w}
                height={img.h}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.03]"
              />
            </a>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
