import Image from 'next/image';
import Link from 'next/link';
import { BUSINESS } from '@/lib/catalog';
import styles from './hub.module.css';

export default function HubPage() {
  return (
    <main className={styles.hub}>
      <header className={styles.topbar}>
        <div className={styles.brandMark}>
          <Image
            src="/assets/logos/logo-horizontal-dark.png"
            alt={BUSINESS.name}
            fill
            sizes="160px"
            priority
            style={{ objectFit: 'contain', objectPosition: 'left center' }}
          />
        </div>
        <a
          href={`https://wa.me/${BUSINESS.phone}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.waLink}
        >
          WhatsApp Atelier ↗
        </a>
      </header>

      <section className={styles.hero}>
        <p className={styles.eyebrow}>Next.js Redesign Previews · Mobile-First</p>
        <h1 className={styles.title}>
          Two Ways to Experience<br />
          <em>Tailored by Akonwaa.</em>
        </h1>
        <p className={styles.lead}>
          Both concepts are built with responsive AVIF/WebP image optimization, face-locked editorial photography, and direct WhatsApp ordering in GHS, USD, and GBP.
        </p>
      </section>

      <section className={styles.grid} aria-label="Storefront versions">
        <article className={`${styles.card} ${styles.lightCard}`}>
          <div className={styles.mediaWrap}>
            <Image
              src="/assets/editorial/hero-atelier-duo.jpg"
              alt="Tailored by Akonwaa V1 Runway Depth Storefront preview"
              fill
              priority
              quality={85}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ objectFit: 'cover', objectPosition: '66% 16%' }}
            />
            <span className={styles.badge}>Version 1 · Runway Depth</span>
          </div>
          <div className={styles.cardBody}>
            <h2 className={styles.cardTitle}>Runway Depth Lookbook &amp; Storefront</h2>
            <p className={styles.cardDesc}>
              Touch-swipeable receding runway showcase paired with a synced look &amp; fabric rail, 9-look filterable catalog, His &amp; Hers builder, yardage calculator, reviews, and bespoke fitting modal.
            </p>
            <Link href="/v1" className={styles.ctaBtn}>
              Open V1 Runway Storefront →
            </Link>
          </div>
        </article>

        <article className={`${styles.card} ${styles.darkCard}`}>
          <div className={styles.mediaWrap}>
            <Image
              src="/assets/editorial/look-his-hers-charcoal.jpg"
              alt="Tailored by Akonwaa V2 3D Accra Atelier Gallery preview"
              fill
              priority
              quality={85}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
            />
            <span className={styles.badge}>Version 2 · 3D Walk-In</span>
          </div>
          <div className={styles.cardBody}>
            <h2 className={styles.cardTitle}>3D Curved Accra Atelier Gallery</h2>
            <p className={styles.cardDesc}>
              Interactive Three.js curved couture hall with warm bronze frames, dynamic currency plaques, tap-to-focus portrait glides, full bespoke piece configurator, and WhatsApp bag checkout.
            </p>
            <Link href="/v2" className={styles.ctaBtn}>
              Walk the 3D Atelier (V2) →
            </Link>
          </div>
        </article>
      </section>

      <footer className={styles.footerNote}>
        <span>{BUSINESS.address} · {BUSINESS.displayPhone}</span>
        <span>Brand Palette: #F5F5F5 · #1A1A1A · #2A2A2A · #8B7355</span>
      </footer>
    </main>
  );
}
