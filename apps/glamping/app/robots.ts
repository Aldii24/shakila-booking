import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { companyUrl, glampingSiteUrl } from "@/lib/company";
import { isGroupHost } from "@/lib/site-hosts";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const groupHost = isGroupHost(await headers());
  const siteUrl = groupHost ? companyUrl : glampingSiteUrl;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Payment and confirmation pages are per-booking and token-gated.
      disallow: groupHost ? undefined : ["/booking/payment", "/booking/success"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
