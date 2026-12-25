"""The fitted forecaster: next calendar year's California market squid landings, called each December (25 Dec 2026).

What it is. Next year's catch = the fleet's recent level x what the ocean says, with an honest range.
  level     half last year's catch, half the middle of the last five years; a collapse year (under 20% of its level) is left out
            of both, because a collapse says nothing about what the fleet lands when the squid are there.
  cliff     eastern equatorial Pacific heat (Nino 1+2 box, October-November anomaly). Past some threshold the next year is a
            wipe-out. Where the threshold sits is not known, so every position from 1.6 to 3.8 is fitted and weighted by how
            well it explains the record (Bayesian model averaging over the threshold, its sharpness and the spreads).
  hot grounds  sea temperature on the southern grounds, October-November, over +1.0 C: a smaller cut, not added past the cliff.
  spread    separate for ordinary years, hot-grounds years and years past the cliff.
Temperatures are NOAA ERSST v5 box means, as anomalies from the same calendar month over the 30 years before (no hindsight).

How it was tested. Every year 1976-2025 was called using only earlier years (fitted on target years 1951 to the year
before), with the inputs held at the most extreme values seen up to then. Scored against two naive rules: last year's catch,
and half last year plus half the five-year average.

Inputs: long/page_data.json (annual landings), long/mfde_monthly.json (2025 months, for January-March 2026),
long/ersst_boxes.csv (monthly box means; fetch_ersst() below remakes it). Writes long/forecaster.json for build.py."""
import json, os, sys
import numpy as np, pandas as pd
from scipy.stats import norm, spearmanr
W = os.environ.get("SQUID_WORK", "/home/claude/work")
BOX = {"socal": (32, 34, 238, 242), "cencal": (36, 38, 236, 238), "n12": (-10, 0, 270, 280), "n34": (-4, 4, 190, 240)}
def fetch_ersst(outdir):
    """monthly ERSST v5 for the four boxes from NOAA CoastWatch ERDDAP, then area-weighted box means -> long/ersst_boxes.csv"""
    import urllib.request
    cols = {}
    for k, (la0, la1, lo0, lo1) in BOX.items():
        u = f"https://coastwatch.pfeg.noaa.gov/erddap/griddap/nceiErsstv5.csv?sst[(1920-01-15):1:(last)][(0.0)][({la0}):1:({la1})][({lo0}):1:({lo1})]"
        p = f"{outdir}/ersst_{k}.csv"
        if not os.path.exists(p): open(p, "wb").write(urllib.request.urlopen(u, timeout=300).read())
        d = pd.read_csv(p, skiprows=[1]); d["time"] = pd.to_datetime(d["time"]); d = d.dropna(subset=["sst"]); w = np.cos(np.deg2rad(d.latitude))
        s = (d.sst * w).groupby(d.time).sum() / w.groupby(d.time).sum(); cols[k] = s
    b = pd.DataFrame(cols); b.insert(0, "month", b.index.month); b.insert(0, "year", b.index.year); b.round(4).to_csv(f"{W}/long/ersst_boxes.csv", index=False)
if not os.path.exists(f"{W}/long/ersst_boxes.csv"): fetch_ersst(f"{W}/.cache_dl")

P = json.load(open(f"{W}/long/page_data.json")); MF = json.load(open(f"{W}/long/mfde_monthly.json"))
ann = {a["y"]: a["t"] for a in P["annual"]}
# 2026 so far: January-March is what was left of the 2025-26 season (84,500 short tons) after April-December 2025; April to 25 November is the
# state's figure on the page (10,170). December is given 3% of the year, about what it has been in a collapsing fall.
m25 = MF["statewide"]["2025"]; JM26 = 84500 - sum(v for v in m25[3:] if v is not None); SN26 = 10170; L2026 = (JM26 + SN26) / 0.97
val = lambda y: (L2026 if y == 2026 else ann.get(y))
B = pd.read_csv(f"{W}/long/ersst_boxes.csv"); SER = {k: {(int(r.year), int(r.month)): getattr(r, k) for r in B.itertuples()} for k in BOX}
LASTM = (int(B.year.iloc[-1]), int(B.month.iloc[-1]))
def anom(k, y, m, base=30):
    v = SER[k].get((y, m)); prev = [SER[k].get((yy, m)) for yy in range(y - base, y)]; prev = [p for p in prev if p is not None and not np.isnan(p)]
    return np.nan if v is None or len(prev) < 20 else v - float(np.mean(prev))
