import type { CSSProperties } from 'react';

export interface WordSegment {
  text: string;
  highlight?: boolean;
}

interface WordRevealProps {
  segments: WordSegment[];
  baseDelayMs?: number;
  staggerMs?: number;
  wordMs?: number;
  circleMarks?: boolean;
}

/**
 * Reproduces andreas.vision's word-by-word kinetic typography reveal:
 * stepped scale pop (word-text), directional slide (word-drift), and flashing pixel mark.
 */
export function WordReveal({
  segments,
  baseDelayMs = 120,
  staggerMs = 70,
  wordMs = 500,
  circleMarks = false,
}: WordRevealProps) {
  let wordIndex = 0;

  return (
    <>
      {segments.map((seg, segIdx) => {
        const words = seg.text.trim().split(/\s+/);
        return (
          <span
            key={`${segIdx}-${seg.text}`}
            className={seg.highlight ? 'editorial-italic word-group-highlight' : 'word-group'}
          >
            {words.map((word) => {
              const idx = wordIndex++;
              const side = idx % 2 === 0 ? 'left' : 'right';
              const delay = baseDelayMs + idx * staggerMs;
              const style = {
                '--at': `${delay}ms`,
                '--word': `${wordMs}ms`,
                '--dir': side === 'left' ? -1 : 1,
              } as CSSProperties;

              return (
                <span key={`${idx}-${word}`}>
                  <span
                    className="word-chip"
                    data-side={side}
                    data-shape={circleMarks ? 'circle' : 'square'}
                    style={style}
                  >
                    <span className="word-chip-mark" aria-hidden="true" />
                    <span className="word-chip-text">{word}</span>
                  </span>{' '}
                </span>
              );
            })}
          </span>
        );
      })}
    </>
  );
}
