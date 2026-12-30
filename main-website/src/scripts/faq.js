/**
 * LUCID CLAY — PROCUREMENT FLASHCARDS
 *
 * Progressive enhancement of the native FAQ.
 * Includes eight original architectural SVGs.
 */


/* =========================================
   CUSTOM ARCHITECTURAL SVG ILLUSTRATIONS
   ========================================= */

const sketches = {

  delivery: `
    <rect x="21" y="14" width="86" height="43" rx="2"/>
    <path d="M21 22h86M28 18h1m5 0h1m5 0h1"/>

    <rect x="28" y="28" width="20" height="21" rx="1"/>
    <path d="M33 33h10m-10 5h7m-7 5h10"/>

    <rect x="54" y="28" width="20" height="21" rx="1"/>
    <path d="M59 42l4-5 4 2 4-6"/>

    <rect x="80" y="28" width="20" height="21" rx="1"/>
    <path d="m85 38 4 4 7-9"/>

    <path d="M45 57v5h38v-5M36 62h56"/>
    <path d="M25 71h78"/>

    <circle class="lc-faq-paper" cx="25" cy="71" r="3"/>
    <circle class="lc-faq-paper" cx="51" cy="71" r="3"/>
    <circle class="lc-faq-paper" cx="77" cy="71" r="3"/>
    <circle class="lc-faq-paper" cx="103" cy="71" r="3"/>

    <path class="lc-faq-fine"
          d="M25 74v3m26-3v3m26-3v3m26-3v3"/>
  `,


  partnership: `
    <rect x="12" y="21" width="40" height="40" rx="2"/>

    <path d="M12 29h40M18 25h2m4 0h2M18 36h12m-12 5h17m-17 5h9"/>

    <rect x="18" y="51" width="12" height="5" rx="1"/>
    <path d="M34 53h11"/>

    <rect x="76" y="21" width="40" height="40" rx="2"/>

    <path d="M76 29h40M82 25h2m4 0h2M83 35h12v9H83zm16 0h10v9H99zm-16 14h26V55H83z"/>

    <path d="M52 36h7c0-3 2-5 5-5s5 2 5 5h7M52 46h7c0 3 2 5 5 5s5-2 5-5h7"/>

    <path d="M58 41h12m-3-3 3 3-3 3"/>

    <path class="lc-faq-dashed"
          d="M32 61v5h64v-5"/>

    <circle class="lc-faq-paper" cx="64" cy="66" r="3"/>
  `,


  integration: `
    <rect x="45" y="29" width="38" height="28" rx="3"/>

    <path d="m56 37-5 6 5 6m16-12 5 6-5 6m-4-13-8 14"/>

    <path d="M45 43H32M83 43h13M64 29V21M64 57v8"/>

    <ellipse class="lc-faq-paper"
             cx="20" cy="34" rx="11" ry="4"/>

    <path d="M9 34v17c0 5 22 5 22 0V34m-22 6c0 5 22 5 22 0m-22 6c0 5 22 5 22 0"/>

    <rect x="96" y="32" width="24" height="19" rx="1"/>

    <path d="M96 36h24m-17 16v4h10v-4m-14 4h18"/>

    <rect x="51" y="7" width="26" height="14" rx="1"/>
    <path d="M57 12h1m4 0h10m-15 4h15"/>

    <rect x="51" y="65" width="26" height="10" rx="1"/>
    <path d="M57 70h14"/>

    <circle class="lc-faq-paper" cx="38" cy="43" r="2"/>
    <circle class="lc-faq-paper" cx="90" cy="43" r="2"/>
  `,


  security: `
    <path d="M64 13c9 6 16 8 27 10v19c0 15-12 25-27 31-15-6-27-16-27-31V23c11-2 18-4 27-10Z"/>

    <path class="lc-faq-fine"
          d="M64 19c7 4 14 7 21 9v14c0 12-8 20-21 25-13-5-21-13-21-25V28c7-2 14-5 21-9Z"/>

    <rect x="54" y="40" width="20" height="17" rx="2"/>

    <path d="M58 40v-5a6 6 0 0 1 12 0v5M64 48v4"/>

    <circle cx="64" cy="47" r="1.5"/>

    <rect x="12" y="27" width="17" height="24" rx="1"/>

    <path class="lc-faq-fine"
          d="M16 33h9m-9 5h9m-9 5h6M29 39h8"/>

    <path d="M91 39h8"/>

    <rect x="99" y="27" width="17" height="24" rx="1"/>

    <path d="m103 38 3 3 6-7m-9 12h9"/>
  `,


  pricing: `
    <path d="M27 11h37l12 12v43H27Z"/>

    <path d="M64 11v12h12M35 24h19M35 31h32"/>

    <path class="lc-faq-fine"
          d="M35 40h15m6 0h11M35 47h15m6 0h11M35 54h15m6 0h11M35 58h32"/>

    <path d="M35 62h12m17 0h3"/>

    <rect class="lc-faq-paper"
          x="86" y="34" width="31" height="21" rx="2"/>

    <path d="M86 40h31M92 46h8m4 0h6"/>

    <path class="lc-faq-dashed" d="M76 45h10"/>

    <circle class="lc-faq-paper" cx="101" cy="64" r="9"/>

    <path d="m96 64 4 4 6-8"/>

    <path class="lc-faq-fine"
          d="M27 76h49m-49-3v6m49-6v6"/>
  `,


  ownership: `
    <rect x="17" y="13" width="82" height="51" rx="2"/>

    <path d="M17 22h82m-76-5h2m4 0h2m4 0h2M36 22v42"/>

    <path class="lc-faq-fine"
          d="M23 29h7m-7 5h7m-7 5h7m-7 5h7m-7 5h7"/>

    <path d="m50 32-7 7 7 7m19-14 7 7-7 7m-5-16-9 18M43 53h21"/>

    <path class="lc-faq-dashed"
          d="M99 58h13v10H84M84 64v4"/>

    <circle class="lc-faq-paper" cx="87" cy="55" r="8"/>

    <circle cx="87" cy="55" r="2.5"/>

    <path class="lc-faq-paper"
          d="M94 53h26v5h-5v5h-5v-5H94Z"/>
  `,


  support: `
    <rect x="17" y="19" width="64" height="36" rx="2"/>

    <path d="M17 25h64M23 23h1m4 0h1"/>

    <rect x="25" y="31" width="18" height="17" rx="1"/>

    <path d="m29 39 4 4 6-8M49 33h22m-22 6h19m-19 6h15"/>

    <path d="M43 55v7h12v-7m-22 7h32"/>

    <path class="lc-faq-dashed" d="M77 42h9"/>

    <path class="lc-faq-paper"
          d="M86 44v-4a16 16 0 0 1 32 0v4"/>

    <path d="M91 44v-4a11 11 0 0 1 22 0v4"/>

    <rect class="lc-faq-paper"
          x="84" y="43" width="8" height="14" rx="2"/>

    <rect class="lc-faq-paper"
          x="112" y="43" width="8" height="14" rx="2"/>

    <path d="M116 57v4q0 7-9 7h-5"/>

    <rect class="lc-faq-paper"
          x="96" y="65" width="7" height="5" rx="2"/>

    <path class="lc-faq-fine"
          d="M24 72h44m-44-3v6m44-6v6"/>
  `,


  evidence: `
    <rect class="lc-faq-fine"
          x="19" y="18" width="55" height="51" rx="1"/>

    <path class="lc-faq-paper"
          d="M26 12h37l12 12v39H26Z"/>

    <path d="M63 12v12h12M34 24h18"/>

    <rect x="34" y="30" width="7" height="7" rx="1"/>
    <path d="m35 33 2 2 4-5m6 3h19"/>

    <rect x="34" y="41" width="7" height="7" rx="1"/>
    <path d="m35 44 2 2 4-5m6 3h19"/>

    <rect x="34" y="52" width="7" height="7" rx="1"/>
    <path d="m35 55 2 2 4-5m6 3h11"/>

    <circle class="lc-faq-paper" cx="88" cy="42" r="17"/>

    <circle class="lc-faq-fine" cx="88" cy="42" r="13"/>

    <path d="m83 42 4 4 7-9M100 54l14 14a3 3 0 0 0 4-4l-14-14"/>

    <path class="lc-faq-fine"
          d="M20 77h55m-55-3v6m55-6v6"/>
  `

};


