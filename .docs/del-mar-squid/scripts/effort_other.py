"""Two studies for the squid page, written to long/extra.json.
1. Fleet and effort: boats landing squid by season (CDFW MSFMP Table 2-4), tons per boat, and how landings relate to the
   fishery-independent counts of young squid (NOAA trawl survey, CalCOFI hatchlings), with an offset for each era.
2. Other fisheries: California landings of sardine, anchovy, mackerels, spiny lobster, rock crab, urchin and sea cucumber
   against squid, as year-to-year changes at leads and lags."""
import json, numpy as np, pandas as pd, pyreadr
W = "/home/claude/work"; ST = 1.1023113
ca = pd.read_csv(f"{W}/data/ca_annual.csv").set_index("year").short_tons
se = pd.read_csv(f"{W}/data/cdfw_season_ns.csv").set_index("start_year")
D = json.load(open(f"{W}/long/page_data.json"))
rre = pd.Series({d["y"]: d["v"] for d in D["rreas"]})
cal = pd.Series({d["y"]: d["share"] for d in D["calcofi"]})
strong = {e["y1"] for e in D["episodes"] if e["peak"] >= 1.5}

# ---------- 1a. boats: CDFW MSFMP Table 2-4 (season start year: landings in tons, vessels with landings, permitted vessels)
T24 = {1980:(5768,55,10),1981:(25851,152,31),1982:(13213,125,28),1983:(1087,81,17),1984:(1354,95,21),1985:(14376,126,34),1986:(25603,122,34),
 1987:(25214,117,37),1988:(48195,119,43),1989:(33051,100,39),1990:(32472,102,41),1991:(38666,85,40),1992:(18793,82,40),1993:(54452,92,45),
 1994:(63592,110,54),1995:(93833,128,65),1996:(124315,143,77),1997:(10898,86,46),1998:(11699,117,67),1999:(127248,168,95),2000:(124379,152,85),
 2001:(102667,118,85),2002:(46970,105,78),2020:(20768,80,66),2021:(62854,87,77),2022:(56379,89,78),2023:(29768,82,72)}
# tons landed by boats that hold, or later held, a squid vessel permit (same table)
PT = {1980:1459,1981:11349,1982:7049,1983:740,1984:476,1985:8833,1986:14184,1987:15547,1988:31371,1989:22705,1990:24764,1991:30503,1992:16176,
 1993:44335,1994:51006,1995:72749,1996:95082,1997:9917,1998:9433,1999:107934,2000:108831,2001:96757,2002:45031,2020:20767,2021:62853,2022:56378,2023:29767}
assert all(PT[y] <= T24[y][0] for y in T24)
boats = [dict(y=y, tons=t, boats=b, pb=p, pt=PT[y], per=round(PT[y]/p)) for y,(t,b,p) in sorted(T24.items())]
diff = [(y, int(se.total[y]), t) for y,(t,b,p) in T24.items() if y in se.index and abs(se.total[y]-t) > max(60, 0.01*t)]
print("seasons where Table 2-4 and Table 2-2 disagree:", diff)   # the table and the season series already on file should agree
bt = pd.DataFrame(boats).set_index("y")
print("tons per boat, medians: 1980-89 %d, 1990-98 %d, 1999-2002 %d, 2020-23 %d" % tuple(bt.per[(bt.index>=a)&(bt.index<=b)].median() for a,b in ((1980,1989),(1990,1998),(1999,2002),(2020,2023))))
print("boats landing in the collapse seasons:", {y:int(bt.boats[y]) for y in (1983,1984,1997,1998)}, "typical then:", int(bt.boats[(bt.index>=1985)&(bt.index<=1996)].median()))

