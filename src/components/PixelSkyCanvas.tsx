import { useEffect, useRef } from 'react';

export interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PixelSkyCanvasProps {
  clearBoxes?: BoxRect[];
  slotRect?: { x: number; y: number; size: number } | null;
  scrollProgress?: number; // 0..1
  scrollProgressRef?: React.RefObject<number>;
  peek?: number;
  seed?: number;
  className?: string;
}

export function hash2D(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const n00 = hash2D(xi, yi, seed);
  const n10 = hash2D(xi + 1, yi, seed);
  const n01 = hash2D(xi, yi + 1, seed);
  const n11 = hash2D(xi + 1, yi + 1, seed);

  return n00 + (n10 - n00) * u + (n01 - n00 + (n00 - n10 - n01 + n11) * u) * v;
}

export function fbm(x: number, y: number, seed: number): number {
  return (
    0.6 * valueNoise(x, y, seed) +
    0.3 * valueNoise(x * 2, y * 2, seed + 1) +
    0.1 * valueNoise(x * 4, y * 4, seed + 2)
  );
}

export function createCheckerPattern(
  ctx: CanvasRenderingContext2D,
  c1: string,
  c2: string,
  stepPx: number
): CanvasPattern | string {
  const tile = document.createElement('canvas');
  const s = Math.max(1, stepPx);
  tile.width = s * 2;
  tile.height = s * 2;
  const tctx = tile.getContext('2d');
  if (!tctx) return c1;
  tctx.fillStyle = c1;
  tctx.fillRect(0, 0, s * 2, s * 2);
  tctx.fillStyle = c2;
  tctx.fillRect(0, 0, s, s);
  tctx.fillRect(s, s, s, s);
  return ctx.createPattern(tile, 'repeat') ?? c1;
}

const THRESHOLDS = [0.42, 0.49, 0.55, 0.61];

function quantizeTone(val: number): number {
  let tone = 0;
  for (let i = 0; i < THRESHOLDS.length; i++) {
    if (val >= THRESHOLDS[i]) tone++;
  }
  return tone;
}

