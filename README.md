# slopswap.org

Static hosting for documents Claude makes for Kevin, reachable where claude.ai is not (China). Everything here is public: anyone with an address can open it. None of it is offered to search (see "Not in search").

**URL scheme:** `slopswap.org/<folder>/<file>.html`. Each top-level folder is a project; `misc/` is for one-offs, `V6/` is Jumperless V6, `del-mar-plate-freezer/` is the Del Mar project.

## Add a page

1. Save the `.html` in a project folder (or `mkdir` a new one). Files live exactly one folder deep; images and PDFs sit next to the page.
2. Link a theme near the top, with a relative path:
   - default, the Jumperless look: `<link rel="stylesheet" href="../styles/jumperless.css">`
   - Del Mar plate freezer: `<link rel="stylesheet" href="../styles/delmar.css">`
   - Del Mar internal tools: `<link rel="stylesheet" href="../styles/delmar-console.css">` (see "The Del Mar console")
3. `git add -A && git commit -m "..." && git push`. The `pages` workflow runs `build.py` and deploys in about a minute.

Start a new page from `styles/template.html`. Give it a `<title>` and, if the title is long, a `<meta name="short-title">` for the splash.

## The Jumperless theme

`styles/jumperless.css` follows shop.jumperless.org (charcoal, hot pink, cyan, Michroma headings, Press Start 2P labels) and docs.jumperless.org (the rainbow). Dark only; `data-theme="light"` on `<html>` gives the light look. Tokens: `--bg --surface --surface-2 --fg --muted --line --accent --accent-2 --accent-3 --r1…--r10 --rainbow --font-display --font-body --font-mono --font-pixel`. Logo: `styles/jumperless-wordmark.png` (the pixel wordmark), `styles/jump-logo.svg` (the round mark). The ten `--r` colours are the wordmark's letters in order.

- Document pages: `<main class="page">` (reading column) or `class="page wide"`.
- Tool pages (dense UI with their own layout): `<body class="app">` turns off the document decorations. A tool in the console look uses `<html class="console">` instead: see the next section.
- Style guide: links and single highlights are pink (the J); a row of siblings cycles the rainbow (`.cycle`); backgrounds are layered greys, never black; on phones a control panel is capped at 40% of the screen and scrolls inside itself (`.capped`) and rows of chips or buttons scroll sideways (`.scroll-x`). The converter applies the phone rules to the usual `header`, `.filters`, `.frow`, `.seg`, `.chips`, `.tabs` and `.toc` patterns.

## The console look, and where to change it

Tools (the routing lab, the board outline, the cost explorer, the V6 notebook) wear one look: panels with name plates, cut corners, narrow capital labels, the rainbow and the magenta. It lives in one place, the section of `styles/jumperless.css` between `console:begin` and `console:end`, and a page asks for it with `<html class="console">` (and no `app` on its body).

- **To change every tool at once**, edit `styles/jumperless.css`. Colours, fonts, the corner cut and the three grounds are the `--jl-*` values at the top (`--jl-surface`, `--jl-font-label`, `--jl-font-console`, `--jl-cut`, `--jl-hover`, `--jl-sel`, `--jl-problem`, and the palette); the shapes (plate, button, panel bar, heading mark, table head, tab row) are in the console section. Document pages follow the `--jl-*` colours too.
- **The section does not hide `[hidden]` elements for a page**: a page that sets `display` on things it also hides says `[hidden] { display: none !important; }` itself (the lab and the notebook do; the outline shows a hidden dock on a phone on purpose).
- **Every console rule starts with `:where(.console)`**, so it weighs no more than the same rule in a page's own sheet: the document rules above it lose by coming first, a page's own rules win by coming after. Keep new rules that way.
- **A tool keeps only its own layout** in its page. A tool that must also open from disk carries a copy of the section in `<style id="console-copy">` (or, the routing lab, in `console.css`). Never edit a copy: `python3 .tools/console_copy.py <file> [...]` writes it again from the sheet.

