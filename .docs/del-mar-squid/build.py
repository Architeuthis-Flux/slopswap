"""Put the data and the two scripts into the page:
index.src.html + model.js + ui.js + ../long/page_data.json + ../long/extra.json -> out/index.html
The 2026 line uses NOAA's own ONI values (the reconstruction's last months are provisional)."""
import json, os, csv
W = os.environ.get("SQUID_WORK", "/home/claude/work")   # the working tree; .docs/del-mar-squid/restore.sh in the slopswap repo rebuilds it
d = json.load(open(f"{W}/long/page_data.json"))
# NOAA CPC ONI, 2026: MAM .. ASO (centre months Apr .. Sep), as published in oni.ascii.txt
oni = {}
for ln in open(f"{W}/dl2/oni.txt").read().splitlines()[1:]:
    a = ln.split()
    if len(a) == 4 and a[1] == "2026":
        oni[a[0]] = float(a[3])
order = ["MAM", "AMJ", "MJJ", "JJA", "JAS", "ASO", "SON", "OND", "NDJ"]
now = [oni.get(s) for s in order] + [None] * 27
assert len(now) == 36 and now[0] is not None
d["now"] = now

# ---- the north's share of each season (CDFW season table), then two estimates from the monthly port figures
ns = [{"y": r["y"], "v": round(100 * r["n"] / (r["n"] + r["s"]))} for r in d["north_south"] if r["y"] >= 2000 and r["n"] + r["s"] > 0]
assert ns[-1]["y"] == 2023
ns += [{"y": 2024, "v": 3, "est": True}, {"y": 2025, "v": 9, "est": True}]
d["nshare"] = ns

# ---- 2026 so far. CDFW in-season count, updated 25 Nov 2026: 10,170.21 short tons since 1 April (8.62% of 118,000).
# January to March 2026 = the 2025-26 season total less April to December 2025 (CDFW monthly table, pounds; March is withheld
# there and is the published year total less the other eleven months).
SQ25 = [10942905, 1992936, None, 921124, 4261808, 7148040, 18205017, 15362345, 7378428, 29943800, 47208305, 30857213]
TOT25 = 174231738
SQ25[2] = TOT25 - sum(v for v in SQ25 if v is not None)
assert 0 <= SQ25[2] < 100000
season25 = [s for s in d["seasons"] if s["y"] == 2025][0]["t"] * 1000
janmar = season25 - sum(SQ25[3:]) / 2000
assert 3000 < janmar < 5000, janmar
# Joe, 1 Dec 2026, through Ask Claude: about 400 tons landed at Fort Bragg in 2026 (not yet in state data)
d["joe"] = {"fb_tons": 400, "said": "1 December 2026"}
d["sofar"] = {"season": 10170, "pct": 8.6, "through": "25 November 2026", "janmar": int(round(janmar, -2)),
              "year": int(round(10170 + janmar, -3)), "aprdec25": int(round(sum(SQ25[3:]) / 2000))}

# ---- the North Pacific pattern (PDO) in the peak winter, December to February, of each strong El Nino since 1957
pdo = {}
for r in csv.DictReader(open(f"{W}/long/pdo_monthly.csv")):
    pdo[(int(float(r["year"])), int(float(r["month"])))] = float(r["v"])
def djf(y):
    return round((pdo[(y - 1, 12)] + pdo[(y, 1)] + pdo[(y, 2)]) / 3, 2)
d["pdo_peak"] = [{"y": e["y1"], "v": djf(e["y1"])} for e in d["episodes"] if e["peak"] >= 1.5 and e["y1"] >= 1958]
d["pdo_peak"].append({"y": 2027, "v": d["facts"]["pdo"], "now": True})
assert [p["v"] for p in d["pdo_peak"] if p["y"] in (1998, 2024)] == [1.19, -1.52], d["pdo_peak"]

