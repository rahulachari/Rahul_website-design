import { useEffect, useRef } from 'react';

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  luma: number;
  r: number;
  g: number;
  b: number;
  baseRadius: number;
  seed: number;
}

interface ParticleEmblemProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Interactive particle field modeled after ROVERA / STTHIRA's PixelFlowField & Halftone spring physics:
 * - Samples luminance & chrome highlights from the spiral sun emblem
 * - Ambient flow-field micro-drift at rest
 * - Pointer hover parts particles smoothly on springs, warming toward #009EFF / #0044CC
 * - Click / tap sends a shockwave ring scattering particles before re-forming
 */
export function ParticleEmblem({ src, alt, className = '' }: ParticleEmblemProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let destroyed = false;
    let inView = false;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = { x: -9999, y: -9999, active: false };
    let shockRing: { x: number; y: number; r: number; maxR: number; strength: number } | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const buildParticles = () => {
      if (!img.complete || !img.naturalWidth || !width || !height) return;

      const off = document.createElement('canvas');
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      off.width = width;
      off.height = height;
      offCtx.clearRect(0, 0, width, height);

      // Fit image cleanly inside square canvas (trim outer black margins slightly so sun reads crisp)
      const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight) * 1.12;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (width - dw) / 2;
      const dy = (height - dh) / 2;
      offCtx.drawImage(img, dx, dy, dw, dh);

      const data = offCtx.getImageData(0, 0, width, height).data;
      const step = width < 190 ? 2.6 : 3.6;
      const next: Particle[] = [];

      for (let py = Math.floor(step / 2); py < height; py += step) {
        for (let px = Math.floor(step / 2); px < width; px += step) {
          // Radial crop keeps out faint JPEG border pixels at the canvas perimeter
          if (Math.hypot(px / width - 0.5, py / height - 0.5) > 0.46) continue;
          const i = (Math.floor(py) * width + Math.floor(px)) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          // Keep even subtle spiral rays while skipping pure black background
          if (luma < 0.055) continue;

          const baseRadius = Math.max(1.3, Math.pow(luma, 0.68) * step * 0.56);
          const seed = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;

          next.push({
            hx: px,
            hy: py,
            x: px,
            y: py,
            vx: 0,
            vy: 0,
            luma,
            r,
            g,
            b,
            baseRadius,
            seed: seed - Math.floor(seed),
          });
        }
      }

      particles = next;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      buildParticles();
      draw(performance.now());
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!particles.length) return;

      const t = prefersReduced ? 0 : now / 1000;
      const pushRadius = width * 0.34;
      const pushR2 = pushRadius * pushRadius;

      if (shockRing) {
        shockRing.r += 7.5;
        if (shockRing.r > shockRing.maxR) shockRing = null;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Ambient subtle orbital breath (from STTHIRA flow field)
        const driftX = prefersReduced ? 0 : Math.sin(t * 1.4 + p.seed * 6.28) * 1.1;
        const driftY = prefersReduced ? 0 : Math.cos(t * 1.2 + p.seed * 6.28) * 1.1;
        const targetX = p.hx + driftX;
        const targetY = p.hy + driftY;

        if (!prefersReduced && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pushR2 && d2 > 0.001) {
            const d = Math.sqrt(d2);
            const force = (1 - d / pushRadius) * 3.4;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
          }
        }

        if (!prefersReduced && shockRing) {
          const dx = p.x - shockRing.x;
          const dy = p.y - shockRing.y;
          const d = Math.hypot(dx, dy) + 0.001;
          const band = 26;
          if (Math.abs(d - shockRing.r) < band) {
            const wave = (1 - Math.abs(d - shockRing.r) / band) * shockRing.strength;
            p.vx += (dx / d) * wave;
            p.vy += (dy / d) * wave;
          }
        }

        // Spring back to home + damping (hwfStep physics)
        p.vx = (p.vx + (targetX - p.x) * 0.08) * 0.84;
        p.vy = (p.vy + (targetY - p.y) * 0.08) * 0.84;
        p.x += p.vx;
        p.y += p.vy;

        const disp = Math.hypot(p.x - p.hx, p.y - p.hy);

        // High-contrast deep navy/cobalt to bright sky blue chrome ramp so every ray reads sharply on white
        const warmth = Math.min(1, disp / 24);
        const cr = Math.round(6 * (1 - warmth) + 0 * warmth);
        const cg = Math.round(32 + p.luma * 98 + warmth * 68);
        const cb = Math.round(92 + p.luma * 135 + warmth * 28);
        const alpha = Math.min(1, 0.68 + p.luma * 0.32);

        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.baseRadius * (1 + warmth * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (destroyed || !inView) return;
      draw(now);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startTick = () => {
      if (!destroyed && !prefersReduced && inView && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    img.onload = () => {
      if (destroyed) return;
      buildParticles();
      draw(performance.now());
    };
    img.src = src;

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          startTick();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    io.observe(wrap);

    const toLocal = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onMove = (e: PointerEvent) => {
      const pt = toLocal(e);
      pointer.x = pt.x;
      pointer.y = pt.y;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: PointerEvent) => {
      const pt = toLocal(e);
      shockRing = {
        x: pt.x,
        y: pt.y,
        r: 4,
        maxR: Math.hypot(width, height),
        strength: 5.2,
      };
    };

    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointerdown', onClick);

    resize();
    startTick();

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerdown', onClick);
    };
  }, [src]);

  return (
    <div
      ref={wrapRef}
      className={`footer-particle-emblem ${className}`}
      role="img"
      aria-label={alt}
      title="Hover or click to scatter particles"
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