def seas(k, y, months=(10, 11)):
    v = [anom(k, y, m) for m in months]; return float(np.mean(v)) if not any(np.isnan(v)) else np.nan

# ---- the level, and which years were collapses
def make_level(thr=0.2, k=5):
    lev, coll = {}, {}
    for Y in range(1933, 2029):
        nonc = [val(j) for j in range(1928, Y) if val(j) is not None and not coll.get(j, False)][-k:]
        if len(nonc) < 3: continue
        M = float(np.median(nonc)); last = val(Y - 1); Pv = last if (last is not None and not coll.get(Y - 1, False)) else M
        lev[Y] = 0.5 * Pv + 0.5 * M
        if val(Y) is not None: coll[Y] = val(Y) < thr * lev[Y]
    return lev, coll
LEV, COLL = make_level()
YRS = list(range(1934, 2028))
F = pd.DataFrame(index=YRS)
F["L"] = [ann.get(Y, np.nan) for Y in YRS]; F["lev"] = [LEV.get(Y, np.nan) for Y in YRS]; F["prev"] = [val(Y - 1) for Y in YRS]
F["m5"] = [float(np.mean([val(j) for j in range(Y - 5, Y)])) for Y in YRS]; F["blend"] = (F.prev + F.m5) / 2
F["nE"] = [seas("n12", Y - 1) for Y in YRS]; F["sS"] = [seas("socal", Y - 1) for Y in YRS]; F["e34"] = [seas("n34", Y - 1) for Y in YRS]
F["hS"] = (F.sS - 1.0).clip(lower=0); F["y"] = np.log(F.L / F.lev)

# ---- the forecaster
TH = np.round(np.arange(1.6, 3.81, 0.2), 2); WD = (0.1, 0.25); KH = (0.0, 1.0, 2.5); KC = (0.0, 0.5, 1.0); OFF = 1.5; PRIOR = 0.4 / 3.0 ** 2
def fit(tr):
    out = []; y = tr.y.values; n = len(y); nE = tr.nE.values; hS = tr.hS.values
    for th in TH:
        for w in WD:
            S = np.where(nE > OFF, 1 / (1 + np.exp(-(nE - th) / w)), 0.0); hs = hS * (1 - S); Xd = np.column_stack([np.ones(n), hs, S])
            for kh in KH:
                for kc in KC:
                    srel = np.where(S >= 0.5, 1 + kc, np.where(hs > 0, 1 + kh, 1.0)); Wt = 1 / srel ** 2; A = Xd * Wt[:, None]
                    pen = np.diag([0.0, PRIOR, PRIOR]); XtWX = Xd.T @ A + pen; b = np.linalg.solve(XtWX, A.T @ y); r = y - Xd @ b
                    s2 = float((Wt * r * r).sum() / max(n - 3, 5)); ll = -0.5 * n * np.log(s2) - np.log(srel).sum() - 0.5 * (Wt * r * r).sum() / s2
                    out.append(dict(th=float(th), w=w, kh=kh, kc=kc, b=b, s2=s2, ll=ll, V=np.linalg.inv(XtWX)))
    L = np.array([f["ll"] for f in out]); wt = np.exp(L - L.max()); wt /= wt.sum()
    for f, v in zip(out, wt): f["wt"] = float(v)
    return out
def predict(fits, nE, hS):
    """the forecast for log(catch / level) as a mixture of bell curves: weights, middles, spreads"""
    Wm, M, S_ = [], [], []
    for f in fits:
        if f["wt"] < 1e-7: continue
        S = 1 / (1 + np.exp(-(nE - f["th"]) / f["w"])) if nE > OFF else 0.0; hs = hS * (1 - S); x = np.r_[1, hs, S]
        srel = (1 + f["kc"]) if S >= 0.5 else ((1 + f["kh"]) if hs > 0 else 1.0)
        Wm.append(f["wt"]); M.append(float(x @ f["b"])); S_.append(float(np.sqrt(f["s2"] * srel ** 2 + f["s2"] * float(x @ f["V"] @ x))))
    Wm = np.array(Wm); return Wm / Wm.sum(), np.array(M), np.array(S_)
