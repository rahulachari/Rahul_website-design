let sharedCtx: AudioContext | null = null;
let sharedNoise: AudioBuffer | null = null;
let introPlayed = false;

type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as AudioWindow).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (!sharedNoise) {
      const len = Math.floor(sharedCtx.sampleRate * 0.032);
      const buf = sharedCtx.createBuffer(1, len, sharedCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }
      sharedNoise = buf;
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function resumeContext(ctx: AudioContext): void {
  if (ctx.state === 'running') return;
  try {
    ctx.resume().catch(() => {});
  } catch {
    // Ignore resume failure
  }
}

/**
 * Tactile mechanical keyboard switch sound (bandpass leaf snap + keycap housing thock).
 */
export function playKeyClick(stage: 'down' | 'up', volumeScale = 1): void {
  const ctx = getAudioContext();
  if (!ctx || !sharedNoise) return;
  resumeContext(ctx);

  try {
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = sharedNoise;

    const filter = ctx.createBiquadFilter();
    filter.type = stage === 'down' ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(stage === 'down' ? 2800 : 3600, now);
    filter.Q.setValueAtTime(1.5, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime((stage === 'down' ? 0.5 : 0.26) * volumeScale, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + (stage === 'down' ? 0.018 : 0.013));

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = stage === 'down' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(stage === 'down' ? 215 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(
      stage === 'down' ? 74 : 135,
      now + (stage === 'down' ? 0.038 : 0.022)
    );

    oGain.gain.setValueAtTime((stage === 'down' ? 0.4 : 0.15) * volumeScale, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + (stage === 'down' ? 0.042 : 0.024));

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.048);
  } catch {
    // Ignore audio errors on locked contexts
  }
}

/**
 * Plays crisp sky-pixel bloom & word-reveal notes synced with the Hero intro animation
 * (0ms cloud bloom + 120ms/190ms/260ms/330ms/400ms word-chip cadence).
 */
function schedulePixelSequence(ctx: AudioContext): void {
  if (introPlayed || !sharedNoise) return;
  introPlayed = true;

  try {
    const base = ctx.currentTime + 0.015;
    // Matched to Hero PixelSkyCanvas bloom + 5 WordReveal steps ("Designer who ships with vision")
    const notes: Array<{ atSec: number; freq: number; gain: number; dur: number }> = [
      { atSec: 0.0, freq: 523.25, gain: 0.055, dur: 0.14 },
      { atSec: 0.12, freq: 659.25, gain: 0.065, dur: 0.15 },
      { atSec: 0.19, freq: 783.99, gain: 0.068, dur: 0.16 },
      { atSec: 0.26, freq: 987.77, gain: 0.07, dur: 0.17 },
      { atSec: 0.33, freq: 1174.66, gain: 0.068, dur: 0.18 },
      { atSec: 0.40, freq: 1318.51, gain: 0.075, dur: 0.28 },
    ];

    for (const n of notes) {
      const t = base + n.atSec;

      // Soft airy pixel step tone
      const osc = ctx.createOscillator();
      const toneGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, t);
      osc.frequency.exponentialRampToValueAtTime(n.freq * 1.015, t + n.dur);

      toneGain.gain.setValueAtTime(0.0001, t);
      toneGain.gain.linearRampToValueAtTime(n.gain, t + 0.012);
      toneGain.gain.exponentialRampToValueAtTime(0.0008, t + n.dur);

      osc.connect(toneGain);
      toneGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + n.dur + 0.01);

      // Crisp micro-pixel shimmer tick synced with each step
      const blip = ctx.createBufferSource();
      blip.buffer = sharedNoise;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200 + n.freq * 0.8, t);
      bp.Q.setValueAtTime(3.0, t);

      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.045, t);
      bGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.016);

      blip.connect(bp);
      bp.connect(bGain);
      bGain.connect(ctx.destination);
      blip.start(t);
    }
  } catch {
    // Ignore audio errors cleanly
  }
}

export function initOpeningPixelSound(): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return () => {};

  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'running' && window.scrollY < 160) {
    schedulePixelSequence(ctx);
    return () => {};
  }

  // Fallback for browsers blocking autoplay until first interaction:
  // unlock synchronously and play the hero pixel bloom chime once if still near top
  try {
    ctx
      .resume()
      .then(() => {
        if (!introPlayed && ctx.state === 'running' && window.scrollY < 160) {
          schedulePixelSequence(ctx);
        }
      })
      .catch(() => {});
  } catch {
    // Wait for gesture unlock
  }

  const unlockAndPlay = (e: Event) => {
    cleanup();
    // If the user's first tap was directly on a button/link, don't clash with its key click
    if (e.target instanceof Element && e.target.closest(CLICK_SELECTOR)) {
      introPlayed = true;
      resumeContext(ctx);
      return;
    }
    try {
      ctx
        .resume()
        .then(() => {
          if (!introPlayed && window.scrollY < 160) {
            schedulePixelSequence(ctx);
          }
        })
        .catch(() => {});
    } catch {
      // Ignore gesture unlock error
    }
  };

  const cleanup = () => {
    window.removeEventListener('pointerdown', unlockAndPlay, true);
    window.removeEventListener('keydown', unlockAndPlay, true);
    window.removeEventListener('touchstart', unlockAndPlay, true);
  };

  window.addEventListener('pointerdown', unlockAndPlay, { capture: true, passive: true });
  window.addEventListener('keydown', unlockAndPlay, { capture: true, passive: true });
  window.addEventListener('touchstart', unlockAndPlay, { capture: true, passive: true });

  return cleanup;
}

const CLICK_SELECTOR =
  'button, a.pills-cta, a.pill-main, a.lift-link, a.andreas-dropdown-row, a.edge-ribbon-white, a.site-footer-link, .andreas-links a, .andreas-dropdown-links a, select';

/**
 * Attaches global delegated mechanical keyboard click sounds to all site buttons,
 * interactive links, selects, and cards (except controls marked data-sound="custom").
 */
export function installGlobalButtonSounds(): () => void {
  let activeEl: Element | null = null;

  const resolveTarget = (target: EventTarget | null): Element | null => {
    if (!(target instanceof Element)) return null;
    const match = target.closest(CLICK_SELECTOR);
    if (!match || match.hasAttribute('data-sound')) return null;
    if ((match as HTMLButtonElement).disabled) return null;
    return match;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const match = resolveTarget(e.target);
    if (!match) return;
    activeEl = match;
    playKeyClick('down', 0.72);
  };

  const onPointerUp = () => {
    if (!activeEl) return;
    activeEl = null;
    playKeyClick('up', 0.68);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    const match = resolveTarget(e.target);
    if (!match) return;
    playKeyClick('down', 0.72);
  };

  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerUp, { passive: true });
  document.addEventListener('keydown', onKeyDown, { passive: true });

  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    document.removeEventListener('keydown', onKeyDown);
  };
}
