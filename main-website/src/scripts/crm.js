import { $, el } from './dom.js';

import {
  createAvatar,
  allocateAvatar
} from './avatars.js';

/* =========================================
   LUCID CLAY — ADVANCED CRM
   Local demonstration. No API or email calls.
   ========================================= */

const LIMITS = Object.freeze({
  leads: 7,
  actions: 18
});

const STAGES = [
  'New',
  'Contacted',
  'Meeting booked',
  'Won'
];

const WEIGHTS = [0.2, 0.4, 0.7, 1];

const SEED = [
  {
    id: 'northstar',
    name: 'Maya Chen',
    avatar: 'maya-chen.webp',
    company: 'Northstar Studio',
    request: 'Needs a customer portal with a clear deadline. Wants an initial discussion this week.',
    value: 18000,
    stage: 'New',
    due: true,
    source: 'Website enquiry',
    activity: ['Enquiry received from website']
  },
  {
    id: 'meridian',
    name: 'Oliver Reed',
    avatar: 'oliver-reed.webp',
    company: 'Meridian Works',
    request: 'Repetitive customer onboarding and approvals need automation. Requested a proposal.',
    value: 12000,
    stage: 'Contacted',
    due: true,
    source: 'Referral',
    activity: [
      'Proposal requested',
      'Initial contact recorded'
    ]
  },
  {
    id: 'harbour',
    name: 'Aisha Malik',
    avatar: 'aisha-malik.webp',
    company: 'Harbour Retail',
    request: 'Connect customer records with order management and reduce manual data entry.',
    value: 24000,
    stage: 'Meeting booked',
    due: false,
    source: 'Direct enquiry',
    activity: [
      'Discovery meeting recorded',
      'Requirements received'
    ]
  },
  {
    id: 'atlas',
    name: 'Daniel Brooks',
    avatar: 'daniel-brooks.webp',
    company: 'Atlas Advisory',
    request: 'Replace manual weekly reporting with a single operational dashboard.',
    value: 8500,
    stage: 'Won',
    due: false,
    source: 'Referral',
    activity: [
      'Project marked as won',
      'Scope agreed'
    ]
  },
];

/* =========================================
   SHARED UTILITIES
   ========================================= */

const T = (tag, cls, content) =>
  el(tag, { class: cls }, String(content));

const B = (
  label,
  cls,
  fn,
  disabled = false,
  extra = {}
) => el(
  'button',
  {
    type: 'button',
    class: cls,
    disabled,
    onclick: fn,
    ...extra
  },
  label
);

const money = v =>
  Number(v).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

const initials = name =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(s => s[0])
    .join('')
    .toUpperCase();

const stageIndex = lead =>
  STAGES.indexOf(lead.stage);

const urgent = lead =>
  /\b(urgent|asap|this week|deadline|immediately|today)\b/i
    .test(lead.request);

const intent = lead =>
  /\b(proposal|discussion|meeting|call|budget|demo|quote|timeline)\b/i
    .test(lead.request);

/* =========================================
   INTELLIGENT ENQUIRY CLASSIFICATION
   ========================================= */

const need = lead => {

  const tests = [

    [/portal|website|web app/i,
      'customer portal'],

    [/onboard|approval|automat/i,
      'workflow automation'],

    [/integrat|connect|order management/i,
      'systems integration'],

    [/\bcrm\b|sales pipeline|customer record/i,
      'customer management'],

    [/report|dashboard|analytics/i,
      'reporting and analytics'],

    [/\bai\b|machine learning|document/i,
      'intelligent software'],

  ];

  return tests.find(
    ([pattern]) => pattern.test(lead.request)
  )?.[1] || 'software project';

};

/* =========================================
   INTELLIGENT LEAD SCORING
   ========================================= */

function assessment(lead) {

  if (lead.stage === 'Won') {

    return {
      score: 100,
      factors: [
        [100, 'Project confirmed won', true]
      ],
      label: 'Won'
    };

  }

  const factors = [

    [30, 'Qualified enquiry', true],

    [20, 'Time-sensitive request', urgent(lead)],

    [15, 'Clear buying intent', intent(lead)],

    [15, 'Estimated value of $10k+', lead.value >= 10000],

    [
      20,
      'Contact or meeting progressed',
      stageIndex(lead) > 0
    ],

  ];

  const score = factors.reduce(
    (sum, [points, , active]) =>
      sum + (active ? points : 0),
    0
  );

  return {

    score,

    factors,

    label:
      score >= 70
        ? 'High priority'
        : score >= 50
          ? 'Warm lead'
          : 'Developing'

  };

}

/* =========================================
   NEXT BEST ACTION ENGINE
   ========================================= */

