"""Does the squid catch follow how the lunar calendar lines up with the solar year? Three tests on California landings, 1955-2025,
as a share of a good year for the fleet of the day (the series the model is built on). Appends a short result to long/night.json."""
import json, math, numpy as np, pandas as pd, datetime as dt
W="/home/claude/work"
try:
    import ephem
    def age(d):   # days since the last new moon
        return float(ephem.Date(d)-ephem.previous_new_moon(d))
    def newmoons(a,b):
        o=[]; d=ephem.Date(a)
        while True:
            d=ephem.next_new_moon(d)
            if d>ephem.Date(b): break
            o.append(d); d=ephem.Date(d+1)
        return o
    SRC="ephem"
except Exception:
    SYN=29.530588861; J0=2451550.09766
    jd=lambda d:(dt.datetime(*map(int,d.split("/")))-dt.datetime(2000,1,1,12)).total_seconds()/86400+2451545.0
    def age(d): return (jd(d)-J0)%SYN
    def newmoons(a,b):
        ja,jb=jd(a),jd(b); k=math.ceil((ja-J0)/SYN); o=[]
        while J0+k*SYN<=jb: o.append(J0+k*SYN); k+=1
        return o
    SRC="mean lunation"
X=json.load(open(f"{W}/long/extra.json")); sh=pd.Series({r["y"]:r["s"] for r in X["share"]})
D=json.load(open(f"{W}/long/page_data.json"))
rng=np.random.default_rng(7)
def circ(theta,y,n=20000):
    """How much of the swing in y a once-around cycle in theta explains (R squared), and how often shuffled years do as well."""
    A=np.column_stack([np.ones(len(y)),np.cos(theta),np.sin(theta)])
    def r2(v):
        b=np.linalg.lstsq(A,v,rcond=None)[0]; res=v-A@b; return 1-res.var()/v.var()
    r=r2(y); p=float(np.mean([r2(rng.permutation(y))>=r for _ in range(n)])); return round(float(r),3),round(p,3)
ys=np.array(sh.index); y=np.log(sh.values.clip(1))          # log share: a wipe-out and a record both count
out={"source":SRC,"years":[int(ys[0]),int(ys[-1])]}
# 1. where the moon stands on 1 October (the start of the southern season): the lunar calendar against the solar year, a 19-year round
a=np.array([age(f"{yr}/10/1") for yr in ys]); out["age_oct1"]=circ(2*np.pi*a/29.530588861,y)
# 2. the 18.6-year swing in the moon's tilt, which changes the tides (last peak about March 2025)
out["nodal"]=circ(2*np.pi*(ys+0.75-2025.2)/18.613,y)
# 3. dark nights in the heart of the southern season: new moons from 1 October to 31 January, four or five
nm=np.array([len(newmoons(f"{yr}/10/1",f"{yr+1}/1/31")) for yr in ys]); se=pd.read_csv(f"{W}/data/cdfw_season_ns.csv").set_index("start_year").total
capy={r["y"]:r["t"]*100/r["s"] for r in X["share"] if r["s"]>0}
ss=pd.Series({yr:100*se[yr]/capy[yr] for yr in ys if yr in se.index and yr in capy})
g4=ss[[yr for yr in ss.index if nm[list(ys).index(yr)]==4]]; g5=ss[[yr for yr in ss.index if nm[list(ys).index(yr)]==5]]
perm=[abs(np.median(q[:len(g5)])-np.median(q[len(g5):])) for q in (rng.permutation(ss.values) for _ in range(20000))]
out["newmoons"]=dict(n4=len(g4),n5=len(g5),med4=round(float(g4.median()),0),med5=round(float(g5.median()),0),p=round(float(np.mean(np.array(perm)>=abs(g5.median()-g4.median()))),3))
# 4. do strong El Ninos keep to either lunar round? (Rayleigh test on the peak winters since 1900)
st=[e["y1"] for e in D["episodes"] if e["peak"]>=1.5 and e["y1"]>=1900]+[2027]
def rayleigh(th):
    n=len(th); R=np.hypot(np.cos(th).sum(),np.sin(th).sum())/n; z=n*R*R; p=math.exp(-z)*(1+(2*z-z*z)/(4*n)); return round(float(R),2),round(float(min(1,p)),3)
out["nino_nodal"]=rayleigh(2*np.pi*(np.array(st)-2025.2)/18.613); out["nino_metonic"]=rayleigh(2*np.pi*np.array([age(f"{yr-1}/12/21") for yr in st])/29.530588861); out["n_nino"]=len(st)
east=[1878,1983,1998,2027]; out["east_age_dec21"]=[round(age(f"{yr-1}/12/21"),1) for yr in east]; out["east_nodal_phase"]=[round(((yr-2025.2)/18.613)%1,2) for yr in east]
print(json.dumps(out,indent=1))
N=json.load(open(f"{W}/long/night.json")); N["moon"]=out; json.dump(N,open(f"{W}/long/night.json","w"))