/* =========================================
   ELEMENT CREATION HELPER
   ========================================= */

function element(tag, cls, value) {

  const el = document.createElement(tag);

  if (cls) {
    el.className = cls;
  }

  if (value !== undefined) {
    el.textContent = value;
  }

  return el;

}


/* =========================================
   CARD CONTROL ICON
   ========================================= */

function turnIcon(back) {

  const node = element(
    'span',
    'lc-faq-turn'
  );

  node.setAttribute(
    'aria-hidden',
    'true'
  );

  node.innerHTML = back

    ? `
      <svg viewBox="0 0 24 24">

        <path d="M4 12a8 8 0 1 1 2.5 5.8M4 5v7h7"/>

      </svg>
    `

    : `
      <svg viewBox="0 0 24 24">

        <path d="M4 12h15m-6-6 6 6-6 6"/>

      </svg>
    `;

  return node;

}


/* =========================================
   TOPIC ILLUSTRATION
   ========================================= */

function topicSketch(id) {

  const holder = element(
    'span',
    'lc-faq-sketch'
  );

  holder.setAttribute(
    'aria-hidden',
    'true'
  );

  holder.innerHTML = `

    <svg viewBox="0 0 128 82"
         aria-hidden="true"
         focusable="false">

      ${sketches[id] || ''}

    </svg>

  `;

  return holder;

}


