// node .tools/latest.test.mjs     the front page's list of pages (styles/latest.js) with no browser: its three orders,
// the filter, and how many rows show. The rows themselves are build.py's (latest_rows, tested in its check()).
import assert from 'node:assert/strict';
import L from '../styles/latest.js';

const row = (title, project, ts, added) => ({ title, in: project, ts, added });
const rows = [
  row('Routing lab', 'routing lab', 300, '2026-10-01'),
  row('Board 10', 'V6', 500, '2026-11-20'),
  row('board 2', 'V6', 500, '2026-11-20'),
  row('Cost Explorer', 'V6', 400, '2026-10-31'),
  row('Zed', 'V6', 450, '2026-10-31'),
  row('Sticker sheets', 'roland lg540', 200, '2026-11-24'),
  row('Cost of film', 'photography', 100, '2026-09-01')];
const before = JSON.stringify(rows);
const names = (r) => r.list.map((x) => x.title);

// ---- the three orders ----
// last change, newest first; changed at the same moment, by title (a 2 before a 10, capitals aside)
assert.deepEqual(names(L.arrange(rows)), ['board 2', 'Board 10', 'Zed', 'Cost Explorer', 'Routing lab', 'Sticker sheets', 'Cost of film']);
assert.deepEqual(names(L.arrange(rows, { sort: 'ts' })), names(L.arrange(rows)));
assert.deepEqual(names(L.arrange(rows, { sort: 'no such order' })), names(L.arrange(rows)));
// when the page was added, newest first; added the same day, the one changed last goes first
assert.deepEqual(names(L.arrange(rows, { sort: 'new' })), ['Sticker sheets', 'board 2', 'Board 10', 'Zed', 'Cost Explorer', 'Routing lab', 'Cost of film']);
assert.deepEqual(names(L.arrange(rows, { sort: 'az' })), ['board 2', 'Board 10', 'Cost Explorer', 'Cost of film', 'Routing lab', 'Sticker sheets', 'Zed']);
assert.equal(L.arrange(rows).list[0], rows[2]);             // the rows handed in, not copies: the page finds its elements by them
assert.equal(JSON.stringify(rows), before);                 // and the list handed in is left in its order

// ---- how many show ----
const twelve = Array.from({ length: 12 }, (_, i) => row('Page ' + i, 'V6', i, '2026-11-01'));
assert.deepEqual([L.arrange(twelve).shown, L.arrange(twelve).total, L.arrange(twelve).list.length], [10, 12, 12]);
assert.equal(L.arrange(twelve, { open: true }).shown, 12);
assert.equal(L.arrange(twelve, { shown: 3 }).shown, 3);
assert.deepEqual([L.arrange(rows).shown, L.arrange(rows).total], [7, 7]);      // fewer than ten: all of them
assert.deepEqual(L.arrange([]), { list: [], shown: 0, total: 0 });

// ---- the filter: every word typed is in the title or in the project's name ----
assert.deepEqual(names(L.arrange(rows, { find: 'cost' })), ['Cost Explorer', 'Cost of film']);
assert.deepEqual(names(L.arrange(rows, { find: '  V6   COST ' })), ['Cost Explorer']);
assert.deepEqual(names(L.arrange(rows, { find: 'roland' })), ['Sticker sheets']);          // by project alone
assert.deepEqual(names(L.arrange(rows, { find: 'cost', sort: 'az' })), ['Cost Explorer', 'Cost of film']);
assert.deepEqual(names(L.arrange(rows, { find: '   ' })), names(L.arrange(rows)));         // spaces are not a filter
let r = L.arrange(twelve, { find: 'page', shown: 3 });
assert.deepEqual([r.shown, r.total], [12, 12]);                                             // while filtering, every match shows
assert.deepEqual(L.arrange(rows, { find: 'no such page' }), { list: [], shown: 0, total: 0 });
assert.deepEqual(names(L.arrange(rows, { find: '(c++ [' })), []);                           // typed as text, never as a pattern
console.log('ok');
