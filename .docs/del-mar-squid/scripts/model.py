"""2027 market squid landings outlook, California + Oregon.
Method: (1) weighted historical analogs of strong El Nino 'decay years', sampled by Monte Carlo. Each draw first
picks when the tropical Pacific shifts to La Nina, then one of four kinds of past outcome with odds that depend on that timing;
(2) a regression of annual landings anomaly on winter Nino 1+2 as a cross-check.
Inputs are the CSVs built by build_data.py (PacFIN, SWFSC/CDFW, CDFW MSFMP Table 2-2, ODFW, NOAA CPC).
All tonnages are short tons (2,000 lb) unless a column says otherwise."""
import sys, json, numpy as np, pandas as pd
D, OUT = sys.argv[1], sys.argv[2]
ST = 1.1023113
rng = np.random.default_rng(20261129)
N = 400_000
SIG = 0.35            # lognormal spread applied around each analog's outcome
ca = pd.read_csv(f"{D}/ca_annual.csv").set_index("year")["short_tons"]
orr = pd.read_csv(f"{D}/or_annual.csv").set_index("year")["short_tons"]
en = pd.read_csv(f"{D}/enso_winter.csv").set_index("year")
se = pd.read_csv(f"{D}/cdfw_season_ns.csv").set_index("start_year")
mo = pd.read_csv(f"{D}/ca_monthly.csv"); mo[["north","south","total"]] *= ST

# ---------- strong El Nino events: decay year y1 follows the winter peak
EV = {1958:"1957–58",1966:"1965–66",1973:"1972–73",1983:"1982–83",1992:"1991–92",1998:"1997–98",2010:"2009–10",2016:"2015–16",2024:"2023–24"}
GROUP = {1998:"S1",1983:"S2",2016:"S3",1958:"S4",1973:"S4",1992:"S4",2024:"S4",1966:"excluded",2010:"excluded"}
rows=[]
for y1,name in EV.items():
    base = (ca[y1-2]+ca[y1-3])/2                      # mean of the two years before the development year
    m = mo[(mo.year==y1)]
    aprdec = m[m.month_num>=4].total.sum() if y1<=2021 else np.nan
    q1 = m[m.month_num<=3].total.sum() if y1<=2021 else np.nan
    sbase = (se.south.get(y1-2,np.nan)+se.south.get(y1-3,np.nan))/2
    nbase = (se.north.get(y1-2,np.nan)+se.north.get(y1-3,np.nan))/2
    rows.append(dict(event=name, decay_year=y1, group=GROUP[y1],
        oni_djf=en.oni_djf[y1], n12_djf=round(float(en.n12_djf[y1]),1), n3_djf=round(float(en.n3_djf[y1]),1), oni_jja_decay=en.oni_jja[y1],
        base_tons=round(base), dev_tons=round(ca[y1-1]), decay_tons=round(ca[y1]), after_tons=round(ca.get(y1+1,np.nan)) if y1+1 in ca.index else None,
        dev_pct=round(100*ca[y1-1]/base,1), decay_pct=round(100*ca[y1]/base,1),
        after_pct=round(100*ca[y1+1]/base,1) if y1+1 in ca.index else None,
        q1_tons=None if np.isnan(q1) else round(q1), aprdec_tons=None if np.isnan(aprdec) else round(aprdec),
        aprdec_pct=None if np.isnan(aprdec) else round(100*aprdec/base,1),
        north_decay_season=int(se.north[y1]) if y1 in se.index else None,
        south_decay_season=int(se.south[y1]) if y1 in se.index else None,
        north_base=None if np.isnan(nbase) else round(nbase), south_base=None if np.isnan(sbase) else round(sbase),
        south_pct=round(100*se.south[y1]/sbase,1) if (y1 in se.index and sbase>0) else None))
ev = pd.DataFrame(rows).set_index("decay_year")

# ---------- 2027 baselines
BASE = (ca[2024]+ca[2025])/2                           # 2024-25 mean, calendar year
NORTH_SHARE = 0.07                                     # assumed: last two published seasons were 8.3% and 3.7% north
S_BASE = BASE*(1-NORTH_SHARE)

# ---------- analog pools per scenario (values computed above, not typed in)
def pool(group, col, years=None):
    e = ev[ev.group==group]
    if years: e = e.loc[years]
    return e[col].dropna().astype(float).values
