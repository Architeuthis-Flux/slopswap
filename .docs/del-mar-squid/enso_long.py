"""Long record of El Nino -> La Nina swings, 1854-2026.
Builds an ONI-style seasonal Nino 3.4 index from ERSSTv5 (1854+) and HadISST1 (1870+) monthly anomalies,
each re-based on a sliding 30-year climate (as NOAA CPC does for the ONI), then lists every El Nino episode,
how it ended, and when the index first reached La Nina territory. Also reads the Gergis & Fowler (2009)
proxy/documentary event list (1525-2002) for a rougher, much longer count.
Usage: python3 enso_long.py <download_dir> <out_dir>"""
import sys, re, json, numpy as np, pandas as pd
DL, OUT = sys.argv[1], sys.argv[2]
SEAS = ["DJF","JFM","FMA","MAM","AMJ","MJJ","JJA","JAS","ASO","SON","OND","NDJ"]

def knmi(path):
    rows=[]
    for ln in open(path):
        if ln.startswith("#") or not ln.strip(): continue
        a=ln.split(); t=float(a[0]); v=float(a[1])
        y=int(t); m=int(round((t-y)*12))+1
        if abs(v)<50: rows.append((y,m,v))
    return pd.DataFrame(rows,columns=["year","month","v"])

def psl(path):
    rows=[]
    for ln in open(path).read().splitlines()[1:]:
        a=ln.split()
        if len(a)!=13: continue
        try: y=int(a[0])
        except ValueError: continue
        for m,x in enumerate(a[1:],1):
            x=float(x)
            if x>-90: rows.append((y,m,x))
    return pd.DataFrame(rows,columns=["year","month","v"])

