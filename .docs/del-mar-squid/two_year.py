"""Assemble everything the two-year squid page needs into one JSON (long/page_data.json).
Inputs: data/ (landings, built earlier), dl2/ (NOAA downloads), long/ (enso_long.py output).
All tonnages are short tons unless a field says otherwise."""
import json, sys, numpy as np, pandas as pd
W="/home/claude/work"; ST=1.1023113
ca=pd.read_csv(f"{W}/data/ca_annual.csv"); orr=pd.read_csv(f"{W}/data/or_annual.csv")
se=pd.read_csv(f"{W}/data/cdfw_season_ns.csv")
caS=ca.set_index("year").short_tons
TE=pd.read_csv(f"{W}/long/swings_ersst.csv"); TH=pd.read_csv(f"{W}/long/swings_hadisst.csv")
idx=pd.read_csv(f"{W}/long/idx_ersst_n34.csv"); idx["t"]=idx.year*12+idx.month-1
n12=pd.read_csv(f"{W}/long/idx_ersst_n12.csv"); n12["t"]=n12.year*12+n12.month-1
pdo=pd.read_csv(f"{W}/long/pdo_monthly.csv")
S=idx.set_index("t").s; N12=n12.set_index("t").s

# ---- 1. El Nino episodes (ERSSTv5), with HadISST's reading of the same decay year alongside
had={int(r.decay_year):r for r in TH.itertuples()}
eps=[]
for r in TE.itertuples():
    if r.timing=="pending": continue
    h=had.get(int(r.decay_year)) or had.get(int(r.decay_year)+1) or had.get(int(r.decay_year)-1)
    eps.append(dict(y1=int(r.decay_year), start=r.start, end=r.end, peak=r.peak, peak_season=r.peak_season, strength=r.strength,
        n12=None if pd.isna(r.n12_djf) else r.n12_djf, jja=r.jja_decay, djf=r.djf_next, djf2=None if pd.isna(r.djf_next2) else r.djf_next2,
        months=None if pd.isna(r.months_to_la_nina) else int(r.months_to_la_nina), timing=r.timing,
        pdo_w=None if pd.isna(r.pdo_next_winter) else r.pdo_next_winter, pdo_s=None if pd.isna(r.pdo_decay_summer) else r.pdo_decay_summer,
        had_peak=None if h is None else h.peak, had_timing=None if h is None else h.timing))
# ---- 2. paths of the index around each strong event's final winter (month 0 = January of the decay year)
paths=[]
for r in TE.itertuples():
    if r.peak<1.5: continue
    t0=int(r.decay_year)*12
    v=[None if np.isnan(S.get(t0+k,np.nan)) else round(float(S.get(t0+k)),2) for k in range(-9,27)]
    paths.append(dict(y1=int(r.decay_year), peak=r.peak, v=v))
t0=2027*12
now=[None if np.isnan(S.get(t0+k,np.nan)) else round(float(S.get(t0+k)),2) for k in range(-9,27)]
# ---- 3. timing counts
R=pd.read_csv(f"{W}/long/swing_rates.csv"); GR=pd.read_csv(f"{W}/long/gergis_rates.csv")
# linger: PDO in the following winter (Nov-Mar) at or above +0.25, by timing, strong events only
st=TE[(TE.peak>=1.5)&(TE.timing!="pending")]
linger={t:dict(n=int((st.timing==t).sum()), warm=int(((st.timing==t)&(st.pdo_next_winter>=0.25)).sum())) for t in ("t1","t2","t3")}
# ---- 4. squid after each El Nino of the catch record (1928+), as a share of the two years before it developed
ev=[]
for r in TE.itertuples():
    y1=int(r.decay_year)
    if y1<1931 or r.peak<1.0 or y1+1>2025 and y1!=2024: continue
    if y1-3 not in caS.index: continue
    base=(caS[y1-2]+caS[y1-3])/2
    g=lambda y: None if y not in caS.index else round(100*caS[y]/base,1)
    s=se.set_index("start_year")
    ev.append(dict(y1=y1, peak=r.peak, strength=r.strength, n12=None if pd.isna(r.n12_djf) else r.n12_djf, timing=r.timing,
        months=None if pd.isna(r.months_to_la_nina) else int(r.months_to_la_nina),
        pdo_w=None if pd.isna(r.pdo_next_winter) else r.pdo_next_winter, base=round(base),
        y0=g(y1-1), r1=g(y1), r2=g(y1+1), r3=g(y1+2), t1=None if y1 not in caS.index else round(caS[y1]), t2=None if y1+1 not in caS.index else round(caS[y1+1]),
        north=int(s.north[y1]) if y1 in s.index else None, south=int(s.south[y1]) if y1 in s.index else None))