def mq(Wm, M, S, q):
    lo, hi = M.min() - 8 * S.max(), M.max() + 8 * S.max()
    for _ in range(60):
        mid = (lo + hi) / 2
        if (Wm * norm.cdf((mid - M) / S)).sum() < q: lo = mid
        else: hi = mid
    return (lo + hi) / 2
def crps(Wm, M, S, y, n=4001):
    g = np.linspace(min(M.min() - 6 * S.max(), y - 1), max(M.max() + 6 * S.max(), y + 1), n); Fg = (Wm[:, None] * norm.cdf((g[None, :] - M[:, None]) / S[:, None])).sum(0)
    return float(np.trapezoid((Fg - (g >= y)) ** 2, g))
QS = (0.1, 0.25, 0.5, 0.75, 0.9)
START, T0, T1 = 1951, 1976, 2025
rec = []
for Y in range(T0, T1 + 1):
    tr = F.loc[START:Y - 1].dropna(subset=["hS", "nE", "y"]); fits = fit(tr); Wm, M, S = predict(fits, min(F.nE[Y], tr.nE.max()), min(F.hS[Y], tr.hS.max()))
    q = [mq(Wm, M, S, p) for p in QS]; yv = F.y[Y]; lev = F.lev[Y]
    rec.append(dict(y=Y, lev=lev, p10=np.exp(q[0]) * lev, p25=np.exp(q[1]) * lev, call=np.exp(q[2]) * lev, p75=np.exp(q[3]) * lev, p90=np.exp(q[4]) * lev, actual=F.L[Y], crps=crps(Wm, M, S, yv),
                    pcol=float((Wm * norm.cdf((np.log(0.2) - M) / S)).sum()), cliff=float(sum(f["wt"] * f["th"] for f in fits)), nE=F.nE[Y], sS=F.sS[Y], last=F.prev[Y], half=F.blend[Y]))
R = pd.DataFrame(rec).set_index("y")
EXT = [1983, 1984, 1985, 1998, 1999]            # the two wipe-outs, the lost second year, and the two rebounds
def score(pred, years=None, drop=None, only=None):
    p = pred.loc[T0:T1]
    if years: p = p.loc[years[0]:years[1]]
    if drop: p = p.drop([y for y in drop if y in p.index])
    if only: p = p.reindex(only)
    a = F.L.reindex(p.index); e = np.log(p / a)
    return dict(n=int(len(e)), factor=round(float(np.exp(e.abs().mean())), 2), middle_factor=round(float(np.exp(e.abs().median())), 2), within_double=int((e.abs() < np.log(2)).sum()),
                tons=int(round((p - a).abs().mean(), -2)), rmse=int(round(np.sqrt(((p - a) ** 2).mean()), -2)))
def naive_crps(col):
    out = []
    for Y in range(T0, T1 + 1):
        past = np.log(F[col].loc[START:Y - 1] / F.L.loc[START:Y - 1]).dropna(); out.append(crps(np.array([1.0]), np.array([np.log(F[col][Y])]), np.array([past.std()]), np.log(F.L[Y])))
    return pd.Series(out, index=range(T0, T1 + 1))
PRED = {"model": R.call, "last": F.prev, "half": F.blend, "level": F.lev}
SC = {k: {"all": score(v), "ordinary": score(v, drop=EXT), "extreme": score(v, only=EXT), "to_1999": score(v, years=(1976, 1999)), "since_2000": score(v, years=(2000, 2025))} for k, v in PRED.items()}
CR = {"model": R.crps, "last": naive_crps("prev"), "half": naive_crps("blend")}
for k in CR: SC[k]["all"]["crps"] = round(float(CR[k].mean()), 3); SC[k]["since_2000"]["crps"] = round(float(CR[k].loc[2000:].mean()), 3)
in80 = int(((R.actual >= R.p10) & (R.actual <= R.p90)).sum()); in50 = int(((R.actual >= R.p25) & (R.actual <= R.p75)).sum())
# is the margin over the half-and-half rule more than luck? resample the 50 years
rng = np.random.default_rng(7); em = np.log(R.call / R.actual).abs().values; eh = np.log(F.blend.loc[T0:T1] / F.L.loc[T0:T1]).abs().values; el = np.log(F.prev.loc[T0:T1] / F.L.loc[T0:T1]).abs().values
idx = rng.integers(0, len(em), (20000, len(em))); dh = (eh[idx] - em[idx]).mean(1); dl = (el[idx] - em[idx]).mean(1)
BOOT = {"half": {"better_in": round(float((dh > 0).mean()), 2), "ratio_5_95": [round(float(np.exp(np.percentile(dh, 5))), 2), round(float(np.exp(np.percentile(dh, 95))), 2)]},
        "last": {"better_in": round(float((dl > 0).mean()), 2), "ratio_5_95": [round(float(np.exp(np.percentile(dl, 5))), 2), round(float(np.exp(np.percentile(dl, 95))), 2)]},
        "years_model_closer_than_half": int((em < eh).sum()), "years_model_closer_than_last": int((em < el).sum())}

