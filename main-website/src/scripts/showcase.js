import { $, $$, el, reduced } from './dom.js';
import { PORTAL } from './portal.js';
import { CRM_SHOWCASE } from './crm.js';
import { ANALYTICS_SHOWCASE } from './analytics.js';
import { createAvatar } from './avatars.js';


const text = (tag, className, value) =>
  el(tag, { class: className }, value);

const row = (label, value, pending = false) => el('div', {
  class: 'sc-data-row' + (pending ? ' sc-pending' : ''),
}, text('span', '', label), text('strong', '', value));

const badge = (label, tone = '') =>
  text('span', 'sc-status ' + tone, label);

const card = (...children) =>
  el('div', { class: 'sc-card' }, ...children);

const product = (name, context, status, tone) => el('header', {
  class: 'sc-product-head',
},
  el('div', {},
    text('h4', '', name),
    text('p', '', context)
  ),
  badge(status, tone)
);

/* =========================================
   PUBLIC-SECTOR PORTAL SHOWCASE
   ========================================= */

function portalScene(step) {

  const states = [
    'submitted',
    'review',
    'complete',
    'approved'
  ];

  const state = PORTAL[states[step]];

  const status = [
    'Submitted',
    'In review',
    'Documents complete',
    'Approved'
  ][step];

  const tone =
    step === 3
      ? 'sc-positive'
      : step === 1
        ? 'sc-attention'
        : '';

  return el('div', { class: 'sc-scene' },

    product(
      'Community hall hire permit',
      'Sample application',
      status,
      tone
    ),

    el('div', { class: 'sc-two' },

      /* Applicant */

      card(

        el(
  'div',
  { class: 'lc-portal-preview-person' },

  createAvatar(
    'Amal Rivers',
    'amal-rivers.webp'
  ),

  el(
    'div',
    { class: 'lc-portal-preview-copy' },

    text(
      'span',
      'sc-label',
      'Applicant'
    ),

    text(
      'h4',
      'sc-card-heading',
      'Amal Rivers'
    )
  )
),

        row('Site plan', 'Received'),

        row(
          'Insurance certificate',
          state.cert
            ? 'Received'
            : step === 1
              ? 'Required'
              : 'Pending',
          !state.cert && step === 0
        ),

        row('Application status', status),

      ),

      /* Case officer */

      card(

        el(
  'div',
  { class: 'lc-portal-preview-person' },

  createAvatar(
    'Joon Park',
    'joon-park.webp'
  ),

  el(
    'div',
    { class: 'lc-portal-preview-copy' },

    text(
      'span',
      'sc-label',
      'Case officer'
    ),

    text(
      'h4',
      'sc-card-heading',
      'Joon Park'
    )
  )
),

        text('p', 'sc-message', state.officer),

        el('div', { class: 'sc-result' },

          badge(
            step === 3
              ? 'Permit issued'
              : step === 1
                ? 'Review required'
                : 'Record updated',

            tone
          ),

          text('p', 'sc-muted', [
            'The application is now visible to the officer.',
            'Approval cannot proceed without the required certificate.',
            'The new document is linked to the same application.',
            'The completed case retains its full audit history.',
          ][step]),

        ),

      ),

    ),

  );

}




/* =========================================
   AI DOCUMENT INTELLIGENCE SHOWCASE
   ========================================= */

function readerScene(step) {

  const extracted = step >= 1;
  const conflict = step >= 2;

  return el('div', { class: 'sc-scene' },

    product(
      'Tender requirement review',
      'Fictional brief · Scripted result',

      [
        'Document received',
        'Requirements extracted',
        'Conflict detected',
        'Human review required'
      ][step],

      conflict ? 'sc-attention' : ''
    ),

    el('div', { class: 'sc-two sc-document' },

      card(

        text('span', 'sc-label', 'Source document'),

        text('h4', 'sc-card-heading', 'Records portal'),

        el('div', { class: 'sc-source-line' },

          text('span', 'sc-muted', 'Section 1'),

          text(
            'p',
            extracted ? 'sc-highlight' : '',
            'Online records request portal.'
          ),

        ),

        el('div', { class: 'sc-source-line' },

          text('span', 'sc-muted', 'Section 3'),

          text(
            'p',
            conflict ? 'sc-conflict' : '',
            'Retain submitted files for five years.'
          ),

        ),

        el('div', { class: 'sc-source-line' },

          text('span', 'sc-muted', 'Section 6'),

          text(
            'p',
            conflict ? 'sc-conflict' : '',
            'Keep request files for seven years.'
          ),

        ),

      ),

      card(

        text('span', 'sc-label', 'Structured requirements'),

        row(
          'Scope',
          extracted ? 'Online portal · §1' : '—',
          !extracted
        ),

        row(
          'Users',
          extracted ? 'Public + staff · §2' : '—',
          !extracted
        ),

        row(
          'Hosting',
          extracted ? 'In-country · §4' : '—',
          !extracted
        ),

        row(
          'Accessibility',
          extracted ? 'WCAG AA · §5' : '—',
          !extracted
        ),

        el('div', {
          class: 'sc-result' + (conflict ? ' sc-review' : '')
        },

          badge(
            conflict
              ? step === 3
                ? 'Clarification required'
                : 'Retention conflict'
              : 'Retention',

            conflict ? 'sc-attention' : ''
          ),

          text('p', 'sc-muted', [
            'The document is ready to review.',
            'Retention requires comparison of both clauses.',
            'Five years and seven years cannot both be accepted without clarification.',
            'The system stops and requests a human decision instead of guessing.',
          ][step]),

        ),

      ),

    ),

  );
}

