'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { V1Overlays } from '@/components/v1/V1Overlays';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, EditorialLook, FABRICS, LookCategory, LOOKS } from '@/lib/catalog';
import { CURRENCY_ORDER, buildWaLink, formatBespokeRequestMessage } from '@/lib/whatsapp';
import styles from './v4.module.css';

const CATS: { id: 'all' | LookCategory; label: string }[] = [
  { id: 'all', label: 'All (9)' },
  { id: 'occasion', label: 'Occasionwear' },
  { id: 'corsets', label: 'Corsets' },
  { id: 'suiting', label: 'Suiting' },
  { id: 'hishers', label: 'His & Hers' },
  { id: 'menswear', label: 'Menswear' }
];

const ROWS: EditorialLook[][] = [
  [LOOKS[0], LOOKS[1], LOOKS[2], LOOKS[3], LOOKS[4], LOOKS[5], LOOKS[6], LOOKS[7], LOOKS[8]],
  [LOOKS[3], LOOKS[4], LOOKS[5], LOOKS[6], LOOKS[7], LOOKS[8], LOOKS[0], LOOKS[1], LOOKS[2]],
  [LOOKS[6], LOOKS[7], LOOKS[8], LOOKS[0], LOOKS[1], LOOKS[2], LOOKS[3], LOOKS[4], LOOKS[5]]
];

const BASE_DRIFT = [0.22, -0.18, 0.2];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Custom'];

interface StageSelection {
  look: EditorialLook;
  originRect: DOMRect;
}

