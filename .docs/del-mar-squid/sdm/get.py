"""NOAA SWFSC species distribution models for coastal pelagic species (ERDDAP dataset FRD_CPS_SDMs): predicted chance of finding
market squid, from a GAM and from boosted trees. One request a month, every day in it, every second cell, the coast only."""
import subprocess, calendar, os, sys, time
W="/home/claude/work/sdm/raw"; os.makedirs(W,exist_ok=True)
B="https://oceanview.pfeg.noaa.gov/erddap/griddap/FRD_CPS_SDMs.nc?"
sub="[(31.0):2:(48.0)][(-127.0):2:(-116.6)]"
for y in range(1997,2025):
    for m in range(1,13):
        if (y,m)<(1997,10) or (y,m)>(2024,6): continue
        f=f"{W}/{y}{m:02d}.nc"
        if os.path.exists(f) and os.path.getsize(f)>5000: continue
        t=f"[({y}-{m:02d}-01T00:00:00Z):1:({y}-{m:02d}-{calendar.monthrange(y,m)[1]}T00:00:00Z)]"
        for go in range(3):
            subprocess.run(["curl","-s","-m","180","-g",B+"marketSquid_GAM"+t+sub+",marketSquid_BRT"+t+sub,"-o",f])
            if os.path.exists(f) and os.path.getsize(f)>5000: break
            time.sleep(4)
        print(y,m,os.path.getsize(f) if os.path.exists(f) else 0,flush=True)
        time.sleep(.3)
print("DONE",flush=True)
