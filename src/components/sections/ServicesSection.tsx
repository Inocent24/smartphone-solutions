import Link from "next/link";
import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

// every card is charcoal black with white text (owner's call, 2026-11-14)
const CARD_STYLES = [{ card: "bg-[#232629] text-[#F7F9F8]", title: "", link: "" }];

export function ServicesSection() {
  const s = content.services;
  const featured = s.featured.flatMap((name) => s.items.filter((item) => item.name === name));
  return (
    <section id="services" className="on-dark frame rounded-t-[40px] bg-[#065F46] py-[calc(var(--gap-half)*1.4)] text-[#F7F9F8]">
      <FadeIn>
        <h2 className="h2-display text-[#F7F9F8]!">{s.heading}</h2>
      </FadeIn>
      <ul className="mt-10 grid auto-rows-fr gap-3 sm:grid-cols-2 md:mt-14 md:gap-4 lg:grid-cols-4">
        {featured.map((item, i) => {
          const style = CARD_STYLES[i % CARD_STYLES.length];
          return (
            <FadeIn as="li" key={item.name} delay={i * 0.06} className={`flex flex-col gap-3 rounded-[28px] p-6 md:p-8 ${style.card}`}>
              <h3 className={`t-title font-medium ${style.title}`}>{item.name}</h3>
              <p className="t-body">{item.description}</p>
              {/* pushed to the bottom so prices line up across a row */}
              {item.price && <p className="t-body mt-auto pt-4 font-medium">{item.price}</p>}
            </FadeIn>
          );
        })}
      </ul>
      <div className="mt-8 md:mt-10">
        <Link
          href="/services"
          className="btn-ring btn-ring-alt t-small inline-flex min-h-12 items-center rounded-none bg-[#F7F9F8] px-8 py-3 font-medium text-[#0B1215] transition-[background-color,color,transform] duration-150 hover:bg-[#E25098] hover:text-[#0B1215] active:scale-[0.97]"
        >
          {s.allLabel}
        </Link>
      </div>
    </section>
  );
}
