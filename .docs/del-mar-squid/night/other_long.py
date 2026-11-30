"""The other fisheries beside squid, taken back to 1955. 1955-1980 from the CDFW landings long list (NOAA ERDDAP erdCAMarCatLM, pounds by month),
1981-2025 as already on the page (PacFIN and CDFW). Year-to-year links with squid at leads and lags, by era, and how often the two moved the same way."""
import json, numpy as np, pandas as pd
W="/home/claude/work"
lm=pd.read_csv(f"{W}/night/dl/lm_annual.csv",index_col=0); lm.index=lm.index.astype(int)
X=json.load(open(f"{W}/long/extra.json")); D=json.load(open(f"{W}/long/page_data.json"))
KEYS=["sardine","anchovy","mackerel","lobster","rock crab","urchin","sea cucumber"]
new={r["y"]:r for r in X["other"] if r["y"]>=1981}
# 2025 from CDFW's final monthly table (the same figures build.py carried before this script took over the series)
new[2025]=dict(y=2025,sardine=1161,anchovy=1692,mackerel=1754,lobster=544,**{"rock crab":658,"urchin":1302,"sea cucumber":43})
rows=[dict(y=y,**{k:int(lm.loc[y,k]) for k in KEYS}) for y in range(1955,1981)]+[new[y] for y in sorted(new)]
O=pd.DataFrame(rows).set_index("y"); sq=pd.Series({a["y"]:a["t"] for a in D["annual"]}); O["squid"]=sq.reindex(O.index)
# overlap check: the long list against the page's figures, 1981-2002
ov=pd.DataFrame({k:(lm.loc[1981:2002,k]/pd.Series({y:new[y][k] for y in range(1981,2003)})-1).abs().max() for k in KEYS if k!="sea cucumber"},index=["max gap"]).round(3)
print(ov.to_string()); print("squid, long list vs page 1955-1980 max gap: %.3f"%((lm.loc[1955:1980,"squid"]/sq.loc[1955:1980]-1).abs().max()))
# each fishery counts from the first year it landed 50 tons and kept going
START={k:int(next(y for y in O.index if O.loc[y,k]>=50 and (O.loc[y:y+4,k]>=20).all())) for k in KEYS}; print("counts from",START)
chg=lambda s: np.log(s.clip(lower=1)).diff()
def sp(a,b):
    d=pd.concat([a,b],axis=1).dropna()
    if len(d)<10: return None,len(d)
    r=d.rank(); return round(float(np.corrcoef(r.iloc[:,0],r.iloc[:,1])[0,1]),2),len(d)
BOUND={"squid":set(range(2010,2015)),"sardine":set(range(1967,2000))|set(range(2015,2027)),"mackerel":set(range(1970,1978))}
def link(k,lag,years=None,drop_bound=False):
    a=chg(O[k].where(O.index>=START[k])).shift(-lag); b=chg(O.squid)
    if years is not None: a=a[a.index.isin(years)]; b=b[b.index.isin(years)]
    if drop_bound:
        bad=set(BOUND["squid"]); kb=BOUND.get(k,set()); bad|={y-lag for y in kb}|{y-lag+1 for y in kb}
        a=a[~a.index.isin(bad)]; b=b[~b.index.isin(bad)]
    return sp(a,b)
corr=[]
for k in KEYS:
    r=dict(species=k,start=START[k])
    for lag in (-2,-1,0,1):
        v,n=link(k,lag); r[f"l{lag}"]=v; r["n"]=n
    best=max((-1,0,1),key=lambda L: abs(r[f"l{L}"] or 0)); r["best"]=best
    r["early"],r["n_early"]=link(k,best,range(1956,1981)); r["late"],r["n_late"]=link(k,best,range(1981,2026)); r["free"],r["n_free"]=link(k,best,drop_bound=True)
    a=chg(O[k].where(O.index>=START[k])).shift(-best); b=chg(O.squid); d=pd.concat([a,b],axis=1).dropna(); d=d[(d.iloc[:,0]!=0)&(d.iloc[:,1]!=0)]
    same=int((np.sign(d.iloc[:,0])==np.sign(d.iloc[:,1])).sum()); r["same"],r["of"]=same,len(d)
    # the big squid moves: squid down by a third or more, up by half or more
    dn=d[d.iloc[:,1]<=np.log(2/3)]; up=d[d.iloc[:,1]>=np.log(1.5)]
    r["dn_n"],r["dn_up"]=len(dn),int((dn.iloc[:,0]>0).sum()); r["up_n"],r["up_up"]=len(up),int((up.iloc[:,0]>0).sum())
    r["dn_med"]=round(float(100*(np.exp(dn.iloc[:,0].median())-1)),0); r["up_med"]=round(float(100*(np.exp(up.iloc[:,0].median())-1)),0)
    r["pts"]=[dict(y=int(y),a=round(float(v[0]),3),b=round(float(v[1]),3)) for y,v in zip(d.index,d.values)]
    corr.append(r)
# the links that stood on the page before, on 1981-2024, for the lines that still quote them
def old(k,lag,keep=lambda y: True):
    a=chg(O[k]).shift(-lag); b=chg(O.squid); yrs=[y for y in range(1982,2025) if 1982<=y+lag<=2024 and keep(y)]
    return sp(a.reindex(yrs),b.reindex(yrs))
era=dict(lob_ahead_8124=old("lobster",-1)[0],crab_ahead_8124=old("rock crab",-1)[0],crab_ahead_to2004=old("rock crab",-1,lambda y:y<2005)[0],crab_ahead_from2005=old("rock crab",-1,lambda y:y>=2005)[0],
         lob_ahead_early=link("lobster",-1,range(1956,1981))[0],crab_ahead_early=link("rock crab",-1,range(1958,1981))[0],lob_ahead_all=link("lobster",-1)[0],crab_ahead_all=link("rock crab",-1)[0])
print(era)
pd.set_option("display.width",250)
print(pd.DataFrame([{k:v for k,v in r.items() if k!="pts"} for r in corr]).to_string())
json.dump(dict(rows=rows,corr=corr,start=START,era=era),open(f"{W}/long/other_long.json","w"),separators=(",",":"))
