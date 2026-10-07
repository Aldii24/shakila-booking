export const companyUrl = "https://shakilagrup.com";
export const glampingSiteUrl = "https://glamping.shakilagrup.com";
export const jeepSiteUrl = "https://jeep.shakilagrup.com";

export const company = {
  name: "Shakila Grup",
  url: companyUrl,
  email: "business@shakilagrup.com",
  foundingDate: "2024-09",
  established: "September 2024",
  locality: "Magelang",
  region: "Central Java",
  country: "Indonesia",
  countryCode: "ID",
  tourismArea: "Nepal van Java / Dusun Butuh",
  industry: "Hospitality & Travel",
  description:
    "Shakila Grup is a hospitality and tourism company established in September 2024 in Magelang, Central Java, Indonesia, operating Shakila Glamping, Shakila Homestay, Shakila Jeep and Shakila Resto & Cafe around Nepal van Java.",
} as const;

export const companyIdentityLine = `${company.name} · ${company.industry} · Established ${company.established} · ${company.locality}, ${company.region}, ${company.country}`;

export const officialChannels = [
  { name: "Shakila Glamping", href: `${glampingSiteUrl}/#glamping`, label: "glamping.shakilagrup.com" },
  { name: "Shakila Homestay", href: `${glampingSiteUrl}/#homestay`, label: "glamping.shakilagrup.com" },
  { name: "Shakila Jeep", href: jeepSiteUrl, label: "jeep.shakilagrup.com" },
  { name: "Instagram Shakila Glamping", href: "https://www.instagram.com/shakila.glamping/", label: "@shakila.glamping" },
  { name: "Instagram Shakila Jeep", href: "https://www.instagram.com/shakila.jeep/", label: "@shakila.jeep" },
] as const;

const organizationId = `${companyUrl}/#organization`;

const address = {
  "@type": "PostalAddress",
  addressLocality: company.locality,
  addressRegion: company.region,
  addressCountry: company.countryCode,
};

export const companyJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: company.name,
      url: companyUrl,
      logo: `${companyUrl}/shakila-logo-transparent-clean.png`,
      description: company.description,
      foundingDate: company.foundingDate,
      email: company.email,
      address,
      areaServed: "Nepal van Java, Dusun Butuh, Magelang, Central Java, Indonesia",
      subOrganization: [
        {
          "@type": "LodgingBusiness",
          name: "Shakila Glamping",
          url: glampingSiteUrl,
          address,
          sameAs: ["https://www.instagram.com/shakila.glamping/"],
          parentOrganization: { "@id": organizationId },
        },
        {
          "@type": "LodgingBusiness",
          name: "Shakila Homestay",
          url: `${glampingSiteUrl}/#homestay`,
          address,
          parentOrganization: { "@id": organizationId },
        },
        {
          "@type": "LocalBusiness",
          name: "Shakila Jeep",
          url: jeepSiteUrl,
          address,
          sameAs: ["https://www.instagram.com/shakila.jeep/"],
          parentOrganization: { "@id": organizationId },
        },
        {
          "@type": "Restaurant",
          name: "Shakila Resto & Cafe",
          address,
          parentOrganization: { "@id": organizationId },
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${companyUrl}/#website`,
      name: company.name,
      url: companyUrl,
      inLanguage: ["id-ID", "en"],
      publisher: { "@id": organizationId },
    },
  ],
};

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
