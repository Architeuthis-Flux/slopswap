"""Squid landings by port area, California and Oregon, 1981-2025, in short tons, and where the catch sat in the years this page uses as guides.
1981-2020: PacFIN port groups. 2021-2025 California: CDFW's data explorer, monthly landings by port area (read 30 Nov 2026); a year's total for an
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
N=json.load(open(f"{W}/long/night.json"))
N["areas"]=dict(keys=KEYS,names=NAME,north=NORTH,rows=rows,scen=scen,estimated=est,
  pos={"OR":[44.63,-124.06],"EU":[40.80,-124.17],"FB":[39.44,-123.81],"BB":[38.33,-123.05],"SF":[37.62,-122.50],"MON":[36.80,-121.80],"MB":[35.37,-120.86],"SB":[34.27,-119.28],"LA":[33.72,-118.27],"SD":[32.71,-117.20]})
json.dump(N,open(f"{W}/long/night.json","w"))
