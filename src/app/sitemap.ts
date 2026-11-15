import type { MetadataRoute } from "next";
import { siteUrl } from "@/content";

export const dynamic = "force-static";

const routes = ["/", "/services", "/accessories"];

// Sitemap entries must be absolute URLs, so the list stays empty until siteUrl is set in content.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return routes.map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
