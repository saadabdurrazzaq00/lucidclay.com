/**
 * Lucid Clay — Company principles.
 *
 * Automatic value rotation every 3 seconds.
 * No mouse hover interaction.
 * Pauses when outside the viewport or browser tab is inactive.
 */

export function initValues() {

  const section = document.querySelector(
    '#values.lc-values'
  );

  if (
    !section ||
    section.dataset.valuesReady === 'true'
  ) {
    return;
  }


  /* =========================================
     SELECT ELEMENTS
     ========================================= */

  const rows = Array.from(
    section.querySelectorAll('.lc-values-row')
  );

  const layers = Array.from(
    section.querySelectorAll('.lc-values-layer')
  );

  if (!rows.length || !layers.length) {
    return;
  }

  section.dataset.valuesReady = 'true';


  /* =========================================
     ROTATION CONFIGURATION
     ========================================= */

  const ROTATION_DURATION = 3000;

  const values = [
    'integrity',
    'accountability',
    'collaboration',
    'care'
  ];

  let currentIndex = 0;
  let rotationTimer = null;

  let visible = !('IntersectionObserver' in window);

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );


  /* =========================================
     HIGHLIGHT VALUE AND CORRESPONDING LAYER
     ========================================= */

  function highlight(id) {

    rows.forEach(row => {

      row.classList.toggle(
        'is-active',
        row.dataset.value === id
      );

    });

    layers.forEach(layer => {

      layer.classList.toggle(
        'is-active',
        layer.dataset.layer === id
      );

    });

  }


  /* =========================================
     INITIAL STATE
     ========================================= */

  highlight(values[currentIndex]);


  /* =========================================
     AUTOMATIC ROTATION
     ========================================= */

  function nextValue() {

    currentIndex =
      (currentIndex + 1) % values.length;

    highlight(values[currentIndex]);

  }


  /* =========================================
     START ROTATION
     ========================================= */

  function startRotation() {

    if (
      rotationTimer !== null ||
      reduced.matches ||
      !visible ||
      document.hidden
    ) {
      return;
    }

    rotationTimer = window.setInterval(
      nextValue,
      ROTATION_DURATION
    );

  }


  /* =========================================
     STOP ROTATION
     ========================================= */

  function stopRotation() {

    if (rotationTimer !== null) {

      window.clearInterval(rotationTimer);

      rotationTimer = null;

    }

  }


  /* =========================================
     SCROLL-TRIGGERED ACTIVATION
     ========================================= */

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(

      ([entry]) => {

        visible =
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.12;

        if (visible) {

          section.classList.add(
            'lc-values-revealed'
          );

          startRotation();

        } else {

          stopRotation();

        }

      },

      {
        threshold: [0, 0.12]
      }

    );

    observer.observe(section);

  } else {

    startRotation();

  }


  /* =========================================
     BROWSER TAB VISIBILITY
     ========================================= */

  document.addEventListener(
    'visibilitychange',
    () => {

      if (document.hidden) {

        stopRotation();

      } else {

        startRotation();

      }

    }
  );


  /* =========================================
     REDUCED MOTION PREFERENCES
     ========================================= */

  reduced.addEventListener?.('change', () => {

    if (reduced.matches) {

      stopRotation();

    } else {

      startRotation();

    }

  });

}