# Squid landings outlook, 2027 and 2028 (del-mar-squid/index.html)

Built 2026-11-29 from public data. The published page is one file; these are what it was made from.

| File | What it is |
|---|---|
| `index.src.html` | The page, with `/*DATA*/` where the data goes. The arithmetic is all in `<script id="model">` and touches no page. |
| `build.py` | Puts `page_data.json` into the page and takes NOAA's own 2026 ONI values for the "2026 so far" line. |
| `check_model.mjs` | `node check_model.mjs <built page>`: compares the page's blend-of-outcomes arithmetic with a Monte Carlo written separately, and checks every count the page's words state against the data. |
| `enso_long.py` | Builds the 1854–2026 El Niño episode table from ERSSTv5 and HadISST (30-year sliding base, as NOAA does for the ONI) and reads the Gergis and Fowler event list. |
| `two_year.py` | Assembles `page_data.json`: episodes, squid catch after each El Niño, survey indices. |
| `effort_other.py` | The fleet-and-effort study (boats by season, landings against the survey counts, a good year for each era) and the other-fisheries study; writes `extra.json`. |
| `model.js`, `ui.js` | The page's two scripts as separate files; they are already spliced into `index.src.html`. |
| `page_data.json`, `extra.json` | The data as published. |

The scripts hold the paths of the session they were written in (`/home/claude/work/...`); change `W` and the arguments to run them elsewhere.
Downloads they read: `climexp.knmi.nl/data/iersst_nino3.4a.dat`, `iersst_nino12a.dat`; `psl.noaa.gov/data/timeseries/month/data/nino34.long.anom.data`, `nino12.long.anom.data`;
`ncei.noaa.gov/pub/data/cmb/ersst/v5/index/ersst.v5.pdo.dat`; `cpc.ncep.noaa.gov/data/indices/oni.ascii.txt`, `RONI.ascii.txt`, `wksst9120.for`;
`paleo.ltrr.arizona.edu/contributions_by_author/gergis2009/gergis2009enso.txt`; ERDDAP `cciea_EI_FBC`, `erdCalCOFIinvcnt` (market squid rows), `erdCalCOFItows` (1980 on).
Landings come from the earlier build (PacFIN and SWFSC through cfree14/wcfish, CDFW, ODFW).

Not verified: the page was tested in headless Chrome at 1400 and 390 pixels wide (no script errors, no sideways overflow, a preset and a dial change move the readout). It was not tried by touch on a phone, and the Dark Reader audit (`.tools/darkreader-audit.js`) was not run; the page carries the lock.

## Rev 5 (29 Nov 2026)

- `build.py` now splices `model.js` and `ui.js` into `index.src.html` at `/*MODEL*/` and `/*UI*/`, so the scripts are edited in one place.
- New data put in by `build.py`: the other fisheries for 2025 (CDFW Marine Fisheries Data Explorer, final monthly table), the 2026-27 squid season so far
  (CDFW in-season count, 25 Nov 2026), the north's share by season, the PDO at each strong El Nino's peak winter, and the law and limit changes (`x.regs`).
- Panel 07 is one zoomable line chart with filters (fisheries, El Nino years, law changes, a one-year slide) and a side-by-side view; panel 05 runs on a time axis;
  panel 09 has a small drawing per paper; every year axis carries the El Nino marks (`ninoAxis` in `ui.js`).
- `check_model.mjs` recomputes the fishery links itself, with and without the years the squid limit closed the season early.

## Ask Claude (rev 6, 29 Nov 2026)

`ask.js` is the sidebar; `build.py` splices it in at `/*ASK*/`. It talks to Kevin's shared chat server (the friend-sites kit,
`servers/chat`), where this page is the one open site: no sign-in, a daily cap, web search, and one fenced piece of JSON it can publish
(notes, charts, saved dial settings). The page reads that JSON from the server when it opens and draws it in panel 11 and beside the dials,
as text and numbers only. `window.SquidPage` at the end of `ui.js` is everything the sidebar may use of the page: the estimate, the dials,
the data by part, and the chart drawn from a plain description. The Ask Claude button stays hidden until the server says the site is on.
What Claude is told, its tools and the rules for what may be published are in the kit: `servers/chat/src/sites/del-mar-squid.js`.

