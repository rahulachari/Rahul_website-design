import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { fbm, hash2D } from './PixelSkyCanvas';
import { HORSE_PATH_D, drawArticulatedHorse, gallopPose } from './HorseFooter';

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

function quadBezierPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function quadBezierAngle(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number
) {
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return Math.atan2(dy, dx);
}

/**
 * Reproduces andreas.vision's "Built to move" scroll choreography:
 * 1. Scroll 0 -> 0.22: Globe rises & expands into full #009EFF blue background.
 * 2. Scroll 0.15 -> 0.78: Route draws from Chittoor -> Bangalore while the
 *    galloping white horse physically crosses from Chittoor to Bangalore!
 * 3. Scroll 0.58 -> 0.85: "Built to move" + copy + "How I design" reveal at full contrast.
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
    let lastRaw = 0;
    let lastScrollTime = -Infinity;
    let gallopPhase = 0;
    let stride = 0.65;
    let prevNow = performance.now();

    const resize = () => {
      const w = sticky.clientWidth;
      const h = sticky.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const drawRoundPill = (
      x: number,
      y: number,
      label: string,
      alpha: number,
      dpr: number,
      compact: boolean
    ) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const fontPx = (compact ? 11.5 : 13) * dpr;
      ctx.font = `500 ${fontPx}px "Geist Variable", system-ui, sans-serif`;
      const textW = ctx.measureText(label).width;
      const padX = (compact ? 8 : 10) * dpr;
      const flagW = (compact ? 14 : 16) * dpr;
      const flagH = (compact ? 10 : 11) * dpr;
      const gap = (compact ? 5 : 7) * dpr;
      const pillW = padX * 2 + flagW + gap + textW;
      const pillH = (compact ? 24 : 28) * dpr;
      const rx = x - pillW * 0.5;
      const ry = y - pillH * 0.5;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 12 * dpr;
      ctx.shadowOffsetY = 4 * dpr;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(rx, ry, pillW, pillH, 6 * dpr);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      const fx = rx + padX;
      const fy = y - flagH * 0.5;
      ctx.fillStyle = '#FF9933';
      ctx.fillRect(fx, fy, flagW, flagH / 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx, fy + flagH / 3, flagW, flagH / 3);
      ctx.fillStyle = '#138808';
      ctx.fillRect(fx, fy + (2 * flagH) / 3, flagW, flagH / 3);

      ctx.fillStyle = '#000000';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, fx + flagW + gap, y + 0.5 * dpr);
      ctx.restore();
    };

    const render = (now: number) => {
      const w = sticky.clientWidth;
      const h = sticky.clientHeight;
      if (!w || !h) return;

      const dt = Math.min(0.08, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const isMobile = w < 680;
      const rect = track.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const travel = Math.max(1, rect.height - stickyRect.height);
      const raw = prefersReduced
        ? 1
        : Math.min(1, Math.max(0, (stickyRect.top - rect.top) / travel));

      if (Math.abs(raw - lastRaw) > 0.0005) {
        lastScrollTime = now;
        lastRaw = raw;
      }
      const scrollingFast = now - lastScrollTime < 220;

      // Update horse stride & phase (gallops faster while actively scrolling, gentle trot at rest)
      const targetStride = prefersReduced ? 0 : scrollingFast ? 1 : 0.7;
      stride += (targetStride - stride) * (1 - Math.exp(-dt / 0.12));
      const cycleMs = scrollingFast ? 480 : 760;
      if (!prefersReduced) {
        gallopPhase = (gallopPhase + (dt * 1000) / cycleMs) % 1;
      }

      // 1. Background expansion: white -> #009EFF blue as user enters & scrolls
      const riseT = prefersReduced ? 1 : Math.min(1, raw / 0.22);
      // 2. Crossing route progress: 0 (Chittoor) -> 1 (Bangalore) driven by scroll
      const routeT = prefersReduced ? 1 : Math.min(1, Math.max(0, (raw - 0.14) / 0.62));
      // 3. Copy reveal: fades in cleanly to full crisp 1.0 (white text & black pill)
      const copyT = prefersReduced ? 1 : Math.min(1, Math.max(0, (raw - 0.56) / 0.24));

      sticky.style.setProperty('--blue', String(riseT));
      sticky.style.setProperty('--copy', String(copyT));

      const styles = getComputedStyle(document.documentElement);
      const blue = styles.getPropertyValue('--palette-blue').trim() || '#009EFF';
      const blueLight = styles.getPropertyValue('--palette-blue-light').trim() || '#82D4FF';
      const white = styles.getPropertyValue('--palette-b0').trim() || '#FFFFFF';

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Globe rises from lower center and expands outward into the full blue canvas
      const restR = isMobile ? Math.min(w * 0.36, h * 0.24) : Math.max(145, Math.min(h * 0.29, w * 0.25));
      const coverR = Math.hypot(w * 0.5, h * 0.5) * 1.12;
      const bgR = restR + (coverR - restR) * (riseT * riseT);
      const cx = w * 0.5;
      const cy = isMobile ? h * 0.35 : h * 0.43;

      // Expanding blue circle behind the globe
      ctx.save();
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, bgR * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cell = isMobile ? 10 : 13;
      const tSec = prefersReduced ? 0 : (now - startTime) / 1000;

      // Pixel-dithered continents rotating slowly with scroll + time
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, restR * dpr, 0, Math.PI * 2);
      ctx.clip();

      const minX = Math.floor((cx - restR) / cell) * cell;
      const maxX = Math.ceil((cx + restR) / cell) * cell;
      const minY = Math.floor((cy - restR) / cell) * cell;
      const maxY = Math.ceil((cy + restR) / cell) * cell;

      for (let y = minY; y < maxY; y += cell) {
        for (let x = minX; x < maxX; x += cell) {
          if (Math.hypot(x + cell * 0.5 - cx, y + cell * 0.5 - cy) > restR) continue;
          const v = fbm((x / cell) * 0.16 + tSec * 0.25 + routeT * 1.8, (y / cell) * 0.16, 19);
          if (v > 0.56) {
            ctx.fillStyle = white;
          } else if (v > 0.48) {
            ctx.fillStyle = blueLight;
          } else {
            continue;
          }
          ctx.fillRect(
            Math.round(x * dpr),
            Math.round(y * dpr),
            Math.ceil(cell * dpr),
            Math.ceil(cell * dpr)
          );
        }
      }
      ctx.restore();

      // Route endpoints on globe: Chittoor (SW) -> Bangalore (NE)
      const pChittoor = {
        x: (cx - restR * 0.42) * dpr,
        y: (cy + restR * 0.34) * dpr,
      };
      const pBangalore = {
        x: (cx + restR * 0.42) * dpr,
        y: (cy - restR * 0.44) * dpr,
      };
      const pArcControl = {
        x: (cx - restR * 0.16) * dpr,
        y: (cy - restR * 0.46) * dpr,
      };

      // Faint preview dashed route ahead + progressive solid white line up to horse position!
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 2 * dpr;
      ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.beginPath();
      ctx.moveTo(pChittoor.x, pChittoor.y);
      ctx.quadraticCurveTo(pArcControl.x, pArcControl.y, pBangalore.x, pBangalore.y);
      ctx.stroke();
      ctx.restore();

      // Progressive drawn solid route from Chittoor -> current horse position (routeT)
      if (routeT > 0.01) {
        ctx.save();
        ctx.strokeStyle = white;
        ctx.lineWidth = 2.8 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 32;
        const maxStep = Math.max(1, Math.round(steps * routeT));
        for (let i = 0; i <= maxStep; i++) {
          const st = (i / steps) * routeT;
          const pt = quadBezierPoint(pChittoor, pArcControl, pBangalore, st);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Endpoint anchor dots
      const chittoorAlpha = Math.min(1, Math.max(0.35, riseT * 1.4));
      const bangaloreAlpha = Math.min(1, Math.max(0.45, (routeT - 0.15) / 0.5));
      [
        { pt: pChittoor, alpha: chittoorAlpha },
        { pt: pBangalore, alpha: bangaloreAlpha },
      ].forEach(({ pt, alpha }) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Horse physically moves along the curved route from Chittoor (routeT=0) to Bangalore (routeT=1)!
      const horsePos = quadBezierPoint(pChittoor, pArcControl, pBangalore, routeT);
      const tangentAngle = quadBezierAngle(pChittoor, pArcControl, pBangalore, routeT);
      const tilt = Math.max(-0.28, Math.min(0.28, tangentAngle * 0.35));
      const horseScale = (restR * 0.36) / 25;

      ctx.save();
      ctx.translate(horsePos.x, horsePos.y);
      // Clean #009EFF circular halo so the white galloping horse pops cleanly over white cloud pixels
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.arc(0, 0, 15 * horseScale * dpr, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(tilt);
      // Flip horizontally so the horse (which natively faces left in SVG) faces right toward Bangalore!
      ctx.scale(-horseScale * dpr, horseScale * dpr);
      ctx.translate(-12.5, -10.5);
      ctx.fillStyle = white;
      drawArticulatedHorse(ctx, gallopPose(gallopPhase, stride), HORSE_PATH_D);
      ctx.restore();

      // Chittoor & Bangalore pill pins clamped safely inside screen
      const clampX = (val: number) => Math.max(66 * dpr, Math.min((w - 66) * dpr, val));
      drawRoundPill(
        clampX(pChittoor.x - 10 * dpr),
        pChittoor.y + 24 * dpr,
        'Chittoor',
        chittoorAlpha,
        dpr,
        isMobile
      );
      drawRoundPill(
        clampX(pBangalore.x + 12 * dpr),
        pBangalore.y - 22 * dpr,
        'Bangalore',
        bangaloreAlpha,
        dpr,
        isMobile
      );
    };

    const loop = (now: number) => {
      if (isVisible) render(now);
      if (!prefersReduced) rafId = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      render(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(sticky);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) render(performance.now());
      },
      { threshold: 0 }
    );
    io.observe(track);

    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    resize();
    render(performance.now());
    if (!prefersReduced) rafId = requestAnimationFrame(loop);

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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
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
              <strong style={{ fontSize: 18, fontWeight: 500 }}>How I design</strong>
              <button
                type="button"
                onClick={() => setManifestoOpen(false)}
                aria-label="Close"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'var(--palette-b10)',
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
                    <dt style={{ fontWeight: 600, marginBottom: 4 }}>{item.word}</dt>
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