| Tool | Source | How it gets here |
|---|---|---|
| Routing lab | the Jimulator repo, `Routing/` (`web/console.css` is the copy) | `lab.py export`, then `.tools/routing_lab_dress.py` (takes the copy out, links the sheet) |
| Cost explorer | the V6 pile, `notes/v6_cost_explorer.html` (copy inline) | `.tools/console_dress.py <source> V6/cost-explorer.html "<short title>" "<description>"` |
| Board outline | the JumperlessV6 folder, `v6mech/` (copy inline in `src/viewer.html`) | `node build.mjs`, then its own `tools/to_slopswap.py` (takes the copy out, links the sheet) |
| V6 notebook | `V6/notebook.html`, written here | nothing: it links the sheet |

After a change to the look, run `console_copy.py` on the three copies if the tools should also follow from disk, then `python3 build.py` and look at one page of each tool.

## The Del Mar console

`styles/delmar-console.css` is the look for Del Mar Seafoods internal tools: the console's layout and parts (panels with numbered name plates, narrow capital labels, a stripe across the top) in the Del Mar theme's colours and type (navy, gold, paper, sea; Unica One, Overpass). A page asks for it with `<html class="dmc">` and carries `<meta name="darkreader-lock">` itself, because it is dark and the sheet is not in the page for `build.py` to see.

- **Shapes sit between the two looks**: a panel and a button have one cut corner and a small radius on the rest (`--cut`, `--r`); the heading mark is the short gold rule of the Del Mar documents; the stripe is a sea line with that gold rule at its head.
- **Every rule starts with `:where(.dmc)`**, as the console's do, so a tool's own sheet wins by coming after. A tool keeps only its layout in its page.
- **Each panel has its own hue**: a page sets `--c` on its panels from `--h1` to `--h6` in turn (the squid page does it in one line of script); the plate's number, the line under the bar and the heading marks inside take it. The stripe runs through all six.
- **Drawing colours** are `--c-record`, `--c-bad`, `--c-mid`, `--c-good` (and `--c-est`, `--c-now`), checked for colour-blind separation. In a drawing, colour follows the value (bad to mid to good, mixed with `color-mix`), older readings are dimmer, and the mark under the pointer lights while the rest dim; say what the colour means beside the drawing every time.
- **First tool:** `del-mar-squid/index.html`, the squid landings outlook for 2027 and 2028. Its source, the script that puts the data in, the model checks and the two data scripts are in `.docs/del-mar-squid/`.

## The V6 notebook

`V6/notebook.html` shows the V6 tools as tabs of one page. Each tool is its own page in a frame, so it still opens alone at its own address and a newer copy of a tool drops in with nothing to redo.

- **A page joins the notebook by tagging itself.** Any page in `V6/` becomes a tab by saying so in its own `<head>`, one tag for each tab it wants; nothing in `notebook.html` is edited:

  ```html
  <meta name="notebook-tab" content="Lite cost" data-inner="tab-lite" data-keys="v6lite.v1" data-order="10">
  <meta name="notebook-tab" content="Barnacle cost" data-inner="tab-board" data-keys="v6lite.v1" data-order="20">
  ```

  `content` is the tab's name (each name once in the notebook). `data-keys` is what makes the page part of a saved design: the names it keeps its state under in the browser's storage, separated by spaces; a notebook page saves those values and brings them back. Leave it off and the tab is only a view. `data-inner` is for a page with views of its own: the `id` of the button in that page that shows the view, which the notebook presses. `data-order` places the tab, lower first; without one a tab goes after the numbered ones, by file name. The tagged tabs come after the four built in. Put the tag in the file the page is published from (for a tool dressed by `.tools/console_dress.py`, its source), or the next publish takes it out again. A tagged page should also hide its own title and its own view switch when its `<html>` has `class="embedded"`. `build.py` reads the tags (`notebook_tabs`), prints the list it found (`V6 notebook: 3 tagged tabs (...)`) and what it left out and why, and writes the list into the built `notebook.html`. Taking the tag off takes the tab away; what pages had saved for that tool stays in them.
