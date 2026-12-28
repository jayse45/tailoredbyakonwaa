'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useMemo, useState } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import { useAtelier } from '@/context/AtelierContext';
import { FabricItem, FABRICS } from '@/lib/catalog';
import styles from './pages.module.css';

const TYPE_FILTERS: { id: 'all' | FabricItem['type']; label: string }[] = [
  { id: 'all', label: 'All Fabrics' },
  { id: 'wax', label: 'Wax Print / Ankara' },
  { id: 'satin', label: 'Satin & Silk' },
  { id: 'kente', label: 'Kente & Woven' },
  { id: 'suiting', label: 'Suiting & Lace' }
];

const COLOR_FILTERS: { id: 'all' | FabricItem['color']; label: string; hex?: string }[] = [
  { id: 'all', label: 'All Tones' },
  { id: 'terracotta', label: 'Terracotta / Gold', hex: '#C2592B' },
  { id: 'cobalt', label: 'Cobalt / Navy', hex: '#1D4ED8' },
  { id: 'bronze', label: 'Bronze / Espresso', hex: '#6E4B32' }
];

export function FabricsPageClient() {
  const { formatPrice, addToBag, setBagOpen, showToast } = useAtelier();
  const [typeFilter, setTypeFilter] = useState<'all' | FabricItem['type']>('all');
  const [colorFilter, setColorFilter] = useState<'all' | FabricItem['color']>('all');
  const [yardsMap, setYardsMap] = useState<Record<string, number>>(() =>
    Object.fromEntries(FABRICS.map((f) => [f.id, 4]))
  );
  const [zoomFabric, setZoomFabric] = useState<FabricItem | null>(null);

  useEffect(() => {
    if (!zoomFabric) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomFabric(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomFabric]);

  const visibleFabrics = useMemo(
    () =>
      FABRICS.filter(
        (f) => (typeFilter === 'all' || f.type === typeFilter) && (colorFilter === 'all' || f.color === colorFilter)
      ),
    [typeFilter, colorFilter]
  );

  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>Textile Vault</p>
            <h1 className={styles.pageTitle}>
              Curated Fabrics <em>by the Yard</em>
            </h1>
            <p className={styles.pageLead}>
              Zoom in on the weave, pick 2, 4, 6, or 8 yards to order loose fabric, or choose <strong>Tailor This</strong> to have Akonwaa sew it directly to your measurements.
            </p>
          </div>
          <a href="#yardage-guide" className={styles.btnOutline}>
            Yardage Guide ↓
          </a>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.filterStack}>
            <div className={styles.filterRow} role="tablist" aria-label="Filter by fabric type">
              {TYPE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.pill} ${typeFilter === f.id ? styles.pillActive : ''}`}
                  onClick={() => setTypeFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className={styles.filterRow} role="tablist" aria-label="Filter by color tone">
              {COLOR_FILTERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`${styles.pill} ${colorFilter === c.id ? styles.pillActive : ''}`}
                  onClick={() => setColorFilter(c.id)}
                >
                  {c.hex ? <span className={styles.swatchDot} style={{ background: c.hex }} /> : null}
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {!visibleFabrics.length ? (
            <div className={styles.infoCard} style={{ textAlign: 'center', padding: 48 }}>
              <p className={styles.cardDesc} style={{ margin: '0 auto 14px' }}>
                No fabrics match that exact combination. Reset filters to view all 6 curated textiles.
              </p>
              <div>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={() => {
                    setTypeFilter('all');
                    setColorFilter('all');
                  }}
                >
                  Show All Fabrics
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.grid3}>
              {visibleFabrics.map((fab) => {
                const yds = yardsMap[fab.id] ?? 4;
                return (
                  <article key={fab.id} className={styles.card}>
                    <div
                      className={`${styles.media} ${styles.mediaFabric}`}
                      onClick={() => setZoomFabric(fab)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Zoom weave for ${fab.name}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setZoomFabric(fab);
                        }
                      }}
                    >
                      <Image
                        src={fab.image}
                        alt={fab.name}
                        fill
                        quality={82}
                        sizes="(max-width: 820px) 100vw, (max-width: 1080px) 50vw, 33vw"
                        style={{ objectFit: 'cover' }}
                      />
                      <span className={styles.zoomBtn}>Zoom Weave</span>
                    </div>

                    <div className={styles.cardBody}>
                      <p className={styles.cat}>
                        {fab.typeLabel} · {fab.sku}
                      </p>
                      <h2 className={styles.cardTitle}>{fab.name}</h2>
                      <p className={styles.cardDesc}>{fab.description}</p>
                      <p style={{ fontSize: 12, color: '#6B573F', fontWeight: 600, margin: '0 0 8px' }}>
                        {fab.composition}
                      </p>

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

                      <div className={styles.totalLine}>
                        <span>{formatPrice(fab.pricePerYardGhs)} / yd</span>
                        <strong>{formatPrice(yds * fab.pricePerYardGhs)}</strong>
                      </div>

                      <div className={styles.cardActions}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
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
                        <Link href={`/book?fabric=${fab.id}`} className={styles.btnOutline}>
                          Tailor This
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="yardage-guide" className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.inner}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <p className={styles.eyebrow}>Atelier Yardage Guide</p>
            <h2 className={styles.sectionTitle}>How Many Yards Do You Need?</h2>
            <div className={styles.divider}>
              <span className={styles.dividerIcon}>
                <Image src="/assets/logos/logo-icon-bronze.png" alt="" fill sizes="26px" style={{ objectFit: 'contain' }} />
              </span>
            </div>
          </div>

          <div className={styles.grid3}>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>2 yds</div>
              <h3 className={styles.cardTitle}>Tops, Corsets &amp; Short Shirts</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Ideal for structured puff-sleeve tops, gents short-sleeve patterned shirts, or contrast bodice accents paired with duchess satin.
              </p>
            </div>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>4 yds</div>
              <h3 className={styles.cardTitle}>Midi Dresses &amp; Two-Piece Sets</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Perfect for fitted pencil or A-line midi dresses, gents long-sleeve tailored shirts, or skirt-and-peplum sets.
              </p>
            </div>
            <div className={`${styles.infoCard} ${styles.creamCard}`}>
              <div className={styles.stepNum}>6 yds</div>
              <h3 className={styles.cardTitle}>Full Gowns &amp; His &amp; Hers</h3>
              <p className={styles.cardDesc} style={{ margin: 0 }}>
                Recommended for floor-length flared gowns, dramatic sleeves, or a coordinated couple outfit cut from one shared bolt.
              </p>
            </div>
          </div>
        </div>
      </section>

      {zoomFabric ? (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={zoomFabric.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomFabric(null);
          }}
        >
          <div className={styles.lightboxBox}>
            <div className={styles.lightboxMedia}>
              <Image
                src={zoomFabric.image}
                alt={zoomFabric.name}
                fill
                quality={90}
                sizes="760px"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div className={styles.lightboxFoot}>
              <div>
                <p className={styles.cat} style={{ marginBottom: 2 }}>
                  {zoomFabric.typeLabel} · {zoomFabric.sku}
                </p>
                <strong style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 22, fontWeight: 400 }}>
                  {zoomFabric.name}
                </strong>
              </div>
              <button type="button" className={styles.btnPrimary} onClick={() => setZoomFabric(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </SiteShell>
  );
}
