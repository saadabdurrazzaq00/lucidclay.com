import { $, el } from './dom.js';

/* =========================================
   LUCID CLAY — CONVERSATIONAL
   BUSINESS INTELLIGENCE

   Fictional dataset, real calculations.
   Local rule-based question interpretation.
   ========================================= */

const QUERY_LIMIT = 10;
const YEAR = 2026;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr',
  'May', 'Jun', 'Jul', 'Aug',
  'Sep', 'Oct', 'Nov', 'Dec'
];

const REGIONS = [
  'North',
  'South',
  'East',
  'West'
];

const CATEGORIES = [
  'Core products',
  'Accessories',
  'Services'
];

const PERIODS = [
  'All',
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  ...MONTHS
];

const DEFAULT_SCOPE = Object.freeze({
  region: 'All',
  period: 'Q4',
  category: 'All'
});

/* =========================================
   SHARED UTILITIES
   ========================================= */

const T = (tag, cls, value) =>
  el(tag, { class: cls }, String(value));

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

const money = n =>
  Number(n).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

const integer = n =>
  Math.round(n).toLocaleString('en-US');

const signed = n =>
  (n > 0 ? '+' : n < 0 ? '−' : '') +
  Math.abs(n).toFixed(1) +
  '%';

const pct = (a, b) =>
  a === 0
    ? null
    : (b - a) / a * 100;

const amount = (n, metric) =>
  metric === 'orders'
    ? integer(n)
    : money(n);

const metricLabel = m =>
  m === 'orders'
    ? 'Orders'
    : m === 'aov'
      ? 'Average order value'
      : 'Revenue';

/* =========================================
   FICTIONAL SALES DATASET

   12 months × 4 regions × 3 categories
   = 144 reproducible sales records.
   ========================================= */

export const SALES_DATA = Object.freeze(

  MONTHS.flatMap((month, m) =>

    REGIONS.flatMap((region, r) =>

      CATEGORIES.map((category, c) => {

        const base =
          [145, 102, 116, 127][r] *
          [1, .68, .45][c];

        const season = [
          1, .96, 1.08, 1.09,
          1.13, 1.16, 1.21, 1.23,
          1.25, 1.28, 1.34, 1.43
        ][m];

        const east =
          r === 2 && m >= 8
            ? [0.91, 0.83, 0.75, 0.66][m - 8]
            : 1;

        const west =
          r === 3 && m === 9
            ? 1.48
            : 1;

        const variation =
          1 +
          (((m * 17 + r * 11 + c * 7) % 9) - 4)
          * .012;

        const orders = Math.max(
          1,
          Math.round(
            base *
            season *
            east *
            west *
            variation
          )
        );

        const basket =
          [128, 76, 174][c] *

          (
            r === 2 && m >= 8
              ? [0.97, 0.94, 0.89, 0.85][m - 8]
              : 1
          ) *

          (1 + ((r + c) % 3) * .025);

        return Object.freeze({

          id: month + '-' + region + '-' + c,

          month,

          monthIndex: m,

          quarter: 'Q' + (Math.floor(m / 3) + 1),

          region,

          category,

          orders,

          revenue: Math.round(orders * basket)

        });

      })

    )

  )

);

/* =========================================
   DATA AGGREGATION
   ========================================= */

function totals(rows) {

  const revenue = rows.reduce(
    (s, r) => s + r.revenue,
    0
  );

  const orders = rows.reduce(
    (s, r) => s + r.orders,
    0
  );

  return {
    revenue,
    orders,
    aov: orders
      ? revenue / orders
      : 0
  };

}

function subset(scope, overrides = {}) {

  const s = {
    ...scope,
    ...overrides
  };

  return SALES_DATA.filter(r =>

    (
      s.region === 'All' ||
      r.region === s.region
    ) &&

    (
      s.category === 'All' ||
      r.category === s.category
    ) &&

    (
      s.period === 'All' ||
      r.quarter === s.period ||
      r.month === s.period
    )

  );

}

function groups(rows, key, labels, metric) {

  return labels.map(label => {

    const source = rows.filter(
      r => r[key] === label
    );

    return {
      label,
      value: totals(source)[metric],
      rows: source
    };

  }).filter(g => g.rows.length);

}

function scopeLabel(
  scope,
  compareRegions = []
) {

  return [

    compareRegions.length

      ? compareRegions.join(' + ')

      : scope.region === 'All'

        ? 'All regions'

        : scope.region,

    scope.period === 'All'

      ? 'Full sample year'

      : scope.period + ' ' + YEAR,

    scope.category === 'All'

      ? 'All categories'

      : scope.category

  ].join(' · ');

}

/* =========================================
   SUGGESTED BUSINESS QUESTIONS
   ========================================= */

const QUESTIONS = [

  'Which region generated the most revenue?',

  'Why is East region revenue declining?',

  'Compare product categories by revenue.',

  'Detect unusual revenue changes.',

  'Forecast revenue for next month.',

  'Compare this quarter to the previous quarter.',

  'Show monthly revenue trend.',

  'What is the average order value?'

];

/* =========================================
   NATURAL-LANGUAGE INTERPRETATION

   Deterministic, local intent matching.
   Unsupported questions are not charged.
   ========================================= */

