'use client';

import Image from 'next/image';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAtelier } from '@/context/AtelierContext';
import { EditorialLook, FabricItem, getFabricById, LOOKS } from '@/lib/catalog';
import styles from './v1.module.css';

interface V1RunwayHeroProps {
  onCommissionLook: (lookId: string, fabricId?: string) => void;
  onToast: (msg: string) => void;
  onOpenBag: () => void;
}

interface RailEntry {
  key: string;
  kind: 'piece' | 'fabric';
  label: string;
  name: string;
  priceGhs: number;
  image: string;
  suffix: string;
  look: EditorialLook;
  fabric?: FabricItem;
}

// Depth table from Maison Vell (d = -1 leaving past rail to d = 5 arriving from haze)
const KX = [1.18, 0.73, 0.49, 0.34, 0.23, 0.145, 0.08];
const KF = [1.12, 0.9, 0.79, 0.72, 0.67, 0.63, 0.6];
const KH = [1.08, 0.8, 0.57, 0.43, 0.33, 0.25, 0.18];
const KB = [0, 0, 1.4, 3.8, 7.5, 11.5, 16];
const KO = [1, 1, 1, 1, 0.86, 0.5, 0];

// Mobile depth table: front model centered clearly with neighbors peeking left
const MX = [1.35, 0.62, 0.24, 0.04, -0.1, -0.2, -0.25];
const MF = [1.06, 0.94, 0.88, 0.84, 0.82, 0.8, 0.78];
const MH = [1.04, 0.86, 0.68, 0.52, 0.4, 0.3, 0.22];

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const wrap = (x: number, n: number) => ((x % n) + n) % n;

