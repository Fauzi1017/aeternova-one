import type { MetadataRoute } from "next";
import { site, articles, projects } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/solar-energy",
    "/custom-iot",
    "/projects",
    "/about",
    "/insights",
    "/contact",
    "/privacy-policy",
    ...articles.map((a) => `/insights/${a.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
  ].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly",
    priority: path ? 0.7 : 1,
  }));
}
