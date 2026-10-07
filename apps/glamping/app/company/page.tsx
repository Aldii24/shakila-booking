import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { GroupFooter } from "@/components/group-footer";
import { company, companyIdentityLine, companyJsonLd, companyUrl, officialChannels, serializeJsonLd } from "@/lib/company";
import groupStyles from "../group/page.module.css";
import styles from "./page.module.css";

const adminWhatsapp = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "085148357152";
const whatsappUrl = `https://wa.me/62${adminWhatsapp.replace(/\D/g, "").replace(/^0/, "")}`;
const pageUrl = `${companyUrl}/company`;
const title = "About Shakila Grup | Company Profile";
const description = company.description;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    siteName: company.name,
    title,
    description,
    locale: "en_US",
    alternateLocale: ["id_ID"],
    images: [{ url: `${companyUrl}/media/client/video/glamping-deluxe-poster.webp`, alt: "Shakila Grup di Nepal van Java" }],
  },
  twitter: { card: "summary_large_image", title, description },
};

const facts = [
  { label: "Company", value: company.name },
  { label: "Established", value: company.established },
  { label: "Location", value: `${company.locality}, ${company.region}, ${company.country}` },
  { label: "Tourism area", value: company.tourismArea },
  { label: "Industry", value: company.industry },
] as const;

const businesses = [
  {
    name: "Shakila Glamping",
    text: "Glamping accommodation with Deluxe and Twin Bed options in the mountain landscape of Nepal van Java.",
  },
  {
    name: "Shakila Homestay",
    text: "Homestay rooms with Standard, Superior, and Twin Bed options close to Nepal van Java.",
  },
  {
    name: "Shakila Jeep",
    text: "Local jeep tour packages exploring tourism routes around Nepal van Java and Dusun Butuh.",
  },
  {
    name: "Shakila Resto & Cafe",
    text: "Restaurant and cafe serving food and drinks for guests and visitors around Nepal van Java.",
  },
] as const;

export default function CompanyPage() {
  return (
    <div className={groupStyles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(companyJsonLd) }} />
      <header className={groupStyles.header}>
        <Link className={groupStyles.logo} href="/" aria-label="Beranda Shakila Grup">
          <Image src="/shakila-logo-transparent-clean.png" alt="Logo Shakila Grup" width={176} height={96} priority />
        </Link>
        <nav className={groupStyles.nav} aria-label="Navigasi utama">
          <Link href="/">Beranda</Link>
          <a href="#profile">Profile</a>
          <a href="#platform">Digital Platform</a>
          <a href="#tentang">Bahasa Indonesia</a>
        </nav>
        <a className={groupStyles.contact} href={whatsappUrl} target="_blank" rel="noreferrer">
          <MessageCircle aria-hidden="true" />
          <span>WhatsApp Admin</span>
        </a>
      </header>

      <main>
        <section className={styles.hero} lang="en">
          <p className={groupStyles.kicker}>Company Profile · Profil Perusahaan</p>
          <h1>{company.name}</h1>
          <p>
            Shakila Grup is a hospitality and tourism company established in September 2024 in Magelang, Central
            Java, Indonesia. Based around the Nepal van Java tourism area in Dusun Butuh, Shakila Grup connects
            accommodation, local jeep tour experiences, and hospitality services through one growing digital
            ecosystem.
          </p>
          <p className={styles.identity}>{companyIdentityLine}</p>
          <p>Shakila Grup operates Shakila Glamping, Shakila Homestay, Shakila Jeep, and Shakila Resto &amp; Cafe.</p>
        </section>

        <section className={styles.profile} id="profile" lang="en">
          <div>
            <p className={groupStyles.kicker}>Company information</p>
            <h2>At a glance</h2>
          </div>
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div>
              <dt>Business email</dt>
              <dd>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </dd>
            </div>
            <div>
              <dt>Website</dt>
              <dd>
                <a href={company.url}>{company.url}</a>
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.businesses} lang="en">
          <p className={groupStyles.kicker}>Core businesses</p>
          <h2>What we operate</h2>
          <div className={styles.businessList}>
            {businesses.map((business) => (
              <article key={business.name}>
                <h3>{business.name}</h3>
                <p>{business.text}</p>
              </article>
            ))}
          </div>

          <h3 className={styles.channelsHeading}>Official websites &amp; social accounts</h3>
          <ul className={styles.channels}>
            {officialChannels.map((channel) => (
              <li key={channel.name}>
                <a href={channel.href} target="_blank" rel="noreferrer">
                  <span>{channel.name}</span>
                  <strong>
                    {channel.label} <ArrowUpRight aria-hidden="true" />
                  </strong>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.platform} id="platform" lang="en">
          <p className={groupStyles.kicker}>Digital Platform · In development</p>
          <h2>Building our digital platform</h2>
          <p>
            Shakila Grup is developing a digital platform to make accommodation, jeep tour, restaurant, and
            customer-service experiences easier to access. We are also prototyping AI-assisted customer support and booking assistance
            using Claude.
          </p>
          <p lang="id">
            Shakila Grup sedang mengembangkan platform digital agar pengalaman menginap, tour Jeep, resto, dan
            layanan pelanggan lebih mudah diakses. Kami juga sedang membuat prototipe dukungan pelanggan dan asisten pemesanan
            berbasis AI menggunakan Claude.
          </p>
        </section>

        <section className={styles.indonesian} id="tentang" lang="id">
          <p className={groupStyles.kicker}>Tentang Shakila Grup</p>
          <h2>Profil singkat perusahaan</h2>
          <p>
            Shakila Grup adalah perusahaan perhotelan dan pariwisata yang berdiri pada September 2024 di Magelang,
            Jawa Tengah, Indonesia. Berbasis di kawasan wisata Nepal van Java, Dusun Butuh, Shakila Grup menghubungkan
            akomodasi Glamping dan Homestay, pengalaman tour Jeep lokal, Shakila Resto &amp; Cafe, serta layanan
            perhotelan dalam satu ekosistem digital yang terus berkembang.
          </p>
          <p>
            Untuk kerja sama dan keperluan bisnis, hubungi <a href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
        </section>
      </main>

      <GroupFooter whatsappUrl={whatsappUrl} />
    </div>
  );
}