function advice(lead) {

  if (lead.stage === 'Won') {

    return {

      title: 'Prepare the delivery handover',

      body: 'Confirm ownership, the agreed scope and the next milestone.',

      task: 'Prepare handover note'

    };

  }

  if (lead.stage === 'Meeting booked') {

    return {

      title: 'Prepare a focused discovery agenda',

      body: 'Confirm the current workflow, success criteria and any integration constraints before the meeting.',

      task: 'Draft meeting agenda'

    };

  }

  if (lead.stage === 'Contacted') {

    return {

      title: lead.due
        ? 'Follow up on the conversation'
        : 'Keep the conversation moving',

      body: 'Check outstanding questions and offer a clear next step without overloading the customer.',

      task: 'Draft follow-up'

    };

  }

  return {

    title: urgent(lead)
      ? 'Respond to this enquiry first'
      : 'Qualify the incoming enquiry',

    body: urgent(lead)
      ? 'The request has a time-sensitive signal. Acknowledge it and confirm the deadline before proposing a solution.'
      : 'Clarify objectives, existing systems and the preferred delivery timeline.',

    task: 'Draft first response'

  };

}

/* =========================================
   CONTEXTUAL RESPONSE GENERATOR
   ========================================= */

function makeDraft(lead, style) {

  const first = lead.name.trim().split(/\s+/)[0];

  const subject = need(lead);

  const body = [

    'Thank you for reaching out about your ' +
      subject +
      '. Could we arrange a short discussion to understand your current workflow, objectives and target timeline?',

    'I wanted to follow up on our conversation about ' +
      subject +
      '. Are there any outstanding questions or requirements we should address before agreeing the next step?',

    'Looking forward to our discussion about ' +
      subject +
      '. I suggest we review the current workflow, integration needs, success criteria and delivery milestones.',

    'Thank you for choosing Lucid Clay. We will confirm the scope, delivery owner and first milestone for your ' +
      subject +
      '.',

  ][stageIndex(lead)];

  const timing =
    urgent(lead) && lead.stage !== 'Won'
      ? ' Please let us know which deadline is most important.'
      : '';

  if (style === 'Concise') {

    return (
      'Hi ' + first + ',\n\n' +
      body +
      timing +
      '\n\nKind regards,\nLucid Clay'
    );

  }

  return (
    'Hi ' + first +
    ',\n\nI hope you are doing well.\n\n' +
    body +
    timing +
    '\n\nWe would be happy to identify a practical way forward together.' +
    '\n\nKind regards,\nLucid Clay'
  );

}

/* =========================================
   UI COMPONENTS
   ========================================= */

const pill = lead => T(
  'span',
  'crm-stage-pill crm-stage-' + stageIndex(lead),
  lead.stage
);

const scoreClass = score =>
  score >= 70
    ? 'crm-hot'
    : score >= 50
      ? 'crm-warm'
      : 'crm-developing';

function meter(value, max, cls = '') {

  return el(
    'span',
    {
      class: 'crm-meter ' + cls,
      'aria-hidden': 'true'
    },

    el('span', {
      style:
        '--crm-fill:' +
        Math.max(
          0,
          Math.min(100, value / max * 100)
        ) +
        '%'
    })

  );

}

function scoreRing(score) {

  return el(
    'div',
    {
      class: 'crm-score-ring ' + scoreClass(score),
      style: '--crm-score:' + score + '%',
      'aria-label': 'Lead score ' + score + ' out of 100'
    },

    el(
      'div',
      {},
      T('strong', '', score),
      T('span', '', '/ 100')
    )

  );

}

function makeOption(value, label = value) {

  return el('option', { value }, label);

}

function inputField(label, input) {

  return el(
    'label',
    { class: 'crm-field' },

    T('span', '', label),

    input
  );

}

/* =========================================
   INITIALISE CRM
   ========================================= */

