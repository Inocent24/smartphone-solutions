import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import { content, siteUrl } from "@/content";
import { BackToTop } from "@/components/ui/BackToTop";
import "./globals.css";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title: content.meta.title,
  description: content.meta.description,
  openGraph: {
    type: "website",
    siteName: content.hero.brand,
    title: content.meta.title,
    description: content.meta.description,
  },
  // the large card shows opengraph-image.png (the logo on white) when the link is shared
  twitter: { card: "summary_large_image", title: content.meta.title, description: content.meta.description },
};

// Structured data for search engines. Only facts already on the page (content.ts); no phone, hours or prices,
// because the PRD does not confirm them. Generic LocalBusiness on purpose: the shop does not sell phones.
const c = content.contact;
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: content.hero.brand,
  description: content.meta.description,
  ...(siteUrl ? { url: siteUrl } : {}),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Kariakoo Complex",
    addressLocality: "Salima",
    addressCountry: "MW",
  },
  hasMap: c.mapsHref,
  paymentAccepted: c.payments.join(", "),
  makesOffer: content.services.items.map((s) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: s.name, description: s.description },
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={kanit.variable} suppressHydrationWarning>
      <head>
        {/* marks the page as script-enabled before first paint; without it the fade-in content stays visible (see FadeIn) */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      {/* Browser extensions such as Grammarly add attributes to body before React loads. */}
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
