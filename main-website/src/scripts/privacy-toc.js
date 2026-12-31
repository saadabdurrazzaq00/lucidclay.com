/** Return the last section whose leading edge has reached the reading line. */
export function sectionAtReadingLine(tops, line) {
  let current = 0;
  for (let i = 0; i < tops.length; i++) {
    if (tops[i] <= line) current = i;
    else break;
  }
  return tops.length ? current : -1;
}

export function initPrivacyTOC() {
  const toc = document.querySelector('[data-privacy-toc]');
  if (!toc) return;

  const list = toc.querySelector('ol');
  const entries = [...toc.querySelectorAll('ol a[href^="#"]')]
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(entry => entry.target);
  if (!entries.length) return;

  const header = document.querySelector('.head');
  const compact = matchMedia('(max-width: 780px)');
  let selected = -1;
  let queued = false;

  function setCurrent(index) {
    if (index === selected || index < 0) return;
    selected = index;
    entries.forEach(({ link }, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    // Keep the active chip visible on mobile. Horizontal scrolling only:
    // scrollIntoView() could unintentionally move the whole document.
    if (compact.matches && list) {
      const linkRect = entries[index].link.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      if (linkRect.left < listRect.left || linkRect.right > listRect.right) {
        list.scrollLeft += linkRect.left - listRect.left
          - (list.clientWidth - linkRect.width) / 2;
      }
    }
  }

  function update() {
    queued = false;
    const headerBottom = header?.getBoundingClientRect().bottom || 0;
    const tocBottom = compact.matches
      ? headerBottom + toc.getBoundingClientRect().height
      : headerBottom;
    const readingLine = tocBottom + 32;
    const tops = entries.map(({ target }) => target.getBoundingClientRect().top);
    setCurrent(sectionAtReadingLine(tops, readingLine));
  }

  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', schedule);
  addEventListener('pageshow', schedule);
  compact.addEventListener('change', schedule);
  document.fonts?.ready.then(schedule);
  update();
}