export function initCRM() {

  const root = $('#crm-dashboard');

  if (!root || root.dataset.crmReady === 'true') {
    return;
  }

  root.dataset.crmReady = 'true';

  let leads;
  let selected;
  let actions;
  let serial;
  let tab;
  let filter;
  let query;

  let sort = 'Priority';

  /* =========================================
     RESET AND DEMO STATE
     ========================================= */

  const fresh = () => {

    leads = SEED.map(l => ({

      ...l,

      activity: l.activity.map(text => ({
        text,
        when: 'Sample history'
      })),

      draft: '',

      style: 'Concise'

    }));

    selected = leads[0].id;

    actions = 0;

    serial = 1;

    tab = 'Overview';

    filter = 'All';

    query = '';

    sort = 'Priority';

  };

  fresh();

  const locked = () =>
    actions >= LIMITS.actions;

  const current = () =>
    leads.find(l => l.id === selected);

  const spend = () => {

    if (locked()) {

      announce(
        'Action limit reached. Reset the demo to try again.'
      );

      return false;

    }

    actions++;

    return true;

  };

  const announce = message => {
    notice.textContent = message;
  };

  const record = (lead, text) => {

    lead.activity.unshift({
      text,
      when: 'This session'
    });

  };

  const focus = (selector, parent = root) =>

    $(selector, parent)?.focus({
      preventScroll: true
    });

  /* =========================================
     PRIMARY DOM ELEMENTS
     ========================================= */

  const notice = el('p', {
    class: 'crm-notice',
    role: 'status'
  });

  const budget = el('div', {
    class: 'crm-budget'
  });

  const metrics = el('div', {
    class: 'crm-metrics'
  });

  const pipe = el('div', {
    class: 'crm-pipeline',
    role: 'group',
    'aria-label': 'Filter by pipeline stage'
  });

  const list = el('div', {
    class: 'crm-contact-list',
    role: 'group',
    'aria-label': 'Select a lead'
  });

  const detail = el('section', {
    class: 'crm-workspace',
    'aria-label': 'Selected lead workspace'
  });

  const queue = el('div', {
    class: 'crm-queue'
  });

  const count = el('span', {
    class: 'crm-list-count'
  });

  /* =========================================
     SEARCH, SORT AND FILTER
     ========================================= */

  const search = el('input', {
    type: 'search',
    placeholder: 'Search leads…',
    'aria-label': 'Search leads',
    maxlength: 80
  });

  const sortInput = el(
    'select',
    {
      'aria-label': 'Sort leads'
    },

    ...[
      'Priority',
      'Project value',
      'Name'
    ].map(v => makeOption(v))

  );

  const stageFilter = el(
    'select',
    {
      'aria-label': 'Filter leads by stage'
    },

    makeOption('All', 'All stages'),

    ...STAGES.map(v => makeOption(v))
  );

  /* =========================================
     CREATE LEAD FORM
     ========================================= */

  const addName = el('input', {
    required: true,
    maxlength: 70,
    placeholder: 'Sample contact'
  });

  const addCompany = el('input', {
    required: true,
    maxlength: 80,
    placeholder: 'Sample company'
  });

  const addValue = el('input', {
    required: true,
    type: 'number',
    min: 0,
    max: 1000000,
    step: 1,
    inputmode: 'numeric',
    placeholder: '12000'
  });

  const addRequest = el('textarea', {
    required: true,
    maxlength: 300,
    rows: 3,
    placeholder: 'A fictional customer enquiry'
  });

  const addSubmit = el(
    'button',
    {
      type: 'submit',
      class: 'crm-primary'
    },
    'Create lead'
  );

  const cancelAdd = B(

    'Cancel',

    'crm-quiet-btn',

    () => {

      addForm.hidden = true;

      addToggle.setAttribute(
        'aria-expanded',
        'false'
      );

      addToggle.focus();

    }

  );

  const addForm = el(
    'form',
    {
      class: 'crm-add-form',
      id: 'crm-add-form',
      hidden: true
    },

    T('h4', '', 'Create a sample lead'),

    inputField('Contact name', addName),

    inputField('Company', addCompany),

    inputField('Estimated value (USD)', addValue),

    inputField('Enquiry', addRequest),

    el(
      'div',
      { class: 'crm-actions' },
      addSubmit,
      cancelAdd
    )

  );

  const addToggle = B(

    '+ New lead',

    'crm-primary crm-add-toggle',

    () => {

      if (
        locked() ||
        leads.length >= LIMITS.leads
      ) {
        return;
      }

      addForm.hidden = !addForm.hidden;

      addToggle.setAttribute(
        'aria-expanded',
        String(!addForm.hidden)
      );

      if (!addForm.hidden) {

        addName.focus();

      }

    },

    false,

    {
      'aria-expanded': 'false',
      'aria-controls': 'crm-add-form'
    }

  );

  addForm.addEventListener('submit', event => {

    event.preventDefault();

    if (leads.length >= LIMITS.leads) {

      announce(
        'Lead limit reached. Reset the demo to add more.'
      );

      return;

    }

    const name = addName.value.trim();

    const company = addCompany.value.trim();

    const request = addRequest.value.trim();

    const value = Number(addValue.value);

    if (

      !name ||
      !company ||
      !request ||
      addValue.value.trim() === '' ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 1000000

    ) {

      announce(
        'Complete the fields with a valid estimated value.'
      );

      return;

    }

    if (!spend()) {
      return;
    }

    const lead = {

      id: 'new-' + serial++,

      avatar: allocateAvatar(leads),

      name,

      company,

      request,

      value: Math.round(value),

      stage: 'New',

      due: true,

      source: 'Demo entry',

      activity: [],

      draft: '',

      style: 'Concise'

    };

    record(lead, 'Lead created in this demo');

    leads.push(lead);

    selected = lead.id;

    tab = 'Overview';

    query = '';

    filter = 'All';

    search.value = '';

    stageFilter.value = 'All';

    addForm.reset();

    addForm.hidden = true;

    addToggle.setAttribute(
      'aria-expanded',
      'false'
    );

    render();

    announce(
      'Sample lead created. Its priority and next action are ready.'
    );

    focus('.crm-contact.is-selected');

  });

  /* =========================================
     RESET DEMONSTRATION
     ========================================= */

  const reset = B(

    'Reset demo',

    'crm-reset',

    () => {

      fresh();

      search.value = '';

      stageFilter.value = 'All';

      sortInput.value = 'Priority';

      addForm.reset();

      addForm.hidden = true;

      addToggle.setAttribute(
        'aria-expanded',
        'false'
      );

      render();

      announce(
        'Demo reset. All sample data and limits restored.'
      );

    }

  );

  /* =========================================
     LEAD INBOX
     ========================================= */

  const sidebar = el(

    'aside',

    { class: 'crm-sidebar' },

    el(
      'div',
      { class: 'crm-sidebar-top' },

      el(
        'div',
        {},
        T('h4', '', 'Lead inbox'),
        count
      ),

      addToggle
    ),

    addForm,

    el(
      'div',
      { class: 'crm-filters' },

      search,

      el(
        'div',
        {},
        stageFilter,
        sortInput
      )
    ),

    list

  );

  /* =========================================
     MAIN DASHBOARD STRUCTURE
     ========================================= */

  root.replaceChildren(

    el(
      'header',
      { class: 'crm-top' },

      el(
        'div',
        { class: 'crm-title-group' },

        T(
          'span',
          'crm-brandline',
          'LUCID CLAY / CRM'
        ),

        T('h3', '', 'Sales intelligence'),

        T(
          'p',
          '',
          'Manage enquiries, prioritise opportunities and move relationships forward.'
        )
      ),

      el(
        'div',
        { class: 'crm-top-side' },

        T(
          'span',
          'crm-sandbox-label',
          'Local sample workspace'
        ),

        reset
      )
    ),

    el(
      'div',
      { class: 'crm-body' },

      budget,

      metrics,

      el(
        'section',
        {
          class: 'crm-pipeline-wrap',
          'aria-label': 'Sales pipeline'
        },

        el(
          'div',
          { class: 'crm-section-head' },

          T('h4', '', 'Sales pipeline'),

          T(
            'span',
            '',
            'Select a stage to filter leads'
          )
        ),

        pipe
      ),

      queue,

      el(
        'div',
        { class: 'crm-layout' },
        sidebar,
        detail
      ),

      notice,

      T(
        'p',
        'crm-disclaimer',
        'Sample data only. Lead scores, summaries and drafts use transparent local rules, not a live AI model. No data is sent or saved after refresh.'
      )
    )

  );

  /* =========================================
     FILTERING AND SORTING
     ========================================= */

  function filtered() {

    const value = query.toLowerCase();

    const results = leads.filter(l =>

      (
        filter === 'All' ||
        l.stage === filter
      ) &&

      [
        l.name,
        l.company,
        l.request
      ].some(v =>
        v.toLowerCase().includes(value)
      )

    );

    return results.sort((a, b) =>

      sort === 'Name'

        ? a.name.localeCompare(b.name)

        : sort === 'Project value'

          ? b.value - a.value

          : Number(a.stage === 'Won') -
            Number(b.stage === 'Won') ||

            assessment(b).score -
            assessment(a).score

    );

  }

  function filtering() {

    const matches = filtered();

    if (

      !matches.some(l => l.id === selected) &&
      matches.length

    ) {

      selected = matches[0].id;

      tab = 'Overview';

    }

    renderPipeline();

    renderList();

    renderDetail();

  }

  search.addEventListener('input', () => {

    query = search.value.trim();

    filtering();

  });

  sortInput.addEventListener('change', () => {

    sort = sortInput.value;

    renderList();

  });

  stageFilter.addEventListener('change', () => {

    filter = stageFilter.value;

    filtering();

  });

  function selectLead(

    lead,

    nextTab = 'Overview',

    clear = false

  ) {

    if (clear) {

      query = '';

      filter = 'All';

      search.value = '';

      stageFilter.value = 'All';

    }

    selected = lead.id;

    tab = nextTab;

    render();

  }

  /* =========================================
     DEMONSTRATION USAGE LIMITS
     ========================================= */

  function renderBudget() {

    budget.replaceChildren(

      el(
        'div',
        { class: 'crm-limit' },

        el(
          'div',
          {},

          T(
            'strong',
            '',
            leads.length +
              ' / ' +
              LIMITS.leads +
              ' leads'
          ),

          T(
            'span',
            '',
            (LIMITS.leads - leads.length) +
              ' new leads remaining'
          )
        ),

        meter(leads.length, LIMITS.leads)
      ),

      el(
        'div',
        { class: 'crm-limit' },

        el(
          'div',
          {},

          T(
            'strong',
            '',
            (LIMITS.actions - actions) +
              ' / ' +
              LIMITS.actions +
              ' actions left'
          ),

          T(
            'span',
            '',
            'Stage changes, drafts, notes and new leads'
          )
        ),

        meter(
          actions,
          LIMITS.actions,
          'crm-action-meter'
        )
      ),

      locked()

        ? T(
          'p',
          'crm-limit-reached',
          'Action limit reached. Explore existing leads or reset the demo.'
        )

        : T(
          'p',
          'crm-limit-note',

          leads.length >= LIMITS.leads

            ? 'Lead limit reached; existing leads remain editable.'

            : 'This demo has a fixed interaction budget. Reset at any time.'
        )

    );

    addToggle.disabled =
      locked() ||
      leads.length >= LIMITS.leads;

    addSubmit.disabled = addToggle.disabled;

    if (addToggle.disabled) {

      addForm.hidden = true;

      addToggle.setAttribute(
        'aria-expanded',
        'false'
      );

    }

  }

  /* =========================================
     LIVE SALES METRICS
     ========================================= */

  function renderMetrics() {

    const open = leads.filter(
      l => l.stage !== 'Won'
    );

    const activeValue = open.reduce(
      (sum, l) => sum + l.value,
      0
    );

    const weighted = open.reduce(
      (sum, l) =>
        sum + l.value * WEIGHTS[stageIndex(l)],
      0
    );

    const won = leads.filter(
      l => l.stage === 'Won'
    ).reduce(
      (sum, l) => sum + l.value,
      0
    );

    const data = [

      [
        'Open pipeline',
        money(activeValue),
        open.length + ' active opportunities'
      ],

      [
        'Weighted forecast',
        money(weighted),
        'Stage-weighted open estimate'
      ],

      [
        'Follow-ups due',

        String(
          leads.filter(
            l => l.due && l.stage !== 'Won'
          ).length
        ),

        'Prioritised by score'
      ],

      [
        'Won value',
        money(won),
        'Confirmed sample projects'
      ]

    ];

    metrics.replaceChildren(

      ...data.map(
        ([label, value, small], i) => el(

          'div',

          {
            class: 'crm-metric crm-metric-' + i
          },

          T('span', '', label),

          T('strong', '', value),

          T('small', '', small)

        )
      )

    );

  }

  /* =========================================
     INTERACTIVE SALES PIPELINE
     ========================================= */

  function renderPipeline() {

    const max = Math.max(

      1,

      ...STAGES.map(s =>

        leads.filter(
          l => l.stage === s
        ).reduce(
          (sum, l) => sum + l.value,
          0
        )

      )

    );

    pipe.replaceChildren(

      ...STAGES.map((stage, i) => {

        const group = leads.filter(
          l => l.stage === stage
        );

        const total = group.reduce(
          (sum, l) => sum + l.value,
          0
        );

        const button = el(

          'button',

          {
            type: 'button',

            class:
              'crm-pipe crm-pipe-' + i +
              (filter === stage
                ? ' is-active'
                : ''),

            'aria-pressed':
              String(filter === stage),

            onclick: () => {

              filter = filter === stage
                ? 'All'
                : stage;

              stageFilter.value = filter;

              filtering();

              focus('.crm-pipe-' + i, pipe);

            }
          },

          el(
            'div',
            {},
            T('span', '', stage),
            T('strong', '', group.length)
          ),

          T('b', '', money(total)),

          meter(total, max)

        );

        return button;

      })

    );

  }

  /* =========================================
     INTELLIGENT PRIORITY QUEUE
     ========================================= */

  function renderQueue() {

    const urgentLeads = leads.filter(

      l => l.due && l.stage !== 'Won'

    ).sort(

      (a, b) =>
        assessment(b).score -
        assessment(a).score

    ).slice(0, 3);

    queue.replaceChildren(

      el(

        'div',

        { class: 'crm-queue-title' },

        T('h4', '', 'Priority queue'),

        T(
          'span',
          '',
          urgentLeads.length
            ? 'Recommended next actions'
            : 'No outstanding follow-ups'
        )

      ),

      el(

        'div',

        { class: 'crm-queue-list' },

        ...urgentLeads.map(l => el(

          'button',

          {
            type: 'button',

            class: 'crm-queue-item',

            onclick: () => {

              selectLead(l, 'Overview', true);

              focus('.crm-contact.is-selected');

            }
          },

          T('span', 'crm-queue-dot', ''),

          el(
            'span',
            {},
            T('strong', '', l.company),
            T('small', '', advice(l).task)
          ),

          T('b', '', assessment(l).score),

          T('span', 'crm-arrow', '↗')

        ))

      )

    );

  }

  /* =========================================
     CUSTOMER LEAD LIST
     ========================================= */

  function renderList() {

    const matches = filtered();

    count.textContent =
      matches.length +
      ' of ' +
      leads.length +
      ' leads';

    list.replaceChildren(

      ...matches.map(l => {

        const a = assessment(l);

        return el(

          'button',

          {

            type: 'button',

            class:
              'crm-contact' +
              (selected === l.id
                ? ' is-selected'
                : ''),

            'aria-pressed':
              String(selected === l.id),

            onclick: () => {

              selectLead(l);

              focus('.crm-contact.is-selected');

            }

          },

          createAvatar(
            l.name,
            l.avatar,
            'crm-avatar'
          ),

          el(
            'span',
            { class: 'crm-contact-text' },

            T('strong', '', l.name),

            T('span', '', l.company),

            pill(l)
          ),

          el(
            'span',

            {
              class:
                'crm-list-score ' +
                scoreClass(a.score)
            },

            T('b', '', a.score),

            T('small', '', 'score')
          )

        );

      })

    );

    if (!matches.length) {

      list.append(

        T(
          'p',
          'crm-empty',
          'No matching leads. Try another search or stage.'
        )

      );

    }

  }

  /* =========================================
     CUSTOMER WORKSPACE
     ========================================= */

  function renderDetail() {

    const lead = current();

    if (!lead || !filtered().length) {

      detail.replaceChildren(

        T(
          'p',
          'crm-empty',
          'Select a matching lead to open its workspace.'
        )

      );

      return;

    }

    const a = assessment(lead);

    const next = advice(lead);

    /* Pipeline stage selector */

    const stageSelect = el(

      'select',

      {
        id: 'crm-stage-select',
        'aria-label': 'Change lead stage',
        disabled: locked()
      },

      ...STAGES.map(s => makeOption(s))

    );

    stageSelect.value = lead.stage;

    stageSelect.addEventListener('change', () => {

      const stage = stageSelect.value;

      if (

        !STAGES.includes(stage) ||
        stage === lead.stage

      ) {
        return;
      }

      if (!spend()) {

        stageSelect.value = lead.stage;

        return;

      }

      lead.stage = stage;

      lead.due =
        stage === 'New' ||
        stage === 'Contacted';

      lead.draft = '';

      record(
        lead,
        'Stage changed to ' + stage
      );

      if (

        filter !== 'All' &&
        filter !== stage

      ) {

        filter = 'All';

        stageFilter.value = 'All';

      }

      render();

      announce(
        'Lead moved to ' +
        stage +
        '. Pipeline and forecast updated.'
      );

      focus('#crm-stage-select');

    });

    /* Workspace tabs */

    const tabs = el(

      'div',

      {
        class: 'crm-tabs',
        role: 'group',
        'aria-label': 'Customer workspace view'
      },

      ...[
        'Overview',
        'Follow-up',
        'Activity'
      ].map(v => B(

        v,

        'crm-tab' +
          (tab === v
            ? ' is-active'
            : ''),

        () => {

          tab = v;

          renderDetail();

          focus('.crm-tab.is-active', detail);

        },

        false,

        {
          'aria-pressed': String(tab === v)
        }

      ))

    );

    /* Customer profile */

    const header = el(

      'header',

      { class: 'crm-workspace-head' },

      el(

        'div',

        { class: 'crm-person' },

        createAvatar(
          lead.name,
          lead.avatar,
          'crm-avatar crm-avatar-large'
        ),

        el(

          'div',

          {},

          T('h4', '', lead.name),

          T(
            'p',
            'crm-muted',

            lead.company +
              ' · ' +
              lead.source
          )

        )

      ),

      inputField(
        'Current stage',
        stageSelect
      )

    );

    /* Deal information */

    const info = el(

      'div',

      { class: 'crm-deal-info' },

      el(
        'div',
        {},
        T('span', '', 'Estimated value'),
        T('strong', '', money(lead.value))
      ),

      el(
        'div',
        {},
        T('span', '', 'Weighted value'),

        T(
          'strong',
          '',
          money(
            lead.value *
            WEIGHTS[stageIndex(lead)]
          )
        )
      ),

      el(
        'div',
        {},
        T('span', '', 'Follow-up'),

        T(
          'strong',
          '',
          lead.due
            ? 'Due'
            : 'Up to date'
        )
      )

    );

    let body;

    /* =========================================
       OVERVIEW TAB
       ========================================= */

    if (tab === 'Overview') {

      const inspect = el(

        'section',

        { class: 'crm-intelligence' },

        el(

          'div',

          { class: 'crm-intelligence-head' },

          el(

            'div',

            {},

            T(
              'span',
              'crm-kicker',
              'LEAD INTELLIGENCE'
            ),

            T('h4', '', a.label),

            T(
              'p',
              '',
              'Rule-based signals from this enquiry.'
            )

          ),

          scoreRing(a.score)

        ),

        el(

          'div',

          { class: 'crm-factors' },

          ...a.factors.map(

            ([points, label, active]) => el(

              'div',

              {
                class: active
                  ? 'crm-factor is-active'
                  : 'crm-factor'
              },

              T('span', '', label),

              T(
                'b',
                '',
                active
                  ? '+' + points
                  : '—'
              )

            )

          )

        )

      );

      body = el(

        'div',

        { class: 'crm-overview' },

        el(

          'div',

          { class: 'crm-enquiry' },

          T('h4', '', 'Customer enquiry'),

          T('p', '', lead.request)

        ),

        inspect,

        el(

          'section',

          { class: 'crm-next' },

          T(
            'span',
            'crm-kicker',
            'SUGGESTED NEXT ACTION'
          ),

          T('h4', '', next.title),

          T('p', '', next.body),

          B(

            next.task + ' ↗',

            'crm-primary',

            () => {

              tab = 'Follow-up';

              renderDetail();

              focus('.crm-generate', detail);

            }

          )

        )

      );

    /* =========================================
       FOLLOW-UP TAB
       ========================================= */

    } else if (tab === 'Follow-up') {

      const style = el(

        'select',

        {
          'aria-label': 'Draft tone',
          disabled: locked()
        },

        makeOption('Concise'),

        makeOption('Consultative')

      );

      style.value = lead.style;

      style.addEventListener('change', () => {

        lead.style = style.value;

      });

      const draft = el('textarea', {

        rows: 7,

        'aria-label': 'Follow-up draft',

        placeholder:
          'Prepare a suggested response, then edit it before logging.',

        maxlength: 2000,

        readonly: locked()

      });

      draft.value = lead.draft;

      draft.addEventListener('input', () => {

        lead.draft = draft.value;

      });

      const generate = B(

        lead.draft
          ? 'Regenerate draft'
          : 'Prepare draft',

        'crm-primary crm-generate',

        () => {

          if (!spend()) {
            return;
          }

          lead.draft = makeDraft(
            lead,
            lead.style
          );

          record(
            lead,
            'Follow-up draft prepared'
          );

          render();

          announce(
            'Draft prepared for human review.'
          );

          focus('.crm-draft-text', detail);

        },

        locked()

      );

      draft.className = 'crm-draft-text';

      /* Copy response */

      const copy = B(

        'Copy draft',

        'crm-secondary',

        async () => {

          if (!draft.value.trim()) {

            announce('Prepare a draft first.');

            return;

          }

          try {

            await navigator.clipboard.writeText(
              draft.value
            );

            announce('Draft copied.');

          } catch {

            draft.focus();

            draft.select();

            announce(
              'Draft selected. Copy it using your keyboard.'
            );

          }

        }

      );

      /* Log follow-up */

      const log = B(

        lead.stage === 'Won'
          ? 'Log handover note'
          : 'Log follow-up',

        'crm-primary',

        () => {

          if (!draft.value.trim()) {

            announce(
              'Write or prepare a draft before logging.'
            );

            draft.focus();

            return;

          }

          if (!spend()) {
            return;
          }

          lead.draft = draft.value;

          lead.due = false;

          if (lead.stage === 'New') {

            lead.stage = 'Contacted';

          }

          record(

            lead,

            (
              lead.stage === 'Won'
                ? 'Handover note'
                : 'Follow-up'
            ) +

            ' logged: ' +

            draft.value.trim().slice(0, 180)

          );

          lead.draft = '';

          if (

            filter !== 'All' &&
            filter !== lead.stage

          ) {

            filter = 'All';

            stageFilter.value = 'All';

          }

          tab = 'Activity';

          render();

          announce(
            'Activity logged locally. No message was sent.'
          );

          focus(
            '.crm-tab.is-active',
            detail
          );

        },

        locked()

      );

      body = el(

        'div',

        { class: 'crm-tab-body' },

        el(

          'div',

          { class: 'crm-follow-head' },

          el(

            'div',

            {},

            T('h4', '', 'Response workspace'),

            T(
              'p',
              'crm-muted',
              'Review and edit the suggested message. Nothing is sent.'
            )

          ),

          inputField('Draft tone', style)

        ),

        generate,

        draft,

        el(

          'div',

          { class: 'crm-actions' },

          copy,

          log

        )

      );

    /* =========================================
       ACTIVITY TAB
       ========================================= */

    } else {

      const note = el('textarea', {

        rows: 3,

        maxlength: 220,

        disabled: locked(),

        placeholder:
          'Record a sample conversation or next step',

        'aria-label': 'Activity note'

      });

      const noteForm = el(

        'form',

        { class: 'crm-note-form' },

        note,

        el(

          'button',

          {
            type: 'submit',
            class: 'crm-primary',
            disabled: locked()
          },

          'Add note'

        )

      );

      noteForm.addEventListener('submit', event => {

        event.preventDefault();

        const value = note.value.trim();

        if (!value) {

          announce('Enter a note first.');

          return;

        }

        if (!spend()) {
          return;
        }

        record(lead, value);

        render();

        announce('Activity note added.');

        focus(
          '.crm-note-form textarea',
          detail
        );

      });

      body = el(

        'div',

        { class: 'crm-tab-body' },

        T('h4', '', 'Relationship timeline'),

        el(

          'ol',

          { class: 'crm-activity' },

          ...lead.activity.map(item => el(

            'li',

            {},

            T(
              'span',
              'crm-activity-dot',
              ''
            ),

            el(

              'div',

              {},

              T('p', '', item.text),

              T('small', '', item.when)

            )

          ))

        ),

        noteForm

      );

    }

    detail.replaceChildren(

      header,

      info,

      tabs,

      body

    );

  }

  /* =========================================
     RENDER COMPLETE DASHBOARD
     ========================================= */

  function render() {

    renderBudget();

    renderMetrics();

    renderPipeline();

    renderQueue();

    renderList();

    renderDetail();

  }

  render();

}

