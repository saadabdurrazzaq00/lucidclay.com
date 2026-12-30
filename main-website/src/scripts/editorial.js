import { $$, reduced } from './dom.js';

/**
 * Reveal the philosophy and demo introduction once
 * as each enters the viewport.
 *
 * Independent of the pinned WebGL opening and
 * all demo/brief state.
 */
export function initEditorial() {
  if (reduced || !('IntersectionObserver' in window)) {
    return;
  }

  const sections = $$('[data-editorial-reveal]');

  if (!sections.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;

        target.classList.add('is-revealed');

        observer.unobserve(target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px',
    }
  );

  sections.forEach((section) => {
    // A deep-linked or restored scroll position
    // should not hide passed content.
    if (section.getBoundingClientRect().bottom <= 0) {
      return;
    }

    section.classList.add('editorial-ready');

    observer.observe(section);
  });
}