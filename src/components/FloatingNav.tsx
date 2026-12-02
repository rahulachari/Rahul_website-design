import { useEffect, useState } from 'react';
import { ArrowUpRight, MoreVertical, X } from 'lucide-react';
import { CASE_STUDIES, SITE_INFO, type CaseStudy } from '../data/studioData';
import { HORSE_PATH_D } from './HorseFooter';

interface FloatingNavProps {
  onOpenAsk: () => void;
  onSelectStudy: (study: CaseStudy) => void;
}

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Approach', href: '#approach' },
  { label: 'Services', href: '#services' },
  { label: 'Small talk', href: '#faq' },
];

export function FloatingNav({ onOpenAsk, onSelectStudy }: FloatingNavProps) {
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
                <svg viewBox="0 0 25 21" width="22" height="19" aria-hidden="true">
                  <path d={HORSE_PATH_D} fill="currentColor" />
                </svg>
              </button>

              <nav className="andreas-links" aria-label="Primary navigation">
                <ul>
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <a href={item.href}>{item.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Mobile-only compact 3-dot toggle inside left pill (matching Image 1) */}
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
                  {CASE_STUDIES.map((study) => (
                    <button
                      key={study.id}
                      type="button"
                      className="andreas-dropdown-row"
                      onClick={() => {
                        setPanelOpen(false);
                        onSelectStudy(study);
                      }}
                    >
                      <span className="andreas-dropdown-thumb">
                        {study.image ? (
                          <img src={study.image} alt="" />
                        ) : (
                          <span className="andreas-dropdown-badge">RV</span>
                        )}
                      </span>
                      <span style={{ textAlign: 'left' }}>
                        <strong style={{ display: 'block', fontSize: 14, fontWeight: 500 }}>
                          {study.name}
                        </strong>
                        <span style={{ fontSize: 12, color: 'var(--palette-b60)' }}>
                          {study.category}
                        </span>
                      </span>
                      <span className="andreas-dropdown-note">{study.year}</span>
                    </button>
                  ))}
                </div>

                <hr className="andreas-dropdown-hr" />

                <div className="andreas-dropdown-links">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setPanelOpen(false)}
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
