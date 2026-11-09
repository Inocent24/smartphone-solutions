import type { Metadata } from "next";
import { content, siteUrl, waLink } from "@/content";
import { SiteNav } from "@/components/ui/SiteNav";
import { ContactFooter } from "@/components/sections/ContactFooter";

export const metadata: Metadata = {
  title: `All services | ${content.hero.brand}`,
  description: content.meta.servicesDescription,
  ...(siteUrl ? { alternates: { canonical: "/services" } } : {}),
  openGraph: { title: `All services | ${content.hero.brand}`, description: content.meta.servicesDescription },
};

/** Every service as a plain divided list, not cards. */
export default function ServicesPage() {
  const s = content.services;
  return (
    <main className="bg-[#F8F7F4] text-[#3A0CA3]" style={{ overflowX: "clip" }}>
      <div className="frame">
        <SiteNav base="/" />
        <h1 className="h2-display mt-8 md:mt-12">{s.allHeading}</h1>
        <ul className="mt-8 pb-[var(--gap-half)] md:mt-12">
          {s.items.map((item, i) => {
            const href = waLink(item.whatsapp);
            return (
              <li
                key={item.name}
                className="grid gap-4 py-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10 md:py-10"
                style={i > 0 ? { borderTop: "1px solid rgba(58, 12, 163, 0.18)" } : undefined}
              >
                <div className="flex min-w-0 flex-col gap-2">
                  <h2 className="t-title font-medium text-[#232629]">{item.name}</h2>
                  <p className="t-body max-w-2xl">{item.description}</p>
                </div>
                <div className="flex items-center justify-between gap-8 md:justify-end md:gap-12">
                  <p className="t-body min-w-36 font-medium md:text-right">{item.price ?? s.askForQuote}</p>
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="t-small inline-flex min-h-11 items-center whitespace-nowrap font-medium text-[#6A00FA] underline underline-offset-4 transition-opacity duration-200 hover:opacity-70"
                  >
                    {s.ctaLabel}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <ContactFooter />
    </main>
  );
}
