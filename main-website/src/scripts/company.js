/**
 * LUCID CLAY — COMPANY IDENTITY
 * Static 3D logo with continuous architectural line flow.
 */

import { markSVG } from '../mark/svg.js';

export function initCompany() {

  const section = document.querySelector(
    '#company.lc-company'
  );

  if (
    !section ||
    section.dataset.companyReady === 'true'
  ) {
    return;
  }

  const stage = section.querySelector(
    '.lc-company-stage'
  );

  const blueprint = section.querySelector(
    '.lc-company-blueprint svg'
  );

  const solid = section.querySelector(
    '.lc-company-solid'
  );

  if (!stage || !blueprint || !solid) {
    return;
  }


  /* =========================================
     SVG ELEMENT HELPER
     ========================================= */

  const ns = 'http://www.w3.org/2000/svg';

  const node = (tag, attrs = {}) => {

    const el = document.createElementNS(
      ns,
      tag
    );

    Object.entries(attrs).forEach(
      ([key, value]) => {

        el.setAttribute(key, String(value));

      }
    );

    return el;

  };


  /* =========================================
     ORIGINAL SOLID LOGO
     ========================================= */

  solid.innerHTML = markSVG({

    attrs: 'aria-hidden="true" focusable="false"'

  });

  const svg = solid.querySelector('svg');

  if (!svg) {
    return;
  }

  const box = svg.viewBox.baseVal;

  const defs = node('defs');

  const materials = new Map();


  /* =========================================
     THREE-DIMENSIONAL MATERIAL LIGHTING
     ========================================= */

  function tone(hex, target, amount) {

    return '#' + hex
      .slice(1)
      .match(/../g)
      .map(part =>

        Math.round(

          parseInt(part, 16) * (1 - amount)

          + target * amount

        )
        .toString(16)
        .padStart(2, '0')

      )
      .join('');

  }


  svg.querySelectorAll(
    'g[data-block] path[fill]'
  ).forEach(path => {

    const colour = path.getAttribute('fill');

    if (!/^#[0-9a-f]{6}$/i.test(colour)) {
      return;
    }

    if (!materials.has(colour)) {

      const id =
        'lc-cp-material-' + materials.size;

      const gradient = node(
        'linearGradient',
        {

          id,

          gradientUnits: 'userSpaceOnUse',

          x1: box.x,

          y1: box.y,

          x2: box.x + box.width,

          y2: box.y + box.height

        }
      );

      [

        ['0%', tone(colour, 255, .17)],

        ['54%', colour],

        ['100%', tone(colour, 0, .15)]

      ].forEach(([offset, color]) => {

        gradient.append(

          node('stop', {

            offset,

            'stop-color': color

          })

        );

      });

      defs.append(gradient);

      materials.set(colour, id);

    }

    const paint =
      'url(#' + materials.get(colour) + ')';

    path.setAttribute('fill', paint);

    path.setAttribute('stroke', paint);

  });

  svg.prepend(defs);


  /* =========================================
     ARCHITECTURAL EDGE MASKS
     ========================================= */

  const blocks = Array.from(

    blueprint.querySelectorAll(
      'g[data-block]'
    )

  );

  const traceDefs = node('defs');

  const bounds = blueprint.viewBox.baseVal;


  blocks.forEach((group, index) => {

    group.querySelectorAll(
      '.b-edge'
    ).forEach(path => {

      path.removeAttribute('pathLength');

    });


    if (index === blocks.length - 1) {
      return;
    }


    const id =
      'lc-cp-visible-edge-' + index;


    const mask = node('mask', {

      id,

      maskUnits: 'userSpaceOnUse',

      maskContentUnits: 'userSpaceOnUse',

      x: bounds.x,

      y: bounds.y,

      width: bounds.width,

      height: bounds.height

    });


    mask.append(

      node('rect', {

        x: bounds.x,

        y: bounds.y,

        width: bounds.width,

        height: bounds.height,

        fill: '#fff'

      })

    );


    blocks.slice(index + 1).forEach(front => {

      front.querySelectorAll(
        '.b-fill'
      ).forEach(path => {

        mask.append(

          node('path', {

            d: path.getAttribute('d'),

            fill: '#000'

          })

        );

      });

    });


    traceDefs.append(mask);


    group.setAttribute(

      'mask',

      'url(#' + id + ')'

    );

  });


  blueprint.prepend(traceDefs);

  /* =========================================
   HIGH-DEFINITION WIREFRAME STRUCTURE
   ========================================= */

blueprint.querySelectorAll('.b-edge').forEach(path => {

  const structural = path.cloneNode(false);

  structural.setAttribute(
    'class',
    'lc-cp-structural-edge'
  );

  path.before(structural);

});

/* =========================================
   INTERACTIVE BLOCK MATERIALISATION
   ========================================= */

// Move the original material gradients into
// the architectural blueprint SVG.

blueprint.prepend(defs);

const interactiveBlocks = Array.from(
  blueprint.querySelectorAll('g[data-block]')
);

const solidBlocks = Array.from(
  svg.querySelectorAll('g[data-block]')
);


/* =========================================
   CREATE SOLID SURFACES FOR EACH BLOCK
   ========================================= */

interactiveBlocks.forEach(group => {

  const id = group.dataset.block;

  const original = solidBlocks.find(
    block => block.dataset.block === id
  );

  if (!original) {
    return;
  }

  const surface = original.cloneNode(true);

  surface.removeAttribute('data-block');

  surface.classList.add('lc-cp-surface');

  group.prepend(surface);

});


/* =========================================
   CREATE PRECISE EDGE HIT AREAS
   ========================================= */

const hitMap = node('g', {

  class: 'lc-cp-hit-map',

  'aria-hidden': 'true'

});


/*
 * Give the hidden infrastructure block
 * priority when hovering its internal edges.
 */

const hitOrder = [...interactiveBlocks].sort(
  (a, b) =>

    Number(a.dataset.block === 'cloud') -
    Number(b.dataset.block === 'cloud')
);


hitOrder.forEach(group => {

  group.querySelectorAll('.b-edge').forEach(path => {

    const hit = node('path', {

      d: path.getAttribute('d'),

      'data-cp-hit': group.dataset.block,

      class: 'lc-cp-edge-hit'

    });

    hitMap.append(hit);

  });

});

blueprint.append(hitMap);


/* =========================================
   HOVER STATE MANAGEMENT
   ========================================= */

let activeBlock = null;


function activateBlock(id) {

  if (activeBlock === id) {
    return;
  }

  activeBlock = id;

  interactiveBlocks.forEach(group => {

    group.classList.toggle(

      'lc-cp-active',

      group.dataset.block === id

    );

  });

}


/* =========================================
   POINTER INTERACTION
   ========================================= */

blueprint.addEventListener(

  'pointermove',

  event => {

    if (event.pointerType !== 'mouse') {
      return;
    }

    const target = event.target;

    const edgeHit = target.closest(
      '[data-cp-hit]'
    );

    const faceHit = target.closest(
      'g[data-block]'
    );

    const id = edgeHit

      ? edgeHit.dataset.cpHit

      : faceHit

        ? faceHit.dataset.block

        : null;

    activateBlock(id);

  }

);


blueprint.addEventListener(

  'pointerleave',

  () => activateBlock(null)

);

  section.dataset.companyReady = 'true';


  /* =========================================
     CONTINUOUS LINE FLOW
     ========================================= */

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(

      ([entry]) => {

        section.classList.toggle(

          'lc-company-inview',

          entry.isIntersecting

        );

      },

      {
        threshold: 0
      }

    );

    observer.observe(stage);

  } else {

    section.classList.add(
      'lc-company-inview'
    );

  }

}