export function interpretQuestion(
  question,
  scope = DEFAULT_SCOPE,
  previous = null
) {

  const q = question.toLowerCase().trim();

  if (!q) return null;

  const words =
    q.match(/[a-z0-9]+/g) || [];

  const regions = REGIONS.filter(
    r => words.includes(r.toLowerCase())
  );

  const mentionedCategories = CATEGORIES.filter(

    c =>
      q.includes(c.toLowerCase()) ||

      (
        c === 'Core products' &&
        /\bcore\b/.test(q)
      )

  );

  const next = {
    ...scope
  };

  if (regions.length === 1) {

    next.region = regions[0];

  }

  if (

    /\ball regions\b|\bacross regions\b|\bevery region\b/.test(q) ||

    regions.length > 1

  ) {

    next.region = 'All';

  }

  if (mentionedCategories.length === 1) {

    next.category = mentionedCategories[0];

  }

  if (

    /\ball categories\b|\ball products\b/.test(q) ||

    mentionedCategories.length > 1

  ) {

    next.category = 'All';

  }

  let periodMentioned = false;

  const quarterMentions = [

    ...new Set(

      [...q.matchAll(/\bq([1-4])\b/g)]
        .map(m => 'Q' + m[1])

    )

  ];

  const quarter = q.match(/\bq([1-4])\b/);

  if (quarter) {

    next.period = 'Q' + quarter[1];

    periodMentioned = true;

  } else if (

    /\bthis quarter\b|\blatest quarter\b/.test(q)

  ) {

    next.period = 'Q4';

    periodMentioned = true;

  } else if (

    /\b(last|previous) quarter\b/.test(q) &&

    !/compar|versus|against|change|growth/.test(q)

  ) {

    next.period = 'Q3';

    periodMentioned = true;

  } else if (

    /\b(full year|all year|annual|yearly|entire year)\b/.test(q)

  ) {

    next.period = 'All';

    periodMentioned = true;

  } else {

    const full = [
      'january',
      'february',
      'march',
      'april',
      'may',
      'june',
      'july',
      'august',
      'september',
      'october',
      'november',
      'december'
    ];

    const m = full.findIndex(

      (v, i) =>

        words.includes(v) ||

        words.includes(
          MONTHS[i].toLowerCase()
        )

    );

    // Avoid interpreting the modal verb "may"
    // as the calendar month.

    if (

      m >= 0 &&

      (
        m !== 4 ||
        /\bin may\b|\bmay 2026\b/.test(q)
      )

    ) {

      next.period = MONTHS[m];

      periodMentioned = true;

    }

  }

  /* Detect requested metric */

  const metric =

    /average order value|\baov\b|average basket/.test(q)

      ? 'aov'

      : /\borders\b|order count|how many orders/.test(q)

        ? 'orders'

        : /revenue|sales|income/.test(q)

          ? 'revenue'

          : previous?.metric || 'revenue';

  const compare =
    /compar|highest|lowest|best|worst|most|least|top|breakdown|\bby\b|which/.test(q);

  const business =

    /revenue|sales|orders|order value|basket|\baov\b|quarter|region|categor|product|performance|forecast|trend|anomal|declin|growth|spike|drop|outlier/.test(q) ||

    regions.length ||

    mentionedCategories.length;

  let type;

  /* Detect analytical intent */

  if (

    /forecast|predict|projection|next month/.test(q)

  ) {

    type = 'forecast';

  } else if (

    /anomal|unusual|outlier|spike/.test(q)

  ) {

    type = 'anomaly';

  } else if (

    (

      /compar|versus|against|growth|change/.test(q) &&

      /quarter/.test(q) &&

      /previous|last|quarter.on.quarter|\bq[1-4]\b/.test(q)

    ) ||

    (

      quarterMentions.length === 2 &&

      /compar|versus|against|\bvs\b|difference|change/.test(q)

    )

  ) {

    type = 'quarter';

  } else if (

    business &&

    /\bwhy\b|declin|drivers|reason|falling|drop/.test(q)

  ) {

    type = 'drivers';

  } else if (

    (
      compare &&
      /categor|product/.test(q)
    ) ||

    mentionedCategories.length > 1

  ) {

    type = 'categories';

  } else if (

    (
      compare &&
      /region/.test(q)
    ) ||

    regions.length > 1

  ) {

    type = 'regions';

  } else if (

    /trend|monthly|over time|month by month/.test(q)

  ) {

    type = 'trend';

  } else if (

    /average order|\baov\b|\borders\b|revenue|sales|total|how much|how many/.test(q)

  ) {

    type = 'total';

  } else if (

    previous &&

    (
      regions.length ||
      mentionedCategories.length ||
      periodMentioned
    ) &&

    /what about|how about|\band\b|same|show|^\w+$/.test(q)

  ) {

    type =

      previous.type === 'regions' &&
      regions.length === 1

        ? 'total'

        : previous.type;

  } else {

    return null;

  }

  if (

    !business &&
    !periodMentioned &&
    !previous

  ) {

    return null;

  }

  if (type === 'regions') {

    next.region = 'All';

  }

  if (type === 'categories') {

    next.category = 'All';

  }

  const resolvedMetric =

    type === 'drivers'

      ? 'revenue'

      : metric;

  return {

    type,

    scope: next,

    metric: resolvedMetric,

    compareRegions:

      type === 'regions' &&
      regions.length > 1

        ? regions

        : [],

    compareCategories:

      type === 'categories' &&
      mentionedCategories.length > 1

        ? mentionedCategories

        : [],

    compareQuarters:

      type === 'quarter' &&
      quarterMentions.length === 2

        ? quarterMentions.sort()

        : [],

    rank:

      /lowest|least|worst/.test(q)

        ? 'low'

        : 'high'

  };

}

/* =========================================
   ANALYTICAL RESULT STRUCTURE
   ========================================= */

function baseResult(plan, rows) {

  return {

    title: 'Analysis',

    answer: '',

    findings: [],

    recommendation: '',

    method: '',

    series: [],

    style: 'bar',

    metric: plan.metric,

    rows,

    scope: scopeLabel(
      plan.scope,
      plan.compareRegions
    ),

    warning: ''

  };

}

function insufficient(result, message) {

  return {

    ...result,

    title: 'More data needed',

    answer: message,

    findings: [],

    recommendation:
      'Choose a broader period or another question.',

    method:
      'The local sample dataset does not contain enough observations for this calculation.',

    series: []

  };

}

const comparisonText = (g, metric) =>
  g.label + ' · ' + amount(g.value, metric);

const monthly = (rows, metric) =>
  groups(rows, 'month', MONTHS, metric);

/* =========================================
   ANALYTICAL ENGINE
   ========================================= */

