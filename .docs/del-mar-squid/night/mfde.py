"""From the state's Marine Fisheries Data Explorer (mfde.wildlife.ca.gov, Custom Queries, species "Squid, market", read 1 Dec 2026 in
the browser and typed into long/*_raw.txt, each checked against sums taken in the browser):
  - pounds by year, month and port area, 2003-2025 (short tons here; C = the state withholds the cell as confidential)
  - pounds by year and month, statewide
  - pounds by year and fishing block (10-minute blocks), with block centres from CDFW's block layer (ds3093)
Writes long/mfde_monthly.json and long/blocks.json."""
import json
W="/home/claude/work"
# ---- by port area and month
chk="03:47665/31/10 04:44108/25/15 05:64270/20/8 06:53749/19/11 07:54410/19/12 08:41902/20/12 09:102275/25/13 10:143433/26/14 11:132956/24/13 12:102720/25/20 13:112557/28/15 14:111624/26/13 15:38933/20/10 16:38828/22/14 17:67910/30/15 18:36455/25/9 19:13531/28/10 20:22105/21/25 21:49527/31/9 22:70363/26/14 23:25718/19/20 24:62741/21/14 25:85746/28/16"
want={c.split(':')[0]:c.split(':')[1] for c in chk.split()}
ORD=["EU","FB","BB","SF","MON","MB","SB","LA","SD"]; years={}
for ln in open(f"{W}/long/mfde_monthly_raw.txt").read().strip().split("\n"):
    p=ln.split("|"); y=p[0]; s=n=c=0; yr={}
    for a in p[1:]:
        k,v=a.split(":"); vals=v.split(","); assert len(vals)==12 and k in ORD
        yr[k]=[None if x=="C" else (0 if x=="" else int(x)) for x in vals]
        for x in vals:
            if x=="C": c+=1
            elif x!="": n+=1; s+=int(x)
    assert f"{s}/{n}/{c}"==want[y],(y,s,n,c)
    years["20"+y]={k:yr.get(k,[0]*12) for k in ORD}
# ---- statewide by month
schk=[49672,45224,64365,54159,54535,41998,102633,144208,133872,107731,115093,114723,40555,40856,68857,36587,13598,22541,49757,70622,26134,63163,87111]
state={}
for i,part in enumerate(open(f"{W}/long/mfde_state_monthly_raw.txt").read().strip().split("|")):
    y,v=part.split(":"); vals=v.split(","); assert len(vals)==12
    assert sum(int(x) for x in vals if x not in("C",""))==schk[i],(y,)
    state["20"+y]=[None if x=="C" else (0 if x=="" else int(x)) for x in vals]
held={}; tot_held=0; tot=0
for y in years:
    h=[]
    for m in range(12):
        shown=sum(v[m] or 0 for v in years[y].values()); names=[k for k,v in years[y].items() if v[m] is None]
        st=state[y][m]
        h.append(None if st is None else (max(0,st-shown) if names else 0)); tot+=st or 0; tot_held+=(max(0,st-shown) if (st is not None and names) else 0)
    held[y]=h
json.dump({"years":years,"statewide":state,"withheld_tons":held,
  "source":"California Department of Fish and Wildlife, Marine Fisheries Data Explorer (custom query: market squid by year, month and port area), read 1 December 2026",
  "note":"2003 on: the nine port areas the state reports. null is a month the state withholds for that area as confidential (too few boats or buyers to show); those are mostly small. statewide is the state's own monthly total (null where it withholds that too), and withheld_tons is what the statewide total leaves after the areas shown, for months where some area is withheld."},
  open(f"{W}/long/mfde_monthly.json","w"),separators=(",",":"))
print("port months: years",min(years),max(years),"| withheld share of tons 2003-2025:",round(tot_held/tot,3))
# ---- by fishing block and year
bchk="03:46528/41 04:42224/43 05:59694/27 06:51956/26 07:52822/24 08:40007/25 09:97801/34 10:135494/60 11:119968/51 12:94069/59 13:101553/60 14:103927/51 15:30349/26 16:35029/46 17:66228/56 18:34255/35 19:12266/36 20:20805/27 21:46488/37 22:66401/39 23:23412/25 24:56131/41 25:79725/44"
bw={c.split(':')[0]:c.split(':')[1] for c in bchk.split()}; by={}
for ln in open(f"{W}/long/mfde_blocks_raw.txt").read().strip().split("\n"):
    y,rest=ln.split("|"); d={}
    for pr in rest.split(","):
        b,t=pr.split(":"); d[b]=int(t)
    assert f"{sum(d.values())}/{len(d)}"==bw[y],(y,sum(d.values()),len(d))
    by["20"+y]=d
cen={}; sy=sx=0
for pr in open(f"{W}/long/blocks_centroids_raw.txt").read().split():
    b,ll=pr.split(":"); la,lo=ll.split(","); cen[b]=[float(la),float(lo)]; sy+=round(100*float(la)); sx+=round(100*float(lo))
assert (sy,sx,len(cen))==(401375,-1390682,116),(sy,sx,len(cen))
assert all(b in cen for d in by.values() for b in d)
shown={y:sum(d.values()) for y,d in by.items()}; statey={y:sum(v or 0 for v in state[y]) for y in state}
json.dump({"centres":cen,"years":by,"statewide_tons":statey,"shown_tons":shown,
  "source":"California Department of Fish and Wildlife, Marine Fisheries Data Explorer (custom query: market squid by year and block), read 1 December 2026; block centres from CDFW's commercial fishing blocks layer (ds3093)",
  "note":"Short tons of market squid by the 10-minute fishing block the catch was reported from, by calendar year. Only blocks the state shows are here: it withholds a block with too few boats or buyers that year, so the tons shown fall short of the statewide total (shown_tons against statewide_tons). A block is where the fisherman said the catch was taken, to the nearest ten minutes of latitude and longitude (about 9 by 11 miles). centres gives each block's centre as [latitude, longitude]."},
  open(f"{W}/long/blocks.json","w"),separators=(",",":"))
print("blocks:",len(cen),"| shown share by year:",{y:round(shown[y]/statey[y],2) for y in by})
tops=sorted(((sum(d.get(b,0) for d in by.values()),b) for b in cen),reverse=True)[:8]; print("top blocks 2003-2025:",[(b,t,cen[b]) for t,b in tops])