function boxDistance(px: number, py: number, box: BoxRect): number {
  const rx = Math.min(box.w * 0.24, 56);
  const ry = Math.min(box.h * 0.18, 22);
  const ix = box.x + rx;
  const iy = box.y + ry;
  const iw = Math.max(0, box.w - rx * 2);
  const ih = Math.max(0, box.h - ry * 2);
  const rawD = Math.hypot(
    Math.max(ix - px, 0, px - (ix + iw)),
    Math.max(iy - py, 0, py - (iy + ih))
  );
  return Math.max(0, rawD - Math.min(rx, ry) * 0.65);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Exact procedural dithered sky + organic headline clearing + flying pixel sky cube
 * modeled after andreas.vision's Sky + Hero engine.
 */
export function PixelSkyCanvas({
  clearBoxes = [],
  slotRect = null,
  scrollProgress = 0,
  scrollProgressRef,
  peek = 80,
  seed = 12,
  className = '',
}: PixelSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const internalProgressRef = useRef(scrollProgress);
  const progressRef = scrollProgressRef ?? internalProgressRef;
  const clearRef = useRef(clearBoxes);
  const slotRef = useRef(slotRect);
  const renderNowRef = useRef<(() => void) | null>(null);

  if (!scrollProgressRef) {
    internalProgressRef.current = scrollProgress;
  }
  clearRef.current = clearBoxes;
  slotRef.current = slotRect;

  useEffect(() => {
    renderNowRef.current?.();
  }, [clearBoxes, slotRect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cell = 22;
    let palette: Array<string | CanvasPattern> = [];
    let lastDraw = -Infinity;
    let lastProg = -1;
    let inView = true;
    const startTime = performance.now();

    const styles = getComputedStyle(document.documentElement);
    const deep = styles.getPropertyValue('--sky-deep').trim() || '#009EFF';
    const mid = styles.getPropertyValue('--sky-mid').trim() || '#82D4FF';
    const pale = styles.getPropertyValue('--sky-pale').trim() || '#FFFFFF';

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cell = width < 640 ? 14 : width < 1024 ? 18 : 22;
      const patternStep = Math.max(1, Math.round((dpr * cell) / 10));
      palette = [
        deep,
        createCheckerPattern(ctx, deep, mid, patternStep),
        mid,
        createCheckerPattern(ctx, mid, pale, patternStep),
        pale,
      ];
      lastDraw = -Infinity;
      render(performance.now());
    };

    const render = (now: number) => {
      if (!palette.length) return;
      const elapsedSec = prefersReduced ? 0 : (now - startTime) / 1000;

      const prog = Math.max(0, Math.min(1, progressRef.current));
      lastProg = prog;
      const introT = prefersReduced ? 1 : Math.min(1, elapsedSec / 0.9);
      const scrollRetract = Math.max(0, 1 - Math.max(0, (prog - 0.05) / 0.48));
      const skyVisibility = Math.min(introT, scrollRetract);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (skyVisibility > 0.01) {
        const boxes = clearRef.current;
        const windShift = elapsedSec * (width / 40);

        // Organic dithered clearing around title & bio clouds (zero flat horizontal edges)
        const clearRing = 1.25;
        const featherSpan = 3.2;
        const featherTones = [4, 3, 2, 1];
        const freq = 2.4 / Math.max(480, width);
        const skyBottom = height - peek;

        for (let y = 0; y < skyBottom; y += cell) {
          for (let x = 0; x < width; x += cell) {
            const cw = Math.min(cell, width - x);
            const ch = Math.min(cell, skyBottom - y);
            const cx = x + cw * 0.5;
            const cy = y + ch * 0.5;

            // Radial order from screen center so clouds bloom in and retract cleanly
            const rx = (cx - width * 0.5) / Math.max(1, width * 0.5);
            const ry = (cy - height * 0.45) / Math.max(1, height * 0.45);
            const radialOrder =
              Math.min(1, Math.hypot(rx, ry) / Math.SQRT2) * 0.82 +
              hash2D(Math.round(cx), Math.round(cy), seed + 3) * 0.18;

            if (radialOrder > skyVisibility) continue;

            const sampleX = cx + windShift;
            const coarse = valueNoise(sampleX * freq * 1.3, cy * freq * 1.3, seed + 7) > 0.6;
            const block = cell * 3;
            const qx = coarse ? Math.floor(sampleX / block) * block + block * 0.5 : sampleX;
            const qy = coarse ? Math.floor(cy / block) * block + block * 0.5 : cy;

            let tone = quantizeTone(fbm(qx * freq, qy * freq * 2.1, seed));

            // Organic dithered clearing around title & bio clouds (curved, multi-step feather)
            if (boxes.length > 0) {
              const minD = Math.min(...boxes.map((b) => boxDistance(cx, cy, b))) / cell;
              if (minD === 0) {
                tone = 4;
              } else {
                const cloudWave = fbm((cx + windShift * 0.35) * freq * 3.4, cy * freq * 4.2, seed + 21);
                const cellDither = hash2D(Math.round(x / cell), Math.round(y / cell), seed + 29);
                const jitter = ((cloudWave - 0.5) * 1.45 + (cellDither - 0.5) * 0.55) * featherSpan;
                const tDist = Math.max(0, minD - clearRing + jitter);
                const forced = tDist === 0 ? 4 : featherTones[Math.ceil(tDist)] ?? -1;
                if (forced > tone) tone = forced;
              }
            }

            if (tone < 4) {
              ctx.fillStyle = palette[tone];
              ctx.fillRect(
                Math.round(x * dpr),
                Math.round(y * dpr),
                Math.ceil(cw * dpr),
                Math.ceil(ch * dpr)
              );
            }
          }
        }
      }

      // Animated pixel sky-cube arcing into headline .slot until swapped (prog >= 0.62 hands off to inline PixelSlotCube)
      const slot = slotRef.current;
      if (slot && slot.size > 0 && prog > 0.06 && prog < 0.62) {
        const homeSize = Math.min(width, height) * 0.16;
        const homeX = width * 0.5 - homeSize * 0.5;
        const homeY = height * 0.5 - homeSize * 0.5;
        const arcG = easeInOutCubic(Math.max(0, Math.min(1, (prog - 0.30) / 0.32)));
        const arcLift = Math.sin(Math.PI * arcG) * height * 0.08;

        const curX = homeX + (slot.x - homeX) * arcG;
        const curY = homeY + (slot.y - homeY) * arcG - arcLift;
        const curSize = homeSize + (slot.size - homeSize) * arcG;
        const across = curSize < 42 ? 8 : 10;

        const cubeAlpha = Math.min(1, (prog - 0.06) / 0.14);
        ctx.save();
        ctx.globalAlpha = cubeAlpha;
        const cStep = curSize / across;
        for (let row = 0; row < across; row++) {
          for (let col = 0; col < across; col++) {
            const nx = (col + 0.5) / across - 0.5;
            const ny = (row + 0.5) / across - 0.5;
            if (Math.hypot(nx, ny) > 0.62) continue;
            const val = fbm((col + elapsedSec * 1.4) * 0.22, row * 0.22, seed + 4);
            const tIdx = Math.min(3, quantizeTone(val));
            ctx.fillStyle = palette[tIdx];
            ctx.fillRect(
              Math.round((curX + col * cStep) * dpr),
              Math.round((curY + row * cStep) * dpr),
              Math.ceil(cStep * dpr),
              Math.ceil(cStep * dpr)
            );
          }
        }
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!inView || prefersReduced) return;
      const curProg = Math.max(0, Math.min(1, progressRef.current));
      const scrollMoved = Math.abs(curProg - lastProg) > 0.0005;
      if (scrollMoved || now - lastDraw >= 1000 / 24) {
        lastDraw = now;
        render(now);
      }
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (inView && !prefersReduced && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          render(performance.now());
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);
    renderNowRef.current = () => {
      if (inView) render(performance.now());
    };
    resize();

    startLoop();

    const onReducedScroll = () => {
      if (inView) render(performance.now());
    };
    if (prefersReduced) {
      window.addEventListener('scroll', onReducedScroll, { passive: true });
    }

    return () => {
      renderNowRef.current = null;
      ro.disconnect();
      io.disconnect();
      if (prefersReduced) {
        window.removeEventListener('scroll', onReducedScroll);
      }
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [seed, peek]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
}

/**
 * Self-contained animated pixel sky-cube rendered directly inside `.hero-slot`
 * so the box between headline words is always crisp and pixel-locked on any viewport.
 */
export function PixelSlotCube({ active, seed = 16 }: { active: boolean; seed?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const styles = getComputedStyle(document.documentElement);
    const deep = styles.getPropertyValue('--sky-deep').trim() || '#009EFF';
    const mid = styles.getPropertyValue('--sky-mid').trim() || '#82D4FF';

    let rafId = 0;
    let lastDraw = -Infinity;
    let size = 32;
    let dpr = 1;
    let palette: Array<string | CanvasPattern> = [];
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.max(16, Math.round(Math.min(rect.width || 32, rect.height || 32)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      const stepPx = Math.max(1, Math.round((dpr * size) / 20));
      palette = [
        deep,
        createCheckerPattern(ctx, deep, mid, stepPx),
        mid,
        createCheckerPattern(ctx, mid, '#CFEFFF', stepPx),
      ];
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (!palette.length) return;
      const elapsedSec = prefersReduced ? 0 : (now - startTime) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const across = 8;
      const step = size / across;
      for (let row = 0; row < across; row++) {
        for (let col = 0; col < across; col++) {
          const nx = (col + 0.5) / across - 0.5;
          const ny = (row + 0.5) / across - 0.5;
          if (Math.hypot(nx, ny) > 0.62) continue;
          const val = fbm((col + elapsedSec * 1.4) * 0.24, row * 0.24, seed);
          const tIdx = Math.min(3, quantizeTone(val));
          ctx.fillStyle = palette[tIdx];
          ctx.fillRect(
            Math.round(col * step * dpr),
            Math.round(row * step * dpr),
            Math.ceil(step * dpr),
            Math.ceil(step * dpr)
          );
        }
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!active || prefersReduced) return;
      if (now - lastDraw >= 1000 / 24) {
        lastDraw = now;
        draw(now);
      }
      rafId = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    if (active && !prefersReduced) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        opacity: active ? 1 : 0,
        transition: 'opacity 140ms ease-out',
      }}
    />
  );
}