# ---------- shift to La Nina: when the seasonal Nino 3.4 index (ONI) first reaches -0.5 C after this El Nino
TIMING = {"t1":"La Niña by summer 2027 (Jun–Aug)","t2":"La Niña in fall or winter 2027–28","t3":"No La Niña by winter 2027–28"}
T_ODDS = {"t1":0.30,"t2":0.45,"t3":0.25}                 # judgment; NOAA CPC gives 33% for Jun-Aug, Columbia IRI 10%
# scenario odds given the timing (judgment). Timing moves weight only between the two deep-collapse outcomes:
# 1998 (La Nina by summer) rebounded the next year, 1983 (La Nina by fall) did not.
COND = {"t1":{"S1":0.60,"S2":0.10,"S3":0.20,"S4":0.10},
        "t2":{"S1":0.30,"S2":0.40,"S3":0.20,"S4":0.10},
        "t3":{"S1":0.14,"S2":0.56,"S3":0.20,"S4":0.10}}
W = {s: sum(T_ODDS[t]*COND[t][s] for t in T_ODDS) for s in ("S1","S2","S3","S4")}   # implied overall scenario weights
LAB = {"S1":"1997–98 type: deep collapse, fast cooling","S2":"1982–83 type: deep collapse, warm water lingers",
       "S3":"2015–16 type: partial fishery, squid displaced north","S4":"Milder strong El Niños (1957–58, 1972–73, 1991–92, 2023–24)"}
cal_ratio = {g: pool(g,"aprdec_pct")/100 for g in W}
cal_ratio["S4"] = np.append(cal_ratio["S4"], ev.decay_pct[2024]/100)   # 2024: no monthly split published; use full-year ratio
north_abs = {g: pool(g,"north_decay_season") for g in W}
south_ratio = {"S1":pool("S1","south_pct")/100,"S2":pool("S2","south_pct")/100,"S3":pool("S3","south_pct")/100,
               "S4":ev.loc[[1973,1992],"south_pct"].values/100}        # 1958: southern fishery barely existed; 2024: split unpublished
y2_ratio = {g: pool(g,"after_pct")/100 for g in W}
OR_REF = np.array([orr[y] for y in (1983,1984,1985,2016,2024,2025)], float)   # years with squid present but no boom

def simulate(w):
    g = rng.choice(list(w), size=N, p=np.array(list(w.values()))/sum(w.values()))
    out = {k: np.empty(N) for k in ("ca27","north","south","ca28")}
    for s in w:
        i = np.where(g==s)[0]; n=len(i)
        if n==0: continue
        z = lambda sd=SIG: np.exp(rng.normal(0,sd,n))
        out["ca27"][i] = np.exp(rng.normal(np.log(100),1.0,n)) + BASE*rng.choice(cal_ratio[s],n)*z()   # Jan-Mar tail + Apr-Dec
        out["north"][i] = rng.choice(north_abs[s],n)*z()
        out["south"][i] = S_BASE*rng.choice(south_ratio[s],n)*z()
        out["ca28"][i] = np.minimum(BASE*rng.choice(y2_ratio[s],n)*z(), 118000)
    out["season"] = out["north"]+out["south"]
    out["or27"] = rng.choice(OR_REF,N)*np.exp(rng.normal(0,0.3,N))
    out["coast27"] = out["ca27"]+out["or27"]
    return g, out
g, sim = simulate(W)
# Label each draw with a La Nina timing. Drawing the scenario first and the timing second (Bayes) gives the same joint odds
# as drawing the timing first, and leaves the scenario stream, and so the headline numbers, as they were before timing was added.
rng_t = np.random.default_rng(20261130)
tt = np.empty(N, dtype=object)
for s in W:
    i = np.where(g==s)[0]; pt = np.array([T_ODDS[t]*COND[t][s] for t in T_ODDS])
    tt[i] = rng_t.choice(list(T_ODDS), size=len(i), p=pt/pt.sum())
def q(a): 
    p = np.percentile(a,[10,25,50,75,90]); return [float(x) for x in p]+[float(a.mean())]
def rnd(x): 
    return int(round(x,-2)) if x>=1000 else int(round(x,-1)) if x>=100 else int(round(x))
MEAS = [("ca27","California 2027","California, calendar 2027","Jan–Dec 2027, all ports",BASE),
        ("or27","Oregon 2027","Oregon, calendar 2027","Jan–Dec 2027",float(np.mean([orr[y] for y in range(2021,2026)]))),
        ("coast27","California + Oregon 2027","California + Oregon, calendar 2027","Jan–Dec 2027",BASE+float(np.mean([orr[y] for y in range(2021,2026)]))),
        ("north","North of Pt. Conception, 2027–28","California north of Pt. Conception, 2027–28 season","Apr 2027–Mar 2028; Monterey Bay, Half Moon Bay and north",float(se.north.loc[2019:2023].mean())),
        ("south","South of Pt. Conception, 2027–28","California south of Pt. Conception, 2027–28 season","Apr 2027–Mar 2028; Channel Islands, Ventura, San Pedro",S_BASE),
        ("season","California 2027–28 season","California, 2027–28 season","Apr 2027–Mar 2028, statewide",BASE),
        ("ca28","California 2028","California, calendar 2028","Jan–Dec 2028 (the rebound year)",BASE)]
