import { useEffect, useState } from 'react';
import { ArrowUpRight, Send, Sparkles, X } from 'lucide-react';
import { SITE_INFO } from '../data/studioData';

interface AskDrawerProps {
  open: boolean;
  onClose: () => void;
  onJumpToInquiry: (presetScope?: string) => void;
}

interface Message {
  role: 'user' | 'studio';
  text: string;
}

const PRESET_QUESTIONS: Array<{ label: string; answer: string }> = [
  {
    label: 'How fast can you launch a business website?',
    answer:
      'A Brand & Website Sprint runs 2–3 weeks from kickoff to Vercel launch—covering messaging, editorial typography, responsive layout, interactive motion, and SEO.',
  },
  {
    label: 'How do Akshara, ROVERA, GSCMS & VOICEOS apply to my project?',
    answer:
      'Those four shipped systems prove we bridge visual craft with real engineering: geospatial storefronts (Akshara), fleet telemetry & trust pages (ROVERA), clean enterprise dashboards (GSCMS), and low-latency AI interfaces (VOICEOS).',
  },
  {
    label: 'Do we get full ownership of the design & code?',
    answer:
      'Yes—100%. You receive the full React + TypeScript repository, design tokens, and deployment setup under your own domain with zero lock-in.',
  },
  {
    label: 'What does an engagement look like?',
    answer:
      'We scope either fixed 2–3 week Website Sprints, milestone Web App builds (4–6 weeks), or monthly partner retainers. Share your goal in the brief form and I reply within 24 hours.',
  },
];

export function AskDrawer({ open, onClose, onJumpToInquiry }: AskDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'studio',
      text: `Hi — ask anything about ${SITE_INFO.name}’s web design sprints, deliverables, or the Akshara, ROVERA, GSCMS & VOICEOS builds.`,
    },
  ]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePreset = (item: (typeof PRESET_QUESTIONS)[number]) => {
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: item.label },
      { role: 'studio', text: item.answer },
    ]);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const reply =
      'Great question—every site is scoped around your product story and conversion goals. Click "Send project brief" below to share your timeline and I will reply directly at rahulyc6@gmail.com.';

    setMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'studio', text: reply }]);
    setDraft('');
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ask Rahul Achari"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ask-drawer-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 20px',
            borderBottom: '1px solid var(--color-line)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={16} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Ask {SITE_INFO.name}</div>
              <div style={{ fontSize: 12, color: 'var(--palette-b60)' }}>
                {SITE_INFO.availability}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--palette-b10)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', padding: 20, display: 'grid', gap: 14, alignContent: 'start' }}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                justifySelf: msg.role === 'user' ? 'end' : 'start',
                maxWidth: '88%',
                padding: '12px 14px',
                borderRadius: 'var(--radius-card)',
                background: msg.role === 'user' ? 'var(--palette-b100)' : 'var(--palette-b10)',
                color: msg.role === 'user' ? 'var(--palette-b0)' : 'var(--palette-b100)',
                fontSize: 14,
                lineHeight: 1.5,
              }}
            >
              {msg.text}
            </div>
          ))}

          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            <span className="mono-label" style={{ fontSize: 11, color: 'var(--palette-b40)' }}>
              QUICK QUESTIONS
            </span>
            {PRESET_QUESTIONS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => handlePreset(q)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--palette-b0)',
                  boxShadow: 'var(--shadow-line)',
                  fontSize: 13,
                  lineHeight: 1.4,
                }}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: 16, borderTop: '1px solid var(--color-line)', display: 'grid', gap: 10 }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="faq-input"
              placeholder="Ask about scope, timelines, or stack..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              type="submit"
              className="pill-main"
              aria-label="Send question"
              style={{ padding: '0 14px' }}
            >
              <Send size={15} />
            </button>
          </form>

          <button
            type="button"
            className="pill-main"
            style={{ justifyContent: 'center', background: 'var(--palette-blue)', color: '#fff' }}
            onClick={() => {
              onClose();
              onJumpToInquiry('Business Websites');
            }}
          >
            <span>Send project brief</span>
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