export function analyse(plan) {

  let rows = subset(plan.scope);

  if (plan.compareRegions?.length) {

    rows = rows.filter(
      r => plan.compareRegions.includes(r.region)
    );

  }

  if (plan.compareCategories?.length) {

    rows = rows.filter(
      r => plan.compareCategories.includes(r.category)
    );

  }

  const r = baseResult(plan, rows);

  const metric = plan.metric;

  const mlabel = metricLabel(metric);

  const all = totals(rows);

  const series = monthly(rows, metric);

  if (!rows.length) {

    return insufficient(
      r,
      'No records match the chosen filters.'
    );

  }

  /* =========================================
     REGIONAL AND CATEGORY COMPARISONS
     ========================================= */

  if (

    plan.type === 'regions' ||
    plan.type === 'categories'

  ) {

    const regional =
      plan.type === 'regions';

    const labels = regional
      ? REGIONS
      : CATEGORIES;

    const ranked = groups(

      rows,

      regional ? 'region' : 'category',

      labels,

      metric

    ).sort((a, b) => b.value - a.value);

    if (!ranked.length) {

      return insufficient(
        r,
        'No groups match these filters.'
      );

    }

    const first = plan.rank === 'low'
      ? ranked.at(-1)
      : ranked[0];

    const second = plan.rank === 'low'
      ? ranked.at(-2)
      : ranked[1];

    const share = metric === 'aov'

      ? null

      : (
        all[metric]
          ? first.value / all[metric] * 100
          : 0
      );

    return {

      ...r,

      title:

        mlabel +
        ' by ' +
        (regional ? 'region' : 'product category'),

      series: ranked,

      answer:

        first.label +
        ' has the ' +

        (
          plan.rank === 'low'
            ? 'lowest'
            : 'highest'
        ) +

        ' ' +
        mlabel.toLowerCase() +
        ' at ' +
        amount(first.value, metric) +
        '.',

      findings: [

        share !== null

          ? first.label +
            ' represents ' +
            share.toFixed(1) +
            '% of the selected ' +
            mlabel.toLowerCase() +
            '.'

          : 'Average order value is weighted by order count.',

        second

          ? 'The next comparison is ' +
            comparisonText(second, metric) +
            '.'

          : 'Only one group matches the selected filters.',

        'Analysis covers ' +
          rows.length +
          ' monthly ledger records.'

      ],

      recommendation:

        plan.rank === 'low'

          ? 'Review the lower-performing group and compare its volume and order value.'

          : 'Compare the leading group with the others before deciding whether to shift resources.',

      method:

        metric === 'aov'

          ? 'Sum of revenue divided by sum of orders for each group.'

          : 'Sum of ' +
            mlabel.toLowerCase() +
            ' across the matching rows, grouped by ' +
            (regional ? 'region' : 'category') +
            '.'

    };

  }

  /* =========================================
     MONTHLY TRENDS AND TOTALS
     ========================================= */

  if (

    plan.type === 'trend' ||
    plan.type === 'total'

  ) {

    if (

      plan.type === 'trend' &&
      series.length < 2

    ) {

      return insufficient(
        r,
        'A monthly trend needs at least two months. Select a quarter or the full sample year.'
      );

    }

    const change =

      series.length > 1

        ? pct(
          series[0].value,
          series.at(-1).value
        )

        : null;

    const best =

      [...series].sort(
        (a, b) => b.value - a.value
      )[0];

    return {

      ...r,

      title:

        plan.type === 'trend'

          ? 'Monthly ' + mlabel.toLowerCase()

          : 'Selected ' + mlabel.toLowerCase(),

      series:

        series.length > 1

          ? series

          : groups(
            rows,
            'region',
            REGIONS,
            metric
          ),

      style:

        series.length > 1
          ? 'line'
          : 'bar',

      answer:

        plan.type === 'trend' &&
        change !== null

          ? mlabel +
            ' changed ' +
            signed(change) +
            ' from ' +
            series[0].label +
            ' to ' +
            series.at(-1).label +
            '.'

          : 'The selected ' +
            mlabel.toLowerCase() +
            ' is ' +
            amount(all[metric], metric) +
            '.',

      findings: [

        'Selected revenue: ' +
          money(all.revenue) +
          ' across ' +
          integer(all.orders) +
          ' orders.',

        'Weighted average order value: ' +
          money(all.aov) +
          '.',

        best

          ? 'Highest observed month: ' +
            comparisonText(best, metric) +
            '.'

          : ''

      ],

      recommendation:

        'Use the monthly observations and underlying records to investigate material differences.',

      method:

        (
          metric === 'aov'

            ? 'Revenue divided by orders, not an unweighted average of row averages.'

            : 'Sum of matching row ' +
              mlabel.toLowerCase() +
              '.'
        ) +

        (
          change !== null

            ? ' Percentage change is relative to the first selected month.'

            : ''
        )

    };

  }

  /* =========================================
     REVENUE DRIVER ANALYSIS
     ========================================= */

  if (plan.type === 'drivers') {

    if (series.length < 2) {

      return insufficient(
        r,
        'Select at least two months to compare revenue drivers.'
      );

    }

    const a = series[0];

    const b = series.at(-1);

    const av = totals(a.rows);

    const bv = totals(b.rows);

    const change = pct(
      av.revenue,
      bv.revenue
    );

    const volume =
      (bv.orders - av.orders) *
      av.aov;

    const basket =
      bv.orders *
      (bv.aov - av.aov);

    const volChange = pct(
      av.orders,
      bv.orders
    );

    const basketChange = pct(
      av.aov,
      bv.aov
    );

    return {

      ...r,

      title: 'Revenue movement and drivers',

      series,

      style: 'line',

      answer:

        'Revenue ' +

        (
          bv.revenue < av.revenue

            ? 'declined'

            : 'increased'
        ) +

        ' ' +

        Math.abs(change ?? 0).toFixed(1) +

        '% from ' +

        a.label +

        ' to ' +

        b.label +

        '.',

      findings: [

        'Orders changed ' +
          signed(volChange ?? 0) +
          ' (' +
          integer(av.orders) +
          ' → ' +
          integer(bv.orders) +
          ').',

        'Average order value changed ' +
          signed(basketChange ?? 0) +
          ' (' +
          money(av.aov) +
          ' → ' +
          money(bv.aov) +
          ').',

        'Volume contribution: ' +
          (volume >= 0 ? '+' : '−') +
          money(Math.abs(volume)) +
          '. Order-value contribution: ' +
          (basket >= 0 ? '+' : '−') +
          money(Math.abs(basket)) +
          '.'

      ],

      recommendation:

        Math.abs(volume) > Math.abs(basket)

          ? 'Investigate changes in order volume, such as channel performance and repeat purchase activity. The ledger alone does not establish the cause.'

          : 'Investigate basket composition and pricing. The ledger alone cannot establish the cause.',

      method:

        'Exact decomposition: volume effect = change in orders × initial average order value; basket effect = final orders × change in average order value. Effects sum to the revenue change (before rounding).'

    };

  }

  /* =========================================
     ANOMALY DETECTION
     ========================================= */

  if (plan.type === 'anomaly') {

    let candidates = [];

    for (const region of REGIONS) {

      const regionSeries = monthly(

        rows.filter(
          x => x.region === region
        ),

        metric

      );

      for (
        let i = 1;
        i < regionSeries.length;
        i++
      ) {

        const change = pct(

          regionSeries[i - 1].value,

          regionSeries[i].value

        );

        if (change !== null) {

          candidates.push({

            region,

            previous: regionSeries[i - 1],

            current: regionSeries[i],

            change,

            series: regionSeries

          });

        }

      }

    }

    const outlier = candidates.sort(

      (a, b) =>

        Math.abs(b.change) -
        Math.abs(a.change)

    )[0];

    if (!outlier) {

      return insufficient(
        r,
        'Anomaly checks require two or more months for at least one region.'
      );

    }

    const flagged =
      Math.abs(outlier.change) >= 15;

    return {

      ...r,

      title:

        flagged

          ? 'Unusual month-to-month movement'

          : 'Largest observed movement',

      series: outlier.series,

      style: 'line',

      rows: rows.filter(
        x => x.region === outlier.region
      ),

      answer:

        outlier.region +

        ' changed ' +

        signed(outlier.change) +

        ' between ' +

        outlier.previous.label +

        ' and ' +

        outlier.current.label +

        (
          flagged

            ? ', exceeding the 15% review threshold.'

            : ', below the 15% review threshold.'
        ),

      findings: [

        'Previous month: ' +
          amount(
            outlier.previous.value,
            metric
          ) +
          '.',

        'Later month: ' +
          amount(
            outlier.current.value,
            metric
          ) +
          '.',

        flagged

          ? 'Flagged for review; it is not proof of a fault.'

          : 'No movement crossed the configured review threshold.'

      ],

      recommendation:

        'Review campaign, pricing and fulfilment records alongside the movement before drawing a causal conclusion.',

      method:

        'Compare consecutive monthly totals within each region. Rank absolute percentage changes and flag movements of at least 15%. This is a rule-based threshold, not a statistical anomaly model.'

    };

  }

  /* =========================================
     REVENUE FORECASTING
     ========================================= */

  if (plan.type === 'forecast') {

    if (series.length < 3) {

      return insufficient(
        r,
        'Forecasting requires at least three historical months in the selected period.'
      );

    }

    const train = series.slice(-3);

    const delta =

      (
        train.at(-1).value -
        train[0].value
      ) / 2;

    const prediction = Math.max(

      0,

      train.at(-1).value + delta

    );

    const last = MONTHS.indexOf(
      train.at(-1).label
    );

    const next =

      MONTHS[(last + 1) % 12] +

      ' ' +

      (last === 11 ? YEAR + 1 : YEAR);

    const observations =
      train.map(x => ({ ...x }));

    observations.push({

      label: next,

      value: prediction,

      rows: train.flatMap(x => x.rows),

      forecast: true

    });

    return {

      ...r,

      title: 'Illustrative next-month forecast',

      series: observations,

      style: 'line',

      rows: train.flatMap(x => x.rows),

      answer:

        'The next-month ' +

        mlabel.toLowerCase() +

        ' estimate for ' +

        next +

        ' is ' +

        amount(prediction, metric) +

        '.',

      findings: [

        'Last observed month: ' +

          comparisonText(
            train.at(-1),
            metric
          ) +

          '.',

        'Average monthly change across the final three observations: ' +

          (delta < 0 ? '−' : '+') +

          amount(Math.abs(delta), metric) +

          '.',

        'Forecast is an illustrative linear extrapolation, not a guaranteed outcome.'

      ],

      recommendation:

        'Treat the estimate as one scenario and compare with planned campaigns, capacity and seasonality.',

      method:

        'Fit a simple end-to-end monthly change over the last three values: next = final + (final − first) / 2, bounded below by zero. Only the three historical months are used.',

      warning:

        'Projected values are estimates, not source records.'

    };

  }

  /* =========================================
     QUARTER-ON-QUARTER COMPARISON
     ========================================= */

  if (plan.type === 'quarter') {

    const lastMonth = Math.max(
      ...rows.map(r => r.monthIndex)
    );

    const qIndex = Math.floor(
      lastMonth / 3
    );

    if (

      qIndex === 0 &&
      !plan.compareQuarters?.length

    ) {

      return insufficient(
        r,
        'The sample begins in Q1 2026, so it has no earlier quarter for comparison.'
      );

    }

    const [prior, current] =

      plan.compareQuarters?.length === 2

        ? plan.compareQuarters

        : [
          'Q' + qIndex,
          'Q' + (qIndex + 1)
        ];

    const compared = [

      prior,

      current

    ].map(label => {

      const data = subset(
        plan.scope,
        { period: label }
      );

      return {

        label,

        value: totals(data)[metric],

        rows: data

      };

    });

    const change = pct(

      compared[0].value,

      compared[1].value

    );

    return {

      ...r,

      title:

        'Quarter-on-quarter ' +
        mlabel.toLowerCase(),

      series: compared,

      rows: compared.flatMap(x => x.rows),

      scope:

        scopeLabel({
          ...plan.scope,
          period: 'All'
        }) +

        ' · ' +

        prior +

        ' vs ' +

        current,

      answer:

        mlabel +

        ' changed ' +

        (
          change === null

            ? 'from a zero baseline'

            : signed(change)
        ) +

        ' from ' +

        prior +

        ' to ' +

        current +

        '.',

      findings: [

        prior +
          ': ' +
          amount(
            compared[0].value,
            metric
          ) +
          '.',

        current +
          ': ' +
          amount(
            compared[1].value,
            metric
          ) +
          '.',

        'Both figures use complete quarters and the same region and category filters.'

      ],

      recommendation:

        'Compare volume and average order value to understand what contributed to the change.',

      method:

        'Aggregate all three months of each complete quarter. Percentage change = (current − previous) / previous × 100.'

    };

  }

  return insufficient(

    r,

    'This analysis is not supported by the local demonstration.'

  );

}