export function V1RunwayHero({ onCommissionLook, onToast, onOpenBag }: V1RunwayHeroProps) {
  const { formatPrice, addToBag } = useAtelier();
  const runwayLooks = useMemo(() => LOOKS.slice(0, 6), []);
  const N = runwayLooks.length;

  const railItems = useMemo<RailEntry[]>(() => {
    const list: RailEntry[] = [];
    runwayLooks.forEach((look) => {
      const fab = getFabricById(look.defaultFabricId);
      list.push({
        key: `p-${look.id}`,
        kind: 'piece',
        label: 'Bespoke Look',
        name: look.name,
        priceGhs: look.priceGhs,
        image: look.image,
        suffix: '',
        look
      });
      list.push({
        key: `f-${look.id}-${fab.id}`,
        kind: 'fabric',
        label: 'Paired Fabric',
        name: fab.name,
        priceGhs: fab.pricePerYardGhs,
        image: fab.image,
        suffix: ' / yd',
        look,
        fabric: fab
      });
    });
    return list;
  }, [runwayLooks]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [favs, setFavs] = useState<Record<string, boolean>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const rollRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const modelElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const railElsRef = useRef<(HTMLElement | null)[]>([]);

  const targetRef = useRef(0);
  const activeIdxRef = useRef(0);

  const stepLook = (delta: number) => {
    targetRef.current = Math.round(targetRef.current) + delta;
    const nextIdx = wrap(Math.round(targetRef.current), N);
    activeIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!stage) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let p = 0;
    let last = performance.now();
    let W = stage.clientWidth;
    let H = stage.clientHeight;
    let isSmall = window.innerWidth <= 820;
    let base = isSmall ? H * 0.9 : H * 0.96;
    let cardS = isSmall ? 184 : (rail?.clientHeight || 600) / 3;
    let dirty = true;
    let rafId = 0;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let down = false;
    let sx = 0;
    let st = 0;
    let moved = 0;
    let wheelT: ReturnType<typeof setTimeout> | null = null;
    const lastFilters = new Array<string>(N).fill('');
    const lastOps = new Array<string>(N).fill('');

    const sizeAll = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      isSmall = window.innerWidth <= 820;
      base = isSmall ? H * 0.9 : H * 0.96;
      modelElsRef.current.forEach((el) => {
        if (!el) return;
        el.style.width = `${base * 0.75}px`;
        el.style.height = `${base}px`;
      });
      if (rail && !isSmall) {
        cardS = rail.clientHeight / 3;
        railElsRef.current.forEach((el) => {
          if (el) el.style.height = `${cardS}px`;
        });
      }
      dirty = true;
    };

    const paint = () => {
      const xArr = isSmall ? MX : KX;
      const fArr = isSmall ? MF : KF;
      const hArr = isSmall ? MH : KH;
      modelElsRef.current.forEach((el, i) => {
        if (!el) return;
        let d = wrap(i - p, N);
        if (d > N - 1) d -= N;
        const k = clamp(d + 1, 0, 6);
        const a = Math.floor(k);
        const b = Math.min(6, a + 1);
        const t = k - a;
        const mix = (arr: number[]) => arr[a] + (arr[b] - arr[a]) * t;
        const h = mix(hArr) * H;
        const s = h / Math.max(1, base);
        const w = h * 0.75;
        const x = mix(xArr) * W - w / 2;
        const y = mix(fArr) * H - h;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        const f = mix(KB) / Math.max(0.1, s);
        const fs = f < 0.25 ? 'none' : `blur(${Math.min(18, f).toFixed(1)}px)`;
        const o = mix(KO).toFixed(3);
        if (fs !== lastFilters[i]) {
          lastFilters[i] = fs;
          el.style.filter = fs;
        }
        if (o !== lastOps[i]) {
          lastOps[i] = o;
          el.style.opacity = o;
        }
        el.style.zIndex = String(100 - Math.round(d * 10));
      });

      if (!isSmall && rail) {
        const all = cardS * railItems.length;
        railElsRef.current.forEach((el, i) => {
          if (!el) return;
          let pos = wrap(i * cardS - p * 2 * cardS, all);
          if (pos > all - cardS) pos -= all;
          el.style.transform = `translate3d(0,${pos.toFixed(1)}px,0)`;
        });
      }

      if (rollRef.current) {
        const rowH = 36;
        rollRef.current.style.transform = `translate3d(0,${(-wrap(p, N) * rowH).toFixed(1)}px,0)`;
      }
    };

    const syncCaption = () => {
      const idx = wrap(Math.round(targetRef.current), N);
      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
      }
    };

    const onResize = () => sizeAll();
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !isSmall) {
        stage.classList.add(styles.stageHasMouse);
        ringRef.current?.classList.add(styles.ringShow);
      }
    };
    const onLeave = () => {
      stage.classList.remove(styles.stageHasMouse);
      ringRef.current?.classList.remove(styles.ringShow);
    };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      targetRef.current = st + dx / Math.max(140, W * 0.24);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      down = true;
      sx = e.clientX;
      st = targetRef.current;
      moved = 0;
      stage.classList.add(styles.stageDragging);
      if (ringRef.current) {
        ringRef.current.classList.add(styles.ringDrag);
        ringRef.current.textContent = 'Move';
      }
      stage.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      stage.classList.remove(styles.stageDragging);
      if (ringRef.current) {
        ringRef.current.classList.remove(styles.ringDrag);
        ringRef.current.textContent = 'Drag';
      }
      if (moved < 6) {
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.getAttribute('data-runway-idx') !== null);
        if (hit) {
          const hitIdx = Number(hit.getAttribute('data-runway-idx'));
          const d = Math.round(wrap(hitIdx - targetRef.current, N));
          if (d > 0 && d < N) targetRef.current = Math.round(targetRef.current) + d;
        }
      } else {
        targetRef.current = Math.round(targetRef.current);
      }
      syncCaption();
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
        e.preventDefault();
        targetRef.current += clamp(e.deltaX, -120, 120) / 380;
        if (wheelT) clearTimeout(wheelT);
        wheelT = setTimeout(() => {
          targetRef.current = Math.round(targetRef.current);
          syncCaption();
        }, 140);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'ArrowRight') {
        targetRef.current = Math.round(targetRef.current) + 1;
        syncCaption();
      } else if (e.key === 'ArrowLeft') {
        targetRef.current = Math.round(targetRef.current) - 1;
        syncCaption();
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('wheel', onWheel, { passive: false });

    const loop = (now: number) => {
      const dt = Math.min(50, now - last) || 16;
      last = now;
      const was = p;
      const target = targetRef.current;
      if (calm) p = target;
      else p += (target - p) * (1 - Math.exp(-dt * 0.0072));
      if (Math.abs(target - p) < 0.0004) p = target;
      if (p !== was || dirty) {
        dirty = false;
        paint();
      }
      cx += (mx - cx) * 0.28;
      cy += (my - cy) * 0.28;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    sizeAll();
    paint();
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      if (wheelT) clearTimeout(wheelT);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [N, railItems.length]);

  const activeLook = runwayLooks[activeIdx];

  const handleToggleFav = (key: string) => {
    setFavs((prev) => {
      const next = !prev[key];
      onToast(next ? 'Saved to favorites' : 'Removed from favorites');
      return { ...prev, [key]: next };
    });
  };

  const handleAddRail = (entry: RailEntry) => {
    if (entry.kind === 'piece') {
      addToBag({
        id: entry.look.id,
        category: 'tailoring',
        name: entry.look.name,
        priceGhs: entry.look.priceGhs,
        qty: 1,
        meta: 'Made to Measure',
        image: entry.look.image
      });
      onToast(`Added ${entry.look.name}`);
    } else if (entry.fabric) {
      addToBag({
        id: entry.fabric.id,
        category: 'fabric',
        name: entry.fabric.name,
        priceGhs: entry.fabric.pricePerYardGhs,
        qty: 4,
        yards: 4,
        image: entry.fabric.image
      });
      onToast(`Added 4 yd ${entry.fabric.name}`);
    }
    onOpenBag();
  };

  return (
    <section className={styles.runwayHero} id="runway" aria-label="Runway Depth Lookbook">
      {/* Mobile-only clean header bar ABOVE the models */}
      <div className={styles.mobileIntroBar}>
        <div>
          <p className={styles.eyebrow}>Accra Atelier</p>
          <h1 className={styles.mobileHeroTitle}>
            Cut to Your <em>Exact Fit.</em>
          </h1>
        </div>
        <div className={styles.mobileArrows}>
          <button type="button" className={styles.stageArrow} onClick={() => stepLook(-1)} aria-label="Previous look">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </button>
          <button type="button" className={styles.stageArrow} onClick={() => stepLook(1)} aria-label="Next look">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Depth Runway Stage */}
      <div className={styles.stage} ref={stageRef} tabIndex={0} aria-label="Swipe or use arrows to browse looks">
        <div className={styles.line}>
          {runwayLooks.map((look, i) => (
            <div
              key={look.id}
              data-runway-idx={i}
              ref={(el) => {
                modelElsRef.current[i] = el;
              }}
              className={styles.modelCard}
            >
              <div className={styles.modelImgWrap}>
                <Image
                  src={look.image}
                  alt={look.alt}
                  fill
                  priority={i < 3}
                  quality={85}
                  sizes="(max-width: 820px) 72vw, 38vw"
                  style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                />
              </div>
              <span className={styles.mIdx}>{look.code}</span>
            </div>
          ))}
        </div>

        {/* Desktop overlay copy */}
        <div className={styles.desktopIntro}>
          <p className={styles.eyebrow}>Accra Atelier · Made to Measure</p>
          <h1 className={styles.heroTitle}>
            Cut to Your
            <br />
            <em>Exact Silhouette.</em>
          </h1>
          <p className={styles.heroCopy}>
            Drag the runway to bring each bespoke piece forward. Sewn in Roman Hills, Sowutuom and delivered worldwide in 7–14 days.
          </p>
        </div>

        <div className={styles.dragHint}>Drag · Arrows · Click a Look</div>

        <div className={styles.desktopLookDock}>
          <div className={styles.lookCounterRow}>
            <span className={styles.lookLabel}>Look</span>
            <span className={styles.lookWin}>
              <span className={styles.lookRoll} ref={rollRef}>
                {Array.from({ length: N + 1 }).map((_, idx) => (
                  <b key={idx}>{String((idx % N) + 1).padStart(2, '0')}</b>
                ))}
              </span>
            </span>
            <span className={styles.lookLabel}>/ 06</span>
          </div>
          <p className={styles.activeLookName}>{activeLook.name}</p>
          <p className={styles.activeLookSub}>
            {activeLook.categoryLabel} · {formatPrice(activeLook.priceGhs)} · {activeLook.turnaround}
          </p>
          <div className={styles.heroBtns}>
            <button
              type="button"
              className={styles.btn}
              onClick={() => onCommissionLook(activeLook.id, activeLook.defaultFabricId)}
            >
              Commission This Look →
            </button>
            <a href="#collections" className={`${styles.btn} ${styles.btnOutline}`}>
              Explore Collections ↓
            </a>
          </div>
        </div>

        <div className={styles.stageControls}>
          <button type="button" className={styles.stageArrow} onClick={() => stepLook(-1)} aria-label="Previous look">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </button>
          <button type="button" className={styles.stageArrow} onClick={() => stepLook(1)} aria-label="Next look">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <div className={styles.ringCursor} ref={ringRef} aria-hidden="true">
          Drag
        </div>
      </div>

      {/* Mobile-only Active Look Dock cleanly BELOW the models */}
      <div className={styles.mobileLookDock}>
        <div className={styles.lookCounterRow}>
          <span className={styles.lookLabel}>
            Look {activeLook.code} / 06 · {activeLook.categoryLabel}
          </span>
        </div>
        <p className={styles.activeLookName}>{activeLook.name}</p>
        <p className={styles.activeLookSub}>
          {formatPrice(activeLook.priceGhs)} · {activeLook.turnaround}
        </p>
        <div className={styles.heroBtns}>
          <button
            type="button"
            className={styles.btn}
            onClick={() => onCommissionLook(activeLook.id, activeLook.defaultFabricId)}
          >
            Commission Look →
          </button>
          <a href="#collections" className={`${styles.btn} ${styles.btnOutline}`}>
            All 9 Looks ↓
          </a>
        </div>
      </div>

      {/* Desktop Synced Infinite-Wrapping Rail */}
      <aside className={styles.desktopRail} ref={railRef} aria-label="Tailored look and paired fabric">
        {railItems.map((entry, i) => (
          <article
            key={entry.key}
            ref={(el) => {
              railElsRef.current[i] = el;
            }}
            className={`${styles.railCard} ${i % 2 ? styles.railCardAlt : ''}`}
          >
            <div className={styles.railTop}>
              <span className={styles.railKind}>{entry.label}</span>
              <button
                type="button"
                className={`${styles.favBtn} ${favs[entry.key] ? styles.favActive : ''}`}
                aria-pressed={Boolean(favs[entry.key])}
                aria-label={`Save ${entry.name}`}
                onClick={() => handleToggleFav(entry.key)}
              >
                <svg viewBox="0 0 24 24">
                  <path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" />
                </svg>
              </button>
            </div>
            <div
              className={styles.railShot}
              onClick={() =>
                onCommissionLook(
                  entry.kind === 'piece' ? entry.look.id : 'CUSTOM',
                  entry.fabric?.id ?? entry.look.defaultFabricId
                )
              }
            >
              <Image
                src={entry.image}
                alt={entry.name}
                fill
                priority={i < 3}
                quality={80}
                sizes="340px"
                style={{ objectFit: 'cover', objectPosition: entry.kind === 'piece' ? '50% 10%' : '50% 50%' }}
              />
            </div>
            <div className={styles.railMeta}>
              <div className={styles.railMetaText}>
                <h3>{entry.name}</h3>
                <span>
                  {formatPrice(entry.priceGhs)}
                  {entry.suffix}
                </span>
              </div>
              <button
                type="button"
                className={styles.addPlus}
                aria-label={`Add ${entry.name} to bag`}
                onClick={() => handleAddRail(entry)}
              />
            </div>
          </article>
        ))}
      </aside>

      {/* Mobile Scroll-Snap Paired Rail */}
      <div className={styles.mobileRailWrap}>
        <p className={styles.mobileRailLabel}>Swipe Looks &amp; Paired Fabrics →</p>
        <div className={styles.mobileRail}>
          {railItems.map((entry) => (
            <article key={`m-${entry.key}`} className={styles.mobileRailCard}>
              <div className={styles.railTop}>
                <span className={styles.railKind}>{entry.label}</span>
                <button
                  type="button"
                  className={`${styles.favBtn} ${favs[entry.key] ? styles.favActive : ''}`}
                  aria-pressed={Boolean(favs[entry.key])}
                  aria-label={`Save ${entry.name}`}
                  onClick={() => handleToggleFav(entry.key)}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" />
                  </svg>
                </button>
              </div>
              <div
                className={styles.mobileRailShot}
                onClick={() =>
                  onCommissionLook(
                    entry.kind === 'piece' ? entry.look.id : 'CUSTOM',
                    entry.fabric?.id ?? entry.look.defaultFabricId
                  )
                }
              >
                <Image
                  src={entry.image}
                  alt={entry.name}
                  fill
                  quality={78}
                  sizes="184px"
                  style={{ objectFit: 'cover', objectPosition: entry.kind === 'piece' ? '50% 10%' : '50% 50%' }}
                />
              </div>
              <div className={styles.railMeta}>
                <div className={styles.railMetaText}>
                  <h3>{entry.name}</h3>
                  <span>
                    {formatPrice(entry.priceGhs)}
                    {entry.suffix}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.addPlus}
                  aria-label={`Add ${entry.name} to bag`}
                  onClick={() => handleAddRail(entry)}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
