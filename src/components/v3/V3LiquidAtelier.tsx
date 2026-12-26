'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { V1Overlays } from '@/components/v1/V1Overlays';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS, FABRICS, LookCategory, LOOKS } from '@/lib/catalog';
import { CURRENCY_ORDER } from '@/lib/whatsapp';
import styles from './v3.module.css';

const TRIPTYCH_SETS: Array<[number, number, number]> = [
  [0, 6, 1], // Olive Capelet · Fuchsia & Cobalt His & Hers · Apricot Suit
  [2, 7, 3], // Teal Lace Corset · Crimson Batik Menswear · Chocolate Satin
  [4, 8, 5]  // Floral Wax Corset · Royal Blue Gents Shirt · Golden Botanical Lace
];

const FILTERS: { id: 'all' | LookCategory; label: string }[] = [
  { id: 'all', label: 'All Looks (9)' },
  { id: 'occasion', label: 'Occasionwear' },
  { id: 'corsets', label: 'Corsets & Sets' },
  { id: 'suiting', label: 'Executive Suiting' },
  { id: 'hishers', label: 'His & Hers' },
  { id: 'menswear', label: 'Menswear' }
];

const QUICK_LINKS = [
  { label: 'Lookbook', href: '#lookbook' },
  { label: 'His & Hers', href: '#hishers-v3' },
  { label: 'V1 Runway', href: '/v1' },
  { label: 'All 4 Previews', href: '/' }
];

const VS_RIPPLE = `#version 300 es
in vec2 q; in vec4 a; in float s; uniform vec2 size; out vec2 p; out float k;
void main(){
  p = q; k = s;
  float c = cos(a.w), n = sin(a.w);
  vec2 r = mat2(c, n, -n, c) * q * a.z + a.xy;
  gl_Position = vec4(r.x / size.x * 2.0 - 1.0, 1.0 - r.y / size.y * 2.0, 0.0, 1.0);
}`;

const FS_RIPPLE = `#version 300 es
precision highp float; in vec2 p; in float k; out vec4 o;
void main(){
  float r = length(p), a = atan(p.y, p.x);
  r *= 1.0 + 0.07 * sin(a * 3.0) + 0.05 * sin(a * 5.0 + 1.7);
  float ring = smoothstep(1.0, 0.5, r) * mix(0.45, 1.0, smoothstep(0.0, 0.55, r));
  o = vec4(ring * k, 0.0, 0.0, 1.0);
}`;

const VS_SCENE = `#version 300 es
in vec2 q; out vec2 uv;
void main(){
  uv = vec2(q.x * 0.5 + 0.5, 0.5 - q.y * 0.5);
  gl_Position = vec4(q, 0.0, 1.0);
}`;

// Full-color matte obsidian (#1A1A1A) composite with top-weighted cover UV to preserve faces
const FS_SCENE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D field, t0, t1, t2;
uniform vec2 size;
uniform vec4 box[3];
uniform float ratio[3];
uniform float amount;

vec4 photo(sampler2D t, vec4 b, float img, vec2 p, vec2 dx, vec2 dy){
  vec2 l = (p - b.xy) / b.zw;
  vec2 d = min(l, 1.0 - l) * b.zw;
  vec2 e = vec2(length(vec2(dx.x, dy.x)), length(vec2(dx.y, dy.y)));
  vec2 c = clamp(d / max(e, 1e-4) + 0.5, 0.0, 1.0);
  float view = b.z / b.w;
  vec2 f = view > img ? vec2(1.0, img / view) : vec2(view / img, 1.0);
  vec2 coverUV = vec2((l.x - 0.5) * f.x + 0.5, l.y * f.y + (1.0 - f.y) * 0.12);
  vec3 g = textureGrad(t, coverUV, dx / b.zw * f, dy / b.zw * f).rgb;
  return vec4(g, c.x * c.y);
}

