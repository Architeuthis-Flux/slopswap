"""Squid landings by port area, California and Oregon, 1981-2025, in short tons, and where the catch sat in the years this page uses as guides.
1981-2004: PacFIN port groups. 2005-2021 California: the state's own public table by port area (long/state_public_2005_2021.json, written by
state_public.py), which shows more than PacFIN's port groups do. A cell the state withholds stays empty, unless it is the only one withheld
that year: then it takes what the statewide total leaves, as for 2022-2025. 2022-2025 California: CDFW's data explorer, monthly landings by port area (read 30 Nov 2026); a year's total for an
area is CDFW's own, and where CDFW withholds it the area takes what the statewide total leaves. Oregon 2021-2025: the state's landed volume."""
import json, pandas as pd
W="/home/claude/work"; ST=1.10231
p=pd.read_csv(f"{W}/data/pacfin_annual_port_mt.csv").set_index("year").fillna(0)*ST
D=json.load(open(f"{W}/long/page_data.json")); sq={a["y"]:a["t"] for a in D["annual"]}
KEYS=["OR","EU","FB","BB","SF","MON","MB","SB","LA","SD"]
NAME={"OR":"Oregon","EU":"Eureka","FB":"Fort Bragg","BB":"Bodega Bay","SF":"San Francisco","MON":"Monterey","MB":"Morro Bay","SB":"Santa Barbara","LA":"Los Angeles","SD":"San Diego"}
rows=[]
for y in range(1981,2021):
    r=p.loc[y]; rows.append(dict(y=y,OR=r.BRA+r.CBA+r.NPA+r.CLO+r.TLA+r.OR1+r.OR4,EU=r.ERA+r.CCA,FB=r.BGA,BB=r.BDA,SF=r.SFA,MON=r.MNA,MB=r.MRA,SB=r.SBA,LA=r.LAA,SD=r.SDA+r.CA2))
LB={2021:dict(MON=41261656,SF=None,FB=41,MB=0,SB=35205581,LA=16687472,SD=0),
    2022:dict(MON=6195265,SF=15817,FB=9,MB=150438,SB=102648630,LA=32238473,SD=258),
    2023:dict(MON=715067,SF=0,MB=184328,SB=19417186,LA=None,SD=639244),
    2024:dict(MON=3298762,MB=306659,SB=77285930,LA=None,SD=1043084),
    2025:dict(MON=10748412,SF=3684660,MB=126093,SB=78319686,LA=None,SD=1398756)}
TOT={2021:None,2022:141250000,2023:52272252,2024:126430906,2025:174231738}
ORE={2021:7838/2,2022:5521/2,2023:0,2024:407/2,2025:1298/2}      # Oregon landed volume, thousand pounds -> short tons
est={}
for y,a in LB.items():
    tot=TOT[y] or sq[y]*2000; known=sum(v for v in a.values() if v is not None); miss=[k for k,v in a.items() if v is None]
    r=dict(y=y,OR=ORE[y],EU=0,FB=0,BB=0,SF=0,MON=0,MB=0,SB=0,LA=0,SD=0)
    for k,v in a.items(): r[k]=(v if v is not None else max(0,tot-known))/2000
    est[y]=miss; rows.append(r); print(y,"statewide",round(tot/2000),"placed",round(known/2000),"left for",miss,round((tot-known)/2000))
# 2005-2021 California: the state's public table by port area
STATE={int(y):v for y,v in json.load(open(f"{W}/long/state_public_2005_2021.json"))["years"].items()}
for r in rows:
    if r["y"] in STATE:
        v=STATE[r["y"]]; tot=(v["total_lb"] or sq[r["y"]]*2000)/2000; held=[k for k,x in v["lb"].items() if x is None]; shown=sum(x for x in v["lb"].values() if x is not None)/2000
        for k,x in v["lb"].items(): r[k]=0 if x is None else x/2000
        est.pop(r["y"],None)
        if len(held)==1 and tot-shown>=0: r[held[0]]=tot-shown; est[r["y"]]=held
        print("state",r["y"],"shown",round(shown),"of",round(tot),"| withheld:",held,"->",("placed "+str(round(tot-shown))) if len(held)==1 and tot-shown>=0 else ("left out "+str(round(tot-shown))))
oreg={r["y"]:r["t"] for r in D["oregon"]}       # the page's Oregon series (the state's own figures) wherever it has a year
for r in rows:
    if r["y"] in oreg: r["OR"]=oreg[r["y"]]
rows=[{k:(int(round(v)) if k!="y" else v) for k,v in r.items()} for r in rows]
A=pd.DataFrame(rows).set_index("y")
chk=pd.DataFrame({"ports":A.drop(columns="OR").sum(axis=1),"state":pd.Series(sq)}).dropna(); chk["gap"]=(chk.ports/chk.state-1).round(3)
print("largest gaps between the port areas and the statewide total:",chk.gap.abs().sort_values(ascending=False).head(5).to_dict())
NORTH=["OR","EU","FB","BB","SF","MON","MB"]
def shares(years):
    t=A.loc[years].sum(); return {k:round(float(t[k]/t.sum()),4) for k in KEYS}
scen={"w98":dict(label="A wipe-out like 1998",years=[1998]),"w83":dict(label="A wipe-out like 1983 and 1984",years=[1983,1984]),"p16":dict(label="A poor year like 2016",years=[2016]),
      "o24":dict(label="An ordinary year like 2024",years=[2024]),"r99":dict(label="A rebound like 1999",years=[1999]),"s17":dict(label="A year like 2017",years=[2017])}
