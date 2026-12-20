import type { MetadataRoute } from "next";
import { FEATURES } from "@/lib/marketing-content";
import { siteUrl } from "@/lib/site";

// Public pages only. Dashboards, auth, admin and API routes are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  });

  return [
    page("", 1, "weekly"),
    page("/for-students", 0.9),
    page("/for-alumni", 0.9),
    page("/for-faculty", 0.8),
    page("/for-investors", 0.8),
    page("/for-employers", 0.8),
    page("/for-universities", 0.9),
    page("/features", 0.8),
    ...FEATURES.map((f) => page(`/features/${f.slug}`, 0.7)),
    page("/guide", 0.6),
    page("/about", 0.5),
    page("/faq", 0.6),
    page("/contact", 0.4, "yearly"),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
  ];
}
