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
 * Plays sky-pixel bloom notes strictly on initial Hero open when autoplay is already permitted
 * and the user has not begun scrolling.
 */
function schedulePixelSequence(ctx: AudioContext): void {
  if (introPlayed || !sharedNoise) return;
  introPlayed = true;

  try {
    const base = ctx.currentTime + 0.015;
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

  let didScroll = false;
  const markScrolled = () => {
    didScroll = true;
  };
  window.addEventListener('scroll', markScrolled, { passive: true, once: true });

  if (ctx.state === 'running' && window.scrollY < 40) {
    schedulePixelSequence(ctx);
    window.removeEventListener('scroll', markScrolled);
    return () => {};
  }

  try {
    ctx
      .resume()
      .then(() => {
        if (!introPlayed && !didScroll && ctx.state === 'running' && window.scrollY < 40) {
          schedulePixelSequence(ctx);
        }
      })
      .catch(() => {});
  } catch {
    // Autoplay blocked cleanly until user clicks a button
  }

  return () => {
    window.removeEventListener('scroll', markScrolled);
  };
}

// Strictly action buttons only — excludes project cards, project videos, service stamp cards, FAQ cards, and nav/footer links
const CLICK_SELECTOR =
  '.pills-cta, .pill-main, .andreas-horse-btn, .andreas-mobile-dots, .ask-cloud-submit, .ask-cloud-brief-link, button:not(.faq-card-btn):not(.stamp-card)';

/**
 * Attaches mechanical keyboard click sounds strictly on completed clicks/taps of actual UI buttons
 * so scrolling, dragging, cards, videos, services, and FAQ items remain completely silent.
 */
export function installGlobalButtonSounds(): () => void {
  const onClick = (e: MouseEvent) => {
    if (!(e.target instanceof Element)) return;
    const match = e.target.closest(CLICK_SELECTOR);
    if (!match || match.hasAttribute('data-sound')) return;
    if ((match as HTMLButtonElement).disabled) return;

    playKeyClick('down', 0.72);
    window.setTimeout(() => playKeyClick('up', 0.68), 55);
  };

  document.addEventListener('click', onClick, { passive: true });
  return () => {
    document.removeEventListener('click', onClick);
  };
}
