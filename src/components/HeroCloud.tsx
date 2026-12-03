import { useEffect, useRef, useState } from 'react';
import { PixelSkyCanvas, PixelSlotCube, type BoxRect } from './PixelSkyCanvas';
import { WordReveal, type WordSegment } from './WordReveal';
import { SITE_INFO } from '../data/studioData';

const BEFORE_SEGMENTS: WordSegment[] = [
  { text: 'Designer who ', highlight: true },
  { text: 'ships with vision', highlight: true },
];

const AFTER_LEAD: WordSegment[] = [{ text: 'Websites', highlight: true }];

const AFTER_REST: WordSegment[] = [
  { text: 'and products built to convert', highlight: true },
];

export function HeroCloud() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const bioRef = useRef<HTMLParagraphElement | null>(null);
  const slotRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef(0);
  const swappedRef = useRef(false);

  const [swapped, setSwapped] = useState(false);
  const [clearBoxes, setClearBoxes] = useState<BoxRect[]>([]);
  const [slotRect, setSlotRect] = useState<{ x: number; y: number; size: number } | null>(null);

  useEffect(() => {
    const measure = () => {
      const sticky = stickyRef.current;
      const title = titleRef.current;
      const bio = bioRef.current;
      const slot = slotRef.current;
      if (!sticky || !title) return;

      const sRect = sticky.getBoundingClientRect();
      const toLocal = (r: DOMRect): BoxRect => ({
        x: r.left - sRect.left,
        y: r.top - sRect.top,
        w: r.width,
        h: r.height,
      });

      const n = toLocal(title.getBoundingClientRect());
      const boxes: BoxRect[] = [n];
      if (bio) {
        const u = toLocal(bio.getBoundingClientRect());
        boxes.push(u, { x: u.x, y: n.y, w: u.w, h: u.y + u.h - n.y });
      }
      setClearBoxes(boxes);

      if (slot) {
        const sl = toLocal(slot.getBoundingClientRect());
        const size = Math.max(sl.w, sl.h, 24);
        setSlotRect({
          x: sl.x + (sl.w - size) * 0.5,
          y: sl.y + (sl.h - size) * 0.5,
          size,
        });
      }
    };

    const handleScroll = () => {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const stickyHeight = sticky?.offsetHeight || window.innerHeight;
      const scrollable = Math.max(1, rect.height - stickyHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      progressRef.current = p;

      if (sticky) {
        sticky.style.setProperty('--out', Math.min(1, p / 0.3).toFixed(4));
      }

      const nextSwapped = p >= 0.62;
      if (nextSwapped !== swappedRef.current) {
        swappedRef.current = nextSwapped;
        setSwapped(nextSwapped);
      }
    };

    measure();
    handleScroll();

    const ro = new ResizeObserver(measure);
    if (stickyRef.current) ro.observe(stickyRef.current);
    if (titleRef.current) ro.observe(titleRef.current);
    document.fonts.ready.then(measure);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const bioOpacity = 1;

  return (
    <section id="top" ref={trackRef} className="andreas-hero-track" aria-label="Hero">
      <div
        ref={stickyRef}
        className={`andreas-hero-sticky ${swapped ? 'swapped' : ''}`}
        style={
          {
            '--bio': String(bioOpacity),
          } as React.CSSProperties
        }
      >
        <PixelSkyCanvas
          clearBoxes={clearBoxes}
          slotRect={slotRect}
          scrollProgressRef={progressRef}
          peek={0}
          seed={12}
        />

        <div className="andreas-hero-copy">
          <h1
            ref={titleRef}
            className="andreas-hero-title"
            aria-label="Designer who ships with vision — Websites and products built to convert"
          >
            <span className="hero-before" aria-hidden="true">
              <WordReveal segments={BEFORE_SEGMENTS} baseDelayMs={120} staggerMs={70} wordMs={500} />
            </span>
            <span className="hero-after" aria-hidden="true">
              <WordReveal segments={AFTER_LEAD} baseDelayMs={0} staggerMs={65} wordMs={460} />
              <span ref={slotRef} className="hero-slot">
                <PixelSlotCube active={swapped} />
              </span>{' '}
              <WordReveal segments={AFTER_REST} baseDelayMs={80} staggerMs={65} wordMs={460} />
            </span>
          </h1>

          {/* Strictly about-me bio matching andreas.vision hero without project titles */}
          <p ref={bioRef} className="andreas-hero-bio">
            I&rsquo;m <strong className="hero-name-highlight">{SITE_INFO.name}</strong>, a web
            designer and product engineer making precise, joyful interfaces and the systems
            underneath—from first sketch to production so your team ships and your business grows.
          </p>
        </div>
      </div>
    </section>
  );
}