# ---- hatchling share beside the winter El Nino index, for the Koslow and Allen card
ew = {int(r["year"]): r["oni_djf"] for r in csv.DictReader(open(f"{W}/data/enso_winter.csv"))}
d["koslow"] = [{"y": c["y"], "share": c["share"], "oni": float(ew[c["y"]])} for c in d["calcofi"] if ew.get(c["y"]) not in (None, "")]

# ---- night pass 1: season-to-date pace by year, and the North Pacific pattern at each El Nino's peak and the winter after (night/pace.py)
nt = json.load(open(f"{W}/long/night.json"))
d["night"] = {"pace": [{k: r[k] for k in ("y", "todate", "pace", "octnov", "next_share", "build")} for r in nt["pace"]], "now": nt["now"],
              "pdo": [{k: r[k] for k in ("y", "peak", "after", "strong")} for r in nt["pdo_persist"]], "pdo_now": d["facts"]["pdo"], "pdo_all": nt["pdo_all"], "pdo_all_link": nt["pdo_all_link"],
              # night pass 2 (night/track.py): running totals by month, winter catch against what followed, Nino 1+2 in July-September
              "cum": nt["cum"], "cum_ord": nt["cum_ord"], "mont": nt["mont"], "rest": nt["rest"], "n12_jas": nt["n12_jas"],
              # night/coast.py: sea-surface temperature on the grounds (NOAA OISST v2.1), departures from the 1991-2020 normal
              "coast": nt["coast"], "coast_paths": nt["coast_paths"], "coast_mon": nt["coast_mon"], "coast_link": nt["coast_link"], "coast_through": nt["coast_through"]}
d["moon"] = nt["moon"]       # night/moon.py: the catch against the lunar calendar
# Up the coast (night/areas.py): landings by port area, and the coastline for the map
d["areas"] = nt["areas"]; d["wcland"] = nt["westcoast_land"]
# landing records a year, 2005-2021, with the state's total for the year (the page's own where the state withholds the by-area total)
sp = json.load(open(f"{W}/long/state_public_2005_2021.json"))["years"]; ann = {r["y"]: r["t"] for r in d["annual"]}
d["recs"] = [{"y": int(y), "n": v["records"], "t": round(v["total_lb"] / 2000) if v["total_lb"] else ann[int(y)]} for y, v in sorted(sp.items())]
# the three very strong El Ninos month by month (the first version's file: PacFIN months, split north and south where the file splits them)
m3 = json.load(open(f"{W}/out_v1/monthly.json"))["rows"]
d["mon3"] = []
for ev, y1 in (("1982–83", 1983), ("1997–98", 1998), ("2015–16", 2016)):
    rr = sorted([r for r in m3 if r["event"] == ev], key=lambda r: r["k"]); assert len(rr) == 36 and rr[0]["year"] == y1 - 1
    d["mon3"].append({"ev": ev, "y1": y1, "split": rr[0]["north"] is not None, "m": [[r["north"], r["south"]] if r["north"] is not None else [r["tons"]] for r in rr]})
# every year since 1952: winter warmth off Peru against that year's catch, the first version's cross-check
rs = json.load(open(f"{W}/out_v1/response.json")); fit = json.loads([m for m in rs["meta"] if m["label"] == "Fit"][0]["value"])
d["resp"] = {"rows": [{"y": r["year"], "x": r["n12_djf"], "p": r["pct"]} for r in rs["rows"]], "fit": fit,
             "at": [{"x": r["n12"], "p10": r["p10"], "p50": r["p50"], "p90": r["p90"]} for r in json.load(open(f"{W}/out_v1/regression.json"))["rows"]]}
# Pacific maps (night/sstmaps.py): box readings by month for each strong El Nino; the maps themselves are in sst.js, copied beside the page
d["sst"] = {"months": nt["sst"]["months"], "through": nt["sst"]["through"], "events": [{k: e[k] for k in ("y1", "label", "east", "share", "months", "base", "box")} for e in nt["sst"]["events"]]}
import shutil; shutil.copy(f"{W}/squid2/sst.js", f"{W}/squid2/out/sst.js")
# NOAA Climate Prediction Center, official ENSO probabilities issued November 2026: percent La Nina, neutral, El Nino
d["cpc"] = {"issued": "November 2026", "mjj": [13, 75, 12], "jja": [33, 61, 6]}
# drop what the page does not draw
for k in ("north_idx", "north_south", "seasons"):
    d.pop(k, None)
