import Image from 'next/image';
import Link from 'next/link';
import { BUSINESS } from '@/lib/catalog';
import styles from './site.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerWatermark} aria-hidden="true">
        <Image
          src="/assets/logos/logo-icon-bronze.png"
          alt=""
          fill
          sizes="240px"
          style={{ objectFit: 'contain' }}
        />
      </div>

      <div className={styles.footerInner}>
        <div>
          <div className={styles.footerLogo}>
            <Image
              src="/assets/logos/logo-stacked-light.png"
              alt={BUSINESS.name}
              fill
              sizes="116px"
              style={{ objectFit: 'contain', objectPosition: 'left center' }}
            />
          </div>
          <p className={styles.footerBrandCopy}>
            A fashion designer&apos;s bespoke tailoring label crafting architectural occasionwear, executive suiting, His &amp; Hers sets, and curated African textiles.
          </p>
        </div>

        <div className={styles.footerCol}>
          <h4>Collections</h4>
          <ul>
            <li><Link href="/tailoring">Bespoke Tailoring</Link></li>
            <li><Link href="/fabrics">Fabrics by the Yard</Link></li>
            <li><Link href="/his-and-hers">His &amp; Hers Studio</Link></li>
            <li><Link href="/gallery">3D Walk-In Gallery</Link></li>
          </ul>
        </div>

        <div className={styles.footerCol}>
          <h4>The Atelier</h4>
          <ul>
            <li><Link href="/lookbook">Lookbook &amp; Reviews</Link></li>
            <li><Link href="/about">About &amp; Studio</Link></li>
            <li><Link href="/about#measurements">Measurement Guide</Link></li>
            <li><Link href="/book">Book Custom Fitting</Link></li>
          </ul>
        </div>

        <div className={styles.footerCol}>
          <h4>Direct Concierge</h4>
          <ul>
            <li>Roman Hills, Sowutuom · Accra</li>
            <li>Mon–Sat · By Appointment</li>
            <li>
              <a href={`https://wa.me/${BUSINESS.phone}`} target="_blank" rel="noopener noreferrer">
                WhatsApp: {BUSINESS.displayPhone}
              </a>
            </li>
            <li>
              <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer">
                Instagram: @tailoredbyakonwaa
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>© 2026 {BUSINESS.name} · {BUSINESS.founder}</span>
        <span>Greater Accra Dispatch · Worldwide DHL Express</span>
      </div>
    </footer>
  );
}
