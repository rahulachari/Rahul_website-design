import { useEffect } from 'react';

/**
 * Observes elements with [data-flow] and sets data-flow="in" once they intersect,
 * triggering the staggered flow-in animation from DESIGN.md & andreas.vision.
 */
export function useFlowIn(triggerKey?: string) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-flow]'));
    if (!nodes.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.setAttribute('data-flow', 'in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-flow', 'in');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -6% 0px',
      }
    );

    for (const node of nodes) {
      if (node.getAttribute('data-flow') !== 'in') {
        observer.observe(node);
      }
    }

    return () => observer.disconnect();
  }, [triggerKey]);
}
