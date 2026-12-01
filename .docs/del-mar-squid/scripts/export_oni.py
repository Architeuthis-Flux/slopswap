"""ONI (NOAA CPC oni.ascii.txt, fetched 29 Nov 2026) through three very strong El Ninos and 2026, plus published forecast waypoints."""
import sys, csv
OUT = sys.argv[1]
SEAS = ["DJF","JFM","FMA","MAM","AMJ","MJJ","JJA","JAS","ASO","SON","OND","NDJ"]
ONI = {
 1982:[-0.05,0.02,0.07,0.34,0.65,0.73,0.78,0.99,1.45,1.82,2.03,2.12],
 1983:[2.14,1.91,1.52,1.23,0.95,0.62,0.25,-0.06,-0.43,-0.76,-0.96,-0.89],
 1984:[-0.63,-0.51,-0.38,-0.47,-0.55,-0.52,-0.39,-0.22,-0.32,-0.62,-0.95,-1.06],
 1997:[-0.41,-0.26,-0.03,0.30,0.71,1.13,1.48,1.79,2.04,2.24,2.34,2.37],
 1998:[2.22,1.91,1.40,1.03,0.40,-0.08,-0.63,-0.83,-1.02,-1.12,-1.31,-1.47],
 1999:[-1.51,-1.25,-0.93,-0.80,-0.79,-0.84,-0.90,-0.94,-1.00,-1.13,-1.35,-1.53],
 2015:[0.73,0.65,0.72,0.86,1.04,1.19,1.44,1.73,2.02,2.28,2.45,2.59],
 2016:[2.50,2.21,1.69,1.11,0.57,0.09,-0.19,-0.34,-0.42,-0.51,-0.49,-0.37],
 2017:[-0.08,0.08,0.27,0.32,0.35,0.32,0.14,-0.07,-0.23,-0.44,-0.61,-0.76],
 2026:[-0.39,-0.21,0.11,0.46,0.95,1.39,1.80,2.16],
}
rows=[]
for name,y0 in (("1997–98",1997),("1982–83",1982),("2015–16",2015),("2026–27",2026)):
    for yr in (y0,y0+1,y0+2):
        for i,v in enumerate(ONI.get(yr,[])):
            rows.append([name,(yr-y0)*12+i,SEAS[i],yr,f"{v:.2f}"])
with open(f"{OUT}/oni_paths.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["series","k","season","year","oni"]); w.writerows(rows)
fc=[("f1","Peak, Nov 2026–Jan 2027",10.5,11.5,2.9,3.5,"Severe Weather Europe model about +2.9 °C; NOAA CPC consolidation near +3.0 °C and NMME near +3.5 °C on the relative index (15 Oct 2026); Columbia IRI model average about +3.5 °C"),
    ("f2","Fall 2027 to winter 2027–28",21,24,-1.0,-0.5,"NOAA CPC consolidated forecast, 19 Nov 2026: weak to moderate La Niña"),
    ("f3","Winter 2027–28",24,24,-2.0,-2.0,"Severe Weather Europe machine-learning model, 27 Nov 2026: about −2 °C")]
with open(f"{OUT}/oni_outlook.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["id","label","k_from","k_to","lo","hi","source"]); w.writerows(fc)
# first La Nina season (ONI <= -0.5) after each peak
for y0 in (1982,1997,2015):
    seq=[(yr,SEAS[i],v) for yr in (y0+1,y0+2) for i,v in enumerate(ONI[yr])]
    print(y0, next(s for s in seq if s[2]<=-0.5))
print(len(rows), open(f"{OUT}/oni_outlook.csv").read())
