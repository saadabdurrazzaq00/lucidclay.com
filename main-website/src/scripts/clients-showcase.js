/**
 * Lucid Clay — sector showcase with scroll-aware autoplay.
 * Manual selection holds the panel until the visitor leaves the section.
 */
export function initClients() {
  const section = document.querySelector('#clients');
  if (!section || section.dataset.clientsReady === 'true') return;

  const tablist = section.querySelector('.lc-sector-tabs');
  const tabs = [...section.querySelectorAll('.lc-sector-tab')];
  if (!tablist || !tabs.length) return;

  const panels = tabs.map(tab => {
    const id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  });
  if (panels.some(panel => !panel || !section.contains(panel))) return;
  if (new Set(panels).size !== tabs.length) return;

  // Each sector gets a complete reading interval.
  const duration = 8000;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let visible = false;
  let held = false;
  let frame = 0;
  let elapsed = 0;
  let lastTick = null;

  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-orientation', 'horizontal');

  // A small accessible control, in addition to selecting a sector.
  const rotation = document.createElement('button');
  rotation.type = 'button';
  rotation.className = 'lc-sector-rotation';
  rotation.setAttribute('aria-controls', tablist.id || 'lc-sector-navigation');
  if (!tablist.id) tablist.id = 'lc-sector-navigation';
  const intro = section.querySelector('.lc-sector-intro');
  if (intro) intro.append(rotation);
  else tablist.before(rotation);

  function paintProgress() {
    const automatic = visible && !held && !reduced.matches && tabs.length > 1;
    section.classList.toggle('lc-sector-autoplay', automatic);
    tabs.forEach((tab, i) => {
      tab.classList.toggle('is-complete', automatic && i < active);
      tab.style.setProperty('--lc-sector-progress',
        automatic
          ? (i < active ? 1 : i === active ? Math.min(elapsed / duration, 1) : 0)
          : (i === active ? 1 : 0)
      );
    });
    rotation.hidden = reduced.matches || tabs.length < 2;
    rotation.classList.toggle('is-paused', held);
    const label = held ? 'Resume rotation' : 'Pause rotation';
    if (rotation.textContent !== label) rotation.textContent = label;
  }

  function select(index, focus = false) {
    if (index < 0 || index >= tabs.length) return;
    if (active !== index) {
      active = index;
      tabs.forEach((tab, i) => {
        const selected = i === index;
        const panel = panels[i];
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panel.classList.toggle('is-active', selected);
        panel.setAttribute('aria-hidden', String(!selected));
        panel.tabIndex = selected ? 0 : -1;
        panel.inert = !selected;
        panel.querySelectorAll('.lc-sector-cta').forEach(button => {
          if (selected) button.removeAttribute('tabindex');
          else button.setAttribute('tabindex', '-1');
        });
      });
    }
    elapsed = 0;
    paintProgress();
    if (focus) tabs[index].focus({ preventScroll: true });
  }

  // Don't swap a panel out from under keyboard focus.
  function protectedFocus() {
    const focused = document.activeElement;
    if (!focused || focused === rotation) return false;
    if (panels[active]?.contains(focused)) return true;
    return tablist.contains(focused) && focused.matches(':focus-visible');
  }

  function canPlay() {
    return visible && !held && !reduced.matches &&
      !document.hidden && tabs.length > 1 && !protectedFocus();
  }

  function tick(now) {
    frame = 0;
    if (!canPlay()) {
      lastTick = null;
      return;
    }
    if (lastTick !== null) elapsed += now - lastTick;
    lastTick = now;

    if (elapsed >= duration) {
      select((active + 1) % tabs.length);
    } else {
      tabs[active].style.setProperty(
        '--lc-sector-progress', Math.min(elapsed / duration, 1)
      );
    }
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTick = null;
    if (canPlay()) frame = requestAnimationFrame(tick);
  }

  function choose(index, focus = false) {
    // Clicking even the currently selected tab holds the sector.
    held = true;
    select(index, focus);
    schedule();
  }

  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);

    tab.addEventListener('click', () => choose(i));

    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (i + 1) % tabs.length; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (i - 1 + tabs.length) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      choose(next, true);
    });
  });

  rotation.addEventListener('click', () => {
    held = !held;
    elapsed = 0;
    paintProgress();
    schedule();
  });

  function setVisible(next) {
    if (visible === next) return;
    visible = next;
    if (!visible) {
      // Leaving the section releases the visitor's manual selection.
      held = false;
      elapsed = 0;
    } else if (!reduced.matches) {
      section.classList.add('lc-sector-entered');
    }
    paintProgress();
    schedule();
  }

  select(0);
  section.classList.add('lc-sector-ready');
  section.dataset.clientsReady = 'true';
  tablist.hidden = false;

  // Use the section itself, not a single panel, so scrolling within
  // the section does not accidentally release the manual hold.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { threshold: 0, rootMargin: '0px 0px -20px 0px' });
    observer.observe(section);
  } else {
    const checkVisibility = () => {
      const bounds = section.getBoundingClientRect();
      setVisible(bounds.bottom > 0 && bounds.top < window.innerHeight - 20);
    };
    window.addEventListener('scroll', checkVisibility, { passive: true });
    window.addEventListener('resize', checkVisibility);
    checkVisibility();
  }

  // No time advances in an inactive browser tab or while focused
  // on an interactive element inside the selected panel.
  document.addEventListener('visibilitychange', schedule);
  section.addEventListener('focusin', schedule);
  section.addEventListener('focusout', () => queueMicrotask(schedule));

  reduced.addEventListener('change', () => {
    elapsed = 0;
    paintProgress();
    schedule();
  });
}

