import type { MetadataRoute } from "next";

import { hasDatabase } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/archive`, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  if (!hasDatabase()) return staticPages;

  const { listArchiveBriefings } = await import("@/lib/data/briefings");
  const briefings = await listArchiveBriefings();

  const briefingPages: MetadataRoute.Sitemap = briefings.map((b) => ({
    url: `${baseUrl}/archive?filter=${b.briefingDate}`,
    lastModified: new Date(b.briefingDate),
    changeFrequency: "never" as const,
    priority: 0.5,
  }));

  return [...staticPages, ...briefingPages];
}