/* =========================================
   DYNAMIC DATA VISUALISATION
   ========================================= */

const NS = 'http://www.w3.org/2000/svg';

function svg(
  tag,
  attrs = {},
  textContent
) {

  const node = document.createElementNS(
    NS,
    tag
  );

  for (const [k, v] of Object.entries(attrs)) {

    node.setAttribute(
      k,
      String(v)
    );

  }

  if (textContent !== undefined) {

    node.textContent = String(textContent);

  }

  return node;

}

function compact(v, metric) {

  if (v >= 1000000) {

    return (

      (metric === 'orders' ? '' : '$') +

      (v / 1000000).toFixed(1) +

      'm'

    );

  }

  if (v >= 1000) {

    return (

      (metric === 'orders' ? '' : '$') +

      (v / 1000).toFixed(
        v >= 10000 ? 0 : 1
      ) +

      'k'

    );

  }

  return amount(v, metric);

}

/* =========================================
   DYNAMIC LINE CHART
   ========================================= */

function linePlot(result, selected = -1) {

  const data = result.series;

  const width = 640;

  const height = 220;

  const L = 64;

  const R = 24;

  const top = 16;

  const bottom = 28;

  const graphH =
    height - top - bottom;

  const rawMax = Math.max(
    1,
    ...data.map(d => d.value)
  );

  const step =

    Math.pow(
      10,
      Math.floor(Math.log10(rawMax))
    ) / 2;

  const max =
    Math.ceil(rawMax / step) * step;

  const x = i =>

    L +
    (width - L - R) *

    (
      data.length === 1
        ? .5
        : i / (data.length - 1)
    );

  const y = v =>

    top +
    graphH *
    (1 - v / max);

  const plot = svg('svg', {

    viewBox:
      '0 0 ' + width + ' ' + height,

    role: 'img',

    'aria-label':
      result.title + ' line chart',

    class: 'bi-line-plot',

    preserveAspectRatio:
      'xMidYMid meet'

  });

  /* Grid lines */

  for (let i = 0; i <= 4; i++) {

    const value = max * i / 4;

    const yy = y(value);

    plot.append(

      svg('line', {

        x1: L,

        y1: yy,

        x2: width - R,

        y2: yy,

        stroke: '#dce6f5',

        'stroke-width': 1

      }),

      svg(

        'text',

        {
          x: L - 9,
          y: yy + 4,
          'text-anchor': 'end',
          fill: '#667b9c',
          'font-size': 10
        },

        compact(value, result.metric)

      )

    );

  }

  /* Historical line */

  if (data.length > 1) {

    const observed = data.filter(
      d => !d.forecast
    );

    const path = observed.map(

      (d, i) =>

        (i ? 'L' : 'M') +

        x(i) +

        ' ' +

        y(d.value)

    ).join(' ');

    const area =

      path +

      ' L ' +

      x(observed.length - 1) +

      ' ' +

      y(0) +

      ' L ' +

      x(0) +

      ' ' +

      y(0) +

      ' Z';

    plot.append(

      svg('path', {

        d: area,

        fill: '#1450e0',

        'fill-opacity': .08

      }),

      svg('path', {

        d: path,

        fill: 'none',

        stroke: '#1450e0',

        'stroke-width': 3,

        'stroke-linecap': 'round',

        'stroke-linejoin': 'round'

      })

    );

    /* Projected forecast line */

    if (data.at(-1).forecast) {

      let last = data.length - 1;

      plot.append(

        svg('path', {

          d:

            'M' +

            x(last - 1) +

            ' ' +

            y(data[last - 1].value) +

            ' L' +

            x(last) +

            ' ' +

            y(data[last].value),

          fill: 'none',

          stroke: '#148b69',

          'stroke-width': 3,

          'stroke-dasharray': '7 5',

          'stroke-linecap': 'round'

        })

      );

    }

  }

  /* Plot points and labels */

  data.forEach((d, i) => {

    if (

      i === 0 ||

      i === data.length - 1 ||

      data.length <= 6 ||

      i % 2 === 0

    ) {

      plot.append(

        svg(

          'text',

          {

            x: x(i),

            y: height - 8,

            'text-anchor':

              i === data.length - 1

                ? 'end'

                : i === 0

                  ? 'start'

                  : 'middle',

            fill: '#617394',

            'font-size': 10

          },

          d.label

        )

      );

    }

    if (i === selected) {

      plot.append(

        svg('line', {

          x1: x(i),

          x2: x(i),

          y1: y(d.value),

          y2: y(0),

          stroke: '#1450e0',

          'stroke-dasharray': '3 3'

        })

      );

    }

    const point = svg('circle', {

      cx: x(i),

      cy: y(d.value),

      r: i === selected ? 6 : 4,

      fill:

        d.forecast
          ? '#148b69'
          : '#1450e0',

      stroke: '#fff',

      'stroke-width': 2

    });

    point.append(

      svg(

        'title',

        {},

        d.label +

          ': ' +

          amount(d.value, result.metric) +

          (
            d.forecast
              ? ' (forecast)'
              : ''
          )

      )

    );

    plot.append(point);

  });

  return plot;

}

