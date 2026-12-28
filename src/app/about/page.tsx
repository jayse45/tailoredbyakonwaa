import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { BUSINESS } from '@/lib/catalog';
import styles from '@/components/pages/pages.module.css';

export const metadata: Metadata = {
  title: 'About & Studio — Tailored by Akonwaa',
  description:
    'Founded by Hannabel Akonwaa Mensah in Roman Hills, Sowutuom, Accra. Learn our 3-step bespoke process, custom measurement guide, and worldwide DHL delivery.'
};

export default function AboutPage() {
  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>Our Craft &amp; Studio</p>
            <h1 className={styles.pageTitle}>
              About <em>Tailored by Akonwaa</em>
            </h1>
            <p className={styles.pageLead}>
              Founded by {BUSINESS.founder} in Sowutuom, Accra—a fashion designer&apos;s tailoring label dedicated to architectural fit, fine African textiles, and effortless WhatsApp care.
            </p>
          </div>
          <Link href="/book" className={styles.btnPrimary}>
            Book a Fitting →
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`${styles.inner} ${styles.grid2}`}>
          <div className={styles.infoCard}>
            <p className={styles.cat}>Our Mission</p>
            <h2 className={styles.cardTitle}>Architectural, Made-to-Measure Craft</h2>
            <p className={styles.cardDesc} style={{ margin: 0 }}>
              To craft architectural, made-to-measure garments and curate fine African textiles for style-conscious clients in Accra and the diaspora—combining couture construction with personal, effortless service.
            </p>
          </div>
          <div className={styles.infoCard}>
            <p className={styles.cat}>Our Vision &amp; Values</p>
            <h2 className={styles.cardTitle}>Precision Fit · Heritage · Quiet Luxury</h2>
            <p className={styles.cardDesc} style={{ margin: 0 }}>
              To become West Africa&apos;s most trusted contemporary bespoke tailoring house, celebrated globally for precision fit, heritage prints, and timeless modern silhouettes built with personal care.
            </p>
          </div>
        </div>
      </section>

      <section id="process" className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.inner}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <p className={styles.eyebrow}>Atelier Process</p>
            <h2 className={styles.sectionTitle}>Three Steps to Your Custom Fit</h2>
            <div className={styles.divider}>
              <span className={styles.dividerIcon}>
                <Image src="/assets/logos/logo-icon-bronze.png" alt="" fill sizes="26px" style={{ objectFit: 'contain' }} />
              </span>
            </div>
          </div>

          <div className={styles.grid3}>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>01</div>
              <h3 className={styles.cardTitle}>Select Style or Textile</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Pick any silhouette from our Tailoring catalog, customize a His &amp; Hers pairing, or shop yards from our curated Fabrics vault.
              </p>
            </div>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>02</div>
              <h3 className={styles.cardTitle}>Fit &amp; Measurements via WhatsApp</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Send your brief directly to Hannabel ({BUSINESS.displayPhone}) to schedule an in-studio fitting or share custom inches from abroad. A 50% deposit locks your monthly bespoke slot.
              </p>
            </div>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>03</div>
              <h3 className={styles.cardTitle}>Sewn in 7–14 Days</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Cut, boned, lined, and pressed inside our Accra studio—includes 1 complimentary in-studio fitting &amp; adjustment before pickup, plus Accra dispatch or tracked international DHL courier.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="measurements" className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.toolbar}>
            <div>
              <p className={styles.eyebrow}>Diaspora &amp; Local Sizing</p>
              <h2 className={styles.sectionTitle}>How to Take Custom Measurements</h2>
            </div>
            <Link href="/book?sizing=custom" className={styles.btnPrimary}>
              Submit Measurements Now →
            </Link>
          </div>

          <div className={styles.grid4}>
            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>1. Bust</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Measure around the fullest part of your bust keeping the tape level across your back—do not pull tight.
              </p>
            </div>
            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>2. Natural Waist</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Measure around the narrowest part of your torso (about 1–2 inches above the navel) while relaxed.
              </p>
            </div>
            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>3. Full Hips</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Stand with feet together and measure around the widest point of your hips and seat.
              </p>
            </div>
            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>4. Shoulder to Hem</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Measure from the top of your shoulder down over the bust to your desired midi or floor-length hem.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="studio" className={`${styles.section} ${styles.sectionDark}`}>
        <div className={`${styles.inner} ${styles.spotlightGrid}`} id="delivery">
          <div className={styles.spotlightMedia}>
            <Image
              src="/assets/editorial/look-apricot-suit.jpg"
              alt="Apricot pinstripe bespoke executive suit tailored in Sowutuom, Accra"
              fill
              quality={85}
              sizes="(max-width: 1080px) 100vw, 44vw"
              style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
            />
          </div>

          <div>
            <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>Studio Locator &amp; Delivery</p>
            <h2 className={styles.sectionTitle} style={{ color: '#F5F5F5' }}>
              Roman Hills, Sowutuom — Accra
            </h2>
            <p style={{ color: 'rgba(245,245,245,0.78)', fontSize: 15, lineHeight: 1.65, margin: '0 0 24px' }}>
              Private fittings are available Monday through Saturday by appointment at our Roman Hills studio in Sowutuom, Accra. Same-day dispatch within Greater Accra, regional parcel delivery across Ghana, and tracked DHL Express to the UK, US, Canada, and Europe.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a
                href={`https://wa.me/${BUSINESS.phone}?text=Hello%20Tailored%20by%20Akonwaa%2C%20I%20would%20like%20directions%20or%20to%20book%20a%20Sowutuom%20studio%20appointment.`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.btnLight}
              >
                Message Studio on WhatsApp →
              </a>
              <Link href="/gallery" className={styles.btnOutlineLight}>
                Walk the 3D Atelier
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
