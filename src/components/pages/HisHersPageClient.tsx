'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, LOOKS } from '@/lib/catalog';
import { trackMetaEvent } from '@/lib/tracking';
import { buildWaLink, formatHisHersMessage } from '@/lib/whatsapp';
import styles from './pages.module.css';

const COUPLE_LOOK = LOOKS.find((l) => l.id === 'TBA-07') ?? LOOKS[6];

export function HisHersPageClient() {
  const { formatPrice, addToBag, setBagOpen, showToast } = useAtelier();
  const [fabricId, setFabricId] = useState(FABRICS[1].id);
  const [herStyle, setHerStyle] = useState('Fitted Ankara Gown with Lace Sleeves');
  const [hisStyle, setHisStyle] = useState('Patterned Long-Sleeve Shirt & Tailored Trousers');
  const [eventDate, setEventDate] = useState('');
  const [names, setNames] = useState('');
  const [notes, setNotes] = useState('');

  const activeFabric = FABRICS.find((f) => f.id === fabricId) ?? FABRICS[0];

  const handleSendWa = () => {
    const msg = formatHisHersMessage({
      businessName: BUSINESS.name,
      fabricName: `${activeFabric.name} (${formatPrice(activeFabric.pricePerYardGhs)}/yd)`,
      herStyle,
      hisStyle,
      eventDate,
      customerName: names,
      note: notes
    });
    trackMetaEvent('Lead', {
      content_name: 'His & Hers Bespoke Brief',
      value: COUPLE_LOOK.priceGhs,
      currency: 'GHS'
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  const handleAddSet = () => {
    addToBag({
      id: COUPLE_LOOK.id,
      category: 'tailoring',
      name: `His & Hers Set (${activeFabric.name})`,
      priceGhs: COUPLE_LOOK.priceGhs,
      qty: 1,
      meta: `Her: ${herStyle} · His: ${hisStyle}`,
      image: COUPLE_LOOK.image
    });
    showToast('Added His & Hers Couple Set');
    setBagOpen(true);
  };

  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>For All Your His &amp; Hers Needs</p>
            <h1 className={styles.pageTitle}>
              His &amp; Hers <em>Bespoke Studio</em>
            </h1>
            <p className={styles.pageLead}>
              Pair one shared luxury textile across her sculpted silhouette and his tailored shirt &amp; trousers (from {formatPrice(COUPLE_LOOK.priceGhs)} per couple)—with 50% deposit booking and 1 complimentary fitting before pickup.
            </p>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionDark}`}>
        <div className={`${styles.inner} ${styles.hhGrid}`}>
          <div className={styles.hhFrame}>
            <Image
              src={COUPLE_LOOK.image}
              alt={COUPLE_LOOK.alt}
              fill
              priority
              quality={85}
              sizes="(max-width: 1080px) 100vw, 44vw"
              style={{ objectFit: 'cover', objectPosition: '50% 10%' }}
            />
          </div>

          <div>
            <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>Couple Configurator</p>
            <h2 className={styles.sectionTitle} style={{ color: '#F5F5F5' }}>
              Design Your Matching Set
            </h2>
            <p style={{ color: 'rgba(245,245,245,0.76)', fontSize: 15, margin: '0 0 12px' }}>
              Pick a shared textile swatch below, customize both silhouettes, then send your brief directly to Hannabel on WhatsApp or add the couple set to your bag.
            </p>

            <div className={styles.swatchStrip} role="radiogroup" aria-label="Select shared textile swatch">
              {FABRICS.map((fab) => (
                <button
                  key={fab.id}
                  type="button"
                  className={`${styles.swatchTile} ${fabricId === fab.id ? styles.swatchTileActive : ''}`}
                  onClick={() => setFabricId(fab.id)}
                  title={fab.name}
                  aria-label={`Select ${fab.name}`}
                >
                  <Image src={fab.image} alt={fab.name} fill sizes="96px" style={{ objectFit: 'cover' }} />
                </button>
              ))}
            </div>

            <div className={styles.configBox}>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="hhFab">Shared Fabric</label>
                  <select id="hhFab" value={fabricId} onChange={(e) => setFabricId(e.target.value)}>
                    {FABRICS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({formatPrice(f.pricePerYardGhs)}/yd)
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="hhHer">Her Tailored Style</label>
                  <select id="hhHer" value={herStyle} onChange={(e) => setHerStyle(e.target.value)}>
                    <option>Fitted Ankara Gown with Lace Sleeves</option>
                    <option>Structured Corset Top &amp; Flared Trousers</option>
                    <option>Duchess Satin &amp; Print Midi Dress</option>
                    <option>Tailored Executive Pantsuit</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="hhHis">His Tailored Style</label>
                  <select id="hhHis" value={hisStyle} onChange={(e) => setHisStyle(e.target.value)}>
                    <option>Patterned Long-Sleeve Shirt &amp; Tailored Trousers</option>
                    <option>Half-Solid / Half-Print Tailored Short-Sleeve Set</option>
                    <option>Contrast Collar &amp; Cuff Batik Gents Shirt</option>
                    <option>Executive Suit with Print Pocket Trim</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="hhDate">Occasion Date</label>
                  <input id="hhDate" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
                </div>

                <div className={styles.field}>
                  <label htmlFor="hhNames">Your Names</label>
                  <input
                    id="hhNames"
                    type="text"
                    value={names}
                    onChange={(e) => setNames(e.target.value)}
                    placeholder="e.g. Kwame & Abena"
                  />
                </div>

                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="hhNotes">Trim / Fitting Notes</label>
                  <input
                    id="hhNotes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Solid navy collar & cuffs, DHL to London"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                <button type="button" className={styles.btnLight} onClick={handleSendWa}>
                  Send Brief on WhatsApp →
                </button>
                <button type="button" className={styles.btnOutlineLight} onClick={handleAddSet}>
                  Add Set to Bag ({formatPrice(COUPLE_LOOK.priceGhs)})
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
