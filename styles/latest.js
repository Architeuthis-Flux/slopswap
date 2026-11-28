// The front page's list of pages: put in one of three orders, filtered by typing, and opened from its first rows to
// all of them. build.py writes every row into the page (latest_rows: last changed first, rows past the tenth hidden), so
// with scripts off the list is simply those first ten. This script shows the controls landing.html holds for it, then
// moves and hides rows; it asks the network for nothing and keeps nothing.
//
// arrange() has no page in it and is tested by `node .tools/latest.test.mjs`.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Latest = api;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => api.start(document)); else api.start(document);
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const names = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });      // a 2 before a 10, capitals aside
  const byTitle = (a, b) => names.compare(a.title, b.title);
  const ORDERS = new Map([
    ['ts', (a, b) => b.ts - a.ts || byTitle(a, b)],                                        // last change, newest first
    ['new', (a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0) || b.ts - a.ts || byTitle(a, b)],   // the day it was added
    ['az', byTitle]]);

  // rows: [{ title, in (its project), ts (last change, seconds), added ('2026-11-21') }]. Gives back the rows that hold
  // every word of `find` in their title or project, in order, and how many of them to show: the first `shown`, or all of
  // them once the list is open or while something is typed.
  function arrange(rows, { sort = 'ts', find = '', open = false, shown = 10 } = {}) {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean);
    const list = rows.filter((r) => { const text = (r.title + ' ' + r.in).toLowerCase(); return words.every((w) => text.includes(w)); })
      .sort(ORDERS.get(sort) || ORDERS.get('ts'));
    return { list, shown: words.length || open ? list.length : Math.min(shown, list.length), total: list.length };
  }

  function start(doc) {
    const ol = doc.querySelector('ol.latest'), bar = doc.querySelector('.latest-bar');
    if (!ol || !bar) return;
    const rows = Array.from(ol.children, (li) => ({ li, title: li.querySelector('a').textContent, in: li.dataset.in || '', ts: Number(li.dataset.ts) || 0, added: li.dataset.added || '' }));
    const first = rows.filter((r) => !r.li.hidden).length || 10;       // as many as build.py left showing
    const state = { sort: 'ts', find: '', open: false, shown: first };
    const sorts = Array.from(bar.querySelectorAll('button[data-sort]')), box = bar.querySelector('input');
    const more = doc.querySelector('.latest-more'), none = doc.querySelector('.latest-none');
    function show() {
      const got = arrange(rows, state);
      rows.forEach((r) => { r.li.hidden = true; });
      got.list.forEach((r, i) => { r.li.hidden = i >= got.shown; ol.appendChild(r.li); });
      ol.classList.toggle('by-new', state.sort === 'new');             // that order shows the day a page was added
      sorts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sort === state.sort)));
      if (none) none.hidden = got.total > 0;
      if (more) {       // the count is drawn from data-n by the page's CSS, so the button keeps one name whatever the number
        more.hidden = /\S/.test(state.find) || got.total <= first;      // typing shows every match: nothing to open
        more.textContent = state.open ? 'SHOW ' + first : 'SHOW ALL';
        if (state.open) delete more.dataset.n; else more.dataset.n = got.total;
      }
    }
    sorts.forEach((b) => b.addEventListener('click', () => { state.sort = b.dataset.sort; show(); }));
    if (box) box.addEventListener('input', () => { state.find = box.value; show(); });
    if (more) more.addEventListener('click', () => { state.open = !state.open; show(); if (!state.open) bar.scrollIntoView({ block: 'nearest' }); });
    doc.querySelectorAll('.latest-plain').forEach((el) => { el.hidden = true; });
    bar.hidden = false;
    show();
  }

  return { arrange, start };
});