# ---------- 1b. landings against the survey counts, with an offset per era (ordinary least squares on logs)
def fit(y, x, eras, name):
    d = pd.DataFrame({"y": np.log(y), "x": x}).dropna()
    d = d[np.isfinite(d.y)]
    X = np.column_stack([d.x.values] + [((d.index>=a)&(d.index<=b)).astype(float) for a,b in eras])
    beta, *_ = np.linalg.lstsq(X, d.y.values, rcond=None)
    res = d.y.values - X @ beta
    r2 = 1 - res.var()/d.y.var()
    X0 = np.column_stack([d.x.values, np.ones(len(d))]); b0, *_ = np.linalg.lstsq(X0, d.y.values, rcond=None); r2_0 = 1 - (d.y.values-X0@b0).var()/d.y.var()
    off = {f"{a}-{b}": float(beta[i+1]) for i,(a,b) in enumerate(eras)}
    last = list(off.values())[-1]
    mult = {k: round(float(np.exp(v-last)),2) for k,v in off.items()}
    print(f"{name}: n={len(d)} slope={beta[0]:.2f} R2 with eras={r2:.2f} without={r2_0:.2f} era multipliers vs last={mult} resid sd={res.std():.2f}")
    return dict(name=name, n=len(d), slope=round(float(beta[0]),3), r2=round(float(r2),2), r2_no_era=round(float(r2_0),2), mult=mult, sd=round(float(res.std()),2),
                pts=[dict(y=int(i), x=round(float(r.x),3), ly=round(float(r.y),3)) for i,r in d.iterrows()], off=off)
north = se.north.astype(float).replace(0, np.nan)
fA = fit(north.reindex(rre.index), rre, [(1990,2004),(2005,2025)], "north season vs young-squid trawl index")
fB = fit(ca.reindex(rre.index), rre, [(1990,2004),(2005,2025)], "California year vs young-squid trawl index")
lc = np.log(cal.clip(lower=0.5))
fC = fit(ca.reindex(cal.index), lc, [(1981,1989),(1990,2004),(2005,2015)], "California year vs hatchling share (log)")
south_next = se.south.astype(float).replace(0, np.nan)          # season starting in year t: mostly the fall after the Jan-May hatch
fD = fit(south_next.reindex(cal.index), lc, [(1981,1989),(1990,2004),(2005,2015)], "south season vs hatchling share (log)")

# ---------- 1c. what the fleet could take in a good year, by year: the upper run of the catch (centred 9-year 80th percentile of
# years that are not the year after a strong El Nino), and every year restated in today's fleet terms
ok = ca[[y for y in ca.index if y not in strong and y >= 1946]]
cap = {}
for y in range(1950, 2026):
    w = ok[(ok.index >= y-4) & (ok.index <= y+4)]
    cap[y] = float(np.percentile(w, 80))
cap = pd.Series(cap)
# 1 Dec 2026, from Joe (in the fishery since the 1980s): the fleet modernized after 2010 (better boats, more effort as prices rose,
# better fishermen), so 2005-2025 is not one fleet. The line now steps at 2010: each side is the 80th percentile of its own
# ordinary years. "Today's fleet" is the fleet since 2010.
flat = float(np.percentile(ok[(ok.index >= 2005) & (ok.index <= 2025)], 80))   # what the page used until rev 18: one fleet since 2005
before = float(np.percentile(ok[(ok.index >= 2005) & (ok.index <= 2009)], 80))
now = float(np.percentile(ok[(ok.index >= 2010) & (ok.index <= 2025)], 80))
cap.loc[2005:2009] = before
cap.loc[2010:2025] = now
adj = [dict(y=int(y), t=int(round(ca[y])), cap=int(round(cap[y])), eq=int(round(ca[y]*now/cap[y]))) for y in range(1981, 2026)]
print("good-year level: 1981-85 %d, 1990-94 %d, 1997-2001 %d, 2005-25 %d" % (cap.loc[1981:1985].median(), cap.loc[1990:1994].median(), cap.loc[1997:2001].median(), now))
ev2 = {}
for y1 in (1958, 1966, 1973, 1983, 1988, 1992, 1998, 2010, 2016, 2024):
    s1 = 100*ca[y1]/cap[y1]; s2 = 100*ca[y1+1]/cap[y1+1]
    ev2[y1] = dict(s1=round(float(s1),1), s2=round(float(s2),1), cap=int(round(cap[y1])))
    print(y1, "year after %.1f%% of a good year then (%d tons today); second year %.1f%% (%d tons today)" % (s1, s1/100*now, s2, s2/100*now))
