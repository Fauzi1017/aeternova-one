import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/examples", "/docs"].map((p) => ({
    url: `${process.env.NEXT_PUBLIC_APP_URL || "https://simulator.aeternova.id"}${p}`,
  }));
}
