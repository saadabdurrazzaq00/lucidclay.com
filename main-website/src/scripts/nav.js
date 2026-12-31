/**
 * Shared site navigation. Only the homepage has the original section targets.
 * The secondary pages still get a working mobile menu with cross-page links.
 */
export function initNav() {
  const menu = document.getElementById('menu');
  const openButton = document.querySelector('.head .menu-btn');
  const closeButton = menu?.querySelector('.menu-close');

  if (menu && openButton && closeButton) {
    const close = () => { if (menu.open) menu.close(); };
    openButton.addEventListener('click', () => {
      if (!menu.open) menu.showModal();
    });
    closeButton.addEventListener('click', close);
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
    matchMedia('(min-width: 900px)').addEventListener('change', event => {
      if (event.matches) close();
    });
  }

  if (document.body.dataset.page !== 'home') return;

  const links = [...document.querySelectorAll('.nav a:not(.nav-cta)')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  const contact = document.getElementById('contact');
  let queued = false;

  const update = () => {
    queued = false;
    let current = -1;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top < innerHeight * 0.4) current = i;
    });
    if (contact && contact.getBoundingClientRect().top < innerHeight * 0.4) current = -1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', schedule);
  update();
}