d["annual"] = [a for a in d["annual"] if a["y"] >= 1981]
d["rates"] = [r for r in d["rates"] if r["group"].startswith(("Strong", "Very strong"))]
x = json.load(open(f"{W}/long/extra.json"))
for f in x["fits"]:
    if not f["name"].startswith(("California year vs hatchling", "north season vs young-squid")): f.pop("pts", None)
ev2 = {int(k): v for k, v in x.pop("ev2").items()}
for e in d["events"]:
    if e["y1"] in ev2: e["s1"], e["s2"] = ev2[e["y1"]]["s1"], ev2[e["y1"]]["s2"]

# ---- 2025 for the other fisheries: CDFW Marine Fisheries Data Explorer, "Monthly Landings in Pounds into California During 2025"
LB25 = {"sardine": 2322683, "anchovy": 3383125, "mackerel": 3267785 + 240862 + 120, "lobster": 1088205,
        "rock crab": 22781 + 335582 + 2135 + 955655, "urchin": 2604620, "sea cucumber": 48188 + 346 + 38191}
assert x["other"][-1]["y"] == 2024 and set(LB25) == set(x["other"][-1]) - {"y"}
x["other"].append({"y": 2025, **{k: int(round(v / 2000)) for k, v in LB25.items()}})
# the same fisheries taken back to 1955 (night/other_long.py): 1955-1980 from the CDFW landings long list, 1981 on as above; links recomputed on the whole run
ol = json.load(open(f"{W}/long/other_long.json"))
assert [r for r in ol["rows"] if r["y"] >= 1981] == x["other"], "the long record must end in the rows already here"
x["other"] = ol["rows"]; x["corr"] = ol["corr"]; x["other_start"] = ol["start"]; x["corr_era"] = ol["era"]

