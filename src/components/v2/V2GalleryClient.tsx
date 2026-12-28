'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, getFabricById, LookCategory, LOOKS } from '@/lib/catalog';
import { trackMetaEvent } from '@/lib/tracking';
import { CURRENCIES, formatBespokeRequestMessage, formatBagOrderMessage, formatQuickEnquiryMessage, buildWaLink } from '@/lib/whatsapp';
import styles from './v2.module.css';

type Mode = 'walk' | 'glide' | 'focus' | 'page' | 'list';

interface FrameEntry {
  slot: number;
  idx: number;
  side: 'out' | 'in';
  a: number;
  group: THREE.Group;
  print: THREE.Mesh;
}

interface Pose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

const LIST_FILTERS: { id: 'all' | LookCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'occasion', label: 'Occasionwear' },
  { id: 'corsets', label: 'Corsets & Sets' },
  { id: 'suiting', label: 'Executive Suiting' },
  { id: 'hishers', label: 'His & Hers' },
  { id: 'menswear', label: 'Menswear' }
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Custom Measurements'];
const DELIVERIES = ['Sowutuom Atelier', 'Accra Courier', 'Worldwide DHL'];
const TURNAROUNDS = ['Standard (7–14 Days)', 'Express (4–5 Days)'];

const R = 18;
const RIN = 12.2;
const H = 6.2;
const N = 36;
const STEP = (Math.PI * 2) / N;
const PW = 1.36;
const PH = PW * (4 / 3);
const PY = 1.95;

