import { $, $$, el, reduced } from './dom.js';

const FIELDS = [
  { id: 'scope', name: 'Scope', value: 'Records request portal, replaces a paper form', src: ['scope'], where: 'Section 1' },
  { id: 'users', name: 'Users', value: 'Public applicants, up to 40 staff', src: ['users'], where: 'Section 2' },
  { id: 'host', name: 'Hosting', value: 'In-country, backups included', src: ['host'], where: 'Section 4' },
  { id: 'access', name: 'Accessibility', value: 'WCAG 2.2 level AA', src: ['access'], where: 'Section 5' },
  { id: 'keep', name: 'Retention', value: null, src: ['keepA', 'keepB'], where: 'Sections 3 and 6', options: ['Five years, section 3', 'Seven years, section 6', 'Ask the Archive'] },
];

export function initReader() {
  const root = $('#reader');
  const list = $('[data-fields]', root);
  const status = $('[data-status]', root);
  const run = $('[data-run]', root);
  const again = $('[data-reset]', root);
  const sheet = $('.sheet', root);
  const marks = (ids) => $$('mark', sheet).filter((m) => ids.includes(m.dataset.src));
  let phase = 'idle';
  let choice = null;
  let timers = [];

  const focusSource = (field) => {
    $$('mark', sheet).forEach((m) => m.classList.toggle('is-focus', field.src.includes(m.dataset.src)));
    $$('li', list).forEach((li) => li.classList.toggle('is-focus', li.dataset.id === field.id));
    // On stacked layouts the sheet can be off screen; bring it back before highlighting.
    const box = sheet.getBoundingClientRect();
    if (box.top < 0 || box.top > innerHeight * 0.6) sheet.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    const m = marks(field.src)[0];
    sheet.scrollTo({ top: m.offsetTop - sheet.clientHeight / 3, behavior: reduced ? 'auto' : 'smooth' });
  };

  function addField(field) {
    marks(field.src).forEach((m) => m.classList.add(field.options ? 'is-clash' : 'is-found'));
    const li = el('li', { 'data-id': field.id, class: field.options ? 'needs-person' : '' });
    li.append(el('button', { type: 'button', class: 'source', onclick: () => focusSource(field), 'aria-label': `${field.name}. Show source, ${field.where}` },
      el('span', { class: 'f-name' }, field.name),
      el('span', { class: 'f-value' }, field.value || 'The document gives two answers'),
      el('span', { class: 'f-where' }, field.where)));
    if (field.options) {
      const set = el('fieldset', {}, el('legend', {}, 'Which one applies?'));
      field.options.forEach((o, i) => set.append(el('label', {}, el('input', {
        type: 'radio', name: 'keep', id: `keep-${i}`, value: o,
        onchange: () => {
          choice = o;
          $('.f-value', li).textContent = i < 2 ? o.split(',')[0] : 'Question sent back to the author';
          li.classList.add('is-settled');
          status.textContent = 'Ready for approval';
          phase = 'ready';
          sync();
        },
      }), o)));
      li.append(set);
    }
    list.append(li);
  }

  function sync() {
    run.textContent = { idle: 'Read the document', reading: 'Reading', waiting: 'Approve requirements', ready: 'Approve requirements', done: 'Approved by you' }[phase];
    run.disabled = ['reading', 'waiting', 'done'].includes(phase);
    again.hidden = phase === 'idle' || phase === 'reading';
    root.dataset.phase = phase;
  }

  function start() {
    phase = 'reading';
    status.textContent = 'Reading the document';
    sync();
    const gap = reduced ? 0 : 420;
    FIELDS.forEach((f, i) => timers.push(setTimeout(() => {
      addField(f);
      if (i === FIELDS.length - 1) {
        phase = 'waiting';
        status.textContent = '1 conflict needs a person';
        sync();
      }
    }, gap * (i + 1))));
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    choice = null;
    phase = 'idle';
    list.replaceChildren(el('li', { class: 'empty' }, 'Requirements will be listed here, each linked to the sentence it came from.'));
    status.textContent = 'Not read yet';
    $$('mark', sheet).forEach((m) => { m.className = ''; });
    sync();
  }

  run.addEventListener('click', () => {
    if (phase === 'idle') { list.replaceChildren(); start(); }
    else if (phase === 'ready') {
      phase = 'done';
      status.textContent = 'Approved, with 1 human decision on record';
      $$('input', list).forEach((i) => { i.disabled = true; });
      sync();
      again.focus({ preventScroll: true });
    }
  });
  again.addEventListener('click', () => { reset(); run.focus({ preventScroll: true }); });
  reset();
}