/* =========================================
   INTERACTIVE BAR CHART
   ========================================= */

function chart(

  result,

  selected = -1,

  onSelect = null,

  preview = false

) {

  const max = Math.max(

    1,

    ...result.series.map(x => x.value)

  );

  const entries = result.series;

  const wrapper = el('div', {

    class:

      'bi-chart' +

      (
        preview
          ? ' bi-preview-chart'
          : ''
      )

  });

  if (!entries.length) {

    wrapper.append(

      T(
        'p',
        'bi-empty',
        'No chart available for this selection.'
      )

    );

    return wrapper;

  }

  if (

    result.style === 'line' &&
    !preview

  ) {

    wrapper.append(
      linePlot(result, selected)
    );

  }

  const controls = el('div', {

    class:

      result.style === 'line' && !preview

        ? 'bi-point-list'

        : 'bi-bar-list',

    role: 'group',

    'aria-label': 'Chart values'

  });

  entries.forEach((d, i) => {

    const cls =

      'bi-chart-item' +

      (i === selected ? ' is-active' : '') +

      (d.forecast ? ' is-forecast' : '');

    const content = [

      el(

        'span',

        { class: 'bi-chart-label' },

        T('span', '', d.label),

        T(

          'strong',

          '',

          amount(d.value, result.metric) +

          (d.forecast ? ' est.' : '')

        )

      ),

      el(

        'span',

        {
          class: 'bi-bar-track',
          'aria-hidden': 'true'
        },

        el('span', {

          style:

            '--bi-fill:' +

            d.value / max * 100 +

            '%'

        })

      )

    ];

    if (onSelect) {

      controls.append(

        el(

          'button',

          {
            type: 'button',

            class: cls,

            'aria-pressed':
              String(selected === i),

            onclick: () => onSelect(i)
          },

          ...content

        )

      );

    } else {

      controls.append(

        el(

          'div',

          { class: cls },

          ...content

        )

      );

    }

  });

  wrapper.append(controls);

  return wrapper;

}

/* =========================================
   INITIAL DEMONSTRATION QUERY
   ========================================= */

const examplePlan = () => ({

  type: 'regions',

  scope: {
    ...DEFAULT_SCOPE
  },

  metric: 'revenue',

  rank: 'high',

  compareRegions: [],

  compareCategories: []

});

const option = (value, label = value) =>

  el('option', { value }, label);

function field(label, control) {

  return el(

    'label',

    { class: 'bi-field' },

    T('span', '', label),

    control

  );

}

/* =========================================
   INITIALISE INTELLIGENT DATA ANALYST
   ========================================= */

