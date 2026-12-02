import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, CheckCircle2, Plus } from 'lucide-react';
import { PROCESS_AND_FAQ, SITE_INFO } from '../data/studioData';

interface FaqAndContactSectionProps {
  preselectedScope: string;
}

export function FaqAndContactSection({ preselectedScope }: FaqAndContactSectionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [cloudPrompt, setCloudPrompt] = useState('');
  const [cloudReply, setCloudReply] = useState<string | null>(null);
  const [showBriefForm, setShowBriefForm] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState(preselectedScope || 'Business Websites');
  const [brief, setBrief] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (preselectedScope) {
      setScope(preselectedScope);
      setShowBriefForm(true);
      setSent(false);
    }
  }, [preselectedScope]);

  const handleAskCloud = (e: React.FormEvent) => {
    e.preventDefault();
    const q = cloudPrompt.trim();
    if (!q) return;

    const lower = q.toLowerCase();
    if (lower.includes('price') || lower.includes('cost') || lower.includes('sprint')) {
      setCloudReply(
        'Website Sprints run 2–3 weeks at a fixed quote; SaaS & ERP builds like Akshara, ROVERA, or GSCMS run 4–6 weeks. Open the project brief below to get a tailored estimate within 24 hours.'
      );
    } else if (lower.includes('akshara') || lower.includes('rovera') || lower.includes('gscms') || lower.includes('voice')) {
      setCloudReply(
        'All four projects are featured in the Work section above—click any card to inspect the challenge, architecture, deliverables, and live links.'
      );
    } else {
      setCloudReply(
        `Got it — "${q}". Every business website is custom-designed and engineered for speed, clarity, and conversion. Click "Open project brief" below or email ${SITE_INFO.email}.`
      );
    }
    setCloudPrompt('');
  };

  const mailtoUrl = `mailto:${SITE_INFO.email}?subject=${encodeURIComponent(
    `Project Inquiry — ${scope}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nScope: ${scope}\n\nGoal:\n${brief}`
  )}`;

  const handleSubmitBrief = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    window.open(mailtoUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="faq" className="andreas-faq-section" aria-labelledby="faq-heading">
      <div className="faq-grid">
        <div className="faq-side" data-flow="">
          <h2 id="faq-heading" className="faq-title">
            Small talk
          </h2>
          <p className="faq-dek">
            The short ones are here. For anything else, ask the cloud.
          </p>
        </div>

        <div className="faq-body">
          <ul className="faq-cards-list">
            {PROCESS_AND_FAQ.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <li key={item.question} className="faq-card-item" data-flow="">
                  <button
                    type="button"
                    className="faq-card-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                  >
                    <span>{item.question}</span>
                    <Plus size={18} className="faq-plus" />
                  </button>
                  {isOpen && <div className="faq-card-answer">{item.answer}</div>}
                </li>
              );
            })}
          </ul>

          {/* Exact "Ask the cloud anything else" input bar from Screenshot 1 */}
          <form className="ask-cloud-bar" onSubmit={handleAskCloud} data-flow="">
            <span className="ask-cloud-thumb" aria-hidden="true" />
            <input
              type="text"
              className="ask-cloud-input"
              placeholder="Ask the cloud anything else"
              value={cloudPrompt}
              onChange={(e) => setCloudPrompt(e.target.value)}
            />
            <button
              type="submit"
              className={`ask-cloud-submit ${cloudPrompt.trim() ? 'ready' : ''}`}
              aria-label="Ask the cloud"
            >
              <ArrowUp size={16} />
            </button>
          </form>

          {cloudReply && (
            <div className="ask-cloud-reply">
              <p style={{ margin: 0 }}>{cloudReply}</p>
              <button
                type="button"
                className="ask-cloud-brief-link"
                onClick={() => setShowBriefForm(true)}
              >
                Open project brief →
              </button>
            </div>
          )}

          {/* Expandable / anchorable Project Brief Form for #contact */}
          <div id="contact">
            {!showBriefForm ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingTop: 8 }}>
                <button
                  type="button"
                  className="pill-main"
                  onClick={() => setShowBriefForm(true)}
                >
                  <span>Start a project brief</span>
                  <ArrowUpRight size={15} />
                </button>
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  style={{ fontSize: 14, color: 'var(--palette-b60)' }}
                >
                  or email {SITE_INFO.email}
                </a>
              </div>
            ) : (
              <form className="faq-inquiry-card" onSubmit={handleSubmitBrief}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <strong style={{ fontSize: 17, fontWeight: 500 }}>Project Brief</strong>
                  <span className="mono-label" style={{ fontSize: 12, color: 'var(--palette-b60)' }}>
                    {SITE_INFO.availability}
                  </span>
                </div>

                <div className="faq-form-row">
                  <input
                    type="text"
                    required
                    className="faq-input"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <input
                    type="email"
                    required
                    className="faq-input"
                    placeholder="Work email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <select
                  className="faq-input"
                  aria-label="Project scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                >
                  <option value="Business Websites">Business Websites (2–3 Weeks)</option>
                  <option value="Interactive & Motion">Interactive &amp; Motion System</option>
                  <option value="SaaS & ERP Product UI">SaaS, GIS or ERP Web App</option>
                  <option value="AI & Voice Interfaces">AI &amp; Voice Product Interface</option>
                  <option value="Similar to Akshara">Similar to Akshara</option>
                  <option value="Similar to ROVERA">Similar to ROVERA</option>
                  <option value="Similar to GSCMS">Similar to GSCMS</option>
                  <option value="Similar to VOICEOS (MAXI)">Similar to VOICEOS (MAXI)</option>
                </select>

                <textarea
                  required
                  rows={3}
                  className="faq-input"
                  style={{ minHeight: 88, resize: 'vertical' }}
                  placeholder="Tell me what you're building, target timeline, and goals..."
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                />

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <button type="submit" className="pill-main">
                    <span>Send brief</span>
                    <ArrowUpRight size={15} />
                  </button>

                  <a
                    href={`mailto:${SITE_INFO.email}`}
                    style={{ fontSize: 13, color: 'var(--palette-b60)', textDecoration: 'underline' }}
                  >
                    Direct: {SITE_INFO.email}
                  </a>
                </div>

                {sent && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(68, 204, 136, 0.14)',
                      fontSize: 13,
                    }}
                  >
                    <CheckCircle2 size={15} style={{ color: 'var(--palette-accent)' }} />
                    <span>Brief prepared for {SITE_INFO.email}.</span>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
