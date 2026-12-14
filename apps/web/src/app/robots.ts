import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/bag", "/checkout", "/account", "/order/", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
