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
          Four Ways to Experience<br />
          <em>Tailored by Akonwaa.</em>
        </h1>
        <p className={styles.lead}>
          Every concept shares the official Tailored by Akonwaa brand palette, face-locked AVIF/WebP photography, shared Atelier Bag, and direct WhatsApp ordering in GHS, USD, and GBP.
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
            <span className={styles.badge}>Version 1 · Runway + Thread</span>
          </div>
          <div className={styles.cardBody}>
            <h2 className={styles.cardTitle}>Runway Depth + Bronze Thread</h2>
            <p className={styles.cardDesc}>
              Touch-swipeable receding runway paired with a scrolling warm-bronze needle-and-thread line stitching between every section, 9-look catalog, His &amp; Hers builder, and yardage calculator.
            </p>
            <Link href="/v1" className={styles.ctaBtn}>
              Open V1 Runway + Thread →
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
              Interactive Three.js curved couture hall with warm bronze frames, dynamic currency plaques, tap-to-focus portrait glides, bespoke piece configurator, and WhatsApp bag checkout.
            </p>
            <Link href="/v2" className={styles.ctaBtn}>
              Walk the 3D Atelier (V2) →
            </Link>
          </div>
        </article>

        <article className={`${styles.card} ${styles.darkCard}`}>
          <div className={styles.mediaWrap}>
            <Image
              src="/assets/editorial/look-olive-capelet.jpg"
              alt="Tailored by Akonwaa V3 Liquid-Silk Editorial Atelier preview"
              fill
              quality={85}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
            />
            <span className={styles.badge}>Version 3 · Liquid Silk</span>
          </div>
          <div className={styles.cardBody}>
            <h2 className={styles.cardTitle}>Liquid-Silk Editorial Atelier</h2>
            <p className={styles.cardDesc}>
              Full-color WebGL2 silk-ripple displacement over 3 couture portraits (staggered tactile zigzag on mobile where finger touch melts the fabric), drafting guides, and 3 switchable triptych sets.
            </p>
            <Link href="/v3" className={styles.ctaBtn}>
              Open V3 Liquid Silk →
            </Link>
          </div>
        </article>

        <article className={`${styles.card} ${styles.lightCard}`}>
          <div className={styles.mediaWrap}>
            <Image
              src="/assets/editorial/look-apricot-suit.jpg"
              alt="Tailored by Akonwaa V4 Infinite Draggable Lookbook Wall preview"
              fill
              quality={85}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
            />
            <span className={styles.badge}>Version 4 · Lookbook Wall</span>
          </div>
          <div className={styles.cardBody}>
            <h2 className={styles.cardTitle}>Infinite Draggable Lookbook Wall</h2>
            <p className={styles.cardDesc}>
              Three endless swipeable ribbons with throw momentum and category highlighting. Tap any look to fly it open into a bespoke configurator sheet with custom measurements and instant WhatsApp booking.
            </p>
            <Link href="/v4" className={styles.ctaBtn}>
              Open V4 Lookbook Wall →
            </Link>
          </div>
        </article>
      </section>

      <aside className={styles.bonusNote} aria-label="Future studio walk-in concept">
        <span className={styles.bonusTag}>Bonus Ready · V5</span>
        <div>
          <strong>Real Sowutuom Studio Walk-In:</strong> Once Hannabel films a steady 10–15 second smartphone walkthrough entering her Sowutuom studio, we can drop that clip right into a 5th scroll-scrubbed walk-in preview.
        </div>
      </aside>

      <footer className={styles.footerNote}>
        <span>{BUSINESS.address} · {BUSINESS.displayPhone}</span>
        <span>Brand Palette: #F5F5F5 · #E2DFDA · #1A1A1A · #2A2A2A · #8B7355</span>
      </footer>
    </main>
  );
}
