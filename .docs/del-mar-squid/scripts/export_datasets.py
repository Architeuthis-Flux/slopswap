import sys, pandas as pd, numpy as np
D, OUT = sys.argv[1], sys.argv[2]
HANG = {1958:"1957–58",1973:"1972–73",1983:"1982–83",1992:"1991–92",1998:"1997–98",2016:"2015–16",2024:"2023–24"}
ca = pd.read_csv(f"{D}/ca_annual.csv")
ca["million_lb"] = (ca.short_tons*2000/1e6).round(1)
ca["tag"] = np.where(ca.year.isin(HANG),"hangover","other"); ca["event"]=ca.year.map(HANG).fillna("")
ca["short_tons"]=ca.short_tons.astype(int)
ca[["year","short_tons","mt","million_lb","tag","event","source"]].to_csv(f"{OUT}/ca_annual.csv",index=False)
se = pd.read_csv(f"{D}/cdfw_season_ns.csv")
se["tag"]=np.where(se.start_year.isin(HANG),"hangover","other"); se["event"]=se.start_year.map(HANG).fillna("")
se.to_csv(f"{OUT}/seasons.csv",index=False)
o = pd.read_csv(f"{D}/or_annual.csv"); o["short_tons"]=o.short_tons.astype(int); o["thousand_lb"]=(o.short_tons*2).round(0).astype(int)
o["tag"]=np.where(o.year.isin(HANG),"hangover","other"); o["event"]=o.year.map(HANG).fillna("")
o[["year","short_tons","mt","tag","event","source"]].to_csv(f"{OUT}/oregon.csv",index=False)
facts = [
 ("ventura_2026","Ventura Harbor squid landings, 1 Apr–31 Oct 2026",191,"short tons","2026-10-31","Ventura Port District, October 2026 Marina Report"),
 ("ventura_2025","Ventura Harbor squid landings, 1 Apr–31 Oct 2025",30696,"short tons","2025-10-31","Ventura Port District, November 2025 Marina Report"),
 ("nino12_now","Niño 1+2 weekly sea-surface temperature anomaly",4.9,"°C","2026-11-23","NOAA CPC weekly ENSO update"),
 ("nino3_now","Niño 3 weekly sea-surface temperature anomaly",3.9,"°C","2026-11-23","NOAA CPC weekly ENSO update"),
 ("nino34_now","Niño 3.4 weekly sea-surface temperature anomaly",2.4,"°C","2026-11-23","NOAA CPC weekly ENSO update"),
 ("roni_aso","Relative Oceanic Niño Index, Aug–Oct 2026",2.0,"°C","2026-11-12","NOAA CPC"),
 ("season_limit","California seasonal catch limit",118000,"short tons","2025-08-14","CDFW Market Squid FMP Amendment 1"),
 ("or_guideline","Oregon harvest level that triggers an ODFW public hearing",4.5,"million lb","2026-06-16","ODFW market squid public meeting"),
 ("north_share_assumed","Share of California landings assumed north of Pt. Conception in the 2024–25 baseline",7,"%","2026-11-29","Assumption; the last two published seasons were 8.3% and 3.7%"),
 ("q1_2027_assumed","Assumed median landings for Jan–Mar 2027 (tail of the 2026–27 season)",100,"short tons","2026-11-29","Assumption; Jan–Mar 1998 landed about 34 tons"),
]
pd.DataFrame([(k,l,(str(int(v)) if float(v).is_integer() and u!="°C" else f"{v:.1f}"),u,a,src) for k,l,v,u,a,src in facts],columns=["key","label","value","unit","as_of","source"]).to_csv(f"{OUT}/facts.csv",index=False)
out = [
 ("o1","Mar–May 2027","NOAA CPC official outlook, 12 Nov 2026","","",80),
 ("o2","Apr–Jun 2027","NOAA CPC official outlook, 12 Nov 2026","","",38),
 ("o3","May–Jul 2027","NOAA CPC official outlook, 12 Nov 2026","","",12),
 ("o4","Jun–Aug 2027","NOAA CPC official outlook, 12 Nov 2026",33,61,6),
 ("o5","Jun–Aug 2027","Columbia CCSR/IRI model blend, Nov 2026; rises to 20% for Jul–Sep",10,"",""),
 ("o6","Fall and winter 2027–28","NOAA CPC consolidated SST tool, 19 Nov 2026: weak to moderate La Niña, −0.5 to −1.0 °C, given as a temperature and not as odds","","",""),
 ("o7","Winter 2027–28","Severe Weather Europe machine-learning model, 27 Nov 2026; 65% for a strong La Niña",90,"",""),
 ("o8","Jun–Aug 2027","This analysis, judgment",30,"",""),
 ("o9","Sep–Nov 2027","This analysis, judgment; between 55% and 60%",57,"",""),
 ("o10","Winter 2027–28","This analysis, judgment; 25–30% for a strong La Niña",75,"",""),
]
pd.DataFrame(out,columns=["id","season","source","la_nina_pct","neutral_pct","el_nino_pct"]).to_csv(f"{OUT}/enso_outlook.csv",index=False)
print(open(f"{OUT}/facts.csv").read()); print(ca.tail(3)); print(se.tail(2)); print(o.tail(3))