export function V4LookWall() {
  const { currency, setCurrency, formatPrice, bagCount, addToBag } = useAtelier();
  const [activeCat, setActiveCat] = useState<'all' | LookCategory>('all');
  const [selected, setSelected] = useState<StageSelection | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'bespoke' | 'hishers'>('bespoke');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Product Stage Configurator state
  const [size, setSize] = useState('S');
  const [fabricId, setFabricId] = useState(LOOKS[0].defaultFabricId);
  const [delivery, setDelivery] = useState('Sowutuom Atelier Fitting (Accra)');
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [length, setLength] = useState('');

  const trackRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const segRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const stageMediaRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const offsetsRef = useRef([0, -180, -90]);
  const velsRef = useRef([0, 0, 0]);
  const dragRef = useRef<{ row: number; pointerId: number; startX: number; startY: number; lastX: number; lastTime: number; moved: boolean } | null>(null);
  const hoveringRowRef = useRef(-1);
  const pausedRef = useRef(false);

  pausedRef.current = Boolean(selected) || bagOpen || modalOpen;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  // Single 60fps rAF loop driving infinite wrap-around ribbons with spring/velocity decay
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const tick = () => {
      for (let i = 0; i < ROWS.length; i++) {
        const track = trackRefs.current[i];
        const seg = segRefs.current[i];
        if (!track || !seg) continue;
        const halfW = seg.offsetWidth;
        if (halfW <= 0) continue;

        const dragging = dragRef.current?.row === i;
        if (!dragging) {
          offsetsRef.current[i] += velsRef.current[i];
          velsRef.current[i] *= 0.93;
          if (Math.abs(velsRef.current[i]) < 0.04) velsRef.current[i] = 0;

          if (!reduced && !pausedRef.current && hoveringRowRef.current !== i) {
            offsetsRef.current[i] -= BASE_DRIFT[i];
          }
        }

        // Seamless wrap modulo segment width
        let x = offsetsRef.current[i] % halfW;
        if (x > 0) x -= halfW;
        offsetsRef.current[i] = x;

        const skew = Math.max(-2.4, Math.min(2.4, velsRef.current[i] * -0.11));
        track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const openLookStage = useCallback((look: EditorialLook, cardEl: HTMLElement) => {
    const rect = cardEl.getBoundingClientRect();
    setSize('S');
    setFabricId(look.defaultFabricId);
    setSelected({ look, originRect: rect });
  }, []);

  // FLIP fly-open transition from card rect to stage media frame
  useLayoutEffect(() => {
    if (!selected || !stageMediaRef.current) return;
    const el = stageMediaRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const target = el.getBoundingClientRect();
    if (target.width <= 0 || target.height <= 0) return;
    const o = selected.originRect;
    const dx = o.left - target.left;
    const dy = o.top - target.top;
    const sx = o.width / target.width;
    const sy = o.height / target.height;

    el.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' }
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [selected]);

  // Lock body scroll & Escape handler while stage open
  useEffect(() => {
    if (!selected) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const handlePointerDown = (rowIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      row: rowIdx,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false
    };
    velsRef.current[rowIdx] = 0;
  };

  const handlePointerMove = (rowIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.row !== rowIdx || d.pointerId !== e.pointerId) return;
    const dxTotal = e.clientX - d.startX;
    const dyTotal = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dxTotal, dyTotal) > 8) {
      d.moved = true;
    }
    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    const dx = e.clientX - d.lastX;
    offsetsRef.current[rowIdx] += dx;
    velsRef.current[rowIdx] = (dx / dt) * 16;
    d.lastX = e.clientX;
    d.lastTime = now;
  };

  const handlePointerUp = (rowIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.row !== rowIdx || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (!d.moved) {
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-look-id]');
      if (target) {
        const lookId = target.getAttribute('data-look-id');
        const found = LOOKS.find((l) => l.id === lookId);
        if (found) openLookStage(found, target);
      }
    }
  };

  const handleShuffle = () => {
    velsRef.current = [28, -32, 24];
  };

  const selectedFabricObj = FABRICS.find((f) => f.id === fabricId);
  const selectedFabricLabel =
    fabricId === 'OWN'
      ? 'I Will Supply My Own Fabric'
      : `${selectedFabricObj?.name ?? FABRICS[0].name} (${formatPrice(selectedFabricObj?.pricePerYardGhs ?? 95)}/yd)`;

  const handleAddSelected = () => {
    if (!selected) return;
    const parts: string[] = [];
    if (size === 'Custom') {
      if (bust.trim()) parts.push(`B ${bust.trim()}"`);
      if (waist.trim()) parts.push(`W ${waist.trim()}"`);
      if (hips.trim()) parts.push(`H ${hips.trim()}"`);
      if (length.trim()) parts.push(`L ${length.trim()}"`);
    }
    const sizeText = parts.length ? `Custom (${parts.join(', ')})` : size;
    addToBag({
      id: selected.look.id,
      category: 'tailoring',
      name: selected.look.name,
      priceGhs: selected.look.priceGhs,
      qty: 1,
      meta: `${sizeText} · ${selectedFabricObj?.name ?? 'Own Fabric'} · ${delivery}`,
      image: selected.look.image
    });
    showToast(`Added ${selected.look.name}`);
    setSelected(null);
    setBagOpen(true);
  };

  const handleWaBook = () => {
    if (!selected) return;
    const msg = formatBespokeRequestMessage({
      businessName: BUSINESS.name,
      serviceType: selected.look.turnaround,
      styleName: `${selected.look.name} (${formatPrice(selected.look.priceGhs)})`,
      fabricName: selectedFabricLabel,
      sizingMode: size === 'Custom' ? 'custom' : 'standard',
      standardSize: size,
      measurements: { bust, waist, hips, length },
      deliveryLocation: delivery
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={styles.root}>
      {/* Fixed Frosted Header */}
      <header className={styles.header}>
        <div className={styles.leftGroup}>
          <Link href="/" className={styles.brandMark} aria-label={BUSINESS.name}>
            <span className={styles.logoDesktop}>
              <Image
                src="/assets/logos/logo-horizontal-dark.png"
                alt={BUSINESS.name}
                fill
                priority
                sizes="148px"
                style={{ objectFit: 'contain', objectPosition: 'left center' }}
              />
            </span>
            <span className={styles.logoMobileIcon}>
              <Image
                src="/assets/logos/logo-icon-dark.png"
                alt={BUSINESS.name}
                fill
                priority
                sizes="32px"
                style={{ objectFit: 'contain', objectPosition: 'center' }}
              />
            </span>
          </Link>
          <Link href="/" className={styles.backHub}>
            <span>
              <span className={styles.hideXs}>All 4 </span>Previews
            </span>
          </Link>
        </div>

        <nav className={styles.desktopCats} aria-label="Highlight category">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.catChip} ${activeCat === c.id ? styles.catActive : ''}`}
              onClick={() => setActiveCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </nav>

        <div className={styles.rightGroup}>
          <div className={styles.curPill} role="group" aria-label="Currency">
            {CURRENCY_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                className={currency === c ? styles.curActive : ''}
                onClick={() => setCurrency(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <button type="button" className={styles.actionPill} onClick={handleShuffle}>
            Shuffle
          </button>
          <button
            type="button"
            className={styles.actionPill}
            onClick={() => setBagOpen(true)}
            aria-label="Open Atelier Bag"
          >
            Bag
            {bagCount > 0 ? <span className={styles.bagBadge}>{bagCount}</span> : null}
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.wallIntro}>
          <div>
            <p className={styles.eyebrow}>The Interactive Archive · Quiet Luxury</p>
            <h1 className={styles.wallTitle}>
              Infinite <em>Lookbook Wall</em>
            </h1>
          </div>
          <p className={styles.wallHint}>Swipe any ribbon · Tap a piece to configure</p>
        </section>

        {/* Mobile Category Filter Rail */}
        <div className={styles.mobileCats} role="tablist" aria-label="Highlight category">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.catChip} ${activeCat === c.id ? styles.catActive : ''}`}
              onClick={() => setActiveCat(c.id)}
              style={{ flex: '0 0 auto', border: activeCat === c.id ? '1px solid #1A1A1A' : '1px solid rgba(26,26,26,0.16)', background: activeCat === c.id ? '#1A1A1A' : '#FFFFFF', color: activeCat === c.id ? '#F5F5F5' : '#1A1A1A' }}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* 3 Endless Draggable Ribbons */}
        <section className={styles.wall} aria-label="Infinite Couture Lookbook Ribbons">
          {ROWS.map((rowLooks, rowIdx) => (
            <div
              key={rowIdx}
              className={styles.rowViewport}
              onPointerDown={(e) => handlePointerDown(rowIdx, e)}
              onPointerMove={(e) => handlePointerMove(rowIdx, e)}
              onPointerUp={(e) => handlePointerUp(rowIdx, e)}
              onPointerCancel={() => {
                dragRef.current = null;
              }}
              onPointerEnter={() => {
                hoveringRowRef.current = rowIdx;
              }}
              onPointerLeave={() => {
                hoveringRowRef.current = -1;
              }}
            >
              <div
                ref={(el) => {
                  trackRefs.current[rowIdx] = el;
                }}
                className={styles.rowTrack}
              >
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    ref={
                      dup === 0
                        ? (el) => {
                            segRefs.current[rowIdx] = el;
                          }
                        : undefined
                    }
                    className={styles.rowSegment}
                    aria-hidden={dup === 1}
                  >
                    {rowLooks.map((look) => {
                      const dimmed = activeCat !== 'all' && look.category !== activeCat;
                      return (
                        <button
                          key={`${dup}-${rowIdx}-${look.id}`}
                          type="button"
                          data-look-id={look.id}
                          className={`${styles.lookCard} ${dimmed ? styles.lookCardDim : ''}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openLookStage(look, e.currentTarget);
                            }
                          }}
                        >
                          <div className={`${styles.cardMedia} ${look.darkSurface ? styles.cardMediaDark : ''}`}>
                            <Image
                              src={look.image}
                              alt={look.alt}
                              fill
                              quality={80}
                              draggable={false}
                              sizes="(max-width: 820px) 168px, 248px"
                              style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                            />
                            <span className={styles.cardCode}>{look.code}</span>
                          </div>
                          <div className={styles.cardMeta}>
                            <span className={styles.cardName}>{look.name}</span>
                            <div className={styles.cardRow}>
                              <span className={styles.cardCat}>{look.categoryLabel}</span>
                              <span className={styles.cardPrice}>{formatPrice(look.priceGhs)}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© 2026 {BUSINESS.name} · V4 Infinite Lookbook Wall</span>
          <div className={styles.footerLinks}>
            <Link href="/">All 4 Previews</Link>
            <Link href="/v1">V1 Runway</Link>
            <Link href="/v2">V2 3D Walk-In</Link>
            <Link href="/v3">V3 Liquid Silk</Link>
            <a href={`https://wa.me/${BUSINESS.phone}`} target="_blank" rel="noopener noreferrer">
              WhatsApp {BUSINESS.displayPhone}
            </a>
          </div>
        </div>
      </footer>

      {/* Shared-Element Fly-Open Bespoke Product Stage */}
      {selected ? (
        <div
          className={styles.stageBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="v4StageTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className={styles.stage}>
            <button
              type="button"
              className={styles.stageClose}
              onClick={() => setSelected(null)}
              aria-label="Close product stage"
            >
              ← Back
            </button>

            <div
              ref={stageMediaRef}
              className={`${styles.stageMedia} ${selected.look.darkSurface ? styles.stageMediaDark : ''}`}
            >
              <Image
                src={selected.look.image}
                alt={selected.look.alt}
                fill
                quality={85}
                sizes="(max-width: 820px) 100vw, 540px"
                style={{ objectFit: 'cover', objectPosition: selected.look.objectPosition }}
              />
            </div>

            <div className={styles.stagePanel}>
              <div>
                <p className={styles.stageEyebrow}>
                  Look {selected.look.code} · {selected.look.categoryLabel}
                </p>
                <h2 id="v4StageTitle" className={styles.stageTitle}>
                  {selected.look.name}
                </h2>
              </div>

              <div className={styles.stagePriceRow}>
                <span className={styles.stagePrice}>{formatPrice(selected.look.priceGhs)}</span>
                <span className={styles.stageTurn}>{selected.look.turnaround}</span>
              </div>

              <div>
                <span className={styles.fieldLabel}>Select Size</span>
                <div className={styles.sizeRow} role="radiogroup" aria-label="Select size">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`${styles.sizeBtn} ${size === s ? styles.sizeBtnActive : ''}`}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {size === 'Custom' ? (
                  <div className={styles.customGrid}>
                    <label>
                      Bust (in)
                      <input inputMode="decimal" value={bust} onChange={(e) => setBust(e.target.value)} placeholder="36" />
                    </label>
                    <label>
                      Waist (in)
                      <input inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="28" />
                    </label>
                    <label>
                      Hips (in)
                      <input inputMode="decimal" value={hips} onChange={(e) => setHips(e.target.value)} placeholder="40" />
                    </label>
                    <label>
                      Length (in)
                      <input inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder="44" />
                    </label>
                  </div>
                ) : null}
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="v4Fabric">
                  Preferred Fabric
                </label>
                <select id="v4Fabric" className={styles.selectInput} value={fabricId} onChange={(e) => setFabricId(e.target.value)}>
                  {FABRICS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({formatPrice(f.pricePerYardGhs)}/yd)
                    </option>
                  ))}
                  <option value="OWN">I Will Supply My Own Fabric</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="v4Delivery">
                  Fitting &amp; Delivery
                </label>
                <select id="v4Delivery" className={styles.selectInput} value={delivery} onChange={(e) => setDelivery(e.target.value)}>
                  <option>Sowutuom Atelier Fitting (Accra)</option>
                  <option>Accra Courier Delivery</option>
                  <option>Worldwide DHL Express</option>
                </select>
              </div>

              <details className={styles.accordion} open>
                <summary>Silhouette &amp; Craftsmanship</summary>
                <p>{selected.look.description}</p>
              </details>

              <details className={styles.accordion}>
                <summary>Fittings &amp; Worldwide DHL</summary>
                <p>
                  Cut individually by {BUSINESS.founder} at {BUSINESS.address}. In-person fittings available Mon–Sat, or remote WhatsApp measurement guidance with tracked DHL Express shipping worldwide.
                </p>
              </details>

              <div className={styles.stageActions}>
                <button type="button" className={styles.btnPrimary} onClick={handleAddSelected}>
                  Add to Atelier Bag
                </button>
                <button type="button" className={styles.btnBronze} onClick={handleWaBook}>
                  Book Direct on WhatsApp →
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <V1Overlays
        bagOpen={bagOpen}
        menuOpen={false}
        modalOpen={modalOpen}
        modalMode={modalMode}
        initialLookId={LOOKS[0].id}
        initialFabricId={FABRICS[0].id}
        onCloseAll={() => {
          setBagOpen(false);
          setModalOpen(false);
        }}
        onSetModalMode={setModalMode}
        onOpenModal={(mode) => {
          setModalMode(mode);
          setModalOpen(true);
        }}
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
