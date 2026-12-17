import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, SITE_INFO, type ProjectItem } from '../data/studioData';

function ProjectVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.pause();
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      aria-label={label}
      className="lift-media lift-video"
      loop
      muted
      playsInline
      preload="none"
    />
  );
}

function ProjectVisualCard({ project }: { project: ProjectItem }) {
  const hasLiveLink = Boolean(project.liveUrl);

  const cardInner = (
    <>
      <div className="lift-card study-media-card">
        <div className="lift-media-clip">
          {project.video ? (
            <ProjectVideo
              src={project.video}
              poster={project.image}
              label={`${project.name} screen recording preview`}
            />
          ) : (
            <img
              src={project.image}
              alt={`${project.name} preview`}
              className="lift-media"
              loading="lazy"
            />
          )}
        </div>

        {hasLiveLink && (
          <span className="view-badge-black" aria-hidden="true">
            <span>View</span>
            <ArrowUpRight size={14} />
          </span>
        )}
      </div>

      <div className="study-caption">
        <div className="study-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="study-tag-chip">
              {tag}
            </span>
          ))}
        </div>
        <span className="study-title">{project.headline}</span>
        <span className="study-people">
          {project.name} · {project.category} ({project.year})
        </span>
        <div className="study-results">
          {project.metrics.map((m) => (
            <span key={m.label}>
              <b>{m.value}</b> {m.label}
            </span>
          ))}
        </div>
      </div>
    </>
  );

  if (hasLiveLink) {
    return (
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="lift-link"
        style={{ width: '100%', textAlign: 'left' }}
        aria-label={`Open ${project.name} live website`}
      >
        {cardInner}
      </a>
    );
  }

  return (
    <div className="lift-link" style={{ width: '100%', textAlign: 'left' }}>
      {cardInner}
    </div>
  );
}

