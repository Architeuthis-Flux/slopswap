// Independent checks of the page's arithmetic: loads <script id="model"> out of the built page and
// compares it with a Monte Carlo written separately here. node check_model.mjs out/index.html
import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync(process.argv[2], 'utf8');
const code = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(code, ctx);
const M = ctx.module.exports;
const D = JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: ${a} vs ${b}`);

// 1. weights add to one for many settings, no NaN, quantiles ordered
let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const R = { base: [40000, 120000], warm: [1, 5.5], resil: [0, 100], mildShare: [0, 100], pSummer: [0, 100], pNone: [0, 100], sticky: [0, 200],
  szCollapse: [1, 15], szPoor: [15, 70], szMild: [70, 130], szRebound: [80, 160], szOrdinary: [80, 150], szSlow: [20, 100], szLost: [1, 20] };
for (let i = 0; i < 4000; i++) {
  const p = { ...M.DEF }; for (const k in R) p[k] = R[k][0] + rnd() * (R[k][1] - R[k][0]);
  if (p.pSummer + p.pNone > 100) p.pNone = 100 - p.pSummer;
  const r = M.run(p);
  const w27 = r.mix27.reduce((a, c) => a + c.w, 0), w28 = r.mix28.reduce((a, c) => a + c.w, 0);
  ok(Math.abs(w27 - 1) < 1e-9 && Math.abs(w28 - 1) < 1e-9, 'weights sum ' + w27 + ' ' + w28);
  ok(Math.abs(r.timing.t1 + r.timing.t2 + r.timing.t3 - 1) < 1e-9, 'timing sum');
  for (const y of [r.y27, r.y28]) {
    const q = [y.p10, y.p25, y.p50, y.p75, y.p90];
    ok(q.every(Number.isFinite) && q.every((v, j) => j === 0 || v >= q[j - 1] - 1e-6) && y.p90 <= M.CAP + 1e-6 && y.p10 > 0, 'quantiles ' + q);
    ok(y.under10 >= 0 && y.over50 >= 0 && y.under10 + y.over50 <= 1 + 1e-9, 'odds');
  }
}
// 2. the defaults against a Monte Carlo written here (Box-Muller, own sampling)
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
function mc(p, N = 400000) {
  const lg = x => 1 / (1 + Math.exp(-x));
  const pc = lg((p.warm - 2.3) / 0.3) * (1 - p.resil / 100), felt = lg((p.warm - 0.6) / 0.25);
  const pPoor = (1 - pc) * felt * (1 - p.mildShare / 100);
  const t1 = p.pSummer / 100, t3 = p.pNone / 100, k = p.sticky / 100;
  const a = [], b = [];
  for (let i = 0; i < N; i++) {
    const u = rnd(), type = u < pc ? 'c' : u < pc + pPoor ? 'p' : 'm';
    const v = rnd(), t = v < t1 ? 't1' : v < 1 - t3 ? 't2' : 't3';
    const L = rnd() < Math.min(.97, { t1: 1 / 9, t2: .5, t3: .6 }[t] * k);
    const z = (sd) => Math.exp(sd * gauss());
    a.push(Math.min(118000, p.base / 100 * (type === 'c' ? p.szCollapse * z(.45) : type === 'p' ? p.szPoor * z(.35) : p.szMild * z(.25))));
    b.push(Math.min(118000, p.base / 100 * (type === 'c' ? (L ? p.szLost * z(.6) : p.szRebound * z(.28)) : type === 'p' ? (L ? p.szSlow * z(.35) : p.szOrdinary * z(.28)) : p.szRebound * z(.25))));
  }
  const qs = (x) => { x.sort((m, n) => m - n); const q = f => x[Math.floor(f * (x.length - 1))];
    return { p10: q(.1), p25: q(.25), p50: q(.5), p75: q(.75), p90: q(.9), under10: x.filter(v => v < 10000).length / x.length, over50: x.filter(v => v > 50000).length / x.length }; };
  return { y27: qs(a), y28: qs(b) };
}
for (const p of [M.DEF, { ...M.DEF, resil: 80, pSummer: 60, pNone: 5 }, { ...M.DEF, warm: 2.2, sticky: 180, base: 100000 }]) {
  const r = M.run(p), m = mc(p);
  for (const y of ['y27', 'y28']) {
    for (const q of ['p10', 'p25', 'p50', 'p75', 'p90']) near(r[y][q], m[y][q], 0.04, y + ' ' + q);   // 4%: sampling noise, and steep where two outcomes meet
    near(r[y].under10, m[y].under10, 0.006, y + ' under10'); near(r[y].over50, m[y].over50, 0.006, y + ' over50');
  }
}
// 3. the numbers the page's words state
const st = D.episodes.filter(e => e.peak >= 1.5), vs = st.filter(e => e.peak >= 2);
ok(D.episodes.length === 41 && st.length === 20 && vs.length === 8, 'episode counts ' + [D.episodes.length, st.length, vs.length]);
const cnt = (a, t) => a.filter(e => e.timing === t).length;
ok(cnt(st, 't1') === 9 && cnt(st, 't2') === 6 && cnt(st, 't3') === 5 && cnt(vs, 't3') === 0, 'timing counts ' + [cnt(st, 't1'), cnt(st, 't2'), cnt(st, 't3')]);
ok(st.filter(e => e.y1 >= 1950).length === 10, 'ten strong since 1950');
for (const t of ['t1', 't2', 't3']) { const g = st.filter(e => e.timing === t), w = g.filter(e => e.pdo_w >= 0.25).length;
  near(w / g.length, M.LINGER[t], 1e-9, 'linger ' + t + ' ' + w + '/' + g.length); }
const ev = Object.fromEntries(D.events.map(e => [e.y1, e]));
const want = { 1983: [9.4, 2.9, 2.84], 1998: [3.8, 121.9, 3.47], 2016: [35.6, 59.9, 1.74], 2024: [105.0, 144.7, 1.34], 1973: [43.0, 103.0, 1.57], 1992: [37.8, 123.4, 0.67], 1988: [236.5, 259.7, 0.24], 2010: [298.8, 277.5, 0.35] };
for (const y in want) ok(ev[y].r1 === want[y][0] && ev[y].r2 === want[y][1] && ev[y].n12 === want[y][2], 'event ' + y + ' ' + JSON.stringify(ev[y]));
ok(ev[1958].pdo_w >= 0.25 && ev[1992].pdo_w >= 0.25 && ev[1958].r2 > 100 && ev[1992].r2 > 100, '1958 and 1992 recovered with a warm PDO');
const rre = Object.fromEntries(D.rreas.map(r => [r.y, r.v])), lowest = [...D.rreas].sort((a, b) => a.v - b.v).map(r => r.y);
ok(lowest[0] === 2006 && lowest[1] === 1998 && lowest.indexOf(1999) < 5 && rre[2016] < 0 && rre[2016] > -0.5 && rre[2024] < -0.3 && Math.abs(rre[2025]) < 0.1, 'RREAS order ' + lowest.slice(0, 5));
const cal = [...D.calcofi].sort((a, b) => a.share - b.share).slice(0, 2).map(r => r.y);
ok(cal[0] === 1998 && cal[1] === 1984, 'CalCOFI lowest two ' + cal);
const base = D.annual.filter(a => a.y === 2024 || a.y === 2025).reduce((a, c) => a + c.t, 0) / 2;
ok(Math.round(base / 100) * 100 === 75200, 'baseline ' + base);
const r0 = M.run(M.DEF);
console.log('defaults: collapse', r0.types.collapse.toFixed(3), 'poor', r0.types.poor.toFixed(3), 'mild', r0.types.mild.toFixed(3), 'linger', r0.linger.all.toFixed(3));
console.log('2027', Object.fromEntries(Object.entries(r0.y27).map(([k, v]) => [k, v > 1 ? Math.round(v) : +v.toFixed(3)])));
console.log('2028', Object.fromEntries(Object.entries(r0.y28).map(([k, v]) => [k, v > 1 ? Math.round(v) : +v.toFixed(3)])));
console.log('RREAS 2023-25', rre[2023], rre[2024], rre[2025], 'min', Math.min(...D.rreas.map(r => r.v)));
for (const e of D.events.filter(e => e.y1 >= 1958 && e.peak >= 1.5)) { const h = M.hindcast(M.DEF, e); console.log(e.y1, 'y1 model', h.y1.toFixed(1), 'actual', e.r1, '| y2 model', h.y2.toFixed(1), 'actual', e.r2); }
console.log(bad ? bad + ' CHECKS FAILED' : 'all checks pass');
process.exit(bad ? 1 : 0);