for k,s in scen.items(): s["share"]=shares(s["years"]); s["north"]=round(sum(s["share"][a] for a in NORTH),3); print(k,s["years"],"north of Point Conception incl. Oregon:",s["north"],{a:round(v,3) for a,v in s["share"].items() if v>=.005})
pd.set_option("display.width",220); print(A.loc[[1983,1984,1985,1992,1998,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025]].to_string())
print("north (incl. Oregon) tons, best years:",A[NORTH].sum(axis=1).sort_values(ascending=False).head(6).to_dict()); print("Oregon best:",A.OR.sort_values(ascending=False).head(6).to_dict(), "north of Monterey in California (SF+BB+FB+EU) best:",A[["SF","BB","FB","EU"]].sum(axis=1).sort_values(ascending=False).head(6).to_dict())
nt=A[NORTH].sum(axis=1); print("north incl. Oregon in guide years:",{y:int(nt[y]) for y in (1983,1984,1998,2010,2016,2024,2014)},"| Oregon >= 2000 t:",A.OR[A.OR>=2000].to_dict(),"| 1984 largest California area:",A.loc[1984].drop("OR").idxmax(),int(A.loc[1984].drop("OR").max()))
# ---- for the estimates by region: of each California ton, how much sat north of Point Conception in the guide years, and Oregon's tons per California ton
CAN=["EU","FB","BB","SF","MON","MB"]; CAS=["SB","LA","SD"]
def reg(years):
    t=A.loc[years].sum(); ca=float(t[CAN+CAS].sum()); return dict(north=round(float(t[CAN].sum())/ca,4),south=round(float(t[CAS].sum())/ca,4),orper=round(float(t["OR"])/ca,4),years=years)
sub={"w98":reg([1998]),"w83":reg([1983,1984]),"p16":reg([2016]),"o24":reg([2024]),"l84":reg([1984]),"r99":reg([1999]),"s17":reg([2017]),"ord":reg([2021,2022,2023,2024,2025])}
sub["a25"]=reg([2025])
recent=[int(A.OR[y]) for y in range(2021,2026)]; sub["or_recent"]=dict(years=[2021,2025],tons=recent,median=int(sorted(recent)[2]))
# ---- Oregon's rule: since its directed fishery began (2016), Oregon's tons against the share of California's catch landed north of Point Conception
import numpy as np
FY=list(range(2016,2026)); can=np.array([float(A.loc[y,CAN].sum()) for y in FY]); cat=np.array([float(A.loc[y,CAN+CAS].sum()) for y in FY]); orr=np.array([float(A.OR[y]) for y in FY]); sh=can/cat
b,a=np.polyfit(sh,orr,1); res=orr-(a+b*sh); r=float(np.corrcoef(sh,orr)[0,1])
def loo(f):
    e=[]
    for i in range(len(FY)):
        m=np.ones(len(FY),bool); m[i]=False; e.append(abs(f(m,i)-orr[i]))
    return round(float(np.mean(e)))
def f_line(m,i):
    bb,aa=np.polyfit(sh[m],orr[m],1); return max(0,aa+bb*sh[i])
from scipy import stats as _st
sub["orfit"]=dict(sd=round(float(np.sqrt((res**2).sum()/(len(FY)-2)))),a=round(float(a),1),b=round(float(b),1),r=round(r,3),r2=round(r*r,3),n=len(FY),years=[FY[0],FY[-1]],floor=int(cat.min()),floor_year=int(FY[int(cat.argmin())]),
    res=[round(float(x)) for x in res],pts=[dict(y=y,sh=round(float(s_),4),orr=int(o),ca=int(c)) for y,s_,o,c in zip(FY,sh,orr,cat)],
    loo=dict(line=loo(f_line),ratio=loo(lambda m,i: orr[m].sum()/can[m].sum()*can[i]),mean=loo(lambda m,i: orr[m].mean())),
    r_north=round(float(np.corrcoef(can,orr)[0,1]),2),r_south=round(float(np.corrcoef(cat-can,orr)[0,1]),2),r_total=round(float(np.corrcoef(cat,orr)[0,1]),2),
    rs=round(float(_st.spearmanr(sh,orr)[0]),2),p=round(float(_st.pearsonr(sh,orr)[1]),4),
    early=[dict(y=y,sh=round(float(A.loc[y,CAN].sum()/A.loc[y,CAN+CAS].sum()),4),orr=int(A.OR[y]),ca=int(A.loc[y,CAN+CAS].sum())) for y in (1983,1984,1985,1998)])
print("orfit:",{k:v for k,v in sub["orfit"].items() if k not in ("pts",)})
print("regions:",{k:{q:v[q] for q in ("north","south","orper")} for k,v in sub.items() if "north" in v})
# north and south by season (April-March): CDFW's split to 2023-24, then this page's two estimates
ns=[dict(y=r["y"],n=r["n"],s=r["s"]) for r in D["north_south"]]+[dict(y=2024,n=round(63232*.03),s=round(63232*.97),est=True),dict(y=2025,n=round(84513*.09),s=round(84513*.91),est=True)]
N=json.load(open(f"{W}/long/night.json"))
N["areas"]=dict(sub=sub,seasons=ns,keys=KEYS,names=NAME,north=NORTH,rows=rows,scen=scen,estimated=est,
  pos={"OR":[44.63,-124.06],"EU":[40.80,-124.17],"FB":[39.44,-123.81],"BB":[38.33,-123.05],"SF":[37.62,-122.50],"MON":[36.80,-121.80],"MB":[35.37,-120.86],"SB":[34.27,-119.28],"LA":[33.72,-118.27],"SD":[32.71,-117.20]})
json.dump(N,open(f"{W}/long/night.json","w"))