# ---- law and limit changes since 1981, by fishery. y2 closes a span; bind marks years when the rule, not the fish, set the catch.
x["regs"] = [
    {"k": "squid", "y": 1998, "t": "A squid vessel permit is required for the first time, and new permits are frozen."},
    {"k": "squid", "y": 2005, "t": "State management plan: a 118,000-ton season limit, a capped number of permits, weekend closures and light rules."},
    {"k": "squid", "y": 2010, "y2": 2013, "bind": True, "t": "The season limit was reached and the fishery closed early four seasons running (17 Dec 2010, 18 Nov 2011, 21 Nov 2012, and again in fall 2013)."},
    {"k": "squid", "y": 2026, "t": "From January 2026 the weekend closure starts at 7 a.m. on Friday, not noon, and in Monterey Bay (Point Lobos to Pigeon Point) runs to midnight on Sunday, not noon. A rib line on purse seines is required from 2031."},
    {"k": "sardine", "y": 1974, "y2": 1985, "bind": True, "t": "Closed. A state moratorium on sardine fishing ran from 1974 to 1985."},
    {"k": "sardine", "y": 1986, "y2": 1999, "bind": True, "t": "Reopened under small state quotas: 1,000 tons a year from 1986 to 1990, raised from 1991 (20,500 tons in 1992)."},
    {"k": "sardine", "y": 2000, "t": "Federal coastal pelagic plan: a yearly harvest guideline from the stock estimate. It was often reached."},
    {"k": "sardine", "y": 2015, "y2": 2025, "bind": True, "t": "Directed fishery closed on 28 April 2015 and has stayed closed: the stock is under the 150,000-ton cutoff. Bait and incidental catch only."},
    {"k": "mackerel", "y": 1970, "y2": 1977, "bind": True, "t": "Pacific mackerel was closed from 1970 until a quota reopened it in 1977. Jack mackerel, counted in the same line here, stayed open."},
    {"k": "mackerel", "y": 2000, "t": "Federal harvest guideline replaces the state quota (the fishery had been closed 1970 to 1977). The 2026–27 catch is 11% of its target."},
    {"k": "anchovy", "y": 2000, "t": "Comes under the federal coastal pelagic plan. The limit is 25,000 metric tons a year; the 2026 catch is 4% of it."},
    {"k": "lobster", "y": 1997, "t": "Restricted access: the number of lobster permits is capped."},
    {"k": "lobster", "y": 2017, "t": "Trap limit of 300 per permit from the 2017–18 season, under the 2016 management plan."},
    {"k": "rock crab", "y": 1987, "t": "Minimum size of 4.25 inches and trap rules."},
    {"k": "rock crab", "y": 2005, "t": "Southern permits become limited entry (144 issued, 117 by 2018). There is no catch limit, season or trap limit."},
    {"k": "sea cucumber", "y": 1997, "t": "Permits capped at the 1997 number; separate dive and trawl permits."},
    {"k": "sea cucumber", "y": 2018, "t": "Warty sea cucumber closed from 1 March to 14 June each year."},
    {"k": "urchin", "y": 2025, "t": "More fishing days in the north from July 2025. Permits were limited and days cut after the 1988 peak; those years were not checked here."},
]
# ---- the fitted forecaster: every year 1976-2025 called the December before, its scores, the cliff and the 2027 call (night/forecaster.py)
d["fore"] = json.load(open(f"{W}/long/forecaster.json"))
assert len(d["fore"]["rows"]) == 50 and d["fore"]["dials"]["pC"] == 97 and d["fore"]["y2027"]["q"]["p50"] == 3300
# ---- the cooperative hatchling survey on the southern grounds, each winter from 2010-11 (night/hatchling_survey.py)
d["winter"] = json.load(open(f"{W}/long/hatchling_survey.json"))
assert len(d["winter"]["rows"]) == 16 and d["winter"]["rows"][-1]["y"] == 2026 and d["winter"]["rows"][-1]["t"] == 84500
d["x"] = x
# ---- views (rev 23): the kit every view's frame gets, the views that come with the page, and the data made for views
d["viewkit"] = {"js": open(f"{W}/squid2/view_kit.js").read(), "css": open(f"{W}/squid2/view_kit.css").read()}
d["coast_monthly"] = json.load(open(f"{W}/long/coast_monthly.json"))
d["sdm_boxes"] = json.load(open(f"{W}/sdm/boxes.json"))
d["blocks"] = json.load(open(f"{W}/long/blocks.json"))
# the views that come with the page: views/<id>.html, listed with their titles in views/index.json
VB = json.load(open(f"{W}/squid2/views/index.json")) if os.path.exists(f"{W}/squid2/views/index.json") else []
for v in VB:
    v["code"] = open(f"{W}/squid2/views/{v['id']}.html").read().strip(); assert len(v["code"]) <= 30000, (v["id"], len(v["code"]))
d["views_built"] = VB
shutil.copy(f"{W}/squid2/sdm.js", f"{W}/squid2/out/sdm.js")
js = json.dumps(d, separators=(",", ":"), ensure_ascii=False).replace("</", "<\\/")
src = open(f"{W}/squid2/index.src.html").read()
for tag, body in (("/*MODEL*/", open(f"{W}/squid2/model.js").read().strip()), ("/*UI*/", open(f"{W}/squid2/ui.js").read().strip()), ("/*ASK*/", open(f"{W}/squid2/ask.js").read().strip()), ("/*DATA*/", js)):
    assert src.count(tag) == 1 and "</script" not in body, tag
    src = src.replace(tag, body)
os.makedirs(f"{W}/squid2/out", exist_ok=True)
open(f"{W}/squid2/out/index.html", "w").write(src)
print("out/index.html", len(src.encode()) // 1000, "kB; 2026 ONI:", [v for v in now if v is not None], "| so far", d["sofar"], "| 2025 other", x["other"][-1])
