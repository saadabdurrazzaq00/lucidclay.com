/* Progressive enhancement: full content and native case disclosures work without JS. */
(() => {
  'use strict';
  const page = document.querySelector('.cp-main');
  if (!page) return;
  const controls = page.querySelector('[data-cp-controls]');
  const search = page.querySelector('#cp-search');
  const filters = [...page.querySelectorAll('[data-cp-filter]')];
  const cases = [...page.querySelectorAll('[data-cp-case]')];
  const groups = [...page.querySelectorAll('[data-cp-group]')];
  const results = page.querySelector('[data-cp-results]');
  const empty = page.querySelector('[data-cp-empty]');
  const reset = page.querySelector('[data-cp-reset]');
  let selected = 'all';

  if (controls && search && filters.length && cases.length && results && empty && reset) {
    const indexed = cases.map(element => ({
      element,
      type: element.dataset.type,
      text: element.textContent.toLocaleLowerCase()
    }));
    function update() {
      const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const item of indexed) {
        const match = (selected === 'all' || item.type === selected) &&
          words.every(word => item.text.includes(word));
        item.element.hidden = !match;
        if (match) count++;
      }
      for (const group of groups) {
        group.hidden = !group.querySelector('[data-cp-case]:not([hidden])');
      }
      filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cpFilter === selected)));
      results.textContent = count + (count === 1 ? ' project' : ' projects');
      empty.hidden = count !== 0;
      schedule();
    }
    search.addEventListener('input', update);
    filters.forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.cpFilter;
      update();
    }));
    reset.addEventListener('click', () => {
      search.value = '';
      selected = 'all';
      update();
      search.focus();
    });
    controls.hidden = false;
  }

  // Existing shell bundle handles the toolbar's [data-print-profile] control.
  // This second CTA uses the same native print operation.
  page.querySelectorAll('[data-cp-print]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });

  // Sticky section links reflect the current reading position.
  const nav = page.querySelector('.cp-nav');
  const links = [...page.querySelectorAll('.cp-nav-links a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let frame = 0;
  let current = -1;

  function markCurrent() {
    frame = 0;
    const readingLine = (nav ? nav.getBoundingClientRect().bottom : 125) + 55;
    let next = -1;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= readingLine) next = i;
    });
    if (next === current) return;
    current = next;
    links.forEach((link, i) => {
      if (i === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const active = links[next];
    const scroll = active?.parentElement;
    if (scroll) {
      const left = active.getBoundingClientRect().left - scroll.getBoundingClientRect().left;
      const right = left + active.offsetWidth;
      if (left < 0) scroll.scrollLeft += left - 12;
      else if (right > scroll.clientWidth) scroll.scrollLeft += right - scroll.clientWidth + 12;
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(markCurrent);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  page.addEventListener('toggle', schedule, true);
  schedule();
})();
