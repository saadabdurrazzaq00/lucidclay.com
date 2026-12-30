import { $, $$ } from './dom.js';

/** One audience panel open at a time; the open one can be closed on small screens. */
export function initPanels() {
  const panels = $$('.panel');
  const set = (panel, open) => {
    panel.classList.toggle('is-open', open);
    $('button[aria-expanded]', panel).setAttribute('aria-expanded', String(open));
  };
  const wide = matchMedia('(min-width: 1000px)');
  panels.forEach((panel) => {
    $('h3', panel).addEventListener('click', (e) => { e.stopPropagation(); toggle(panel); });
    panel.addEventListener('click', () => { if (wide.matches && !panel.classList.contains('is-open')) toggle(panel); });
  });
  function toggle(panel) {
    const open = !panel.classList.contains('is-open');
    if (!open && wide.matches) return;
    panels.forEach((p) => set(p, p === panel && open));
  }
  wide.addEventListener('change', () => { if (wide.matches && !panels.some((p) => p.classList.contains('is-open'))) set(panels[0], true); });
}
