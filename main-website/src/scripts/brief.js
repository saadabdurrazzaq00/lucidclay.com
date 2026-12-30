import { $, $$, reduced } from './dom.js';

const EMAIL = 'contact@lucidclay.com';
const DEFAULT_ENDPOINT = 'https://contact-api.lucidclay.com/contact';
const ENDPOINT = (typeof __FORM_ENDPOINT__ === 'string' && __FORM_ENDPOINT__) || DEFAULT_ENDPOINT;
const ORIGINS = new Set(['https://lucidclay.com', 'https://www.lucidclay.com']);
const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export function composeBrief(d) {
  return [
    'Hello Lucid Clay,', '',
    `My name is ${d.name}${d.organization ? ` and I work at ${d.organization}` : ''}.`, '',
    `Looking for: ${d.type}`,
    `Needs: ${d.needs.length ? d.needs.join(', ') : 'Not sure yet'}`,
    `Budget: ${d.budget}`, '',
    'The problem to solve:', d.details, '',
    `Reply to: ${d.email}`,
  ].join('\n');
}

// The POST values here deliberately match the v2 Worker contract.
// Stable capability IDs are different from the human-readable labels used in composeBrief.
export function makePayload(d, needs, id, token, website = '') {
  return {
    payload_version: 2, id, token, website,
    name: d.name, email: d.email, organization: d.organization,
    type: d.type, budget: d.budget, details: d.details,
    needs: [...needs],
  };
}

// A successful HTTP response alone is not confirmation; the API must acknowledge this exact UUID.
export async function submitBrief(payload, endpoint = ENDPOINT, signal) {
  const response = await fetch(endpoint, {
    method: 'POST', credentials: 'omit', cache: 'no-store', signal,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (response.status !== 202 || data?.ok !== true || data?.reference !== payload.id) {
    const err = new Error(
      response.status === 400 ? 'Check the form and complete security verification again.' :
      response.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' :
      response.status === 409 ? 'This reference conflicts with an existing enquiry. Please contact us with the reference.' :
      'We could not confirm receipt. Please retry with the same details.'
    );
    err.status = response.status;
    throw err;
  }
  return data.reference;
}

let turnstileLoader;
function loadTurnstile() {
  if (window.turnstile?.render) return Promise.resolve(window.turnstile);
  if (turnstileLoader) return turnstileLoader;
  turnstileLoader = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_URL;
    script.async = true;
    const timer = setTimeout(() => { script.remove(); reject(new Error('Security check timed out')); }, 15000);
    script.addEventListener('load', () => {
      clearTimeout(timer);
      if (window.turnstile?.render) resolve(window.turnstile);
      else { script.remove(); reject(new Error('Security check unavailable')); }
    }, { once: true });
    script.addEventListener('error', () => {
      clearTimeout(timer); script.remove(); reject(new Error('Security check unavailable'));
    }, { once: true });
    document.head.append(script);
  }).catch(error => { turnstileLoader = null; throw error; });
  return turnstileLoader;
}