void main(){
  float v = clamp(texture(field, vec2(uv.x, 1.0 - uv.y)).r, 0.0, 0.45);
  float a = v * 6.2831853;
  vec2 p = uv * size + vec2(sin(a), cos(a)) * v * amount;
  vec2 dx = dFdx(p), dy = dFdy(p);
  vec3 col = vec3(0.102, 0.102, 0.102);
  vec4 p0 = photo(t0, box[0], ratio[0], p, dx, dy);
  vec4 p1 = photo(t1, box[1], ratio[1], p, dx, dy);
  vec4 p2 = photo(t2, box[2], ratio[2], p, dx, dy);
  col = mix(col, p0.rgb, p0.a);
  col = mix(col, p1.rgb, p1.a);
  col = mix(col, p2.rgb, p2.a);
  o = vec4(col, 1.0);
}`;

function optSrc(src: string, mobile: boolean): string {
  const w = mobile ? 640 : 1080;
  const q = mobile ? 80 : 85;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;
}

function loadHtmlImage(src: string, fallback: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (img.src.endsWith(fallback) || fallback === src) {
        resolve(img);
        return;
      }
      const fb = new window.Image();
      fb.onload = () => resolve(fb);
      fb.onerror = () => resolve(fb);
      fb.src = fallback;
    };
    img.src = src;
  });
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

interface Ripple {
  x: number;
  y: number;
  t: number;
  a: number;
  s: number;
}

export function V3LiquidAtelier() {
  const { currency, setCurrency, formatPrice, bagCount, addToBag } = useAtelier();
  const [setIdx, setSetIdx] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);
  const [filter, setFilter] = useState<'all' | LookCategory>('all');
  const [bagOpen, setBagOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'bespoke' | 'hishers'>('bespoke');
  const [initialLookId, setInitialLookId] = useState(LOOKS[0].id);
  const [initialFabricId, setInitialFabricId] = useState(FABRICS[0].id);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [guideD, setGuideD] = useState('');
  const [barStyle, setBarStyle] = useState<{ left: number; width: number }>({ left: 0, width: 42 });

  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const navWrapRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerSetSwapRef = useRef<((idx: number) => void) | null>(null);

  const activeLooks = useMemo(() => TRIPTYCH_SETS[setIdx].map((i) => LOOKS[i]), [setIdx]);
  const filteredLooks = useMemo(
    () => (filter === 'all' ? LOOKS : LOOKS.filter((l) => l.category === filter)),
    [filter]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const openModal = useCallback((mode: 'bespoke' | 'hishers', lookId?: string, fabricId?: string) => {
    setModalMode(mode);
    if (lookId) setInitialLookId(lookId);
    if (fabricId) setInitialFabricId(fabricId);
    setBagOpen(false);
    setModalOpen(true);
  }, []);

  const closeAll = useCallback(() => {
    setBagOpen(false);
    setModalOpen(false);
  }, []);

  const moveBar = useCallback((index: number) => {
    const nav = navWrapRef.current;
    const link = linkRefs.current[index];
    if (!nav || !link) return;
    const nr = nav.getBoundingClientRect();
    const lr = link.getBoundingClientRect();
    setBarStyle({ left: lr.left - nr.left, width: lr.width });
  }, []);

  useEffect(() => {
    moveBar(0);
    const onResize = () => moveBar(0);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [moveBar]);

  // WebGL2 Liquid-Silk engine
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    let disposed = false;
    let ready = false;
    let raf = 0;
    let ripples: Ripple[] = [];
    let centres: Array<[number, number]> = [
      [0, 0],
      [0, 0],
      [0, 0]
    ];
    let zigzag = false;
    let tall = 360;
    let scale = 1;
    let W = 0;
    let H = 0;
    let spin = 0;
    let px = -99;
    let py = -99;
    let last = -99;
    let sweep = 0;
    let drawnKey = '';
    const LIFE = 2.6;
    const FADE = 0.34;
    const GROW = 0.9;
    const D0 = 180;
    const D1 = 560;
    const MAX = 140;
    const AMOUNT = 48;
    const SWEEP_MS = 1250;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isMobile = window.innerWidth <= 820;

    let gl: WebGL2RenderingContext | null = null;
    let ripProg: { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null } | null = null;
    let scnProg: { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null } | null = null;
    let fieldTex: WebGLTexture | null = null;
    let fbo: (WebGLFramebuffer & { w?: number; h?: number }) | null = null;
    let instBuf: WebGLBuffer | null = null;
    let vaoR: WebGLVertexArrayObject | null = null;
    let vaoS: WebGLVertexArrayObject | null = null;
    let fieldType: 'half' | 'byte' = 'byte';
    const photoTexs: Array<WebGLTexture | null> = [null, null, null];
    const ratios = [0.75, 0.75, 0.75];
    const data = new Float32Array(MAX * 5);

    const buildGuides = (rw: number, rh: number) => {
      const y1 = Math.round(rh * 0.36);
      const y2 = Math.round(rh * 0.64);
      const r1 = Math.round(Math.min(rw, rh) * 0.34);
      setGuideD(
        `M 0 ${y1} H ${rw} M 0 ${y2} H ${rw} M ${rw * 0.5 - r1} ${rh * 0.5} A ${r1} ${r1} 0 1 0 ${rw * 0.5 + r1} ${rh * 0.5} A ${r1} ${r1} 0 1 0 ${rw * 0.5 - r1} ${rh * 0.5}`
      );
    };

    const draw = (now: number) => {
      if (!gl || !fbo || !ripProg || !scnProg || !vaoR || !vaoS || !instBuf) return 0;
      let n = 0;
      ripples = ripples.filter((r) => now - r.t < LIFE * 1000);
      for (const r of ripples) {
        const t = Math.max(0, now - r.t) / 1000;
        data.set(
          [
            r.x,
            r.y,
            ((D1 - (D1 - D0) * Math.exp(-t / GROW)) / 2) * scale,
            r.a + t * 0.5,
            Math.exp(-t / FADE) * (1 - smoothstep(LIFE - 0.6, LIFE, t)) * r.s
          ],
          n++ * 5
        );
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fbo.w || 1, fbo.h || 1);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (n > 0) {
        gl.useProgram(ripProg.p);
        gl.bindVertexArray(vaoR);
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 5));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        gl.disable(gl.BLEND);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(scnProg.p);
      gl.bindVertexArray(vaoS);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return n;
    };

    const pathPoint = (k: number): [number, number] => {
      const [a, b, c] = centres;
      const t = -0.2 + 1.4 * k;
      const u = 2 * (t - 0.5) * (t - 1);
      const v = -4 * t * (t - 1);
      const w = 2 * t * (t - 0.5);
      return [a[0] * u + b[0] * v + c[0] * w, a[1] * u + b[1] * v + c[1] * w];
    };

    const spawn = (x: number, y: number, now: number) => {
      if (!ready || reduced.matches || disposed) return;
      if (Math.hypot(x - px, y - py) <= 1.2 || now - last < 16) return;
      px = x;
      py = y;
      last = now;
      spin += 2.4;
      if (ripples.length >= MAX) ripples.shift();
      ripples.push({ x, y, t: now, a: spin, s: 0.48 });
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      if (sweep) {
        const k = (now - sweep) / SWEEP_MS;
        if (k >= 1) sweep = 0;
        else if (k >= 0) {
          const [sx, sy] = pathPoint(k);
          spawn(sx, sy + (zigzag ? 0 : tall * 0.2 * Math.sin(k * 6.8)), now);
        }
      }
      if (!ready) return;
      const active = draw(now);
      if ((active > 0 || sweep > 0) && !raf) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = hero.getBoundingClientRect();
      const key = `${r.width},${r.height},${window.devicePixelRatio},${ready}`;
      if (key === drawnKey || r.width <= 0 || r.height <= 0) return;
      drawnKey = key;
      W = r.width;
      H = r.height;
      buildGuides(W, H);

      const els = photoRefs.current;
      centres = els.map((el) => {
        if (!el) return [W / 2, H / 2];
        const b = el.getBoundingClientRect();
        return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2];
      });
      zigzag = Math.abs(centres[0][1] - centres[1][1]) > 24;
      tall = els[1]?.offsetHeight || 360;
      scale = Math.min(1.65, Math.max(0.45, tall / 480));

      if (!ready || !gl || !fieldTex || !fbo || !scnProg || !ripProg) return;
      const d = Math.min(window.devicePixelRatio || 1, 2, 2600 / W);
      canvas.width = Math.round(W * d);
      canvas.height = Math.round(H * d);
      const fw = Math.ceil(W / 2);
      const fh = Math.ceil(H / 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      if (fieldType === 'half') {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
      fbo.w = fw;
      fbo.h = fh;

      const boxes = els.flatMap((el) => {
        if (!el) return [0, 0, 1, 1];
        const b = el.getBoundingClientRect();
        return [b.left - r.left, b.top - r.top, b.width, b.height];
      });
      gl.useProgram(scnProg.p);
      gl.uniform4fv(scnProg.u('box'), boxes);
      gl.uniform2f(scnProg.u('size'), W, H);
      gl.uniform1f(scnProg.u('amount'), AMOUNT * scale);
      gl.uniform1fv(scnProg.u('ratio'), ratios);
      gl.useProgram(ripProg.p);
      gl.uniform2f(ripProg.u('size'), W, H);
      draw(performance.now());
    };

    const uploadImages = (imgs: HTMLImageElement[]) => {
      if (!gl || !scnProg) return;
      gl.useProgram(scnProg.p);
      imgs.forEach((im, i) => {
        if (!gl || !im.naturalWidth) return;
        const tex = photoTexs[i] ?? gl.createTexture();
        photoTexs[i] = tex;
        gl.activeTexture(gl.TEXTURE1 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(scnProg!.u(`t${i}`), 1 + i);
        ratios[i] = im.naturalWidth / Math.max(1, im.naturalHeight);
      });
      gl.uniform1fv(scnProg.u('ratio'), ratios);
      gl.uniform1i(scnProg.u('field'), 0);
    };

    const compileProgram = (vs: string, fs: string) => {
      if (!gl) return null;
      const p = gl.createProgram()!;
      for (const [t, s] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs]
      ] as const) {
        const sh = gl.createShader(t)!;
        gl.shaderSource(sh, s);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile failed');
        }
        gl.attachShader(p, sh);
      }
      gl.bindAttribLocation(p, 0, 'q');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(p) || 'Program link failed');
      }
      return { p, u: (n: string) => gl!.getUniformLocation(p, n) };
    };

    const init = async () => {
      const initialLooks = TRIPTYCH_SETS[0].map((i) => LOOKS[i]);
      const imgs = await Promise.all(initialLooks.map((l) => loadHtmlImage(optSrc(l.image, isMobile), l.image)));
      if (disposed) return;

      gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
      if (!gl) {
        resize();
        return;
      }
      try {
        fieldType =
          gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? 'half' : 'byte';
        ripProg = compileProgram(VS_RIPPLE, FS_RIPPLE);
        scnProg = compileProgram(VS_SCENE, FS_SCENE);
        const quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        vaoS = gl.createVertexArray();
        gl.bindVertexArray(vaoS);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        vaoR = gl.createVertexArray();
        gl.bindVertexArray(vaoR);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        instBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        const A = gl.getAttribLocation(ripProg!.p, 'a');
        const S = gl.getAttribLocation(ripProg!.p, 's');
        gl.enableVertexAttribArray(A);
        gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 20, 0);
        gl.vertexAttribDivisor(A, 1);
        gl.enableVertexAttribArray(S);
        gl.vertexAttribPointer(S, 1, gl.FLOAT, false, 20, 16);
        gl.vertexAttribDivisor(S, 1);

        fieldTex = gl.createTexture();
        fbo = gl.createFramebuffer();
        uploadImages(imgs);
        ready = true;
        drawnKey = '';
        resize();
        setCanvasReady(true);
        if (!reduced.matches) {
          sweep = performance.now() + 750;
          if (!raf) raf = requestAnimationFrame(tick);
        }
      } catch {
        ready = false;
        setCanvasReady(false);
        resize();
      }
    };

    triggerSetSwapRef.current = async (nextIdx: number) => {
      if (!ready || disposed) return;
      const nextLooks = TRIPTYCH_SETS[nextIdx].map((i) => LOOKS[i]);
      const imgs = await Promise.all(nextLooks.map((l) => loadHtmlImage(optSrc(l.image, isMobile), l.image)));
      if (disposed || !ready) return;
      uploadImages(imgs);
      draw(performance.now());
      if (!reduced.matches) {
        sweep = performance.now();
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      spawn(e.clientX - r.left, e.clientY - r.top, performance.now());
    };
    const onTouch = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const r = hero.getBoundingClientRect();
      spawn(e.touches[0].clientX - r.left, e.touches[0].clientY - r.top, performance.now());
    };
    const onContextLost = () => {
      ready = false;
      setCanvasReady(false);
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('touchstart', onTouch, { passive: true });
    hero.addEventListener('touchmove', onTouch, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    window.addEventListener('resize', resize, { passive: true });

    init();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('touchstart', onTouch);
      hero.removeEventListener('touchmove', onTouch);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', resize);
      triggerSetSwapRef.current = null;
    };
  }, []);

  const handleSelectSet = (idx: number) => {
    setSetIdx(idx);
    triggerSetSwapRef.current?.(idx);
  };

  return (
    <div className={styles.root}>
      {/* Full-bleed Liquid-Silk Hero */}
      <section ref={heroRef} className={styles.hero} aria-label="Liquid-Silk Couture Showcase">
        <header className={styles.topbar}>
          <Link href="/" className={styles.brandMark} aria-label={BUSINESS.name}>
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
          </Link>

          <div className={styles.topActions}>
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
            <Link href="/" className={styles.pillBtn}>
              <span>
                <span className={styles.hideXs}>All 4 </span>Previews
              </span>
            </Link>
            <button
              type="button"
              className={styles.pillBtn}
              onClick={() => {
                setModalOpen(false);
                setBagOpen(true);
              }}
              aria-label="Open Atelier Bag"
            >
              Bag
              {bagCount > 0 ? <span className={styles.bagBadge}>{bagCount}</span> : null}
            </button>
          </div>
        </header>

        {/* Static fallback portrait layer (also measures WebGL2 bounding boxes) */}
        <div className={styles.photos}>
          {activeLooks.map((look, i) => (
            <div
              key={`${setIdx}-${look.id}`}
              ref={(el) => {
                photoRefs.current[i] = el;
              }}
              className={styles.photo}
            >
              <Image
                src={look.image}
                alt={look.alt}
                fill
                priority
                quality={82}
                sizes="(max-width: 820px) 44vw, 26vw"
                className={canvasReady ? styles.photoCanvasActive : ''}
                style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
              />
            </div>
          ))}
        </div>

        {/* Live WebGL2 Liquid-Silk Canvas */}
        <canvas
          ref={canvasRef}
          className={`${styles.canvas} ${canvasReady ? styles.canvasOn : ''}`}
          aria-hidden="true"
        />

        {/* Tailoring Drafting Guides */}
        <svg className={styles.guides} aria-hidden="true">
          {guideD ? (
            <path d={guideD} fill="none" stroke="#8B7355" strokeWidth="1" strokeDasharray="5 7" strokeOpacity="0.28" />
          ) : null}
        </svg>

        {/* Difference-blended Editorial Wordmark */}
        <div className={styles.wordmarkWrap} aria-hidden="true">
          <h1 className={styles.wordmark}>
            <span className={styles.wSerif}>tailored</span>
            <span className={styles.wSans}>by</span>
            <span className={styles.wCaps}>akonwaa</span>
          </h1>
        </div>

        {/* Bottom Controls */}
        <div className={styles.heroBottom}>
          <nav
            ref={navWrapRef}
            className={styles.quickLinks}
            aria-label="Quick navigation"
            onPointerLeave={() => moveBar(0)}
          >
            {QUICK_LINKS.map((item, i) => {
              const isExternal = item.href.startsWith('/');
              return isExternal ? (
                <Link
                  key={item.label}
                  href={item.href}
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  onPointerEnter={() => moveBar(i)}
                  onFocus={() => moveBar(i)}
                >
                  {item.label} ↗
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  onPointerEnter={() => moveBar(i)}
                  onFocus={() => moveBar(i)}
                >
                  {item.label} ↗
                </a>
              );
            })}
            <span
              className={styles.slideBar}
              style={{ width: `${barStyle.width}px`, transform: `translateX(${barStyle.left}px)` }}
            />
          </nav>

          <div className={styles.centerCta}>
            <button
              type="button"
              className={styles.commissionBtn}
              onClick={() => openModal('bespoke', activeLooks[0].id, activeLooks[0].defaultFabricId)}
            >
              Commission a Piece →
            </button>
            <p className={styles.hintText}>Glide or touch portraits to ripple the silk</p>
          </div>

          <div className={styles.setSwitcher} role="group" aria-label="Switch portrait trio">
            <span className={styles.setLabel}>Triptych</span>
            {TRIPTYCH_SETS.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.setBtn} ${setIdx === i ? styles.setBtnActive : ''}`}
                onClick={() => handleSelectSet(i)}
                aria-label={`Show portrait set 0${i + 1}`}
              >
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Below-the-Fold 9-Look Archive */}
      <section className={styles.section} id="lookbook">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.eyebrow}>The Full Archive</p>
              <h2 className={styles.sectionTitle}>
                Nine Bespoke <em>Silhouettes</em>
              </h2>
            </div>
            <p className={styles.sectionSub}>
              Every commission is cut individually to your measurements in our Roman Hills, Sowutuom studio and shipped across Accra or via tracked DHL Express.
            </p>
          </div>

          <div className={styles.filterRow} role="tablist" aria-label="Filter looks">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`${styles.chip} ${filter === f.id ? styles.chipActive : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className={styles.grid}>
            {filteredLooks.map((look) => (
              <article key={look.id} className={styles.card}>
                <div className={`${styles.cardMedia} ${look.darkSurface ? styles.cardMediaDark : ''}`}>
                  <Image
                    src={look.image}
                    alt={look.alt}
                    fill
                    quality={82}
                    sizes="(max-width: 820px) 100vw, 33vw"
                    style={{ objectFit: 'cover', objectPosition: look.objectPosition }}
                  />
                  <span className={styles.cardTag}>{look.turnaround}</span>
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cardCat}>{look.categoryLabel}</p>
                  <h3 className={styles.cardTitle}>{look.name}</h3>
                  <div className={styles.cardPrice}>{formatPrice(look.priceGhs)}</div>
                  <div className={styles.cardBtns}>
                    <button
                      type="button"
                      className={styles.btnDark}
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
                    <button
                      type="button"
                      className={styles.btnOutline}
                      onClick={() => openModal('bespoke', look.id, look.defaultFabricId)}
                    >
                      Custom Fit
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dark His & Hers Editorial Band */}
      <section className={styles.atelierBand} id="hishers-v3">
        <div className={styles.atelierInner}>
          <div className={styles.atelierImg}>
            <Image
              src="/assets/editorial/hero-his-hers.jpg"
              alt="Coordinated His & Hers bespoke African-print tailoring"
              fill
              quality={85}
              sizes="(max-width: 820px) 100vw, 55vw"
              style={{ objectFit: 'cover', objectPosition: '62% 16%' }}
            />
          </div>
          <div>
            <p className={styles.eyebrow} style={{ color: '#D4C1A9' }}>
              Heritage for Two
            </p>
            <h2 className={styles.sectionTitle} style={{ color: '#F5F5F5' }}>
              His &amp; Hers <em>Bespoke Sets</em>
            </h2>
            <p className={styles.sectionSub} style={{ color: 'rgba(245,245,245,0.72)', margin: '14px 0 24px' }}>
              Coordinated silhouettes tailored from one shared wax print or jacquard bolt. Message Hannabel directly on WhatsApp with your event date and both sizes.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className={styles.commissionBtn} onClick={() => openModal('hishers')}>
                Build Couple Set →
              </button>
              <Link
                href="/v4"
                className={styles.pillBtn}
                style={{ minHeight: 46, padding: '0 22px' }}
              >
                Try V4 Lookbook Wall ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© 2026 {BUSINESS.name} · V3 Liquid-Silk Editorial</span>
          <div className={styles.footerLinks}>
            <Link href="/">All 4 Previews</Link>
            <Link href="/v1">V1 Runway</Link>
            <Link href="/v2">V2 3D Walk-In</Link>
            <Link href="/v4">V4 Lookbook Wall</Link>
            <a href={`https://wa.me/${BUSINESS.phone}`} target="_blank" rel="noopener noreferrer">
              WhatsApp {BUSINESS.displayPhone}
            </a>
          </div>
        </div>
      </footer>

      <V1Overlays
        bagOpen={bagOpen}
        menuOpen={false}
        modalOpen={modalOpen}
        modalMode={modalMode}
        initialLookId={initialLookId}
        initialFabricId={initialFabricId}
        onCloseAll={closeAll}
        onSetModalMode={setModalMode}
        onOpenModal={openModal}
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
