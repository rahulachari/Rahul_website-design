import { ArrowUpRight } from 'lucide-react';
import {
  CASE_STUDIES,
  SITE_INFO,
  type CaseStudy,
} from '../data/studioData';

interface CaseStudiesSectionProps {
  onSelectStudy: (study: CaseStudy) => void;
}

export function RoveraPreview() {
  return (
    <div className="rovera-stage" aria-label="ROVERA Fleet Telemetry Interface Preview">
      <div className="rovera-topbar">
        <span>ROVERA · FLEET COMMAND</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="rovera-dot" aria-hidden="true" />
          99.94% UPTIME
        </span>
      </div>

      <div className="rovera-grid">
        <div className="rovera-map">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
            <span style={{ color: 'rgba(255,255,255,0.75)' }}>CORRIDOR B-14</span>
            <span className="mono-label" style={{ color: 'var(--palette-accent)' }}>
              LIVE ROUTE
            </span>
          </div>

          <svg viewBox="0 0 280 96" className="rovera-svg" aria-hidden="true">
            <path
              d="M12 72 C 58 72, 68 24, 124 30 C 174 35, 188 68, 266 20"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <path
              d="M12 72 C 58 72, 68 24, 124 30 C 174 35, 188 68, 266 20"
              fill="none"
              stroke="#44CC88"
              strokeWidth="2.5"
            />
            <circle cx="12" cy="72" r="4.5" fill="#FFFFFF" />
            <circle cx="124" cy="30" r="5" fill="#44CC88" />
            <circle cx="266" cy="20" r="4.5" fill="#FFFFFF" />
          </svg>

          <div
            className="mono-label"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10,
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            <span>HUB-01</span>
            <span>14ms LATENCY</span>
            <span>ETA 11m</span>
          </div>
        </div>

        <div className="rovera-stats">
          <div className="rovera-stat">
            <span>ACTIVE FLEET</span>
            <strong>148 Units</strong>
          </div>
          <div className="rovera-stat">
            <span>ROUTE GAIN</span>
            <strong style={{ color: 'var(--palette-accent)' }}>+31.4%</strong>
          </div>
          <div className="rovera-stat">
            <span>DISPATCH SLA</span>
            <strong>Zero Missed</strong>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 11,
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        <span>Autonomous Mobility &amp; Operations Web System</span>
        <span className="mono-label">2026</span>
      </div>
    </div>
  );
}

export function CaseStudiesSection({ onSelectStudy }: CaseStudiesSectionProps) {
  return (
    <section id="work" className="andreas-work-section" aria-labelledby="work-heading">
      <h2 id="work-heading" className="visually-hidden">
        Selected Work
      </h2>

      <div className="andreas-work-grid">
        {/* Left 14fr column: 4 Flagship Case Studies */}
        <div className="work-studies-col">
          {CASE_STUDIES.map((study, idx) => (
            <div
              key={study.id}
              className="study-block"
              data-flow=""
              data-flow-delay={idx % 2 === 1 ? '1' : undefined}
            >
              <button
                type="button"
                className="lift-link"
                style={{ width: '100%', textAlign: 'left' }}
                onClick={() => onSelectStudy(study)}
                aria-label={`View ${study.name} case study`}
              >
                <div className="lift-card study-media-card">
                  <div className="lift-media-clip">
                    {study.previewMode === 'rovera-ui' ? (
                      <div className="lift-media" style={{ width: '100%', height: '100%' }}>
                        <RoveraPreview />
                      </div>
                    ) : (
                      <img
                        src={study.image}
                        alt={`${study.name} preview`}
                        className="lift-media"
                        loading="lazy"
                      />
                    )}
                  </div>

                  <span className="view-badge-black" aria-hidden="true">
                    <span>View</span>
                    <ArrowUpRight size={14} />
                  </span>
                </div>

                <div className="study-caption">
                  <div className="study-tags">
                    {study.tags.map((tag) => (
                      <span key={tag} className="study-tag-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="study-title">{study.headline}</span>
                  <span className="study-people">
                    {study.name} · {study.category} ({study.year})
                  </span>
                  <div className="study-results">
                    {study.metrics.map((m) => (
                      <span key={m.label}>
                        <b>{m.value}</b> {m.label}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* Right 5fr + 5fr Visual Wall (matching Screenshot 4 right grid) */}
        <aside className="work-wall-col" aria-label="Interactive experiments and studio capabilities">
          <div className="work-wall-grid">
            {/* Tile 1: Sky Flowchart / System Architecture */}
            <a href="#services" className="lift-link wall-tile-link" data-flow="">
              <div className="lift-card wall-tile-card wall-tile-sky-flow">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-sky">
                    <div className="wall-mini-window">
                      <span className="wall-node-ring" />
                      <span className="wall-node-label">Design System</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 2: Monochrome Pixel Mosaic Sphere */}
            <a href="#approach" className="lift-link wall-tile-link" data-flow="" data-flow-delay="1">
              <div className="lift-card wall-tile-card wall-tile-dark">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-mosaic">
                    <div className="mosaic-orb">
                      <span>WEB</span>
                      <span>SYSTEMS</span>
                      <span>DESIGN</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Tile 3: VoiceOS / Audio Pill Interactive Tile */}
            <button
              type="button"
              className="lift-link wall-tile-link"
              onClick={() => onSelectStudy(CASE_STUDIES[3])}
              data-flow=""
            >
              <div className="lift-card wall-tile-card wall-tile-slate">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-center">
                    <div className="voice-pill-mock">
                      <span className="voice-orb" />
                      <span style={{ fontSize: 11 }}>VOICEOS · Live</span>
                      <span className="voice-btn-chip">Run</span>
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {/* Tile 4: Warm Ambient Focus Tile */}
            <button
              type="button"
              className="lift-link wall-tile-link"
              onClick={() => onSelectStudy(CASE_STUDIES[1])}
              data-flow=""
              data-flow-delay="1"
            >
              <div className="lift-card wall-tile-card wall-tile-amber">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-center">
                    <div className="amber-card-mock">
                      <span>ROVERA · 99.9%</span>
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {/* Tile 5: Olive Bento Grid (GSCMS ERP) */}
            <button
              type="button"
              className="lift-link wall-tile-link"
              onClick={() => onSelectStudy(CASE_STUDIES[2])}
              data-flow=""
            >
              <div className="lift-card wall-tile-card wall-tile-olive">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-bento">
                    <div className="bento-mini-grid">
                      <span className="b1" />
                      <span className="b2" />
                      <span className="b3" />
                      <span className="b4" />
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {/* Tile 6: GIS Map Pin (Akshara) */}
            <button
              type="button"
              className="lift-link wall-tile-link"
              onClick={() => onSelectStudy(CASE_STUDIES[0])}
              data-flow=""
              data-flow-delay="1"
            >
              <div className="lift-card wall-tile-card wall-tile-paper">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-map">
                    <span className="map-pin-box">Akshara GIS</span>
                  </div>
                </div>
              </div>
            </button>

            {/* Tile 7: Portfolio Archive Bridge */}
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