## Night pass, 29–30 November 2026

Three additions, none of which changes the model's own settings (`DEF` in `model.js`).

- **Signs so far** (`night/pace.py` → `long/night.json`, drawn by `drawSigns` in `ui.js`): the season's catch through November for every
  year since 1981 against the next calendar year, and the North Pacific pattern (PDO) in each El Niño's peak winter against the winter after.
  The button "With the signs so far" applies wipe-out 85% and warm water 30%.
- **Watch list** (un-numbered panel `#watch`, before panel 03, so the numbered panels keep their numbers): where things stand, six readings
  that would move a dial, and a tracking chart (`drawTrack`) of running totals by month for the years after the last four strong El Niños.
  `night/track.py` builds the month-by-month figures, the winter-catch counts and the price table.
- **Dock price by season** (panel 06, `drawPrice`): CDFW's season table (tons and ex-vessel value, 2000–01 to 2025–26, read from the Power BI
  table on wildlife.ca.gov/Conservation/Marine/Pelagic-Fisheries/Market-Squid-Landing) and PacFIN months before that, in 2025 dollars.

Every figure quoted in the new text is recomputed in `check_model.mjs`. The Ask Claude server's built-in description of the page
(`servers/chat/src/sites/del-mar-squid.js` in the friend-sites kit) does not yet mention the watch list or the price section.
- **The water on the grounds** (`night/coast.py`, drawn by `drawCoast`): NOAA OISST v2.1 daily sea-surface temperature from
  coastwatch.pfeg.noaa.gov ERDDAP (`ncdcOisst21Agg_LonPM180`, variable `anom`), averaged over the Channel Islands grounds
  (33.0–34.5° N, 118.0–120.5° W) and Monterey Bay (36.0–37.5° N, 121.75–123.25° W), every fifth day from September 1981 and every
  day from July 2026, re-based to each box's 1991–2020 monthly normal. To refresh, run `night/fetch_coast.sh <end date>`,
  then `night/coast.py`, then `build.py`.

## 30 November 2026, later

- **Prices are dollars a short ton** on the page (the model still holds dollars a pound; `SquidPage.set` reads a price over 10 as a ton).
  Every dial has a pencil; panel 06 takes the reader's own price by season and boat count by season, stored in the browser only
  (`localStorage`, key ending `-edits`).
