"""Night pass 3. Sea-surface temperature off the Channel Islands grounds and off Monterey Bay, NOAA OISST v2.1 (daily, every 5th day),
1981-2026, as departures from each box's own 1991-2020 monthly normal. Against next year's squid catch. Appends to long/night.json."""
import json, numpy as np, pandas as pd
W="/home/claude/work"
def box(f):
    d=pd.read_csv(f"{W}/night/dl/{f}",skiprows=[1],usecols=["time","anom"]).dropna()
    d["t"]=pd.to_datetime(d.time); s=d.groupby("t").anom.mean()
    m=s.groupby([s.index.year,s.index.month]).mean(); m.index.names=["y","m"]; m=m.reset_index()
    clim=m[(m.y>=1991)&(m.y<=2020)].groupby("m").anom.mean()
    m["a"]=m.anom-m.m.map(clim); return m, s
S,sd=box("south.csv"); N,nd=box("north.csv")
# 2026 from July on is re-read day by day, so October is a whole month and November runs to the 14th
def daily(f,M):
    d=pd.read_csv(f"{W}/night/dl/{f}",skiprows=[1],usecols=["time","anom"]).dropna(); d["t"]=pd.to_datetime(d.time); s=d.groupby("t").anom.mean()
    clim=M[(M.y>=1991)&(M.y<=2020)].groupby("m").anom.mean(); m=s.groupby(s.index.month).mean()
    for k,v in m.items(): M.loc[(M.y==2026)&(M.m==k),["anom","a"]]=[v,v-clim[k]]
    return s
sd26=daily("south26.csv",S); nd26=daily("north26.csv",N)
print("2026 by month, south:",S[(S.y==2026)&(S.m>=7)].a.round(2).tolist(),"north:",N[(N.y==2026)&(N.m>=7)].a.round(2).tolist(),"| last day",sd26.index[-1].date(),"days in Nov",int((sd26.index.month==11).sum()))
print("last days:", sd.index[-1].date(), "south %.2f"%(sd.iloc[-1]), "north %.2f"%(nd.iloc[-1]), "(OISST's own base); Nov 2026 so far (1991-2020 base): south %.2f north %.2f"%(S[(S.y==2026)&(S.m==11)].a.iloc[0],N[(N.y==2026)&(N.m==11)].a.iloc[0]))
get=lambda M,y,ms: float(M[(M.y==y)&(M.m.isin(ms))].a.mean()) if len(M[(M.y==y)&(M.m.isin(ms))]) else np.nan
X=json.load(open(f"{W}/long/extra.json")); share={r["y"]:r["s"] for r in X["share"]}
rows=[]
for y in range(1981,2027):
    r=dict(y=y, s_on=get(S,y,[10,11]), n_on=get(N,y,[10,11]), s_so=get(S,y,[9,10,11]),
           s_djf=np.nanmean([get(S,y,[12]),get(S,y+1,[1]),get(S,y+1,[2])]) if y<2026 else np.nan,
           n_djf=np.nanmean([get(N,y,[12]),get(N,y+1,[1]),get(N,y+1,[2])]) if y<2026 else np.nan,
           n_amj=get(N,y+1,[4,5,6]) if y<2026 else np.nan, s_ond1=get(S,y+1,[10,11,12]) if y<2026 else np.nan, nxt=share.get(y+1))
    rows.append(r)
R=pd.DataFrame(rows).set_index("y").round(2)
pd.set_option("display.width",220)
print(R.loc[[1982,1986,1987,1991,1994,1997,2002,2009,2014,2015,2018,2023,2025,2026]].to_string())
sp=lambda a,b: (lambda d: (round(float(np.corrcoef(d.iloc[:,0].rank(),d.iloc[:,1].rank())[0,1]),2),len(d)))(pd.concat([a,b],axis=1).dropna())
for k in ("s_on","n_on","s_djf","n_djf","n_amj","s_ond1"): print("rank link",k,"vs next year's share:",sp(R[k],R.nxt))
print("warmest Oct-Nov south:",R.s_on.sort_values(ascending=False).head(8).to_dict())
print("warmest Oct-Nov north:",R.n_on.sort_values(ascending=False).head(8).to_dict())
print("warmest Dec-Feb south:",R.s_djf.sort_values(ascending=False).head(8).to_dict())
print("warmest Dec-Feb north:",R.n_djf.sort_values(ascending=False).head(8).to_dict())
print("warmest Apr-Jun north (year after):",R.n_amj.sort_values(ascending=False).head(8).to_dict())
# next year's share after the warmest winters
for k,th in (("s_djf",1.0),("n_djf",1.0),("s_on",1.0)):
    w=R[R[k]>=th]; c=R[R[k]<th]; print(k,">=",th,": n",len(w.nxt.dropna()),"median next share",w.nxt.median(),"| below: n",len(c.nxt.dropna()),"median",c.nxt.median(), "| years",{int(y):(float(v),float(n)) for y,v,n in zip(w.index,w[k],w.nxt)})
# monthly departures through each strong El Nino: Jul of the build-up year to Dec of the year after
for y in (1982,1997,2015,2023,2026):
    print(y,"south",[None if np.isnan(v) else round(v,1) for v in [get(S,y+(k>12),[k if k<=12 else k-12]) for k in range(7,25)]])
    print(y,"north",[None if np.isnan(v) else round(v,1) for v in [get(N,y+(k>12),[k if k<=12 else k-12]) for k in range(7,25)]])
NJ=json.load(open(f"{W}/long/night.json"))
NJ["coast"]=[dict(y=int(y),s_on=None if np.isnan(r.s_on) else float(r.s_on),n_on=None if np.isnan(r.n_on) else float(r.n_on),s_djf=None if np.isnan(r.s_djf) else float(r.s_djf),
                  n_djf=None if np.isnan(r.n_djf) else float(r.n_djf),nxt=None if r.nxt is None or (isinstance(r.nxt,float) and np.isnan(r.nxt)) else float(r.nxt)) for y,r in R.iterrows()]
NJ["coast_paths"]={str(y):{"south":[None if np.isnan(v) else round(v,2) for v in [get(S,y+(k>12),[k if k<=12 else k-12]) for k in range(7,25)]],
                           "north":[None if np.isnan(v) else round(v,2) for v in [get(N,y+(k>12),[k if k<=12 else k-12]) for k in range(7,25)]]} for y in range(1981,2027)}   # every year, for the box that shows them all
NJ["coast_through"]=str(sd26.index[-1].date())
NJ["coast_mon"]={"south":{int(r.m):round(float(r.a),2) for r in S[(S.y==2026)&(S.m>=7)].itertuples()},"north":{int(r.m):round(float(r.a),2) for r in N[(N.y==2026)&(N.m>=7)].itertuples()}}
NJ["coast_link"]={k:sp(R[k],R.nxt)[0] for k in ("s_on","n_on","s_djf","n_djf")}
json.dump(NJ,open(f"{W}/long/night.json","w"))