/* =========================================
   SHOWCASE CONTENT AND CONFIGURATION
   ========================================= */

const SHOWCASES = [

  {
    select: '.demo-portal',

    id: 'public',

    industry: 'Public-sector services',

    title: 'Digital public services, connected.',

    text: 'Connect applicants and case officers in one workflow, from submission to approval, without losing documents or decisions.',

    detailLabel: 'Try the interactive service portal',

    steps: [

      [
        'Submit',
        'A citizen submits the application and its initial document.'
      ],

      [
        'Review',
        'The officer identifies missing evidence before approval.'
      ],

      [
        'Resolve',
        'The applicant supplies the certificate on the same record.'
      ],

      [
        'Approve',
        'The officer approves the permit and the full history is retained.'
      ],

    ],

    scene: (step) => portalScene(step),

  },

  CRM_SHOWCASE,

  {
    select: '.demo-doc',

    id: 'intelligence',

    industry: 'Artificial intelligence',

    title: 'Intelligence you can verify.',

    text: 'Extract structured requirements, connect each result to its source and flag contradictions for human review.',

    detailLabel: 'Try the interactive document reader',

    steps: [

      [
        'Read',
        'A fictional tender brief supplies the source material.'
      ],

      [
        'Extract',
        'The scripted preview lists requirements with their references.'
      ],

      [
        'Verify',
        'Conflicting retention requirements are highlighted.'
      ],

      [
        'Review',
        'A human must clarify the contradiction before approval.'
      ],

    ],

    scene: (step) => readerScene(step),

  },

  ANALYTICS_SHOWCASE,

];

/* =========================================
   SINGLE-OPEN ACCORDION CONTROLLER
   ========================================= */

let activeInteractive = null;
let requestedInteractive = null;
let changingInteractive = false;

async function syncInteractiveAccordion() {

  if (changingInteractive) return;

  changingInteractive = true;

  try {

    while (activeInteractive !== requestedInteractive) {

      // Close the currently open demo completely first.

      if (activeInteractive) {

        await activeInteractive.setOpen(false);

        activeInteractive = null;

      } else if (requestedInteractive) {

        const next = requestedInteractive;

        activeInteractive = next;

        await next.setOpen(true);

      }

    }

  } finally {

    changingInteractive = false;

  }

}

function requestInteractive(controller) {

  requestedInteractive =
    requestedInteractive === controller
      ? null
      : controller;

  void syncInteractiveAccordion();

}

/* =========================================
   SHOWCASE ENGINE
   ========================================= */

