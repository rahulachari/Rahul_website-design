import { useEffect, useRef } from 'react';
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
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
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

        {/* Right 5fr + 5fr Visual Wall */}
        <aside className="work-wall-col" aria-label="Interactive experiments and studio capabilities">
          <div className="work-wall-grid">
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

            <div className="lift-link wall-tile-link" data-flow="">
              <div className="lift-card wall-tile-card wall-tile-slate">
                <div className="lift-media-clip">
                  <div className="lift-media wall-art-center">
                    <div className="voice-pill-mock">
                      <span className="voice-orb" />
                      <span style={{ fontSize: 11 }}>VOICEOS</span>
                      <span className="voice-btn-chip">AI</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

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
                  <div className="lift-media wall-art-center">
                    <div className="amber-card-mock">
                      <span>ROVERA · Live ↗</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>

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
                      <span className="b1" />
                      <span className="b2" />
                      <span className="b3" />
                      <span className="b4" />
                    </div>
                  </div>
                </div>
              </div>
            </a>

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
                    <span className="map-pin-box">Akshara ↗</span>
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