- **The current design** is `V6/notebook-default.json`: Kevin's V6 design as it stands, as the text each tool keeps under its `keys` (a tool it leaves out starts at its own built-in design). A browser opening the notebook for the first time starts on it as its one page. A notebook that already has pages is given it once as a page of its own, under the file's `name`, and opens it; on a device that syncs, the account is asked first so that the page is not made twice. The file's `asof` says which design that was: change it with the design and every notebook takes the new one in once (a page deleted for the same `asof` is not brought back). **Current V6**, by the page list, makes a new page from it at any time. Since 2026-12-12 the cost explorer's and the probe page's own built-in designs follow the design doc's Brief; the file sets the outline and the probe from Kevin's own notebook page.
- **Four tabs are built in** (`TABS` and `FRAMES` in the page): Outline and Magnetometers, Routing, Cost. The notebook does something more for those (the copper picker, the link below), and their pages are published from other folders, so they carry no tag.
- **A newer copy of a tool comes in by itself.** The build writes `V6/notebook.json`: a version for every page of the folder, made from the page's own bytes and the sheets and scripts it names (`page_version`), so it changes when the page does and not at every push, and one for the notebook itself, which also covers its tab list. The open notebook asks for that file when it opens, when it is come back to and once a minute while it is in view, past every cache, and loads each frame by its version (`board-outline.html?v=...`), so no cache can hand it an older copy. When a version changes, a tool that is not in view loads again at once; the tool in view, and the notebook itself when it or its tab list changed, load again when the page is come back to or once nothing in it has been touched for 15 seconds, never under a hand. The tool is told it is being left first and keeps its own state, so what was set in it is still set, and the line under the bar says what was loaded. So after a push, an open notebook has the new tool within about a minute of GitHub Pages serving it.
- **A notebook page** is a whole design: a copy of what every tool keeps under its `keys`, taken when the page is put away and written back when it is opened. The page open now is simply what the tools hold; nothing in a tool was changed for this. Pages live in this browser (`v6nb.v1`); Export and Import carry them as a file. A page keeps what it holds for a tool this copy of the notebook has no tab for (a tab that was taken away, or one that another device lists and this one does not yet), and hands it on untouched; only the keys of the tabs it has are ever written to the browser's storage, and no page or tag may name one of the notebook's own (`v6nb.*`).
- **Sync** (the button by the page list): with the notebook key pasted once on a device, that device and Kevin's Cloudflare account keep the same pages. A sync runs when the page opens, a few seconds after a change, when the page is come back to, and on the button. A page changed on one device comes down on the others; a page changed on two is never merged or dropped: the account's keeps the name and the other is kept beside it as "name (this device, date)". Looking is not changing: where the 3D view stands, the panel layout and which routing example is open travel with a page but never make a device write, nor does a newer outline tool writing its own revision into the design it saves, and a tool a device has not opened on a page is filled in from the account, not sent back empty. The rules are `V6/notebook-sync.js` (tested by `node .workers/notebook/test/merge.test.mjs`); the service, its key and how to run it locally are in `.workers/notebook/README.md`. Without a key the page asks the account for nothing; all it fetches is the site's own `notebook.json`, to see what is newer.
- **Inside the notebook** a tool gets `class="embedded"` on its `<html>` and drops its stripe, its crumb and its own name (the console section and each tool's sheet say how).
- **Linked** (the box in the bar, on by default): the outline is the design and the cost explorer prices it. The display, its window (none, cut, glass), the expansion port and the number of magnetometers go one way, from the outline's kept design into the cost explorer's own controls, whenever the outline changes or the Cost tab opens. `LINK` and `facts()` in the page hold the two tools' names for the same things; add a display or a socket there when a tool gains one. What the cost explorer has no price for (the 1.9 and 2.99 inch displays, SFP cages, the test board's mixed sensors) is left as it was. Open the page with `?check` to try the reading on four made-up designs. Unticked, the cost explorer keeps what is set in it.
- **The Routing tab shows a saved run**, one per copper (`COPPER`): it switches between runs made ahead of time and does not route.