fc=[]
for k,short,label,window,base in MEAS:
    p10,p25,p50,p75,p90,mean = q(sim[k])
    fc.append(dict(id=k,short=short,label=label,window=window,p10=rnd(p10),p25=rnd(p25),p50=rnd(p50),p75=rnd(p75),p90=rnd(p90),mean=rnd(mean),
        baseline=rnd(base),p50_pct_of_baseline=round(100*p50/base,1),p50_mt=rnd(p50/ST),p50_million_lb=round(p50*2000/1e6,1),
        p10_million_lb=round(p10*2000/1e6,1),p90_million_lb=round(p90*2000/1e6,1)))
probs = dict(id="p",p_ca27_under_10k=float((sim["ca27"]<10000).mean()), p_ca27_over_20k=float((sim["ca27"]>20000).mean()),
             p_north_under_2k=float((sim["north"]<2000).mean()), p_ca28_over_50k=float((sim["ca28"]>50000).mean()),
             p_ca28_under_10k=float((sim["ca28"]<10000).mean()))
# ---------- per-scenario medians
sc=[]
for s in W:
    i = g==s
    sc.append(dict(id=s,scenario=LAB[s],weight_pct=round(100*W[s]),ca27=rnd(np.median(sim["ca27"][i])),north=rnd(np.median(sim["north"][i])),
                   south=rnd(np.median(sim["south"][i])),season=rnd(np.median(sim["season"][i])),ca28=rnd(np.median(sim["ca28"][i]))))
# ---------- estimate by when La Nina arrives
pct = lambda a: int(round(100*float(a.mean())))
sh=[]
for k in T_ODDS:
    i = tt==k
    sh.append(dict(id=k,timing=TIMING[k],odds_pct=round(100*T_ODDS[k]),s1_pct=round(100*COND[k]["S1"]),s2_pct=round(100*COND[k]["S2"]),
        s3_pct=round(100*COND[k]["S3"]),s4_pct=round(100*COND[k]["S4"]),ca27_p50=rnd(np.median(sim["ca27"][i])),ca27_mean=rnd(sim["ca27"][i].mean()),
        north_p50=rnd(np.median(sim["north"][i])),south_p50=rnd(np.median(sim["south"][i])),
        ca28_over_50k=pct(sim["ca28"][i]>50000),ca28_under_10k=pct(sim["ca28"][i]<10000)))
# ---------- sensitivity: other La Nina odds, other scenario odds
def recond(s3, s4=0.10):                                   # same split inside the deep-collapse pair, different partial/milder share
    return {k:{"S1":(1-s3-s4)*COND[k]["S1"]/(COND[k]["S1"]+COND[k]["S2"]),"S2":(1-s3-s4)*COND[k]["S2"]/(COND[k]["S1"]+COND[k]["S2"]),"S3":s3,"S4":s4} for k in COND}
ALT = [("As used here: La Niña odds 30 / 45 / 25",T_ODDS,COND),
       ("Earlier shift: La Niña odds 50 / 40 / 10",{"t1":.50,"t2":.40,"t3":.10},COND),
       ("Later shift: La Niña odds 10 / 50 / 40",{"t1":.10,"t2":.50,"t3":.40},COND),
       ("No partial or milder outcomes",T_ODDS,recond(0.0,0.0)),
       ("Partial fishery twice as likely (40%)",T_ODDS,recond(0.40))]
sens=[]
for name,todds,cond in ALT:
    w = {s: sum(todds[t]*cond[t][s] for t in todds) for s in ("S1","S2","S3","S4")}; w = {k:v for k,v in w.items() if v>0}
    o = sim if (todds is T_ODDS and cond is COND) else simulate(w)[1]; p=q(o["ca27"])
    sens.append(dict(id=f"w{len(sens)+1}",weighting=name,ca27_p10=rnd(p[0]),ca27_p50=rnd(p[2]),ca27_p90=rnd(p[4]),ca27_mean=rnd(p[5]),
                     ca28_over_50k=pct(o["ca28"]>50000),ca28_under_10k=pct(o["ca28"]<10000)))
