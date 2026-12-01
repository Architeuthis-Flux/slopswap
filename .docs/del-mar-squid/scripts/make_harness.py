import sys, json, csv, io
PAGE, OUT, H = sys.argv[1], sys.argv[2], sys.argv[3]
theme = sys.argv[4] if len(sys.argv)>4 else "light"
html = open(f"{PAGE}/index.html").read().replace('<script src="charts.js"></script>','').replace("<script src='charts.js'></script>",'')
data = {}
for name in ["forecast","scenarios","sensitivity","events","regression","response","monthly","odds","shift"]:
    data[name] = json.load(open(f"{OUT}/{name}.json"))["rows"]
for name in ["ca_annual","seasons","oregon","facts","enso_outlook","oni_paths","oni_outlook"]:
    rows = list(csv.DictReader(open(f"{OUT}/{name}.csv")))
    data[name] = [{k:(v if v!="" else None) for k,v in r.items()} for r in rows]   # CSV cells are text, empty -> null
light = "--color-fg:#191919;--color-fg-muted:#666666;--color-bg:#ffffff;--color-panel:#f6f5f2;--color-border-line:#e2e0da;--cds-chart-grid:#ececec;--cds-chart-axis:#bdbdbd;--cds-chart-reference:#8a8a8a;--cds-text-secondary:#666666;"
dark = "--color-fg:#efefef;--color-fg-muted:#9c9c9c;--color-bg:#191919;--color-panel:#222222;--color-border-line:#383838;--cds-chart-grid:#2c2c2c;--cds-chart-axis:#555555;--cds-chart-reference:#9c9c9c;--cds-text-secondary:#9c9c9c;"
colors = ["#257de0","#f47230","#00b894","#9b59d0","#e0a400"] if theme=="light" else ["#338ced","#e76624","#00a888","#a970e0","#d9a000"]
doc = f"""<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{{{light if theme=='light' else dark}}} body{{margin:0;padding:16px;background:var(--color-bg);font-family:system-ui,sans-serif}} .dash-skeleton{{background:#ddd}}</style>
<script>{open(f"{H}/node_modules/d3/dist/d3.min.js").read()}</script></head><body><div id="dash-root">{html}</div>
<script>
const DATA = {json.dumps(data, ensure_ascii=False)};
const draws = {{}}; window.__errors = [];
window.addEventListener('error', e => window.__errors.push(e.message));
window.dash = {{ colors: {json.dumps(colors)}, data(id) {{ return DATA[id] ? {{status:'ok', data: DATA[id]}} : {{status:'missing', data: []}}; }},
  draw(name, fn) {{ draws[name] = fn; }}, onData(fn) {{ fn(); }}, calc() {{}}, setLink() {{}}, params() {{ return {{}}; }} }};
</script>
<script>{open(f"{PAGE}/charts.js").read()}</script>
<script>
document.querySelectorAll('[data-draw]').forEach(el => {{ try {{ const f = draws[el.dataset.draw]; if (!f) throw new Error('no draw ' + el.dataset.draw); f(el); }} catch (e) {{ window.__errors.push(el.dataset.draw + ': ' + e.message); }} }});
const dashes = [...document.querySelectorAll('[data-draw="cell"]')].filter(e => e.textContent === '—').map(e => e.dataset.source + '/' + e.dataset.field + '/' + e.dataset.where);
document.title = 'ERR:' + JSON.stringify(window.__errors) + ' DASH:' + JSON.stringify(dashes) + ' OVERFLOW:' + (document.documentElement.scrollWidth > window.innerWidth);
</script></body></html>"""
open(f"{H}/test_{theme}.html","w").write(doc)
