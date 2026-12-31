import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sectionAtReadingLine, initPrivacyTOC } from '../src/scripts/privacy-toc.js';
import { initNav } from '../src/scripts/nav.js';

const source = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('all four pages use the same build-time header and footer', () => {
  for (const page of ['index', 'capability-profile', 'privacy-policy', '404']) {
    const html = source('src/pages/' + page + '.html');
    assert.equal(html.match(/\{\{siteHeader\}\}/g)?.length, 1, page);
    assert.equal(html.match(/\{\{siteFooter\}\}/g)?.length, 1, page);
    assert.match(html, /<main[^>]*id="main"/, page);
  }
});

test('footer pages use separate list items and contact links route home', () => {
  const footer = source('src/partials/site-footer.html');
  assert.match(footer, /<a href="\/capability-profile\.html">[\s\S]*?<\/a>\s*<\/li>\s*<li>\s*<a href="\/privacy-policy\.html">/);
  assert.match(footer, /class="lc-footer-email"\s+href="\/#contact"/);
  assert.match(footer, /class="lc-footer-project" href="\/#contact"/);
  assert.match(footer, /class="lc-footer-top" href="#top"/);
  for (const file of ['site-header.html', 'site-footer.html']) {
    assert.doesNotMatch(source('src/partials/' + file), /mailto:/i);
  }
  for (const file of ['capability-profile.html', 'privacy-policy.html', '404.html']) {
    assert.doesNotMatch(source('src/pages/' + file), /href="mailto:/i);
  }
  assert.match(source('src/pages/index.html'), /data-mail\s+href="mailto:contact@lucidclay.com"/);
});

test('reading-line selection advances and retreats with the scroll position', () => {
  assert.equal(sectionAtReadingLine([], 100), -1);
  assert.equal(sectionAtReadingLine([150, 400, 620], 100), 0);
  assert.equal(sectionAtReadingLine([-150, 100, 450], 100), 1);
  assert.equal(sectionAtReadingLine([-500, -150, 100], 100), 2);
  assert.equal(sectionAtReadingLine([-20, 230, 530], 100), 0);
});

test('privacy scroll spy marks one current item and updates when scrolling', () => {
  const descriptors = Object.getOwnPropertyDescriptors(globalThis);
  const events = {};
  let tops = [120, 400, 800];
  const links = tops.map((_, i) => ({
    hash: '#s' + i,
    attrs: {},
    setAttribute(k,v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; }
  }));
  const targets = tops.map((_, i) => ({getBoundingClientRect: () => ({top: tops[i]})}));
  const toc = {
    querySelector: () => ({}),
    querySelectorAll: () => links,
    getBoundingClientRect: () => ({height: 40})
  };
  let frame;
  Object.assign(globalThis, {
    document: {
      querySelector: selector => selector === '[data-privacy-toc]'
        ? toc : ({getBoundingClientRect: () => ({bottom: 68})}),
      getElementById: id => targets[Number(id.slice(1))]
    },
    matchMedia: () => ({matches:false,addEventListener(){}}),
    addEventListener: (event, listener) => { events[event] = listener; },
    requestAnimationFrame: cb => { frame = cb; }
  });
  try {
    initPrivacyTOC();
    assert.deepEqual(links.map(x => x.attrs['aria-current']), ['location',undefined,undefined]);
    tops = [-300,75,300]; events.scroll(); frame();
    assert.deepEqual(links.map(x => x.attrs['aria-current']), [undefined,'location',undefined]);
    tops = [-600,-220,30]; events.scroll(); frame();
    assert.deepEqual(links.map(x => x.attrs['aria-current']), [undefined,undefined,'location']);
    tops = [10,250,600]; events.scroll(); frame();
    assert.deepEqual(links.map(x => x.attrs['aria-current']), ['location',undefined,undefined]);
  } finally {
    for (const key of ['document','matchMedia','addEventListener','requestAnimationFrame']) {
      if (descriptors[key]) Object.defineProperty(globalThis, key, descriptors[key]);
      else delete globalThis[key];
    }
  }
});

test('secondary-page navigation opens and closes the mobile menu without home anchors', () => {
  const descriptors = Object.getOwnPropertyDescriptors(globalThis);
  const openBtn = {addEventListener(_,fn){this.click=fn;}};
  const closeBtn = {addEventListener(_,fn){this.click=fn;}};
  const item = {addEventListener(_,fn){this.click=fn;}};
  const menu = {
    open:false, showModal(){this.open=true;},close(){this.open=false;},
    querySelector(){return closeBtn;},querySelectorAll(){return [item];}
  };
  Object.assign(globalThis, {
    document:{body:{dataset:{page:'privacy'}},getElementById(){return menu;},querySelector(){return openBtn;}},
    matchMedia:()=>({matches:false,addEventListener(){}})
  });
  try {
    initNav();
    openBtn.click(); assert.equal(menu.open,true);
    item.click(); assert.equal(menu.open,false);
    openBtn.click(); closeBtn.click(); assert.equal(menu.open,false);
  } finally {
    for (const key of ['document','matchMedia']) {
      if (descriptors[key]) Object.defineProperty(globalThis,key,descriptors[key]);
      else delete globalThis[key];
    }
  }
});