# ---------- regression cross-check: ln(landings / median of years t-6..t-2) on winter Nino 1+2 (positive part)
df = pd.DataFrame({"L":ca}); df["B"]=[np.median([ca[t-k] for k in range(2,7)]) if t-6>=ca.index.min() else np.nan for t in df.index]
df = df.join(en).dropna(subset=["B","n12_djf"]).loc[1952:2025]; df["r"]=np.log(df.L/df.B)
x = np.maximum(df.n12_djf.values,0); X=np.c_[np.ones(len(x)),x]; b=np.linalg.lstsq(X,df.r.values,rcond=None)[0]
res = df.r.values-X@b; s=float(np.sqrt((res**2).sum()/(len(x)-2))); r2=float(1-(res**2).sum()/((df.r-df.r.mean())**2).sum())
B27 = float(np.median([ca[y] for y in range(2021,2026)]))
XtXi = np.linalg.inv(X.T@X); reg=[]
for n12,lab in ((3.5,"Winter Niño 1+2 at +3.5 °C (ties 1997–98, the record)"),(4.0,"Winter Niño 1+2 at +4.0 °C"),(4.5,"Winter Niño 1+2 at +4.5 °C")):
    x0=np.array([1,n12]); mu=float(x0@b); se_=s*np.sqrt(1+x0@XtXi@x0); t=1.294   # t(0.90, 72 df)
    reg.append(dict(id=f"r{int(n12*10)}",case=lab,n12=n12,p10=rnd(B27*np.exp(mu-t*se_)),p50=rnd(B27*np.exp(mu)),p90=rnd(B27*np.exp(mu+t*se_)),pct_of_baseline=round(100*np.exp(mu),1)))
resp = [dict(year=int(y),n12_djf=round(float(r.n12_djf),2),oni_djf=float(r.oni_djf),tons=int(r.L),baseline=int(r.B),pct=round(100*float(r.L/r.B),1),
             fit_pct=round(100*float(np.exp(b[0]+b[1]*max(float(r.n12_djf),0))),1),
             event=EV.get(int(y),""),tag=("hangover" if GROUP.get(int(y),"excluded")!="excluded" else "other")) for y,r in df.iterrows()]
fit = dict(intercept=float(b[0]),slope=float(b[1]),resid_sd=s,r2=r2,n=int(len(x)),baseline_2027=rnd(B27))
# ---------- monthly traces through the three very strong events (36 months from Jan of the development year)
mon=[]
for y1 in (1983,1998,2016):
    for k,(yy,mm) in enumerate([(y,m) for y in (y1-1,y1,y1+1) for m in range(1,13)]):
        r = mo[(mo.year==yy)&(mo.month_num==mm)].iloc[0]
        mon.append(dict(event=EV[y1],k=k,year=yy,month=mm,phase=("build-up","hangover","year after")[k//12],tons=round(float(r.total)),
                        north=None if np.isnan(r.north) else round(float(r.north)),south=None if np.isnan(r.south) else round(float(r.south))))
code = open(__file__).read()
meta = [{"label":"model.py","value":code,"type":"code","lang":"python"},
        {"label":"Inputs","value":"ca_annual.csv, or_annual.csv, cdfw_season_ns.csv, ca_monthly.csv, enso_winter.csv"},
        {"label":"Draws","value":f"{N:,} Monte Carlo draws, seed 20261129, lognormal spread {SIG} around each analog"}]
def dump(name, rows, extra=None):
    json.dump({"rows":rows,"meta":meta+(extra or [])}, open(f"{OUT}/{name}.json","w"), ensure_ascii=False, allow_nan=False)
evrows = ev.reset_index().replace({np.nan:None}).to_dict("records")
dump("forecast", fc)
dump("odds", [{k:(v if k=="id" else round(100*v)) for k,v in probs.items()}])
dump("scenarios", sc); dump("sensitivity", sens); dump("shift", sh)
dump("events", evrows)
dump("regression", reg, [{"label":"Fit","value":json.dumps({k:(round(v,3) if isinstance(v,float) else v) for k,v in fit.items()})}])
dump("response", resp, [{"label":"Fit","value":json.dumps({k:(round(v,3) if isinstance(v,float) else v) for k,v in fit.items()})}])
dump("monthly", mon)
json.dump(dict(fit=fit,BASE=BASE,S_BASE=S_BASE), open(f"{OUT}/_summary.json","w"))
pd.set_option("display.width",250)
print(pd.DataFrame(fc)[["id","p10","p25","p50","p75","p90","mean","baseline","p50_pct_of_baseline","p50_million_lb"]].to_string())
print(pd.DataFrame(sc).to_string()); print(pd.DataFrame(sens).to_string()); print(pd.DataFrame(sh).to_string()); print(W)
print(fit); print(probs)

