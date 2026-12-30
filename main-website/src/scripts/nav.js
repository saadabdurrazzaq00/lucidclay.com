import { $, $$ } from './dom.js';

export function initNav() {
  const menu = $('#menu');
  $('.menu-btn').addEventListener('click', () => menu.showModal());
  $('.menu-close').addEventListener('click', () => menu.close());
  $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.close()));
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && menu.open && menu.close());

  // Mark the section being read. #disciplines is an anchor inside the opening track.
  const links = $$('.nav a:not(.nav-cta)');
  const targets = links.map((a) => $(a.hash));
  let queued = false;
  const update = () => {
    queued = false;
    let current = -1;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    if ($('#contact').getBoundingClientRect().top < innerHeight * 0.4) current = -1;
    links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
