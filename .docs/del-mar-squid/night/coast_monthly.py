"""Squid landings by port area and month, short tons. 1981-2002: the CDFW landings long list by month and port region (SWFSC ERDDAP,
erdCAMarCatLM; six regions). Later years come from the state's data explorer by port area and are merged in from long/mfde_monthly.json
when that file exists. Writes long/coast_monthly.json."""
import csv, json, os, collections
W="/home/claude/work"; KEY={"Eureka":"EU","San Francisco":"SF","Monterey":"MON","Santa Barbara":"SB","Los Angeles":"LA","San Diego":"SD"}
t=collections.defaultdict(lambda: collections.defaultdict(lambda:[0.0]*12))
for r in csv.DictReader(open(f"{W}/data/swfsc_squid_monthly.csv")):
    y=int(r["year"])
    if 1981<=y<=2002: t[y][KEY[r["port_complex"]]][int(float(r["month_num"]))-1]+=float(r["landings_lb"])/2000
years={}
for y in sorted(t): years[str(y)]={k:[int(round(v)) for v in t[y].get(k,[0]*12)] for k in ["EU","SF","MON","SB","LA","SD"]}
page=json.load(open(f"{W}/long/page_data.json")) if os.path.exists(f"{W}/long/page_data.json") else {}
o={"units":"short tons","months":"each list runs January to December",
   "regions_1981_2002":{"EU":"Eureka region (with Fort Bragg and Crescent City)","SF":"San Francisco region (with Bodega Bay)","MON":"Monterey region","SB":"Santa Barbara region (with Morro Bay)","LA":"Los Angeles region","SD":"San Diego region"},
   "source_1981_2002":"California Department of Fish and Wildlife landings by month and port region, as kept by NOAA SWFSC (ERDDAP erdCAMarCatLM)","years":years}
mf=f"{W}/long/mfde_monthly.json"
if os.path.exists(mf):
    m=json.load(open(mf)); o["years"].update(m["years"]); o["source_later_years"]=m["source"]; o["statewide"]=m["statewide"]; o["withheld_tons"]=m["withheld_tons"]; o["later_years_note"]=m["note"]
json.dump(o,open(f"{W}/long/coast_monthly.json","w"),separators=(",",":"))
print("years",min(years),max(o["years"]),len(o["years"]),"| bytes",os.path.getsize(f"{W}/long/coast_monthly.json"))
for y in (1981,1983,1984,1998,1999,2002): print(y,{k:sum(v) for k,v in years[str(y)].items()})
