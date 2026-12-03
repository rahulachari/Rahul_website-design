import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FOOTER_ZONES, SITE_INFO } from '../data/studioData';
import { createCheckerPattern, fbm, hash2D } from './PixelSkyCanvas';

function BackToTopKeycap() {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const pointerDownRef = useRef(false);
  const lastPointerDownAtRef = useRef(0);
  const scrollTimerRef = useRef<number>(0);
  const [pressed, setPressed] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const ensureAudio = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!noiseBufRef.current) {
        const len = Math.floor(ctx.sampleRate * 0.03);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
        }
        noiseBufRef.current = buf;
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const playSwitchSound = (stage: 'down' | 'up') => {
    const ctx = ensureAudio();
    const noiseBuf = noiseBufRef.current;
    if (!ctx || !noiseBuf) return;

    try {
      const now = ctx.currentTime;

      // Crisp mechanical switch leaf transient
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = stage === 'down' ? 'bandpass' : 'highpass';
      filter.frequency.setValueAtTime(stage === 'down' ? 2800 : 3600, now);
      filter.Q.setValueAtTime(1.5, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(stage === 'down' ? 0.52 : 0.28, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (stage === 'down' ? 0.018 : 0.013));

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // Low-end housing thock (downstroke) / spring top-out tap (upstroke)
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = stage === 'down' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(stage === 'down' ? 215 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(
        stage === 'down' ? 74 : 135,
        now + (stage === 'down' ? 0.038 : 0.022)
      );

      oGain.gain.setValueAtTime(stage === 'down' ? 0.42 : 0.16, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + (stage === 'down' ? 0.042 : 0.024));

      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.048);
    } catch {
      // Audio playback blocked or unavailable; ignore cleanly
    }
  };

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      if (audioCtxRef.current && typeof audioCtxRef.current.close === 'function') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch' || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    btnRef.current.style.setProperty('--rx', `${(-ny * 20).toFixed(2)}deg`);
    btnRef.current.style.setProperty('--ry', `${(nx * 20).toFixed(2)}deg`);
    btnRef.current.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    btnRef.current.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    if (!btnRef.current) return;
    btnRef.current.style.setProperty('--rx', '0deg');
    btnRef.current.style.setProperty('--ry', '0deg');
    btnRef.current.style.setProperty('--gx', '50%');
    btnRef.current.style.setProperty('--gy', '25%');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    pointerDownRef.current = true;
    lastPointerDownAtRef.current = performance.now();
    setPressed(true);
    playSwitchSound('down');
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(12);
      }
    } catch {
      // Haptics optional
    }
    if (e.pointerType === 'touch') {
      resetTilt();
    }
  };

  const handlePointerRelease = () => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    setPressed(false);
    setPulseCount((c) => c + 1);
    playSwitchSound('up');
  };

  const handleClick = () => {
    const isKeyboardActivation = performance.now() - lastPointerDownAtRef.current > 900;
    if (isKeyboardActivation) {
      setPressed(true);
      playSwitchSound('down');
      window.setTimeout(() => {
        setPressed(false);
        setPulseCount((c) => c + 1);
        playSwitchSound('up');
      }, 75);
    }
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 115);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`footer-top-btn ${pressed ? 'is-pressed' : ''}`}
      aria-label="Back to top"
      title="Back to top"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        resetTilt();
        if (pointerDownRef.current) handlePointerRelease();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerRelease}
      onPointerCancel={() => {
        pointerDownRef.current = false;
        setPressed(false);
      }}
      onClick={handleClick}
    >
      {pulseCount > 0 && <span key={pulseCount} className="footer-top-ring" aria-hidden="true" />}
      <span className="footer-top-socket" aria-hidden="true" />
      <span className="footer-top-cap">
        <img src="/images/top-keycap.png" alt="Back to top" draggable={false} />
        <span className="footer-top-sheen" aria-hidden="true" />
      </span>
    </button>
  );
}

/**
 * Exact horse silhouette Path2D from andreas.vision (25x21 coordinate space)
 * + articulated galloping kinematics + pointer magnifying pixel-sky lens.
 */
export const HORSE_PATH_D =
  'M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z';

export interface GallopPose {
  lift: number;
  pitch: number;
  head: number;
  tail: number;
  near: number;
  knee: number;
  far: number;
  hindFront: number;
  hindBack: number;
}