export function CaseStudiesSection() {
  const [voiceListening, setVoiceListening] = useState(true);

  return (
    <section id="work" className="andreas-work-section" aria-labelledby="work-heading">
      <h2 id="work-heading" className="visually-hidden">
        Selected Work
      </h2>

      <div className="andreas-work-grid">
        {/* Left 14fr column: ROVERA, Akshara, GSCMS (live links only), VOICEOS (static, no links) */}
        <div className="work-studies-col">
          {PROJECTS.map((project, idx) => (
            <div
              key={project.id}
              className="study-block"
              data-flow=""
              data-flow-delay={idx % 2 === 1 ? '1' : undefined}
            >
              <ProjectVisualCard project={project} />
            </div>
          ))}
        </div>

        {/* Right 5fr + 5fr Creative Visual Wall */}
        <aside className="work-wall-col" aria-label="Interactive experiments and studio capabilities">
          <div className="work-wall-grid">
            {/* Tile 01: Interactive Design System Token Sandbox */}
            <a href="#services" className="lift-link wall-tile-link" data-flow="">
              <div className="lift-card wall-tile-card wall-tile-sky-flow">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-sky">
                    <div className="wall-mini-window">
                      <div className="wall-win-bar">
                        <span className="wall-win-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="wall-win-file">tokens.ts</span>
                      </div>
                      <div className="wall-win-body">
                        <span className="wall-specimen-aa" aria-hidden="true">
                          Aa
                        </span>
                        <div className="wall-swatches" aria-hidden="true">
                          <i className="sw-blue" />
                          <i className="sw-ink" />
                          <i className="sw-ice" />
                        </div>
                        <span className="wall-node-ring" aria-hidden="true" />
                      </div>
                      <span className="wall-node-label">Design System</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 02: Kinetic Orbital Blueprint */}
            <a href="#approach" className="lift-link wall-tile-link" data-flow="" data-flow-delay="1">
              <div className="lift-card wall-tile-card wall-tile-dark">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-mosaic">
                    <span className="wall-corner-tag" aria-hidden="true">
                      01 // SYS
                    </span>
                    <div className="mosaic-orbit-ring" aria-hidden="true">
                      <span className="mosaic-orbit-dot" />
                    </div>
                    <div className="mosaic-orb">
                      <span>WEB</span>
                      <span>SYSTEMS</span>
                      <span>DESIGN</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 03: Live Interactive VOICEOS Waveform Stage */}
            <div
              className="lift-link wall-tile-link"
              data-flow=""
              role="button"
              tabIndex={0}
              aria-pressed={voiceListening}
              aria-label="Toggle VOICEOS AI live waveform preview"
              onClick={() => setVoiceListening((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setVoiceListening((prev) => !prev);
                }
              }}
            >
              <div
                className={`lift-card wall-tile-card wall-tile-slate${voiceListening ? ' is-listening' : ''}`}
              >
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-center wall-art-voice">
                    <div className="voice-eq-bars" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="voice-pill-mock">
                      <span className="voice-orb" />
                      <span className="voice-pill-name">VOICEOS</span>
                      <span className="voice-btn-chip">{voiceListening ? 'AI · LIVE' : 'AI · PAUSE'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tile 04: ROVERA Dusk Horizon & Architectural Ridge */}
            <a
              href="https://stthira.vercel.app/developments/rovera"
              target="_blank"
              rel="noopener noreferrer"
              className="lift-link wall-tile-link"
              data-flow=""
              data-flow-delay="1"
            >
              <div className="lift-card wall-tile-card wall-tile-amber">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-center wall-art-amber">
                    <div className="amber-card-mock">
                      <span className="amber-sun-glow" aria-hidden="true" />
                      <svg
                        className="amber-horizon-svg"
                        viewBox="0 0 180 64"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 48 L36 36 L68 42 L108 26 L142 38 L180 30 L180 64 L0 64 Z"
                          fill="rgba(10, 9, 8, 0.72)"
                        />
                        <path
                          d="M0 54 L46 46 L94 50 L138 40 L180 46"
                          stroke="rgba(255, 200, 128, 0.35)"
                          strokeWidth="1"
                        />
                      </svg>
                      <span className="amber-tag-year">EST. 2026</span>
                      <span className="amber-pill-label">ROVERA · Live ↗</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 05: GSCMS Live Multi-Hub ERP Telemetry Bento */}
            <a
              href="https://gscms.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="lift-link wall-tile-link"
              data-flow=""
            >
              <div className="lift-card wall-tile-card wall-tile-olive">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-bento">
                    <div className="bento-mini-grid">
                      <span className="b1 bento-cell">
                        <span className="bento-kicker">GSCMS · SYNC</span>
                        <svg className="bento-spark" viewBox="0 0 84 22" fill="none" aria-hidden="true">
                          <polyline
                            points="2,18 16,13 28,15 44,7 60,10 74,4 82,6"
                            stroke="#7cf0a6"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <circle cx="82" cy="6" r="2.2" fill="#7cf0a6" />
                        </svg>
                      </span>
                      <span className="b2 bento-cell">
                        <span className="bento-kicker">HUBS</span>
                        <b className="bento-stat">04</b>
                      </span>
                      <span className="b3 bento-cell">
                        <div className="bento-bars" aria-hidden="true">
                          <i style={{ height: '58%' }} />
                          <i style={{ height: '92%' }} />
                          <i style={{ height: '74%' }} />
                        </div>
                      </span>
                      <span className="b4 bento-cell bento-cell-live">
                        <i className="bento-live-dot" aria-hidden="true" />
                        <span className="bento-kicker">ERP · Live ↗</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 06: Akshara Topographic Parcel Survey Blueprint */}
            <a
              href="https://akshara-three.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="lift-link wall-tile-link"
              data-flow=""
              data-flow-delay="1"
            >
              <div className="lift-card wall-tile-card wall-tile-paper">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-map">
                    <svg className="map-topo-svg" viewBox="0 0 220 146" fill="none" aria-hidden="true">
                      <path
                        d="M-10 34 Q 48 16 96 42 T 230 28"
                        stroke="rgba(20, 174, 255, 0.25)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M-10 88 Q 64 56 126 94 T 235 84"
                        stroke="rgba(20, 174, 255, 0.22)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M24 128 Q 96 106 168 124 T 226 112"
                        stroke="rgba(17, 17, 17, 0.08)"
                        strokeWidth="1"
                      />
                      <rect
                        x="38"
                        y="32"
                        width="144"
                        height="82"
                        rx="6"
                        stroke="rgba(255, 71, 87, 0.22)"
                        strokeDasharray="3 3"
                      />
                    </svg>
                    <span className="map-coord-tag" aria-hidden="true">
                      GIS · PARCELS
                    </span>
                    <span className="map-pin-box">
                      <i className="map-beacon-dot" aria-hidden="true" />
                      <span>Akshara ↗</span>
                    </span>
                  </div>
                </div>
              </div>
            </a>

            <a
              href={SITE_INFO.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lift-link wall-tile-wide"
              data-flow=""
              data-flow-delay="2"
            >
              <div className="lift-card wall-archive-card">
                <div className="wall-archive-top">
                  <div>
                    <span className="mono-label" style={{ fontSize: 11, color: 'var(--palette-b60)' }}>
                      PERSONAL ENGINEERING ARCHIVE
                    </span>
                    <strong style={{ display: 'block', marginTop: 4, fontSize: 15, fontWeight: 500 }}>
                      All 10+ shipped projects — rahulachari-portfolio.vercel.app
                    </strong>
                  </div>
                  <ArrowUpRight size={17} />
                </div>
              </div>
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