# ---- fitted on everything, and the 2027 call
tr = F.loc[START:2025].dropna(subset=["hS", "nE", "y"]); FIT = fit(tr); wt = np.array([f["wt"] for f in FIT]); b = np.array([f["b"] for f in FIT])
cliffw = pd.Series(wt).groupby(np.array([f["th"] for f in FIT])).sum(); cum = cliffw.cumsum()
PAR = {"level_multiplier": round(float(np.exp((wt * b[:, 0]).sum())), 2), "hot_grounds_per_degree": round(float(np.exp((wt * b[:, 1]).sum())), 2), "past_cliff": round(float(np.exp((wt * b[:, 2]).sum())), 3),
       "ordinary_spread": round(float(np.sqrt(sum(f["wt"] * f["s2"] for f in FIT))), 2), "hot_grounds_spread_x": round(1 + float(sum(f["wt"] * f["kh"] for f in FIT)), 1), "past_cliff_spread_x": round(1 + float(sum(f["wt"] * f["kc"] for f in FIT)), 1),
       "cliff_weights": {str(k): round(float(v), 3) for k, v in cliffw.items() if v >= 0.005}, "cliff_middle": float(cum.index[(cum >= 0.5).argmax()]), "cliff_low": float(cum.index[(cum >= 0.1).argmax()]), "cliff_high": float(cum.index[(cum >= 0.9).argmax()]),
       "n_years": int(len(tr)), "fitted_on": [START, 2025]}
r27 = F.loc[2027]; nmax, hmax = float(tr.nE.max()), float(tr.hS.max()); Wm, M, S = predict(FIT, min(r27.nE, nmax), min(r27.hS, hmax)); lev27 = float(r27.lev)
Q27 = {f"p{int(p * 100)}": int(round(float(np.exp(mq(Wm, M, S, p)) * lev27), -2)) for p in (0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95)}
cdf27 = lambda x: float((Wm * norm.cdf((np.log(x / lev27) - M) / S)).sum())
F27 = {"level": int(round(lev27)), "nE": round(float(r27.nE), 2), "nE_record": round(nmax, 2), "nE_record_year": int(tr.nE.idxmax() - 1), "sS": round(float(r27.sS), 2), "sS_record": round(hmax + 1.0, 2), "sS_record_year": int(tr.hS.idxmax() - 1),
       "e34": round(float(r27.e34), 2), "q": Q27, "under_10000": round(cdf27(10000), 2), "under_20pct_of_level": round(cdf27(0.2 * lev27), 2), "over_20000": round(1 - cdf27(20000), 3),
       "spread": round(float(np.sqrt((Wm * (S ** 2 + M ** 2)).sum() - (Wm * M).sum() ** 2)), 2), "last_year_2026": int(round(L2026, -2)), "jan_mar_2026": int(round(JM26, -2)), "apr_nov_2026": SN26,
       "collapse_shares": {str(y): round(ann[y] / LEV[y], 3) for y in (1983, 1984, 1998)}, "through": f"{LASTM[0]}-{LASTM[1]:02d}"}
# the page's dials that give the same curve: a wipe-out share, its middle and its spread, with the page's own sizes for the years that are not wipe-outs
GOOD = 112000
def mixcdf(x, pc, medc, sc, m=0.17): return pc * norm.cdf(np.log(x / medc) / sc) + (1 - pc) * ((1 - m) * norm.cdf(np.log(x / (0.40 * GOOD)) / 0.35) + m * norm.cdf(np.log(x / (0.57 * GOOD)) / 0.25))
grid = np.exp(np.linspace(np.log(300), np.log(60000), 240)); target = np.array([cdf27(x) for x in grid]); best = None
for pc in np.arange(0.80, 0.991, 0.01):
    for medc in np.arange(2400, 4801, 100):
        for sc_ in np.arange(0.45, 1.01, 0.05):
            err = float(np.abs(mixcdf(grid, pc, medc, sc_) - target).max())
            if best is None or err < best[0]: best = (err, round(float(pc), 2), int(medc), round(float(sc_), 2))
