/**
 * Lucid Clay — container-anchored, action-driven spotlight guidance.
 *
 * Initialise AFTER initShowcase() and the individual demo initialisers.
 *
 * No changes to preview playback, accordion behaviour or demo data.
 */

const DEMOS = [
  { id: 'portal', selector: '#portal', total: 5, resolve: portal },
  { id: 'crm', selector: '#crm-dashboard', total: 5, resolve: crm },
  { id: 'reader', selector: '#reader', total: 4, resolve: reader },
  { id: 'bi', selector: '#bi-dashboard', total: 4, resolve: analytics },
];

/* =========================================
   UTILITIES
   ========================================= */

const node = (tag, className, text = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

const find = (root, selector) =>
  root.querySelector(selector);

const usable = element =>
  element &&
  !element.matches(':disabled, [aria-disabled="true"]') &&
  !element.closest('[hidden]');

const action = (root, selector) =>
  [...root.querySelectorAll(selector)].find(usable) || null;

const step = (
  number,
  title,
  text,
  target = null,
  context = null,
  extra = {}
) => ({
  number,
  title,
  text,
  target,
  context,
  ...extra,
});

const finished = (number, text) =>
  step(
    number,
    'Workflow complete',
    text,
    null,
    null,
    { done: true }
  );

/* =========================================
   PUBLIC-SECTOR SERVICE PORTAL
   ========================================= */

function portal(root) {

  const applicant = action(
    root,
    '[data-actions="applicant"] button.btn'
  );

  const officer = action(
    root,
    '[data-actions="officer"] button.btn'
  );

  switch (root.dataset.state) {

    case 'draft':

      return step(
        1,
        'Submit the application',
        'Start as the applicant. Submit the prepared permit application.',
        applicant
      );

    case 'submitted':

      return step(
        2,
        'Open the case',
        'Switch to the case officer. Open the application that just arrived.',
        officer
      );

    case 'review':
    case 'blocked':

      return step(
        3,
        'Request the missing evidence',
        'Insurance is required. Ask the applicant for the certificate before approving.',
        officer
      );

    case 'requested':

      return step(
        4,
        'Supply the certificate',
        'Return to the applicant and add the sample insurance certificate.',
        applicant
      );

    case 'complete':

      return step(
        5,
        'Approve the permit',
        'The required evidence is now on file. Approve the application as the officer.',
        officer
      );

    case 'approved':

      return finished(
        5,
        'Both desks share the same record, and every decision is retained in the audit trail.'
      );

    default:

      return null;

  }

}

/* =========================================
   AI DOCUMENT INTELLIGENCE
   ========================================= */

function reader(root, state) {

  const run = action(
    root,
    '[data-run]'
  );

  const conflict = find(
    root,
    '[data-id="keep"]'
  );

  switch (root.dataset.phase) {

    case 'idle':

      return step(
        1,
        'Read the document',
        'Extract the requirements from the sample tender and link them to their sources.',
        run
      );

    case 'reading':

      return step(
        1,
        'Extracting requirements',
        'Watch the requirements appear as the document is processed.'
      );

    case 'waiting':

      if (
        !state.sourceSeen &&
        !conflict?.classList.contains('is-focus')
      ) {

        return step(
          2,
          'Verify the conflicting sources',
          'Select the retention requirement to reveal its two contradictory clauses.',
          action(root, '[data-id="keep"] .source')
        );

      }

      return step(
        3,
        'Resolve the contradiction',
        'Choose a retention period or ask the Archive for clarification.',
        find(root, '[data-id="keep"] fieldset')
      );

    case 'ready':

      return step(
        4,
        'Approve the requirements',
        'Your decision has been recorded. Approve the reviewed requirements.',
        run
      );

    case 'done':

      return finished(
        4,
        'The requirements are approved, with the human decision kept on record.'
      );

    default:

      return null;

  }

}

/* =========================================
   INTELLIGENT CRM

   Progress is monotonic.
   Exploring another tab never restarts a step.
   ========================================= */

function crm(root, state) {

  const tab = label =>
    [...root.querySelectorAll('.crm-tab')]
      .find(
        button =>
          usable(button) &&
          button.textContent.trim() === label
      );

  const activeTab = find(
    root,
    '.crm-tab.is-active'
  )?.textContent.trim();

  const lead =
    action(root, '.crm-queue-item') ||
    action(root, '.crm-contact.is-selected') ||
    action(root, '.crm-contact');

  const stage = action(
    root,
    '#crm-stage-select'
  );

  const generate = action(
    root,
    '.crm-generate'
  );

  const draft = find(
    root,
    '.crm-draft-text'
  );

  const log = action(
    root,
    '.crm-tab-body .crm-actions .crm-primary'
  );

  const overview = action(
    root,
    '.crm-next .crm-primary'
  );

  /* =========================================
     VERIFY SUCCESSFULLY LOGGED CRM ACTIVITY
     ========================================= */

  const loggedActivity = [

    ...root.querySelectorAll('.crm-activity li p')

  ].some(p =>

    /^(Follow-up|Handover note) logged:/i.test(
      p.textContent.trim()
    )

  );

  if (loggedActivity) {

    state.crmLogged = true;

  }

  /* =========================================
     FORWARD-ONLY WORKFLOW PROGRESSION
     ========================================= */

  if (state.crmSelected) {

    state.crmStep = Math.max(
      state.crmStep,
      2
    );

  }

  if (activeTab === 'Follow-up') {

    state.crmStep = Math.max(
      state.crmStep,
      3
    );

  }

  if (draft?.value.trim()) {

    state.crmStep = Math.max(
      state.crmStep,
      4
    );

  }

  if (state.crmLogged) {

    state.crmStep = Math.max(
      state.crmStep,
      5
    );

  }

  /* Completed workflow */

  if (state.crmDone) {

    return finished(
      5,
      'You have prioritised a lead, prepared and logged a response, and updated its pipeline stage.'
    );

  }

  /* Respect existing CRM interaction limits */

  if (

    find(root, '.crm-limit-reached') ||

    find(root, '#crm-stage-select')?.disabled

  ) {

    return step(
      state.crmStep,
      'Demo limit reached',
      'Reset the sample workspace to restore the available operations.',
      action(root, '.crm-reset')
    );

  }

  /* Handle empty or filtered workspaces */

  if (!find(root, '.crm-tab')) {

    return step(
      state.crmStep,
      'Choose a sample lead',
      'Select a priority lead or clear the search and filters to continue.',
      lead ||

      action(
        root,
        '[aria-label="Search leads"], [aria-label="Filter leads by stage"]'
      )

    );

  }

  /* Step 5: Update pipeline */

  if (state.crmStep >= 5) {

    return step(
      5,
      'Update the sales pipeline',
      'Change the current lead to another stage, such as Meeting booked. Watch the pipeline and forecast update.',
      stage
    );

  }

  /* Step 4: Review and log response */

  if (state.crmStep === 4) {

    if (log && draft?.value.trim()) {

      return step(
        4,
        'Review and log the response',
        'Review or edit the draft, then log the response. Nothing is sent to a real customer.',
        log,
        draft
      );

    }

    // Switching tabs or clearing a draft must not restart the tour.

    return step(
      4,
      'Finish the response',

      generate

        ? 'Prepare a draft before logging the response.'

        : 'Return to Follow-up to review and log a response.',

      generate || tab('Follow-up')
    );

  }

  /* Step 3: Prepare response */

  if (state.crmStep === 3) {

    return step(
      3,
      'Prepare a response',
      'Prepare a draft for human review. You can choose a response tone first.',
      generate || tab('Follow-up')
    );

  }

  /* Step 2: Review lead intelligence */

  if (state.crmStep === 2) {

    return step(
      2,
      'Review the lead intelligence',
      'Read the scoring signals and open the suggested next action.',

      overview ||

      tab('Overview') ||

      tab('Follow-up'),

      find(root, '.crm-intelligence')
    );

  }

  /* Step 1: Choose a lead */

  return step(
    1,
    'Choose a priority lead',
    'Select a lead from the priority queue or inbox to inspect its enquiry and score.',
    lead
  );

}

/* =========================================
   CONVERSATIONAL BUSINESS INTELLIGENCE
   ========================================= */

function analytics(root, state) {

  const asked = Boolean(
    find(root, '.bi-conversation .bi-user-message')
  );

  const sources = find(
    root,
    '#bi-sources'
  );

  const sourcesOpen =
    sources && !sources.hidden;

  const question = action(
    root,
    '.bi-question-chip'
  );

  const chart = action(
    root,
    '.bi-plot button.bi-chart-item'
  );

  const inspect = action(
    root,
    '[aria-controls="bi-sources"]'
  );

  if (state.biDone) {

    return finished(
      4,
      'You have analysed a business question, inspected its underlying records and changed the calculation scope.'
    );

  }

  if (!asked) {

    return step(
      1,
      'Ask a business question',

      question

        ? 'Choose one of the suggested questions to analyse the sample sales data.'

        : 'Reset the sample workspace to restore the available questions.',

      question || action(root, '.bi-reset')
    );

  }

  if (!state.biInspected && !sourcesOpen) {

    return step(
      2,
      'Trace the result',

      chart

        ? 'Select a value in the chart to reveal the source records behind it.'

        : 'Inspect the source records used for this calculation.',

      chart || inspect
    );

  }

  if (!state.biInspected && sourcesOpen) {

    return step(
      3,
      'Inspect the source records',
      'Check the sales records behind the result. Select Continue when you are ready.',
      sources,
      null,
      { continue: true }
    );

  }

  return step(
    4,
    'Change the analysis scope',
    'Choose a region, period or product category. The calculation updates without consuming another question.',
    action(root, '.bi-filterbar select'),
    sourcesOpen ? sources : null
  );

}

/* =========================================
   GUIDANCE STATE
   ========================================= */

function freshState() {

  return {

    sourceSeen: false,

    crmSelected: false,

    crmLogged: false,

    crmDone: false,

    crmStep: 1,

    biInspected: false,

    biDone: false,

    lastStep: 1,

  };

}

/* =========================================
   SPOTLIGHT GEOMETRY
   ========================================= */

const rect = (left, top, right, bottom) => ({

  left,

  top,

  right,

  bottom,

  width: Math.max(0, right - left),

  height: Math.max(0, bottom - top),

});

const readRect = element => {

  const r = element.getBoundingClientRect();

  return rect(

    r.left,

    r.top,

    r.right,

    r.bottom

  );

};

const area = r =>
  r ? r.width * r.height : 0;

const clamp = (n, min, max) =>
  Math.max(min, Math.min(n, max));

/* =========================================
   RECTANGLE INTERSECTIONS
   ========================================= */

function intersection(a, b) {

  if (!a || !b) return null;

  const r = rect(

    Math.max(a.left, b.left),

    Math.max(a.top, b.top),

    Math.min(a.right, b.right),

    Math.min(a.bottom, b.bottom)

  );

  return area(r) > 0 ? r : null;

}

function expand(r, padding) {

  return rect(

    r.left - padding,

    r.top - padding,

    r.right + padding,

    r.bottom + padding

  );

}

/* =========================================
   CONTAINER-RELATIVE SPOTLIGHT OPENING

   Uses the entire demo coordinate space.
   Ignores page-level scrolling.
   ========================================= */

function openingFor(target, bounds, origin, root) {

  if (!target?.isConnected || !bounds) return null;

  const targetRect = readRect(target);

  if (!area(targetRect)) return null;

  let visible = intersection(

    expand(targetRect, 6),

    rect(

      origin.left,

      origin.top,

      origin.left + bounds.width,

      origin.top + bounds.height

    )

  );

  /* Respect internal clipping only */

  for (

    let parent = target.parentElement;

    parent &&
    parent !== root &&
    visible;

    parent = parent.parentElement

  ) {

    const style = getComputedStyle(parent);

    const clipsX =

      /hidden|clip|auto|scroll|overlay/.test(
        style.overflowX
      );

    const clipsY =

      /hidden|clip|auto|scroll|overlay/.test(
        style.overflowY
      );

    if (!clipsX && !clipsY) continue;

    const b = readRect(parent);

    const left =
      b.left + parent.clientLeft;

    const top =
      b.top + parent.clientTop;

    visible = intersection(

      visible,

      rect(

        clipsX
          ? left
          : visible.left,

        clipsY
          ? top
          : visible.top,

        clipsX
          ? left + parent.clientWidth
          : visible.right,

        clipsY
          ? top + parent.clientHeight
          : visible.bottom

      )

    );

  }

  if (

    !visible ||

    visible.width < 6 ||

    visible.height < 6

  ) {

    return null;

  }

  return rect(

    visible.left - origin.left,

    visible.top - origin.top,

    visible.right - origin.left,

    visible.bottom - origin.top

  );

}

/* =========================================
   STATIC GRAY OVERLAY GEOMETRY

   Non-overlapping panes prevent dark seams.
   ========================================= */

function subtract(pane, hole) {

  const hit = intersection(pane, hole);

  if (!hit) return [pane];

  return [

    rect(
      pane.left,
      pane.top,
      pane.right,
      hit.top
    ),

    rect(
      pane.left,
      hit.bottom,
      pane.right,
      pane.bottom
    ),

    rect(
      pane.left,
      hit.top,
      hit.left,
      hit.bottom
    ),

    rect(
      hit.right,
      hit.top,
      pane.right,
      hit.bottom
    ),

  ].filter(r => area(r) > 0);

}

function shadePieces(bounds, holes) {

  return holes.reduce(

    (pieces, hole) =>
      pieces.flatMap(
        piece => subtract(piece, hole)
      ),

    [bounds]

  );

}

/* =========================================
   IDEMPOTENT DOM UPDATES

   Avoid writing unchanged properties.
   ========================================= */

function writeStyle(element, name, value) {

  if (element.style[name] !== value) {

    element.style[name] = value;

  }

}

function setHidden(element, hidden) {

  if (element.hidden !== hidden) {

    element.hidden = hidden;

  }

}

function placeBox(element, box) {

  writeStyle(
    element,
    'left',
    box.left + 'px'
  );

  writeStyle(
    element,
    'top',
    box.top + 'px'
  );

  writeStyle(
    element,
    'width',
    box.width + 'px'
  );

  writeStyle(
    element,
    'height',
    box.height + 'px'
  );

}

/* =========================================
   CONTAINER-RELATIVE TOOLTIP POSITIONING
   ========================================= */

function positionPopover(
  anchor,
  size,
  screen,
  bounds,
  other
) {

  const margin = 10;

  const gap = 12;

  const w = size.width;

  const h = size.height;

  const safe = rect(

    screen.left + margin,

    screen.top + margin,

    screen.right - margin,

    screen.bottom - margin

  );

  const maxX = Math.max(

    safe.left,

    safe.right - w

  );

  const maxY = Math.max(

    safe.top,

    safe.bottom - h

  );

  const make = (x, y, side) => {

    const left = clamp(

      x,

      safe.left,

      maxX

    );

    const top = clamp(

      y,

      safe.top,

      maxY

    );

    return {

      left,

      top,

      side,

      box: rect(

        left,

        top,

        left + w,

        top + h

      ),

    };

  };

  /* Fallback when the target is unavailable */

  if (!anchor) {

    return make(

      bounds.right - w - margin,

      bounds.top + margin,

      'none'

    );

  }

  const x =
    (anchor.left + anchor.right) / 2;

  const y =
    (anchor.top + anchor.bottom) / 2;

  /* Test all four available sides */

  const candidates = [

    make(
      anchor.right + gap,
      y - h / 2,
      'right'
    ),

    make(
      anchor.left - w - gap,
      y - h / 2,
      'left'
    ),

    make(
      x - w / 2,
      anchor.bottom + gap,
      'below'
    ),

    make(
      x - w / 2,
      anchor.top - h - gap,
      'above'
    ),

  ];

  /* Penalise overlapping the highlighted controls */

  function score(candidate) {

    const c = candidate.box;

    const primaryOverlap = area(

      intersection(

        c,

        expand(anchor, gap / 2)

      )

    );

    const secondaryOverlap = area(

      intersection(c, other)

    );

    const insideDemo = area(

      intersection(c, bounds)

    );

    return (

      primaryOverlap * 100 +

      secondaryOverlap * 3 -

      insideDemo * .05

    );

  }

  candidates.sort(

    (a, b) => score(a) - score(b)

  );

  const best = candidates[0];

  const b = best.box;

  /* Remove inaccurate tooltip arrows */

  if (

    (
      best.side === 'right' &&
      b.left < anchor.right + 5
    ) ||

    (
      best.side === 'left' &&
      b.right > anchor.left - 5
    ) ||

    (
      best.side === 'below' &&
      b.top < anchor.bottom + 5
    ) ||

    (
      best.side === 'above' &&
      b.bottom > anchor.top - 5
    )

  ) {

    best.side = 'none';

  }

  return best;

}

/* =========================================
   GUIDANCE ENGINE
   ========================================= */

function mount(config) {

  const root = document.querySelector(
    config.selector
  );

  const details = root?.closest(
    '.sc-details'
  );

  if (

    !root ||

    !details ||

    details.dataset.lcGuideReady

  ) {

    return;

  }

  details.dataset.lcGuideReady = 'true';

  /* =========================================
     SESSION PREFERENCES
     ========================================= */

  const key =

    'lucid-clay:guide:' +

    config.id +

    ':dismissed';

  let enabled = true;

  try {

    enabled =
      sessionStorage.getItem(key) !== '1';

  } catch {}

  let state = freshState();

  let current = null;

  let highlighted = null;

  let frame = 0;

  let geometryFrame = 0;

  let lastAnchor = null;

  /* =========================================
     ATTACH SPOTLIGHT TO THE DEMO CONTAINER

     Absolute positioning, never viewport fixed.
     ========================================= */

  if (getComputedStyle(root).position === 'static') {

    root.classList.add(
      'lc-spotlight-host'
    );

  }

  const layer = node(

    'div',

    'lc-spotlight'

  );

  layer.hidden = true;

  const shades = node(

    'div',

    'lc-spotlight-shades'

  );

  shades.setAttribute(

    'aria-hidden',

    'true'

  );

  const rings = node(

    'div',

    'lc-spotlight-rings'

  );

  rings.setAttribute(

    'aria-hidden',

    'true'

  );

  /* =========================================
     TOOLTIP CONTAINER
     ========================================= */

  const popover = node(

    'aside',

    'lc-spotlight-popover'

  );

  popover.setAttribute(

    'aria-label',

    'Interactive demo guidance'

  );

  const panel = node(

    'div',

    'lc-spotlight-panel'

  );

  panel.id =

    'lc-spotlight-' +

    config.id +

    '-panel';

  /* =========================================
     TOOLTIP HEADER
     ========================================= */

  const top = node(

    'div',

    'lc-spotlight-top'

  );

  const progress = node(

    'p',

    'lc-spotlight-progress'

  );

  const skip = node(

    'button',

    'lc-spotlight-skip',

    'Skip'

  );

  skip.type = 'button';

  skip.setAttribute(

    'aria-label',

    'Skip guidance'

  );

  top.append(

    progress,

    skip

  );

  /* =========================================
     TOOLTIP MESSAGE
     ========================================= */

  const message = node(

    'div',

    'lc-spotlight-message'

  );

  message.setAttribute(

    'role',

    'status'

  );

  message.setAttribute(

    'aria-live',

    'polite'

  );

  message.setAttribute(

    'aria-atomic',

    'true'

  );

  const title = node(

    'p',

    'lc-spotlight-title'

  );

  const description = node(

    'p',

    'lc-spotlight-description'

  );

  description.id =

    'lc-spotlight-' +

    config.id +

    '-description';

  message.append(

    title,

    description

  );

  /* =========================================
     TOOLTIP ACTIONS
     ========================================= */

  const actions = node(

    'div',

    'lc-spotlight-actions'

  );

  const locate = node(

    'button',

    'lc-spotlight-locate',

    'Show me'

  );

  locate.type = 'button';

  const next = node(

    'button',

    'lc-spotlight-next',

    'Continue'

  );

  next.type = 'button';

  actions.append(

    locate,

    next

  );

  panel.append(

    top,

    message,

    actions

  );

  /* =========================================
     RESUME GUIDANCE
     ========================================= */

  const resume = node(

    'button',

    'lc-spotlight-resume',

    'Show guidance'

  );

  resume.type = 'button';

  resume.setAttribute(

    'aria-controls',

    panel.id

  );

  resume.setAttribute(

    'aria-expanded',

    'false'

  );

  popover.append(

    panel,

    resume

  );

  layer.append(

    shades,

    rings,

    popover

  );

  // Important: attach to the actual interactive demo.
  // Not document.body.

  root.append(layer);

  /* =========================================
     REUSE THE GRAY OVERLAY PANES
     ========================================= */

  const shadePool = [];

  const ringPool = [];

  function paint(
    pool,
    parent,
    className,
    boxes
  ) {

    boxes.forEach((box, i) => {

      if (!pool[i]) {

        pool[i] = node(

          'div',

          className

        );

        parent.append(pool[i]);

      }

      setHidden(

        pool[i],

        false

      );

      placeBox(

        pool[i],

        box

      );

    });

    pool.slice(boxes.length)
      .forEach(element => {

        setHidden(element, true);

      });

  }

  function clearShades() {

    paint(

      shadePool,

      shades,

      'lc-spotlight-shade',

      []

    );

    paint(

      ringPool,

      rings,

      'lc-spotlight-ring',

      []

    );

  }

  /* =========================================
     EFFICIENT TEXT UPDATES
     ========================================= */

  function setText(element, value) {

    if (element.textContent !== value) {

      element.textContent = value;

    }

  }

  /* =========================================
     ACCESSIBLE CONTROL DESCRIPTIONS
     ========================================= */

  function describe(target, add) {

    if (!target) return;

    const list = (

      target.getAttribute('aria-describedby') || ''

    )
      .split(/\s+/)
      .filter(Boolean)
      .filter(id => id !== description.id);

    if (add) {

      list.push(description.id);

    }

    if (list.length) {

      target.setAttribute(

        'aria-describedby',

        list.join(' ')

      );

    } else {

      target.removeAttribute(

        'aria-describedby'

      );

    }

  }

  /* =========================================
     MARK THE CURRENT TARGET
     ========================================= */

  function mark(target) {

    if (highlighted === target) return;

    highlighted?.removeAttribute(

      'data-lc-guide-target'

    );

    describe(

      highlighted,

      false

    );

    highlighted = target;

    if (highlighted) {

      highlighted.setAttribute(

        'data-lc-guide-target',

        ''

      );

      describe(

        highlighted,

        true

      );

    }

  }

  /* =========================================
     HIDE THE COMPLETE GUIDANCE LAYER
     ========================================= */

  function hide() {

    setHidden(

      layer,

      true

    );

    clearShades();

  }

  /* =========================================
     RENDER STATIC CONTAINER GEOMETRY
     ========================================= */

  function paintGeometry() {

    geometryFrame = 0;

    if (

      !details.open ||

      (enabled && !current)

    ) {

      hide();

      return;

    }

    setHidden(

      layer,

      false

    );

    const origin = readRect(layer);

    const bounds = rect(

      0,

      0,

      layer.clientWidth,

      layer.clientHeight

    );

    if (

      bounds.height < 20 ||

      bounds.width < 20

    ) {

      hide();

      return;

    }

    /* Identify the primary spotlight */

    const primary =

      enabled &&

      current &&

      !current.done

        ? openingFor(

            current.target,

            bounds,

            origin,

            root

          )

        : null;

    /* Optional supporting information spotlight */

    const secondary = primary

      ? openingFor(

          current.context,

          bounds,

          origin,

          root

        )

      : null;

    if (primary) {

      lastAnchor = primary;

    }

    const holes = primary

      ? [

          primary,

          ...(secondary ? [secondary] : [])

        ]

      : [];

    /* =========================================
       STATIC GRAY AREA

       Spans the full container, even below
       the visible portion of the browser.

       No viewport clipping.
       No scrolling animation.
       No fading or pulsing.
       ========================================= */

    paint(

      shadePool,

      shades,

      'lc-spotlight-shade',

      holes.length

        ? shadePieces(bounds, holes)

        : []

    );

    paint(

      ringPool,

      rings,

      'lc-spotlight-ring',

      holes

    );

    /* Show additional controls only when necessary */

    if (enabled && current) {

      setHidden(

        locate,

        !current.target || Boolean(primary)

      );

      setHidden(

        actions,

        locate.hidden && next.hidden

      );

    }

    /* =========================================
       POSITION TOOLTIP WITHIN THE DEMO
       ========================================= */

    const size = readRect(popover);

    const anchor = enabled

  ? primary || intersection(lastAnchor, bounds)

  : null;

    const position = positionPopover(

      anchor,

      size,

      bounds,

      bounds,

      secondary

    );

    writeStyle(

      popover,

      'left',

      position.left + 'px'

    );

    writeStyle(

      popover,

      'top',

      position.top + 'px'

    );

    const side = primary

      ? position.side

      : 'none';

    if (popover.dataset.side !== side) {

      popover.dataset.side = side;

    }

    /* Align the tooltip arrow */

    if (

      primary &&

      side !== 'none'

    ) {

      const offset = /left|right/.test(side)

        ? (primary.top + primary.bottom) / 2 -
          position.top

        : (primary.left + primary.right) / 2 -
          position.left;

      const dimension = /left|right/.test(side)

        ? size.height

        : size.width;

      const arrow = clamp(

        offset,

        16,

        Math.max(16, dimension - 16)

      ) + 'px';

      if (

        popover.style.getPropertyValue(
          '--lc-arrow-offset'
        ) !== arrow

      ) {

        popover.style.setProperty(

          '--lc-arrow-offset',

          arrow

        );

      }

    }

  }

  /* =========================================
     GEOMETRY SCHEDULER
     ========================================= */

  function scheduleGeometry() {

    if (

      !details.open ||

      geometryFrame

    ) {

      return;

    }

    geometryFrame = requestAnimationFrame(

      paintGeometry

    );

  }

  /* =========================================
     SAFE RESIZE OBSERVER

     Observe only the actual demo container.
     Never observe the tooltip or gray panes.
     ========================================= */

  if ('ResizeObserver' in window) {

    const resize = new ResizeObserver(

      scheduleGeometry

    );

    resize.observe(root);

  }

  /* =========================================
     RENDER CURRENT WORKFLOW STEP
     ========================================= */

  function render() {

    frame = 0;

    /* Closed interactive demo */

    if (!details.open) {

      current = null;

      mark(null);

      hide();

      return;

    }

    /* Restore layer if a demo rebuilt its workspace */

    if (!root.contains(layer)) {

      root.append(layer);

    }

    /* Dismissed guidance */

    if (!enabled) {

      current = null;

      mark(null);

      setHidden(

        panel,

        true

      );

      setHidden(

        resume,

        false

      );

      popover.classList.add(

        'lc-spotlight-minimised'

      );

      resume.setAttribute(

        'aria-expanded',

        'false'

      );

      clearShades();

      paintGeometry();

      return;

    }

    /* Resolve the actual demonstration state */

    current = config.resolve(

      root,

      state

    );

    if (!current) {

      mark(null);

      hide();

      return;

    }

    state.lastStep = current.number;

    setHidden(

      panel,

      false

    );

    setHidden(

      resume,

      true

    );

    popover.classList.remove(

      'lc-spotlight-minimised'

    );

    /* Update the tooltip */

    setText(

      progress,

      current.done

        ? 'Complete'

        : 'Step ' +

          current.number +

          ' of ' +

          config.total

    );

    setText(

      title,

      current.title

    );

    setText(

      description,

      current.text

    );

    setText(

      skip,

      current.done

        ? 'Done'

        : 'Skip'

    );

    skip.setAttribute(

      'aria-label',

      current.done

        ? 'Dismiss completed guide'

        : 'Skip guidance'

    );

    setHidden(

      locate,

      !current.target

    );

    setHidden(

      next,

      !current.continue

    );

    setHidden(

      actions,

      locate.hidden && next.hidden

    );

    mark(current.target);

    paintGeometry();

  }

  /* =========================================
     UPDATE SCHEDULER
     ========================================= */

  function schedule() {

    if (frame) return;

    frame = requestAnimationFrame(

      render

    );

  }

  /* =========================================
     ENABLE / DISABLE GUIDANCE
     ========================================= */

  function setEnabled(value) {

    enabled = value;

    try {

      if (enabled) {

        sessionStorage.removeItem(key);

      } else {

        sessionStorage.setItem(

          key,

          '1'

        );

      }

    } catch {}

    render();

  }

  /* =========================================
     SKIP GUIDANCE
     ========================================= */

  skip.addEventListener('click', () => {

    setEnabled(false);

    if (!layer.hidden) {

      resume.focus({

        preventScroll: true,

      });

    }

  });

  /* =========================================
     RESTORE GUIDANCE
     ========================================= */

  resume.addEventListener('click', () => {

    setEnabled(true);

    if (!layer.hidden) {

      skip.focus({

        preventScroll: true,

      });

    }

  });

  /* =========================================
     KEYBOARD DISMISSAL
     ========================================= */

  popover.addEventListener('keydown', event => {

    if (

      event.key === 'Escape' &&

      enabled

    ) {

      event.preventDefault();

      setEnabled(false);

      if (!layer.hidden) {

        resume.focus({

          preventScroll: true,

        });

      }

    }

  });

  /* =========================================
     LOCATE THE REQUIRED CONTROL

     Only scrolls when the visitor explicitly
     clicks Show me.
     ========================================= */

  locate.addEventListener('click', () => {

    const target = current?.target;

    if (!target?.isConnected) return;

    const reduced = matchMedia(

      '(prefers-reduced-motion: reduce)'

    ).matches;

    target.scrollIntoView({

      block: 'center',

      inline: 'nearest',

      behavior: reduced

        ? 'auto'

        : 'smooth',

    });

    const focusable = target.matches(

      'button, input, select, textarea, a[href], [tabindex]'

    )

      ? target

      : action(

          target,

          'button, input, select, textarea, a[href], [tabindex="0"]'

        );

    focusable?.focus({

      preventScroll: true,

    });

    scheduleGeometry();

  });

  /* =========================================
     INFORMATIONAL CONTINUE BUTTON
     ========================================= */

  next.addEventListener('click', () => {

    if (

      config.id === 'bi' &&

      current?.continue

    ) {

      state.biInspected = true;

      render();

      (

        locate.hidden

          ? skip

          : locate

      ).focus({

        preventScroll: true,

      });

    }

  });

  /* =========================================
     TRACK ACTUAL USER INTERACTIONS

     Exclude the guide's own buttons to prevent
     an internal event feedback loop.
     ========================================= */

  root.addEventListener('click', event => {

    const button =

      event.target.closest?.('button');

    if (

      !button ||

      !root.contains(button) ||

      layer.contains(button) ||

      button.disabled

    ) {

      return;

    }

    /* Reset the guide only when the demo resets */

    if (

      button.matches(

        '[data-reset], .crm-reset, .bi-reset'

      )

    ) {

      state = freshState();

      lastAnchor = null;

    }

    /* Document reader source inspection */

    else if (

      config.id === 'reader' &&

      button.matches(

        '[data-id="keep"] .source'

      )

    ) {

      state.sourceSeen = true;

    }

    /* =========================================
       CRM FORWARD-ONLY ACTION TRACKING
       ========================================= */

    else if (config.id === 'crm') {

      if (

        button.matches(

          '.crm-contact, .crm-queue-item'

        )

      ) {

        state.crmSelected = true;

        state.crmStep = Math.max(

          state.crmStep,

          2

        );

      }

      if (

        button.matches(

          '.crm-next .crm-primary, .crm-generate, .crm-tab, .crm-tab-body .crm-actions .crm-primary'

        )

      ) {

        const wasLogging =

          button.matches(

            '.crm-tab-body .crm-actions .crm-primary'

          ) &&

          Boolean(

            find(

              root,

              '.crm-draft-text'

            )?.value.trim()

          );

        /* Wait until the actual CRM action has finished */

        queueMicrotask(() => {

          const active = find(

            root,

            '.crm-tab.is-active'

          )?.textContent.trim();

          if (active === 'Follow-up') {

            state.crmStep = Math.max(

              state.crmStep,

              3

            );

          }

          if (

            find(

              root,

              '.crm-draft-text'

            )?.value.trim()

          ) {

            state.crmStep = Math.max(

              state.crmStep,

              4

            );

          }

          /* Successful logging rebuilds the CRM in Activity view */

          if (

            wasLogging &&

            active === 'Activity' &&

            !button.isConnected

          ) {

            state.crmLogged = true;

            state.crmStep = 5;

          }

          schedule();

        });

      }

    }

    schedule();

  }, true);

  /* =========================================
     TRACK INPUT AND FILTER CHANGES
     ========================================= */

  root.addEventListener('change', event => {

    const target = event.target;

    if (layer.contains(target)) return;

    /* Verify that the CRM stage was successfully updated */

    if (

      config.id === 'crm' &&

      target.matches('#crm-stage-select') &&

      state.crmLogged

    ) {

      const requested = target.value;

      queueMicrotask(() => {

        const replacement = find(

          root,

          '#crm-stage-select'

        );

        if (

          replacement &&

          replacement !== target &&

          replacement.value === requested

        ) {

          state.crmDone = true;

        } else if (

          /Lead moved to/i.test(

            find(

              root,

              '.crm-notice'

            )?.textContent || ''

          )

        ) {

          state.crmDone = true;

        }

        schedule();

      });

    }

    /* Verify changed BI analysis scope */

    if (

      config.id === 'bi' &&

      target.matches('.bi-filterbar select') &&

      find(

        root,

        '.bi-conversation .bi-user-message'

      ) &&

      (

        state.biInspected ||

        find(root, '#bi-sources:not([hidden])')

      )

    ) {

      state.biInspected = true;

      state.biDone = true;

    }

    schedule();

  }, true);

  root.addEventListener('input', event => {

    if (!layer.contains(event.target)) {

      schedule();

    }

  });

  /* =========================================
     SAFE MUTATION OBSERVER

     Ignore changes made by the guide itself.
     This prevents repeated re-rendering caused
     by its own overlay updates.
     ========================================= */

  const observer = new MutationObserver(records => {

    const realChange = records.some(record => {

      /* Ignore every mutation inside the guidance layer */

      if (

        record.target === layer ||

        layer.contains(record.target)

      ) {

        return false;

      }

      /* Ignore our own overlay reattachment */

      if (

        record.type === 'childList' &&

        record.target === root

      ) {

        const changed = [

          ...record.addedNodes,

          ...record.removedNodes,

        ];

        if (

          changed.length &&

          changed.every(node => node === layer)

        ) {

          return !root.contains(layer);

        }

      }

      return true;

    });

    if (realChange) {

      schedule();

    }

  });

  observer.observe(root, {

    subtree: true,

    childList: true,

    attributes: true,

    attributeFilter: [

      'data-state',

      'data-phase',

      'disabled',

      'hidden',

      'aria-pressed',

    ],

  });

  /* =========================================
     RESPECT EXISTING ACCORDION BEHAVIOUR
     ========================================= */

  details.addEventListener(

    'toggle',

    schedule

  );

  details.addEventListener(

    'transitionend',

    scheduleGeometry

  );

  /* =========================================
     INTERNAL CONTAINER SCROLLING ONLY

     There is intentionally no window scroll
     listener. The gray area is physically
     attached to the demo container.
     ========================================= */

  root.addEventListener(

    'scroll',

    event => {

      if (!layer.contains(event.target)) {

        scheduleGeometry();

      }

    },

    {

      capture: true,

      passive: true,

    }

  );

  /* Recalculate only when screen dimensions change */

  window.addEventListener(

    'resize',

    scheduleGeometry,

    {

      passive: true,

    }

  );

  schedule();

}

/* =========================================
   INITIALISE ALL INTERACTIVE GUIDES
   ========================================= */

export function initGuide() {

  for (const config of DEMOS) {

    try {

      mount(config);

    } catch (error) {

      console.error(

        'Spotlight guide ' +

        config.id +

        ' failed',

        error

      );

    }

  }

}