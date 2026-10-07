import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { accommodationGroups } from "@/lib/accommodation-media";
import { bundleCatalog } from "@/lib/bundle-catalog";
import { companyUrl, glampingSiteUrl } from "@/lib/company";
import { isGroupHost } from "@/lib/site-hosts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isGroupHost(await headers())) {
    return [
      { url: `${companyUrl}/`, changeFrequency: "monthly", priority: 1 },
      { url: `${companyUrl}/company`, changeFrequency: "monthly", priority: 0.8 },
    ];
  }

  return [
    { url: `${glampingSiteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${glampingSiteUrl}/availability`, changeFrequency: "daily", priority: 0.8 },
    ...accommodationGroups.flatMap((group) =>
      group.slugs.map((slug) => ({ url: `${glampingSiteUrl}/stay/${slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ),
    ...bundleCatalog.map((item) => ({ url: `${glampingSiteUrl}/bundles/${item.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${glampingSiteUrl}/booking/check`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