const TAU = Math.PI * 2;
const sinCycle = (t: number, off: number) => Math.sin(TAU * (t - off));
const cosPos = (t: number, off: number) => Math.max(0, Math.cos(TAU * (t - off)));

export function gallopPose(phase: number, stride: number): GallopPose {
  return {
    lift: -0.7 * stride * Math.max(0, sinCycle(phase, 0.62)),
    pitch: 3 * stride * sinCycle(phase, 0.15),
    head: -5 * stride * sinCycle(phase, 0.25),
    tail: stride * (-24 + 6 * sinCycle(phase * 2, 0.1)),
    near: stride * (-4 + 18 * sinCycle(phase, 0.55)),
    knee: -60 * stride * Math.pow(cosPos(phase, 0.55), 2),
    far: stride * 26 * sinCycle(phase, 0.47),
    hindFront: stride * 24 * sinCycle(phase, 0.08),
    hindBack: stride * 24 * sinCycle(phase, 0),
  };
}

const PARTS_SPEC = {
  near: {
    clip: '1,13.48 2.82,14.35 4.39,15.1 5.96,15.85 6.2,16 5.69,18.92 -2.18,14.89',
    pivot: [4.39, 15.1] as [number, number],
    disc: 1.74,
  },
  knee: {
    clip: '-2.18,14.89 5.69,18.92 5.3,22 -2.18,22',
    pivot: [3.24, 17.51] as [number, number],
    disc: 1.78,
  },
  far: {
    clip: '6.2,15.75 10.6,15.75 10.75,18.8 10.5,22 5.3,22 5.69,18.92 6.2,16',
    pivot: [7.59, 15.75] as [number, number],
    disc: 1.28,
  },
  hindFront: {
    clip: '10.6,15.08 11.84,15.33 13.18,15.6 15.05,15.6 15.05,22 10.5,22 10.75,18.8',
    pivot: [13.18, 15.6] as [number, number],
    disc: 1.37,
  },
  hindBack: {
    clip: '15.05,15.4 19.2,15.4 19.2,22 15.05,22',
    pivot: [17.1, 15.4] as [number, number],
    disc: 1.535,
  },
  head: {
    clip: '-2,10.01 16,2.15 16,-4 -2,-4',
    pivot: [7.2, 6] as [number, number],
    disc: 0,
  },
  tail: {
    clip: '19.2,25 19.2,14.5 19.84,11.85 24.53,6.4 30,6.4 30,25',
    pivot: [19.84, 11.85] as [number, number],
    disc: 0,
  },
};

const BODY_CUTOUTS = [
  '-3,13.48 1,13.48 2.82,14.35 4.39,15.1 5.96,15.85 6.2,16 6.2,22 -3,22',
  '6.2,15.75 10.6,15.75 10.6,22 6.2,22',
  '10.6,15.08 11.84,15.33 13.18,15.6 15.05,15.6 15.05,22 10.6,22',
  '15.05,15.4 19.2,15.4 19.2,22 15.05,22',
  '-2,5.72 7.4,5.72 16,1.35 16,-4 -2,-4',
  '19.2,25 19.2,14.5 19.84,11.85 28.14,6.4 30,6.4 30,25',
];

function appendPoly(p: Path2D, pts: string) {
  pts.split(' ').forEach((pair, i) => {
    const [x, y] = pair.split(',').map(Number);
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  });
  p.closePath();
}

let cachedRig: {
  mark: Path2D;
  body: Path2D;
  clips: Record<keyof typeof PARTS_SPEC, Path2D>;
} | null = null;

function getRig(pathD: string) {
  if (cachedRig) return cachedRig;
  const body = new Path2D();
  body.rect(-10, -10, 50, 50);
  BODY_CUTOUTS.forEach((c) => appendPoly(body, c));

  const clips = {} as Record<keyof typeof PARTS_SPEC, Path2D>;
  (Object.keys(PARTS_SPEC) as Array<keyof typeof PARTS_SPEC>).forEach((k) => {
    const p = new Path2D();
    appendPoly(p, PARTS_SPEC[k].clip);
    clips[k] = p;
  });

  cachedRig = { mark: new Path2D(pathD), body, clips };
  return cachedRig;
}

