import Link from "next/link";
import { content, waLink } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

// one colour per card; titles are Charcoal only on Porcelain, because Charcoal is unreadable on the darker cards
const CARD_STYLES = [
  { card: "bg-[#3A0CA3] text-[#F8F7F4]", title: "", link: "" },
  { card: "bg-[#6A00FA] text-[#F8F7F4]", title: "", link: "" },
  { card: "bg-[#E4E1D8] text-[#3A0CA3]", title: "text-[#232629]", link: "text-[#6A00FA]" },
  { card: "bg-[#232629] text-[#F8F7F4]", title: "", link: "" },
];

export function ProductsSection() {
  const p = content.products;
  const featured = p.featured.flatMap((name) => p.categories.filter((c) => c.category === name));
  return (
    <section id="products" className="frame relative z-10 -mt-10 rounded-t-[40px] bg-[#F8F7F4] pb-[var(--gap-half)] pt-[calc(var(--gap-half)*1.4)]">
      <FadeIn>
        <h2 className="h2-display hero-heading">{p.heading}</h2>
      </FadeIn>
      <ul className="mt-10 grid auto-rows-fr gap-3 sm:grid-cols-2 md:mt-14 md:gap-4 lg:grid-cols-4">
        {featured.map((cat, i) => {
          const href = waLink(cat.whatsapp);
          const style = CARD_STYLES[i % CARD_STYLES.length];
          return (
            <FadeIn as="li" key={cat.category} delay={0.05} className={`flex flex-col gap-3 rounded-[28px] p-6 md:p-8 ${style.card}`}>
              <h3 className={`t-title font-medium ${style.title}`}>{cat.category}</h3>
              <p className={`t-body ${style.title}`}>{cat.items.join(", ")}</p>
              {/* pushed to the bottom so prices and links line up across a row */}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-4">
                <p className="t-body font-medium">{p.placeholderNote}</p>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={`t-small inline-flex min-h-11 items-center whitespace-nowrap font-medium underline underline-offset-4 transition-opacity duration-200 hover:opacity-70 ${style.link}`}
                >
                  {p.ctaLabel}
                </a>
              </div>
            </FadeIn>
          );
        })}
      </ul>
      <div className="mt-8 md:mt-10">
        <Link
          href="/products"
          className="t-small inline-flex min-h-12 items-center rounded-full bg-[#3A0CA3] px-8 py-3 font-medium text-[#F8F7F4] transition-[opacity,transform] duration-150 hover:opacity-85 active:scale-[0.97]"
        >
          {p.allLabel}
        </Link>
      </div>
    </section>
  );
}
