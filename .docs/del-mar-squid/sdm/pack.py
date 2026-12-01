"""squid2/sdm.js: NOAA's market squid distribution model (GAM), monthly means Oct 1997 - Jun 2024, sea cells only, one byte a cell."""
import numpy as np, base64, json
W="/home/claude/work"; z=np.load(W+"/sdm/monthly.npz"); g=z["gam"]; keys=[str(k) for k in z["keys"]]; lat=z["lat"]; lon=z["lon"]
ny,nx=g.shape[1:]; sea=~np.isnan(g).all(axis=0); idx=np.flatnonzero(sea.ravel())
assert not np.isnan(g[:,sea]).any(), "a sea cell is missing in some month"
v=np.clip(np.rint(g.reshape(len(keys),-1)[:,idx]*250),0,250).astype("u1")
o={"lat0":float(lat[0]),"lon0":float(lon[0]),"dlat":round(float(lat[1]-lat[0]),3),"dlon":round(float(lon[1]-lon[0]),3),"ny":int(ny),"nx":int(nx),
   "months":[k[:4]+"-"+k[4:] for k in keys],"cells":[int(i) for i in idx],"per":250,"b64":base64.b64encode(v.tobytes()).decode()}
js="window.SQUID_SDM="+json.dumps(o,separators=(",",":"))+";"
open(W+"/squid2/sdm.js","w").write(js)
import gzip; print("sea cells",len(idx),"of",ny*nx,"| months",len(keys),"| sdm.js",len(js)//1000,"kB, gzipped",len(gzip.compress(js.encode()))//1000,"kB")
# a few readings for the notes and the checks: mean chance over the two fishing grounds' boxes and the whole coast, by year
def box(la0,la1,lo0,lo1):
    m=(lat[:,None]>=la0)&(lat[:,None]<=la1)&(lon[None,:]>=lo0)&(lon[None,:]<=lo1)&sea; return m
B={"south":box(33.0,34.6,-120.6,-117.9),"monterey":box(36.0,37.6,-123.3,-121.7),"oregon":box(42.0,46.2,-125.4,-123.8)}
yrs=sorted({k[:4] for k in keys}); rows=[]
for y in yrs:
    sel=[i for i,k in enumerate(keys) if k[:4]==y]
    if len(sel)<12: continue
    rows.append({"y":int(y),**{n:round(float(np.nanmean(g[sel][:,m])),3) for n,m in B.items()}})
json.dump({"boxes":{"south":"33.0-34.6N, 120.6-117.9W","monterey":"36.0-37.6N, 123.3-121.7W","oregon":"42.0-46.2N, 125.4-123.8W"},"by_year":rows},open(W+"/sdm/boxes.json","w"))
for r in rows: print(r)
