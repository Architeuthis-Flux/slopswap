# real-time runner (Playwright + the installed Chrome): t/pw.py report <width> [height]   or   t/pw.py shot <name> <width> <height> [js] [wait_ms]
import sys, json
from playwright.sync_api import sync_playwright
W="/home/claude/work/squid2"; mode=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--allow-file-access-from-files","--disable-gpu"])
    if mode=="report":
        w=int(sys.argv[2]); h=int(sys.argv[3]) if len(sys.argv)>3 else 1000
        pg=b.new_page(viewport={"width":w,"height":h}); errs=[]
        pg.on("pageerror",lambda e: errs.append(str(e)[:200])); pg.on("console",lambda m: errs.append("console: "+m.text[:200]) if m.type=="error" else None)
        pg.goto("file://"+W+"/out/test.html"); pg.wait_for_function("document.title==='DONE'",timeout=90000)
        print(pg.inner_text("#report")); 
        if errs: print("PAGEERRORS "+json.dumps(errs[:8]),file=sys.stderr)
    else:
        name=sys.argv[2]; w=int(sys.argv[3]); h=int(sys.argv[4]); js=sys.argv[5] if len(sys.argv)>5 else ""; wait=int(sys.argv[6]) if len(sys.argv)>6 else 2500
        pg=b.new_page(viewport={"width":w,"height":h}); pg.goto("file://"+W+"/out/shot.html"); pg.wait_for_timeout(1500)
        if js: pg.evaluate(js)
        pg.wait_for_timeout(wait); pg.screenshot(path=W+"/t/"+name+".png")
    b.close()
