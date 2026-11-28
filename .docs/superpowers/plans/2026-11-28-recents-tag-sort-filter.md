# Recents: Tag, More Entries, Sort and Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A page can keep itself out of the lists of recent pages with one meta tag, and the front page's list shows ten pages, opens to all of them, sorts three ways and filters by typing.

**Architecture:** `build.py` decides what is listed and writes every row into `landing.html` with the data sorting needs; `styles/latest.js` (one pure function plus a little page glue) reorders and hides rows in the browser. With scripts off the page shows the first ten rows as built.

**Tech Stack:** Python 3 stdlib (`build.py`, tests in its `check()`), plain browser JavaScript as a UMD script, Node assert scripts (Node 20 or later).

**Spec:** `.docs/superpowers/specs/2026-11-28-recents-tag-sort-filter-design.md`

## Global Constraints

- The tag is exactly `<meta name="recents" content="hide">`; any order of the two attributes, single or double quotes, any case.
- Ten rows show by default (`LATEST = 10`).
- No CDN scripts, no Google Fonts; pixel labels use `var(--font-pixel)`.
- Dot-folders are not built; files live one folder deep.
- The front page works with scripts off: first ten rows, the plain "RECENTLY UPDATED" label, no dead controls.
- Tests first, each seen to fail. Nothing is pushed; Kevin pushes.

## Review Focus

- A page that only *mentions* the tag (in its body, or inside a script) must not be hidden.
- A tag placed after a long inline `<style>` (past `HEAD_BYTES`) must still count.
- A folder whose pages are all hidden still gets its row and a date.
- Titles with `&`, `<` or quotes survive into the rows and into the filter.
- Filtering to nothing says so instead of showing an empty box.

---

### Task 1: build.py: the tag and the rows

**Files:** Modify `build.py`; modify `misc/visitors.html` (the tag, after the `robots` line).

**Interfaces — Produces:**
- `hidden(p: Path) -> bool`
- `recent(folder)` and `project(d)["latest"]` leave hidden pages out; each `latest` item gains `"added": "YYYY-MM-DD"`.
- `latest_rows(pages: list, today: datetime.date) -> str`: one `<li>` per page, newest change first (ties by title), as
  `<li data-ts="1795800000" data-added="2026-11-21" data-in="V6"[ hidden]><a href="V6/x.html">Title</a><small>V6 · <span class="up">28 NOV</span><span class="new">21 NOV</span></small></li>`; `hidden` from the row after `LATEST`; a date not in `today.year` carries its year.

- [ ] **Step 1: failing tests in `check()`** (a temp folder outside git, so dates come from mtimes set with `os.utime`):
  - `hidden`: true for `<meta name="recents" content="hide">`, for `<meta content='HIDE' name='Recents'>`, and for the tag after 20 kB of `<style>`; false for no tag, for `content="show"`, for the tag only after `</head>`, and for `&lt;meta name="recents" content="hide"&gt;`.
  - `recent(folder)` lists `a.html` and not the hidden `b.html`.
  - `project(folder)`: `latest` has one item with `added`; `pages == 2`; `ts` is `a.html`'s time though hidden `b.html` is newer; with every page hidden, `latest == []` and `ts` is still an int.
  - `latest_rows`: 12 pages give 12 `<li`, exactly 2 with ` hidden>` and they are the two oldest; order is newest first; `A &amp; B` escaped; a 2025 page shows `2025`, a page of `today.year` shows none; both spans present.
- [ ] **Step 2:** `python3 -B -c "import build; build.check()"` → fails on `hidden` (NameError).
- [ ] **Step 3:** implement; `landing()` calls `latest_rows(all pages, datetime.date.today())`; `LATEST = 10`; cache `added_on` (it is now asked twice per page).
- [ ] **Step 4:** the check passes; `python3 build.py` builds; `_site/index.html` has no `visitors.html` row and `_site/misc/recent.json` has no Visitors.
- [ ] **Step 5:** commit.

### Task 2: styles/latest.js and the front page

**Files:** Create `styles/latest.js`, `.tools/latest.test.mjs`; modify `landing.html`.

**Interfaces — Consumes:** the rows of Task 1. **Produces:** global `Latest` (UMD) with
`arrange(rows, { sort = 'ts', find = '', open = false, shown = 10 }) -> { list, shown, total }`, where a row is `{ title, in, ts, added }`, `list` is the matching rows in order, `shown` how many of them to show, `total` how many matched; and `start(document)`.

- [ ] **Step 1: failing test** `.tools/latest.test.mjs`:
  - `ts`: newest first, ties by title; `new`: `added` descending, ties by `ts` then title; `az`: by title ignoring case, `"Board 2"` before `"Board 10"`.
  - cap: 12 rows → `shown 10, total 12`; `open: true` → `shown 12`; fewer than ten rows → all.
  - find: `"v6 cost"` matches a title containing "Cost" in project "V6" and nothing else; case ignored; surrounding spaces ignored; a find shows every match (`shown === total`); no match → `list: [], shown 0, total 0`.
  - the input array is not reordered.
- [ ] **Step 2:** `node .tools/latest.test.mjs` → fails (cannot find `styles/latest.js`).
- [ ] **Step 3:** write `arrange`, then `start`: read the rows from `ol.latest`, un-hide `.latest-bar`, hide the plain label, wire three sort buttons (`aria-pressed`), the filter box (`input`), the show-all button; on every change re-append the listed rows in order and set `hidden`; `ol.latest` gets class `by-new` under the Newest sort; an empty result shows `.latest-none`.
- [ ] **Step 4:** `landing.html`: the bar, the button, the empty line, their styles, the two date spans' rule, `<script defer src="styles/latest.js">`.
- [ ] **Step 5:** the Node test passes on Node 20 and 22; in headless Chrome at 1280 and 390 wide: ten rows; Show all → every row; Newest reorders and swaps dates; typing narrows; nonsense shows the empty line; with scripts off, ten rows and the plain label.
- [ ] **Step 6:** commit.

### Task 3: the README

**Files:** Modify `README.md` (the `landing.html` paragraph, the `.unlisted` paragraph, the `recent.json` line).

- [ ] **Step 1:** say what the list is now, how to keep a page out of it, and that `recent.json` leaves such pages out too.
- [ ] **Step 2:** every test of the repository; commit.