## Dark Reader

The Dark Reader browser extension re-colours a page by guessing what each CSS variable is used for. On pages that are dark already it guesses wrong often: rainbow bars, coloured borders and SVG fills come out grey. So `build.py` adds `<meta name="darkreader-lock">` to every built page that draws itself dark (it links `jumperless.css`, or has its own `prefers-color-scheme: dark` or `color-scheme: dark` palette), which makes Dark Reader leave the page alone. Nothing to do per page; `styles/template.html` carries the tag only as a reminder.

- Light-only pages (the Del Mar theme, `data-theme="light"`) are not locked, so Dark Reader still darkens them. After changing colours on one, run `.tools/darkreader-audit.js` (usage at the top of the file): it loads every built page with Dark Reader's own engine and lists any colour that went grey. It should report 0 bad.
- A page that follows the reader's system setting is locked too, so with Dark Reader on it shows its own dark palette in dark mode and its light one otherwise.

## Not in search

The site is public but asks search engines not to list it. Two things do that, and nothing is needed per page:

- **Every built page carries `<meta name="robots" content="noindex">`.** `build.py` adds it (`no_index`), the front page and the folder lists included. A page's own robots tag is kept if it says `noindex` and replaced if it does not, so a page cannot opt back in by accident.
- **`robots.txt`, at the top of the repo, is copied as it is.** It leaves pages open, on purpose: a crawler that may not fetch a page never reads the tag, and can go on listing the page from links elsewhere. It closes the files that cannot carry a tag (PDFs, Office files, archives, text) and turns away Google's picture and video crawlers. Pictures, scripts and styles stay open to everything else, so a pasted link still unfolds with its card. The build refuses a `robots.txt` that closes pages or the files a card needs.
- To let the site be listed again, set `SEARCHABLE = True` in `build.py`: no tag is added and `robots.txt` is not copied.
- What this does not cover: a PDF or picture that another site links to can still be listed by its bare address. The whole answer for those is an `X-Robots-Tag: noindex` response header, which GitHub Pages cannot send; Cloudflare can (a response-header rule on the zone). The repository itself is public on GitHub, and GitHub's pages for it are GitHub's to list.
- A page already in a search index drops out when the engine next fetches it, which can take days or weeks.

## Splash

`styles/ddj-splash.svg` is the Dirty Deeds Jumperless artwork; `styles/splash.js` puts the newest pages' names in the eye boxes (and lists them below on phones). In a folder's `index.html`:

```html
<div class="splash" data-svg="../styles/ddj-splash.svg" data-recent="recent.json"></div>
<script src="../styles/splash.js"></script>
```

`build.py` writes `recent.json` into every folder: the pages newest first, dated by the commit that added them (the workflow checks out full history for this; uncommitted pages fall back to their mtime). A page that keeps itself out of the recent lists (see "Front page and icons") is left out of it.

## Converting a claude.ai artifact

```bash
python3 localize_fonts.py --theme <saved-artifact.html> V6/<name>.html
```

Self-hosts any Google Fonts the page links (Google is blocked in China), links the theme, marks the page as an app, adds a breadcrumb, and points the artifact's own colour and font tokens at the theme. Tokens it does not recognise keep their values; adjust by hand if the look is off. Without `--theme` it only swaps the fonts.

## Rules that keep pages loading in China

- No Google Fonts, no CDN scripts (cdnjs usually works, nothing else does). Fonts live in `styles/fonts/`.
- Inline the page's own CSS and JS. Chinese text renders in system CJK fonts; nothing to ship.

