import { $, $$, reduced } from './dom.js';

const HERO_OUT = 0.5; // screens scrolled before the hero copy is gone
const FIRST = 0.72; // screens scrolled when the first block is presented

/** Pinned opening: turns scroll position into a hero, then eight presented blocks. */
export function initOpening() {
  const root = document.documentElement;
  if (!root.classList.contains('staged')) return;

  const track = $('.track');
  const pin = $('.stage');
  const hero = $('.hero');
  const panel = $('.blocks');
  const anchor = $('#disciplines');
  track.prepend(anchor);
  const buttons = $$('.block-list button');
  const details = $$('.block-details article');
  const perStep = parseFloat(getComputedStyle(track).getPropertyValue('--step')) || 0.45;
  let stage = null;
  let active = null;
  let failed = false;

  const goTo = (i) => {
    const y = track.getBoundingClientRect().top + scrollY + (FIRST + perStep * (i + 0.5)) * pin.offsetHeight;
    // Explicit selections must not scroll through intermediate capabilities.
    // The stage is pinned; snap its scroll position, then let the 3D stage
    // ease from its current pose directly to the chosen block.
    scrollTo({ top: y, behavior: 'instant' });
    update();
  };

  function show(i) {
    if (i === active) return;
    active = i;
    buttons.forEach((b, n) => b.setAttribute('aria-expanded', String(n === i)));
    details.forEach((d, n) => d.classList.toggle('is-on', n === Math.max(0, i)));
  }

  function update() {
    if (failed) return;
    const w = pin.offsetWidth;
    const h = pin.offsetHeight;
    const screens = -track.getBoundingClientRect().top / h;
    const leaving = Math.min(1, Math.max(0, screens / HERO_OUT));
    const inBlocks = screens > HERO_OUT;
    const i = screens < FIRST ? -1 : Math.min(7, Math.floor((screens - FIRST) / perStep));

    hero.style.opacity = String(Math.max(0, 1 - leaving * 1.35));
    if (!reduced) hero.style.transform = `translate3d(0, ${(-leaving * 14).toFixed(2)}vh, 0)`;
    hero.classList.toggle('is-gone', leaving >= 0.9);
    panel.classList.toggle('is-on', inBlocks);
    show(i);

    const wide = w >= 900;
    if (wide) {
      stage?.set(inBlocks
        ? { cx: 0.505, cy: 0.54, size: Math.min(h * 0.42, w * 0.205), explode: 0.95, active: i }
        : { cx: 0.735, cy: 0.47, size: Math.min(h * 0.74, w * 0.44), explode: 0, active: -1 });
    } else {
      stage?.set(inBlocks
        ? { cx: 0.5, cy: 0.345, size: Math.min(h * 0.215, w * 0.5), explode: 0.75, active: i }
        : { cx: w > 600 ? 0.62 : 0.56, cy: 0.31, size: Math.min(h * 0.4, w * 0.8), explode: 0, active: -1 });
    }
  }

  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => goTo(i));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible') && active !== i) goTo(i); });
  });
  // Hidden layers stay in the tab order; focusing one scrolls it into play.
  hero.addEventListener('focusin', () => { if (hero.classList.contains('is-gone')) scrollTo({ top: 0, behavior: 'instant' }); });
  update();

  // The 3D code is a separate file, fetched once the page itself has painted.
  const fallBack = () => {
    failed = true;
    root.classList.remove('staged');
    hero.removeAttribute('style');
    pin.classList.remove('has-canvas');
    panel.before(anchor);
  };
  const load = () => {
    const script = document.createElement('script');
    script.src = 'stage.js';
    script.onload = () => {
      try {
        const canvas = $('.stage-canvas');
        stage = window.LucidStage(canvas, { reduced, onPick: (i) => goTo(i) });
        update();
        canvas.classList.add('is-on');
        pin.classList.add('has-canvas');
      } catch { fallBack(); }
    };
    script.onerror = fallBack;
    document.head.append(script);
  };
  requestAnimationFrame(() => setTimeout(load, 0));
}
