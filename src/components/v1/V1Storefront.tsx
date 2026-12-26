'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, HERO_CAMPAIGNS, LookCategory, LOOKS, REVIEWS } from '@/lib/catalog';
import { CURRENCY_ORDER } from '@/lib/whatsapp';
import { BronzeThread } from './BronzeThread';
import { V1Overlays } from './V1Overlays';
import { V1RunwayHero } from './V1RunwayHero';
import styles from './v1.module.css';

const FILTERS: { id: 'all' | LookCategory; label: string }[] = [
  { id: 'all', label: 'All Looks (9)' },
  { id: 'occasion', label: 'Occasionwear' },
  { id: 'corsets', label: 'Corsets & Sets' },
  { id: 'suiting', label: 'Executive Suiting' },
  { id: 'hishers', label: 'His & Hers' },
  { id: 'menswear', label: 'Menswear' }
];

export function V1Storefront() {
  const { currency, setCurrency, formatPrice, bagCount, addToBag } = useAtelier();
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [filter, setFilter] = useState<'all' | LookCategory>('all');
  const [yardsMap, setYardsMap] = useState<Record<string, number>>(() =>
    Object.fromEntries(FABRICS.map((f) => [f.id, 4]))
  );
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'bespoke' | 'hishers'>('bespoke');
  const [initialLookId, setInitialLookId] = useState(LOOKS[0].id);
  const [initialFabricId, setInitialFabricId] = useState(FABRICS[0].id);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    const onResize = () => setIsMobile(window.innerWidth <= 820);
    onScroll();
    onResize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const closeAll = useCallback(() => {
    setBagOpen(false);
    setMenuOpen(false);
    setModalOpen(false);
  }, []);

  const openModal = useCallback((mode: 'bespoke' | 'hishers', lookId?: string, fabricId?: string) => {
    setModalMode(mode);
    if (lookId) setInitialLookId(lookId);
    if (fabricId) setInitialFabricId(fabricId);
    setBagOpen(false);
    setMenuOpen(false);
    setModalOpen(true);
  }, []);

  const filteredLooks = useMemo(
    () => (filter === 'all' ? LOOKS : LOOKS.filter((l) => l.category === filter)),
    [filter]
  );

  return (
    <div className={styles.root}>
      <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
        <a href="#runway" className={styles.brandLink} aria-label={BUSINESS.name}>
          <span className={styles.brandDesktop} style={{ position: 'relative', width: '100%', height: '100%' }}>
            <Image
              src="/assets/logos/logo-horizontal-dark.png"
              alt={BUSINESS.name}
              fill
              priority
              sizes="154px"
              style={{ objectFit: 'contain', objectPosition: 'left center' }}
            />
          </span>
          <span className={styles.brandMobileIcon} style={{ position: 'relative', width: '100%', height: '100%' }}>
            <Image
              src="/assets/logos/logo-icon-dark.png"
              alt={BUSINESS.name}
              fill
              priority
              sizes="32px"
              style={{ objectFit: 'contain', objectPosition: 'center' }}
            />
          </span>
        </a>

        <nav className={styles.nav} aria-label="Primary">
          <a href="#runway">Runway</a>
          <a href="#collections">Collections</a>
          <a href="#hishers">His &amp; Hers</a>
          <a href="#fabrics">Fabrics</a>
          <a href="#atelier">Atelier</a>
        </nav>

        <div className={styles.headerActions}>
          <div className={styles.currencyPill} role="group" aria-label="Currency">
            {CURRENCY_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                className={currency === c ? styles.currencyActive : ''}
                onClick={() => setCurrency(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <Link href="/" className={styles.switchPill}>
            <span className={styles.dot} />
            All 4 Previews
          </Link>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Open Atelier Bag"
            onClick={() => {
              setModalOpen(false);
              setMenuOpen(false);
              setBagOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8h14l1 13H4Z" />
              <path d="M9 10V6a3 3 0 0 1 6 0v4" />
            </svg>
            {bagCount > 0 ? <span className={styles.bagBadge}>{bagCount}</span> : null}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnHeader}`}
            onClick={() => openModal('bespoke', LOOKS[0].id, LOOKS[0].defaultFabricId)}
          >
            Book Fitting
          </button>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      <main ref={mainRef} style={{ position: 'relative' }}>
        <BronzeThread containerRef={mainRef} />
        <V1RunwayHero
          onCommissionLook={(lookId, fabId) => openModal('bespoke', lookId, fabId)}
          onToast={showToast}
          onOpenBag={() => setBagOpen(true)}
        />

        <div className={styles.trustBar} data-thread-stop aria-label="Atelier guarantees">
          <span>7–14 Day Bespoke Craft</span>
          <span className={styles.sep} aria-hidden="true">·</span>
          <span>Zero-Alteration Fit Guarantee</span>
          <span className={styles.sep} aria-hidden="true">·</span>
          <span>Accra Studio &amp; Worldwide DHL</span>
          <span className={styles.sep} aria-hidden="true">·</span>
          <span>Direct WhatsApp Concierge</span>
        </div>

        {/* Campaigns: 16:9 negative-space banners on desktop, unobstructed stacked image+copy on mobile */}
        <section className={styles.campaigns} data-thread-stop aria-label="Featured Campaigns">
          {HERO_CAMPAIGNS.map((camp) => (
            <article
              key={camp.id}
              id={camp.action === 'hishers' ? 'hishers' : undefined}
              className={`${styles.campaignCard} ${camp.mode === 'dark' ? styles.campaignDark : styles.campaignLight}`}
            >
              <div className={styles.campaignMedia}>
                <Image
                  src={camp.image}
                  alt={camp.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 820px) 100vw, 94vw"
                  style={{
                    objectFit: 'cover',
                    objectPosition: isMobile ? camp.mobilePos : camp.desktopPos
                  }}
                />
              </div>
              <div className={styles.campaignOverlay}>
                <p className={styles.eyebrow}>{camp.eyebrow}</p>
                <h2 className={styles.campaignTitle}>
                  {camp.titleLines[0]}
                  <br />
                  <em>{camp.titleLines[1]}</em>
                </h2>
                <p className={styles.campaignCopy}>{camp.copy}</p>
                <div>
                  <button
                    type="button"
                    className={`${styles.btn} ${camp.mode === 'dark' ? styles.btnLight : ''}`}
                    onClick={() => openModal(camp.action)}
                  >
                    {camp.ctaLabel}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Full 9-Look Collection */}
        <section className={styles.section} id="collections" data-thread-stop>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.eyebrow}>The Lookbook</p>
                <h2 className={styles.sectionTitle}>
                  Nine Signature <em>Silhouettes</em>
                </h2>
              </div>
              <p className={styles.sectionSub}>
                Every garment shown is photographed from real Tailored by Akonwaa commissions and customized to your exact measurements or preferred textile.
              </p>
            </div>

            <div className={styles.filterBar} role="tablist" aria-label="Filter collection">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.filterChip} ${filter === f.id ? styles.filterChipActive : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className={styles.lookGrid}>
              {filteredLooks.map((look) => (
                <article key={look.id} className={styles.lookCard}>
                  <div className={`${styles.lookMedia} ${look.darkSurface ? styles.lookMediaDark : ''}`}>
                    <Image
                      src={look.image}
                      alt={look.alt}
                      fill
                      quality={82}
                      sizes="(max-width: 820px) 100vw, (max-width: 1100px) 50vw, 33vw"
                      style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                    />
                    <span className={styles.turnaroundChip}>{look.turnaround}</span>
                  </div>
                  <div className={styles.lookBody}>
                    <p className={styles.lookCat}>{look.categoryLabel}</p>
                    <h3 className={styles.lookName}>{look.name}</h3>
                    <p className={styles.lookDesc}>{look.description}</p>
                    <div className={styles.lookPrice}>{formatPrice(look.priceGhs)}</div>
                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={styles.btn}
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
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnOutline}`}
                        onClick={() => openModal('bespoke', look.id, look.defaultFabricId)}
                      >
                        Custom Fit
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Dark Charcoal Accra Atelier Spotlight */}
        <section className={`${styles.section} ${styles.sectionDark}`} id="atelier" data-thread-stop>
          <div className={styles.atelierWatermark} aria-hidden="true">
            <Image
              src="/assets/logos/logo-icon-bronze.png"
              alt=""
              fill
              sizes="240px"
              style={{ objectFit: 'contain' }}
            />
          </div>
          <div className={`${styles.sectionInner} ${styles.atelierGrid}`} style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.atelierPair}>
              <div className={styles.atelierFrameTall}>
                <Image
                  src="/assets/editorial/look-his-hers-charcoal.jpg"
                  alt="Fuchsia and Cobalt His & Hers coordinated couple tailoring"
                  fill
                  quality={82}
                  sizes="(max-width: 820px) 52vw, 30vw"
                  style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
                />
              </div>
              <div className={styles.atelierFrameShort}>
                <Image
                  src="/assets/editorial/look-batik-menswear.jpg"
                  alt="Crimson and Espresso Batik tailored menswear shirt"
                  fill
                  quality={82}
                  sizes="(max-width: 820px) 46vw, 26vw"
                  style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
                />
              </div>
            </div>

            <div>
              <p className={styles.eyebrow} style={{ color: '#D4C1A9' }}>
                Roman Hills · Sowutuom, Accra
              </p>
              <h2 className={styles.sectionTitle}>
                Couture Fit,
                <br />
                <em>Anywhere You Are.</em>
              </h2>
              <p className={styles.sectionSub} style={{ marginTop: 14 }}>
                Founded by {BUSINESS.founder}, every piece is cut individually from your measurements—whether you walk into our Sowutuom studio or commission from London or New York on WhatsApp.
              </p>

              <div className={styles.stepList}>
                <div className={styles.stepItem}>
                  <span className={styles.stepNum}>01</span>
                  <div>
                    <h3>Select Your Silhouette &amp; Textile</h3>
                    <p>Pick a signature runway look, pair it with our wax prints, duchess satin, or send your own fabric inspiration.</p>
                  </div>
                </div>
                <div className={styles.stepItem}>
                  <span className={styles.stepNum}>02</span>
                  <div>
                    <h3>Share Measurements in 3 Minutes</h3>
                    <p>Book an in-person fitting in Sowutuom or follow our guided WhatsApp measurement checklist with zero guesswork.</p>
                  </div>
                </div>
                <div className={styles.stepItem}>
                  <span className={styles.stepNum}>03</span>
                  <div>
                    <h3>Tailored in 7–14 Days &amp; Shipped</h3>
                    <p>Hand-finished inside and out with breathable linings, delivered across Accra or via tracked DHL Express worldwide.</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a
                  href={`https://wa.me/${BUSINESS.phone}?text=Hello%20Tailored%20by%20Akonwaa%2C%20I%27d%20love%20to%20book%20a%20custom%20fitting.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.btn} ${styles.btnLight}`}
                  style={{ minHeight: 46, padding: '0 24px' }}
                >
                  Chat on WhatsApp →
                </a>
                <Link
                  href="/v2"
                  className={`${styles.btn} ${styles.btnOutlineLight}`}
                  style={{ minHeight: 46, padding: '0 22px' }}
                >
                  Walk the 3D Atelier (V2)
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Fabrics Vault */}
        <section className={styles.section} id="fabrics" data-thread-stop>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.eyebrow}>Textile Vault</p>
                <h2 className={styles.sectionTitle}>
                  Fabrics by the <em>Yard</em>
                </h2>
              </div>
              <p className={styles.sectionSub}>
                Order curated wax prints, heavyweight bridal duchess satin, and ceremonial woven trims on their own—or commission Akonwaa to tailor them directly for you.
              </p>
            </div>

            <div className={styles.fabricGrid}>
              {FABRICS.map((fab) => {
                const yds = yardsMap[fab.id] ?? 4;
                return (
                  <article key={fab.id} className={styles.fabricCard}>
                    <div className={styles.fabricMedia}>
                      <Image
                        src={fab.image}
                        alt={fab.name}
                        fill
                        quality={80}
                        sizes="(max-width: 820px) 100vw, (max-width: 1100px) 50vw, 33vw"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className={styles.fabricBody}>
                      <span className={styles.railKind}>
                        {fab.typeLabel} · {fab.sku}
                      </span>
                      <h3 className={styles.fabricName}>{fab.name}</h3>
                      <p className={styles.fabricComp}>{fab.composition}</p>
                      <div className={styles.yardRow} role="group" aria-label="Select yards">
                        {[2, 4, 6, 8].map((y) => (
                          <button
                            key={y}
                            type="button"
                            className={`${styles.yardBtn} ${yds === y ? styles.yardActive : ''}`}
                            onClick={() => setYardsMap((prev) => ({ ...prev, [fab.id]: y }))}
                          >
                            {y} yd
                          </button>
                        ))}
                      </div>
                      <div className={styles.fabricTotal}>
                        <span>{formatPrice(fab.pricePerYardGhs)} / yd</span>
                        <strong>{formatPrice(yds * fab.pricePerYardGhs)}</strong>
                      </div>
                      <div className={styles.cardActions} style={{ marginTop: 'auto' }}>
                        <button
                          type="button"
                          className={styles.btn}
                          onClick={() => {
                            addToBag({
                              id: fab.id,
                              category: 'fabric',
                              name: fab.name,
                              priceGhs: fab.pricePerYardGhs,
                              yards: yds,
                              qty: yds,
                              image: fab.image
                            });
                            showToast(`Added ${yds} yd ${fab.name}`);
                            setBagOpen(true);
                          }}
                        >
                          Add {yds} Yards
                        </button>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnOutline}`}
                          onClick={() => openModal('bespoke', 'CUSTOM', fab.id)}
                        >
                          Tailor This
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section className={`${styles.section} ${styles.sectionWhite}`} data-thread-stop>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.eyebrow}>Client Notes</p>
                <h2 className={styles.sectionTitle}>
                  Worn Across <em>Accra &amp; London</em>
                </h2>
              </div>
              <p className={styles.sectionSub}>
                Zero-alteration tailoring trusted for executive presentations, traditional engagements, and milestone celebrations.
              </p>
            </div>
            <div className={styles.reviewGrid}>
              {REVIEWS.map((r) => (
                <article key={r.author} className={styles.reviewCard}>
                  <div>
                    <div className={styles.reviewStars} aria-label="5 out of 5 stars">
                      ★★★★★
                    </div>
                    <blockquote>“{r.quote}”</blockquote>
                  </div>
                  <div>
                    <div className={styles.reviewAuthor}>{r.author}</div>
                    <div className={styles.reviewMeta}>{r.meta}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <div className={styles.footerLogoWrap}>
              <Image
                src="/assets/logos/logo-stacked-light.png"
                alt={BUSINESS.name}
                fill
                sizes="120px"
                style={{ objectFit: 'contain', objectPosition: 'left center' }}
              />
            </div>
            <p>
              A fashion designer&apos;s bespoke tailoring label crafting structured occasionwear, executive suiting, His &amp; Hers sets, and curated African textiles.
            </p>
          </div>
          <div className={styles.footerCol}>
            <h4>Explore</h4>
            <ul>
              <li><a href="#runway">Runway Lookbook</a></li>
              <li><a href="#collections">All 9 Signatures</a></li>
              <li><a href="#fabrics">Fabrics by the Yard</a></li>
              <li><Link href="/v2">V2 · 3D Walk-In Gallery</Link></li>
              <li><Link href="/v3">V3 · Liquid-Silk Editorial</Link></li>
              <li><Link href="/v4">V4 · Infinite Lookbook Wall</Link></li>
              <li><Link href="/">All 4 Previews Hub</Link></li>
            </ul>
          </div>
          <div className={styles.footerCol}>
            <h4>Atelier</h4>
            <ul>
              <li>Roman Hills, Sowutuom</li>
              <li>Accra, Ghana</li>
              <li>Mon–Sat · By Appointment</li>
              <li>Worldwide DHL Express</li>
            </ul>
          </div>
          <div className={styles.footerCol}>
            <h4>Direct Concierge</h4>
            <ul>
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
              <li><Link href="/">Back to Version Hub</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>© 2026 {BUSINESS.name} · {BUSINESS.founder}</span>
          <span>Version 1 · Runway Depth + Bronze Thread</span>
        </div>
      </footer>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div className={styles.mobileBottomBar}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnBronze}`}
          onClick={() => openModal('bespoke', LOOKS[0].id, LOOKS[0].defaultFabricId)}
        >
          Book Custom Fitting
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnOutline}`}
          onClick={() => setBagOpen(true)}
        >
          Bag ({bagCount})
        </button>
      </div>

      <V1Overlays
        bagOpen={bagOpen}
        menuOpen={menuOpen}
        modalOpen={modalOpen}
        modalMode={modalMode}
        initialLookId={initialLookId}
        initialFabricId={initialFabricId}
        onCloseAll={closeAll}
        onSetModalMode={setModalMode}
        onOpenModal={openModal}
        onToast={showToast}
      />

      {toastMsg && !bagOpen ? (
        <div className={styles.toast} role="status" aria-live="polite">
          {toastMsg}
        </div>
      ) : null}
    </div>
  );
}
