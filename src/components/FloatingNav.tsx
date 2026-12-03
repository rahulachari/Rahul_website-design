import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MoreVertical, X } from 'lucide-react';
import { PROJECTS, SITE_INFO } from '../data/studioData';
import { drawArticulatedHorse, gallopPose, HORSE_PATH_D } from './HorseFooter';

function NavGallopHorse({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 28;
    const h = 24;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let rafId = 0;
    let prevNow = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;
      phaseRef.current = (phaseRef.current + (dt * 1000) / 600) % 1;

      const color = getComputedStyle(canvas).color || '#000000';
      const scale = Math.min(w / 29, h / 24);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2 + 0.5);
      ctx.scale(scale, scale);
      ctx.translate(-12.5, -10.2);
      ctx.fillStyle = color;
      drawArticulatedHorse(ctx, gallopPose(phaseRef.current, 0.85), HORSE_PATH_D);
      ctx.restore();
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!pausedRef.current) {
        drawFrame(now);
      } else {
        prevNow = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    drawFrame(performance.now());
    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: 28, height: 24, display: 'block' }}
    />
  );
}

interface FloatingNavProps {
  onOpenAsk: () => void;
}

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Approach', href: '#approach' },
  { label: 'Services', href: '#services' },
  { label: 'Small talk', href: '#faq' },
];

export function FloatingNav({ onOpenAsk }: FloatingNavProps) {
  const [away, setAway] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const footerEl = document.querySelector('footer');
      const nearFooter = footerEl ? footerEl.getBoundingClientRect().top < 96 : false;

      if (Math.abs(y - lastY) >= 6) {
        const down = y > lastY && y > 48;
        lastY = y;
        setAway(down || nearFooter);
      } else if (nearFooter) {
        setAway(true);
      } else if (y <= 48) {
        setAway(false);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setPanelOpen(false);
    if (!href.startsWith('#')) return;
    const target = document.getElementById(href.slice(1));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', href);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div className={`andreas-nav-wrap ${away && !panelOpen ? 'away' : ''}`}>
        <header className="andreas-header">
          <div className="andreas-nav-left">
            <div className="andreas-pill-bar">
              <button
                type="button"
                className="andreas-horse-btn"
                aria-expanded={panelOpen}
                aria-label="Rahul Achari — Open menu"
                onClick={() => setPanelOpen((v) => !v)}
              >
                <NavGallopHorse paused={away && !panelOpen} />
              </button>

              <nav className="andreas-links" aria-label="Primary navigation">
                <ul>
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} onClick={(e) => handleAnchorClick(e, item.href)}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <button
                type="button"
                className="andreas-mobile-dots"
                aria-expanded={panelOpen}
                aria-label={panelOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setPanelOpen((v) => !v)}
              >
                {panelOpen ? <X size={15} /> : <MoreVertical size={15} />}
              </button>
            </div>

            {panelOpen && (
              <div className="andreas-dropdown" role="dialog" aria-label="Quick navigation and work">
                <div className="andreas-dropdown-rows">
                  {PROJECTS.filter((p) => Boolean(p.liveUrl)).map((project) => (
                    <a
                      key={project.id}
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="andreas-dropdown-row"
                      onClick={() => setPanelOpen(false)}
                    >
                      <span className="andreas-dropdown-thumb">
                        <img src={project.image} alt={`${project.name} — ${project.category}`} />
                      </span>
                      <span style={{ textAlign: 'left' }}>
                        <strong style={{ display: 'block', fontSize: 14, fontWeight: 500 }}>
                          {project.name}
                        </strong>
                        <span style={{ fontSize: 12, color: 'var(--palette-b60)' }}>
                          {project.category}
                        </span>
                      </span>
                      <span className="andreas-dropdown-note">Live ↗</span>
                    </a>
                  ))}
                </div>

                <hr className="andreas-dropdown-hr" />

                <div className="andreas-dropdown-links">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleAnchorClick(e, link.href)}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href={SITE_INFO.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPanelOpen(false)}
                  >
                    Full Portfolio (rahulachari-portfolio) ↗
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="andreas-nav-right">
            <button
              type="button"
              className="pills-cta"
              onClick={onOpenAsk}
              aria-label="Book a call or start a project"
            >
              <span className="pill-main">Book a call</span>
              <span className="pill-round" aria-hidden="true">
                <ArrowUpRight size={17} className="pill-arrow" />
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Right-Edge White Tab */}
      <a
        href={SITE_INFO.portfolioUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="edge-ribbon-white"
        aria-label="Open Rahul Achari full engineering portfolio in a new tab"
      >
        <span className="edge-ribbon-w">R.</span>
        <span className="edge-ribbon-label">Portfolio</span>
      </a>

      <div
        className={`nav-scrim ${panelOpen ? 'open' : ''}`}
        onClick={() => setPanelOpen(false)}
        aria-hidden="true"
      />
    </>
  );
}
