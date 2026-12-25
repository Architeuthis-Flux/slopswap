"""The cooperative squid hatchling survey off southern California, winter by winter (2011 on), against the catch.

Input: long/hatchling_survey_raw.csv, the survey's yearly summary as received in December 2026:
  fishingyear, paralarvaldensity (hatchlings per 1,000 m3 of water filtered), seasurfacetemp (C), chlorophylla,
  zooplanktondisplacementvolume. Methods: Van Noord and Dorval 2017 (Marine Ecology, doi 10.1111/maec.12433).
What a labelled year covers was checked two ways. The survey's public review for 2018-19 gives 3.17 per 1,000 m3 for
December 2018 to February 2019, which is this file's 2019 row. And the file's own temperature column follows this
page's sea temperature record on the southern grounds for December of the year before to February of the labelled year
(r = +0.96), and not the same months a year later (+0.27). So a row is the winter at the END of the season that began
the April before: row 2019 belongs to the season the page calls 2018 (April 2018 to March 2019).

Writes long/hatchling_survey.json for build.py. Every figure the page quotes about this survey is made here."""
import json, os
import numpy as np, pandas as pd
from scipy import stats
W = os.environ.get("SQUID_WORK", "/home/claude/work")
pl = pd.read_csv(f"{W}/long/hatchling_survey_raw.csv"); pl.columns = ["fy", "dens", "sst", "chl", "zoo"]
P = json.load(open(f"{W}/long/page_data.json")); N = json.load(open(f"{W}/long/night.json"))
seas = {r["y"]: r["t"] * 1000 for r in P["seasons"]}; ann = {r["y"]: r["t"] for r in P["annual"]}; cp = N["coast_paths"]

# the page's monthly sea temperature anomaly on the southern grounds (paths run July y to December y+1)
ser = {}
for y in sorted(cp, key=int):
    for i, v in enumerate(cp[y]["south"]):
        if v is not None: ser.setdefault((int(y) + (6 + i) // 12, (6 + i) % 12 + 1), v)
def win(Y, start, L=3):
    """mean anomaly over L months starting `start` months after January of the year before the label"""
    v = [ser[(Y - 1 + k // 12, k % 12 + 1)] for k in range(start, start + L) if (Y - 1 + k // 12, k % 12 + 1) in ser]
    return np.mean(v) if len(v) == L else np.nan
def rT(start):
    x = np.array([win(int(Y), start) for Y in pl.fy]); ok = ~np.isnan(x)
    return float(stats.pearsonr(pl.sst[ok], x[ok])[0]), int(ok.sum())
label = {"dec_feb_at_the_turn": round(rT(11)[0], 2), "same_months_a_year_later": round(rT(23)[0], 2), "n": rT(11)[1]}

pl["season"] = pl.fy - 1
pl["same"] = [seas.get(int(s)) for s in pl.season]; pl["nxt"] = [seas.get(int(s) + 1) for s in pl.season]; pl["cal"] = [ann.get(int(y)) for y in pl.fy]
late, early = pl.fy >= 2015, pl.fy <= 2014
def link(y, mask=None):
    d = pd.DataFrame({"x": pl.dens, "y": y});  d = (d[mask] if mask is not None else d).dropna()
    rs, ps = stats.spearmanr(d.x, d.y); rp, pp = stats.pearsonr(np.log10(d.x), np.log10(d.y))
    return {"rank": round(float(rs), 2), "p": round(float(ps), 3), "loglog_r": round(float(rp), 2), "n": int(len(d))}
links = {"same_season": link(pl.same), "same_season_2015_on": link(pl.same, late), "next_season": link(pl.nxt), "next_season_2015_on": link(pl.nxt, late),
         "calendar_year_it_opens": link(pl.cal), "calendar_year_it_opens_2015_on": link(pl.cal, late)}
d = pl.dropna(subset=["same"]); X = np.log10(d.dens.values); Y = np.log10(d.same.values)
b, a, r, p, se = stats.linregress(X, Y); sd = float((Y - (a + b * X)).std(ddof=2))
loo = []
for i in range(len(d)):
    m = np.ones(len(d), bool); m[i] = False; bb, aa = stats.linregress(X[m], Y[m])[:2]; loo.append(Y[i] - (aa + bb * X[i]))
fit = {"a": round(float(a), 4), "b": round(float(b), 4), "r2": round(float(r * r), 2), "scatter_factor": round(10 ** sd, 2), "left_one_out_factor": round(float(10 ** np.std(loo, ddof=1)), 2),
       "tenfold_fall_leaves_percent": int(round(100 * 10 ** (-b))), "n": int(len(d)), "form": "log10(tons landed that season) = a + b x log10(hatchlings per 1,000 m3)"}
line = lambda v: 10 ** (a + b * np.log10(v))
rows = []
for r_ in pl.itertuples():
    rows.append({"y": int(r_.fy), "season": int(r_.season), "winter": f"{int(r_.fy) - 1}–{str(int(r_.fy))[2:]}", "d": round(float(r_.dens), 2), "sst": round(float(r_.sst), 1),
                 "chl": round(float(r_.chl), 1), "zoo": round(float(r_.zoo), 1), "t": None if pd.isna(r_.same) else int(r_.same), "nxt": None if pd.isna(r_.nxt) else int(r_.nxt),
                 "line": int(round(line(r_.dens), -2)), "over_line": None if pd.isna(r_.same) else round(float(r_.same / line(r_.dens)), 2)})
era = {"median_2011_14": round(float(pl.dens[early].median()), 0), "median_2015_on": round(float(pl.dens[late].median()), 1),
       "times_lower": int(round(pl.dens[early].median() / pl.dens[late].median())), "lowest_2011_14": round(float(pl.dens[early].min()), 0), "highest_2015_on": round(float(pl.dens[late].max()), 1),
       "landed_mean_2011_14": int(round(pl.same[early].mean(), -2)), "landed_mean_2015_on": int(round(pl.same[late].mean(), -2)), "landed_times_lower": round(float(pl.same[early].mean() / pl.same[late].mean()), 1),
       "zoo_2011_14": int(round(pl.zoo[early].mean())), "zoo_2015_19": int(round(pl.zoo[(pl.fy >= 2015) & (pl.fy <= 2019)].mean())), "zoo_2020_on": int(round(pl.zoo[pl.fy >= 2020].mean()))}
out = {"units": "hatchlings per 1,000 cubic metres of water filtered, mean of the December to February tows off southern California", "rows": rows, "fit": fit, "links": links, "era": era, "label_check": label,
       "note": "y is the survey's own label, the year the winter ends; season is the April the fishing season began, as the rest of the page names seasons. t is tons landed in that same season, nxt in the season after, line what the fitted line gives for that count, over_line landed divided by line.",
       "source": "The cooperative squid hatchling survey run from fishing boats with NOAA's laboratory since 2011: Van Noord and Dorval 2017, and the survey's yearly reviews; yearly summary received December 2026."}
json.dump(out, open(f"{W}/long/hatchling_survey.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("label check:", label); print("fit:", fit); print("links:", json.dumps(links)); print("era:", era)
print("last three rows:", json.dumps(rows[-3:], ensure_ascii=False))
