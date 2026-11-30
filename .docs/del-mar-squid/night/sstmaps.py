"""Pacific sea-surface temperature maps for each strong El Nino since 1957 and for 2026. NOAA ERSSTv5 (2 degrees, monthly) from the CoastWatch
ERDDAP server (nceiErsstv5). Each month is shown as a departure from the 30 years around the event (1991-2020 for the recent ones), so the long
warming trend does not colour the comparison. Writes squid2/sst.js (the maps, loaded by the page on demand) and adds box readings to long/night.json.
Also clips Natural Earth coastlines for the Pacific maps and for the west-coast map."""
import json, base64, numpy as np
from scipy.io import netcdf_file
W="/home/claude/work"
nc=netcdf_file(f"{W}/night/dl/ersst.nc",mmap=False)
t=nc.variables["time"][:].copy(); lat=nc.variables["latitude"][:].copy(); lon=nc.variables["longitude"][:].copy()
v=nc.variables["sst"]; sst=v[:].astype("f4").copy()
for a in ("scale_factor","add_offset"):
    if hasattr(v,a): raise SystemExit("packed data: "+a)
sst=sst[:,0]; sst[(sst<-5)|(sst>45)|~np.isfinite(sst)]=np.nan
ym=[(int(np.datetime64(int(s),"s").astype("datetime64[Y]").astype(int)+1970), int(np.datetime64(int(s),"s").astype("datetime64[M]").astype(int)%12+1)) for s in t]
idx={k:i for i,k in enumerate(ym)}; print("grid",sst.shape,"lat",lat[0],lat[-1],"lon",lon[0],lon[-1],"months",ym[0],ym[-1])
if lat[0]<lat[-1]: lat=lat[::-1]; sst=sst[:,::-1]      # row 0 is the north edge
keep=(lat<=60)&(lat>=-20); lat=lat[keep]; sst=sst[:,keep]
NY,NX=len(lat),len(lon)
D=json.load(open(f"{W}/long/page_data.json")); X=json.load(open(f"{W}/long/extra.json")); share={r["y"]:r["s"] for r in X["share"]}
EV=[1958,1966,1973,1983,1988,1992,1998,2010,2016,2024,2027]; n12={e["y1"]:e["n12"] for e in D["events"]}
def clim(y1,m):
    a=min(y1-15,1991); b=a+29
    return np.nanmean(np.stack([sst[idx[(y,m)]] for y in range(a,b+1)]),axis=0), (a,b)
def box(f,la0,la1,lo0,lo1):
    return float(np.nanmean(f[np.ix_((lat>=la0)&(lat<=la1),(lon>=lo0)&(lon<=lo1))]))
BOX={"n34":(-5,5,190,240),"n12":(-10,0,270,280),"cal":(30,40,234,244),"npac":(36,46,170,210)}
MONTHS=[(0,6),(0,7),(0,8),(0,9),(0,10),(0,11),(0,12),(1,1),(1,2),(1,3),(1,4),(1,5)]   # June of the build-up year to May of the year after
out=[]; buf=[]
for y1 in EV:
    e=dict(y1=y1,label=f"{y1-1}–{str(y1)[2:]}",east=(y1==2027) or (n12.get(y1,0)>=2.3),share=share.get(y1),n12=n12.get(y1),months=0,box=[])
    for dy,m in MONTHS:
        k=(y1-1+dy,m)
        if k not in idx: break
        c,base=clim(y1,m); an=sst[idx[k]]-c; e["months"]+=1; e["base"]=f"{base[0]}–{base[1]}"
        e["box"].append({b:round(box(an,*r),2) for b,r in BOX.items()})
        q=np.where(np.isnan(an),-128,np.clip(np.round(an/0.05),-127,127)).astype("i1"); buf.append(q.tobytes())
    out.append(e); print(e["label"],e["months"],"base",e["base"],"east" if e["east"] else "","Nov-Jan boxes:",{b:round(float(np.mean([x[b] for x in e["box"][5:8]])),2) for b in BOX} if e["months"]>=8 else e["box"][-1])
# ---- coastlines
def rings(path):
    g=json.load(open(path)); o=[]
    for f in g["features"]:
        geo=f["geometry"]; polys=geo["coordinates"] if geo["type"]=="MultiPolygon" else [geo["coordinates"]]
        for p in polys: o.append(p[0])
    return o
def clip(ring,x0,x1,y0,y1):
    def cut(pts,inside,inter):
        res=[]
        for i in range(len(pts)):
            a,b=pts[i-1],pts[i]
            if inside(b):
                if not inside(a): res.append(inter(a,b))
                res.append(b)
            elif inside(a): res.append(inter(a,b))
        return res
    def ix(xc): return lambda a,b:(xc,a[1]+(b[1]-a[1])*(xc-a[0])/(b[0]-a[0]))
    def iy(yc): return lambda a,b:(a[0]+(b[0]-a[0])*(yc-a[1])/(b[1]-a[1]),yc)
    p=[tuple(q) for q in ring]
    for ins,it in ((lambda q:q[0]>=x0,ix(x0)),(lambda q:q[0]<=x1,ix(x1)),(lambda q:q[1]>=y0,iy(y0)),(lambda q:q[1]<=y1,iy(y1))):
        if not p: break
        p=cut(p,ins,it)
    return p
def land(path,x0,x1,y0,y1,shift,dp):
    o=[]
    for r in rings(path):
        r2=[((x+360 if (shift and x<0) else x),y) for x,y in r]
        xs=[q[0] for q in r2]
        if max(xs)-min(xs)>300: continue                      # a ring that wraps the far side of the globe
        c=clip(r2,x0,x1,y0,y1)
        if len(c)>=3: o.append([round(v,dp) for q in c for v in q])
    return o
pac=land(f"{W}/night/dl/ne110.json",119,291,-21,61,True,1)
wc=land(f"{W}/night/dl/ne50.json",-128.5,-114.5,31.5,48.5,False,2)
print("land rings: pacific",len(pac),sum(len(r) for r in pac)//2,"points | west coast",len(wc),sum(len(r) for r in wc)//2,"points")
js=dict(lat0=float(lat[-1])-1,lat1=float(lat[0])+1,lon0=float(lon[0])-1,lon1=float(lon[-1])+1,ny=NY,nx=NX,scale=0.05,
        events=[{k:e[k] for k in ("y1","label","east","share","months","base")} for e in out],land=pac,b64=base64.b64encode(b"".join(buf)).decode())
open(f"{W}/squid2/sst.js","w").write("window.SQUID_SST="+json.dumps(js,separators=(",",":"))+";")
import os; print("sst.js",os.path.getsize(f"{W}/squid2/sst.js")//1000,"kB; cells",NY,"x",NX,"maps",len(buf))
N=json.load(open(f"{W}/long/night.json"))
N["sst"]=dict(months=["Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May"],boxes={k:list(v) for k,v in BOX.items()},events=out,through=f"{ym[-1][0]}-{ym[-1][1]:02d}")
N["westcoast_land"]=wc
json.dump(N,open(f"{W}/long/night.json","w"))