function mount(config) {

  const article = $(config.select);

  const grid = article && $('.demo-grid', article);

  if (!grid || article.classList.contains('has-showcase')) {
    return;
  }

  const headingId = 'showcase-' + config.id + '-title';

  const title = el('h3', {
    id: headingId,
    class: 'sc-heading'
  }, config.title);

  const copy = el('div', { class: 'sc-copy' },

    text(
      'p',
      'demo-tag',
      config.industry + ' · Product Demo'
    ),

    title,

    text('p', 'sc-description', config.text),

  );

  const visual = el('div', {
    class: 'sc-visual'
  });

  const caption = el('p', {
    class: 'sc-caption',
    'aria-live': 'off'
  });

  const timeline = el('div', {
    class: 'sc-timeline',
    role: 'group',
    'aria-label': 'Preview steps',
  });

  const play = el('button', {
    class: 'sc-play',
    type: 'button',
  }, 'Play preview');

  const counter = el('span', {
    class: 'sc-counter'
  });

  const controls = el('div', {
    class: 'sc-controls'
  }, play, counter);

  const panel = el('div', {
    class: 'sc-panel',
    'aria-label': config.industry + ' workflow preview',
  },

    visual,
    timeline,
    caption,
    controls

  );

  const showcase = el('div', {
    class: 'wrap sc-showcase'
  }, copy, panel);

  const details = el('details', {
    class: 'sc-details'
  },

    el('summary', {}, config.detailLabel),

  );

  /* =========================================
   PLAYBACK STATE
   ========================================= */

let index = 0;
let playing = false;
let interacted = false;
let seen = false;

let visible = !('IntersectionObserver' in window);

let frame = 0;
let elapsed = 0;
let lastTick = null;

const duration = 3000;

/* =========================================
   MANUAL STEP CONTROLS
   ========================================= */

const stepButtons = config.steps.map(([label], i) =>
  el('button', {

    type: 'button',

    class: 'sc-step',

    'aria-label': 'Step ' + (i + 1) + ': ' + label,

    onclick: () => {

      interacted = true;
      playing = false;

      schedule();
      show(i);

    },

  }, label)
);

timeline.append(...stepButtons);

/* =========================================
   PLAYBACK CONTROLS
   ========================================= */

function updateControl() {

  play.textContent = playing

    ? 'Pause preview'

    : elapsed > 0

      ? 'Resume preview'

      : 'Play preview';

  counter.textContent =
    (index + 1) + ' / ' + config.steps.length;

}

/* =========================================
   PROGRESS BAR
   ========================================= */

function updateProgress() {

  const progress = Math.min(elapsed / duration, 1);

  stepButtons[index].style.setProperty(
    '--sc-step-progress',
    progress
  );

}

/* =========================================
   RENDER CURRENT STEP
   ========================================= */

function show(i) {

  index = i;
  elapsed = 0;

  const nextScene = config.scene(i, grid);
const currentScene = $('.sc-scene', visual);

if (!currentScene) {

  // Initial render only.
  visual.replaceChildren(nextScene);

} else {

  // Update the header status without rebuilding the header.
  const currentStatus = $('.sc-product-head .sc-status', currentScene);
  const nextStatus = $('.sc-product-head .sc-status', nextScene);

  if (currentStatus && nextStatus) {
    currentStatus.textContent = nextStatus.textContent;
    currentStatus.className = nextStatus.className;
  }

  // Replace only the two-column demonstration content.
  const currentContent = $('.sc-two', currentScene);
  const nextContent = $('.sc-two', nextScene);

  if (currentContent && nextContent) {
    currentContent.replaceWith(nextContent);
  }

  // Update logistics distribution labels without
  // rebuilding the surrounding chart.
  const currentLabels = $('.sc-bar-labels', currentScene);
  const nextLabels = $('.sc-bar-labels', nextScene);

  if (
    currentLabels &&
    nextLabels &&
    currentLabels.textContent !== nextLabels.textContent
  ) {
    currentLabels.replaceChildren(...nextLabels.childNodes);
  }

}

  caption.textContent = config.steps[i][1];

  stepButtons.forEach((button, n) => {

    button.classList.toggle('sc-complete', n < i);

    button.style.setProperty(
      '--sc-step-progress',
      n < i ? '1' : '0'
    );

    if (n === i) {

      button.setAttribute('aria-current', 'step');

    } else {

      button.removeAttribute('aria-current');

    }

  });

  updateControl();

}

/* =========================================
   FRAME-BASED PROGRESS ANIMATION
   ========================================= */

function tick(now) {

  frame = 0;

  if (!playing || !visible || document.hidden) {

    lastTick = null;

    return;

  }

  if (lastTick !== null) {

    elapsed += now - lastTick;

  }

  lastTick = now;

  if (elapsed >= duration) {

    // Automatically loop back after the final step.
    show((index + 1) % config.steps.length);

  } else {

    updateProgress();

  }

  frame = requestAnimationFrame(tick);

}

/* =========================================
   START OR SUSPEND PLAYBACK
   ========================================= */

function schedule() {

  cancelAnimationFrame(frame);

  frame = 0;
  lastTick = null;

  if (!playing || !visible || document.hidden) {
    return;
  }

  frame = requestAnimationFrame(tick);

}

/* =========================================
   PLAY, PAUSE AND RESUME
   ========================================= */

play.addEventListener('click', () => {

  interacted = true;

  playing = !playing;

  schedule();

  updateControl();

});

  /* =========================================
     PRESERVE ORIGINAL INTERACTIVE DEMO
     ========================================= */

  // The preview never presses the original demo's
  // buttons, modifies visitor inputs, sends an
  // enquiry or steals keyboard focus.

  show(0);

  // Preserve the original enquiry button
  // and its existing event listener.

  const enquiry = $('.demo-copy [data-interest]', grid);

  if (enquiry) {
    copy.append(enquiry);
  }

  article.insertBefore(showcase, grid);

  article.insertBefore(details, grid);

  const detailContent = el('div', {
    class: 'sc-details-content'
    });

    detailContent.append(grid);

    details.append(detailContent);

  article.classList.add('has-showcase');

  article.setAttribute('aria-labelledby', headingId);

  /* Smooth opening and closing animation */

/* =========================================
   SMOOTH ACCORDION OPENING AND CLOSING
   ========================================= */

const summary = $('summary', details);

const accordionController = {

  async setOpen(shouldOpen) {

    if (details.open === shouldOpen) {
      return;
    }

    // Accessible fallback without animation.

    if (
      reduced ||
      typeof detailContent.animate !== 'function'
    ) {

      details.open = shouldOpen;

      return;

    }

    const startHeight = details.open
      ? detailContent.getBoundingClientRect().height
      : 0;

    if (shouldOpen) {

      details.open = true;

    }

    const endHeight = shouldOpen
      ? detailContent.scrollHeight
      : 0;

    detailContent.classList.add('sc-details-animating');

    let animation;

    try {

      animation = detailContent.animate(

        [
          {
            height: startHeight + 'px',
            opacity: shouldOpen ? 0 : 1
          },
          {
            height: endHeight + 'px',
            opacity: shouldOpen ? 1 : 0
          }
        ],

        {
          duration: 550,
          easing: 'cubic-bezier(.2, .8, .2, 1)',
          fill: 'both'
        }

      );

      await animation.finished;

    } catch (error) {

      // Fall back to the final open or closed state.

    } finally {

      details.open = shouldOpen;

      if (animation) {
        animation.cancel();
      }

      detailContent.classList.remove(
        'sc-details-animating'
      );

    }

  }

};

summary.addEventListener('click', (event) => {

  event.preventDefault();

  requestInteractive(accordionController);

});

let expanded = details.open;
let detailAnimation = null;

summary.addEventListener('click', (event) => {

  // Preserve native behaviour for reduced-motion users.
  if (reduced || typeof detailContent.animate !== 'function') {
    return;
  }

  event.preventDefault();

  const startHeight = details.open
    ? detailContent.getBoundingClientRect().height
    : 0;

  const startOpacity = details.open
    ? Number(getComputedStyle(detailContent).opacity)
    : 0;

  if (detailAnimation) {
    detailAnimation.cancel();
  }

  expanded = !expanded;

  if (expanded) {
    details.open = true;
  }

  const endHeight = expanded
    ? detailContent.scrollHeight
    : 0;

  detailContent.classList.add('sc-details-animating');

  const animation = detailContent.animate(

    [
      {
        height: `${startHeight}px`,
        opacity: startOpacity
      },
      {
        height: `${endHeight}px`,
        opacity: expanded ? 1 : 0
      }
    ],

    {
      duration: 550,
      easing: 'cubic-bezier(.2, .8, .2, 1)',
      fill: 'both'
    }

  );

  detailAnimation = animation;

  animation.onfinish = () => {

    if (detailAnimation !== animation) {
      return;
    }

    if (!expanded) {
      details.open = false;
    }

    animation.cancel();

    detailAnimation = null;

    detailContent.classList.remove('sc-details-animating');

  };

});


  /* =========================================
     SCROLL-TRIGGERED AUTOPLAY
     ========================================= */

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(

      ([entry]) => {

        visible = entry.isIntersecting;

        if (visible && !seen) {

          seen = true;

          if (!interacted && !reduced) {

            playing = true;

            updateControl();

          }

        }

        schedule();

      },

      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.18
      }

    );

    observer.observe(panel);

  }

  // Suspend playback when the browser tab is inactive.

  document.addEventListener(
    'visibilitychange',
    schedule
  );

}

/* =========================================
   INITIALISE ALL SHOWCASES
   ========================================= */

export function initShowcase() {

  SHOWCASES.forEach(config => {

    try {

      mount(config);

    } catch (error) {

      console.error(
        'Showcase ' + config.id + ' failed',
        error
      );

    }

  });

}
