import type { MetadataRoute } from "next";

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  // /api is disallowed so crawlers never hit /api/go (lead redirects).
  // AdsBot-Google gets its own rule — it ignores the generic "*" group.
  const disallow = ["/api/", "/dashboard", "/design", "/ar/design"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: "AdsBot-Google", allow: "/", disallow },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
