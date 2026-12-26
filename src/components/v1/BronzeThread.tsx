'use client';

import React, { useEffect, useRef, useState } from 'react';

interface BronzeThreadProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

interface ThreadGeom {
  w: number;
  h: number;
  d: string;
}

export function BronzeThread({ containerRef }: BronzeThreadProps) {
  const [geom, setGeom] = useState<ThreadGeom>({ w: 0, h: 0, d: '' });
  const pathRef = useRef<SVGPathElement | null>(null);
  const needleRef = useRef<SVGGElement | null>(null);
  const totalLenRef = useRef(0);
  const drawnLenRef = useRef(0);
  const targetLenRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const buildPath = () => {
      const rect = el.getBoundingClientRect();
      const W = Math.round(rect.width);
      const H = Math.round(rect.height);
      if (W <= 0 || H <= 0) return;

      const isMobile = W <= 820;
      const stops = Array.from(el.querySelectorAll<HTMLElement>('[data-thread-stop]'));
      const pts: Array<[number, number]> = [];

      if (isMobile) {
        // Gentle vertical bronze stitch hugging the right gutter so text & faces stay clear
        pts.push([W - 10, 42]);
        stops.forEach((stop, i) => {
          const sr = stop.getBoundingClientRect();
          const top = sr.top - rect.top + 18;
          const mid = sr.top - rect.top + sr.height * 0.52;
          pts.push([i % 2 === 0 ? W - 16 : W - 8, Math.max(60, Math.min(H - 60, top))]);
          pts.push([i % 2 === 0 ? W - 8 : W - 17, Math.max(80, Math.min(H - 36, mid))]);
        });
        pts.push([W - 10, Math.max(100, H - 18)]);
      } else {
        // Editorial outer-margin S-curve weaving down between sections
        const leftMargin = Math.max(18, Math.min(34, W * 0.02));
        const rightMargin = W - leftMargin;
        pts.push([rightMargin, 28]);
        stops.forEach((stop, i) => {
          const sr = stop.getBoundingClientRect();
          const yTop = Math.max(60, sr.top - rect.top + 24);
          const yEnd = Math.min(H - 30, sr.top - rect.top + sr.height * 0.65);
          const sideX = i % 2 === 0 ? rightMargin : leftMargin;
          const swayX = i % 2 === 0 ? rightMargin - 10 : leftMargin + 10;
          pts.push([sideX, yTop]);
          pts.push([swayX, yEnd]);
        });
        pts.push([leftMargin, Math.max(100, H - 18)]);
      }

      // Deduplicate non-increasing y coordinates for clean downward cubic curves
      const clean: Array<[number, number]> = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        if (pts[i][1] > clean[clean.length - 1][1] + 24) {
          clean.push(pts[i]);
        }
      }

      let d = `M ${clean[0][0].toFixed(1)} ${clean[0][1].toFixed(1)}`;
      for (let i = 1; i < clean.length; i++) {
        const [x0, y0] = clean[i - 1];
        const [x, y] = clean[i];
        const m = (y - y0) * 0.45;
        d += ` C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x.toFixed(1)} ${(y - m).toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      setGeom({ w: W, h: H, d });
    };

    buildPath();
    const ro = new ResizeObserver(buildPath);
    ro.observe(el);
    window.addEventListener('resize', buildPath, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', buildPath);
    };
  }, [containerRef]);

  useEffect(() => {
    const pathEl = pathRef.current;
    const container = containerRef.current;
    if (!pathEl || !container || !geom.d) return;

    const totalLen = pathEl.getTotalLength();
    totalLenRef.current = totalLen;
    pathEl.style.strokeDasharray = `${totalLen}`;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const placeNeedle = (len: number) => {
      const g = needleRef.current;
      if (!g || totalLen <= 0) return;
      const clamped = Math.max(0, Math.min(totalLen, len));
      const p = pathEl.getPointAtLength(clamped);
      const p2 = pathEl.getPointAtLength(Math.min(totalLen, clamped + 4));
      const angle = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
      g.setAttribute('transform', `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      g.style.opacity = clamped > 6 && clamped < totalLen - 2 ? '1' : '0';
    };

    if (reduced) {
      pathEl.style.strokeDashoffset = '0';
      if (needleRef.current) needleRef.current.style.opacity = '0';
      return;
    }

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const leadY = window.innerHeight * 0.62 - rect.top;
      const ratio = Math.max(0, Math.min(1, leadY / Math.max(1, rect.height)));
      return ratio * totalLen;
    };

    const tick = () => {
      rafRef.current = 0;
      targetLenRef.current = computeTarget();
      const diff = targetLenRef.current - drawnLenRef.current;
      if (Math.abs(diff) < 0.6) {
        drawnLenRef.current = targetLenRef.current;
      } else {
        drawnLenRef.current += diff * 0.14;
        rafRef.current = requestAnimationFrame(tick);
      }
      pathEl.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLenRef.current).toFixed(1)}`;
      placeNeedle(drawnLenRef.current);
    };

    const onScroll = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    drawnLenRef.current = computeTarget();
    pathEl.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLenRef.current).toFixed(1)}`;
    placeNeedle(drawnLenRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [geom, containerRef]);

  if (!geom.d || geom.w === 0 || geom.h === 0) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 2
      }}
    >
      {/* Subtle guiding basting stitch ahead of the bronze thread */}
      <path
        d={geom.d}
        fill="none"
        stroke="#8B7355"
        strokeWidth="1.25"
        strokeDasharray="4 9"
        strokeOpacity="0.24"
        strokeLinecap="round"
      />
      {/* Active bronze thread drawn ahead of scroll */}
      <path
        ref={pathRef}
        d={geom.d}
        fill="none"
        stroke="#8B7355"
        strokeWidth="2.1"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />
      {/* Delicate bronze needle tip following the drawn edge */}
      <g ref={needleRef} style={{ opacity: 0, transition: 'opacity 0.25s ease' }}>
        <line x1="-8" y1="0" x2="7" y2="0" stroke="#8B7355" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="-6.5" cy="0" rx="2.4" ry="1.2" fill="#FAF8F5" stroke="#8B7355" strokeWidth="1.1" />
        <circle cx="0" cy="0" r="3" fill="#8B7355" />
      </g>
    </svg>
  );
}
