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
