'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, LOOKS, REVIEWS } from '@/lib/catalog';
import { LiquidSilkHero } from './LiquidSilkHero';
import styles from './home.module.css';

const FEATURED_LOOKS = LOOKS.slice(0, 3);
const FEATURED_FABRICS = FABRICS.slice(0, 3);

export function HomeExperience() {
  const { formatPrice, addToBag, setBagOpen, showToast } = useAtelier();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 820);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <SiteShell headerTheme="dark" transparentTop offsetHeader={false}>
      <LiquidSilkHero />

      <div className={styles.trustBar} aria-label="Atelier guarantees">
        <span>Limited Monthly Bespoke Slots</span>
        <span className={styles.trustSep} aria-hidden="true">·</span>
        <span>50% Deposit Locks Your Date</span>
        <span className={styles.trustSep} aria-hidden="true">·</span>
        <span>Complimentary Pre-Pickup Fitting</span>
        <span className={styles.trustSep} aria-hidden="true">·</span>
        <span>Accra &amp; Worldwide DHL</span>
      </div>

      {/* Signature Tailoring Preview */}
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <div>
              <p className={styles.eyebrow}>Made-to-Order Collection</p>
              <h2 className={styles.title}>
                Signature <em>Tailoring</em>
              </h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href="/tailoring" className={styles.btnPrimary}>
                Explore All 9 Looks →
              </Link>
            </div>
          </div>

          <div className={styles.grid3}>
            {FEATURED_LOOKS.map((look) => (
              <article key={look.id} className={styles.card}>
                <div className={styles.media}>
                  <Image
                    src={look.image}
                    alt={look.alt}
                    fill
                    quality={82}
                    sizes="(max-width: 820px) 100vw, 33vw"
                    style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                  />
                  <span className={styles.chip}>{look.turnaround}</span>
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cat}>{look.categoryLabel}</p>
                  <h3 className={styles.cardTitle}>{look.name}</h3>
                  <div className={styles.price}>From {formatPrice(look.priceGhs)}</div>
                  <div className={styles.cardBtns}>
                    <Link href={`/book?look=${look.id}`} className={styles.btnPrimary}>
                      Book This Fit
                    </Link>
                    <button
                      type="button"
                      className={styles.btnOutline}
                      onClick={() => {
                        addToBag({
                          id: look.id,
                          category: 'tailoring',
                          name: look.name,
                          priceGhs: look.priceGhs,
                          qty: 1,
                          meta: 'Made to Measure',
                          image: look.image
                        });
                        showToast(`Added ${look.name}`);
                        setBagOpen(true);
                      }}
                    >
                      Add to Bag
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Type 2 Integrated Spotlight: 3D Curved Accra Atelier Gallery */}
      <section className={`${styles.section} ${styles.sectionDark}`}>
        <div className={styles.watermark} aria-hidden="true">
          <Image src="/assets/logos/logo-icon-bronze.png" alt="" fill sizes="240px" style={{ objectFit: 'contain' }} />
        </div>
        <div className={`${styles.inner} ${styles.spotlightGrid}`}>
          <div className={styles.pairPhotos}>
            <div className={styles.pairTall}>
              <Image
                src="/assets/editorial/look-his-hers-charcoal.jpg"
                alt="Coordinated Fuchsia and Cobalt His & Hers tailoring in charcoal studio"
                fill
                quality={82}
                sizes="(max-width: 820px) 54vw, 28vw"
                style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
              />
            </div>
            <div className={styles.pairShort}>
              <Image
                src="/assets/editorial/look-batik-menswear.jpg"
                alt="Crimson and Espresso Batik tailored menswear shirt"
                fill
                quality={82}
                sizes="(max-width: 820px) 46vw, 24vw"
                style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
              />
            </div>
          </div>

          <div>
            <p className={`${styles.eyebrow} ${styles.eyebrowDark}`}>Interactive Exhibition</p>
            <h2 className={`${styles.title} ${styles.titleDark}`} style={{ color: '#F5F5F5' }}>
              Walk the <em>3D Atelier</em>
            </h2>
            <p className={`${styles.sub} ${styles.subDark}`} style={{ margin: '14px 0 26px' }}>
              Step inside our curved Accra couture hall to stroll past every portrait in warm bronze frames, tap to focus, switch currencies live, and commission pieces directly into your Atelier Bag.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href="/gallery" className={styles.btnLight}>
                Step Inside the 3D Gallery →
              </Link>
              <Link href="/lookbook" className={styles.btnOutlineLight}>
                View Editorial Lookbook
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Fabrics Vault Preview */}
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <div>
              <p className={styles.eyebrow}>Textile Vault</p>
              <h2 className={styles.title}>
                Fabrics by the <em>Yard</em>
              </h2>
            </div>
            <Link href="/fabrics" className={styles.btnPrimary}>
              Explore All Fabrics →
            </Link>
          </div>

          <div className={styles.grid3}>
            {FEATURED_FABRICS.map((fab) => (
              <article key={fab.id} className={styles.card}>
                <div className={`${styles.media} ${styles.mediaSquare}`}>
                  <Image
                    src={fab.image}
                    alt={fab.name}
                    fill
                    quality={80}
                    sizes="(max-width: 820px) 100vw, 33vw"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cat}>{fab.typeLabel} · {fab.sku}</p>
                  <h3 className={styles.cardTitle}>{fab.name}</h3>
                  <div className={styles.price}>{formatPrice(fab.pricePerYardGhs)} / yd</div>
                  <div className={styles.cardBtns}>
                    <button
                      type="button"
                      className={styles.btnPrimary}
                      onClick={() => {
                        addToBag({
                          id: fab.id,
                          category: 'fabric',
                          name: fab.name,
                          priceGhs: fab.pricePerYardGhs,
                          yards: 4,
                          qty: 4,
                          image: fab.image
                        });
                        showToast(`Added 4 yd ${fab.name}`);
                        setBagOpen(true);
                      }}
                    >
                      Add 4 Yards
                    </button>
                    <Link href={`/book?fabric=${fab.id}`} className={styles.btnOutline}>
                      Tailor This
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* His & Hers Campaign Banner */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.inner}>
          <div className={styles.campaignWrap}>
            <div className={isMobile ? styles.campaignMediaMobile : ''} style={isMobile ? undefined : { position: 'absolute', inset: 0 }}>
              <Image
                src="/assets/editorial/hero-his-hers.jpg"
                alt="Couple wearing coordinated blue, gold, and red African-print His & Hers tailoring"
                fill
                quality={85}
                sizes="(max-width: 820px) 100vw, 92vw"
                style={{ objectFit: 'cover', objectPosition: isMobile ? '66% 14%' : '62% 18%' }}
              />
            </div>
            <div className={styles.campaignOverlay}>
              <p className={`${styles.eyebrow} ${styles.eyebrowDark}`}>Heritage for Two</p>
              <h2 className={`${styles.title} ${styles.titleDark}`} style={{ color: '#F5F5F5', marginBottom: 12 }}>
                His &amp; Hers <em>Bespoke Sets</em>
              </h2>
              <p className={`${styles.sub} ${styles.subDark}`} style={{ marginBottom: 22 }}>
                Coordinated ensembles cut from one shared textile (from {formatPrice(1450)} per couple)—with 1 complimentary Sowutuom fitting before pickup.
              </p>
              <div>
                <Link href="/his-and-hers" className={styles.btnLight}>
                  Build Your Couple Set →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Notes & Studio CTA */}
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <div>
              <p className={styles.eyebrow}>Client Notes</p>
              <h2 className={styles.title}>
                Worn Across <em>Accra &amp; London</em>
              </h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href="/about" className={styles.btnOutline}>
                About &amp; Sizing Guide
              </Link>
              <Link href="/book" className={styles.btnPrimary}>
                Book Fitting →
              </Link>
            </div>
          </div>

          <div className={styles.reviewGrid}>
            {REVIEWS.map((r) => (
              <article key={r.author} className={styles.reviewCard}>
                <div>
                  <div className={styles.stars} aria-label="5 out of 5 stars">★★★★★</div>
                  <blockquote>“{r.quote}”</blockquote>
                </div>
                <div>
                  <div className={styles.reviewAuthor}>{r.author}</div>
                  <div className={styles.reviewMeta}>{r.meta}</div>
                </div>
              </article>
            ))}
          </div>

          <p style={{ margin: '28px 0 0', textAlign: 'center', fontSize: 13.5, color: 'rgba(26,26,26,0.68)' }}>
            Prefer to chat first? Message {BUSINESS.founder} directly on{' '}
            <a
              href={`https://wa.me/${BUSINESS.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', color: '#1A1A1A', fontWeight: 600 }}
            >
              WhatsApp {BUSINESS.displayPhone}
            </a>
            .
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
