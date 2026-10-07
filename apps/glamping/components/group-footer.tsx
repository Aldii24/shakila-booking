import Image from "next/image";
import Link from "next/link";
import { company, companyIdentityLine, glampingSiteUrl, jeepSiteUrl } from "@/lib/company";
import styles from "@/app/group/page.module.css";

export function GroupFooter({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerBrand}>
        <Image src="/shakila-logo-transparent-clean.png" alt="Logo Shakila Grup" width={196} height={107} />
        <p>Penginapan dan perjalanan Jeep di sekitar Nepal van Java.</p>
        <p className={styles.footerIdentity}>
          {companyIdentityLine}
          <br />
          <a href={`mailto:${company.email}`}>{company.email}</a>
        </p>
      </div>
      <div className={styles.footerNav}>
        <div>
          <strong>Bisnis</strong>
          <a href={`${glampingSiteUrl}/#glamping`}>Glamping</a>
          <a href={`${glampingSiteUrl}/#homestay`}>Homestay</a>
          <a href={jeepSiteUrl}>Tour Jeep</a>
          <span>Resto &amp; Cafe</span>
        </div>
        <div>
          <strong>Perusahaan</strong>
          <Link href="/company">Tentang Shakila Grup</Link>
          <a href={`mailto:${company.email}`}>Email Bisnis</a>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp Admin</a>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© 2026 {company.name}. All rights reserved.</span>
        <span>Nepal van Java · Indonesia</span>
      </div>
    </footer>
  );
}
