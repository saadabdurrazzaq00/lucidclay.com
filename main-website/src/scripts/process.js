/**
 * Lucid Clay — Animated engineering process.
 *
 * Uses the existing #process section and SVG logo blocks.
 * No external dependencies.
 */

const clamp = (value, limit) =>
  Math.max(-limit, Math.min(limit, value));

function centre(group) {
  try {
    const box = group.getBBox();

    return {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2
    };
  } catch {
    return null;
  }
}

/* =========================================
   PREPARE LOGO BLOCK ANIMATIONS
   ========================================= */

function prepareArtwork(stages) {

  const scattered = new Map();

  stages.forEach((stage, index) => {

    stage.style.setProperty(
      '--pc-stage-delay',
      (index * 120) + 'ms'
    );

    const svg = stage.querySelector('.stage-art svg');

    if (!svg) return;

    svg.setAttribute(
      'preserveAspectRatio',
      'xMidYMid meet'
    );

    const vb = svg.viewBox.baseVal;

    const cx = vb.x + vb.width / 2;
    const cy = vb.y + vb.height / 2;

    const groups = [
      ...svg.querySelectorAll('g[data-block]')
    ];

    groups.forEach((group, order) => {

      const p = centre(group);
      const block = group.dataset.block;

      let dx = 0;
      let dy = 0;

      /* =========================================
         STAGE 1 — DISCOVER
         ========================================= */

      if (p && index === 0) {

        scattered.set(block, p);

        dx = clamp(
          (p.x - cx) * .16,
          vb.width * .12
        );

        dy = clamp(
          (p.y - cy) * .16,
          vb.height * .12
        );

      /* =========================================
         STAGE 2 — DESIGN
         ========================================= */

      } else if (p && index === 1) {

        const from = scattered.get(block);

        dx = clamp(
          from
            ? from.x - p.x
            : (p.x - cx) * .35,

          vb.width * .23
        );

        dy = clamp(
          from
            ? from.y - p.y
            : (p.y - cy) * .35,

          vb.height * .23
        );

      /* =========================================
         STAGE 3 — BUILD AND VALIDATE
         ========================================= */

      } else if (index === 2) {

        dx = order % 2 ? -.12 : .12;

        dy = group.classList.contains('b-line')
          ? -.18
          : -.62;

      }

      /* Apply individual block animation values. */

      group.style.setProperty(
        '--pc-move-x',
        dx + 'px'
      );

      group.style.setProperty(
        '--pc-move-y',
        dy + 'px'
      );

      group.style.setProperty(
        '--pc-block-delay',
        (order * 65) + 'ms'
      );

      /* Normalise blueprint paths for drawing animation. */

      group.querySelectorAll('.b-edge').forEach(path => {

        path.setAttribute('pathLength', '1');

      });

    });

  });

}

/* =========================================
   INITIALISE ENGINEERING PROCESS
   ========================================= */

export function initProcess() {

  const section = document.querySelector('#process');

  if (
    !section ||
    section.dataset.processReady === 'true'
  ) {
    return;
  }

  const heading = section.querySelector('#process-title');

  const stages = [
    ...section.querySelectorAll('.stages > li')
  ];

  if (!heading || !stages.length) return;

  /* =========================================
     ACCESSIBILITY AND BROWSER SUPPORT
     ========================================= */

  const motion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  if (
    motion.matches ||
    !('IntersectionObserver' in window)
  ) {
    return;
  }

  /* =========================================
     PREPARE STAGE ARTWORK
     ========================================= */

  prepareArtwork(stages);

  /* =========================================
     PREPARE WRITTEN COMMITMENTS
     ========================================= */

  const terms = [
    ...section.querySelectorAll('.writing dl > div')
  ];

  terms.forEach((term, index) => {

    term.style.setProperty(
      '--pc-term-delay',
      (index * 70) + 'ms'
    );

  });

  /* =========================================
     PROCESS HEADING
     ========================================= */

  const head = document.createElement('div');

  head.className = 'lc-process-heading';

  /* =========================================
     REPLAY ANIMATION BUTTON
     ========================================= */

  const replay = document.createElement('button');

  replay.className = 'lc-process-replay';

  replay.type = 'button';

  replay.textContent = 'Replay animation';

  replay.setAttribute(
    'aria-label',
    'Replay the process animations'
  );

  heading.before(head);

  head.append(heading, replay);

  /* =========================================
     COLLECT ANIMATION TARGETS
     ========================================= */

  const writingHeading = section.querySelector(
    '.writing > h3'
  );

  const targets = [

    head,

    ...stages,

    ...(writingHeading ? [writingHeading] : []),

    ...terms

  ];

  /* =========================================
     SCROLL-TRIGGERED ANIMATIONS
     ========================================= */

  const observer = new IntersectionObserver(

    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        entry.target.classList.add(
          'lc-process-visible'
        );

        // Prevent repeated animations while scrolling.

        observer.unobserve(entry.target);

      });

    },

    {
      rootMargin: '0px 0px -18px 0px',
      threshold: 0
    }

  );

  /* =========================================
     ENABLE PROCESS ANIMATIONS
     ========================================= */

  section.dataset.processReady = 'true';

  section.classList.add('lc-process-motion');

  function observeAll() {

    targets.forEach(target => {

      observer.observe(target);

    });

  }

  observeAll();

  /* =========================================
     REPLAY CONTROLLER
     ========================================= */

  let replayFrame = 0;

  replay.addEventListener('click', () => {

    observer.disconnect();

    cancelAnimationFrame(replayFrame);

    targets.forEach(target => {

      target.classList.remove(
        'lc-process-visible'
      );

    });

    // Allow CSS animations to reset before replaying.

    replayFrame = requestAnimationFrame(() => {

      replayFrame = requestAnimationFrame(() => {

        replayFrame = 0;

        observeAll();

      });

    });

  });

  /* =========================================
     DYNAMIC REDUCED-MOTION SUPPORT
     ========================================= */

  motion.addEventListener?.('change', event => {

    if (event.matches) {

      observer.disconnect();

      cancelAnimationFrame(replayFrame);

      replayFrame = 0;

      targets.forEach(target => {

        target.classList.add(
          'lc-process-visible'
        );

      });

    }

  });

}