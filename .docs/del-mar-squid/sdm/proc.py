"""Monthly means of NOAA's market squid distribution models (GAM and boosted trees), from raw/YYYYMM.nc."""
import numpy as np, glob, os, json, datetime
from scipy.io import netcdf_file
W="/home/claude/work/sdm"; out={}; info=[]
for f in sorted(glob.glob(W+"/raw/*.nc")):
    ym=os.path.basename(f)[:6]; y,m=int(ym[:4]),int(ym[4:])
    try: nc=netcdf_file(f,mmap=False)
    except Exception as e: info.append((ym,"bad",str(e)[:40])); continue
    t=nc.variables["time"][:].copy(); lat=nc.variables["latitude"][:].copy(); lon=nc.variables["longitude"][:].copy()
    days=[datetime.datetime.utcfromtimestamp(float(s)) for s in t]
    keep=np.array([d.year==y and d.month==m for d in days])
    if not keep.any(): info.append((ym,"no days in month",str(days[0])[:10])); continue
    a={}
    for v in ("marketSquid_GAM","marketSquid_BRT"):
        x=nc.variables[v][:].astype("f8")[keep]; x[(x>1e30)|(x<0)]=np.nan
        a[v]=np.nanmean(x,axis=0)
    out[ym]=(a["marketSquid_GAM"],a["marketSquid_BRT"]); info.append((ym,int(keep.sum()),len(days)))
np.savez_compressed(W+"/monthly.npz",lat=lat,lon=lon,keys=np.array(sorted(out)),gam=np.array([out[k][0] for k in sorted(out)]),brt=np.array([out[k][1] for k in sorted(out)]))
bad=[i for i in info if not isinstance(i[1],int)]; print(len(out),"months;",len(bad),"without data:",bad[:12])
short=[i for i in info if isinstance(i[1],int) and i[1]<25]; print("short months:",short[:30])
g=np.array([out[k][0] for k in sorted(out)]); b=np.array([out[k][1] for k in sorted(out)])
print("shape",g.shape,"lat",lat[0],lat[-1],"lon",lon[0],lon[-1])
print("nan share",np.isnan(g).mean().round(3),"gam max",np.nanmax(g).round(3),"brt max",np.nanmax(b).round(3),"corr",np.corrcoef(g[~np.isnan(g)&~np.isnan(b)],b[~np.isnan(g)&~np.isnan(b)])[0,1].round(3))
ks=sorted(out)
for k in ("199801","199807","201601","201607","202301","202307"):
    if k in out: print(k,"mean gam",np.nanmean(out[k][0]).round(4),"brt",np.nanmean(out[k][1]).round(4),"max gam",np.nanmax(out[k][0]).round(3))
