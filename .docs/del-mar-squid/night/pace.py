"""Night pass 1. Season-to-date pace at the end of November against what followed; PDO persistence; coverage of the model's ranges.
Writes long/night.json."""
import json, numpy as np, pandas as pd
W="/home/claude/work"
ST=1.10231
m=pd.read_csv(f"{W}/data/ca_monthly.csv")                       # metric tons by month, 1928-2021
mon={(int(r.year),int(r.month_num)):r.total*ST for r in m.itertuples()}
LB={2022:[21408673,12725803,None,1286414,2865268,3099017,4561635,3671456,518615,18908286,41219705,30977998],
    2023:[3154660,1403961,1090941,31526,302019,1848095,1598784,738149,338088,6676644,20046910,15042476],
    2024:[12806856,None,0,None,745239,3713946,9165457,4398528,2013058,12273072,38513883,42694679],
    2025:[10942905,1992936,None,921124,4261808,7148040,18205017,15362345,7378428,29943800,47208305,30857213]}
TOT={2022:70624*2000,2023:52272252,2024:126430906,2025:174231738}
for y,a in LB.items():
    miss=[i for i,v in enumerate(a) if v is None]; rest=TOT[y]-sum(v for v in a if v is not None)
    for i in miss: a[i]=max(0,rest)/len(miss)                     # withheld months share what is left of the year's total (tiny)
    for i,v in enumerate(a): mon[(y,i+1)]=v/2000
D=json.load(open(f"{W}/long/page_data.json")); X=json.load(open(f"{W}/long/extra.json"))
ann={a["y"]:a["t"] for a in D["annual"]}
share={r["y"]:r["s"] for r in X["share"]}; capv={r["y"]:r["t"]*100/r["s"] for r in X["share"] if r["s"]>0}
chk=[(y, round(sum(mon[(y,k)] for k in range(1,13))), ann[y]) for y in (1983,1998,2010,2021,2023,2025)]
print("monthly sums vs annual:",chk)
strong={e["y1"]:e for e in D["episodes"] if e["peak"]>=1.5}
rows=[]
for y in range(1981,2026):
    todate=sum(mon[(y,k)] for k in range(4,12))                   # April..November of year y
    octnov=mon[(y,10)]+mon[(y,11)]
    rest=mon[(y,12)]+sum(mon.get((y+1,k),np.nan) for k in (1,2,3)) if y<2025 else np.nan
    nxt=ann.get(y+1)
    rows.append(dict(y=y,todate=round(todate),pace=round(100*todate/capv[y],1),octnov=round(octnov),rest=None if np.isnan(rest) else round(rest),
                     next=nxt,next_share=share.get(y+1),build=(y+1) in strong))
P=pd.DataFrame(rows).set_index("y")
now=dict(y=2026,todate=10170,pace=round(100*10170/X["cap_now"],1))
print("2026 pace through 25 Nov: %s tons, %.1f%% of a good year"%(now["todate"],now["pace"]))
print(P.sort_values("pace").head(8)[["todate","pace","next","next_share","build"]].to_string())
print("build-up years:"); print(P[P.build][["todate","pace","octnov","rest","next","next_share"]].to_string())
def sp(a,b):
    d=pd.concat([a,b],axis=1).dropna(); r=d.rank(); return round(float(np.corrcoef(r.iloc[:,0],r.iloc[:,1])[0,1]),2), len(d)
ok=P[P.next_share.notna()]
print("rank link, pace through Nov vs next calendar year share: all years",sp(ok.pace,ok.next_share),"| 2000 on",sp(ok.pace[ok.index>=2000],ok.next_share[ok.index>=2000]))
print("pace vs rest of season (Dec-Mar tons / cap):",sp(P.pace,(P.rest/pd.Series(capv)).reindex(P.index)*100))
low=ok[ok.pace<=25]; print("years with pace <= 25%:",[(int(y),r.pace,r.next_share) for y,r in low.iterrows()])
print("median next-year share after pace<=25: %.1f ; after pace>25: %.1f"%(low.next_share.median(), ok[ok.pace>25].next_share.median()))
# share of the calendar year landed in Jan-Mar, Apr-Sep, Oct-Dec (2005-2025)
q=[]
for y in range(2005,2026):
    t=ann[y]; q.append([sum(mon[(y,k)] for k in ks)/t for ks in ((1,2,3),(4,5,6,7,8,9),(10,11,12))])
