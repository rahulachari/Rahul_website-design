import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { createCheckerPattern, fbm, hash2D } from './PixelSkyCanvas';
import { HORSE_PATH_D, drawArticulatedHorse, gallopPose } from './HorseFooter';
import { isLand } from '../data/earthMask';

interface ApproachBlueSectionProps {
  onStartProject?: () => void;
}

const DESIGN_PRINCIPLES = [
  {
    word: 'Clarity first',
    line: 'A visitor should grasp what your business does and why it matters in under five seconds.',
  },
  {
    word: 'Build in code',
    line: 'Prototyping directly in React and TypeScript keeps every scroll curve and interaction honest.',
  },
  {
    word: 'Craft & speed',
    line: 'Editorial typography, tactile feedback, and fast 2–3 week delivery sprints without template bloat.',
  },
];

const DEG = Math.PI / 180;

function lonLatToVec([lon, lat]: [number, number]): [number, number, number] {
  const a = lat * DEG;
  const n = lon * DEG;
  return [Math.cos(a) * Math.cos(n), Math.cos(a) * Math.sin(n), Math.sin(a)];
}

function vecToLonLat([x, y, z]: [number, number, number]): [number, number] {
  const n = Math.hypot(x, y, z) || 1;
  return [Math.atan2(y, x) / DEG, Math.asin(Math.max(-1, Math.min(1, z / n))) / DEG];
}

function slerpVec(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-6) return a;
  const s1 = Math.sin((1 - t) * omega) / Math.sin(omega);
  const s2 = Math.sin(t * omega) / Math.sin(omega);
  return [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
}

function makeBasis(center: [number, number]) {
  const lat = center[1] * DEG;
  const lon = center[0] * DEG;
  return {
    forward: lonLatToVec(center),
    east: [-Math.sin(lon), Math.cos(lon), 0] as [number, number, number],
    north: [
      -Math.sin(lat) * Math.cos(lon),
      -Math.sin(lat) * Math.sin(lon),
      Math.cos(lat),
    ] as [number, number, number],
  };
}

const dot3 = (a: [number, number, number], b: [number, number, number]) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function projectPoint(v: [number, number, number], basis: ReturnType<typeof makeBasis>) {
  return { x: dot3(v, basis.east), y: dot3(v, basis.north), depth: dot3(v, basis.forward) };
}

function inverseSphere(
  nx: number,
  ny: number,
  basis: ReturnType<typeof makeBasis>
): [number, number] | null {
  const n2 = nx * nx + ny * ny;
  if (n2 > 1) return null;
  const nz = Math.sqrt(1 - n2);
  const { east: e, north: n, forward: f } = basis;
  return vecToLonLat([
    nx * e[0] + ny * n[0] + nz * f[0],
    nx * e[1] + ny * n[1] + nz * f[1],
    nx * e[2] + ny * n[2] + nz * f[2],
  ]);
}

const TIMELINE = {
  rise: [0, 0.24] as const,
  blueFill: [0.22, 0.34] as const,
  legs: [[0.2, 0.8]] as const,
  zoom: [0.26, 0.56] as const,
  copy: [0.64, 0.84] as const,
};

const segProgress = (v: number, [a, b]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (v - a) / (b - a)));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface RouteStop {
  name: string;
  at: [number, number];
}

// Start slightly south over Indian Ocean so rising dome shows blue sea + white India coastline,
// then cross cleanly from Chittoor -> Bangalore
const ROUTE_STOPS: RouteStop[] = [
  { name: 'Chittoor', at: [79.5, 4.5] },
  { name: 'Bangalore', at: [62.0, 20.5] },
];

function sampleRoute(stops: RouteStop[], t: number) {
  const idx = Math.min(Math.floor(t), stops.length - 2);
  const local = Math.min(1, Math.max(0, t - idx));
  const a = lonLatToVec(stops[idx].at);
  const b = lonLatToVec(stops[idx + 1].at);
  const g = slerpVec(a, b, local);
  const angle = Math.acos(Math.min(1, dot3(a, b)));
  const elev = 1 + 0.03 + Math.sin(Math.PI * local) * Math.min(0.25, angle * 0.45);
  return {
    ground: vecToLonLat(g),
    air: [g[0] * elev, g[1] * elev, g[2] * elev] as [number, number, number],
  };
}