- **Boats over a tonnage** (panel 06) is an estimate: a lognormal spread with log-sd 0.95, set from published shares. See `boatRow` in `ui.js`.
- **Other fisheries from 1955**: `night/other_long.py` (the CDFW long list on NOAA's ERDDAP for 1955-1980) -> `long/other_long.json`.
- **Pacific maps**: `night/sstmaps.py` (NOAA ERSSTv5 from ERDDAP) -> `sst.js`, which must sit beside `index.html`. It is loaded on demand.
- **Up the coast**: `night/areas.py` (PacFIN port groups to 2020, CDFW data explorer by port area for 2021-2025, read through a browser).
- **The moon**: `night/moon.py`; no link found, one paragraph in panel 10.
- **Ask Claude** reads the page's own `guide` part (panels and headings taken from the DOM), so new sections need no server change.

## 30 November 2026, rev 15: dock prices out, Oregon and the regions worked out

- **Dock prices are off the page.** The price dial, the dock-value line, the "Dock price by season" section and the `prices` part of the
  Ask Claude interface are gone. `night/track.py` still writes a price table into `night.json`; `build.py` no longer copies it.
- **Oregon is no longer two dials.** `model.js` has `regions(p, G)`: each kind of year takes California's tons from the dials and the
  north's share of California's catch from a guide year (`D.areas.sub`, built by `night/areas.py`). Oregon is a rule fitted to its ten
  years as a directed fishery (2016-2025): tons = 398 + 6,435 x (share of California's catch landed north of Point Conception),
  residual sd 1,088, r2 0.69; scaled by California tons / 13,457 when California lands less than that (the smallest year the rule
  was read from). Leave-one-out miss 919 tons, against 1,429 for a fixed fraction of the north's tons and 1,748 for the plain average.
  The one new dial is `nR`: if 2027 is a wipe-out, the chance that what is left is in the north (1983-84) and not nowhere (1998).
- **Ported from the first version of the page:** north and south of Point Conception by season (`drawNS`; the last two seasons are
  estimates from calendar-year port figures), the three very strong El Ninos month by month (`drawMon3`, `v1/monthly.json`), the
  north/south events table (`nsTable`), an Oregon panel (`drawOregon`, `drawOrFit`, `orHow`), the settings side by side (`sideTable`),
  and the cross-check on every winter since 1952 (`drawResp`, `v1/response.json`, `v1/regression.json`).
- `build.py` reads the three `v1/` files from `out_v1/` in the working tree; point it at `v1/` here to rebuild.
- `check_model.mjs` refits Oregon's rule, re-does the leave-one-out comparison, and checks `regions` against a Monte Carlo of its own.
- The Ask Claude server's prompt (friend-sites kit, `servers/chat/src/sites/del-mar-squid.js`) still lists the price and Oregon dials.
  The page tells it otherwise through the `guide` and `estimate` parts, and ignores those dials if set. A redeploy would tidy it.
- **Section table** (rev 16): the top bar is now `.topbar`, holding the readout strip (`.mini`) and a "Sections" button on the right.
  `secNav` in `ui.js` builds the table from the panels on the page each time it opens, so new panels appear in it without any list to keep.

## 1 December 2026, rev 17: the state's public table by port area, and landing records a year

- **By port area, 2005-2021 now come from the state's own public table** (CDFW's data explorer, "Pounds and Value of Landings of
  Commercial Fish into California by Area", read 1 December 2026; `night/state_public.py` holds it and writes
  `state_public_2005_2021.json`). It shows more than PacFIN's port groups did: San Francisco and Monterey in 2020, for one.
  A cell the state withholds stays empty; if it is the only one withheld that year it takes what the statewide total leaves
  (`D.areas.estimated`). Nothing withheld is filled in from any other source.
- Oregon's rule was refitted on those figures: a 395, b 6,416, sd 1,083, r2 0.69, floor 13,559 (2019); left-out miss 910 against
  1,369 and 1,748. At the model's settings Oregon is about 875 tons in 2027 and 1,250 in 2028.
- **Landing records a year, 2005-2021** (`D.recs`, `drawRecs`, panel 06): the count of market squid landing records behind each
  year's catch, from the state's final landing tables for those years. Tons a record ran 20 to 33 through 2015 and 10 to 19 from
  2016. The counts are not in the public explorer and stop at 2021.
- The explorer has 2005 at 64,364 tons; PacFIN, which the long record uses, has 61,442 (all the difference at Santa Barbara).
  The long record was left as it was; the page says so under Data and method.

## 1 December 2026, rev 18: Ask Claude can change more of the page

Kevin's call: the people who know the fishery will add context and data themselves, so the sidebar can now do more than pin notes. It is still open to anyone on the page, with no sign-in.

What it can publish, for every reader at once:

- Notes, charts and saved dial settings, as before, and now **tables** of data (the page charts a table and lists its numbers).
- **The model's settings**: the dial positions every reader starts from. The Readout says that they were changed, when and why, lists each dial as built and as changed, and keeps the model as built one tap away. The Model button, the marks on the dials and the Side by side table follow.
- **Three running figures** the page already shows: this season so far, landing records for years after 2021, and Oregon's landings for 2026. Each is marked as added where it shows.
- A note, chart or table can be **pinned to any section**; it sits at the end of that section under "Added through Ask Claude, not checked". Anything unpinned goes in section 11.
- Section 11 keeps a **log** of every change, newest first. The sidebar can take back the last change or put back any earlier version.

What it cannot change: the page's own text, charts, formulas and layout. Those are still built here.

How it is kept safe: the chat server checks every publish against a fixed shape (text and numbers only, within the dials' ranges, with size limits) before keeping it, and the page draws all of it with `textContent`, never as HTML. A publish has to say which version it was written from, so two people adding at once cannot drop each other's work. The rules for what belongs on a public page (nothing about one business or boat, nothing the state withholds as confidential) are in the server's instructions for the sidebar; they are instructions to a model and not a filter.

Also new: the sidebar takes a CSV or text file with the + button (read in the browser and sent as part of the message; other file types are turned away).

Reading the page's code: `renderAdded`, `applyModel`, `applyUpdates`, `tableCard`, `pinHost` in `ui.js`; `take`, `ask`, `run` in `ask.js`. The server side is not in this repository.

## 1 December 2026, rev 19: two things from Joe built in, and a name box

Joe, who has been in the squid business since the 1980s, added two notes through the sidebar. Both are now in the page itself.

**The fleet since 2010.** He said the fleet has modernized since 2010, with more effort and better fishermen as prices rose. The page had treated 2005 to 2025 as one fleet.

- The fleet line now steps at 2010 (`effort_other.py`): each side is the level four in five of its own ordinary years stayed under. 2005 to 2009 is 69,700 tons; 2010 on is 111,900. The single line was 105,700.
- The model's good year is 112,000 (was 105,000). The years this fleet fished itself keep their tons: 2024 is 57% of the new good year (was 60%), 2017 is 61% (63%), 2025 is 78% (85%).
- The wipe-out dial starts at 4% (was 3.4%). In the wipe-out seasons six to nine in ten permit boats landed squid; in this fleet's two poor seasons 85% and 93% did. 4% sits between 3.4% (the extra boats find nothing) and about 5% (they do as well as the rest). This is a judgment and the page says so.
- The model's middle went from about 4,600 to about 5,800 tons for 2027, and from about 84,600 to about 89,200 for 2028.
- What the surveys say (`night/fleet2010.py`, and the `fleet` block in `extra.json`): at the same hatchling count 2010 to 2015 landed 1.45 times what 2005 to 2009 did, with a margin of 0.7 to 3.0. It leans his way and does not settle it. The page says that too.
- Every share of a good year on the page moved with the line, so the night scripts that use it were rerun (`pace.py`, `track.py`, `coast.py`, `moon.py`, `sstmaps.py`) and the text and checks restated. Examples: this season's pace is 9.1% of a good year (was 9.6%); the link between a season's pace and the next year is +0.38 (was +0.45); the winter-temperature link is -0.60 (was -0.55).

**Fort Bragg and the weather.** About 400 tons were landed at Fort Bragg in 2026, a first; boats will work as far north as Fort Bragg and Crescent City; rough weather cost fishing time this season. The state has not published 2026 by port (its data explorer returns no 2026 data yet), so none of this is confirmed. It is in the watch list and in Up the coast, where the 2027 map rings Fort Bragg at the share of California's catch it took in 2026 by his count. The watch list also has a new reading: the north's share the year before a strong El Niño year has carried over each of four times.

**Names.** The sidebar has a name box. The name is kept in the reader's browser and sent with each request; the server puts it, and the date, on whatever that reader adds or changes, and the page shows it beside the item and in the change log. An unchanged item keeps the name it had. It is a label anyone can type, not a login, and the page says so.

Joe's two notes were added before the name box existed, so the server holds no name for them, and their stored text still carries the sidebar's framing from before the page changed. The page shows them itself (`EARLY` in `ui.js`): his name, his own words, the Fort Bragg note pinned to Up the coast, and a line saying where each was built in. That applies only while a note is still as it was stored that morning; once it is changed through the sidebar, the server's own text, name and date take over.

## 1 December 2026, rev 20: a page that folds

The detail is all still there; less of it is open when the page loads.

- **Folds** (`folds` in `ui.js`). Charts never fold: a chart, its controls and its key are always in view. What folds is the context under a chart (the points, the figures behind it, the notes on the data), behind a small handle that says how many points there are and how the first begins. A sub-section with no chart in it, a list of points or a table, folds whole under its heading. Each reading in the watch list folds, and so does each group of finer dials under the three big calls. Five text sub-sections and the first watch-list reading start open; the rest start shut. A reader's choices are kept in their browser. The section menu on the top bar has "Open every part" and "Close every part", and printing opens everything. A dial group that holds a moved dial says so on its handle.
- **Ask Claude sidebar.** On a screen wide enough for the page to sit beside it, the sidebar is open from the start, unless the reader closed it last time. On a phone it would cover the page, so there it stays a button. Its left edge drags to make it wider or narrower (the arrow keys work on it too; a double-click puts it back), and the width is kept.
- **Every year.** Five charts showed only the years around strong El Niños: the water on the grounds, the running total through the year, the season's pace, the North Pacific pattern from one winter to the next, and the past years marked on the spread of outcomes. Each has a box that adds every year behind them. The night scripts now write every year for those series (`track.py`, `coast.py`, `pace.py`).
- **Pacific maps.** They open on the two kinds of El Niño, each averaged over its events and over the whole run from June to May, and a button plays the twelve months in turn. It stops when the maps scroll out of sight.

## Rev 22 (1 Dec 2026): Point at something

- **A Point button in the Ask Claude sidebar.** The reader presses "Point at something", then clicks (or taps) what they mean on the page: a dial, a chart or map, a table or one of its rows, a watch-list reading, a single point, a sub-section or a whole section. While pointing, the page's own controls stand still, the thing under the pointer is outlined and named, and Escape or Cancel ends it. On a phone the sidebar steps aside for the tap and comes back after.
- **What Claude gets.** Each thing pointed at becomes a chip by the question box (up to three; a chip shows the thing again, × takes it off). The next message starts with a short bracketed note for each: what kind of thing it is, its name, the sub-heading and section it sits under, what it shows or reads, a dial's value, model value, range and `set_dials` key, and which part of `get_page_data` holds its numbers. The note is written by the page (`pointAt` in `ui.js`), so the server needed no change.
- Test: `t/point.py` (kept with the working copy, not in this folder).

## Rev 23 (1 Dec 2026): views, so the sidebar can build what people ask for

Kevin asked the sidebar for a month-by-month animation of Up the coast, an effort layer and a heat map of squid in the water; it answered that it could not build those. His reply: "the sidebar should be able to do this", and then "it should be able to reach the internet or draw from all data available on this site or the web, I don't care about safety, I trust anyone with the link".

- **Views.** Ask Claude can now publish blocks of its own HTML, CSS and script. The page runs each one in its own frame, in the section it belongs to (right under a chart it names, or at the section's end). A view can draw anything, reads every number the page holds through messages to the page, and can read the web (`fetch`, or a callback script for servers such as NOAA's ERDDAP that offer one). It cannot redraw the page's built-in charts, and a broken view cannot break the page: that is what the frame is for. `?views=off` on the address loads the page without running any; each view has a Hide button that is remembered on that device.
- **The kit** (`view_kit.js`, `view_kit.css`, put into the page's data by `build.py`): the page's colours and fonts, and a global `squid` with `data`, `estimate`, `dials`, `on`, `get`, `jsonp`, `csv`, `el`, `svg`, `shade`, `fmt`, `pick`, `player`, `map` (the west coast base map), `heat` (a smooth field under the land), `key` and `tip`. The instructions Claude reads are the `view_kit` part of the page's data (`VIEW_DOC` in `ui.js`), so they always match the kit.
- **Try before publishing.** A new sidebar tool, `try_view`, runs a draft in the sidebar and reports whether it started, any error with its line, its size, how many marks and controls it drew and the words it shows.
- **Data made for views.** `coast_map` (the outline and the port areas), `coast_monthly` (landings by port region and month, 1981 to 2002 so far: `night/coast_monthly.py`), `squid_in_water` (NOAA SWFSC's species distribution model for market squid, the GAM version, monthly means October 1997 to June 2024 on a 0.2-degree grid: `sdm/get.py`, `proc.py`, `pack.py` write `sdm.js`, which the page fetches the first time a view asks), `all`, and `raw` / `raw:<key>` for the sidebar to read any key the page holds.
- **Server** (Kevin's friend-sites kit, not in this repo): the squid site's check takes `views` (merged by id, at most 12, 30,000 characters of code each), signs them with the name box like everything else, and its instructions now say to build a view where they used to say to file a request note.

## Rev 24 (1 Dec 2026): three views that come with the page, and the data behind them

The three things Kevin asked the sidebar for, built in the sidebar's own format (`views/*.html`, listed in `views/index.json`; `build.py` puts them into the page). They sit under the Up the coast map. Ask Claude can read each one's code (`view:<id>`), change it and publish the changed one under the same id, or hide it.

- **Up the coast, month by month** (`coast-by-month`). Landings by port area for every month from 1981 to 2025, with Play, a year menu, the twelve months of the year as bars, and three layers: tons, each area's share of the month, and tons restated for today's fleet (the effort layer; effort is known for the whole state only, so every port is scaled alike). 1981-2002: six port regions from the CDFW landings long list by month (SWFSC ERDDAP). 2003-2025: the state's nine areas from its Marine Fisheries Data Explorer, where a cell with too few boats or buyers is withheld (a dashed ring); what the statewide month leaves after the areas shown is listed as withheld. Withheld cells hold 1.6% of the tons.
- **Where the catch was taken, year by year** (`catch-at-sea`). Tons by the 10-minute fishing block the fleet reported, 2003 to 2025, smoothed into grounds, with Play through the years, a share-of-the-year layer, the share taken north of Point Conception and the biggest blocks. The state withholds a block with too few boats or buyers in a year; the blocks shown hold 75% to 97% of each year's tons. Block centres are from CDFW's fishing block layer (ds3093).
- **Where the ocean suits market squid, month by month** (`squid-in-water`). NOAA SWFSC's species distribution model (GAM), October 1997 to June 2024: the chance a survey trawl would catch market squid. Layers: the month, the usual for that calendar month, and the month against usual. It is a map of suitable water, not of squid, and its level steps up in 2011 when the ocean model behind it changed, so "usual" is taken inside 1997-2010 or 2011-2024.
- **How the state's explorer was read.** `mfde.wildlife.ca.gov/CustomQueries` (species "Squid, market"; fields Year, Month, Port Area; then Year, Month; then Year, Block Code), read in a browser on 1 December 2026 and typed into `long/*_raw.txt` in a compact form; `night/mfde.py` checks each against sums taken in the browser before using it.
- New parts for the sidebar and for views: `coast_monthly` (now 1981-2025, with `statewide` and `withheld_tons`), `catch_by_block`. `check_model.mjs` has a block of checks for all of this.

## Rev 25 (24 Dec 2026): the hatchling survey on the southern grounds, winter by winter

Kevin passed on the yearly figures of the cooperative squid hatchling survey (the one in Van Noord and Dorval 2017, carried on to this year) and asked for them in the model. They are in section 08 as two charts and seven points, on the watch list as one new reading, and in the `surveys` data part (`hatchlings_each_winter_southern_grounds`), so Ask Claude and views can read them.

- **The data.** `long/hatchling_survey_raw.csv` is the file as received: a labelled year, hatchlings per 1,000 m³, and the sea temperature, chlorophyll and zooplankton volume of the same tows, 2011 to 2026, no gaps. `night/hatchling_survey.py` turns it into `long/hatchling_survey.json`, which `build.py` puts in the page as `D.winter`. Every figure the page quotes about the survey is made by that script or by the cell that follows it in the analysis (the lead tests, kept under `lead` in the JSON).
- **Which winter a labelled year is.** The year the winter ends: row 2019 is December 2018 to February 2019, inside the season the page calls 2018. Two checks. The survey's own public review for 2018-19 gives 3.17 per 1,000 m³ for those three months, which is the file's 2019 row. And the file's temperature column follows this page's sea temperature on the southern grounds for December to February at the turn into the labelled year (r = +0.96), not the same months a year later (+0.27).
- **What it shows.** The count follows the season it is taken in: rank link +0.82 over 16 winters, +0.63 over the 12 since 2015, and the two moved the same way in 13 of 15 year-to-year steps. It has not led the next year: against the calendar year the winter opens, 7 of 14 steps the same way, a link of -0.06 since 2015, and no gain over last year's catch alone (left-one-out miss a factor of 1.81 with or without it). The middle winter of 2011-14 counted 161 and the middle one since counts 2.7, while landings fell 2.3 times. Seven of the twelve winters since 2015 counted 3 or under, both strong El Niño winters among them, and the years that followed landed 22,500 to 87,100 tons.
- **What it changes.** No dial. The page says so, and says why: sixteen winters with one break in the middle, and a count that follows the catch. The watch list gains a reading for when this winter's tows are counted (3 or under: no change; above 10: never seen in an El Niño winter, look again at the wipe-out dial).
- **The charts** (`drawWinter` in `ui.js`). The count spans three decades, so it is points on a log axis, with the tons of the same season as bars from zero on their own axis below; then the count against the catch on two log axes, with the fitted line and the band two seasons in three fall in. Looked at in a browser at 1400 and 390 pixels wide.
- `check_model.mjs` has a "rev 25" block: the rows, the line, the links and steps worked again from the rows in the page, and the sentences the page states. The browser tests (`mk`, `ask`, `added`, `attach`, `fold`, `point`) pass at both widths; the watch list now has eight readings.

## Rev 26 (25 Dec 2026): the estimate is set by a fitted forecaster

Kevin asked for the best model the data can carry, one that calls next year better than anyone, and for it to be published. The page's settings were judgment until now. They are now the output of a forecaster that was tested on 50 past years, and section 05 is its track record.

- **The forecaster** (`night/forecaster.py`, which writes `long/forecaster.json`; `build.py` puts it in the page as `D.fore`). Next calendar year's California landings, called each December from three things: the fleet's recent level (half last year's catch, half the middle of the last five years, with collapse years left out of both); how hot the Niño 1+2 box ran in October and November; and how hot the southern grounds ran in the same months. Past a cliff in Niño 1+2 heat the next year is a wipe-out. Where the cliff sits is not known, so every position from +1.6 to +3.8 °C is fitted and weighted by how well it explains the record (Bayesian model averaging over the threshold, its sharpness and three spreads). Short of the cliff, heat on the grounds above +1.0 °C cuts the call.
- **The temperatures** are NOAA ERSST v5 box means through November 2026, from the CoastWatch ERDDAP server (`nceiErsstv5`), saved as `long/ersst_boxes.csv`; the script can fetch them again. Each month is an anomaly from the same month over the 30 years before, so nothing in a past call uses later years.
- **The test.** Each year from 1976 to 2025 was called from a fit on target years 1951 to the year before, with inputs held at the most extreme values seen by then. Typical miss (the average factor between call and catch): ×1.64. Last year's catch as the call: ×1.85. Half last year plus half the five-year average: ×1.74. Tons off a year: 17,600 against 20,500 and 20,600. In the 45 ordinary years all three tie (1.48, 1.48, 1.49). In 1983-85 and 1998-99: ×4.2 against ×13.2 and ×7.1. Since 2000: 1.53 against 1.51 and 1.50, because it gave 2016 and 2024 a real chance of collapse. Its 8-in-10 range held 37 of 50 years and its half range 25. Resampling the years, it beats the half-and-half rule 86 times in 100.
- **What was tried and dropped.** Plain regressions on last year's catch or the season to date with ONI, Niño 3.4, Niño 1+2 in July-September, the PDO and satellite temperature (×1.71 to ×1.90: no better than the naive rules). A straight hinge on Niño 1+2 above 1.5 (×1.62 to ×1.67, but it called 2016 and 2024 as collapses with no measure of doubt). Twenty-four other December signals against what the level leaves over (surveys, the hatchling count, PDO, prices, other fisheries, the season's split): over 1976-2025 only last year's anchovy landings reached p < 0.05 (rank link -0.44, 39 years), and since 1996 it was -0.29 (p 0.13). That last look was run in the analysis session and is not in a script.
- **What the record says about the cliff.** Weight 0.26 at +2.6 °C and 0.64 at +2.8. The falls of 2015 and 2023 ran +2.19 and +2.25 with no collapse after; the falls of 1982 and 1997 ran +2.86 and +4.10 with one after each. October-November 2026 ran +5.21. Past the cliff the next year lands 5.2% of the level.
- **The 2027 call.** Level 63,220 tons (the middle of 2021-25; 2026, at about 14,500 tons, is a collapse year and is left out). Middle 3,300; half of outcomes 2,000 to 5,600; 8 in 10 between 1,200 and 9,900; 90% under 10,000 tons.
- **The page's settings** (`model.js`). Wipe-out chance 70 -> 97%; wipe-out size 4 -> 3% of a good year; a new `sgC` (the wipe-out's spread) 0.75 where the fixed table has 0.45: together these reproduce the forecaster's curve to within 1.3 points of chance. Rebound 100 -> 75% of a good year and lingering warm water 40 -> 25%: what followed the 12 strong El Niño falls since 1940 (the second year ran at 1.31 times the level in the middle, about 83,000 tons now; the grounds were still hot a fall later after 2 of the 12). Headline: 2027 about 3,500 tons (1,300 to 10,000), was 5,800 (2,800 to 56,200); 2028 about 76,000 (2,900 to 112,000), was 89,200 (2,700 to 118,000).
- **The page.** Section 05 is now "Track record": the 50 calls with their ranges and what was landed (`c-fore`, log scale), the score table (`t-fore`), where the record puts the cliff (`c-cliff`), and ten points on what it does, where it wins, where it only ties and how sure the edge is. The old warm-water rule keeps its chart under its own heading. The readout carries one line on the forecaster. The button "With the signs so far" is replaced by "Before 25 Dec", which puts the old settings back; the Byrne, 1998 and 1983 buttons carry their old sizes explicitly. The dial hints, the going-north tonnages, the fleet section's passage on a wipe-out's size and the method notes were rewritten to the new settings. Ask Claude and views can read all of it as the `forecaster` part.
- `check_model.mjs` has a "rev 26" block: the scores worked again from the rows in the page, the ranges, the cliff, the 2027 call, that the page's settings reproduce the forecaster, and the sentences the page states. The browser tests pass at 1400 and 390 pixels.
- **Limits.** Two wipe-outs and one lost second year are all there is to learn from. The edge over the naive rules is five years out of fifty. Nothing after November is used; the watch list is still how the year gets corrected as it comes in.

## Rebuilding from this folder (added 1 Dec 2026, for the handoff)

This folder now holds everything the page is built from. `restore.sh` lays it out as the working tree the scripts expect (`/home/claude/work`, or `SQUID_WORK`):

```
sh .docs/del-mar-squid/restore.sh
cd /home/claude/work/squid2
python3 build.py                        # -> out/index.html, out/sst.js, out/sdm.js
node check_model.mjs out/index.html     # must end "all checks pass"
```

A build from a fresh restore is byte-for-byte the page in `del-mar-squid/index.html` (checked on 1 Dec 2026).

- `ui.js`, `ask.js`, `model.js`, `index.src.html`, `view_kit.js`, `view_kit.css`, `views/`: the page. `build.py` splices them with the data.
- `page_data.json`, `extra.json`, `state_public_2005_2021.json`, `long/`, `v1/`, `sdm/boxes.json`, `dl2/oni.txt`, `data/enso_winter.csv`: the data `build.py` reads. `long/*_raw.txt` are the tables typed from the state's data explorer.
- `scripts/`, `night/`, `sdm/*.py`: how the data files were made. Most need raw downloads that are not kept here (NOAA ERDDAP grids, PacFIN and CDFW tables); each script says where its input comes from.
- `t/`: browser tests. `t/<name>.py` writes `out/test.html` and `out/phone.html`; `t/run.sh test|phone [width]` prints the report for `mk`, `ask`, `added`, `attach`, `fold`, `point`; `t/view.py` needs real time, so run it with `python3 t/pw.py report <width>` (Playwright with the installed Chrome). `t/try.py <view file> <width> <panel>` runs one view through the page's own trial. The tests expect `/home/claude/work/squid2`.
- To publish: copy `out/index.html` (and `out/sst.js`, `out/sdm.js` if they changed) to `del-mar-squid/`, copy changed sources back here, add a section to this README, run the repo's `build.py`, commit, push, and check the live page with `check_model.mjs`.

Not here, on purpose: the state's unmasked tables and anything worked out from them, and the running notes. Kevin has those.