export function initAnalytics() {

  const root = $('#bi-dashboard');

  if (

    !root ||

    root.dataset.biReady === 'true'

  ) {

    return;

  }

  root.dataset.biReady = 'true';

  let plan = examplePlan();

  let result = analyse(plan);

  let used = 0;

  let history = [];

  let sourceOpen = false;

  let selected = -1;

  let page = 0;

  const PAGE_SIZE = 8;

  /* =========================================
     WORKSPACE DOM ELEMENTS
     ========================================= */

  const notice = el('p', {
    class: 'bi-notice',
    role: 'status'
  });

  const quota = el('div', {
    class: 'bi-quota'
  });

  const metrics = el('div', {
    class: 'bi-metrics'
  });

  const conversation = el('div', {
    class: 'bi-conversation',
    role: 'log',
    'aria-label': 'Question and answer history'
  });

  const examples = el('div', {
    class: 'bi-examples'
  });

  const response = el('section', {
    class: 'bi-response',
    'aria-label': 'Analysis result'
  });

  const explanation = el('section', {
    class: 'bi-response bi-explanation',
    'aria-label': 'Findings and calculation method'
  });

  const plot = el('div', {
    class: 'bi-plot'
  });

  const sources = el('section', {
    id: 'bi-sources',
    class: 'bi-sources',
    'aria-label': 'Source records',
    hidden: true
  });

  const scopeCaption = el('p', {
    class: 'bi-scope'
  });


  /* =========================================
     DATA FILTERS
     ========================================= */

  const region = el(

    'select',

    {
      'aria-label': 'Region filter'
    },

    option('All', 'All regions'),

    ...REGIONS.map(v => option(v))

  );

  const period = el(

    'select',

    {
      'aria-label': 'Period filter'
    },

    option('All', 'Full year 2026'),

    ...[
      'Q1',
      'Q2',
      'Q3',
      'Q4'
    ].map(v => option(v, v + ' 2026')),

    ...MONTHS.map(
      v => option(v, v + ' 2026')
    )

  );

  const category = el(

    'select',

    {
      'aria-label': 'Category filter'
    },

    option('All', 'All categories'),

    ...CATEGORIES.map(v => option(v))

  );

  const lock = () =>

    used >= QUERY_LIMIT;

  const announce = message => {

    notice.textContent = message;

  };

  const syncFilters = () => {

    region.value = plan.scope.region;

    period.value = plan.scope.period;

    category.value = plan.scope.category;

  };

  /* =========================================
     RESET DEMO
     ========================================= */

  const reset = B(

    'Reset demo',

    'bi-reset',

    () => {

      plan = examplePlan();

      result = analyse(plan);

      used = 0;

      history = [];

      sourceOpen = false;

      selected = -1;

      page = 0;



      syncFilters();

      render();

      announce(
        'Workspace reset. All ten analytical questions are available.'
      );

    }

  );

  /* =========================================
     SOURCE RECORDS TOGGLE
     ========================================= */

  const sourceButton = B(

    'Inspect source records',

    'bi-secondary',

    () => {

      sourceOpen = !sourceOpen;

      if (!sourceOpen) {

        selected = -1;

        page = 0;

        renderPlot();

      }

      renderSources();

    },

    false,

    {
      'aria-expanded': 'false',
      'aria-controls': 'bi-sources'
    }

  );

  /* =========================================
     PROCESS CONVERSATIONAL QUERIES
     ========================================= */

  function ask(value) {

    if (lock()) {

      announce(
        'Query limit reached. Reset the demo to ask another question.'
      );

      return;

    }

    const cleaned = value.trim();

    if (!cleaned) {

      announce(
        'Type a question or choose a suggestion.'
      );

      return;

    }

    const next = interpretQuestion(

      cleaned,

      plan.scope,

      plan

    );

    if (!next) {

      announce(
        'That question is outside this local demo. Try revenue, orders, regions, product categories, trends, anomalies or forecasting. No query used.'
      );

      return;

    }

    used++;

    plan = next;

    result = analyse(plan);

    history.push({

      q: cleaned,

      answer: result.answer

    });

    selected = -1;

    page = 0;

    sourceOpen = false;

    syncFilters();

    render();

    announce(

      'Analysis updated. ' +

      (QUERY_LIMIT - used) +

      ' of ' +

      QUERY_LIMIT +

      ' questions remaining.'

    );

    conversation.scrollTop =
      conversation.scrollHeight;

  }



  /* =========================================
     APPLY FILTERS
     ========================================= */

  function changeFilters() {

    plan = {

      ...plan,

      scope: {

        region: region.value,

        period: period.value,

        category: category.value

      },

      compareRegions: [],

      compareCategories: [],

      compareQuarters: []

    };

    // Filtering to one specific region or
    // category changes a group comparison
    // into a total for that group.

    if (

      (

        plan.type === 'regions' &&

        plan.scope.region !== 'All'

      ) ||

      (

        plan.type === 'categories' &&

        plan.scope.category !== 'All'

      )

    ) {

      plan.type = 'total';

    }

    result = analyse(plan);

    selected = -1;

    page = 0;

    render();

    announce(
      'Filters applied to the current calculation. No query used.'
    );

  }

  [
    region,
    period,
    category
  ].forEach(control =>

    control.addEventListener(
      'change',
      changeFilters
    )

  );

  /* =========================================
     CONVERSATIONAL ASSISTANT PANEL
     ========================================= */

const panel = el(

  'aside',

  { class: 'bi-assistant' },

  el(

    'div',

    { class: 'bi-assistant-heading' },

    T('h4', '', 'Ask the analyst'),

    T(
      'span',
      'bi-muted',
      'Explore your business data'
    )

  ),

  conversation,

  el(

    'div',

    { class: 'bi-suggestions' },

    T('h4', '', 'Choose a question'),

    examples

  )

);

  /* =========================================
     ANALYTICAL WORKSPACE
     ========================================= */

  const output = el(

    'div',

    { class: 'bi-answer-workspace' },

    scopeCaption,

    response,

    plot,

    explanation,

    el(

      'div',

      { class: 'bi-source-actions' },

      sourceButton

    ),

    sources

  );

  /* =========================================
     COMPLETE DASHBOARD STRUCTURE
     ========================================= */

  root.replaceChildren(

    el(

      'header',

      { class: 'bi-top' },

      el(

        'div',

        {},

        T(
          'span',
          'bi-eyebrow',
          'CONVERSATIONAL ANALYTICS'
        ),

        T('h3', '', 'Business intelligence'),

        T(
          'p',
          '',
          'Ask questions of the sales ledger and trace every insight back to its records.'
        )

      ),

      el(

        'div',

        { class: 'bi-top-right' },

        T(
          'span',
          '',
          'Fictional sales data · 2026'
        ),

        reset

      )

    ),

    el(

      'div',

      { class: 'bi-body' },

      quota,

      el(

        'div',

        { class: 'bi-filterbar' },

        field('Region', region),

        field('Period', period),

        field('Product category', category)

      ),

      metrics,

      el(

        'div',

        { class: 'bi-layout' },

        panel,

        output

      ),

      notice,

      T(

        'p',

        'bi-disclaimer',

        'This demo uses 144 fictional sales records and deterministic question matching. Charts and calculations are computed locally. No live model, database connection or personal data is used.'

      )

    )

  );

  /* =========================================
     QUERY USAGE LIMIT
     ========================================= */

  function renderQuota() {

    quota.replaceChildren(

      el(

        'div',

        {},

        T(

          'strong',

          '',

          QUERY_LIMIT - used +

          ' / ' +

          QUERY_LIMIT +

          ' analytical queries remaining'

        ),

        T(

          'span',

          '',

          lock()

            ? 'Limit reached. Review the results or reset the workspace.'

            : 'Filters and source inspection do not consume queries.'

        )

      ),

      el(

        'div',

        {
          class: 'bi-quota-track',
          'aria-hidden': 'true'
        },

        el('span', {

          style:

            '--bi-fill:' +

            (used / QUERY_LIMIT * 100) +

            '%'

        })

      )

    );

    examples.replaceChildren(

      ...QUESTIONS.map(q => B(

        q,

        'bi-question-chip',

        () => ask(q),

        lock()

      ))

    );

  }

  /* =========================================
     LIVE BUSINESS METRICS
     ========================================= */

  function renderMetrics() {

    const rows = subset(
      plan.scope
    ).filter(x =>

      (

        !plan.compareRegions?.length ||

        plan.compareRegions.includes(x.region)

      ) &&

      (

        !plan.compareCategories?.length ||

        plan.compareCategories.includes(x.category)

      )

    );

    const v = totals(rows);

    const items = [

      [
        'Revenue',
        money(v.revenue),
        'Selected filter scope'
      ],

      [
        'Orders',
        integer(v.orders),
        'Combined order volume'
      ],

      [
        'Average order value',
        money(v.aov),
        'Revenue ÷ orders'
      ],

      [
        'Source records',
        integer(rows.length),
        'Monthly sales ledger'
      ]

    ];

    metrics.replaceChildren(

      ...items.map(

        ([label, value, hint], i) => el(

          'div',

          {
            class:
              'bi-metric bi-metric-' + i
          },

          T('span', '', label),

          T('strong', '', value),

          T('small', '', hint)

        )

      )

    );

  }

  /* =========================================
     CONVERSATION HISTORY
     ========================================= */

  function renderConversation() {

    conversation.replaceChildren();

    if (!history.length) {

      conversation.append(

        el(

          'div',

          {
            class: 'bi-assistant-message'
          },

          T('strong', '', 'Analyst'),

          T(
            'p',
            '',
            'Select a question below to explore business performance, identify trends and discover actionable insights.'
          )

        )

      );

      return;

    }

    for (const item of history) {

      conversation.append(

        el(

          'div',

          {
            class: 'bi-user-message'
          },

          T('span', '', 'You'),

          T('p', '', item.q)

        ),

        el(

          'div',

          {
            class: 'bi-assistant-message'
          },

          T('strong', '', 'Analyst'),

          T('p', '', item.answer)

        )

      );

    }

  }

  /* =========================================
     ANALYTICAL ANSWER AND EXPLANATION
     ========================================= */

  function renderResponse() {

    scopeCaption.textContent =
      result.scope;

    response.replaceChildren(

      el(

        'div',

        { class: 'bi-answer-head' },

        T(

          'span',

          'bi-answer-label',

          history.length

            ? 'ANALYSIS RESULT'

            : 'SAMPLE ANALYSIS'

        ),

        T('h4', '', result.title),

        T(
          'p',
          'bi-answer-text',
          result.answer
        )

      )

    );

    explanation.replaceChildren(

      result.findings.filter(Boolean).length

        ? el(

          'ul',

          { class: 'bi-findings' },

          ...result.findings

            .filter(Boolean)

            .map(v => el('li', {}, v))

        )

        : el('div', {}),

      el(

        'div',

        { class: 'bi-recommendation' },

        T(
          'strong',
          '',
          'Suggested next action'
        ),

        T(
          'p',
          '',
          result.recommendation
        )

      ),

      el(

        'div',

        { class: 'bi-method' },

        T(
          'strong',
          '',
          'How it was calculated'
        ),

        T(
          'p',
          '',
          result.method
        )

      ),

      result.warning

        ? T(
          'p',
          'bi-warning',
          result.warning
        )

        : el('span', {})

    );

  }

  /* =========================================
     CHART RENDERING AND DRILL-DOWN
     ========================================= */

  function renderPlot() {

    plot.replaceChildren(

      el(

        'div',

        { class: 'bi-plot-heading' },

        T('h4', '', 'Data visualisation'),

        T(
          'span',
          'bi-muted',
          'Select a value to inspect its source'
        )

      ),

      chart(

        result,

        selected,

        i => {

          selected =

            selected === i

              ? -1

              : i;

          sourceOpen = true;

          page = 0;

          renderPlot();

          renderSources();

          const buttons = plot.querySelectorAll(

            'button.bi-chart-item'

          );

          buttons[i]?.focus({

            preventScroll: true

          });

        }

      )

    );

  }

  /* =========================================
     TRACEABLE SOURCE SALES RECORDS
     ========================================= */

  function renderSources() {

    sources.hidden = !sourceOpen;

    sourceButton.setAttribute(

      'aria-expanded',

      String(sourceOpen)

    );

    sourceButton.textContent =

      sourceOpen

        ? 'Hide source records'

        : 'Inspect source records';

    if (!sourceOpen) {

      return;

    }

    const selectedSeries =

      selected >= 0

        ? result.series[selected]

        : null;

    const rows =

      selectedSeries

        ? selectedSeries.rows

        : result.rows;

    page = Math.max(

      0,

      Math.min(

        page,

        Math.ceil(
          rows.length / PAGE_SIZE
        ) - 1

      )

    );

    const visibleRows = rows.slice(

      page * PAGE_SIZE,

      (page + 1) * PAGE_SIZE

    );

    const table = el(

      'table',

      { class: 'bi-source-table' },

      el(

        'thead',

        {},

        el(

          'tr',

          {},

          ...[
            'Month',
            'Region',
            'Category',
            'Orders',
            'Revenue'
          ].map(label => el(

            'th',

            { scope: 'col' },

            label

          ))

        )

      ),

      el(

        'tbody',

        {},

        ...visibleRows.map(row => el(

          'tr',

          {},

          ...[

            row.month + ' ' + YEAR,

            row.region,

            row.category,

            integer(row.orders),

            money(row.revenue)

          ].map(v => el('td', {}, v))

        ))

      )

    );

    sources.replaceChildren(

      el(

        'div',

        { class: 'bi-source-head' },

        el(

          'div',

          {},

          T(
            'h4',
            '',
            'Source sales records'
          ),

          T(

            'p',

            'bi-muted',

            (

              selectedSeries

                ? selectedSeries.forecast

                  ? 'Historical inputs for forecast · '

                  : selectedSeries.label + ' · '

                : 'All matching records · '

            ) +

            rows.length +

            ' records'

          )

        ),

        selected >= 0

          ? B(

            'Clear selection',

            'bi-secondary',

            () => {

              selected = -1;

              page = 0;

              renderPlot();

              renderSources();

            }

          )

          : el('span', {})

      ),

      rows.length

        ? el(

          'div',

          {
            class: 'bi-table-scroll',
            tabindex: 0,
            role: 'region',
            'aria-label': 'Scrollable sales records'
          },

          table

        )

        : T(
          'p',
          'bi-empty',
          'No matching source rows.'
        ),

      el(

        'div',

        { class: 'bi-pager' },

        T(

          'span',

          'bi-muted',

          rows.length

            ? (page * PAGE_SIZE + 1) +

              '–' +

              Math.min(
                (page + 1) * PAGE_SIZE,
                rows.length
              ) +

              ' of ' +

              rows.length

            : '0 records'

        ),

        el(

          'div',

          {},

          B(

            'Previous',

            'bi-secondary',

            () => {

              page--;

              renderSources();

            },

            page === 0

          ),

          B(

            'Next',

            'bi-secondary',

            () => {

              page++;

              renderSources();

            },

            (page + 1) * PAGE_SIZE >= rows.length

          )

        )

      )

    );

  }

  /* =========================================
     RENDER ENTIRE WORKSPACE
     ========================================= */

  function render() {

    renderQuota();

    renderMetrics();

    renderConversation();

    renderResponse();

    renderPlot();

    renderSources();

  }

  syncFilters();

  render();

}