print("2024-25 average as share of today's good year: %.2f" % ((ca[2024]+ca[2025])/2/now))
# ---------- 1d. can the surveys see the step at 2010? Landings against the hatchling count with the 2005-15 years split at 2010,
# and the margin on that split (ordinary least squares on logs; the margin is two standard errors each way)
def step(y, x, eras, name):
    d = pd.DataFrame({"y": np.log(y), "x": x}).dropna(); d = d[np.isfinite(d.y)]
    X = np.column_stack([d.x.values] + [((d.index>=a)&(d.index<=b)).astype(float) for a,b in eras])
    beta, *_ = np.linalg.lstsq(X, d.y.values, rcond=None); res = d.y.values - X@beta
    n, k = X.shape; cov = (res@res/(n-k))*np.linalg.inv(X.T@X); i, j = k-1, k-2          # last era against the one before it
    dl = beta[i]-beta[j]; se_ = float(np.sqrt(cov[i,i]+cov[j,j]-2*cov[i,j]))
    out = dict(name=name, mult=round(float(np.exp(dl)),2), lo=round(float(np.exp(dl-2*se_)),2), hi=round(float(np.exp(dl+2*se_)),2), n_after=int(X[:,i].sum()), n_before=int(X[:,j].sum()))
    print("step at 2010:", out); return out
stepC = step(ca.reindex(cal.index), lc, [(1981,1989),(1990,2004),(2005,2009),(2010,2015)], "California year vs hatchling share")
stepN = step(north.reindex(rre.index), rre, [(1990,2004),(2005,2009),(2010,2025)], "north season vs young-squid trawl index")
# boats that turned out: permit boats landing in a bad season against the seasons around it (Table 2-4)
turn = dict(w83=[round(bt.pb[1983]/bt.pb[[1981,1982]].mean(),2), round(bt.pb[1984]/bt.pb[[1981,1982]].mean(),2)],
            w98=[round(bt.pb[1997]/bt.pb[1996],2), round(bt.pb[1998]/bt.pb[1996],2)],
            now=[round(bt.pb[2020]/bt.pb[[2021,2022]].mean(),2), round(bt.pb[2023]/bt.pb[[2021,2022]].mean(),2)],
            boats=dict(w83=[int(bt.pb[1983]),int(bt.pb[1984]),int(round(bt.pb[[1981,1982]].mean()))], w98=[int(bt.pb[1997]),int(bt.pb[1998]),int(bt.pb[1996])],
                       now=[int(bt.pb[2020]),int(bt.pb[2023]),int(round(bt.pb[[2021,2022]].mean()))]),
            season_share=dict(y2020=round(float(100*se.total[2020]/now),1), y2023=round(float(100*se.total[2023]/now),1),
                              y1983=round(float(100*bt.tons[1983]/cap[1983]),1), y1984=round(float(100*bt.tons[1984]/cap[1984]),1), y1997=round(float(100*bt.tons[1997]/cap[1997]),1), y1998=round(float(100*bt.tons[1998]/cap[1998]),1)))
print("turn-out:", turn)
# ---------- 2. other fisheries
p1 = pyreadr.read_r(f"{W}/dl/wcfish/data/pacfin_all1.rda")["pacfin_all1"]
c1 = p1[p1.state.astype(str).str.contains("Calif")]
G = {"sardine":["PSDN"],"anchovy":["NANC"],"mackerel":["CMCK","UMCK","JMCK"],"lobster":["LOBS"],"rock crab":["RCRB"],"urchin":["RURC"],"sea cucumber":["USCU"]}
oth = {}
for k, codes in G.items():
    s = c1[c1.species_code.isin(codes)].groupby("year").landings_mt.sum()*ST
    oth[k] = s.reindex(range(1981, 2025)).fillna(0)
O = pd.DataFrame(oth); O["squid"] = ca.reindex(O.index)
sw = pyreadr.read_r(f"{W}/dl/wcfish/data/swfsc.rda")["swfsc"]
SWN = {"sardine":["Sardine, Pacific"],"anchovy":["Anchovy, Northern"],"mackerel":["Mackerel, Pacific","Mackerel, Jack","Mackerel, Unspecified"],"lobster":["Lobster, California Spiny"]}
old = {k: sw[sw.comm_name_orig.isin(v)].groupby("year").landings_kg.sum()/907.185 for k,v in SWN.items()}
OL = pd.DataFrame(old).reindex(range(1950, 1981)); OL["squid"] = ca.reindex(OL.index)
def spearman(a, b):
    d = pd.concat([a, b], axis=1).dropna()
    if len(d) < 12: return None, len(d)
    r = d.rank(); return float(np.corrcoef(r.iloc[:,0], r.iloc[:,1])[0,1]), len(d)