DIALS = {"pC": int(round(best[1] * 100)), "collapse_middle": best[2], "szC": round(100 * best[2] / GOOD, 1), "collapse_spread": best[3], "largest_gap_in_chance": round(best[0], 3)}

# ---- one fall on: what followed each strong El Nino fall (for 2028)
TRN = []
for p in range(1935, 2025):
    e = seas("n34", p)
    if np.isnan(e) or e < 1.3 or p + 2 not in ann: continue
    TRN.append(dict(fall=p, n34=round(e, 2), nE=round(seas("n12", p), 2), nE_next=round(seas("n12", p + 1), 2), sS_next=round(seas("socal", p + 1), 2), share1=round(ann[p + 1] / LEV[p + 1], 2), share2=round(ann[p + 2] / LEV[p + 1], 2), collapse=bool(COLL.get(p + 1, False))))
warm = [t for t in TRN if t["sS_next"] > 1.0]; s2 = sorted(t["share2"] for t in TRN)
F28 = {"strong_falls": len(TRN), "grounds_still_hot_next_fall": len(warm), "which": [t["fall"] for t in warm], "second_year_share_middle": round(float(np.median(s2)), 2), "second_year_shares": s2,
       "second_year_over_85pct": int(sum(v > 0.85 for v in s2)), "level": int(round(LEV[2027])), "best_since_2015": max(ann[y] for y in range(2015, 2026))}

rows = [dict(y=int(y), lev=int(round(r.lev, -2)), p10=int(round(r.p10, -2)), p25=int(round(r.p25, -2)), call=int(round(r.call, -2)), p75=int(round(r.p75, -2)), p90=int(round(r.p90, -2)), actual=int(r.actual), pcol=round(float(r.pcol), 2),
             nE=round(float(r.nE), 2), sS=round(float(r.sS), 2), last=int(round(r["last"], -2)), half=int(round(r.half, -2)), cliff=round(float(r.cliff), 1)) for y, r in R.iterrows()]
OUT = {"rows": rows, "scores": SC, "ranges": {"n": len(R), "in_10_90": in80, "in_25_75": in50}, "margin": BOOT, "fit": PAR, "y2027": F27, "dials": DIALS, "after_strong_falls": TRN, "y2028": F28, "extreme_years": EXT,
       "collapse_years": [int(y) for y, c in COLL.items() if c and y >= 1951], "inputs": [dict(y=int(y), nE=None if np.isnan(F.nE[y]) else round(float(F.nE[y]), 2), sS=None if np.isnan(F.sS[y]) else round(float(F.sS[y]), 2), share=None if np.isnan(F.y[y]) else round(float(np.exp(F.y[y])), 3)) for y in range(START, 2028)],
       "units": "short tons; shares are of the level; temperatures are October-November anomalies in C from the 30 years before",
       "source": "Landings: California Department of Fish and Wildlife. Sea temperature: NOAA ERSST v5 (CoastWatch ERDDAP, nceiErsstv5), box means: Nino 1+2 (0-10S, 90-80W), southern grounds (32-34N, 122-118W)."}
json.dump(OUT, open(f"{W}/long/forecaster.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("scores 1976-2025:"); [print("  %-6s" % k, v["all"], "| ordinary", v["ordinary"]["factor"], "| extreme", v["extreme"]["factor"], "| since 2000", v["since_2000"]["factor"], v["since_2000"]["tons"]) for k, v in SC.items()]
print("ranges held:", in80, "of", len(R), "(10-90);", in50, "(25-75) | margin:", BOOT); print("fit:", PAR); print("2027:", F27); print("page dials to match:", DIALS)
print("2028:", {k: v for k, v in F28.items() if k != "second_year_shares"}, F28["second_year_shares"]); print("collapse years since 1951:", OUT["collapse_years"], "| bytes", os.path.getsize(f"{W}/long/forecaster.json"))
