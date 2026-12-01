"""Night pass 2. Month-by-month benchmarks: how the calendar year after each strong El Nino built up, and the year after that.
Dock price by season. What the rest of this season says. Appends to long/night.json."""
import json, numpy as np, pandas as pd, runpy
W="/home/claude/work"
g=runpy.run_path(f"{W}/night/pace.py") if False else None
ST=1.10231
m=pd.read_csv(f"{W}/data/ca_monthly.csv"); mon={(int(r.year),int(r.month_num)):r.total*ST for r in m.itertuples()}
LB={2022:[21408673,12725803,None,1286414,2865268,3099017,4561635,3671456,518615,18908286,41219705,30977998],
    2023:[3154660,1403961,1090941,31526,302019,1848095,1598784,738149,338088,6676644,20046910,15042476],
    2024:[12806856,None,0,None,745239,3713946,9165457,4398528,2013058,12273072,38513883,42694679],
    2025:[10942905,1992936,None,921124,4261808,7148040,18205017,15362345,7378428,29943800,47208305,30857213]}
TOT={2022:70624*2000,2023:52272252,2024:126430906,2025:174231738}
for y,a in LB.items():
    miss=[i for i,v in enumerate(a) if v is None]; rest=TOT[y]-sum(v for v in a if v is not None)
    for i in miss: a[i]=max(0,rest)/len(miss)
    for i,v in enumerate(a): mon[(y,i+1)]=v/2000
D=json.load(open(f"{W}/long/page_data.json")); X=json.load(open(f"{W}/long/extra.json"))
capv={r["y"]:r["t"]*100/r["s"] for r in X["share"] if r["s"]>0}; share={r["y"]:r["s"] for r in X["share"]}
cum=lambda y:[round(100*sum(mon[(y,k)] for k in range(1,j+1))/capv[y],1) for j in range(1,13)]
print("cumulative share of a good year by month")
for y in (1983,1984,1998,1999,2016,2017,2024,2025): print(y,cum(y), "tons by month", [round(mon[(y,k)]) for k in range(1,13)])
ordy=[y for y in range(2005,2026) if y not in (2010,2011,2016,2017,2024,2025,2015,2023,2009)]
A=np.array([cum(y) for y in ordy]); print("ordinary years", ordy); print("median",np.round(np.median(A,axis=0),1)); print("q25",np.round(np.percentile(A,25,axis=0),1)); print("q75",np.round(np.percentile(A,75,axis=0),1))
# month the year after: first month with >= 2% of a good year landed in the month
for y in (1983,1984,1998,1999,2016,2024):
    print(y,"first month with 2%+ of a good year:",next((k for k in range(1,13) if 100*mon[(y,k)]/capv[y]>=2),None))
# rest of season (Dec-Mar) against the following April-December (no overlap)
rows=[]
for y in range(1981,2025):
    rest=mon[(y,12)]+sum(mon[(y+1,k)] for k in (1,2,3)); nxt=sum(mon[(y+1,k)] for k in range(4,13)); dec=mon[(y,12)]
    rows.append(dict(y=y,rest=100*rest/capv[y],dec=100*dec/capv[y],nxt=100*nxt/capv[y+1],decjan=100*(mon[(y,12)]+mon[(y+1,1)])/capv[y]))