def chg(s): return np.log(s.clip(lower=1)).diff()
rows = []
for k in G:
    row = dict(species=k)
    for lag in (-2,-1,0,1):                       # lag -1: the other species a year BEFORE squid
        r, n = spearman(chg(O[k]).shift(-lag), chg(O.squid)); row[f"l{lag}"] = None if r is None else round(r,2); row["n"] = n
    if k in OL:
        r, n = spearman(chg(OL[k]), chg(OL.squid)); row["old0"] = None if r is None else round(r,2)
        r, n = spearman(chg(OL[k]).shift(1), chg(OL.squid)); row["old-1"] = None if r is None else round(r,2)
    rows.append(row)
print(pd.DataFrame(rows).to_string())
print("with n about 43, a rank correlation needs to pass about ±0.30 to stand out from chance at the usual 1-in-20 level")
# lobster before the biggest squid years
big = O.squid.sort_values(ascending=False).head(8).index.tolist()
lob = O.lobster; trend = lob.rolling(7, center=True, min_periods=4).median(); an = lob/trend - 1
print("biggest squid years", sorted(big))
print("lobster vs its own 7-year trend: year before big squid years %.1f%%, same year %.1f%%, all other years %.1f%%" % (100*an.reindex([y-1 for y in big]).mean(), 100*an.reindex(big).mean(), 100*an.drop(big, errors="ignore").mean()))
lowq = O.squid.sort_values().head(8).index.tolist()
print("lobster in the 8 poorest squid years %.1f%%" % (100*an.reindex(lowq).mean()), sorted(lowq))
# what the wetfish boats landed instead, in the years after strong El Ninos
alt = O[["sardine","anchovy","mackerel"]].sum(axis=1)
for y in (1983, 1984, 1992, 1998, 2016, 2024): print(y, "squid", int(O.squid[y]), "sardine", int(O.sardine[y]), "anchovy", int(O.anchovy[y]), "mackerel", int(O.mackerel[y]))
print("sardine 2014-2024:", [int(O.sardine[y]) for y in range(2014, 2025)])
print("anchovy 2014-2024:", [int(O.anchovy[y]) for y in range(2014, 2025)])
fleet = dict(flat=int(round(flat)), before=int(round(before)), now=int(round(now)), step=round(now/before,2), n_before=int(((ok.index>=2005)&(ok.index<=2009)).sum()), n_now=int(((ok.index>=2010)&(ok.index<=2025)).sum()),
             lo_before=int(round(ok[(ok.index>=2005)&(ok.index<=2009)].min())), hi_before=int(round(ok[(ok.index>=2005)&(ok.index<=2009)].max())),
             q75=int(round(np.percentile(ok[(ok.index >= 2010) & (ok.index <= 2025)], 75))), q90=int(round(np.percentile(ok[(ok.index >= 2010) & (ok.index <= 2025)], 90))),
             best_since_2015=int(round(ca.loc[2015:2025].max())), hatch=stepC, trawl=stepN, turn=turn)
out = dict(fleet=fleet, ev2=ev2, boats=boats, fits=[{k:v for k,v in f.items() if k!="off"} for f in (fA,fB,fC,fD)], adj=adj, cap_now=int(round(now)),
           other=[dict(y=int(y), **{k:int(round(O[k][y])) for k in G}) for y in O.index], corr=rows,
           lobster=dict(before=round(float(100*an.reindex([y-1 for y in big]).mean()),1), same=round(float(100*an.reindex(big).mean()),1),
                        rest=round(float(100*an.drop(big, errors="ignore").mean()),1), poor=round(float(100*an.reindex(lowq).mean()),1), big=sorted(int(y) for y in big)))
# every year from 1955 as a share of a good year for the fleet of that day: the line panel 05 is drawn on
out["share"] = [dict(y=int(y), s=round(float(100*ca[y]/cap[y]), 1), t=int(round(ca[y]))) for y in range(1955, 2026)]
json.dump(out, open(f"{W}/long/extra.json","w"), separators=(",",":"))
