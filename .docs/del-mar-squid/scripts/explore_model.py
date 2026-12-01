import sys, pandas as pd, numpy as np
pd.set_option("display.width",250); pd.set_option("display.max_rows",500)
D=sys.argv[1]
ca=pd.read_csv(f"{D}/ca_annual.csv").set_index("year")["short_tons"]
en=pd.read_csv(f"{D}/enso_winter.csv").set_index("year")
df=pd.DataFrame({"L":ca})
# baseline: median of years t-6..t-2
df["B"]=[np.median([ca.get(t-k,np.nan) for k in range(2,7)]) if t-6>=ca.index.min() else np.nan for t in df.index]
df["r"]=np.log(df.L/df.B)
df=df.join(en)
d=df.dropna(subset=["r","n12_djf"]).loc[1952:2025]
print(len(d))
def fit(x,y):
    X=np.c_[np.ones(len(x)),x]; b,res,rk,sv=np.linalg.lstsq(X,y,rcond=None)
    yhat=X@b; ss=((y-yhat)**2).sum(); r2=1-ss/((y-y.mean())**2).sum()
    s=np.sqrt(ss/(len(y)-2))
    # LOO
    H=X@np.linalg.inv(X.T@X)@X.T; loo=np.sqrt((((y-yhat)/(1-np.diag(H)))**2).mean())
    return b,r2,s,loo
for start in [1952,1981]:
    dd=d.loc[start:]
    for c in ["oni_djf","n34_djf","n3_djf","n12_djf"]:
        b,r2,s,loo=fit(dd[c].values,dd.r.values)
        print(start,c,"a=%.3f b=%.3f R2=%.3f s=%.3f loo=%.3f n=%d"%(b[0],b[1],r2,s,loo,len(dd)))
# hinge: only positive anomalies
for c in ["n3_djf","n12_djf","oni_djf"]:
    for start in [1952,1981]:
        dd=d.loc[start:]; x=np.maximum(dd[c].values,0)
        b,r2,s,loo=fit(x,dd.r.values); print("hinge",start,c,"a=%.3f b=%.3f R2=%.3f s=%.3f loo=%.3f"%(b[0],b[1],r2,s,loo))
print(d.loc[[1958,1966,1973,1983,1984,1992,1998,1999,2010,2015,2016,2017,2023,2024,2025],["L","B","r","oni_djf","n12_djf","n3_djf"]].round(2))
# event table: ratio to mean of two years before development year
ev={1958:"1957-58",1966:"1965-66",1973:"1972-73",1983:"1982-83",1992:"1991-92",1998:"1997-98",2010:"2009-10",2016:"2015-16",2024:"2023-24"}
rows=[]
for y1,name in ev.items():
    base=(ca[y1-2]+ca[y1-3])/2
    rows.append(dict(event=name,base=base,dev=ca[y1-1]/base,decay=ca[y1]/base,after=ca.get(y1+1,np.nan)/base,after2=ca.get(y1+2,np.nan)/base,n12=en.n12_djf[y1],n3=en.n3_djf[y1],oni=en.oni_djf[y1],jja=en.oni_jja[y1]))
print(pd.DataFrame(rows).round(3).to_string())
print("baseline 2027:", (ca[2024]+ca[2025])/2, np.median([ca[y] for y in range(2021,2026)]))