R=pd.DataFrame(rows).set_index("y")
sp=lambda a,b: round(float(np.corrcoef(a.rank(),b.rank())[0,1]),2)
print("rank link: Dec-Mar vs next Apr-Dec",sp(R.rest,R.nxt),"| Dec alone",sp(R.dec,R.nxt),"| Dec+Jan",sp(R.decjan,R.nxt))
strong=[e["y1"] for e in D["episodes"] if e["peak"]>=1.5 and e["y1"]>=1982]
print(R.loc[[y-1 for y in strong if y-1 in R.index]].round(1).to_string())
print("Dec+Jan <=3%% of a good year:",[(int(y),round(r.decjan,1),round(r.nxt,1)) for y,r in R[R.decjan<=3].iterrows()])
print("median next Apr-Dec after Dec+Jan<=5: %.0f ; after more: %.0f"%(R[R.decjan<=5].nxt.median(),R[R.decjan>5].nxt.median()))
# ---- dock price by season (April-March). PacFIN months to 1999-2000, CDFW's season table from 2000-01
pm=pd.read_csv(f"{W}/data/pacfin_monthly_state.csv"); pm=pm[pm.state=="California"].copy(); pm["sy"]=np.where(pm.month_num>=4,pm.year,pm.year-1)
ps=pm.groupby("sy").agg(lb=("landings_lb","sum"),val=("value_usd","sum"))
CD={2000:(124378,24158785),2001:(102914,20239493),2002:(47016,11989856),2003:(60476,29052936),2004:(56572,27055085),2005:(82108,42335964),2006:(38366,18741533),2007:(50635,29432950),
    2008:(40146,27410268),2009:(93604,48178334),2010:(133642,66236306),2011:(135018,67317655),2012:(106087,62782371),2013:(115101,73737305),2014:(114573,72792713),2015:(40607,24486365),
    2016:(42397,40633987),2017:(73773,73525513),2018:(34271,33517762),2019:(15213,15202556),2020:(20768,25126815),2021:(62854,75117998),2022:(56379,67380949),2023:(29768,32078042),
    2024:(63232,67466654),2025:(84513,80450150)}
cpi={1981:90.9,1982:96.5,1983:99.6,1984:103.9,1985:107.6,1986:109.6,1987:113.6,1988:118.3,1989:124.0,1990:130.7,1991:136.2,1992:140.3,1993:144.5,1994:148.2,1995:152.4,1996:156.9,1997:160.5,1998:163.0,1999:166.6,2000:172.2,2001:177.1,2002:179.9,2003:184.0,2004:188.9,2005:195.3,2006:201.6,2007:207.3,2008:215.3,2009:214.5,2010:218.1,2011:224.9,2012:229.6,2013:233.0,2014:236.7,2015:237.0,2016:240.0,2017:245.1,2018:251.1,2019:255.7,2020:258.8,2021:271.0,2022:292.7,2023:304.7,2024:313.7,2025:322.0}
price=[]
for sy in range(1981,2026):
    if sy>=2000: t,v=CD[sy]; lb=t*2000
    else: lb,v=float(ps.loc[sy,"lb"]),float(ps.loc[sy,"val"]); t=lb/2000
    cap=capv[sy]; price.append(dict(y=sy,t=round(t),p=round(v/lb,3),r=round(v/lb*cpi[2025]/cpi[sy],3),v=round(v/1e6,1),s=round(100*t/cap,1)))
chk=[(sy,round(float(ps.loc[sy,"val"]/ps.loc[sy,"lb"]),3),round(CD[sy][1]/CD[sy][0]/2000,3),round(float(ps.loc[sy,'lb'])/2000),CD[sy][0]) for sy in (2001,2005,2010,2015,2019)]
print("PacFIN season price vs CDFW table:",chk)
P=pd.DataFrame(price).set_index("y"); print(P.to_string())
print("rank link price(real) vs season catch share: all",sp(P.r,P.s),"| 2016 on",sp(P.r[P.index>=2016],P.s[P.index>=2016]),"| change in price vs change in catch",sp(P.r.pct_change().dropna(),P.s.pct_change().dropna()))
N=json.load(open(f"{W}/long/night.json"))
N["cum"]={str(y):cum(y) for y in range(1981,2026)}          # every year, so the tracking chart can show them all
N["cum_ord"]={"years":ordy,"med":[float(v) for v in np.round(np.median(A,axis=0),1)],"q25":[float(v) for v in np.round(np.percentile(A,25,axis=0),1)],"q75":[float(v) for v in np.round(np.percentile(A,75,axis=0),1)]}
N["mont"]={str(y):[round(mon[(y,k)]) for k in range(1,13)] for y in range(1981,2026)}
n12=pd.read_csv(f"{W}/long/idx_ersst_n12.csv")
N["n12_jas"]={str(y):round(float(n12[(n12.season=="JAS")&(n12.year==y)].s.iloc[0]),2) for y in (1982,1997,2015,2023,2026)}
N["price"]=price
N["rest"]=[dict(y=int(y),rest=round(float(r.rest),1),decjan=round(float(r.decjan),1),nxt=round(float(r.nxt),1)) for y,r in R.iterrows()]
json.dump(N,open(f"{W}/long/night.json","w"))
