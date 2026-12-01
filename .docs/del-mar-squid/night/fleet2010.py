"""Joe's note (1 Dec 2026): the fleet modernized after 2010. Does the record show a step, and how big?
Checks: (1) the page's own good-year measure on each side of 2010; (2) landings against the two fishery-independent counts with a
break at 2011; (3) how fast the season limit was reached."""
import json, numpy as np, pandas as pd
W = "/home/claude/work"
ca = pd.read_csv(f"{W}/data/ca_annual.csv").set_index("year").short_tons
se = pd.read_csv(f"{W}/data/cdfw_season_ns.csv").set_index("start_year")
D = json.load(open(f"{W}/long/page_data.json"))
rre = pd.Series({d["y"]: d["v"] for d in D["rreas"]})
cal = pd.Series({d["y"]: d["share"] for d in D["calcofi"]})
strong = {e["y1"] for e in D["episodes"] if e["peak"] >= 1.5}
print("strong (year after peak):", sorted(y for y in strong if y>=1980))
ok = ca[[y for y in ca.index if y not in strong and y >= 1946]]
p80 = lambda a,b: float(np.percentile(ok[(ok.index>=a)&(ok.index<=b)], 80))
print("good year (80th pct of ordinary years): 2005-25 %d | 2005-10 %d | 2005-09 %d | 2011-25 %d | 2010-25 %d | 2015-25 %d | 2011-14 %d" % (p80(2005,2025),p80(2005,2010),p80(2005,2009),p80(2011,2025),p80(2010,2025),p80(2015,2025),p80(2011,2014)))
print("ordinary years 2005-09:", ok[(ok.index>=2005)&(ok.index<=2010)].round().astype(int).to_dict())
print("ordinary years 2011-25:", ok[(ok.index>=2011)&(ok.index<=2025)].round().astype(int).to_dict())
for q in (70,75,80,85,90):
    f=lambda a,b: float(np.percentile(ok[(ok.index>=a)&(ok.index<=b)], q))
    print(" pct %d: 2005-10 %d, 2011-25 %d, ratio %.2f"%(q,f(2005,2010),f(2011,2025),f(2011,2025)/f(2005,2010)))
def fit(y, x, eras, name):
    d = pd.DataFrame({"y": np.log(y), "x": x}).dropna(); d = d[np.isfinite(d.y)]
    X = np.column_stack([d.x.values] + [((d.index>=a)&(d.index<=b)).astype(float) for a,b in eras])
    beta, *_ = np.linalg.lstsq(X, d.y.values, rcond=None); res = d.y.values - X@beta
    n,k = X.shape; s2 = res@res/(n-k); cov = s2*np.linalg.inv(X.T@X)
    out = {}
    for i,(a,b) in enumerate(eras):
        j=i+1; L=len(eras)  # vs last era
        dlt = beta[j]-beta[L]; se_ = np.sqrt(cov[j,j]+cov[L,L]-2*cov[j,L]) if j!=L else 0
        out[f"{a}-{b}"] = (round(float(np.exp(dlt)),2), round(float(dlt/se_),2) if se_ else None, int(X[:,j].sum()))
    r2 = 1-res.var()/d.y.var()
    print(f"{name}: n={n} slope={beta[0]:.2f} r2={r2:.2f} | era multiplier vs last era, t, n: {out}")
    return out
north = se.north.astype(float).replace(0, np.nan); south = se.south.astype(float).replace(0,np.nan)
fit(north.reindex(rre.index), rre, [(1990,2004),(2005,2010),(2011,2025)], "north season vs trawl index")
fit(north.reindex(rre.index), rre, [(1990,2010),(2011,2025)], "north season vs trawl index, one break")
fit(ca.reindex(rre.index), rre, [(1990,2004),(2005,2010),(2011,2025)], "California year vs trawl index")
fit(ca.reindex(rre.index), rre, [(1990,2010),(2011,2025)], "California year vs trawl index, one break")
lc = np.log(cal.clip(lower=0.5))
fit(ca.reindex(cal.index), lc, [(1981,1989),(1990,2004),(2005,2010),(2011,2015)], "California year vs hatchling share")
fit(south.reindex(cal.index), lc, [(1981,1989),(1990,2004),(2005,2010),(2011,2015)], "south season vs hatchling share")
fit(ca.reindex(cal.index), lc, [(1981,1989),(1990,2010),(2011,2015)], "California year vs hatchling share, 1990-2010 together")
print("seasons (Apr-Mar) total:", se.total.loc[2005:].round().astype(int).to_dict() if 'total' in se else '')
