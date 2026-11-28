import type { Metadata } from "next";
import { content, siteUrl } from "@/content";
import { SiteNav } from "@/components/ui/SiteNav";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { ContactFooter } from "@/components/sections/ContactFooter";

export const metadata: Metadata = {
  title: content.accessories.allHeading,
  description: content.meta.accessoriesDescription,
  ...(siteUrl ? { alternates: { canonical: "/accessories" } } : {}),
  openGraph: { title: content.accessories.allHeading, description: content.meta.accessoriesDescription },
};

/** The shop: its title, then the category bar and photo grids (ShopGrid). */
export default function AccessoriesPage() {
  const p = content.accessories;
  return (
    <main className="bg-[#F7F9F8] text-[#0B1215]" style={{ overflowX: "clip" }}>
      <div className="frame">
        <SiteNav base="/" />
        <h1 id="main" tabIndex={-1} className="h2-display mt-8 md:mt-12">{p.allHeading}</h1>
      </div>
      <div className="mt-6 md:mt-10">
        <ShopGrid />
      </div>
      <ContactFooter />
    </main>
  );
}