## Art published from the lenticular shirt viewer

`lenticular-shirt/art.json` lists the images the viewer opens on, and `art-<hash>.png` beside it are those images (preview size, plus full size when ticked). They are committed by the viewer's own **Publish these on the page** button, through the GitHub API with a token kept in Kevin's browser, in commits named `lenticular-shirt: art published from the viewer`. An `art.json` with no layers means the page opens on its built-in art. Do not edit these by hand; rebuilding `index.html` leaves them alone.

## Preview locally

```bash
python3 build.py && python3 -m http.server -d _site 8000
```

## Front page and icons

`landing.html` is the front page. Edit its HTML and CSS there; `build.py` fills three placeholders: `{{latest}}` (every listed page as a row, most recently changed first), `{{stats}}` and `{{projects}}` (one row per folder, most recently changed first). A folder's row shows its `index.html`'s `<meta name="description">`, falling back to the index title, then to its page titles. Dates are the last commit that touched the page or folder.

The list of pages shows ten rows (`LATEST` in `build.py`); the rest are in the page, hidden, and `styles/latest.js` brings them out: the label becomes three orders (recently updated, newest, A–Z), a box filters by words in a page's title or its project's name, and a button under the list shows all of them. With scripts off the first ten are the list. The orders and the filter are `arrange()` in that script, tested by `node .tools/latest.test.mjs`; the rows are `latest_rows()` in `build.py`.

To keep one page out of that list, put this in its `<head>`:

```html
<meta name="recents" content="hide">
```

The page is still built, still linked from its folder's index and still counted; it is left out of "recently updated" and of its folder's `recent.json`, and changing it no longer moves its folder up the front page. `misc/visitors.html` carries it.

To keep a folder off the front page, put a file named `.unlisted` in it. The folder is still built and its pages open by direct link; it just gets no row, no entry under "recently updated" and no place in the counts. Delete the file to list it again.

The hero image is `styles/architeuthis-flux.webp`, the Architeuthis Flux mark; the two icons are the same mark. `styles/favicon.png` and `styles/apple-touch-icon.png` are added to every built page that does not name an icon of its own, except in folders with their own branding (Del Mar).

