import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Signed-in areas redirect to login anyway; keeping crawlers out saves crawl budget.
// /auth is not blocked here: those pages carry a noindex tag, which crawlers must be able to read.
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/student",
        "/alumni",
        "/faculty",
        "/investor",
        "/organisation",
        "/notifications",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
