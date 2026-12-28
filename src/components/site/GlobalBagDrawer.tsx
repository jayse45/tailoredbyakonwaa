'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS } from '@/lib/catalog';
import { trackMetaEvent } from '@/lib/tracking';
import { buildWaLink, formatBagOrderMessage } from '@/lib/whatsapp';
import styles from './site.module.css';

export function GlobalBagDrawer() {
  const { bag, bagOpen, setBagOpen, bagTotalGhs, currency, formatPrice, updateBagQty, removeBagItem, toastMsg, showToast } =
    useAtelier();

  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');

  useEffect(() => {
    if (!bagOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBagOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [bagOpen, setBagOpen]);

  const handleCheckout = () => {
    if (!bag.length) {
      showToast('Add a look or fabric first');
      return;
    }
    const msg = formatBagOrderMessage({
      businessName: BUSINESS.name,
      items: bag,
      currency,
      customerName,
      deliveryLocation: location,
      eventDate
    });
    trackMetaEvent('Lead', {
      content_name: 'Atelier Bag WhatsApp Order',
      value: bagTotalGhs,
      currency: 'GHS',
      num_items: bag.length
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {bagOpen ? (
        <>
          <div className={styles.backdrop} onClick={() => setBagOpen(false)} aria-hidden="true" />
          <aside className={styles.drawer} aria-label="Your Atelier Bag">
            <div className={styles.drawerHead}>
              <h3>Your Atelier Bag</h3>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setBagOpen(false)}
                aria-label="Close Atelier Bag"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className={styles.drawerBody}>
              {!bag.length ? (
                <div className={styles.bagEmpty}>
                  <p style={{ margin: 0 }}>
                    Your Atelier Bag is empty. Add a signature silhouette or curated fabric yardage to send straight to Hannabel on WhatsApp.
                  </p>
                  <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 240 }}>
                    <Link href="/tailoring" className={styles.drawerBtnPrimary} onClick={() => setBagOpen(false)}>
                      Explore Tailoring
                    </Link>
                    <Link href="/fabrics" className={styles.drawerBtnOutline} onClick={() => setBagOpen(false)}>
                      Shop Fabrics
                    </Link>
                  </div>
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
                        <div className={styles.bagPrice}>{formatPrice(units * it.priceGhs)}</div>
                        <button type="button" className={styles.bagRemove} onClick={() => removeBagItem(idx)}>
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
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name (optional)"
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Delivery / Pickup (Accra, London, etc.)"
                />
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="Needed-by date (optional)"
                />
              </div>
              <div className={styles.subtotalRow}>
                <span>Estimated Total</span>
                <strong>{formatPrice(bagTotalGhs)}</strong>
              </div>
              <p
                style={{
                  margin: '0 0 10px',
                  fontSize: 12,
                  lineHeight: 1.45,
                  color: 'rgba(26, 26, 26, 0.65)',
                  textAlign: 'center'
                }}
              >
                50% deposit locks your custom slot · 1 complimentary pre-pickup fitting in Accra
              </p>
              <button type="button" className={styles.drawerBtnPrimary} onClick={handleCheckout}>
                Send Order on WhatsApp →
              </button>
            </div>
          </aside>
        </>
      ) : null}

      {toastMsg && !bagOpen ? (
        <div className={styles.toast} role="status" aria-live="polite">
          {toastMsg}
        </div>
      ) : null}
    </>
  );
}
