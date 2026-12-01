import sys,subprocess
W="/home/claude/work/squid2"
n,width,height,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
extra=sys.argv[5] if len(sys.argv)>5 else ""
s=open(W+"/out/index.html").read()
js="<script>setTimeout(function(){"+extra+";var ps=document.querySelectorAll('.panel');ps.forEach(function(p,i){if(i!==%d)p.style.display='none';});document.querySelectorAll('.mini,.topbar,.stripe,.crumb,header,.foot,h1,.lede').forEach(function(e){e.style.display='none';});window.scrollTo(0,0);},500);</script>"%(n-1)
open(W+"/out/shot.html","w").write(s.replace("</body>",js+"</body>",1))
if width<500:
    open(W+"/out/shotp.html","w").write('<!doctype html><html><body style="margin:0;background:#14181f"><iframe src="shot.html" style="width:%dpx;height:%dpx;border:0"></iframe></body></html>'%(width,height))
    url,ws="file://"+W+"/out/shotp.html","%d,%d"%(500,height)
else: url,ws="file://"+W+"/out/shot.html","%d,%d"%(width,height)
subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--hide-scrollbars","--window-size="+ws,"--virtual-time-budget=5000","--allow-file-access-from-files","--screenshot="+W+"/t/"+name+".png",url],capture_output=True,timeout=90)
print(name)
