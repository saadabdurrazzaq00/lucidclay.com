/**
 * Lucid Clay — Full-width sector showcase.
 *
 * Horizontal sector navigation.
 * Large animated SVG illustrations.
 * Accessible keyboard navigation.
 * Stable container height.
 * Existing enquiry form integration.
 * No automatic sector switching.
 */

/* =========================================
   INITIALISE CLIENTS SHOWCASE
   ========================================= */

export function initClients() {

  const section = document.querySelector('#clients');

  if (
    !section ||
    section.dataset.clientsReady === 'true'
  ) {
    return;
  }

  const tablist = section.querySelector(
    '.lc-sector-tabs'
  );

  const tabs = [
    ...section.querySelectorAll('.lc-sector-tab')
  ];

  if (!tablist || !tabs.length) return;

  /* =========================================
     CONNECT TABS WITH SECTOR PANELS
     ========================================= */

  const panels = tabs.map(tab => {

    const id = tab.getAttribute('aria-controls');

    return id
      ? document.getElementById(id)
      : null;

  });

  if (
    panels.some(panel => !panel || !section.contains(panel))
  ) {
    return;
  }

  if (new Set(panels).size !== tabs.length) {
    return;
  }

  /* =========================================
     SHOWCASE STATE
     ========================================= */

  let active = -1;

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  tablist.setAttribute(
    'role',
    'tablist'
  );

  tablist.setAttribute(
    'aria-orientation',
    'horizontal'
  );

  /* =========================================
     SECTOR SELECTION CONTROLLER
     ========================================= */

  function select(index, focus = false) {

    if (
      index < 0 ||
      index >= tabs.length
    ) {
      return;
    }

    if (active !== index) {

      active = index;

      tabs.forEach((tab, i) => {

        const selected = i === index;

        const panel = panels[i];

        /* =========================================
           UPDATE NAVIGATION STATE
           ========================================= */

        tab.setAttribute(
          'aria-selected',
          String(selected)
        );

        tab.tabIndex = selected ? 0 : -1;

        /* =========================================
           UPDATE ACTIVE SECTOR PANEL
           ========================================= */

        panel.classList.toggle(
          'is-active',
          selected
        );

        panel.setAttribute(
          'aria-hidden',
          String(!selected)
        );

        panel.tabIndex = selected ? 0 : -1;

        /*
         * Inactive panels remain inside the shared
         * grid to preserve the container height.
         *
         * Visitors cannot interact with inactive panels.
         */

        panel.inert = !selected;

        /* =========================================
           PRESERVE ENQUIRY BUTTON ACCESSIBILITY
           ========================================= */

        panel.querySelectorAll(
          '.lc-sector-cta'
        ).forEach(button => {

          if (selected) {

            button.removeAttribute('tabindex');

          } else {

            button.setAttribute('tabindex', '-1');

          }

        });

      });

    }

    /* Move keyboard focus only when requested. */

    if (focus) {

      tabs[index].focus({
        preventScroll: true
      });

    }

  }

  /* =========================================
     INITIALISE SECTOR NAVIGATION
     ========================================= */

  tabs.forEach((tab, i) => {

    tab.setAttribute(
      'role',
      'tab'
    );

    panels[i].setAttribute(
      'role',
      'tabpanel'
    );

    panels[i].setAttribute(
      'aria-labelledby',
      tab.id
    );

    /* =========================================
       MOUSE AND TOUCH INTERACTIONS
       ========================================= */

    tab.addEventListener('click', () => {

      select(i);

    });

    /* =========================================
       KEYBOARD NAVIGATION
       ========================================= */

    tab.addEventListener('keydown', event => {

      let next;

      switch (event.key) {

        case 'ArrowRight':
        case 'ArrowDown':

          next =
            (i + 1) % tabs.length;

          break;

        case 'ArrowLeft':
        case 'ArrowUp':

          next =
            (i - 1 + tabs.length) % tabs.length;

          break;

        case 'Home':

          next = 0;

          break;

        case 'End':

          next = tabs.length - 1;

          break;

        default:

          return;

      }

      event.preventDefault();

      select(next, true);

    });

  });

  /* =========================================
     ACTIVATE DEFAULT SECTOR
     ========================================= */

  select(0);

  section.classList.add(
    'lc-sector-ready'
  );

  section.dataset.clientsReady = 'true';

  tablist.hidden = false;

  /* =========================================
     SCROLL-TRIGGERED ENTRANCE ANIMATION
     ========================================= */

  if (
    !reduced.matches &&
    'IntersectionObserver' in window
  ) {

    const observer = new IntersectionObserver(

      entries => {

        if (
          !entries.some(entry => entry.isIntersecting)
        ) {
          return;
        }

        section.classList.add(
          'lc-sector-entered'
        );

        /*
         * Entrance animation runs only once.
         * Individual sector transitions remain active.
         */

        observer.disconnect();

      },

      {
        threshold: 0,
        rootMargin: '0px 0px -20px 0px'
      }

    );

    observer.observe(section);

  }

}