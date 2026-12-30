/**
 * Lucid Clay — Interactive sector selector.
 *
 * Preserves existing enquiry buttons and brief.js event listeners.
 * Supports keyboard navigation, responsive layouts,
 * scroll-triggered animations and reduced motion.
 */

/* =========================================
   INITIALISE CLIENT SECTOR SELECTOR
   ========================================= */

export function initClients() {

  const section = document.querySelector('#clients');

  if (
    !section ||
    section.dataset.clientsReady === 'true'
  ) {
    return;
  }

  const tablist = section.querySelector('.lc-sector-tabs');

  const tabs = [
    ...section.querySelectorAll('.lc-sector-tab')
  ];

  if (!tablist || !tabs.length) return;

  /* =========================================
     CONNECT TABS WITH THEIR CONTENT
     ========================================= */

  const panels = tabs.map(tab => {

    const id = tab.getAttribute('aria-controls');

    return id
      ? document.getElementById(id)
      : null;

  });

  // Preserve original content if the HTML is incomplete.

  if (
    panels.some(panel => !panel || !section.contains(panel))
  ) {
    return;
  }

  if (new Set(panels).size !== tabs.length) {
    return;
  }

  /* =========================================
     STATE AND RESPONSIVE SETTINGS
     ========================================= */

  let active = -1;

  const narrow = window.matchMedia(
    '(max-width: 900px)'
  );

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  tablist.setAttribute('role', 'tablist');

  /* =========================================
     RESPONSIVE TAB ORIENTATION
     ========================================= */

  function updateOrientation() {

    tablist.setAttribute(
      'aria-orientation',
      narrow.matches
        ? 'horizontal'
        : 'vertical'
    );

  }

  updateOrientation();

  narrow.addEventListener?.(
    'change',
    updateOrientation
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

        /* Update navigation state. */

        tab.setAttribute(
          'aria-selected',
          String(selected)
        );

        tab.tabIndex = selected ? 0 : -1;

        /* Update active content. */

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
         * Inactive panels remain inside the grid
         * to preserve the container height.
         *
         * However, visitors cannot interact with
         * or focus inactive content.
         */

        panel.inert = !selected;

        /* Fallback for browsers without inert support. */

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

    if (focus) {

      tabs[index].focus({
        preventScroll: true
      });

    }

  }

  /* =========================================
     TAB EVENTS AND ACCESSIBILITY
     ========================================= */

  tabs.forEach((tab, i) => {

    tab.setAttribute('role', 'tab');

    tab.style.setProperty(
      '--lc-sector-index',
      String(i)
    );

    panels[i].setAttribute(
      'role',
      'tabpanel'
    );

    panels[i].setAttribute(
      'aria-labelledby',
      tab.id
    );

    /* Mouse and touch selection. */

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

          next = (i + 1) % tabs.length;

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
     INITIAL DEFAULT SECTOR
     ========================================= */

  select(0);

  section.classList.add('lc-sector-ready');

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

        // Entrance animation runs only once.

        observer.disconnect();

      },

      {
        rootMargin: '0px 0px -20px 0px',
        threshold: 0
      }

    );

    observer.observe(section);

  }

}