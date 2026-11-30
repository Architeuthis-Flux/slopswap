"""Put the data into the page: index.src.html + ../long/page_data.json -> out/index.html
The 2026 line uses NOAA's own ONI values (the reconstruction's last months are provisional)."""
import json, re, sys
W = "/home/claude/work"
d = json.load(open(f"{W}/long/page_data.json"))
# NOAA CPC ONI, 2026: MAM .. ASO (centre months Apr .. Sep), as published in oni.ascii.txt
oni = {}
for ln in open(f"{W}/dl2/oni.txt").read().splitlines()[1:]:
    a = ln.split()
    if len(a) == 4 and a[1] == "2026":
        oni[a[0]] = float(a[3])
order = ["MAM", "AMJ", "MJJ", "JJA", "JAS", "ASO", "SON", "OND", "NDJ"]
now = [oni.get(s) for s in order] + [None] * 27
assert len(now) == 36 and now[0] is not None
d["now"] = now
# drop what the page does not draw
for k in ("north_idx", "larval", "north_south", "seasons", "oregon"):
    d.pop(k, None)
d["annual"] = [a for a in d["annual"] if a["y"] >= 1981]
d["rates"] = [r for r in d["rates"] if r["group"].startswith(("Strong", "Very strong"))]
x = json.load(open(f"{W}/long/extra.json"))
for f in x["fits"]:
    if not f["name"].startswith("California year vs hatchling"): f.pop("pts", None)
ev2 = {int(k): v for k, v in x.pop("ev2").items()}
for e in d["events"]:
    if e["y1"] in ev2: e["s1"], e["s2"] = ev2[e["y1"]]["s1"], ev2[e["y1"]]["s2"]
x["other"] = [o for o in x["other"] if o["y"] in (1983, 1984, 1998, 2016, 2024)]
d["x"] = x
js = json.dumps(d, separators=(",", ":"), ensure_ascii=False).replace("</", "<\\/")
src = open(f"{W}/squid2/index.src.html").read()
assert src.count("/*DATA*/") == 1
out = src.replace("/*DATA*/", js)
import os
os.makedirs(f"{W}/squid2/out", exist_ok=True)
open(f"{W}/squid2/out/index.html", "w").write(out)
print("out/index.html", len(out.encode()) // 1000, "kB; 2026 ONI:", [x for x in now if x is not None])
