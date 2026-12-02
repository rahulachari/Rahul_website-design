import { ArrowRight, Check } from 'lucide-react';
import { SERVICES_STAMPS } from '../data/studioData';

interface ServicesRailSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesRailSection({ onSelectService }: ServicesRailSectionProps) {
  return (
    <section id="services" className="andreas-writing-section" aria-labelledby="services-heading">
      <div className="writing-inner">
        <header className="writing-header" data-flow="">
          <h2 id="services-heading" className="writing-title editorial-italic">
            Services
          </h2>

          <div className="writing-aside">
            <p>
              Everything required for a modern web designer &amp; product partner—strategy, visual
              systems, interactive motion, and clean React code.
            </p>

            <a href="#contact" className="pills-cta">
              <span className="pill-main">Book a sprint</span>
              <span className="pill-round" aria-hidden="true">
                <ArrowRight size={18} className="pill-arrow" />
              </span>
            </a>
          </div>
        </header>

        <ul className="stamps-row" aria-label="Web design and engineering services">
          {SERVICES_STAMPS.map((service, idx) => {
            const turn = idx % 2 === 0 ? -1.4 : 1.3;
            return (
              <li key={service.slug} data-flow="" data-flow-delay={idx % 2 === 1 ? '1' : undefined}>
                <button
                  type="button"
                  className={`stamp-card palette-${service.palette}`}
                  style={{ '--turn': `${turn}deg` } as React.CSSProperties}
                  onClick={() => onSelectService(service.title)}
                >
                  <span className="stamp-lift">
                    <span className="stamp-top">
                      <span className="mono-label stamp-num">{service.number}</span>
                      <span className="stamp-kicker">{service.timeline}</span>
                    </span>

                    <strong className="stamp-heading">{service.title}</strong>
                    <p className="stamp-summary">{service.summary}</p>

                    <ul className="stamp-list">
                      {service.deliverables.map((item) => (
                        <li key={item}>
                          <Check size={13} style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <span className="stamp-footer">
                      <span>Ideal: {service.idealFor}</span>
                      <span className="mono-label">SELECT →</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
