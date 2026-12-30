import { $, $$, el } from './dom.js';

const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Pure settlement arithmetic, rounded to the cent at each step. */
export function settle({ gross, rate, fuel, tolls, advance, dispatch }) {
  const pay = cents((gross * rate) / 100);
  const deduct = cents(fuel + tolls + advance);
  const commission = cents((gross * dispatch) / 100);
  const net = cents(pay - deduct);
  const carrier = cents(gross - pay - commission);
  return { pay, deduct, commission, net, carrier };
}

const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export function initSettlement() {
  const form = $('#settle');
  const root = form.closest('.demo');
  const slip = $('.slip', root);
  const inputs = $$('input', form);
  const out = (key) => $(`[data-o="${key}"]`, slip);
  const approve = $('[data-approve]', slip);
  const split = $('[data-split]', root);
  let approved = false;

  function update() {
    const bad = inputs.filter((i) => i.value === '' || !i.validity.valid);
    inputs.forEach((i) => i.setAttribute('aria-invalid', String(bad.includes(i))));
    const values = Object.fromEntries(inputs.map((i) => [i.dataset.k, Math.min(Math.max(0, Number(i.value) || 0), i.max ? Number(i.max) : Infinity)]));
    const r = settle(values);

    out('pay').textContent = money(r.pay);
    out('deduct').textContent = money(-r.deduct || 0);
    out('commission').textContent = money(r.commission);
    out('carrier').textContent = money(r.carrier);
    out('net').textContent = money(Math.max(0, r.net));
    out('netLabel').textContent = r.net < 0 ? 'Driver takes home this week' : 'Driver takes home';

    let note = '';
    if (bad.length) note = 'Check the highlighted figures. Amounts start at zero and rates stop at 100%.';
    else if (r.net < 0) note = `Deductions exceed pay by ${money(-r.net)}. A real system would carry this forward or hold it for review.`;
    else if (r.carrier < 0) note = 'Driver and dispatcher rates add up to more than the load earned.';
    if (note) approved = false;
    out('note').textContent = note;
    slip.classList.toggle('has-note', Boolean(note));
    slip.classList.toggle('is-approved', approved);
    approve.disabled = Boolean(note);
    approve.textContent = approved ? 'Reopen this sample' : 'Approve this sample';
    inputs.forEach((i) => { i.readOnly = approved; });

    const kept = Math.max(0, r.net);
    const parts = [['Driver', kept], ['Deductions', cents(r.pay - kept)], ['Dispatcher', r.commission], ['Carrier', Math.max(0, r.carrier)]];
    const total = parts.reduce((s, [, n]) => s + n, 0) || 1;
    const width = split.clientWidth || 1;
    const thin = ([, n]) => (n / total) * width < 116;
    split.replaceChildren(...parts.map(([name, n]) => el('div', { style: `flex-grow:${((n / total) * 100).toFixed(2)}`, class: thin([name, n]) ? 'is-thin' : '' }, el('span', {}, name), el('b', {}, `${((n / total) * 100).toFixed(1)}%`))));
    const small = parts.filter((p) => thin(p) && p[1] > 0).map(([name, n]) => `${name} ${((n / total) * 100).toFixed(1)}%`);
    $('[data-split-note]', root).textContent = small.length ? `Too narrow to label: ${small.join(', ')}` : '';
    split.setAttribute('aria-label', 'How the gross revenue is divided. ' + parts.map(([name, n]) => `${name} ${((n / total) * 100).toFixed(1)}%`).join(', '));
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  inputs.forEach((i) => i.addEventListener('input', update));
  approve.addEventListener('click', () => { approved = !approved; update(); });
  $('[data-reset]', form).addEventListener('click', () => { approved = false; form.reset(); update(); });
  addEventListener('resize', update);
  update();
}
