import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { BUSINESS, JOURNAL_POSTS, REVIEWS } from '@/lib/catalog';
import styles from '@/components/pages/pages.module.css';

export const metadata: Metadata = {
  title: 'Editorial Lookbook & Reviews — Tailored by Akonwaa',
  description:
    'Explore editorial looks, real client reviews across Accra and London, and styling guides from Hannabel Akonwaa Mensah.'
};

export default function LookbookPage() {
  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>Editorial Gallery &amp; Journal</p>
            <h1 className={styles.pageTitle}>
              The TBA <em>Lookbook</em>
            </h1>
            <p className={styles.pageLead}>
              Explore how Tailored by Akonwaa pairs structured couture cuts, bold African prints, and satin finishes across real client moments.
            </p>
          </div>
          <Link href="/gallery" className={styles.btnPrimary}>
            Walk the 3D Gallery →
          </Link>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.inner}>
          <div className={styles.lookSplit}>
            <Link href="/tailoring" className={`${styles.editorialTile} ${styles.editorialTall}`}>
              <Image
                src="/assets/editorial/look-olive-capelet.jpg"
                alt="Olive Pearl-Capelet Midi Dress"
                fill
                priority
                quality={85}
                sizes="(max-width: 1080px) 100vw, 50vw"
                style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
              />
              <div className={styles.tileLabel}>
                <h3>Occasionwear</h3>
                <span>Explore Tailoring →</span>
              </div>
            </Link>

            <div className={styles.lookRight}>
              <Link href="/his-and-hers" className={styles.editorialTile}>
                <Image
                  src="/assets/editorial/hero-his-hers.jpg"
                  alt="His and Hers Coordinated African-Print Set"
                  fill
                  quality={85}
                  sizes="(max-width: 1080px) 100vw, 50vw"
                  style={{ objectFit: 'cover', objectPosition: '62% 16%' }}
                />
                <div className={styles.tileLabel}>
                  <h3>His &amp; Hers</h3>
                  <span>Couple Studio →</span>
                </div>
              </Link>

              <div className={styles.lookBottomPair}>
                <Link href="/tailoring" className={styles.editorialTile}>
                  <Image
                    src="/assets/editorial/look-teal-corset.jpg"
                    alt="Teal Pearl-Beaded Lace Corset Set"
                    fill
                    quality={82}
                    sizes="(max-width: 820px) 100vw, 25vw"
                    style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
                  />
                  <div className={styles.tileLabel}>
                    <h3>Corsets</h3>
                    <span>Made to Order</span>
                  </div>
                </Link>
                <Link href="/fabrics" className={styles.editorialTile}>
                  <Image
                    src="/assets/editorial/look-chocolate-satin.jpg"
                    alt="Chocolate Duchess Satin & Print Midi Dress"
                    fill
                    quality={82}
                    sizes="(max-width: 820px) 100vw, 25vw"
                    style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
                  />
                  <div className={styles.tileLabel}>
                    <h3>Textiles</h3>
                    <span>Shop Fabrics</span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.toolbar}>
            <div>
              <p className={styles.eyebrow}>Client Notes</p>
              <h2 className={styles.sectionTitle}>Worn in Accra &amp; Worldwide</h2>
            </div>
            <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className={styles.btnOutline}>
              Instagram @tailoredbyakonwaa ↗
            </a>
          </div>

          <div className={styles.grid4}>
            {REVIEWS.map((r) => (
              <article key={r.author} className={styles.infoCard}>
                <div style={{ color: '#8B7355', letterSpacing: '0.14em', fontSize: 13 }} aria-label="5 out of 5 stars">
                  ★★★★★
                </div>
                <blockquote style={{ margin: 0, fontSize: 14, lineHeight: 1.6, flex: 1 }}>“{r.quote}”</blockquote>
                <div style={{ paddingTop: 10 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{r.author}</div>
                  <div style={{ fontSize: 11.5, color: '#6B573F' }}>{r.meta}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="journal" className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.inner}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <p className={styles.eyebrow}>Stories &amp; Guides</p>
            <h2 className={styles.sectionTitle}>Atelier Journal</h2>
            <div className={styles.divider}>
              <span className={styles.dividerIcon}>
                <Image src="/assets/logos/logo-icon-bronze.png" alt="" fill sizes="26px" style={{ objectFit: 'contain' }} />
              </span>
            </div>
          </div>

          <div className={styles.grid3}>
            {JOURNAL_POSTS.map((post) => (
              <article key={post.title} className={styles.card}>
                <div className={`${styles.media} ${styles.mediaFabric}`} style={{ cursor: 'default' }}>
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    quality={80}
                    sizes="(max-width: 820px) 100vw, 33vw"
                    style={{ objectFit: 'cover', objectPosition: post.objectPosition }}
                  />
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cat}>{post.date}</p>
                  <h3 className={styles.cardTitle} style={{ fontSize: 22 }}>
                    {post.title}
                  </h3>
                  <p className={styles.cardDesc}>{post.excerpt}</p>
                  <div style={{ marginTop: 'auto' }}>
                    <Link href={post.href} className={styles.btnOutline} style={{ width: '100%' }}>
                      {post.ctaLabel}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
