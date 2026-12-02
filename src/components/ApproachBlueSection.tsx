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

/**
 * Exact reproduction of andreas.vision's blue "Built to move" globe section:
 * - Scroll-driven rising globe expanding into #009EFF blue background
 * - Continuous pixel-dithered rotating continents
 * - Continuous briskly galloping white horse in center
 * - Animated Chittoor -> Bangalore curved route with flowing pulse & dashed flow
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
      dpr: number,
      compact: boolean
    ) => {
      ctx.save();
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

      // Crisp Indian tricolour flag badge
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

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const isMobile = w < 680;
      const rect = track.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const travel = Math.max(1, rect.height - stickyRect.height);
      const raw = prefersReduced
        ? 1
        : Math.min(1, Math.max(0, (stickyRect.top - rect.top) / travel));

      // Scroll-driven blue background expansion (rises from 0 -> 1 smoothly, full blue by raw=0.28)
      const bgReveal = prefersReduced ? 1 : Math.min(1, raw / 0.25);
      const copyReveal = prefersReduced ? 1 : Math.min(1, Math.max(0.25, raw / 0.35));
      sticky.style.setProperty('--blue', String(bgReveal));
      sticky.style.setProperty('--copy', String(copyReveal));

      const styles = getComputedStyle(document.documentElement);
      const blue = styles.getPropertyValue('--palette-blue').trim() || '#009EFF';
      const blueLight = styles.getPropertyValue('--palette-blue-light').trim() || '#82D4FF';
      const white = styles.getPropertyValue('--palette-b0').trim() || '#FFFFFF';

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // On mobile 9:16 ratio, place globe cleanly above the text block
      const baseGlobeR = isMobile
        ? Math.min(w * 0.36, h * 0.23)
        : Math.max(135, Math.min(h * 0.28, w * 0.24));
      const cx = w * 0.5;
      const cy = isMobile ? h * 0.34 : h * 0.42;

      // Always draw blue circular ocean disc so globe stays visible before bgReveal reaches 1
      ctx.save();
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, baseGlobeR * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cell = isMobile ? 10 : 13;
      const tSec = prefersReduced ? 0 : (now - startTime) / 1000;

      // Rotating pixel-dithered continents inside the globe
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, baseGlobeR * dpr, 0, Math.PI * 2);
      ctx.clip();

      const minX = Math.floor((cx - baseGlobeR) / cell) * cell;
      const maxX = Math.ceil((cx + baseGlobeR) / cell) * cell;
      const minY = Math.floor((cy - baseGlobeR) / cell) * cell;
      const maxY = Math.ceil((cy + baseGlobeR) / cell) * cell;

      for (let y = minY; y < maxY; y += cell) {
        for (let x = minX; x < maxX; x += cell) {
          const distCenter = Math.hypot(x + cell * 0.5 - cx, y + cell * 0.5 - cy);
          if (distCenter > baseGlobeR || distCenter < baseGlobeR * 0.26) continue;
          const v = fbm((x / cell) * 0.16 + tSec * 0.42 + raw * 1.2, (y / cell) * 0.16, 19);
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

      // Route endpoints: Chittoor (SW) -> Bangalore (NE)
      const pChittoor = {
        x: (cx - baseGlobeR * 0.36) * dpr,
        y: (cy + baseGlobeR * 0.24) * dpr,
      };
      const pBangalore = {
        x: (cx + baseGlobeR * 0.36) * dpr,
        y: (cy - baseGlobeR * 0.48) * dpr,
      };
      const pArcControl = {
        x: (cx - baseGlobeR * 0.12) * dpr,
        y: (cy - baseGlobeR * 0.42) * dpr,
      };
      const pHorse = { x: cx * dpr, y: cy * dpr };

      // Solid arc through horse + flowing animated dashed arc from Chittoor -> Bangalore
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2 * dpr;
      ctx.beginPath();
      ctx.moveTo(pChittoor.x, pChittoor.y);
      ctx.quadraticCurveTo(pHorse.x, pHorse.y, pBangalore.x, pBangalore.y);
      ctx.stroke();

      ctx.strokeStyle = white;
      ctx.lineWidth = 2.2 * dpr;
      ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.lineDashOffset = prefersReduced ? 0 : -tSec * 28 * dpr;
      ctx.beginPath();
      ctx.moveTo(pChittoor.x, pChittoor.y);
      ctx.quadraticCurveTo(pArcControl.x, pArcControl.y, pBangalore.x, pBangalore.y);
      ctx.stroke();
      ctx.restore();

      // Travelling light pulse along the Chittoor -> Bangalore curve
      if (!prefersReduced) {
        const pulseT = (tSec * 0.32) % 1;
        const pulsePt = quadBezierPoint(pChittoor, pArcControl, pBangalore, pulseT);
        ctx.save();
        ctx.fillStyle = white;
        ctx.shadowColor = white;
        ctx.shadowBlur = 10 * dpr;
        ctx.beginPath();
        ctx.arc(pulsePt.x, pulsePt.y, 4.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Endpoint anchor dots with subtle animated beacon ring
      const beaconR = prefersReduced ? 4 : 4 + Math.sin(tSec * 3.5) * 1.5;
      [pChittoor, pBangalore].forEach((pt) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (beaconR + 4) * dpr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // White galloping horse in center with clean #009EFF disc behind it
      const horseScale = (baseGlobeR * 0.4) / 25;
      const gallopPhase = prefersReduced ? 0 : (tSec * 1.45) % 1;
      const bobY = prefersReduced ? 0 : Math.sin(tSec * Math.PI * 2 * 1.45) * 2.5;
      ctx.save();
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, baseGlobeR * 0.27 * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate((cx - 12.5 * horseScale) * dpr, (cy - 10 * horseScale + bobY) * dpr);
      ctx.scale(horseScale * dpr, horseScale * dpr);
      ctx.fillStyle = white;
      drawArticulatedHorse(ctx, gallopPose(gallopPhase, prefersReduced ? 0 : 1), HORSE_PATH_D);
      ctx.restore();

      // Chittoor & Bangalore pill pins clamped safely inside viewport
      const clampX = (val: number) => Math.max(66 * dpr, Math.min((w - 66) * dpr, val));
      drawRoundPill(clampX(pChittoor.x - 10 * dpr), pChittoor.y + 22 * dpr, 'Chittoor', dpr, isMobile);
      drawRoundPill(
        clampX(pBangalore.x + 14 * dpr),
        pBangalore.y - 18 * dpr,
        'Bangalore',
        dpr,
        isMobile
      );
    };

    const loop = (now: number) => {
      if (isVisible) render(now);
      if (!prefersReduced) rafId = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(sticky);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(track);

    resize();
    render(performance.now());
    if (!prefersReduced) rafId = requestAnimationFrame(loop);

    return () => {
      ro.disconnect();
      io.disconnect();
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
                Like the horse, I work best in motion. From Chittoor to Bangalore and teams
                anywhere, I find the clear way through and build the websites and tools that get us
                there. Here&rsquo;s how that crossing works.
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