/* =========================================
   ANIMATED BUSINESS INTELLIGENCE PREVIEW

   Compatible with the existing
   showcase.js animation engine.
   ========================================= */

function scene(step) {

  const plan = examplePlan();

  const result = analyse(plan);

  const labels = [

    'Question received',

    'Source rows selected',

    'Results calculated',

    'Insight ready'

  ];

  const top = result.series[0];

  const runner = result.series[1];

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

        T(
          'h4',
          '',
          'Business intelligence'
        ),

        T(
          'p',
          '',
          'Fictional sales ledger · Q4 2026'
        )

      ),

      T(

        'span',

        'sc-status ' +

        (
          step === 3

            ? 'sc-positive'

            : ''
        ),

        labels[step]

      )

    ),

    /* Animated content */

    el(

      'div',

      { class: 'sc-two sc-bi-preview' },

      /* Business question */

      el(

        'div',

        {
          class: 'sc-card bi-preview-question'
        },

        T(
          'span',
          'sc-label',
          'Business question'
        ),

        T(
          'h4',
          'sc-card-heading',
          'Which region generated the most revenue?'
        ),

        el(

          'div',

          { class: 'bi-preview-scope' },

          T('span', '', 'Scope'),

          T(
            'strong',
            '',
            'All regions · Q4 2026'
          )

        ),

        el(

          'div',

          { class: 'sc-data-row' },

          T(
            'span',
            '',
            'Matching ledger rows'
          ),

          T(

            'strong',

            '',

            step >= 1
              ? result.rows.length
              : '—'

          )

        ),

        el(

          'div',

          { class: 'sc-data-row' },

          T('span', '', 'Operation'),

          T(

            'strong',

            '',

            step >= 1
              ? 'Group by region'
              : '—'

          )

        ),

        T(

          'p',

          'sc-muted',

          step >= 1

            ? 'Sum revenue in each group, then compare results.'

            : 'Submit the question in plain language.'

        )

      ),

      /* Calculated result */

      el(

        'div',

        {
          class: 'sc-card bi-preview-result'
        },

        T(
          'span',
          'sc-label',
          'Calculated result'
        ),

        T(

          'h4',

          'sc-card-heading',

          step >= 2

            ? top.label + ' leads'

            : 'Analysing revenue'

        ),

        step >= 2

          ? chart(
            result,
            -1,
            null,
            true
          )

          : el(

            'div',

            {
              class: 'bi-preview-placeholder'
            },

            ...REGIONS.map(label => el(

              'div',

              {},

              T('span', '', label),

              el('i', {})

            ))

          ),

        el(

          'div',

          { class: 'sc-result' },

          T(

            'span',

            'sc-status ' +

            (
              step === 3

                ? 'sc-positive'

                : ''
            ),

            [

              'Question received',

              result.rows.length +
                ' source rows selected',

              'Regional totals calculated',

              'Evidence-backed insight'

            ][step]

          ),

          T(

            'p',

            'sc-muted',

            step === 3

              ? top.label +

                ' generated ' +

                money(top.value) +

                ', ' +

                money(top.value - runner.value) +

                ' more than ' +

                runner.label +

                '.'

              : step === 2

                ? 'The chart is calculated directly from the matching sample rows.'

                : 'The preview translates a question into a supported local calculation.'

          )

        )

      )

    )

  );

}

/* =========================================
   SHOWCASE CONFIGURATION
   ========================================= */

export const ANALYTICS_SHOWCASE = {

  select: '.demo-bi',

  id: 'business-intelligence',

  industry: 'Conversational business intelligence',

  title: 'Your data, in conversation.',

  text: 'Turn everyday business questions into actionable insights, interactive visualisations and evidence-backed decisions.',

  detailLabel: 'Try the intelligent data analyst',

  steps: [

    [

      'Ask',

      'A business question arrives in everyday language.'

    ],

    [

      'Analyse',

      'The relevant ledger records are selected and grouped.'

    ],

    [

      'Visualise',

      'A chart is calculated from the underlying sample data.'

    ],

    [

      'Decide',

      'The analyst explains the result and identifies a practical next step.'

    ],

  ],

  scene,

};