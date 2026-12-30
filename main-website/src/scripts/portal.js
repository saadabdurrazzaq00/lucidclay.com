import { $, $$, el } from './dom.js';
import { createAvatar } from './avatars.js';

/** Each state lists what both desks see and which moves are legal from there. */
export const PORTAL = {
  draft: {
    step: 0,
    applicant: 'Your form is complete and the site plan is attached.',
    officer: 'New applications appear here as soon as they are submitted.',
    moves: [{ by: 'applicant', label: 'Submit application', to: 'submitted', log: 'Application submitted with 1 document' }],
  },
  submitted: {
    step: 1,
    applicant: 'Received. You will be told here when somebody opens it.',
    officer: 'A new application is waiting.',
    moves: [{ by: 'officer', label: 'Open the case', to: 'review', log: 'Case opened and assigned' }],
  },
  review: {
    step: 2,
    applicant: 'Joon Park is reviewing your application.',
    officer: 'Insurance is required for events over 100 people. This form says 140.',
    moves: [
      { by: 'officer', label: 'Ask for the certificate', to: 'requested', log: 'Insurance certificate requested' },
      { by: 'officer', label: 'Approve anyway', to: 'blocked', log: 'Approval stopped: required document missing', quiet: true },
    ],
  },
  blocked: {
    step: 2,
    applicant: 'Joon Park is reviewing your application.',
    officer: 'Approval is blocked until the insurance certificate is on file. The attempt has been logged.',
    moves: [{ by: 'officer', label: 'Ask for the certificate', to: 'requested', log: 'Insurance certificate requested' }],
  },
  requested: {
    step: 2,
    applicant: 'One more document is needed: your insurance certificate.',
    officer: 'Waiting for the applicant. The clock on this case is paused.',
    moves: [{ by: 'applicant', label: 'Add sample certificate', to: 'complete', log: 'Insurance certificate added' }],
  },
  complete: {
    step: 2,
    cert: true,
    applicant: 'Thank you. Your application is complete and back in review.',
    officer: 'Certificate received and valid on the event date.',
    moves: [{ by: 'officer', label: 'Approve permit', to: 'approved', log: 'Permit approved' }],
  },
  approved: {
    step: 3,
    cert: true,
    applicant: 'Approved. Your sample permit is ready.',
    officer: 'Case closed. The record is locked and kept with its full history.',
    moves: [],
  },
};

const NAMES = { applicant: 'Amal Rivers', officer: 'Joon Park' };

export function initPortal() {
  const root = $('#portal');
    const people = [
    {
      selector: '#desk-a',
      role: 'Applicant',
      name: 'Amal Rivers',
      avatar: 'amal-rivers.webp'
    },
    {
      selector: '#desk-b',
      role: 'Case officer',
      name: 'Joon Park',
      avatar: 'joon-park.webp'
    }
  ];

  people.forEach(person => {

    const heading = $(person.selector, root);

    if (!heading) return;

    heading.classList.add('lc-portal-person');

    heading.replaceChildren(

      createAvatar(person.name, person.avatar),

      el(
        'span',
        { class: 'lc-portal-person-copy' },

        el(
          'small',
          { class: 'lc-portal-role' },
          person.role
        ),

        el(
          'strong',
          { class: 'lc-portal-name' },
          person.name
        )
      )

    );

  });
  let state = 'draft';
  const trail = $('[data-trail]', root);
  const time = () => new Date().toLocaleTimeString('en-GB');
  const log = (who, what) => {
    trail.append(el('li', {}, el('time', {}, time()), el('span', {}, who), el('b', {}, what)));
    trail.scrollTop = trail.scrollHeight;
  };

  function render() {
    const s = PORTAL[state];
    root.dataset.state = state;
    $$('.steps li', root).forEach((li, i) => {
      li.className = i < s.step || state === 'approved' ? 'is-done' : i === s.step ? 'is-now' : '';
      if (i === s.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('[data-docs]', root).replaceChildren(...['Site plan.pdf', ...(s.cert ? ['Insurance certificate.pdf'] : [])].map((d) => el('li', {}, d)));
    $('[data-case]', root).textContent = state === 'draft' ? 'No open cases' : 'Community hall hire permit';
    for (const who of ['applicant', 'officer']) {
      $(`[data-msg="${who}"]`, root).textContent = s[who];
      const moves = s.moves.filter((m) => m.by === who);
      $(`.desk-${who === 'applicant' ? 'a' : 'b'}`, root).classList.toggle('is-turn', moves.length > 0);
      $(`[data-actions="${who}"]`, root).replaceChildren(...moves.map((m) => el('button', {
        type: 'button', class: m.quiet ? 'textlink' : 'btn', onclick: () => go(m),
      }, m.label)));
    }
  }

  function go(move) {
    state = move.to;
    log(NAMES[move.by], move.log);
    render();
    // Keep keyboard users in place: the pressed button has just been replaced.
    ($('.desk-actions button', root) || $('[data-reset]', root)).focus({ preventScroll: true });
  }

  function reset() {
    state = 'draft';
    trail.replaceChildren();
    log(NAMES.applicant, 'Draft created');
    render();
  }
  $('[data-reset]', root).addEventListener('click', reset);
  reset();
}
