import type { MetadataRoute } from "next";
import { siteUrl } from "@/content";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    // A sitemap URL must be absolute, so it is only listed once siteUrl is set in content.ts.
    ...(siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