def rebase(df):
    """Subtract a 30-year climate centred on each 5-year block (first/last blocks reuse the nearest full window)."""
    df=df.copy(); y0,y1=df.year.min(),df.year.max(); last_full=2020
    out=[]
    for y,g in df.groupby("year"):
        b=(y//5)*5; lo=b-14; hi=b+15
        if lo<y0: lo,hi=y0,y0+29
        if hi>last_full: lo,hi=last_full-29,last_full
        clim=df[(df.year>=lo)&(df.year<=hi)].groupby("month").v.mean()
        out.append(g.assign(a=g.v-g.month.map(clim)))
    return pd.concat(out)

def seasonal(df):
    d=df.sort_values(["year","month"]).reset_index(drop=True)
    d["s"]=d.a.rolling(3,center=True).mean()       # centred 3-month mean; row = centre month
    d["season"]=d.month.map(lambda m: SEAS[m-1])
    d["t"]=d.year*12+d.month-1
    return d.dropna(subset=["s"])

def episodes(d, thr=0.5, minlen=5):
    """Runs of >= minlen consecutive overlapping seasons at or above +thr."""
    eps=[]; run=[]
    for _,r in d.iterrows():
        if r.s>=thr: run.append(r)
        else:
            if len(run)>=minlen: eps.append(pd.DataFrame(run))
            run=[]
    if len(run)>=minlen: eps.append(pd.DataFrame(run))
    return eps

def swing_table(d, n12=None, pdo=None, label=""):
    S=d.set_index("t").s
    rows=[]
    for e in episodes(d):
        pk=e.loc[e.s.idxmax()]; end=e.iloc[-1]; start=e.iloc[0]
        # final winter peak: highest season in the last 9 seasons of the episode
        tail=e.iloc[-9:]; fpk=tail.loc[tail.s.idxmax()]
        y1=int(end.year)                                   # decay year = calendar year the episode ended
        if end.month>=10: y1+=1                            # an episode ending Oct-Dec decays into the next year
        def at(year,month): return S.get(year*12+month-1,np.nan)
        after=d[(d.t>end.t)]
        first=after[after.s<=-0.5]
        t_ln=int(first.t.iloc[0]) if len(first) else None
        # stop the search if another El Nino starts first
        nxt=after[after.s>=0.5]
        if t_ln is not None and len(nxt) and nxt.t.iloc[0]<t_ln and (t_ln-end.t)>30: t_ln=None
        jja=at(y1,7); son=at(y1,10); djf=at(y1+1,1); djf2=at(y1+2,1); jja2=at(y1+1,7)
        tJJA=y1*12+6; tDJF=(y1+1)*12+0
        if np.isnan(djf): timing="pending"
        elif t_ln is not None and t_ln<=tJJA: timing="t1"
        elif t_ln is not None and t_ln<=tDJF: timing="t2"
        else: timing="t3"
        rows.append(dict(source=label, start=f"{SEAS[int(start.month)-1]} {int(start.year)}", end=f"{SEAS[int(end.month)-1]} {int(end.year)}",
            decay_year=y1, seasons=len(e), peak=round(float(pk.s),2), peak_season=f"{SEAS[int(pk.month)-1]} {int(pk.year)}",
            final_peak=round(float(fpk.s),2),
            jja_decay=None if np.isnan(jja) else round(float(jja),2), son_decay=None if np.isnan(son) else round(float(son),2),
            djf_next=None if np.isnan(djf) else round(float(djf),2), jja_next=None if np.isnan(jja2) else round(float(jja2),2),
            djf_next2=None if np.isnan(djf2) else round(float(djf2),2),
            months_to_la_nina=None if t_ln is None else int(t_ln-end.t),
            la_nina_first=None if t_ln is None else f"{SEAS[(t_ln%12)]} {t_ln//12}",
            timing=timing))
    T=pd.DataFrame(rows)
    if n12 is not None:
        N=n12.set_index("t").s
        T["n12_djf"]=[None if np.isnan(N.get(y*12+0,np.nan)) else round(float(N.get(y*12+0)),2) for y in T.decay_year]
    if pdo is not None:
        P=pdo.set_index(["year","month"]).v
        def pm(y,months):
            v=[P.get((yy,mm),np.nan) for yy,mm in months]; v=[x for x in v if not np.isnan(x)]
            return round(float(np.mean(v)),2) if len(v)>=len(months)-1 and v else None
        T["pdo_peak_winter"]=[pm(y,[(y-1,11),(y-1,12),(y,1),(y,2),(y,3)]) for y in T.decay_year]
        T["pdo_decay_summer"]=[pm(y,[(y,5),(y,6),(y,7),(y,8),(y,9)]) for y in T.decay_year]
        T["pdo_next_winter"]=[pm(y,[(y,11),(y,12),(y+1,1),(y+1,2),(y+1,3)]) for y in T.decay_year]
        T["pdo_next_summer"]=[pm(y,[(y+1,5),(y+1,6),(y+1,7),(y+1,8),(y+1,9)]) for y in T.decay_year]
    return T

def strength(p): return "very strong" if p>=2.0 else "strong" if p>=1.5 else "moderate" if p>=1.0 else "weak"

# ---------------- instrumental series
er34=seasonal(rebase(knmi(f"{DL}/ersst_n34.dat"))); er12=seasonal(rebase(knmi(f"{DL}/ersst_n12.dat")))
had34=seasonal(rebase(psl(f"{DL}/psl_n34_long.dat"))); had12=seasonal(rebase(psl(f"{DL}/psl_n12_long.dat")))
pdo=[]
for ln in open(f"{DL}/pdo.dat").read().splitlines()[2:]:
    a=ln.split()
    if len(a)<13: continue
    for m,x in enumerate(a[1:13],1):
        x=float(x)
        if x<90: pdo.append((int(a[0]),m,x))
pdo=pd.DataFrame(pdo,columns=["year","month","v"])
oni=pd.read_csv(f"{DL}/oni.txt",sep=r"\s+")
oni["month"]=oni.SEAS.map({s:i+1 for i,s in enumerate(SEAS)}); oni["t"]=oni.YR*12+oni.month-1
chk=er34.merge(oni[["t","ANOM"]],on="t")
print("ERSST re-based index vs CPC ONI 1950+: r=%.3f, mean abs diff=%.2f, n=%d"%(np.corrcoef(chk.s,chk.ANOM)[0,1],(chk.s-chk.ANOM).abs().mean(),len(chk)))
chk2=had34.merge(er34[["t","s"]],on="t",suffixes=("_had","_er"))
for lo,hi in((1870,1899),(1900,1949),(1950,2025)):
    c=chk2[(chk2.year>=lo)&(chk2.year<=hi)]
    print(f"HadISST vs ERSST {lo}-{hi}: r={np.corrcoef(c.s_had,c.s_er)[0,1]:.2f}; sd ERSST={c.s_er.std():.2f} HadISST={c.s_had.std():.2f}")
for lo,hi in((1854,1869),):
    c=er34[(er34.year>=lo)&(er34.year<=hi)]; print(f"ERSST {lo}-{hi}: sd={c.s.std():.2f}")

TE=swing_table(er34,er12,pdo,"ERSSTv5"); TH=swing_table(had34,had12,pdo,"HadISST1")
TE["strength"]=TE.peak.map(strength); TH["strength"]=TH.peak.map(strength)
pd.set_option("display.width",250); pd.set_option("display.max_rows",200); pd.set_option("display.max_columns",30)
cols=["start","end","decay_year","peak","peak_season","strength","n12_djf","jja_decay","son_decay","djf_next","djf_next2","months_to_la_nina","timing","pdo_peak_winter","pdo_decay_summer","pdo_next_winter","pdo_next_summer"]
print("\n=== ERSSTv5 episodes"); print(TE[cols].to_string())
print("\n=== HadISST episodes"); print(TH[cols[:13]].to_string())

def rates(T,lab):
    out=[]
    for name,sel in (("All El Niños",T.peak>=0.5),("Moderate or stronger (peak ≥ 1.0)",T.peak>=1.0),("Strong or very strong (peak ≥ 1.5)",T.peak>=1.5),("Very strong (peak ≥ 2.0)",T.peak>=2.0)):
        for era,(lo,hi) in (("whole record",(1800,2100)),("before 1950",(1800,1949)),("1950 onward",(1950,2100))):
            g=T[sel&(T.decay_year>=lo)&(T.decay_year<=hi)&(T.timing!="pending")]
            n=len(g)
            if n==0: continue
            out.append(dict(source=lab,group=name,era=era,n=n,t1=int((g.timing=="t1").sum()),t2=int((g.timing=="t2").sum()),t3=int((g.timing=="t3").sum())))
    return pd.DataFrame(out)
R=pd.concat([rates(TE,"ERSSTv5"),rates(TH,"HadISST1")])
print("\n=== timing counts"); print(R.to_string())

# ---------------- Gergis & Fowler 2009 event list
txt=open(f"{DL}/gergis2.txt",encoding="latin-1").read()
i1=txt.index("El Ni",txt.index("DATA:")); i2=txt.index("2. Gergis");
def parse(block):
    ev={}
    for ln in block.splitlines():
        m=re.match(r"\s*(\d{4})\s+(\d+)/(\d+),\s+([\d.]+)\s+([\d.]+);?\s+(E|VS|S|M|W)\s*$",ln)
        if m: ev[int(m.group(1))]=m.group(6)
    return ev
EN=parse(txt[i1:i2]); LN=parse(txt[i2:])
print("\nGergis-Fowler: El Niño years",len(EN),"La Niña years",len(LN), min(EN),max(EN))
rank={"W":1,"M":2,"S":3,"VS":4,"E":5}
g=[]
for y in sorted(EN):
    if y+1 in EN: continue                      # only the final year of a run of El Niño years
    run=[yy for yy in range(y,y-8,-1) if yy in EN and all(k in EN for k in range(yy,y+1))]
    mx=max(rank[EN[k]] for k in run)
    g.append(dict(last_year=y,run_years=len(run),max_mag=[k for k,v in rank.items() if v==mx][0],
                  la_nina_next=(y+1 in LN), la_nina_within2=(y+1 in LN or y+2 in LN), next_mag=LN.get(y+1), el_nino_again_within2=(y+2 in EN)))
G=pd.DataFrame(g)
print(G.tail(25).to_string())
gr=[]
for name,sel in (("All El Niño runs",G.max_mag.isin(list(rank))),("Strong or stronger (S, VS, E)",G.max_mag.isin(["S","VS","E"])),("Very strong or extreme (VS, E)",G.max_mag.isin(["VS","E"]))):
    for era,(lo,hi) in (("1525–2002",(1500,2002)),("1525–1849",(1500,1849)),("1850–2002",(1850,2002))):
        x=G[sel&(G.last_year>=lo)&(G.last_year<=hi)&(G.last_year<=2000)]
        gr.append(dict(group=name,era=era,n=len(x),next_year=int(x.la_nina_next.sum()),within2=int(x.la_nina_within2.sum())))
GR=pd.DataFrame(gr); print(GR.to_string())

TE.to_csv(f"{OUT}/swings_ersst.csv",index=False); TH.to_csv(f"{OUT}/swings_hadisst.csv",index=False)
R.to_csv(f"{OUT}/swing_rates.csv",index=False); G.to_csv(f"{OUT}/gergis_runs.csv",index=False); GR.to_csv(f"{OUT}/gergis_rates.csv",index=False)
er34[["year","month","season","s"]].to_csv(f"{OUT}/idx_ersst_n34.csv",index=False); er12[["year","month","season","s"]].to_csv(f"{OUT}/idx_ersst_n12.csv",index=False)
had34[["year","month","season","s"]].to_csv(f"{OUT}/idx_had_n34.csv",index=False)
pdo.to_csv(f"{OUT}/pdo_monthly.csv",index=False)
