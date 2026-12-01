# like shot.py, with everything Ask Claude can publish already on the page: t/shot2.py n width height name
import sys,subprocess,json
W="/home/claude/work/squid2"
n,width,height,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
chart={"title":"Squid and lobster","kind":"line","x":[2000,2001,2002,2003],"yLabel":"short tons","series":[{"name":"Squid","values":[130000,94000,80000,49000]},{"name":"Lobster","values":[350,330,None,340]}],"note":"Lobster dips first.","source":"This page"}
C={"version":7,"at":"2026-12-02T18:00:00Z","summary":"x","log":[{"version":7,"at":"2026-12-02T18:00:00Z","by":"Sam","summary":"adds hatchling counts by year, pinned to the surveys section"},{"version":6,"at":"2026-12-01T20:00:00Z","summary":"changes the model: a good year 90,000 tons, wipe-out 85%"},{"version":5,"at":"2026-12-01T19:00:00Z","summary":"adds a note on light boats off Newport"}],"data":{
 "notes":[{"title":"Light boats off Newport","text":"Three light boats worked off Newport in October and found nothing to set on.","panel":"oregon"},{"title":"1992","text":"The fleet fished the north that year.","by":"Joe","at":"2026-12-01T18:30:47Z"}],
 "charts":[dict(chart,panel="northsouth")],
 "tables":[{"title":"Hatchlings off the coast","columns":[{"name":"Year"},{"name":"South","unit":"per 1,000 m3"},{"name":"North","unit":"per 1,000 m3"}],"rows":[[2017,2.0,0.3],[2018,2.6,0.2],[2019,1.2,0.4],[2020,3.4,0.1],[2021,2.2,None],[2022,5.1,1.9],[2023,0.6,2.2],[2024,0.3,0.8],[2025,0.25,0.2]],"source":"Survey reports","note":"Low since 2023.","by":"Sam","at":"2026-12-02T18:00:00Z"},
           {"title":"Landed by month this season","columns":[{"name":"Month"},{"name":"Tons","unit":"short tons"}],"rows":[["Oct",1200],["Nov",3400],["Dec",600]],"source":"Fleet count","panel":"oregon"}],
 "presets":[{"name":"Dad","dials":{"pC":90,"pL":30},"note":"his call"}],
 "model":{"dials":{"pC":85,"good":90000},"reason":"Loads have been half the size since 2016, and the fleet has not shown it can land a 112,000-ton year at that size.","by":"Joe","at":"2026-12-01T20:00:00Z"},
 "updates":{"season_so_far":{"season":11250,"through":"9 December 2026","source":"weekly count"},"landing_counts":[{"y":2022,"n":4100,"t":70625},{"y":2023,"n":2500,"t":40000}],"oregon":[{"y":2026,"t":310}]}}}
mock="<script>window.__askFetch=function(url){return Promise.resolve(new Response(JSON.stringify(url.indexOf('/status')>0?{ready:true,version:'v1'}:"+json.dumps(C)+"),{status:200,headers:{'Content-Type':'application/json'}}));};</script>"
s=open(W+"/out/index.html").read()
js="<script>setTimeout(function(){var ps=document.querySelectorAll('.panel');ps.forEach(function(p,i){if(i!==%d)p.style.display='none';});document.querySelectorAll('.mini,.topbar,.stripe,.crumb,header,.foot,h1,.lede').forEach(function(e){e.style.display='none';});window.scrollTo(0,0);window.dispatchEvent(new Event('resize'));},900);</script>"%(n-1)
open(W+"/out/shot.html","w").write(s.replace("<head>","<head>"+mock,1).replace("</body>",js+"</body>",1))
if width<500:
    open(W+"/out/shotp.html","w").write('<!doctype html><html><body style="margin:0;background:#14181f"><iframe src="shot.html" style="width:%dpx;height:%dpx;border:0"></iframe></body></html>'%(width,height))
    url,ws="file://"+W+"/out/shotp.html","%d,%d"%(500,height)
else: url,ws="file://"+W+"/out/shot.html","%d,%d"%(width,height)
subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--hide-scrollbars","--window-size="+ws,"--virtual-time-budget=6000","--allow-file-access-from-files","--screenshot="+W+"/t/"+name+".png",url],capture_output=True,timeout=90)
print(name)