print("share of a calendar year landed Jan-Mar / Apr-Sep / Oct-Dec, 2005-25 median:",[round(float(v),2) for v in np.median(np.array(q),axis=0)])
# ---- PDO persistence: peak winter (DJF of y1) to the next winter (Nov-Mar after), all El Ninos since 1900 and strong ones
p=pd.read_csv(f"{W}/long/pdo_monthly.csv"); pm={(int(r.year),int(r.month)):r.v for r in p.itertuples()}
def djf(y): return np.mean([pm[(y-1,12)],pm[(y,1)],pm[(y,2)]])
ep=[e for e in D["episodes"] if e["y1"]>=1900 and e.get("pdo_w") is not None]
a=pd.Series({e["y1"]:djf(e["y1"]) for e in ep}); b=pd.Series({e["y1"]:e["pdo_w"] for e in ep})
print("PDO peak winter vs next winter: all El Ninos since 1900",sp(a,b)," strong",sp(a[[e["y1"] for e in ep if e["peak"]>=1.5]],b[[e["y1"] for e in ep if e["peak"]>=1.5]]))
cool=[e for e in ep if djf(e["y1"])<=-0.5]; warm=[e for e in ep if djf(e["y1"])>=0.5]; mid=[e for e in ep if -0.5<djf(e["y1"])<0.5]
f=lambda g: (sum(1 for e in g if e["pdo_w"]>=0.25), len(g))
print("lingered warm next winter (pdo_w>=0.25): cool at peak",f(cool),"neutral",f(mid),"warm at peak",f(warm))
print("cool-at-peak events:",[(e["y1"],round(djf(e["y1"]),2),e["pdo_w"],e["strength"]) for e in cool])
# autumn PDO (Sep-Nov of y1-1, i.e. as known in late November) vs next winter
def son(y): return np.mean([pm[(y-1,9)],pm[(y-1,10)],pm[(y-1,11)]])
a2=pd.Series({e["y1"]:son(e["y1"]) for e in ep}); print("PDO Sep-Nov before the peak vs the winter after:",sp(a2,b))
cool2=[e for e in ep if son(e["y1"])<=-1.0]; print("Sep-Nov PDO <= -1.0 before the peak:",[(e["y1"],round(son(e["y1"]),2),e["pdo_w"]) for e in cool2], f(cool2))
print("this event: Aug/Sep/Oct 2026 PDO",[pm[(2026,k)] for k in (8,9,10)])
out=dict(pace=[dict(y=int(y),**{k:(None if (isinstance(v,float) and np.isnan(v)) else (bool(v) if isinstance(v,(bool,np.bool_)) else (float(v) if isinstance(v,(float,np.floating)) else int(v)))) for k,v in r.items()}) for y,r in P.iterrows()],
         now=now, pdo_persist=[dict(y=int(e["y1"]),peak=round(float(djf(e["y1"])),2),son=round(float(son(e["y1"])),2),after=e["pdo_w"],strong=e["peak"]>=1.5) for e in ep])
# every winter since 1900, not only the El Nino ones: the pattern in December-February and in the November-March after it
nino={e["y1"]:e for e in D["episodes"]}
def nm(y): return np.mean([pm[(y,11)],pm[(y,12)],pm[(y+1,1)],pm[(y+1,2)],pm[(y+1,3)]])
out["pdo_all"]=[dict(y=y,peak=round(float(djf(y)),2),after=round(float(nm(y)),2),nino=y in nino,strong=bool(y in nino and nino[y]["peak"]>=1.5)) for y in range(1900,2026) if (y+1,3) in pm]
pa=pd.DataFrame(out["pdo_all"]); out["pdo_all_link"]=dict(all=sp(pa.peak,pa.after)[0],nino=sp(pa.peak[pa.nino],pa.after[pa.nino])[0],n=len(pa)); print("all winters since 1900: n",len(pa),"rank link peak vs after",sp(pa.peak,pa.after),"| El Nino winters",sp(pa.peak[pa.nino],pa.after[pa.nino]))
# this script writes its own keys and leaves the rest of the file alone
try: NJ=json.load(open(f"{W}/long/night.json"))
except Exception: NJ={}
NJ.update(out); json.dump(NJ,open(f"{W}/long/night.json","w"),separators=(",",":"))