/* =========================================
   CREATE FRONT AND BACK FACES
   ========================================= */

function makeFace(t, back) {

  const face = element(

    'span',

    'lc-faq-face ' + (

      back
        ? 'lc-faq-back'
        : 'lc-faq-front'

    )

  );


  face.setAttribute(

    'aria-hidden',

    String(back)

  );


  const topic = element(

    'span',

    'lc-faq-topic',

    t.label

  );


  const content = element(

    'span',

    back
      ? 'lc-faq-answer'
      : 'lc-faq-question',

    back
      ? t.answer
      : t.question

  );


  content.id =

    'lc-faq-' +

    (back ? 'answer-' : 'question-') +

    t.id;


  const corner = element(

    'span',

    'lc-faq-corner'

  );


  corner.append(

    turnIcon(back)

  );


  // Illustrations appear only on the question side.

  if (!back) {

    corner.append(

      topicSketch(t.id)

    );

  }


  face.append(

    topic,

    content,

    corner

  );


  return face;

}


/* =========================================
   INITIALISE FAQ FLASHCARDS
   ========================================= */

export function initFAQ() {

  const section = document.querySelector(

    '#faq.lc-faq'

  );


  if (!section) {
    return;
  }


  const deck = section.querySelector(

    '#faq-deck'

  );


  // Prevent the section from initialising twice.

  if (

    !deck ||

    deck.classList.contains('is-enhanced')

  ) {
    return;
  }


  /* =========================================
     READ QUESTIONS FROM ORIGINAL HTML
     ========================================= */

  const details = Array.from(

    deck.querySelectorAll(

      'details[data-faq-id]'

    )

  );


  const topics = details.map(item => ({

    id: item.dataset.faqId,

    label: item.dataset.faqTopic,

    question:

      item.querySelector('summary')
          ?.textContent.trim(),

    answer:

      item.querySelector('p')
          ?.textContent.trim()

  }));


  // Preserve the native FAQ if its data is incomplete.

  if (

    !topics.length ||

    topics.some(t =>

      !t.id ||

      !t.label ||

      !t.question ||

      !t.answer ||

      !sketches[t.id]

    )

  ) {
    return;
  }


  // Ensure every question has a unique identifier.

  if (

    new Set(

      topics.map(t => t.id)

    ).size !== topics.length

  ) {
    return;
  }


  /* =========================================
     SINGLE-OPEN CARD STATE
     ========================================= */

  const cards = new Map();

  let openId = null;


  function setCard(card, expanded) {

    card.button.setAttribute(

      'aria-expanded',

      String(expanded)

    );


    card.front.setAttribute(

      'aria-hidden',

      String(expanded)

    );


    card.back.setAttribute(

      'aria-hidden',

      String(!expanded)

    );


    if (expanded) {

      card.button.setAttribute(

        'aria-describedby',

        'lc-faq-answer-' + card.id

      );

    } else {

      card.button.removeAttribute(

        'aria-describedby'

      );

    }

  }


  /* =========================================
     OPEN AND CLOSE FLASHCARDS
     ========================================= */

  function toggle(id) {

    // Clicking the open card returns it to its question.

    if (openId === id) {

      setCard(

        cards.get(id),

        false

      );


      openId = null;


      return;

    }


    // Close the previous card before opening another.

    if (openId) {

      setCard(

        cards.get(openId),

        false

      );

    }


    openId = id;


    setCard(

      cards.get(id),

      true

    );

  }


  /* =========================================
     BUILD ALL EIGHT FLASHCARDS
     ========================================= */

  const fragment = document.createDocumentFragment();


  topics.forEach(t => {


    const button = element(

      'button',

      'lc-faq-card'

    );


    button.type = 'button';


    button.setAttribute(

      'aria-label',

      t.question

    );


    button.setAttribute(

      'aria-expanded',

      'false'

    );


    button.setAttribute(

      'aria-controls',

      'lc-faq-answer-' + t.id

    );


    const flip = element(

      'span',

      'lc-faq-flip'

    );


    const front = makeFace(

      t,

      false

    );


    const back = makeFace(

      t,

      true

    );


    flip.append(

      front,

      back

    );


    button.append(flip);


    button.addEventListener(

      'click',

      () => toggle(t.id)

    );


    fragment.append(button);


    cards.set(t.id, {

      id: t.id,

      button,

      front,

      back

    });

  });


  /* =========================================
     REPLACE ORIGINAL FAQ
     ========================================= */

  // Only replace the original FAQ when all cards are ready.

  deck.replaceChildren(fragment);


  deck.classList.add(

    'is-enhanced'

  );

}