export function drawArticulatedHorse(
  ctx: CanvasRenderingContext2D,
  pose: GallopPose,
  pathD: string
) {
  const { mark, body, clips } = getRig(pathD);
  if (Object.values(pose).every((v) => v === 0)) {
    ctx.fill(mark);
    return;
  }

  const rotateAround = (part: keyof typeof PARTS_SPEC, deg: number) => {
    const [px, py] = PARTS_SPEC[part].pivot;
    ctx.translate(px, py);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.translate(-px, -py);
  };

  const drawPart = (part: keyof typeof PARTS_SPEC) => {
    ctx.save();
    ctx.clip(clips[part]);
    ctx.fill(mark);
    ctx.restore();
    const { pivot, disc } = PARTS_SPEC[part];
    if (disc) {
      ctx.beginPath();
      ctx.arc(pivot[0], pivot[1], disc, 0, TAU);
      ctx.fill();
    }
  };

  ctx.save();
  ctx.translate(0, pose.lift);
  ctx.translate(12.5, 12);
  ctx.rotate((pose.pitch * Math.PI) / 180);
  ctx.translate(-12.5, -12);

  ctx.save();
  ctx.clip(body, 'evenodd');
  ctx.fill(mark);
  ctx.restore();

  (['far', 'hindFront', 'hindBack', 'head', 'tail'] as const).forEach((part) => {
    ctx.save();
    rotateAround(part, pose[part]);
    drawPart(part);
    ctx.restore();
  });

  ctx.save();
  rotateAround('near', pose.near);
  drawPart('near');
  rotateAround('knee', pose.knee);
  drawPart('knee');
  ctx.restore();

  ctx.restore();
}

function getZoneClock(tz: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  }).formatToParts(date);

  const getPart = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const hour = Number(getPart('hour'));
  return {
    time: `${getPart('hour')}:${getPart('minute')}`,
    offset: getPart('timeZoneName'),
    day: hour >= 6 && hour < 18,
  };
}

function DayNightIcon({ day }: { day: boolean }) {
  const sunPaths = [
    'M6.25 12C6.25 8.82436 8.82436 6.25 12 6.25C15.1756 6.25 17.75 8.82436 17.75 12C17.75 15.1756 15.1756 17.75 12 17.75C8.82436 17.75 6.25 15.1756 6.25 12Z',
    'M11.9982 1C12.5504 1 12.9982 1.44772 12.9982 2V4C12.9982 4.55228 12.5504 5 11.9982 5C11.4459 5 10.9982 4.55228 10.9982 4V2C10.9982 1.44772 11.4459 1 11.9982 1ZM4.29289 4.29387C4.68342 3.90335 5.31658 3.90335 5.70711 4.29387L7.20613 5.79289C7.59665 6.18342 7.59665 6.81658 7.20613 7.20711C6.81561 7.59763 6.18244 7.59763 5.79192 7.20711L4.29289 5.70808C3.90237 5.31756 3.90237 4.68439 4.29289 4.29387ZM19.7052 4.29387C20.0957 4.68439 20.0957 5.31756 19.7052 5.70808L18.2061 7.20711C17.8156 7.59763 17.1825 7.59763 16.7919 7.20711C16.4014 6.81658 16.4014 6.18342 16.7919 5.79289L18.291 4.29387C18.6815 3.90335 19.3146 3.90335 19.7052 4.29387ZM1 12C1 11.4477 1.44772 11 2 11H4C4.55228 11 5 11.4477 5 12C5 12.5523 4.55228 13 4 13H2C1.44772 13 1 12.5523 1 12ZM19 12C19 11.4477 19.4477 11 20 11H22C22.5523 11 23 11.4477 23 12C23 12.5523 22.5523 13 22 13H20C19.4477 13 19 12.5523 19 12ZM7.20711 16.7929C7.59763 17.1834 7.59763 17.8166 7.20711 18.2071L5.70711 19.7071C5.31658 20.0976 4.68342 20.0976 4.29289 19.7071C3.90237 19.3166 3.90237 18.6834 4.29289 18.2929L5.79289 16.7929C6.18342 16.4024 6.81658 16.4024 7.20711 16.7929ZM16.7929 16.7939C17.1834 16.4033 17.8166 16.4033 18.2071 16.7939L19.7071 18.2939C20.0976 18.6844 20.0976 19.3176 19.7071 19.7081C19.3166 20.0986 18.6834 20.0986 18.2929 19.7081L16.7929 18.2081C16.4024 17.8176 16.4024 17.1844 16.7929 16.7939ZM11.9982 19C12.5504 19 12.9982 19.4477 12.9982 20V22C12.9982 22.5523 12.5504 23 11.9982 23C11.4459 23 10.9982 22.5523 10.9982 22V20C10.9982 19.4477 11.4459 19 11.9982 19Z',
  ];
  const moonPaths = [
    'M10.5163 2.04296C10.6958 2.27649 10.722 2.59345 10.5832 2.85326C9.99927 3.9469 9.66792 5.19607 9.66792 6.52485C9.66792 10.8367 13.1633 14.3321 17.4751 14.3321C18.8039 14.3321 20.0531 14.0007 21.1467 13.4168C21.4065 13.278 21.7235 13.3042 21.957 13.4837C22.1906 13.6632 22.2974 13.9627 22.2302 14.2495C21.1556 18.8349 17.0409 22.25 12.1269 22.25C6.39589 22.25 1.75 17.6041 1.75 11.8731C1.75 6.95906 5.16505 2.84445 9.7505 1.76979C10.0373 1.70258 10.3368 1.80944 10.5163 2.04296Z',
  ];
  return (
    <svg className="site-footer-icon" viewBox="0 0 24 24" role="img" aria-label={day ? 'Day' : 'Night'}>
      {(day ? sunPaths : moonPaths).map((d) => (
        <path key={d} d={d} fillRule="evenodd" clipRule="evenodd" />
      ))}
    </svg>
  );
}

