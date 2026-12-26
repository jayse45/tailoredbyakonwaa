'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, LOOKS } from '@/lib/catalog';
import {
  buildWaLink,
  formatBagOrderMessage,
  formatBespokeRequestMessage,
  formatHisHersMessage
} from '@/lib/whatsapp';
import styles from './v1.module.css';

interface V1OverlaysProps {
  bagOpen: boolean;
  menuOpen: boolean;
  modalOpen: boolean;
  modalMode: 'bespoke' | 'hishers';
  initialLookId: string;
  initialFabricId: string;
  onCloseAll: () => void;
  onSetModalMode: (m: 'bespoke' | 'hishers') => void;
  onOpenModal: (mode: 'bespoke' | 'hishers', lookId?: string, fabricId?: string) => void;
  onToast: (msg: string) => void;
}

const STD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function V1Overlays({
  bagOpen,
  menuOpen,
  modalOpen,
  modalMode,
  initialLookId,
  initialFabricId,
  onCloseAll,
  onSetModalMode,
  onOpenModal,
  onToast
}: V1OverlaysProps) {
  const { bag, bagTotalGhs, currency, formatPrice, updateBagQty, removeBagItem } = useAtelier();

  const [bagName, setBagName] = useState('');
  const [bagLoc, setBagLoc] = useState('');
  const [bagDate, setBagDate] = useState('');

  const [styleId, setStyleId] = useState(initialLookId || LOOKS[0].id);
  const [fabricId, setFabricId] = useState(initialFabricId || FABRICS[0].id);
  const [sizingMode, setSizingMode] = useState<'standard' | 'custom'>('standard');
  const [stdSize, setStdSize] = useState('S');
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [length, setLength] = useState('');
  const [hhHer, setHhHer] = useState('Bespoke Occasion Midi Dress');
  const [hhHis, setHhHis] = useState('Tailored Short-Sleeve Shirt & Trousers');
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [delivery, setDelivery] = useState('Sowutuom Atelier Fitting (Accra)');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (initialLookId) setStyleId(initialLookId);
    if (initialFabricId) setFabricId(initialFabricId);
  }, [initialLookId, initialFabricId]);

  const anyOpen = bagOpen || menuOpen || modalOpen;

  useEffect(() => {
    if (!anyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseAll();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [anyOpen, onCloseAll]);

  const handleBagCheckout = () => {
    if (!bag.length) {
      onToast('Add a look or fabric first');
      return;
    }
    const msg = formatBagOrderMessage({
      businessName: BUSINESS.name,
      items: bag,
      currency,
      customerName: bagName,
      deliveryLocation: bagLoc,
      eventDate: bagDate
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fabObj = FABRICS.find((f) => f.id === fabricId);
    const fabLabel = fabricId === 'OWN' ? 'I Will Supply My Own Fabric' : `${fabObj?.name ?? FABRICS[0].name} (${formatPrice(fabObj?.pricePerYardGhs ?? 95)}/yd)`;

    let msg: string;
    if (modalMode === 'hishers') {
      msg = formatHisHersMessage({
        businessName: BUSINESS.name,
        fabricName: fabLabel,
        herStyle: hhHer,
        hisStyle: hhHis,
        eventDate,
        customerName: clientName,
        note
      });
    } else {
      const lookObj = LOOKS.find((l) => l.id === styleId);
      const styleLabel = styleId === 'CUSTOM' ? 'My Own Design Reference' : `${lookObj?.name ?? LOOKS[0].name} (${formatPrice(lookObj?.priceGhs ?? 890)})`;
      msg = formatBespokeRequestMessage({
        businessName: BUSINESS.name,
        serviceType: 'Bespoke Made-to-Measure',
        styleName: styleLabel,
        fabricName: fabLabel,
        sizingMode,
        standardSize: stdSize,
        measurements: { bust, waist, hips, length },
        eventDate,
        customerName: clientName,
        deliveryLocation: delivery,
        note
      });
    }
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
    onCloseAll();
  };

  if (!anyOpen) return null;

  return (
    <div className={styles.overlayScope} style={{ color: '#1A1A1A' }}>
      <div className={styles.backdrop} onClick={onCloseAll} aria-hidden="true" />

      {menuOpen ? (
        <aside className={styles.mobileNavPanel} aria-label="Mobile menu">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ position: 'relative', height: 32, width: 140 }}>
              <Image
                src="/assets/logos/logo-horizontal-dark.png"
                alt={BUSINESS.name}
                fill
                sizes="140px"
                style={{ objectFit: 'contain', objectPosition: 'left center' }}
              />
            </div>
            <button type="button" className={styles.closeBtn} onClick={onCloseAll} aria-label="Close menu">
              ✕
            </button>
          </div>
          <nav className={styles.mobileNavLinks}>
            <a href="#runway" onClick={onCloseAll}>Runway</a>
            <a href="#collections" onClick={onCloseAll}>Collections</a>
            <a href="#hishers" onClick={onCloseAll}>His &amp; Hers</a>
            <a href="#fabrics" onClick={onCloseAll}>Fabrics</a>
            <a href="#atelier" onClick={onCloseAll}>The Atelier</a>
            <Link href="/" style={{ color: '#8B7355' }} onClick={onCloseAll}>
              All 4 Previews →
            </Link>
            <Link href="/v2" onClick={onCloseAll}>
              V2 · 3D Walk-In →
            </Link>
            <Link href="/v3" onClick={onCloseAll}>
              V3 · Liquid Silk →
            </Link>
            <Link href="/v4" onClick={onCloseAll}>
              V4 · Lookbook Wall →
            </Link>
          </nav>
          <div style={{ marginTop: 'auto', display: 'grid', gap: 10 }}>
            <button
              type="button"
              className={styles.btn}
              style={{ minHeight: 46, width: '100%' }}
              onClick={() => onOpenModal('bespoke')}
            >
              Book Custom Fitting
            </button>
            <a
              href={`https://wa.me/${BUSINESS.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.btnOutline}`}
              style={{ minHeight: 46, width: '100%' }}
            >
              WhatsApp {BUSINESS.displayPhone}
            </a>
          </div>
        </aside>
      ) : null}

      {bagOpen ? (
        <aside className={styles.drawer} aria-label="Your Atelier Bag">
          <div className={styles.drawerHead}>
            <h3>Your Atelier Bag</h3>
            <button type="button" className={styles.closeBtn} onClick={onCloseAll} aria-label="Close bag">
              ✕
            </button>
          </div>
          <div className={styles.drawerBody}>
            {!bag.length ? (
              <div className={styles.bagEmpty}>
                Your Atelier Bag is empty.
                <br />
                Add a bespoke silhouette or fabric yardage to send straight to Hannabel on WhatsApp.
              </div>
            ) : (
              bag.map((it, idx) => {
                const units = it.category === 'fabric' ? it.yards ?? it.qty : it.qty;
                return (
                  <div key={`${it.id}-${it.meta ?? it.category}-${idx}`} className={styles.bagItem}>
                    <div className={styles.bagThumb}>
                      <Image
                        src={it.image}
                        alt={it.name}
                        fill
                        sizes="64px"
                        style={{ objectFit: 'cover', objectPosition: it.category === 'fabric' ? '50% 50%' : '50% 10%' }}
                      />
                    </div>
                    <div>
                      <h4>{it.name}</h4>
                      <div className={styles.bagMeta}>
                        {it.category === 'fabric'
                          ? `${units} yards · ${formatPrice(it.priceGhs)}/yd`
                          : it.meta || 'Made to Measure'}
                      </div>
                      <div className={styles.bagQty}>
                        <button type="button" onClick={() => updateBagQty(idx, -1)} aria-label="Decrease quantity">
                          −
                        </button>
                        <span>
                          {units}
                          {it.category === 'fabric' ? ' yd' : ''}
                        </span>
                        <button type="button" onClick={() => updateBagQty(idx, 1)} aria-label="Increase quantity">
                          +
                        </button>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>
                        {formatPrice(units * it.priceGhs)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBagItem(idx)}
                        style={{ fontSize: 11, color: 'rgba(26,26,26,0.56)', marginTop: 10, textDecoration: 'underline' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className={styles.drawerFoot}>
            <div className={styles.drawerFields}>
              <input type="text" value={bagName} onChange={(e) => setBagName(e.target.value)} placeholder="Your name (optional)" />
              <input
                type="text"
                value={bagLoc}
                onChange={(e) => setBagLoc(e.target.value)}
                placeholder="Delivery / Pickup (Accra, London, etc.)"
              />
              <input type="text" value={bagDate} onChange={(e) => setBagDate(e.target.value)} placeholder="Needed-by date (optional)" />
            </div>
            <div className={styles.subtotalRow}>
              <span>Estimated Total</span>
              <strong>{formatPrice(bagTotalGhs)}</strong>
            </div>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnBronze}`}
              style={{ width: '100%', minHeight: 48, fontSize: 13 }}
              onClick={handleBagCheckout}
            >
              Send Order on WhatsApp →
            </button>
          </div>
        </aside>
      ) : null}

      {modalOpen ? (
        <div className={styles.modalWrap} role="dialog" aria-modal="true" aria-labelledby="v1ModalTitle">
          <div className={styles.modalBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p className={styles.eyebrow} style={{ margin: 0 }}>
                Direct to Hannabel
              </p>
              <button type="button" className={styles.closeBtn} onClick={onCloseAll} aria-label="Close modal">
                ✕
              </button>
            </div>
            <h3
              id="v1ModalTitle"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 32, fontWeight: 400, margin: '8px 0 4px' }}
            >
              {modalMode === 'hishers' ? 'Build Your His & Hers Set' : 'Commission a Piece'}
            </h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(26,26,26,0.72)' }}>
              Send your measurements on WhatsApp and Hannabel will guide you—<strong>{BUSINESS.displayPhone}</strong>, no account required.
            </p>

            <div className={styles.modalTabs} role="tablist">
              <button
                type="button"
                className={modalMode === 'bespoke' ? styles.modalTabActive : ''}
                onClick={() => onSetModalMode('bespoke')}
              >
                Bespoke Look
              </button>
              <button
                type="button"
                className={modalMode === 'hishers' ? styles.modalTabActive : ''}
                onClick={() => onSetModalMode('hishers')}
              >
                His &amp; Hers Set
              </button>
            </div>

            <form onSubmit={handleModalSubmit}>
              {modalMode === 'bespoke' ? (
                <div className={styles.formGrid}>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <label htmlFor="v1Style">Style Inspiration</label>
                    <select id="v1Style" value={styleId} onChange={(e) => setStyleId(e.target.value)}>
                      {LOOKS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({formatPrice(l.priceGhs)})
                        </option>
                      ))}
                      <option value="CUSTOM">My Own Design Reference</option>
                    </select>
                  </div>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <label htmlFor="v1Fabric">Preferred Fabric</label>
                    <select id="v1Fabric" value={fabricId} onChange={(e) => setFabricId(e.target.value)}>
                      {FABRICS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({formatPrice(f.pricePerYardGhs)}/yd)
                        </option>
                      ))}
                      <option value="OWN">I Will Supply My Own Fabric</option>
                    </select>
                  </div>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <label>Sizing Option</label>
                    <div className={styles.sizeChips}>
                      <button
                        type="button"
                        className={`${styles.sizeChip} ${sizingMode === 'standard' ? styles.sizeChipActive : ''}`}
                        onClick={() => setSizingMode('standard')}
                      >
                        Standard Size
                      </button>
                      <button
                        type="button"
                        className={`${styles.sizeChip} ${sizingMode === 'custom' ? styles.sizeChipActive : ''}`}
                        onClick={() => setSizingMode('custom')}
                      >
                        Custom Measurements
                      </button>
                    </div>
                  </div>
                  {sizingMode === 'standard' ? (
                    <div className={`${styles.field} ${styles.fieldFull}`}>
                      <label>Standard Size</label>
                      <div className={styles.sizeChips}>
                        {STD_SIZES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={`${styles.sizeChip} ${stdSize === s ? styles.sizeChipActive : ''}`}
                            onClick={() => setStdSize(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className={`${styles.field} ${styles.fieldFull}`}>
                      <label>Custom Measurements (inches — optional)</label>
                      <div className={styles.formGrid}>
                        <input inputMode="decimal" value={bust} onChange={(e) => setBust(e.target.value)} placeholder="Bust (e.g. 36)" />
                        <input inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="Waist (e.g. 28)" />
                        <input inputMode="decimal" value={hips} onChange={(e) => setHips(e.target.value)} placeholder="Hips (e.g. 40)" />
                        <input inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder="Length (e.g. 44)" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.formGrid}>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <label htmlFor="v1HhFab">Shared Textile</label>
                    <select id="v1HhFab" value={fabricId} onChange={(e) => setFabricId(e.target.value)}>
                      {FABRICS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({formatPrice(f.pricePerYardGhs)}/yd)
                        </option>
                      ))}
                      <option value="OWN">I Will Supply My Own Fabric</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="v1HhHer">Her Silhouette</label>
                    <input id="v1HhHer" value={hhHer} onChange={(e) => setHhHer(e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="v1HhHis">His Silhouette</label>
                    <input id="v1HhHis" value={hhHis} onChange={(e) => setHhHis(e.target.value)} />
                  </div>
                </div>
              )}

              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="v1Name">Your Name</label>
                  <input id="v1Name" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Abena Mensah" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="v1Date">Event Date</label>
                  <input id="v1Date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="v1Delivery">Fitting / Delivery</label>
                  <select id="v1Delivery" value={delivery} onChange={(e) => setDelivery(e.target.value)}>
                    <option>Sowutuom Atelier Fitting (Accra)</option>
                    <option>Accra Courier Delivery</option>
                    <option>Worldwide DHL Express</option>
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="v1Note">Design Notes</label>
                  <textarea
                    id="v1Note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Neckline, sleeve preference, color tweak, or questions..."
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`${styles.btn} ${styles.btnBronze}`}
                style={{ width: '100%', minHeight: 48, fontSize: 13 }}
              >
                Send Fitting Request on WhatsApp →
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
