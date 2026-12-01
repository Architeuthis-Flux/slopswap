import sys,subprocess
W="/home/claude/work/squid2"
width,height,name=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; scroll=int(sys.argv[4]) if len(sys.argv)>4 else 0
s=open(W+"/out/index.html").read()
js="<script>setTimeout(function(){window.scrollTo(0,%d);setTimeout(function(){document.querySelector('#sec-btn').click();},250);},500);</script>"%scroll
open(W+"/out/shot.html","w").write(s.replace("</body>",js+"</body>",1))
if True:
    open(W+"/out/shotp.html","w").write('<!doctype html><html><body style="margin:0;background:#14181f"><iframe src="shot.html" style="width:%dpx;height:%dpx;border:0"></iframe></body></html>'%(width,height))
    url,ws="file://"+W+"/out/shotp.html","%d,%d"%(max(500,width),height)
else: url,ws="file://"+W+"/out/shot.html","%d,%d"%(width,height)
subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--hide-scrollbars","--window-size="+ws,"--virtual-time-budget=5000","--allow-file-access-from-files","--screenshot="+W+"/t/"+name+".png",url],capture_output=True,timeout=90)
print(name)