export function initBrief() {
  const form = $('#brief');
  if (!form || form.dataset.briefReady) return;
  const picks = $$('.picks input', form);
  const ready = $('#ready', form);
  if (!ready) { console.error('Brief form: missing #ready.'); return; }
  const count = $('[data-count]', $('#contact') || document);
  const submit = $('[type=submit]', form);
  const status = $('[data-submit-status]', form);
  const securityStatus = $('[data-security-status]', form);
  const retrySecurity = $('[data-security-retry]', form);
  const widgetTarget = $('[data-turnstile]', form);
  const title = $('[data-ready-title]', ready);
  const readyConfirmation = $('[data-ready-confirmation]', ready);
  const referenceNode = $('[data-ready-reference]', ready);
  const fallback = $('[data-ready-fallback]', ready);
  const copyText = $('[data-copy]', ready);
  const copyReference = $('[data-copy-reference]', ready);
  if (![ready,count,submit,status,securityStatus,retrySecurity,widgetTarget,title,readyConfirmation,referenceNode,fallback,copyText,copyReference].every(Boolean)) {
    console.error('Brief form: updated contact section is required.');
    return;
  }
  form.dataset.briefReady = 'true';
  const production = ORIGINS.has(window.location.origin);
  let busy = false, token = '', widgetId = null, widgetLoading = false;
  let pending = null, completed = null, text = '';

  function securityMessage(message, retry = false) {
    securityStatus.textContent = message;
    retrySecurity.hidden = !retry;
  }
  function setStatus(message) { status.textContent = message; }
  function resetWidget() {
    token = '';
    if (widgetId !== null && window.turnstile?.reset) {
      try { window.turnstile.reset(widgetId); }
      catch { securityMessage('Unable to refresh the security check.', true); }
    }
  }
  async function setupWidget(reset = false) {
    if (!production || widgetLoading) return;
    if (widgetId !== null) {
      if (reset) {
        securityMessage('Refreshing security check…');
        resetWidget();
      }
      return;
    }
    widgetLoading = true;
    securityMessage('Preparing a secure submission…');
    try {
      const ts = await loadTurnstile();
      widgetId = ts.render(widgetTarget, {
        sitekey: widgetTarget.dataset.sitekey,
        action: 'contact',
        theme: 'light',
        size: 'flexible',
        callback(value) { token = value; securityMessage('Security verification complete.'); },
        'expired-callback'() { token = ''; securityMessage('Verification expired. Refresh the security check.', true); },
        'timeout-callback'() { token = ''; securityMessage('Verification timed out. Refresh the security check.', true); },
        'error-callback'() { token = ''; securityMessage('Security verification unavailable. Try again.', true); },
      });
    } catch {
      widgetId = null;
      securityMessage('Could not load the security check. Try again or contact us directly.', true);
    } finally { widgetLoading = false; }
  }
  retrySecurity.addEventListener('click', () => { if (!busy) void setupWidget(true); });
  if (production) {
    // Start when the user approaches the form; do not hold up the rest of the website.
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { observer.disconnect(); void setupWidget(); }
      }, { rootMargin: '250px' });
      observer.observe(form);
    } else void setupWidget();
    form.addEventListener('focusin', () => void setupWidget(), { once: true });
  } else securityMessage('Preview mode — live enquiries can only be sent from lucidclay.com.');

  function drawMark() {
    const chosen = picks.filter(p => p.checked);
    picks.forEach(p => $(`.brief-mark [data-block="${p.dataset.block}"]`)?.classList.toggle('is-on', p.checked));
    count.textContent = !chosen.length ? 'No capabilities selected' : `${chosen.length} of 8 capabilities selected`;
  }
  function collect() {
    const data = Object.fromEntries(['name','organization','type','budget','details','email'].map(k => [k, form.elements[k].value.trim()]));
    const chosen = picks.filter(p => p.checked);
    return { data: { ...data, needs: chosen.map(p => p.value) }, ids: chosen.map(p => p.dataset.block), website: form.elements.website.value };
  }
  function signature(current) {
    return JSON.stringify({ ...current.data, needs: [...current.ids].sort() });
  }
  function invalidate() {
    if (busy) return;
    const current = collect();
    if (completed?.key === signature(current)) {
      showConfirmed(completed.reference);
      submit.disabled = true;
      return;
    }
    submit.disabled = false;
    ready.hidden = true;
    ready.classList.remove('is-sent');
    setStatus(pending && pending.key !== signature(current)
      ? 'Changing the details creates a new enquiry reference if you submit again.' : '');
  }
  picks.forEach(p => p.addEventListener('change', drawMark));
  $$('[data-interest]').forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    const p = picks.find(i => i.dataset.block === b.dataset.interest);
    if (p) p.checked = true;
    if (b.dataset.type && Array.from(form.elements.type.options).some(o => o.value === b.dataset.type)) {
      form.elements.type.value = b.dataset.type;
    }
    drawMark(); invalidate();
    $('#contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    $('#f-name').focus({ preventScroll: true });
  }));

  const rules = {
    name: v => v.trim() && v.trim().length <= 100 && !/[\x00-\x1f\x7f]/.test(v.trim()) ? '' : 'Enter a name of 1–100 characters.',
    organization: v => v.trim().length <= 160 && !/[\x00-\x1f\x7f]/.test(v.trim()) ? '' : 'Use up to 160 characters.',
    details: v => v.trim().length >= 10 && v.trim().length <= 3000 ? '' : 'Describe the problem in 10–3,000 characters.',
    email: v => v.trim().length <= 160 && /^[A-Za-z0-9.!#$%&'*+\-/=?^_`{|}~]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(v.trim()) ? '' : 'Enter a valid email address.',
  };
  const errors = {name:'e-name',organization:'e-org',details:'e-details',email:'e-email'};
  function check(name) {
    const field = form.elements[name], message = rules[name](field.value);
    $('#' + errors[name], form).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    const hints = [message && errors[name], name === 'details' && 'h-details'].filter(Boolean);
    if (hints.length) field.setAttribute('aria-describedby', hints.join(' '));
    else field.removeAttribute('aria-describedby');
    return !message;
  }
  Object.keys(rules).forEach(name => form.elements[name].addEventListener('input', () => {
    if (form.elements[name].getAttribute('aria-invalid') === 'true') check(name);
  }));
  form.addEventListener('input', invalidate);
  form.addEventListener('change', invalidate);

  function reveal({focus = true} = {}) {
    ready.hidden = false;
    if (focus) {
      ready.focus({preventScroll: true});
      ready.scrollIntoView({block: 'nearest', behavior: reduced ? 'auto' : 'smooth'});
    }
  }
  function showConfirmed(reference, focus = false) {
  
    title.textContent = 'Thank you for reaching out.';
  
    ready.classList.add('is-sent');
  
    readyConfirmation.hidden = false;
  
    referenceNode.textContent = reference;
  
    fallback.hidden = true;
  
    reveal({ focus });
  
  }
  function showFallback(current, message, reference) {
    text = composeBrief(current.data) + (reference ? '\n\nSubmission reference: ' + reference : '');
    $('[data-ready-text]', ready).textContent = text;
    $('[data-mail]', ready).href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project enquiry — ' + (current.data.organization || current.data.name))}&body=${encodeURIComponent(text)}`;
    title.textContent = message;
    ready.classList.remove('is-sent');
    readyConfirmation.hidden = true;
    fallback.hidden = false;
    reveal();
  }
  function setBusy(value) {
    busy = value; form.setAttribute('aria-busy', String(value));
    const elements = $$('.picks input, .sentence input, .sentence select, .sentence textarea', form);
    elements.forEach(input => {
      if (value) { if (!input.disabled) { input.dataset.briefLocked = 'true'; input.disabled = true; } }
      else if (input.dataset.briefLocked === 'true') { input.disabled = false; delete input.dataset.briefLocked; }
    });
    retrySecurity.disabled = value;
    submit.disabled = value;
    submit.textContent = value ? 'Sending enquiry…' : 'Send my enquiry';
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const wrong = Object.keys(rules).filter(name => !check(name));
    if (wrong.length) { form.elements[wrong[0]].focus(); return; }
    const current = collect(), key = signature(current);
    if (completed?.key === key) { showConfirmed(completed.reference, true); return; }
    if (!production) {
      setStatus('This is a preview. Nothing has been sent.');
      showFallback(current, 'Preview — enquiry not submitted');
      return;
    }
    if (!token) {
      setStatus('Please complete the security check, then select Send my enquiry again.');
      void setupWidget();
      widgetTarget.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'});
      return;
    }
    if (!pending || pending.key !== key) pending = {key,id:crypto.randomUUID()};
    const request = makePayload(current.data, current.ids, pending.id, token, current.website);
    token = ''; ready.hidden = true;
    setBusy(true); setStatus('Securely submitting your brief…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    let success = false;
    try {
      const reference = await submitBrief(request, ENDPOINT, controller.signal);
      completed = {key, reference};
      pending = null; success = true;
      setStatus('Your enquiry is recorded.');
      showConfirmed(reference, true);
    } catch (error) {
      // Re-use the exact reference for unchanged details and obtain a fresh challenge token.
      const message = error.status ? error.message : 'We could not confirm receipt. Please retry with the same details.';
      setStatus(message);
      showFallback(current, 'We could not confirm your enquiry', request.id);
    } finally {
      clearTimeout(timer); setBusy(false);
      if (success) submit.disabled = true;
      else { securityMessage('Preparing a fresh security check for retry…'); resetWidget(); }
      if (success) resetWidget();
    }
  });

  async function copy(value, button) {
    let ok = true;
    try { await navigator.clipboard.writeText(value); }
    catch {
      const t = document.createElement('textarea'); t.value = value; ready.append(t); t.select();
      ok = document.execCommand('copy'); t.remove();
    }
    const original = button.textContent;
    button.textContent = ok ? 'Copied' : 'Copy manually';
    setTimeout(() => {button.textContent = original;}, 2000);
  }
  copyText.addEventListener('click', () => void copy(text,copyText));
  copyReference.addEventListener('click', () => void copy(referenceNode.textContent,copyReference));
  drawMark();
  submit.disabled = false;
}