# ---- 5. survey indices
def cc(path,col,name):
    d=pd.read_csv(path,skiprows=[1]); d=d[d.iloc[:,2].str.lower()==name.lower()]
    return [dict(y=int(t[:4]), v=round(float(v),3)) for t,v in zip(d.time,d[col]) if not pd.isna(v)]
rreas=cc(f"{W}/dl2/fbc.csv","mean_cpue","Market Squid")
larv=cc(f"{W}/dl2/fbs.csv","relative_abundance","market squid")
north=cc(f"{W}/dl2/fbn.csv","mean_density","Market squid")
# CalCOFI paralarvae, manta (surface) tows Jan-May, lines 76.7-93.3: share of tows with squid, mean per 100 m3
tw=pd.read_csv(f"{W}/dl2/calcofi_tows.csv",skiprows=[1]); sq=pd.read_csv(f"{W}/dl2/calcofi_squid.csv",skiprows=[1])
for d in (tw,sq):
    d["yr"]=d.time.str[:4].astype(int); d["mo"]=d.time.str[5:7].astype(int)
core=lambda d: d[(d.tow_type=="MT")&(d.mo<=5)&(d.line>=76.6)&(d.line<=93.4)]
tw_c=core(tw); sq_c=core(sq).copy()
sq_c["dens"]=sq_c.invert_count/sq_c.proportion_sorted/sq_c.volume_sampled*100
key=["cruise","line","station"]
pos=sq_c.groupby(key+["yr"],as_index=False).dens.sum()
cal=[]
for y,g in tw_c.groupby("yr"):
    n=len(g.drop_duplicates(key)); p=pos[pos.yr==y]
    if n>=25: cal.append(dict(y=int(y), tows=int(n), share=round(100*len(p)/n,1), mean=round(float(p.dens.sum()/n),2)))
# ---- 6. seasons (CDFW status report, thousand short tons) and a few facts
seasons={2000:124.4,2001:102.9,2002:47.0,2003:60.5,2004:56.6,2005:82.1,2006:38.4,2007:50.6,2008:40.1,2009:93.6,2010:133.6,2011:134.9,2012:106.1,2013:115.1,
 2014:114.6,2015:40.6,2016:42.4,2017:73.7,2018:34.2,2019:15.2,2020:20.8,2021:62.9,2022:56.3,2023:29.8,2024:63.2,2025:84.5}
wk=open(f"{W}/dl2/wksst.txt").read().strip().splitlines()[-1].split()
roni=pd.read_csv(f"{W}/dl2/roni.txt",sep=r"\s+").iloc[-1]; oni=pd.read_csv(f"{W}/dl2/oni.txt",sep=r"\s+").iloc[-1]
pl=pdo[pdo.year==2026].iloc[-1]
out=dict(annual=[dict(y=int(r.year),t=round(r.short_tons)) for r in ca.itertuples()],
  oregon=[dict(y=int(r.year),t=round(r.short_tons)) for r in orr.itertuples()],
  seasons=[dict(y=k,t=v) for k,v in seasons.items()], north_south=[dict(y=int(r.start_year),n=int(r.north),s=int(r.south)) for r in se.itertuples() if r.start_year>=1980],
  episodes=eps, paths=paths, now=now, rates=R.to_dict("records"), gergis=GR.to_dict("records"), linger=linger, events=ev,
  rreas=rreas, larval=larv, north_idx=north, calcofi=cal,
  facts=dict(week=wk[0], n12_week=float(wk[1][-3:]) if False else None, oni_last=f"{oni.SEAS} {int(oni.YR)}", oni=float(oni.ANOM), roni=float(roni.ANOM),
             pdo_month=int(pl.month), pdo=float(pl.v), base=round((caS[2024]+caS[2025])/2)))
json.dump(out,open(f"{W}/long/page_data.json","w"),separators=(",",":"))
print("bytes",len(json.dumps(out,separators=(',',':'))))
E=pd.DataFrame(ev); pd.set_option("display.width",220)
print(E[["y1","peak","n12","timing","months","pdo_w","base","y0","r1","r2","r3","north","south"]].to_string())
print("linger",linger); print("weekly line:",wk)
print("rreas",[(d["y"],round(d["v"],2)) for d in rreas if d["y"] in (1997,1998,1999,2000,2014,2015,2016,2017,2018,2023,2024,2025)])
print("larval",[(d["y"],round(d["v"],2)) for d in larv if d["y"] in (1997,1998,1999,2000,2015,2016,2017,2018,2023,2024,2025)])
print("calcofi",[(d["y"],d["share"],d["mean"]) for d in cal])