/**
 * High-FPS smooth-damped spherical pixel globe:
 * - Offscreen-cached Earth + cloud raster (only re-sampled when globe geometry shifts > threshold)
 * - Scroll handler never touches Canvas directly; RAF loop smoothly interpolates scrollRaw
 * - No artificial blue circle behind the horse—cleanly integrates into the globe just like andreas.vision
 */
export function ApproachBlueSection({ onStartProject }: ApproachBlueSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seamRef = useRef<HTMLCanvasElement | null>(null);
  const [manifestoOpen, setManifestoOpen] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!track || !sticky || !canvas || !ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();
    let prevNow = performance.now();

    // Smooth scroll damping state
    let targetRaw = 0;
    let smoothRaw = 0;
    let lastScrollTime = -Infinity;
    let gait = { phase: 0, stride: 0 };

    // Cached static/slowly-changing globe raster canvas + prebuilt checker patterns
    const globeCache = document.createElement('canvas');
    const globeCtx = globeCache.getContext('2d');
    let cachedW = 0;
    let cachedH = 0;
    let cachedCopyTop = 0;
    let cachedDpr = 1;
    let gridBuf = new Int8Array(0);
    let tones: Array<string | CanvasPattern> = [];
    let lastSample = { cy: -999, r: -999, lon: -999, lat: -999 };
    let lastBlueState = '';
    let lastCopyState = '';

    const styles = getComputedStyle(document.documentElement);
    const blue = styles.getPropertyValue('--palette-blue').trim() || '#009EFF';
    const blueLight = styles.getPropertyValue('--palette-blue-light').trim() || '#82D4FF';
    const white = styles.getPropertyValue('--palette-b0').trim() || '#FFFFFF';

    const readScrollTarget = () => {
      if (prefersReduced) {
        targetRaw = 1;
        return;
      }
      const rect = track.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const travel = Math.max(1, rect.height - stickyRect.height);
      // Small lead-in (28% of vh) so the curved dome peeks cleanly without clipping at the top edge
      const leadPx = stickyRect.height * 0.28;
      const next = Math.min(
        1,
        Math.max(0, (stickyRect.top - rect.top + leadPx) / (travel + leadPx))
      );
      if (Math.abs(next - targetRaw) > 0.0004) {
        lastScrollTime = performance.now();
        targetRaw = next;
      }
    };

    const resize = () => {
      const w = sticky.clientWidth;
      const h = sticky.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      cachedW = w;
      cachedH = h;
      cachedDpr = dpr;
      const copyEl = sticky.querySelector('.values-copy') as HTMLElement | null;
      cachedCopyTop = copyEl ? copyEl.offsetTop : Math.round(h * 0.72);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      globeCache.width = canvas.width;
      globeCache.height = canvas.height;

      const stepPx = Math.max(1, Math.round(2.2 * dpr));
      tones = [
        blue,
        createCheckerPattern(ctx, blue, blueLight, stepPx),
        blueLight,
        createCheckerPattern(ctx, blueLight, white, stepPx),
        white,
      ];
      lastSample = { cy: -999, r: -999, lon: -999, lat: -999 };
      readScrollTarget();
      smoothRaw = targetRaw;
    };

    const drawChipPill = (
      x: number,
      y: number,
      dir: number,
      label: string,
      alpha: number,
      cell: number,
      viewW: number
    ) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const fontSize = Math.max(13, cell * 1.05);
      ctx.font = `500 ${fontSize}px "Geist Variable", system-ui, sans-serif`;
      const flagSize = Math.max(14, cell * 1.15);
      const pad = cell * 0.48;
      const pillH = Math.max(flagSize + pad * 1.05, cell * 1.85);
      const textW = ctx.measureText(label).width;
      const pillW = pad + flagSize + pad * 0.65 + textW + pad;
      const px = Math.max(8, Math.min(dir === 1 ? x : x + cell - pillW, viewW - 8 - pillW));
      const py = y + pillH * 0.5;

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(px, py - pillH / 2, pillW, pillH, pillH / 2);
      } else {
        const capR = pillH / 2;
        ctx.arc(px + capR, py, capR, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(px + pillW - capR, py, capR, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
      }
      ctx.fill();

      const r = flagSize * 0.48;
      const fx = px + pad + r;
      ctx.save();
      ctx.beginPath();
      ctx.arc(fx, py, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FF9933';
      ctx.fillRect(fx - r, py - r, r * 2, (r * 2) / 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx - r, py - r + (r * 2) / 3, r * 2, (r * 2) / 3);
      ctx.fillStyle = '#138808';
      ctx.fillRect(fx - r, py - r + (r * 4) / 3, r * 2, (r * 2) / 3);
      ctx.restore();

      ctx.fillStyle = '#000000';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + pad + flagSize + pad * 0.65, py + 0.5);
      ctx.restore();
    };

    const rebuildGlobeCache = (
      cx: number,
      cy: number,
      r: number,
      cell: number,
      basis: ReturnType<typeof makeBasis>,
      clearCenterBox: { left: number; right: number; top: number; bottom: number } | null
    ) => {
      if (!globeCtx) return;
      const w = cachedW;
      const h = cachedH;
      const dpr = cachedDpr;

      globeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      globeCtx.clearRect(0, 0, w, h);

      if (cy - r > h) return;

      // Ocean disc
      globeCtx.fillStyle = blue;
      globeCtx.beginPath();
      globeCtx.arc(cx, cy, r, 0, Math.PI * 2);
      globeCtx.fill();

      const gLeft = Math.max(cx - r, 0);
      const gRight = Math.min(cx + r, w);
      const gTop = Math.max(cy - r, 0);
      const gBottom = Math.min(cy + r, h);
      const startX = cx - Math.floor((cx - gLeft) / cell) * cell;
      const startY = cy - Math.floor((cy - gTop) / cell) * cell;

      const cols = Math.floor((gRight - startX) / cell) + 1;
      const rows = Math.floor((gBottom - startY) / cell) + 1;
      if (cols <= 0 || rows <= 0) return;

      const needed = cols * rows;
      if (gridBuf.length < needed) {
        gridBuf = new Int8Array(needed);
      }
      const grid = gridBuf;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const px = startX + col * cell;
          const py = startY + row * cell;
          const ll = inverseSphere((px - cx) / r, (cy - py) / r, basis);
          if (!ll) {
            grid[row * cols + col] = -1;
          } else if (isLand(ll[0], ll[1])) {
            grid[row * cols + col] = 5;
          } else {
            const cloud = fbm(ll[0] * (1 / 16), ll[1] * (1 / 16) * 2.2, 11);
            grid[row * cols + col] = cloud > 0.56 ? 2 : cloud > 0.49 ? 1 : 0;
          }
        }
      }

      const isSolid = (c: number, ro: number) =>
        c >= 0 && ro >= 0 && c < cols && ro < rows && grid[ro * cols + c] === 5;

      // Stepped pixel-grid clearing around horse box (matching pa() / fa() in andreas.vision, no smooth circle!)
      const horseMaskCap = (bx: number, by: number): number => {
        if (!clearCenterBox) return 4;
        const dx = Math.max(clearCenterBox.left - bx, 0, bx - clearCenterBox.right);
        const dy = Math.max(clearCenterBox.top - by, 0, by - clearCenterBox.bottom);
        const dCells = Math.hypot(dx, dy) / cell;
        if (dCells <= 0.4) return 0;
        if (dCells <= 1.2) return 2;
        if (dCells <= 2.1) return 3;
        return 4;
      };

      globeCtx.save();
      globeCtx.beginPath();
      globeCtx.arc(cx, cy, r, 0, Math.PI * 2);
      globeCtx.clip();

      for (let tIdx = 1; tIdx < 5; tIdx++) {
        globeCtx.fillStyle = tones[tIdx];
        globeCtx.beginPath();
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const v = grid[row * cols + col];
            if (v <= 0) continue;
            const rawEdge =
              v < 5
                ? v
                : isSolid(col - 1, row) &&
                  isSolid(col + 1, row) &&
                  isSolid(col, row - 1) &&
                  isSolid(col, row + 1)
                ? 4
                : 3;
            const bx = startX + col * cell;
            const by = startY + row * cell;
            const edge = Math.min(rawEdge, horseMaskCap(bx, by));
            if (edge !== tIdx) continue;
            globeCtx.rect(bx - cell / 2, by - cell / 2, cell + 0.5, cell + 0.5);
          }
        }
        globeCtx.fill();
      }
      globeCtx.restore();
    };

    const render = (now: number) => {
      const w = cachedW;
      const h = cachedH;
      if (!w || !h) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;
      const dpr = cachedDpr;
      const isMobile = w < 680;

      // Exponential smoothing prevents scroll wheel stepping/glitches
      if (prefersReduced) {
        smoothRaw = 1;
      } else {
        const alpha = 1 - Math.exp(-dt * 16);
        smoothRaw += (targetRaw - smoothRaw) * alpha;
        if (Math.abs(targetRaw - smoothRaw) < 0.0002) smoothRaw = targetRaw;
      }

      const activeScroll = now - lastScrollTime < 240;

      const rise = prefersReduced ? 1 : easeOutCubic(segProgress(smoothRaw, TIMELINE.rise));
      const blueFill = prefersReduced ? 1 : smoothstep(segProgress(smoothRaw, TIMELINE.blueFill));
      const zoom = prefersReduced ? 1 : smoothstep(segProgress(smoothRaw, TIMELINE.zoom));
      const route = prefersReduced ? 1 : smoothstep(segProgress(smoothRaw, TIMELINE.legs[0]));
      const copy = prefersReduced ? 1 : smoothstep(segProgress(smoothRaw, TIMELINE.copy));

      const blueStr = blueFill.toFixed(3);
      if (blueStr !== lastBlueState) {
        lastBlueState = blueStr;
        sticky.style.setProperty('--blue', blueStr);
      }
      const copyStr = copy.toFixed(3);
      if (copyStr !== lastCopyState) {
        lastCopyState = copyStr;
        sticky.style.setProperty('--copy', copyStr);
      }

      const targetStride = prefersReduced ? 0 : activeScroll ? 1 : 0.72;
      gait.stride += (targetStride - gait.stride) * (1 - Math.exp(-dt / 0.1));
      const gallopMs = activeScroll ? 440 : 640;
      if (!prefersReduced) {
        gait.phase = (gait.phase + (dt * 1000) / gallopMs) % 1;
      }

      const cell = isMobile ? 12 : 14;
      const copyTop = cachedCopyTop || h * 0.72;
      const availH = isMobile ? Math.max(160, copyTop - 100) : copyTop - 88;
      const restR = isMobile
        ? Math.max(82, Math.min(w * 0.34, availH * 0.42, h * 0.24))
        : Math.max(88, Math.min(h * 0.27, w * 0.34, availH / 2));
      const restCy = isMobile
        ? Math.max(restR + 72, copyTop - restR - 36)
        : 56 + Math.max(restR + 24, availH / 2);

      // Dome radius stays clearly round and unclipped at the top edge on both desktop & 9:16 mobile!
      const domeR = isMobile ? Math.min(w * 0.85, h * 0.42) : Math.min(w * 0.48, h * 0.62);
      const risingCy = lerp(h + domeR * 0.9, h * 0.62, rise);
      const cx = w / 2;
      const cy = lerp(risingCy, restCy, zoom);
      const r = lerp(domeR, restR, zoom);

      const tSec = prefersReduced ? 0 : (now - startTime) / 1000;
      const sample = sampleRoute(ROUTE_STOPS, route);
      const gLon = sample.ground[0] + 3.5 * Math.sin(tSec * 0.22);
      const gLat = sample.ground[1] + 1.8 * Math.sin(tSec * 0.16 + 1);
      const basis = makeBasis([gLon, gLat]);

      const projPoint = (vec: [number, number, number]) => {
        const p = projectPoint(vec, basis);
        return {
          x: cx + p.x * r,
          y: cy - p.y * r,
          shown: p.depth > 0 || p.x * p.x + p.y * p.y > 1,
        };
      };

      const horseAir = projPoint(sample.air);
      const horseScale = Math.max(2.4, cell * 0.25);
      const horseBox = {
        left: horseAir.x - 15 * horseScale,
        right: horseAir.x + 15 * horseScale,
        top: horseAir.y - 22 * horseScale,
        bottom: horseAir.y + 2 * horseScale,
      };

      // Only re-rasterize the pixel Earth when geometry or rotation moves enough
      const posStep = isMobile ? 3.5 : 2.5;
      if (
        Math.abs(cy - lastSample.cy) > posStep ||
        Math.abs(r - lastSample.r) > posStep ||
        Math.abs(gLon - lastSample.lon) > 0.85 ||
        Math.abs(gLat - lastSample.lat) > 0.85
      ) {
        rebuildGlobeCache(cx, cy, r, cell, basis, horseBox);
        lastSample = { cy, r, lon: gLon, lat: gLat };
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(globeCache, 0, 0);

      if (cy - r > h) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const arcPoints: Array<{ x: number; y: number; shown: boolean }> = [];
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        arcPoints.push(projPoint(sampleRoute(ROUTE_STOPS, (i / steps) * route).air));
      }

      const lineW = Math.max(2, cell * 0.18);
      const strokeArc = (width: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        let penDown = false;
        for (const pt of arcPoints) {
          if (!pt.shown) {
            penDown = false;
            continue;
          }
          if (!penDown) {
            ctx.moveTo(pt.x, pt.y);
            penDown = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        ctx.stroke();
      };

      if (route > 0.01) {
        strokeArc(lineW * 4, blue);
        strokeArc(lineW, white);
      }

      const pinR = cell * 0.45;
      const stopProj = ROUTE_STOPS.map((_st, idx) => projPoint(sampleRoute(ROUTE_STOPS, idx).air));

      ROUTE_STOPS.forEach((stop, idx) => {
        const pt = stopProj[idx];
        const revealAlpha =
          idx === 0
            ? Math.min(1, Math.max(0, (blueFill - 0.1) * 1.5))
            : Math.min(1, Math.max(0, (route - 0.15) / 0.45));
        if (!pt.shown || revealAlpha <= 0) return;

        ctx.save();
        ctx.globalAlpha = revealAlpha;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pinR, 0, Math.PI * 2);
        ctx.fill();

        const other = stopProj[idx === 0 ? 1 : 0];
        drawChipPill(
          pt.x - pinR,
          pt.y + pinR * 2.5,
          other && pt.x < other.x ? -1 : 1,
          stop.name,
          revealAlpha,
          cell,
          w
        );

        ctx.fillStyle = blue;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pinR * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // White galloping horse directly inside the stepped pixel sea clearing (fades in once dome settles)
      const horseAlpha = Math.min(1, Math.max(0, (rise - 0.45) / 0.4));
      if (horseAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = horseAlpha;
        ctx.translate(horseAir.x, horseAir.y);
        ctx.translate(-12.5 * horseScale, -20.07 * horseScale);
        ctx.scale(horseScale, horseScale);
        ctx.fillStyle = white;
        drawArticulatedHorse(ctx, gallopPose(gait.phase, gait.stride), HORSE_PATH_D);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      render(now);
      if (!prefersReduced) rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!prefersReduced && !rafId && isVisible) {
        prevNow = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(sticky);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          readScrollTarget();
          render(performance.now());
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '150px 0px', threshold: 0 }
    );
    io.observe(track);

    const onScroll = () => {
      if (!isVisible) return;
      readScrollTarget();
      if (prefersReduced) {
        render(performance.now());
      } else {
        startLoop();
      }
    };

    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    resize();
    render(performance.now());
    startLoop();

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('scroll', onScroll, { capture: true });
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Pixelated blue-to-white seam
  useEffect(() => {
    const seam = seamRef.current;
    const ctx = seam?.getContext('2d');
    if (!seam || !ctx) return;

    const drawSeam = () => {
      const w = seam.clientWidth;
      const h = seam.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      seam.width = Math.round(w * dpr);
      seam.height = Math.round(h * dpr);

      const styles = getComputedStyle(document.documentElement);
      const blue = styles.getPropertyValue('--palette-blue').trim() || '#009EFF';
      const blueLight = styles.getPropertyValue('--palette-blue-light').trim() || '#82D4FF';
      const white = styles.getPropertyValue('--palette-b0').trim() || '#FFFFFF';

      const cell = w < 640 ? 12 : 16;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      ctx.clearRect(0, 0, seam.width, seam.height);

      for (let c = 0; c < cols; c++) {
        const threshold = Math.round((0.35 + fbm(c * 0.12, 0.4, 7) * 0.55) * rows);
        for (let r = 0; r < rows; r++) {
          const jitter = hash2D(c, r, 11);
          if (r < threshold - 1) ctx.fillStyle = blue;
          else if (r === threshold - 1) ctx.fillStyle = jitter < 0.5 ? blue : blueLight;
          else if (r === threshold) ctx.fillStyle = jitter < 0.5 ? blueLight : white;
          else continue;
          ctx.fillRect(
            Math.round(c * cell * dpr),
            Math.round(r * cell * dpr),
            Math.ceil(cell * dpr),
            Math.ceil(cell * dpr)
          );
        }
      }
    };

    const ro = new ResizeObserver(drawSeam);
    ro.observe(seam);
    drawSeam();
    return () => ro.disconnect();
  }, []);

  return (
    <section id="approach" className="andreas-values-section" aria-labelledby="values-heading">
      <div ref={trackRef} className="values-track">
        <div ref={stickyRef} className="values-sticky">
          <canvas ref={canvasRef} className="values-canvas" aria-hidden="true" />

          <div className="values-copy">
            <h2 id="values-heading" className="values-title">
              Built to move
            </h2>

            <div className="values-right">
              <p>
                Like the horse, I work best in motion. Crossing from Chittoor to Bangalore and
                working with teams everywhere, I find the clear way through and build the websites
                and tools that get us there.
              </p>

              <button
                type="button"
                className="pills-cta on-blue"
                onClick={() => setManifestoOpen(true)}
              >
                <span className="pill-main">How I design</span>
                <span className="pill-round" aria-hidden="true">
                  <ArrowRight size={18} className="pill-arrow" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <canvas ref={seamRef} className="blue-white-seam" aria-hidden="true" />

      {manifestoOpen && (
        <div
          className="case-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="How I design"
          onClick={(e) => {
            if (e.target === e.currentTarget) setManifestoOpen(false);
          }}
        >
          <div className="case-modal-dialog" style={{ width: 'min(640px, 100%)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                borderBottom: '1px solid var(--color-line)',
              }}
            >
              <strong style={{ fontSize: 18, fontWeight: 500, color: 'var(--palette-b100)' }}>
                How I design
              </strong>
              <button
                type="button"
                onClick={() => setManifestoOpen(false)}
                aria-label="Close"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'var(--palette-b10)',
                  color: 'var(--palette-b100)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="case-modal-body">
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: 'var(--palette-b60)' }}>
                Every business project starts as weather—ideas and goals moving all at once. My job
                is finding the clear gap in the cloud: positioning your offer clearly, designing a
                tokenized interface, and shipping fast React code.
              </p>

              <dl style={{ margin: 0, display: 'grid', gap: 16 }}>
                {DESIGN_PRINCIPLES.map((item) => (
                  <div
                    key={item.word}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--palette-b10)',
                    }}
                  >
                    <dt style={{ fontWeight: 600, marginBottom: 4, color: 'var(--palette-b100)' }}>
                      {item.word}
                    </dt>
                    <dd style={{ margin: 0, fontSize: 14, color: 'var(--palette-b60)' }}>
                      {item.line}
                    </dd>
                  </div>
                ))}
              </dl>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="pill-main"
                  onClick={() => {
                    setManifestoOpen(false);
                    onStartProject?.();
                  }}
                >
                  <span>Start a project</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