const WALK: Omit<Pose, 'th'> = { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
const FOCUS: Omit<Pose, 'th'> = { r: R - 4.26, yaw: Math.PI / 2, y: PY - 0.52, pitch: 0 };
const FOCUS_IN: Omit<Pose, 'th'> = { r: RIN + 4.26, yaw: -Math.PI / 2, y: PY - 0.52, pitch: 0 };
const WALK_M: Omit<Pose, 'th'> = { r: 15.4, yaw: -0.36, y: 1.92, pitch: -0.1 };
const FOCUS_M: Omit<Pose, 'th'> = { r: R - 5.1, yaw: Math.PI / 2, y: PY - 0.72, pitch: 0 };
const FOCUS_M_IN: Omit<Pose, 'th'> = { r: RIN + 5.1, yaw: -Math.PI / 2, y: PY - 0.72, pitch: 0 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const glidePose = (a: Pose, b: Pose, t: number): Pose => {
  const m = 1 - Math.pow(1 - t, 4);
  const q = 1 - Math.pow(1 - t, 2);
  const c = 1 - Math.pow(1 - t, 3);
  return { th: lerp(a.th, b.th, m), r: lerp(a.r, b.r, c), yaw: lerp(a.yaw, b.yaw, q), y: lerp(a.y, b.y, c), pitch: lerp(a.pitch, b.pitch, c) };
};
const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  th: lerp(a.th, b.th, t),
  r: lerp(a.r, b.r, t),
  yaw: lerp(a.yaw, b.yaw, t),
  y: lerp(a.y, b.y, t),
  pitch: lerp(a.pitch, b.pitch, t)
});
const expo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export default function V2GalleryClient() {
  const { currency, cycleCurrency, formatPrice, bag, bagCount, bagTotalGhs, addToBag, updateBagQty, removeBagItem } = useAtelier();

  const [mode, setMode] = useState<Mode>('walk');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [listCat, setListCat] = useState<'all' | LookCategory>('all');
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [atelierOpen, setAtelierOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [saved, setSaved] = useState<Record<number, boolean>>({});

  // Piece configurator state
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedFabric, setSelectedFabric] = useState('Signature Look Fabric');
  const [selectedDelivery, setSelectedDelivery] = useState(DELIVERIES[0]);
  const [selectedTurn, setSelectedTurn] = useState(TURNAROUNDS[0]);
  const [qty, setQty] = useState(1);
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [lenVal, setLenVal] = useState('');
  const [openAcc, setOpenAcc] = useState<number | null>(0);

  // Bag checkout fields
  const [dName, setDName] = useState('');
  const [dDate, setDDate] = useState('');
  const [dLoc, setDLoc] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const galRef = useRef<HTMLElement>(null);
  const modeRef = useRef<Mode>('walk');
  const formatPriceRef = useRef(formatPrice);
  const drawLabelsRef = useRef<(() => void) | null>(null);
  const actionsRef = useRef<{
    focusSlot: (s: number) => void;
    stepBack: () => void;
    stepPrint: (d: number) => void;
    openFocused: () => void;
    focusByLookIdx: (idx: number) => void;
  } | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    formatPriceRef.current = formatPrice;
    drawLabelsRef.current?.();
  }, [formatPrice]);

  const activeLook = LOOKS[currentIdx];

  const fabricSwatches = useMemo(() => {
    const pair = getFabricById(activeLook.defaultFabricId);
    const alt = pair.id === FABRICS[0].id ? FABRICS[1] : FABRICS[0];
    return [
      { label: 'Signature Look Fabric', img: activeLook.image },
      { label: `${pair.name.split(' ').slice(0, 2).join(' ')} Wax`, img: pair.image },
      { label: alt.name.split(' ').slice(0, 2).join(' '), img: alt.image }
    ];
  }, [activeLook]);

  const openPiece = useCallback((idx: number) => {
    setCurrentIdx(idx);
    setQty(1);
    setSelectedFabric('Signature Look Fabric');
    setMode('page');
  }, []);

  const filteredList = useMemo(
    () => (listCat === 'all' ? LOOKS : LOOKS.filter((l) => l.category === listCat)),
    [listCat]
  );

  const searchMatches = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return LOOKS.filter((l) => !q || `${l.name} ${l.categoryLabel} ${l.description}`.toLowerCase().includes(q));
  }, [searchQ]);

  /* ---------------- Three.js Curved Hall ---------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const gal = galRef.current;
    if (!canvas || !gal) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      setLoaded(true);
      return;
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallQuery = window.matchMedia(
      '(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)'
    );
    const isPortrait = () => smallQuery.matches && window.innerWidth < window.innerHeight;
    const isMobile = () => smallQuery.matches;
    const D = () => (isPortrait() ? 0.14 + STEP * 0.9 : 0.14);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#181818');
    scene.fog = new THREE.Fog(new THREE.Color('#181818'), 10, 46);
    const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

    const gradTex = (stops: [number, string][], w = 4, h = 256) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d')!;
      const g = x.createLinearGradient(0, 0, 0, h);
      stops.forEach(([o, col]) => g.addColorStop(o, col));
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const outerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        map: gradTex([
          [0, '#141414'],
          [0.22, '#242424'],
          [0.62, '#212121'],
          [0.88, '#1A1A1A'],
          [1, '#121212']
        ])
      })
    );
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      new THREE.MeshBasicMaterial({
        map: gradTex([
          [0, '#151515'],
          [0.3, '#262626'],
          [0.8, '#202020'],
          [1, '#141414']
        ])
      })
    );
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const fCan = document.createElement('canvas');
    fCan.width = fCan.height = 1024;
    const fCtx = fCan.getContext('2d')!;
    const fg = fCtx.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
    fg.addColorStop(0, '#111111');
    fg.addColorStop(0.52, '#1C1B19');
    fg.addColorStop(1, '#131313');
    fCtx.fillStyle = fg;
    fCtx.fillRect(0, 0, 1024, 1024);
    const fTex = new THREE.CanvasTexture(fCan);
    fTex.colorSpace = THREE.SRGBColorSpace;
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: fTex }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceil = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: '#161616', side: THREE.BackSide })
    );
    ceil.rotation.x = -Math.PI / 2;
    ceil.position.y = H;
    scene.add(ceil);

    const makeTopGlow = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const x = c.getContext('2d')!;
      x.save();
      x.translate(128, 186);
      x.scale(1, 1.3);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
      g.addColorStop(0, 'rgba(220,185,138,0.90)');
      g.addColorStop(0.32, 'rgba(220,185,138,0.53)');
      g.addColorStop(0.66, 'rgba(220,185,138,0.17)');
      g.addColorStop(1, 'rgba(220,185,138,0)');
      x.fillStyle = g;
      x.fillRect(-128, -186, 256, 512);
      x.restore();
      x.globalCompositeOperation = 'destination-in';
      const v = x.createLinearGradient(0, 0, 0, 512);
      v.addColorStop(0, 'rgba(0,0,0,1)');
      v.addColorStop(0.4, 'rgba(0,0,0,1)');
      v.addColorStop(0.7, 'rgba(0,0,0,0.16)');
      v.addColorStop(0.9, 'rgba(0,0,0,0)');
      x.fillStyle = v;
      x.fillRect(0, 0, 256, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const makeShadow = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d')!;
      const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(0,0,0,0.52)');
      g.addColorStop(0.25, 'rgba(0,0,0,0.52)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const topGlow = makeTopGlow();
    const shadowTex = makeShadow();

    const texW = isMobile() ? 512 : 768;
    const texH = isMobile() ? 682 : 1024;
    const makePortraitTexture = (img: HTMLImageElement) => {
      const c = document.createElement('canvas');
      c.width = texW;
      c.height = texH;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(0, 0, texW, texH);
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const targetRatio = texW / texH;
      const srcRatio = iw / ih;
      let sx = 0,
        sy = 0,
        sw = iw,
        sh = ih;
      if (srcRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetRatio;
        sy = (ih - sh) * 0.12;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, texW, texH);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return tex;
    };

    const labelCanvases = LOOKS.map(() => {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 240;
      return c;
    });
    const labelTexs = labelCanvases.map((c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });

    const drawAllLabels = () => {
      LOOKS.forEach((look, i) => {
        const c = labelCanvases[i];
        const x = c.getContext('2d')!;
        x.clearRect(0, 0, c.width, c.height);
        x.fillStyle = '#D4C1A9';
        x.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
        x.fillText(look.categoryLabel.toUpperCase(), 24, 54);
        x.fillStyle = '#F5F5F5';
        x.font = '400 36px "DM Serif Display", Georgia, serif';
        const shortTitle = look.name.length > 30 ? `${look.name.slice(0, 29)}…` : look.name;
        x.fillText(shortTitle, 24, 114);
        x.fillStyle = 'rgba(245,245,245,0.82)';
        x.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
        x.fillText(`${formatPriceRef.current(look.priceGhs)} · BESPOKE`, 24, 174);
        labelTexs[i].needsUpdate = true;
      });
    };
    drawLabelsRef.current = drawAllLabels;

    const frames: FrameEntry[] = [];
    const printTexs: (THREE.CanvasTexture | null)[] = new Array(LOOKS.length).fill(null);
    const frameMat = new THREE.MeshBasicMaterial({ color: '#8B7355' });
    const frameGeo = new THREE.BoxGeometry(PW + 0.08, PH + 0.08, 0.06);
    const printGeo = new THREE.PlaneGeometry(PW, PH);
    const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
    const labelGeo = new THREE.PlaneGeometry(0.96, 0.96 * (240 / 640));

    const bentPlane = (w: number, h: number, rr: number, sign: number) => {
      const geo = new THREE.PlaneGeometry(w, h, 32, 1);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i);
        p.setZ(i, sign * (rr - Math.sqrt(rr * rr - px * px)));
      }
      p.needsUpdate = true;
      return geo;
    };
    const haloGeoOut = bentPlane(PW * 1.75, PH * 1.6, R - 0.02, 1);
    const haloGeoIn = bentPlane(PW * 1.75, PH * 1.6, RIN + 0.02, -1);

    const buildFrames = () => {
      drawAllLabels();
      const NI = 24;
      const list: { side: 'out' | 'in'; a: number; idx: number }[] = [];
      for (let s = 0; s < N; s++) list.push({ side: 'out', a: s * STEP, idx: s % LOOKS.length });
      for (let k = 0; k < NI; k++) list.push({ side: 'in', a: ((k + 0.5) * Math.PI * 2) / NI, idx: (k + 4) % LOOKS.length });
      list.forEach(({ side, a, idx }, s) => {
        const g = new THREE.Group();
        const rr = side === 'out' ? R - 0.02 : RIN + 0.02;
        g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a));
        if (side === 'out') g.lookAt(0, 0, 0);
        else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);

        const halo = new THREE.Mesh(
          side === 'out' ? haloGeoOut : haloGeoIn,
          new THREE.MeshBasicMaterial({ map: topGlow, transparent: true, depthWrite: false, fog: true })
        );
        halo.position.set(0, PY + PH * 0.276, 0.005);
        g.add(halo);

        const sh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
        sh.position.set(0.05, PY - 0.06, 0.01);
        g.add(sh);

        const fr = new THREE.Mesh(frameGeo, frameMat);
        fr.position.set(0, PY, 0.045);
        g.add(fr);

        const pr = new THREE.Mesh(
          printGeo,
          new THREE.MeshBasicMaterial({ map: printTexs[idx] ?? undefined, color: printTexs[idx] ? '#ffffff' : '#2a2a2a' })
        );
        pr.position.set(0, PY, 0.077);
        pr.userData.slot = s;
        g.add(pr);

        const lb = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: labelTexs[idx], transparent: true }));
        lb.position.set(-PW / 2 + 0.48, PY - PH / 2 - 0.36, 0.02);
        g.add(lb);

        scene.add(g);
        frames.push({ slot: s, idx, side, a, group: g, print: pr });
      });
    };

    const poseFor = (kind: 'walk' | 'focus', th: number, side: 'out' | 'in' = 'out'): Pose => {
      const inn = side === 'in';
      if (kind === 'walk') return { th, ...(isPortrait() ? WALK_M : WALK) };
      if (isPortrait()) return { th, ...(inn ? FOCUS_M_IN : FOCUS_M) };
      return { th, ...(inn ? FOCUS_IN : FOCUS) };
    };

    const tmpL = new THREE.Vector3();
    const tmpV = new THREE.Vector3();
    const applyPose = (p: Pose) => {
      const c = Math.cos(p.th);
      const s = Math.sin(p.th);
      camera.position.set(p.r * c, p.y, p.r * s);
      const tx = s;
      const tz = -c;
      const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * c;
      const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * s;
      tmpL.set(camera.position.x + dx, p.y + p.pitch, camera.position.z + dz);
      camera.lookAt(tmpL);
    };

    let th = D();
    let thTarget = th;
    let pose = poseFor('walk', th);
    let focusIdxSlot = -1;
    let glide: { from: Pose; to: Pose; t0: number; dur: number; then?: () => void } | null = null;
    let intro: { from: Pose; to: Pose; t0: number; dur: number } | null = null;
    let started = false;
    let disposed = false;

    const startGlide = (to: Pose, then?: () => void) => {
      glide = { from: { ...pose }, to, t0: performance.now(), dur: reduce ? 0 : 920, then };
      modeRef.current = 'glide';
      setMode('glide');
    };

    const focusSlot = (s: number) => {
      const f = frames[s];
      if (!f) return;
      let a = f.a;
      while (a - pose.th > Math.PI) a -= Math.PI * 2;
      while (a - pose.th < -Math.PI) a += Math.PI * 2;
      focusIdxSlot = s;
      setCurrentIdx(f.idx);
      setQty(1);
      setSelectedFabric('Signature Look Fabric');
      startGlide(poseFor('focus', a, f.side), () => {
        modeRef.current = 'focus';
        setMode('focus');
        th = thTarget = a + D();
      });
    };

    const stepBack = () => {
      if (modeRef.current !== 'focus') return;
      th = thTarget = pose.th + D();
      startGlide(poseFor('walk', th), () => {
        modeRef.current = 'walk';
        setMode('walk');
        focusIdxSlot = -1;
      });
    };

    const stepPrint = (d: number) => {
      thTarget = (Math.round((thTarget - D()) / STEP) - d) * STEP + D();
    };

    const openFocused = () => {
      if (focusIdxSlot >= 0 && frames[focusIdxSlot]) {
        const idx = frames[focusIdxSlot].idx;
        openPiece(idx);
      }
    };

    const focusByLookIdx = (idx: number) => {
      if (!frames.length) {
        modeRef.current = 'walk';
        setMode('walk');
        return;
      }
      const here = ((th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const match =
        frames
          .filter((f) => f.side === 'out' && f.idx === idx)
          .sort((a, b) => Math.abs(a.a - here) - Math.abs(b.a - here))[0] ?? frames[idx];
      pose = poseFor('walk', th);
      focusSlot(match.slot);
    };

    actionsRef.current = { focusSlot, stepBack, stepPrint, openFocused, focusByLookIdx };

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (x: number, y: number) => {
      if (!frames.length) return -1;
      const r = gal.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      camera.updateMatrixWorld(true);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(
        frames.map((f) => f.print),
        false
      )[0];
      return hit ? (hit.object.userData.slot as number) : -1;
    };

    const insideFocused = (x: number, y: number) => {
      if (focusIdxSlot < 0 || !frames[focusIdxSlot]) return false;
      const f = frames[focusIdxSlot];
      const r = gal.getBoundingClientRect();
      const pts = [
        [-PW / 2, PY + PH / 2],
        [PW / 2, PY + PH / 2],
        [-PW / 2, PY - PH / 2],
        [PW / 2, PY - PH / 2]
      ];
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
      pts.forEach(([px, py]) => {
        tmpV.set(px, py, 0.08);
        f.group.localToWorld(tmpV);
        tmpV.project(camera);
        const sx = r.left + ((tmpV.x + 1) / 2) * r.width;
        const sy = r.top + ((1 - tmpV.y) / 2) * r.height;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      });
      const pad = 16;
      return x >= x0 - pad && x <= x1 + pad && y >= y0 - pad && y <= y1 + pad;
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 68 : 56;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let drag: { x: number; y: number; th: number; moved: boolean; id: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (modeRef.current === 'page' || modeRef.current === 'list') return;
      drag = { x: e.clientX, y: e.clientY, th: thTarget, moved: false, id: e.pointerId };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      const thresh = modeRef.current === 'focus' ? 14 : 6;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > thresh && !drag.moved) {
        drag.moved = true;
        gal.classList.add(styles.galleryDragging);
        if (modeRef.current === 'focus') {
          stepBack();
          drag = null;
          gal.classList.remove(styles.galleryDragging);
          return;
        }
      }
      if (drag.moved && modeRef.current === 'walk') {
        thTarget = drag.th + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (isMobile() ? 0.0044 : 0.0022);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasDrag = drag.moved;
      drag = null;
      gal.classList.remove(styles.galleryDragging);
      if (wasDrag) return;
      const s = pick(e.clientX, e.clientY);
      if (modeRef.current === 'walk' && s >= 0) focusSlot(s);
      else if (modeRef.current === 'focus') {
        if (s === focusIdxSlot || insideFocused(e.clientX, e.clientY)) openFocused();
        else if (s >= 0) focusSlot(s);
        else stepBack();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (modeRef.current === 'page' || modeRef.current === 'list') return;
      e.preventDefault();
      if (modeRef.current === 'focus') {
        stepBack();
        return;
      }
      if (modeRef.current !== 'walk') return;
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      thTarget -= d * 0.0016;
    };

    gal.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    gal.addEventListener('wheel', onWheel, { passive: false });

    // Load responsive Next.js optimized textures with safe raw-path fallback
    const optWidth = isMobile() ? 640 : 1080;
    const optQ = isMobile() ? 80 : 85;
    const loadImageWithFallback = (src: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          const fb = new window.Image();
          fb.onload = () => resolve(fb);
          fb.onerror = () => resolve(null);
          fb.src = src;
        };
        img.src = `/_next/image?url=${encodeURIComponent(src)}&w=${optWidth}&q=${optQ}`;
      });

    const startRoom = () => {
      if (disposed || started) return;
      started = true;
      buildFrames();
      const end = poseFor('walk', th);
      pose = { ...end, th: end.th + (reduce ? 0 : 0.16), r: end.r - (reduce ? 0 : 0.35) };
      intro = { from: { ...pose }, to: end, t0: performance.now(), dur: reduce ? 0 : 1300 };
      setLoaded(true);
    };

    Promise.all(
      LOOKS.map(async (look, i) => {
        const img = await loadImageWithFallback(look.image);
        if (img && !disposed) {
          printTexs[i] = makePortraitTexture(img);
        }
      })
    ).then(startRoom);
    const failSafe = setTimeout(startRoom, 4500);

    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (intro) {
        const t = intro.dur ? Math.min(1, (now - intro.t0) / intro.dur) : 1;
        pose = mixPose(intro.from, intro.to, expo(t));
        if (t >= 1) intro = null;
      } else if (modeRef.current === 'walk') {
        const k = reduce ? 1 : 1 - Math.exp(-dt / 0.36);
        th += (thTarget - th) * k;
        pose = poseFor('walk', th);
      } else if (modeRef.current === 'glide' && glide) {
        const t = glide.dur ? Math.min(1, (now - glide.t0) / glide.dur) : 1;
        pose = glidePose(glide.from, glide.to, t);
        if (t >= 1) {
          const cb = glide.then;
          glide = null;
          cb?.();
        }
      }

      if (started && modeRef.current !== 'page' && modeRef.current !== 'list') {
        applyPose(pose);
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      clearTimeout(failSafe);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gal.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      gal.removeEventListener('wheel', onWheel);
      renderer.dispose();
      topGlow.dispose();
      shadowTex.dispose();
      fTex.dispose();
      printTexs.forEach((t) => t?.dispose());
      labelTexs.forEach((t) => t.dispose());
    };
  }, [openPiece]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        if (searchOpen || atelierOpen) {
          setSearchOpen(false);
          setAtelierOpen(false);
        } else if (bagOpen) {
          setBagOpen(false);
        } else if (modeRef.current === 'focus') {
          actionsRef.current?.stepBack();
        }
        return;
      }
      if (modeRef.current === 'walk' && !searchOpen && !atelierOpen && !bagOpen) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') actionsRef.current?.stepPrint(1);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') actionsRef.current?.stepPrint(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, atelierOpen, bagOpen]);

  const buildMeta = () => {
    const parts: string[] = [];
    if (selectedSize === 'Custom Measurements') {
      if (bust.trim()) parts.push(`B ${bust.trim()}"`);
      if (waist.trim()) parts.push(`W ${waist.trim()}"`);
      if (hips.trim()) parts.push(`H ${hips.trim()}"`);
      if (lenVal.trim()) parts.push(`L ${lenVal.trim()}"`);
    }
    const sizeText = parts.length ? `Custom (${parts.join(', ')})` : selectedSize;
    return `${sizeText} · ${selectedFabric} · ${selectedDelivery} · ${selectedTurn}`;
  };

  const handleAddPiece = () => {
    addToBag({
      id: activeLook.id,
      category: 'tailoring',
      name: activeLook.name,
      priceGhs: activeLook.priceGhs,
      qty,
      meta: buildMeta(),
      image: activeLook.image
    });
    setBagOpen(true);
  };

  const handleWaBook = () => {
    const msg = formatBespokeRequestMessage({
      businessName: BUSINESS.name,
      serviceType: selectedTurn,
      styleName: `${activeLook.name} (${formatPrice(activeLook.priceGhs)})`,
      fabricName: selectedFabric,
      sizingMode: selectedSize === 'Custom Measurements' ? 'custom' : 'standard',
      standardSize: selectedSize,
      measurements: { bust, waist, hips, length: lenVal },
      deliveryLocation: selectedDelivery
    });
    trackMetaEvent('Lead', {
      content_name: activeLook.name,
      content_category: '3D Gallery Bespoke Enquiry',
      value: activeLook.priceGhs,
      currency: 'GHS'
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  const handleBagCheckout = () => {
    if (!bag.length) return;
    const msg = formatBagOrderMessage({
      businessName: BUSINESS.name,
      items: bag,
      currency,
      customerName: dName,
      eventDate: dDate,
      deliveryLocation: dLoc
    });
    trackMetaEvent('Lead', {
      content_name: '3D Gallery Bag WhatsApp Order',
      value: bagTotalGhs,
      currency: 'GHS',
      num_items: bag.length
    });
    window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
  };

  const isPaged = mode === 'page' || mode === 'list';

  return (
    <div className={styles.root}>
      {/* Fixed Header */}
      <header className={`${styles.nav} ${isPaged ? styles.navPaged : ''}`}>
        <button
          type="button"
          className={styles.logo}
          aria-label={BUSINESS.name}
          onClick={() => {
            setBagOpen(false);
            actionsRef.current?.focusByLookIdx(currentIdx);
          }}
        >
          <span className={styles.logoDesktop}>
            <Image
              src="/assets/logos/logo-horizontal-light.png"
              alt={BUSINESS.name}
              fill
              priority
              sizes="148px"
              style={{ objectFit: 'contain', objectPosition: 'left center' }}
            />
          </span>
          <span className={styles.logoMobileIcon}>
            <Image
              src="/assets/logos/logo-icon-light.png"
              alt={BUSINESS.name}
              fill
              priority
              sizes="32px"
              style={{ objectFit: 'contain', objectPosition: 'center' }}
            />
          </span>
        </button>

        <nav className={styles.links} aria-label="Sections">
          <Link href="/">Home</Link>
          <Link href="/tailoring">Tailoring</Link>
          <Link href="/fabrics">Fabrics</Link>
          <Link href="/his-and-hers">His &amp; Hers</Link>
          <button type="button" onClick={() => setMode('list')}>
            Collection
          </button>
          <button type="button" onClick={() => setAtelierOpen(true)}>
            Atelier
          </button>
          <Link href="/book" className={styles.v1Link}>
            Book ↗
          </Link>
        </nav>

        <div className={styles.navRight}>
          <Link href="/" className={styles.mobileV1Pill}>
            Home ↗
          </Link>
          <button type="button" className={styles.searchBtn} onClick={() => setSearchOpen(true)} aria-label="Search looks">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <span>Search…</span>
            <kbd>⌘K</kbd>
          </button>
          <button type="button" className={styles.curBtn} onClick={cycleCurrency} title="Switch currency">
            {CURRENCIES[currency].label}
          </button>
          <a
            href={`https://wa.me/${BUSINESS.phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.iconBtn} ${styles.desktopOnlyIcon}`}
            aria-label="WhatsApp Concierge"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
          </a>
          <button type="button" className={styles.iconBtn} onClick={() => setBagOpen(true)} aria-label="Atelier Bag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8h14l1 13H6L5 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {bagCount > 0 ? <span className={styles.bagCount}>{bagCount}</span> : null}
          </button>
        </div>
      </header>

      {/* 3D Curved Gallery */}
      <main ref={galRef} className={styles.gallery} aria-label="3D Accra Atelier Gallery">
        <canvas ref={canvasRef} className={styles.glCanvas} />
        <div className={`${styles.veil} ${loaded ? styles.veilGone : ''}`} />
        {webglFailed ? (
          <div className={styles.webglFallback}>
            <h2 style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, fontSize: 32 }}>Explore the Collection</h2>
            <p style={{ color: 'rgba(245,245,245,0.68)', maxWidth: 380 }}>
              3D WebGL is unavailable on this device. Browse all 9 bespoke silhouettes in catalog view.
            </p>
            <button type="button" className={styles.add} style={{ flex: 'none', padding: '0 28px' }} onClick={() => setMode('list')}>
              OPEN ALL 9 LOOKS →
            </button>
          </div>
        ) : null}
      </main>

      {/* Gallery HUD */}
      <div className={`${styles.gui} ${isPaged ? styles.guiHidden : ''}`}>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.rbtn}
            aria-label="Previous look"
            onClick={() => {
              if (mode === 'focus') actionsRef.current?.stepBack();
              actionsRef.current?.stepPrint(-1);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.rbtn}
            aria-label="Next look"
            onClick={() => {
              if (mode === 'focus') actionsRef.current?.stepBack();
              actionsRef.current?.stepPrint(1);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <p className={styles.hint}>
          {mode === 'focus' ? (
            <>
              TAP CONFIGURE OR THE LOOK
              <br />
              SWIPE OR ESC TO STEP BACK
            </>
          ) : (
            <>
              SCROLL OR SWIPE TO WALK
              <br />
              TAP ANY LOOK TO STEP CLOSER
            </>
          )}
        </p>

        <div className={styles.toggle}>
          <button
            type="button"
            className={!isPaged ? styles.toggleOn : ''}
            onClick={() => actionsRef.current?.focusByLookIdx(currentIdx)}
          >
            GALLERY
          </button>
          <button type="button" className={mode === 'list' ? styles.toggleOn : ''} onClick={() => setMode('list')}>
            LIST
          </button>
        </div>

        <div className={`${styles.cap} ${mode === 'focus' ? styles.capHiddenMobile : ''}`}>
          <p className={styles.kicker}>YOU ARE WALKING PAST</p>
          <div className={styles.headrow}>
            <h1 className={styles.headline}>AKONWAA ATELIER</h1>
            <button type="button" className={styles.enter} onClick={() => setMode('list')}>
              ENTER THE COLLECTION →
            </button>
          </div>
        </div>
      </div>

      {/* Centered Clickable Focus Bar */}
      <div className={`${styles.focusBar} ${mode === 'focus' ? styles.focusBarOn : ''}`}>
        <button type="button" className={styles.focusOpen} onClick={() => actionsRef.current?.openFocused()}>
          CONFIGURE THIS LOOK →
        </button>
        <button type="button" className={styles.focusBack} onClick={() => actionsRef.current?.stepBack()}>
          STEP BACK
        </button>
      </div>

      {/* Piece Detail Page */}
      {mode === 'page' ? (
        <section className={styles.page} aria-label="Bespoke Piece Details">
          <div className={styles.pwrap}>
            <div className={styles.pgrid}>
              <div className={styles.pstick}>
                <div className={styles.pimg}>
                  <Image
                    src={activeLook.image}
                    alt={activeLook.alt}
                    fill
                    priority
                    quality={85}
                    sizes="(max-width: 820px) 92vw, 400px"
                    style={{ objectFit: 'cover', objectPosition: activeLook.objectPosition }}
                  />
                </div>
                <div className={styles.pmeta}>
                  <span>LOOK {activeLook.code} · BESPOKE</span>
                  <button
                    type="button"
                    onClick={() => {
                      const msg = formatQuickEnquiryMessage({
                        businessName: BUSINESS.name,
                        itemType: 'Bespoke Look',
                        itemName: activeLook.name,
                        priceLabel: formatPrice(activeLook.priceGhs),
                        question: 'Could you share fabric availability and fitting dates?'
                      });
                      trackMetaEvent('Lead', {
                        content_name: activeLook.name,
                        content_category: '3D Gallery Quick Enquiry',
                        value: activeLook.priceGhs,
                        currency: 'GHS'
                      });
                      window.open(buildWaLink(BUSINESS.phone, msg), '_blank', 'noopener,noreferrer');
                    }}
                  >
                    Ask on WhatsApp ↗
                  </button>
                  <button
                    type="button"
                    aria-pressed={Boolean(saved[currentIdx])}
                    aria-label="Save look"
                    onClick={() => setSaved((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill={saved[currentIdx] ? '#8B7355' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 3h12v18l-6-4-6 4V3z" />
                    </svg>
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className={styles.backChip}
                  onClick={() => actionsRef.current?.focusByLookIdx(currentIdx)}
                >
                  ← Return to 3D Atelier
                </button>
                <h2 className={styles.ptitle}>{activeLook.name}</h2>
                <p className={styles.partist}>
                  {activeLook.categoryLabel} · {activeLook.turnaround}
                </p>
                <p className={styles.pdesc}>{activeLook.description}</p>
                <p className={styles.pprice}>{formatPrice(activeLook.priceGhs)}</p>
                <p className={styles.ptax}>Crafted in Roman Hills, Sowutuom · Worldwide DHL Express available.</p>

                <div className={styles.grp}>
                  <p className={styles.glabel}>
                    Size<em>{selectedSize}</em>
                  </p>
                  <div className={styles.chips}>
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`${styles.chip} ${selectedSize === s ? styles.chipOn : ''}`}
                        onClick={() => setSelectedSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {selectedSize === 'Custom Measurements' ? (
                    <div className={styles.customMeas}>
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
                        <input inputMode="decimal" value={lenVal} onChange={(e) => setLenVal(e.target.value)} placeholder="44" />
                      </label>
                    </div>
                  ) : null}
                </div>

                <div className={styles.grp}>
                  <p className={styles.glabel}>
                    Fabric<em>{selectedFabric}</em>
                  </p>
                  <div className={styles.fchips}>
                    {fabricSwatches.map((sw) => (
                      <button
                        key={sw.label}
                        type="button"
                        className={`${styles.fchip} ${selectedFabric === sw.label ? styles.chipOn : ''}`}
                        onClick={() => setSelectedFabric(sw.label)}
                      >
                        <span className={styles.fchipThumb}>
                          <Image src={sw.img} alt={sw.label} fill sizes="48px" style={{ objectFit: 'cover', objectPosition: '50% 15%' }} />
                        </span>
                        {sw.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.grp}>
                  <p className={styles.glabel}>
                    Fitting &amp; Delivery<em>{selectedDelivery}</em>
                  </p>
                  <div className={styles.chips}>
                    {DELIVERIES.map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={`${styles.chip} ${selectedDelivery === d ? styles.chipOn : ''}`}
                        onClick={() => setSelectedDelivery(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.grp}>
                  <p className={styles.glabel}>
                    Turnaround<em>{selectedTurn}</em>
                  </p>
                  <div className={styles.chips}>
                    {TURNAROUNDS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`${styles.chip} ${selectedTurn === t ? styles.chipOn : ''}`}
                        onClick={() => setSelectedTurn(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.buy}>
                  <div className={styles.qty}>
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
                      −
                    </button>
                    <span>{qty}</span>
                    <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Increase">
                      +
                    </button>
                  </div>
                  <button type="button" className={styles.add} onClick={handleAddPiece}>
                    ADD TO ATELIER BAG
                  </button>
                </div>
                <button type="button" className={styles.waDirect} onClick={handleWaBook}>
                  BOOK THIS LOOK ON WHATSAPP →
                </button>

                <div className={styles.acc}>
                  {[
                    {
                      title: 'Sizing, Deposit & Fitting Assurance',
                      body: 'Every Tailored by Akonwaa piece is drafted to your individual measurements. A 50% deposit locks your slot, and every Accra commission includes 1 complimentary in-studio fitting & adjustment before pickup (with guided WhatsApp measurement verification for diaspora clients).'
                    },
                    {
                      title: '7–14 Day Craft & Worldwide Delivery',
                      body: 'Standard bespoke commissions finish in 7–14 days depending on hand-beading and structure. Express 4–5 day slots are available for urgent events. We deliver across Accra and ship worldwide via tracked DHL Express.'
                    },
                    {
                      title: 'Fabrics & Care',
                      body: 'We work exclusively with combed cotton wax prints, heavyweight bridal duchess satin, breathable suiting weaves, and fine lace. Dry clean structured corsets and suits; cool-steam wax-print midis inside out.'
                    }
                  ].map((item, idx) => (
                    <div key={item.title} className={styles.arow}>
                      <button type="button" onClick={() => setOpenAcc((prev) => (prev === idx ? null : idx))}>
                        <span>{item.title}</span>
                        <b>{openAcc === idx ? '−' : '+'}</b>
                      </button>
                      {openAcc === idx ? <p className={styles.abody}>{item.body}</p> : null}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.coll}>
              <h2>COMPLETE THE COLLECTION</h2>
              <div className={styles.cards}>
                {[1, 2, 3, 4].map((offset) => {
                  const idx = (currentIdx + offset) % LOOKS.length;
                  const look = LOOKS[idx];
                  return (
                    <button key={look.id} type="button" className={styles.card} onClick={() => openPiece(idx)}>
                      <span className={styles.cardThumb}>
                        <Image
                          src={look.image}
                          alt={look.alt}
                          fill
                          quality={80}
                          sizes="(max-width: 820px) 46vw, 24vw"
                          style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                        />
                      </span>
                      <b>{look.name}</b>
                      <em>{look.categoryLabel}</em>
                      <small>{formatPrice(look.priceGhs)}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* List View */}
      {mode === 'list' ? (
        <section className={styles.listView} aria-label="All 9 Atelier Looks">
          <div className={styles.lwrap}>
            <div className={styles.lhead}>
              <div>
                <p style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontSize: 11, letterSpacing: '0.16em', color: '#C9B295', marginBottom: 8 }}>
                  TAILORED BY AKONWAA · ARCHIVE
                </p>
                <h2>ALL 9 BESPOKE SILHOUETTES</h2>
              </div>
              <div className={styles.chips}>
                {LIST_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`${styles.chip} ${listCat === f.id ? styles.chipOn : ''}`}
                    onClick={() => setListCat(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.listGrid}>
              {filteredList.map((look) => {
                const idx = LOOKS.indexOf(look);
                return (
                  <button key={look.id} type="button" className={styles.card} onClick={() => openPiece(idx)}>
                    <span className={styles.cardThumb}>
                      <Image
                        src={look.image}
                        alt={look.alt}
                        fill
                        quality={82}
                        sizes="(max-width: 820px) 46vw, 31vw"
                        style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                      />
                    </span>
                    <b>{look.name}</b>
                    <em>{look.categoryLabel}</em>
                    <small>{formatPrice(look.priceGhs)}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Bag Drawer */}
      {bagOpen ? (
        <>
          <div className={styles.drawerBack} onClick={() => setBagOpen(false)} aria-hidden="true" />
          <aside className={styles.drawer} aria-label="Your Atelier Bag">
            <div className={styles.dhead}>
              <h3>YOUR ATELIER BAG</h3>
              <button type="button" onClick={() => setBagOpen(false)} aria-label="Close bag">
                ✕
              </button>
            </div>
            <div className={styles.ditems}>
              {!bag.length ? (
                <p className={styles.dempty}>
                  YOUR ATELIER BAG IS EMPTY
                  <br />
                  TAP ANY FRAMED LOOK TO BEGIN
                </p>
              ) : (
                bag.map((it, k) => {
                  const units = it.category === 'fabric' ? it.yards ?? it.qty : it.qty;
                  return (
                    <div key={`${it.id}-${k}`} className={styles.ditem}>
                      <span className={styles.ditemThumb}>
                        <Image
                          src={it.image}
                          alt={it.name}
                          fill
                          sizes="64px"
                          style={{ objectFit: 'cover', objectPosition: it.category === 'fabric' ? '50% 50%' : '50% 10%' }}
                        />
                      </span>
                      <div className={styles.dt}>
                        {it.name}
                        <em>{formatPrice(units * it.priceGhs)}</em>
                        <small>{it.category === 'fabric' ? `${units} yards` : it.meta || 'Made to Measure'}</small>
                        <div className={styles.dq}>
                          <button type="button" onClick={() => updateBagQty(k, -1)} aria-label="Decrease">
                            −
                          </button>
                          <span>{units}</span>
                          <button type="button" onClick={() => updateBagQty(k, 1)} aria-label="Increase">
                            +
                          </button>
                        </div>
                      </div>
                      <button type="button" onClick={() => removeBagItem(k)} aria-label="Remove item" style={{ color: 'rgba(245,245,245,0.6)', padding: 4 }}>
                        ✕
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <div className={styles.dfields}>
              <input value={dName} onChange={(e) => setDName(e.target.value)} placeholder="Client name (optional)" />
              <input value={dDate} onChange={(e) => setDDate(e.target.value)} placeholder="Event / needed-by date (optional)" />
              <input value={dLoc} onChange={(e) => setDLoc(e.target.value)} placeholder="Delivery / Pickup (Accra, London, etc.)" />
            </div>
            <div className={styles.dsub}>
              <span>Estimated Total</span>
              <span>{formatPrice(bagTotalGhs)}</span>
            </div>
            <button type="button" className={styles.checkout} onClick={handleBagCheckout}>
              CHECKOUT ON WHATSAPP →
            </button>
          </aside>
        </>
      ) : null}

      {/* Search Modal */}
      {searchOpen ? (
        <div className={styles.modalBack} role="dialog" aria-modal="true" onClick={() => setSearchOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>SEARCH ATELIER</h3>
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">
                ✕
              </button>
            </div>
            <input
              type="search"
              className={styles.searchInput}
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search corsets, suit, His & Hers, satin, menswear..."
            />
            <div className={styles.searchResults}>
              {searchMatches.map((look) => {
                const idx = LOOKS.indexOf(look);
                return (
                  <button
                    key={look.id}
                    type="button"
                    className={styles.srow}
                    onClick={() => {
                      setSearchOpen(false);
                      openPiece(idx);
                    }}
                  >
                    <span className={styles.srowThumb}>
                      <Image src={look.image} alt={look.name} fill sizes="44px" style={{ objectFit: 'cover', objectPosition: '50% 10%' }} />
                    </span>
                    <div>
                      <div style={{ fontSize: 15 }}>{look.name}</div>
                      <div style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontSize: 11, color: '#C9B295' }}>
                        {look.categoryLabel} · {formatPrice(look.priceGhs)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Atelier Modal */}
      {atelierOpen ? (
        <div className={styles.modalBack} role="dialog" aria-modal="true" onClick={() => setAtelierOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>THE ACCRA ATELIER</h3>
              <button type="button" onClick={() => setAtelierOpen(false)} aria-label="Close info">
                ✕
              </button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: 'rgba(245,245,245,0.72)', marginBottom: 18 }}>
              Founded by <strong style={{ color: '#F5F5F5' }}>{BUSINESS.founder}</strong>, {BUSINESS.name} creates made-to-measure occasionwear, executive suiting, His &amp; Hers couple sets, and curated African textiles from our studio in <strong style={{ color: '#F5F5F5' }}>{BUSINESS.address}</strong>.
            </p>
            <div style={{ display: 'grid', gap: 8, borderTop: '1px solid rgba(245,245,245,0.14)', paddingTop: 14, fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontSize: 11.5, color: 'rgba(245,245,245,0.72)' }}>
              <div><strong style={{ color: '#F5F5F5' }}>WhatsApp:</strong> {BUSINESS.displayPhone}</div>
              <div><strong style={{ color: '#F5F5F5' }}>Instagram:</strong> @tailoredbyakonwaa</div>
              <div><strong style={{ color: '#F5F5F5' }}>Delivery:</strong> Accra Courier &amp; Worldwide DHL Express</div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
              <a href={`https://wa.me/${BUSINESS.phone}`} target="_blank" rel="noopener noreferrer" className={styles.add} style={{ flex: 'none', padding: '0 22px' }}>
                WHATSAPP HANNABEL →
              </a>
              <Link href="/v1" className={styles.waDirect} style={{ width: 'auto', marginTop: 0, padding: '0 18px' }}>
                TRY V1 RUNWAY
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
