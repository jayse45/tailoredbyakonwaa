'use client';

import { useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, LOOKS } from '@/lib/catalog';
import { trackMetaEvent } from '@/lib/tracking';
import { buildWaLink, formatBespokeRequestMessage } from '@/lib/whatsapp';
import styles from './pages.module.css';

const UK_SIZES = ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16', 'UK 18', 'UK 20'];

export function BookPageClient() {
  const searchParams = useSearchParams();
  const { formatPrice } = useAtelier();

  const [service, setService] = useState('Signature Style Made-to-Order');
  const [styleId, setStyleId] = useState(LOOKS[0].id);
  const [fabricId, setFabricId] = useState(FABRICS[0].id);
  const [eventDate, setEventDate] = useState('');
  const [sizingMode, setSizingMode] = useState<'standard' | 'custom'>('standard');
  const [ukSize, setUkSize] = useState('UK 10');
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [length, setLength] = useState('');
  const [clientName, setClientName] = useState('');
  const [location, setLocation] = useState('Sowutuom Atelier Fitting (Accra)');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const qLook = searchParams.get('look');
    const qFabric = searchParams.get('fabric');
    const qService = searchParams.get('service');
    const qSizing = searchParams.get('sizing');

    if (qLook && LOOKS.some((l) => l.id === qLook)) {
      setStyleId(qLook);
      const found = LOOKS.find((l) => l.id === qLook);
      if (found && !qFabric) setFabricId(found.defaultFabricId);
    }
    if (qFabric && (qFabric === 'OWN' || FABRICS.some((f) => f.id === qFabric))) {
      setFabricId(qFabric);
      setService('Tailor Selected Atelier Fabric');
    }
    if (qService === 'custom') {
      setService('Custom Design / Own Inspo');
      setStyleId('CUSTOM');
    }
    if (qSizing === 'custom') {
      setSizingMode('custom');
    }
  }, [searchParams]);

  const previewMsg = useMemo(() => {
    const lookObj = LOOKS.find((l) => l.id === styleId);
    const fabObj = FABRICS.find((f) => f.id === fabricId);
    const styleLabel =
      styleId === 'CUSTOM' ? 'My Own Design Reference' : `${lookObj?.name ?? LOOKS[0].name} (${formatPrice(lookObj?.priceGhs ?? 890)})`;
    const fabLabel =
      fabricId === 'OWN'
        ? 'I Will Supply My Own Fabric'
        : `${fabObj?.name ?? FABRICS[0].name} (${formatPrice(fabObj?.pricePerYardGhs ?? 95)}/yd)`;

    return formatBespokeRequestMessage({
      businessName: BUSINESS.name,
      serviceType: service,
      styleName: styleLabel,
      fabricName: fabLabel,
      sizingMode,
      standardSize: ukSize,
      measurements: { bust, waist, hips, length },
      eventDate,
      customerName: clientName,
      deliveryLocation: location,
      note: notes
    });
  }, [service, styleId, fabricId, formatPrice, sizingMode, ukSize, bust, waist, hips, length, eventDate, clientName, location, notes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackMetaEvent('Lead', {
      content_name: service,
      content_category: 'Bespoke Booking'
    });
    window.open(buildWaLink(BUSINESS.phone, previewMsg), '_blank', 'noopener,noreferrer');
  };

  return (
    <SiteShell>
      <section className={styles.banner}>
        <div className={styles.bannerInner}>
          <div>
            <p className={styles.eyebrow}>Direct WhatsApp Atelier Booking</p>
            <h1 className={styles.pageTitle}>
              Book Custom <em>Tailoring</em>
            </h1>
            <p className={styles.pageLead}>
              Send your preferred silhouette, fabric choice, event date, and UK size or custom inches. A 50% deposit locks your custom slot, including 1 complimentary Sowutuom fitting before pickup.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <form className={styles.bookCard} onSubmit={handleSubmit}>
            <div className={styles.assuranceStrip} aria-label="Booking terms and fitting assurance">
              <div className={styles.assuranceItem}>
                <p className={styles.assuranceLabel}>Limited Monthly Slots</p>
                <p className={styles.assuranceDesc}>
                  Select bespoke commissions accepted each month to protect couture finishing.
                </p>
              </div>
              <div className={styles.assuranceItem}>
                <p className={styles.assuranceLabel}>50% Deposit to Reserve</p>
                <p className={styles.assuranceDesc}>
                  Locks your fabric, date, and 7–14 day sewing window via WhatsApp.
                </p>
              </div>
              <div className={styles.assuranceItem}>
                <p className={styles.assuranceLabel}>Complimentary Pre-Pickup Fitting</p>
                <p className={styles.assuranceDesc}>
                  Includes one free in-studio fitting &amp; adjustment at Roman Hills, Sowutuom.
                </p>
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="bpService">Service Type</label>
                <select id="bpService" value={service} onChange={(e) => setService(e.target.value)}>
                  <option>Signature Style Made-to-Order</option>
                  <option>Tailor Selected Atelier Fabric</option>
                  <option>Custom Design / Own Inspo</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="bpStyle">Style / Inspiration</label>
                <select id="bpStyle" value={styleId} onChange={(e) => setStyleId(e.target.value)}>
                  {LOOKS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({formatPrice(l.priceGhs)})
                    </option>
                  ))}
                  <option value="CUSTOM">My Own Design Reference</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="bpFabric">Preferred Fabric</label>
                <select id="bpFabric" value={fabricId} onChange={(e) => setFabricId(e.target.value)}>
                  {FABRICS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({formatPrice(f.pricePerYardGhs)}/yd)
                    </option>
                  ))}
                  <option value="OWN">I Will Supply My Own Fabric</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="bpDate">Event / Needed By Date</label>
                <input id="bpDate" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
              </div>
            </div>

            <div className={styles.segmented} role="tablist" aria-label="Sizing mode">
              <button
                type="button"
                className={sizingMode === 'standard' ? styles.segActive : ''}
                onClick={() => setSizingMode('standard')}
              >
                Standard UK Size
              </button>
              <button
                type="button"
                className={sizingMode === 'custom' ? styles.segActive : ''}
                onClick={() => setSizingMode('custom')}
              >
                Custom (inches)
              </button>
            </div>

            {sizingMode === 'standard' ? (
              <div className={styles.field} style={{ marginBottom: 14 }}>
                <label htmlFor="bpUkSize">Select UK Size</label>
                <select id="bpUkSize" value={ukSize} onChange={(e) => setUkSize(e.target.value)}>
                  {UK_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className={styles.formGrid} style={{ marginBottom: 14 }}>
                <div className={styles.field}>
                  <label htmlFor="bpBust">Bust (in)</label>
                  <input id="bpBust" inputMode="decimal" value={bust} onChange={(e) => setBust(e.target.value)} placeholder="36" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="bpWaist">Waist (in)</label>
                  <input id="bpWaist" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="29" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="bpHips">Hips (in)</label>
                  <input id="bpHips" inputMode="decimal" value={hips} onChange={(e) => setHips(e.target.value)} placeholder="41" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="bpLength">Full Length (in)</label>
                  <input id="bpLength" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder="58" />
                </div>
              </div>
            )}

            <div className={styles.formGrid} style={{ marginBottom: 14 }}>
              <div className={styles.field}>
                <label htmlFor="bpName">Your Full Name</label>
                <input
                  id="bpName"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Akua Mensah"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="bpLocation">Delivery / Fitting Location</label>
                <select id="bpLocation" value={location} onChange={(e) => setLocation(e.target.value)}>
                  <option>Sowutuom Atelier Fitting (Accra)</option>
                  <option>Accra Courier Delivery</option>
                  <option>Ghana Regional Delivery</option>
                  <option>Worldwide DHL Express</option>
                </select>
              </div>

              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="bpNotes">Neckline, Sleeve &amp; Design Notes</label>
                <textarea
                  id="bpNotes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share lining preferences, sleeve style, or custom requests..."
                />
              </div>
            </div>

            <details style={{ marginBottom: 20 }}>
              <summary style={{ cursor: 'pointer', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6B573F' }}>
                Preview Formatted WhatsApp Brief
              </summary>
              <div className={styles.msgPreview}>{previewMsg}</div>
            </details>

            <button
              type="submit"
              className={styles.btnPrimary}
              style={{ width: '100%', minHeight: 50, borderColor: '#8B7355', fontSize: 12 }}
            >
              Send Tailoring Brief on WhatsApp →
            </button>
          </form>
        </div>
      </section>
    </SiteShell>
  );
}
