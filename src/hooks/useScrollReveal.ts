import { useEffect, useRef } from 'react';

/**
 * Lightweight, zero-rerender scroll reveal hook.
 * Observes a container once and marks all `[data-reveal]` children visible
 * (or the container itself if none are nested). Guarantees elements never stay hidden.
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const nodes = targets.length > 0 ? targets : [root];

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const revealNode = (node: HTMLElement) => {
      node.classList.add('is-visible');
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNode(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: '0px 0px -28px 0px',
      },
    );

    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        revealNode(node);
      } else {
        observer.observe(node);
      }
    });

    // Safety net: reveal any element still unseen after scroll settles
    const fallbackTimer = window.setTimeout(() => {
      nodes.forEach((node) => {
        if (!node.classList.contains('is-visible')) {
          const rect = node.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.15) {
            revealNode(node);
            observer.unobserve(node);
          }
        }
      });
    }, 1200);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  return ref;
}
