import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/simulator", "/share/", "/account/", "/auth/"],
    },
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL || "https://simulator.aeternova.id"}/sitemap.xml`,
  };
}