export function HorseFooter() {
  const footerRef = useRef<HTMLElement | null>(null);
  const wordsRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0, band: 0 });
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const measure = () => {
      setSize({
        width: el.clientWidth,
        height: el.clientHeight,
        band: wordsRef.current?.offsetHeight ?? 0,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!footer || !canvas || !ctx || !size.width || !size.height) return;

    const { width: m, height: g, band: x } = size;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(m * dpr);
    canvas.height = Math.round(g * dpr);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const styles = getComputedStyle(document.documentElement);
    const blue = styles.getPropertyValue('--palette-blue').trim() || '#009EFF';
    const blueLight = styles.getPropertyValue('--palette-blue-light').trim() || '#82D4FF';
    const white = styles.getPropertyValue('--palette-b0').trim() || '#FFFFFF';

    const isMobile = m <= 820;
    const isTablet = m > 820 && m <= 1024;
    const bottomMargin = isMobile ? 8 : 10;
    const zGap = isMobile ? 24 : isTablet ? 28 : 40;
    const gutter = m >= 1024 ? 88 : m >= 810 ? 32 : 16;
    const maxW = Math.min(m - 2 * gutter, 1360);
    const availHorseH = Math.max(140, g - x - zGap - bottomMargin);

    const wFactor = isMobile ? 0.92 : isTablet ? 0.82 : 0.68;
    const horseW = Math.min(m * wFactor, maxW, (availHorseH * 25) / 21.4);
    const box = {
      x: (m - horseW) / 2,
      y: Math.max(x + zGap, g - bottomMargin - (horseW * 20.4) / 25),
      w: horseW,
    };

    if (box.w <= 0) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const lensMax = 150;
    const cell = 14;
    const spacing = 7;
    const lineW = 1.5;
    const lensStep = Math.max(1, Math.round((dpr * cell) / 7));
    const pal = [
      blue,
      createCheckerPattern(ctx, blue, blueLight, lensStep),
      blueLight,
      createCheckerPattern(ctx, blueLight, white, lensStep),
      white,
    ];
    const birdFlock = (isMobile
      ? [
          { xFrac: 0.14, yFrac: 0.24, speed: 28, flapHz: 5.0, phase: 0.2, scale: 0.9, light: false },
          { xFrac: 0.28, yFrac: 0.14, speed: 23, flapHz: 4.5, phase: 1.9, scale: 0.78, light: true },
          { xFrac: 0.44, yFrac: 0.30, speed: 31, flapHz: 5.4, phase: 3.4, scale: 0.88, light: false },
          { xFrac: 0.62, yFrac: 0.18, speed: 25, flapHz: 4.7, phase: 4.8, scale: 0.82, light: true },
        ]
      : [
          { xFrac: 0.12, yFrac: 0.24, speed: 34, flapHz: 5.2, phase: 0.2, scale: 1.0, light: false },
          { xFrac: 0.24, yFrac: 0.14, speed: 28, flapHz: 4.6, phase: 1.7, scale: 0.85, light: true },
          { xFrac: 0.38, yFrac: 0.28, speed: 38, flapHz: 5.6, phase: 3.1, scale: 0.96, light: false },
          { xFrac: 0.56, yFrac: 0.12, speed: 26, flapHz: 4.4, phase: 4.4, scale: 0.8, light: true },
          { xFrac: 0.72, yFrac: 0.22, speed: 32, flapHz: 5.0, phase: 2.3, scale: 0.92, light: false },
        ]);
    let pointer: { x: number; y: number } | null = null;
    let lensR = 0;
    let targetR = 0;
    let lastT = 0;
    let phase = 0.85;
    let runDist = 0;
    let inView = false;
    let rafId = 0;
    const startT = performance.now();
    const wrapSpan = m + box.w + 48;
    const startPos = box.x + box.w + 24;
    const gallopSpeed = Math.max(28, m * 0.065);

    const drawFrame = (ts: number) => {
      const boxH = box.w * (21 / 25);
      const scale = box.w / 25;
      const curX = ((((startPos - runDist) % wrapSpan) + wrapSpan) % wrapSpan) - (box.w + 24);
      const pad = 0.2;
      const u = {
        x: curX - box.w * pad,
        y: box.y - boxH * pad,
        w: box.w * (1 + 2 * pad),
        h: boxH * (1 + 2 * pad),
      };

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.rect(u.x, u.y, u.w, u.h);
      ctx.clip();

      ctx.strokeStyle = blue;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      for (let gx = u.x - u.h; gx < u.x + u.w; gx += spacing) {
        ctx.moveTo(gx, u.y + u.h);
        ctx.lineTo(gx + u.h, u.y);
      }
      ctx.stroke();

      if (pointer && lensR > 1) {
        const shift = ((ts - startT) / 1000) * (box.w / 24);

        for (let py = box.y; py < box.y + boxH; py += cell) {
          for (let px = curX; px < curX + box.w; px += cell) {
            if (Math.hypot(px + cell * 0.5 - pointer.x, py + cell * 0.5 - pointer.y) > lensR) {
              continue;
            }
            const val = fbm(((px - curX + shift) / box.w) * 2.4, ((py - box.y) / boxH) * 5.0, 12);
            const tone =
              (val >= 0.42 ? 1 : 0) +
              (val >= 0.49 ? 1 : 0) +
              (val >= 0.55 ? 1 : 0) +
              (val >= 0.61 ? 1 : 0) +
              (hash2D(Math.round(px - curX), Math.round(py), 3) > 0.96 ? 1 : 0);
            ctx.fillStyle = pal[Math.min(4, tone)];
            ctx.fillRect(px, py, cell + 0.5, cell + 0.5);
          }
        }
      }
      ctx.restore();

      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
      offCtx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * curX, dpr * box.y);
      offCtx.fillStyle = '#000';
      drawArticulatedHorse(offCtx, gallopPose(phase, 1), HORSE_PATH_D);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(offscreen, 0, 0);
      ctx.restore();

      // Moving pixel birds matching the sky-blue striped horse gliding across the upper sky
      const tSec = prefersReduced ? 0 : (ts - startT) / 1000;
      const skyMinY = x + (isMobile ? 16 : 24);
      const skyMaxY = Math.max(skyMinY + 48, box.y + boxH * 0.25);
      const birdWrapW = m + 120;
      const baseBirdPx = isMobile ? 2.4 : 3.2;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-over';

      for (const b of birdFlock) {
        const bx = (((b.xFrac * birdWrapW - tSec * b.speed) % birdWrapW) + birdWrapW) % birdWrapW - 60;
        const by =
          skyMinY +
          b.yFrac * (skyMaxY - skyMinY) +
          (prefersReduced ? 0 : Math.sin(tSec * 2.1 + b.phase) * 4);
        const flap = prefersReduced ? 0.5 : Math.sin(tSec * b.flapHz + b.phase);
        const offsets =
          flap > 0.3
            ? [
                [-3, -2],
                [-2, -1],
                [-1, 0],
                [0, 1],
                [1, 0],
                [2, -1],
                [3, -2],
              ]
            : flap < -0.3
            ? [
                [-3, 1],
                [-2, 0],
                [-1, -1],
                [0, -1],
                [1, -1],
                [2, 0],
                [3, 1],
              ]
            : [
                [-3, 0],
                [-2, -1],
                [-1, -1],
                [0, 0],
                [1, -1],
                [2, -1],
                [3, 0],
              ];
        const bp = baseBirdPx * b.scale;
        ctx.fillStyle = b.light ? blueLight : blue;
        for (const [ox, oy] of offsets) {
          ctx.fillRect(
            Math.round(bx + ox * bp),
            Math.round(by + oy * bp),
            Math.ceil(bp),
            Math.ceil(bp)
          );
        }
      }
      ctx.restore();
    };

    const tick = (ts: number) => {
      const dt = Math.min(50, lastT ? ts - lastT : 16);
      lastT = ts;
      const rate = targetR > lensR ? lensMax / 120 : lensMax / 90;
      lensR = prefersReduced
        ? targetR
        : targetR > lensR
        ? Math.min(targetR, lensR + rate * dt)
        : Math.max(targetR, lensR - rate * dt);
      if (lensR === 0 && targetR === 0) pointer = null;

      if (inView) {
        phase = (phase + dt / 760) % 1;
        runDist = (runDist + (dt / 1000) * gallopSpeed) % wrapSpan;
      }

      drawFrame(ts);
      if (inView || lensR !== targetR || lensR > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastT = 0;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) wake();
    });
    io.observe(footer);

    const toLocal = (e: PointerEvent) => {
      const r = footer.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer = toLocal(e);
      targetR = pointer.y > box.y - lensMax ? lensMax : 0;
      wake();
    };

    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetR = 0;
      wake();
    };

    const onTap = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || (e.target as HTMLElement)?.closest('a')) return;
      if (targetR > 0) {
        targetR = 0;
      } else {
        pointer = toLocal(e);
        targetR = pointer.y > box.y - lensMax ? lensMax : 0;
      }
      wake();
    };

    drawFrame(performance.now());
    footer.addEventListener('pointermove', onMove);
    footer.addEventListener('pointerleave', onLeave);
    footer.addEventListener('pointerup', onTap);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      footer.removeEventListener('pointermove', onMove);
      footer.removeEventListener('pointerleave', onLeave);
      footer.removeEventListener('pointerup', onTap);
    };
  }, [size]);

  return (
    <footer ref={footerRef} className="site-footer-andreas">
      <div ref={wordsRef} className="site-footer-words">
        <div className="site-footer-left">
          <h2 className="site-footer-signature editorial-italic">{SITE_INFO.name}</h2>
          <ul className="site-footer-socials">
            <li className="site-footer-item">
              <a
                className="site-footer-link"
                href={SITE_INFO.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Portfolio
              </a>
            </li>
            <li className="site-footer-item">
              <a
                className="site-footer-link"
                href={SITE_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </li>
            <li className="site-footer-item">
              <a
                className="site-footer-link"
                href={SITE_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </li>
            <li className="site-footer-item site-footer-email">
              <a className="site-footer-link" href={`mailto:${SITE_INFO.email}`}>
                {SITE_INFO.email}
              </a>
            </li>
          </ul>
        </div>

        <nav className="site-footer-site" aria-label="Footer navigation">
          <ul className="site-footer-list">
            <li>
              <a className="site-footer-link" href="#work">
                Work
              </a>
            </li>
            <li>
              <a className="site-footer-link" href="#approach">
                Approach
              </a>
            </li>
            <li>
              <a className="site-footer-link" href="#services">
                Services
              </a>
            </li>
            <li>
              <a className="site-footer-link" href="#faq">
                Small talk
              </a>
            </li>
          </ul>
        </nav>

        <ul className="site-footer-clocks" aria-label="Local studio times">
          {FOOTER_ZONES.map((z) => {
            const { time, offset, day } = getZoneClock(z.tz, now);
            return (
              <li
                key={z.city}
                className={z.here ? 'site-footer-zone site-footer-here' : 'site-footer-zone'}
              >
                <DayNightIcon day={day} />
                <span className="site-footer-city">
                  {z.country ? `${z.city}, ${z.country}` : z.city}
                </span>
                <time className="site-footer-time">{time}</time>
                <span className="site-footer-time site-footer-offset">{offset}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <BackToTopKeycap />

      <canvas ref={canvasRef} className="site-footer-horse" aria-hidden="true" />
    </footer>
  );
}
