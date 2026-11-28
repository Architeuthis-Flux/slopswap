# The front page's recent pages: a tag to stay out, more entries, sort and filter

2026-11-28. Asked for by Kevin ("a tag for slopswap pages that don't show them in recents, and recents should have more entries and sort filter"); the design below was shown to him in chat and approved ("yes let's build that").

## Why

Visitors, a page only its key holder can use, turned up third under "recently updated" the day after it was added. Only a whole folder could be kept off the front page (`.unlisted`). And six entries are few now: the V6 tools fill them, so anything older has to be found through its folder.

## Goals, non-goals, anti-goal

**Goals.** One line in a page's head keeps it out of the lists of recent pages. The front page shows ten pages, can show all of them, and can be sorted three ways and filtered by typing.

**Non-goals.** Hiding a page from its folder's index or from search engines (that is `robots`). Tags in general, or filtering by tag. Remembering a visitor's sort between visits.

**Anti-goal.** A front page that needs its script: with scripts off it must still show the newest pages, as it does today.

## Approaches considered

1. *In the hero, where the list is now (picked by Kevin).* The label becomes the sort switch, a filter box sits beside it, a last row opens the rest. Nothing moves; the list is still the first thing beside the logo.
2. *A separate "all pages" section under the hero.* Room for a real table, and a second list on a page that already has one for the folders.
3. *A page of its own.* The most room, and one more click for what is a glance today.

## The design

**The tag.** `<meta name="recents" content="hide">` in a page's `<head>`. `build.py` then leaves the page out of the front page's list and out of its folder's `recent.json`, and its edits no longer move its folder up the front page. The page is still built, still linked from its folder's index and still counted in "N PAGES". `misc/visitors.html` gets it.

**The list.** `build.py` writes every listed page into the front page, newest first; rows past the tenth carry `hidden`. Each row holds what sorting needs: when it last changed and when it was added.

**The controls** (shown only once the script runs):

```
RECENTLY UPDATED · NEWEST · A–Z                  [ filter: v6, cost… ]
V6 board outline and stack: the readme                    V6 · 28 NOV
…ten rows…
SHOW ALL 40
```

- *Recently updated*: last change, newest first (as built). *Newest*: when the page was added, newest first, and the date shown becomes that one. *A–Z*: by title.
- *Filter*: every word typed must be in the page's title or its project's name. While filtering, every match shows.
- *Show all N* opens the rest; it then reads *Show 10*.

## Claude's calls (not asked; say if any is wrong)

- The tag also covers `recent.json` (the per-folder list `styles/splash.js` reads) and the folder's place in the order, not only the front page's list.
- The tag is read from the whole `<head>`, in either attribute order and either kind of quote; a mention of it in a page's body does nothing.
- A date in another year shows its year (`28 NOV 2026`), since the full list reaches back further than six entries did.
- The logic lives in `styles/latest.js` (tested with Node, like the site's other shared scripts), not inline in `landing.html`.
