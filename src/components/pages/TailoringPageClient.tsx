'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import { useAtelier } from '@/context/AtelierContext';
import { LookCategory, LOOKS } from '@/lib/catalog';
import styles from './pages.module.css';

const FILTERS: { id: 'all' | LookCategory; label: string }[] = [
  { id: 'all', label: 'All Looks (9)' },
  { id: 'occasion', label: 'Occasionwear' },
  { id: 'corsets', label: 'Corsets & Sets' },
  { id: 'suiting', label: 'Executive Suiting' },
  { id: 'hishers', label: 'His & Hers' },
  { id: 'menswear', label: 'Menswear' }
];

export function TailoringPageClient() {
  const { formatPrice, addToBag, setBagOpen, showToast } = useAtelier();
  const [filter, setFilter] = useState<'all' | LookCategory>('all');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const visibleLooks = useMemo(() => {
    const base = filter === 'all' ? [...LOOKS] : LOOKS.filter((l) => l.category === filter);
    if (sort === 'price-asc') base.sort((a, b) => a.priceGhs - b.priceGhs);
    else if (sort === 'price-desc') base.sort((a, b) => b.priceGhs - a.priceGhs);
    return base;
  }, [filter, sort]);

  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>Made-to-Order Collection</p>
            <h1 className={styles.pageTitle}>
              Signature Bespoke <em>Tailoring</em>
            </h1>
            <p className={styles.pageLead}>
              Select any silhouette below to tailor in your standard UK size or custom inches—or share your own inspiration straight to Hannabel on WhatsApp.
            </p>
          </div>
          <Link href="/gallery" className={styles.btnOutline}>
            Walk in 3D Gallery ↗
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.toolbar}>
            <div className={styles.filterRow} role="tablist" aria-label="Filter tailoring styles">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.pill} ${filter === f.id ? styles.pillActive : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                className={styles.selectControl}
                value={sort}
                onChange={(e) => setSort(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort styles"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <Link href="/book?service=custom" className={styles.btnPrimary}>
                Send Custom Inspo
              </Link>
            </div>
          </div>

          <div className={styles.grid3}>
            {visibleLooks.map((look) => (
              <article key={look.id} className={styles.card}>
                <div className={`${styles.media} ${look.darkSurface ? styles.mediaDark : ''}`}>
                  <Image
                    src={look.image}
                    alt={look.alt}
                    fill
                    quality={82}
                    sizes="(max-width: 820px) 100vw, (max-width: 1080px) 50vw, 33vw"
                    style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                  />
                  <span className={styles.tag}>{look.turnaround}</span>
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cat}>{look.categoryLabel}</p>
                  <h2 className={styles.cardTitle}>{look.name}</h2>
                  <p className={styles.cardDesc}>{look.description}</p>
                  <div className={styles.price}>From {formatPrice(look.priceGhs)}</div>
                  <div className={styles.cardActions}>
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
    </SiteShell>
  );
}