/* =========================================
   ANIMATED CRM SHOWCASE PREVIEW

   Compatible with existing showcase.js.
   Only .sc-two refreshes between steps.
   ========================================= */

function previewScene(step) {

  const lead = SEED[0];

  const a = assessment(lead);

  const labels = [
    'Enquiry captured',
    'Priority identified',
    'Draft ready',
    'Meeting booked'
  ];

  return el(

    'div',

    { class: 'sc-scene' },

    /* Preview header */

    el(

      'header',

      { class: 'sc-product-head' },

      el(

        'div',

        {},

        T('h4', '', 'Sales intelligence'),

        T(
          'p',
          '',
          'Sample CRM · guided workflow'
        )

      ),

      T(

        'span',

        'sc-status ' +
          (step === 3
            ? 'sc-positive'
            : ''),

        labels[step]

      )

    ),

    /* Animated preview content */

    el(

      'div',

      {
        class: 'sc-two sc-crm-preview'
      },

      /* Opportunity preview */

      el(

        'div',

        {
          class: 'sc-card crm-preview-lead'
        },

        T(
          'span',
          'sc-label',
          'Incoming opportunity'
        ),

        el(

          'div',

          { class: 'crm-preview-person' },

          createAvatar(
            lead.name,
            lead.avatar,
            'crm-avatar'
          ),

          el(

            'div',

            {},

            T(
              'h4',
              'sc-card-heading',
              lead.name
            ),

            T(
              'p',
              'sc-muted',
              lead.company
            )

          )

        ),

        T(
          'strong',
          'crm-preview-value',
          money(lead.value)
        ),

        T(
          'p',
          'sc-muted',
          'Estimated project value'
        ),

        el(

          'div',

          { class: 'crm-preview-stages' },

          ...STAGES.map((label, i) => T(

            'span',

            i <= (step === 3 ? 2 : 0)

              ? 'is-reached'

              : '',

            label

          ))

        ),

        el(

          'div',

          { class: 'sc-data-row' },

          T('span', '', 'Stage'),

          T(
            'strong',
            '',

            step === 3
              ? 'Meeting booked'
              : 'New'
          )

        )

      ),

      /* Lead intelligence preview */

      el(

        'div',

        {
          class: 'sc-card crm-preview-ai'
        },

        T(
          'span',
          'sc-label',
          'Lead intelligence'
        ),

        el(

          'div',

          {
            class: 'crm-preview-insight'
          },

          scoreRing(

            step === 0

              ? 30

              : step === 3

                ? Math.min(100, a.score + 20)

                : a.score

          ),

          el(

            'div',

            {},

            T(

              'h4',

              'sc-card-heading',

              [
                'Assess enquiry',
                a.label,
                'Follow-up prepared',
                'Discovery scheduled'
              ][step]

            ),

            T(

              'p',

              'sc-muted',

              [
                'New opportunity',
                'Time-sensitive request',
                'Ready for human review',
                'Stage updated'
              ][step]

            )

          )

        ),

        T(

          'p',

          'sc-message',

          [

            'An enquiry is captured in a shared workspace.',

            advice(lead).body,

            'Hi Maya, could we arrange a short call to discuss your customer portal?',

            'The lead progresses after a successful conversation.'

          ][step]

        ),

        el(

          'div',

          { class: 'sc-result' },

          T(

            'span',

            'sc-status ' +
              (step === 3
                ? 'sc-positive'
                : ''),

            [
              'Captured',
              'High priority',
              'Review draft',
              'Meeting booked'
            ][step]

          ),

          T(

            'p',

            'sc-muted',

            [

              'One record for the whole conversation.',

              'Transparent scoring highlights an urgent enquiry.',

              'A person reviews the suggested response.',

              'Sample progression; no actual meeting booked.'

            ][step]

          )

        )

      )

    )

  );

}

/* =========================================
   SHOWCASE CONFIGURATION
   ========================================= */

export const CRM_SHOWCASE = {

  select: '.demo-crm',

  id: 'crm',

  industry: 'Sales & customer relationships',

  title: 'Intelligent CRM, simplified.',

  text: 'Turn enquiries into qualified opportunities, prioritise the next best action and track every customer relationship in one intelligent workspace.',

  detailLabel: 'Try the intelligent CRM',

  steps: [

    [
      'Capture',
      'A customer enquiry appears in the workspace with an estimated opportunity value.'
    ],

    [
      'Prioritise',
      'Transparent lead scoring surfaces the most urgent opportunities.'
    ],

    [
      'Follow up',
      'A contextual response is drafted for a person to review.'
    ],

    [
      'Progress',
      'The stage is updated and the pipeline reflects the new opportunity.'
    ],

  ],

  scene: step => previewScene(step),

};
