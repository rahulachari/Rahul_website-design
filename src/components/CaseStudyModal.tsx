import { useEffect } from 'react';
import { ArrowUpRight, CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import { type CaseStudy } from '../data/studioData';
import { RoveraPreview } from './CaseStudiesSection';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onBookSimilar: (studyName: string) => void;
}

export function CaseStudyModal({ study, onClose, onBookSimilar }: CaseStudyModalProps) {
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      className="case-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${study.name} Case Study`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="case-modal-dialog">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '16px 24px',
            borderBottom: '1px solid var(--color-line)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mono-label" style={{ fontSize: 12, color: 'var(--color-ink-secondary)' }}>
              {study.index} / {study.year}
            </span>
            <strong style={{ fontSize: 16 }}>{study.name}</strong>
            <span className="tag-chip">{study.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'var(--color-bg-alt)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="case-modal-body">
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              overflow: 'hidden',
              aspectRatio: '16 / 9',
              background: 'var(--color-bg-alt)',
              boxShadow: 'var(--shadow-line)',
            }}
          >
            {study.previewMode === 'rovera-ui' ? (
              <RoveraPreview />
            ) : (
              <img
                src={study.image}
                alt={`${study.name} full preview`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--color-ink-secondary)' }}>
              FOR {study.clientType.toUpperCase()}
            </div>
            <h3 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.4vw, 2rem)', fontWeight: 500, letterSpacing: '-0.025em' }}>
              {study.headline}
            </h3>
            <p style={{ margin: 0, color: 'var(--color-ink-muted)', lineHeight: 1.65 }}>
              {study.summary}
            </p>
          </div>

          <div className="case-two-col">
            <div
              style={{
                padding: 20,
                borderRadius: 'var(--radius-card)',
                background: 'var(--color-bg-alt)',
                display: 'grid',
                gap: 8,
                alignContent: 'start',
              }}
            >
              <span className="mono-label" style={{ fontSize: 11, color: 'var(--color-ink-secondary)' }}>
                THE BUSINESS CHALLENGE
              </span>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.6 }}>
                {study.challenge}
              </p>
            </div>

            <div
              style={{
                padding: 20,
                borderRadius: 'var(--radius-card)',
                background: 'var(--color-bg-alt)',
                display: 'grid',
                gap: 8,
                alignContent: 'start',
              }}
            >
              <span className="mono-label" style={{ fontSize: 11, color: 'var(--color-ink-secondary)' }}>
                OUR DESIGN &amp; SYSTEM APPROACH
              </span>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.6 }}>
                {study.approach}
              </p>
            </div>
          </div>

          <div className="case-two-col">
            <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
              <span className="mono-label" style={{ fontSize: 11, color: 'var(--color-ink-secondary)' }}>
                DELIVERABLES SHIPPED
              </span>
              <ul className="service-list">
                {study.deliverables.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: 3 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <span className="mono-label" style={{ fontSize: 11, color: 'var(--color-ink-secondary)' }}>
                OUTCOMES &amp; ARCHITECTURE STACK
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {study.metrics.map((m) => (
                  <div
                    key={m.label}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-alt)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{m.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>{m.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {study.stack.map((tech) => (
                  <span key={tech} className="tag-chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingTop: 16,
              borderTop: '1px solid var(--color-line)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {study.liveUrl && (
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn studio-btn-secondary"
                >
                  <ExternalLink size={14} />
                  <span>Open Live Build</span>
                </a>
              )}
              {study.githubUrl && (
                <a
                  href={study.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn studio-btn-secondary"
                >
                  <Github size={14} />
                  <span>Source Repo</span>
                </a>
              )}
            </div>

            <button
              type="button"
              className="studio-btn studio-btn-primary"
              onClick={() => {
                onClose();
                onBookSimilar(study.name);
              }}
            >
              <span>Build Something Similar</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
