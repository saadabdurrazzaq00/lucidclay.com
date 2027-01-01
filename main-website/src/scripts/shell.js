import { initNav } from './nav.js';
import { initPrivacyTOC } from './privacy-toc.js';
import { initFooterMark } from './footer-mark.js';

// This small bundle runs on every page. The full interactive homepage bundle
// remains exclusive to index.html.
initNav();
initPrivacyTOC();
initFooterMark();

document.querySelector('[data-print-profile]')?.addEventListener('click', () => {
  window.print();
});

// Highlight the current document link in the shared footer (not a home section).
const filenames = ['capability-profile.html', 'privacy-policy.html'];
const current = location.pathname.split('/').pop();
if (filenames.includes(current)) {
  const link = document.querySelector('.lc-footer-navigation a[href="/' + current + '"]');
  link?.setAttribute('aria-current', 'page');
}