A folder without its own `index.html` gets a generated one in three tiers: its pages as rows (title, the page's `<meta name="description">`, date), then the files a visitor might want (anything a page links to as a download, or that no page mentions), then, folded away, the files the pages only load (their images, data and scripts). The rows, labels and file lists are the theme's `.ix-rows`, `.ix-label` and `.ix-files`, which a hand-written index can use too.

## Social cards

A link to a page here, pasted into a chat, unfolds with the lenticular shirt's print. `build.py` writes the tags into every built page that names no `og:image` of its own (`social_tags`); a page with its own picture is left alone, and so are folders with their own branding (Del Mar). A page keeps the title and description it has. There are three files in `styles/`, each for the platforms that can use it:

| File | Tag | Who uses it |
|---|---|---|
| `social-card.png` | `og:image` | Everyone. The still: 30° right, see-through wherever nothing is printed, 1200×630, under 300 kB (WhatsApp drops a heavier picture). |
| `social-sweep.mp4` | `og:video` | Messages, which plays it by itself and repeats it. On the site's charcoal, because video has no see-through. Discord ignores it: the page does not call itself a video. |
| `social-sweep.webp` | Discord's own layout | Discord: the page's name as a link, its description, the sweep moving (35° each way), an Open button. It is a script tag in the head, `id="discord:component-embed"`, written by `discord_embed`. |

- **To render them again** (after publishing new art from the viewer): `python3 .tools/social_card.py`. It opens the viewer in a headless Chrome, lays the shirt flat, photographs it with its art and with empty pictures in the art's place, and removes the cloth the two share. It needs `pip install playwright pillow`, a Chrome, and ffmpeg; `--check` only checks the files that are there. Where the wordmark sits is `TEXT_FILL` and `TEXT_RAISE` at the top of the script; the still's angle is `STILL_AT` and the sweep's reach `HALF`.
- **File addresses** end in `?v=` and a hash of the file, so a platform that keeps pictures for days fetches a new render and never an unchanged one.
- **Discord.** A layout it rejects can leave a link with no preview at all, so after changing `discord_embed` paste a link into its Embed Debugger (`discord.com/developers/embeds`). If it turns the layout down, set `DISCORD_EMBED = False` in `build.py`: Discord then shows the still from the plain tags. It keeps a preview for about half an hour; add `?v=2` to the link to see a change sooner.
- **`theme-color`** is written with `media="not all"`: Discord reads the colour for its stripe, and browsers skip the tag and keep their own toolbar colour.
- **To see the cards before pushing:** `SLOPSWAP_AT=http://127.0.0.1:8788 python3 build.py && node .workers/unfurl/dev.mjs`, then open the tester it prints and try the front page. Run plain `python3 build.py` afterwards; `_site/` is not committed either way.

## A page's own preview, made on the page

Any page can have its own card in place of the site's. `build.py` puts `styles/social.js` on every page; it shows a **Social preview** button only in a browser that holds the publishing token (the one the lenticular shirt viewer keeps), or when the address ends in `#social`. Chrome only: it is Chrome that encodes the frames.

- **What it photographs:** a canvas as it moves (turn on the 3D viewer's rotation, then record), a few of the page's own pictures as a slideshow, or a dropped picture or video. Drag the picture in the frame, set its size, the ground and the loop's length, then **Make it**.
- **What it publishes**, in one commit through GitHub's API, beside the page: `<page>-og.png` (the still), `<page>-og.webp` (the loop), `<page>-og.mp4` (the loop as a video) and `<page>-og.json` (how it was made; give it an `"alt"` to say what the picture shows). `build.py` uses those ahead of the site's card (`own_card`). A page that names an `og:image` in its own tags still keeps that one.
- **The lenticular shirt viewer** hands the maker a driver (the script at the end of `lenticular-shirt/index.html`): the sweep's reach, the still's angle, shirt flat or curved, and the same view with nothing printed, so the print is cut out and the ground is see-through. There, and on the front page, the maker can also publish **the site's card** itself. `.tools/social_card.py` then follows what was published (`styles/social-card.json`), for a render with nobody at the browser.
- **A page of its own kind** can do the same: set `window.socialPreview = { name, canvas(), settings, frame(t, values), still(values), bare(on), begin(values), end() }` and the maker walks it through the loop.
- The token is kept in that browser, for this hostname; any page here can read it, and some folders are edited by other people. Give it write access to this repository and nothing else.
- Tests for the parts with no page in them: `node .tools/social.test.mjs`.

## Visits

`styles/seen.js` is on every page (`build.py`, `with_seen`) and reports one line per page view to a small Worker, `slopswap.org/api/seen`; `misc/visitors.html` shows the sums to whoever holds the key: people and pages per day, time per page, which controls were used, and where visitors came from. What is kept and what never is (no address, no cookie, nothing typed), the key, and the two commands that deploy it are in `.workers/seen/README.md`. Tests: `node .workers/seen/test/seen.test.mjs`. The front page's footer says visits are counted.

## The link preview tester

`misc/link-preview.html`: paste a link, and each platform's card is drawn from the page's tags the way that platform reads them, with what each would turn down and who reads which tag. `?url=` in its address runs it, so a preview can be linked.

- **The rules** are `misc/link-preview.js` (no page code, no network; `node .workers/unfurl/test/core.test.mjs`). Discord, Messages, Slack, X and WhatsApp follow what those platforms publish; the other seven are drawn from how their cards look today. When a platform changes, change `resolve` and `checks` there, test first.
- **Fetching.** The page reads this site's own pages by itself. Any other site goes through a small Worker, `slopswap.org/api/unfurl` (`.workers/unfurl/README.md`), which has to be deployed once: `cd .workers/unfurl && wrangler deploy`. Without it the page says so and takes pasted source instead.
- **The cards** are sketches of each layout, not copies of each app, and carry no logos. Nothing read from a fetched page is ever run or put in as markup.

## Email signatures

`misc/email-signatures.html` builds Kevin's Jumperless signature in the browser: pick the picture (one link, or the shop's, where the people are links), tick the text links, or have the links as icons, or add the find-me card; copy, paste into the mail app. The choices are kept in that browser.

- **Sent emails load these files.** A copied signature points at `docs.jumperless.org/assets/jumperless-signature.png` (the one-link banner, in the Jumperless-docs repo) and at `slopswap.org/misc/sig-shop-*.png`, `sig-icon-*.png` and `sig-findme-*.png`. Renaming, moving or deleting one breaks the picture in every email already sent, so a file keeps its name for good. A picture that changes shape gets a new name and the old file stays, because sent emails ask for the old name at the old size: `sig-icon-discord.png` (square) is still there beside `sig-icon-discord-tall.png`.
- **The find-me pictures** are the dock from docs.jumperless.org (`docs/embed/find-me-dock.js` there) drawn once, because email cannot draw it: `.docs/email-signatures/build_assets.py` makes them, and its header says what it needs. The card is cut into pieces that share one palette, so each icon is its own link and the pieces meet without a seam. `CARD` and `ICON_PX` in the script and in the page's script are the same numbers.
- **The shop's picture** is the same artwork as the front page of shop.jumperless.org has it, where each person is a link (the `architeuthis-flux-nav` section there; its SVG, `DirtyDeedsJumperlessbuttons.opt.svg`, is in the shop theme's assets). Email cannot link parts of one picture, so `build_assets.py --shop` draws that SVG once and cuts it: the wordmark in three pieces (links to the shop) and a piece for each person and the dog, which share one palette and are see-through. It also saves each figure alone (`sig-shop-pop-*.png`) for the hover. `SHOP` in the script and `SHOP` and `SHOP_COLS` in the page's script hold the same cuts; `SHOP_COLS` also has each figure's link and name, copied from the shop's page, so a link changed on the shop has to be changed there too. The page works out each piece's size from the banner's, in whole pixels that add up exactly, and its own preview has to restate every picture's height, because this site's stylesheet otherwise gives pictures their natural height.
- **A signature that ends in pictures ends in hidden words.** After the icons or the card comes `jumperless.org` at size zero (`TAIL` in the page's script). In a conversation Apple Mail folds a reply's quoted message under "See More" from right after the last words above the quote, and pictures with nothing written after them went under the fold. Keep something written last.
- **The hover is a trial.** Ticked, the pictures get classes and the signature starts with a stylesheet: the one-link banner grows; an icon grows (downwards) and its name shows in the gap above the row, which is 5 px moved from under the tag line; a grey icon takes its colour; in the shop's picture the person under the pointer steps forward (the figure alone, laid over the logo) under the name of the link, and the wordmark glows. The names are written by the stylesheet, so nothing stray is left when it is lost. Pasting into a mail app's settings drops stylesheets, so the hover only has a chance through Apple Mail's signature file; the page has the steps. Without the stylesheet the markup is the plain signature. Apart from that, every linked icon and every piece of the shop's picture has its name as a `title`, the mail app's own tooltip.
- **To add or change a link**, edit `LINKS` (text), `ICONS` or `SHOP_COLS` (the people) at the top of the page's script. `ICONS` is the Jumperless mark (the docs site's favicon, for jumperless.org; it has no piece in the card) and then the dock's six. A new dock icon needs its three pictures from the script, and the card's width has to come out as two sides plus the cells.

## Hosting

GitHub Pages (workflow deploy) behind Cloudflare DNS with the proxy on, SSL mode "Full". See `.github/workflows/pages.yml`.
