import test from 'node:test';
import assert from 'node:assert/strict';
import { initClients } from '../src/scripts/clients-showcase.js';

function fixture(initialReduced = false) {
  const listeners = new Map();
  const pending = new Map();
  const entries = [];
  let frameId = 0, time = 0;
  class Element {
    constructor(id = '') {
      this.id = id;
      this.attrs = new Map();
      this.classes = new Set();
      this.children = [];
      this.handlers = new Map();
      this.dataset = {};
      this.style = {
        values: new Map(),
        setProperty: (k,v) => this.style.values.set(k,Number(v))
      };
      this.classList = {
        toggle: (k,v) => v ? this.classes.add(k) : this.classes.delete(k),
        add: k => this.classes.add(k),
        contains: k => this.classes.has(k)
      };
      this.hidden = false;
      this.keyboard = false;
    }
    setAttribute(k,v) { this.attrs.set(k,v); }
    getAttribute(k) { return this.attrs.get(k); }
    removeAttribute(k) { this.attrs.delete(k); }
    append(n) { this.children.push(n); }
    before(n) { this.sibling = n; }
    contains(n) { return this === n || this.children.some(c => c.contains(n)); }
    addEventListener(k,fn) { this.handlers.set(k,fn); }
    trigger(k,e = {}) { this.handlers.get(k)?.(e); }
    focus() { document.activeElement = this; }
    matches(k) { return k === ':focus-visible' && this.keyboard; }
    querySelectorAll(k) { return k === '.lc-sector-cta' ? this.children : []; }
  }
  const section = new Element('clients'), tablist = new Element(), intro = new Element();
  const tabs = Array.from({length:4}, (_,i) => new Element('tab-'+i));
  const panels = Array.from({length:4}, (_,i) => new Element('panel-'+i));
  tabs.forEach((tab,i) => tab.setAttribute('aria-controls',panels[i].id));
  tablist.children = tabs;
  panels.forEach(p => p.children.push(new Element()));
  section.children = [intro,tablist,...panels];
  section.querySelector = k => ({'.lc-sector-tabs':tablist,'.lc-sector-intro':intro}[k]);
  section.querySelectorAll = k => k === '.lc-sector-tab' ? tabs : [];
  const media = { matches: initialReduced, addEventListener(k,fn) { listeners.set('media',fn); } };
  class Observer {
    constructor(fn) { this.fn = fn; entries.push(this); }
    observe(target) { this.target = target; }
  }
  globalThis.IntersectionObserver = Observer;
  globalThis.window = { matchMedia: () => media, IntersectionObserver: Observer };
  globalThis.document = {
    hidden: false, activeElement: null,
    querySelector: () => section,
    getElementById: id => panels.find(p => p.id === id),
    createElement: () => new Element(),
    addEventListener: (k,fn) => listeners.set(k,fn)
  };
  globalThis.requestAnimationFrame = fn => { pending.set(++frameId,fn); return frameId; };
  globalThis.cancelAnimationFrame = n => pending.delete(n);
  initClients();
  const selected = () => tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const progress = i => tabs[i].style.values.get('--lc-sector-progress');
  function advance(ms = 8000) {
    // Drive the browser's animation frame loop with a deterministic clock.
    const next = time + ms;
    while (time < next) {
      time = Math.min(next,time+100);
      const batch = [...pending.values()]; pending.clear();
      batch.forEach(fn => fn(time));
    }
  }
  return {
    tabs,panels,section,media,rotation:intro.children[0],selected,progress,advance,
    show: flag => entries[0].fn([{isIntersecting:flag}]),
    changeReduced: flag => { media.matches = flag; listeners.get('media')(); },
    hideTab: flag => { document.hidden=flag;listeners.get('visibilitychange')(); }
  };
}

test('starts only when near viewport; rotates four sectors and loops', () => {
  const f=fixture();
  assert.equal(f.selected(),0);f.advance(9000);assert.equal(f.selected(),0);
  f.show(true);f.advance(4100);assert.equal(f.progress(0),.5);
  f.advance(4000);assert.equal(f.selected(),1);
  for (const expected of [2,3,0]) {
    f.advance(8000);assert.equal(f.selected(),expected);
  }
  assert.equal(f.progress(0),0);
});
test('manual selection holds indefinitely, including selecting same tab; exit resets hold', () => {
  const f=fixture();f.show(true);f.advance(3000);f.tabs[2].trigger('click');
  assert.equal(f.selected(),2);assert.equal(f.rotation.textContent,'Resume rotation');
  f.advance(32000);assert.equal(f.selected(),2);assert.equal(f.progress(2),1);
  f.show(false);f.advance(32000);assert.equal(f.selected(),2);
  f.show(true);f.advance(8100);assert.equal(f.selected(),3);
  f.tabs[3].trigger('click');f.advance(9000);assert.equal(f.selected(),3);
});
test('leaving suspends the clock and returning starts a fresh interval', () => {
  const f=fixture();f.show(true);f.advance(3000);f.show(false);
  f.advance(60000);assert.equal(f.selected(),0);
  f.show(true);f.advance(7900);assert.equal(f.selected(),0);
  f.advance(200);assert.equal(f.selected(),1);
});
test('pause and resume control works; hidden document does not advance clock', () => {
  const f=fixture();f.show(true);f.rotation.trigger('click');f.advance(16000);
  assert.equal(f.selected(),0);f.rotation.trigger('click');
  f.advance(3100);f.hideTab(true);f.advance(50000);assert.equal(f.selected(),0);
  f.hideTab(false);f.advance(5100);assert.equal(f.selected(),1);
});
test('reduced motion disables rotation and still allows manual selection', () => {
  const f=fixture(true);f.show(true);f.advance(50000);
  assert.equal(f.selected(),0);assert.equal(f.rotation.hidden,true);
  f.tabs[1].trigger('click');assert.equal(f.selected(),1);
  f.show(false);f.show(true);f.changeReduced(false);f.advance(8100);assert.equal(f.selected(),2);
});
test('keyboard selection, aria, inert panels and CTA tab order are preserved', () => {
  const f=fixture();f.show(true);
  let prevented=false;
  f.tabs[0].trigger('keydown',{key:'End',preventDefault(){prevented=true;}});
  assert.equal(prevented,true);assert.equal(f.selected(),3);
  assert.equal(document.activeElement,f.tabs[3]);
  assert.equal(f.panels[0].inert,true);assert.equal(f.panels[3].inert,false);
  assert.equal(f.panels[0].getAttribute('aria-hidden'),'true');
  assert.equal(f.panels[3].getAttribute('aria-hidden'),'false');
  assert.equal(f.panels[0].children[0].getAttribute('tabindex'),'-1');
  assert.equal(f.panels[3].children[0].getAttribute('tabindex'),undefined);
  f.advance(30000);assert.equal(f.selected(),3);
});
test('a focused panel is never replaced under the visitor', () => {
  const f=fixture();f.show(true);f.advance(2000);
  document.activeElement=f.panels[0].children[0];f.section.trigger('focusin');
  f.advance(30000);assert.equal(f.selected(),0);
  document.activeElement=null;f.section.trigger('focusin');
  f.advance(6200);assert.equal(f.selected(),1);
});
