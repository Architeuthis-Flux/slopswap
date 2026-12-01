# t/try.py <file with view code> [width]: run one view through the page's own trial and print the report (real time)
import sys, json
from playwright.sync_api import sync_playwright
W="/home/claude/work/squid2"; code=open(sys.argv[1]).read(); w=int(sys.argv[2]) if len(sys.argv)>2 else 1200
s=open(W+"/out/index.html").read()
mock="<script>window.__askFetch=function(url){return Promise.resolve(new Response(JSON.stringify(url.indexOf('/status')>0?{ready:true,version:'v1'}:{version:0,data:null}),{status:200,headers:{'Content-Type':'application/json'}}));};</script>"
open(W+"/out/shot.html","w").write(s.replace("<head>","<head>"+mock,1))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--allow-file-access-from-files","--disable-gpu"])
    pg=b.new_page(viewport={"width":w,"height":1000}); logs=[]
    pg.on("console",lambda m: logs.append(m.type+": "+m.text[:300])); pg.on("pageerror",lambda e: logs.append("pageerror: "+str(e)[:300]))
    pg.goto("file://"+W+"/out/shot.html"); pg.wait_for_timeout(1200)
    r=pg.evaluate("""(code)=>{var k=window.SquidPage.viewCard({id:'t',title:'Trial',code:code},{trial:true});var host=document.querySelector(%s);host.hidden=false;(host.querySelector('.body')||host).appendChild(k.el);k.el.scrollIntoView();return k.trial();}""" % json.dumps(sys.argv[3] if len(sys.argv)>3 else "#upcoast"),code)
    print(json.dumps(r)[:1500])
    if len(sys.argv)>4: pg.wait_for_timeout(int(sys.argv[5]) if len(sys.argv)>5 else 500); pg.locator(".vcard[data-view=t]").screenshot(path=W+"/t/"+sys.argv[4]+".png")
    for l in logs[:8]: print("  ",l)
    b.close()
