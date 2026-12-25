// Independent checks of the page's arithmetic and of the numbers its words state.
// Loads <script id="model"> and the data out of the built page. node check_model.mjs out/index.html
import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync(process.argv[2], 'utf8');
const code = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(code, ctx);
const M = ctx.module.exports;
const D = JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const X = D.x;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: ${a} vs ${b}`);

// 1. weights add to one for many settings, no NaN, quantiles ordered
let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < 4000; i++) {
  const p = { good: 70000 + rnd() * 48000, pC: rnd() * 100, pL: rnd() * 100, mildShare: rnd() * 100, szC: .5 + rnd() * 14.5, szP: 15 + rnd() * 55, szM: 40 + rnd() * 60,
    szR: 60 + rnd() * 52, szL: .5 + rnd() * 19.5, szS: 30 + rnd() * 70, nR: rnd() * 100 };
  const r = M.run(p);
  const w27 = r.mix27.reduce((a, c) => a + c.w, 0), w28 = r.mix28.reduce((a, c) => a + c.w, 0);
  ok(Math.abs(w27 - 1) < 1e-9 && Math.abs(w28 - 1) < 1e-9, 'weights sum ' + w27 + ' ' + w28);
  for (const y of [r.y27, r.y28]) {
    const q = [y.p10, y.p25, y.p50, y.p75, y.p90];
    ok(q.every(Number.isFinite) && q.every((v, j) => j === 0 || v >= q[j - 1] - 1e-6) && y.p90 <= M.CAP + 1e-6 && y.p10 > 0, 'quantiles ' + q);
    ok(y.under10 >= 0 && y.over50 >= 0 && y.under10 + y.over50 <= 1 + 1e-9, 'odds');
  }
  if (i < 150) { const g = M.regions(p, D.areas.sub);
    for (const y of [g.y27, g.y28]) for (const k of ['north', 'south', 'oregon', 'both']) { const q = [y[k].p10, y[k].p25, y[k].p50, y[k].p75, y[k].p90];
      ok(q.every(Number.isFinite) && q[0] >= 0 && q.every((v, j) => j === 0 || v >= q[j - 1] - 1e-6), 'regions ' + k + ' ' + q); }
    ok(g.y27.both.p50 >= r.y27.p50 - 1 && g.y28.both.p50 >= r.y28.p50 - 1 && g.y27.north.p90 <= M.CAP && g.y27.south.p90 <= M.CAP, 'regions against the California total'); }
}
// 2. against a Monte Carlo written here with its own sampling
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const SZ = { collapse: [3.4, .45], poor: [40, .35], mild: [57, .25], rebound: [100, .25], lost: [3, .6], ordinary: [95, .25], slow: [61, .3], aftermild: [78, .25] };
function mc(p, N = 400000) {
  const dial = { collapse: p.szC, poor: p.szP, mild: p.szM, rebound: p.szR, lost: p.szL, slow: p.szS };   // the dialled sizes; the other two are fixed
  const a = [], b = [], draw = k => Math.min(118000, p.good / 100 * (dial[k] ?? SZ[k][0]) * Math.exp((k === 'collapse' && p.sgC != null ? p.sgC : SZ[k][1]) * gauss()));
  for (let i = 0; i < N; i++) {
    const u = rnd(), c = p.pC / 100, type = u < c ? 'c' : u < c + (1 - c) * (1 - p.mildShare / 100) ? 'p' : 'm', L = rnd() < p.pL / 100;
    a.push(draw(type === 'c' ? 'collapse' : type === 'p' ? 'poor' : 'mild'));
    b.push(draw(type === 'c' ? (L ? 'lost' : 'rebound') : type === 'p' ? (L ? 'slow' : 'ordinary') : 'aftermild'));
  }
  const qs = (x) => { x.sort((m, n) => m - n); const q = f => x[Math.floor(f * (x.length - 1))];
    return { p10: q(.1), p25: q(.25), p50: q(.5), p75: q(.75), p90: q(.9), under10: x.filter(v => v < 10000).length / x.length, over50: x.filter(v => v > 50000).length / x.length }; };
  return { y27: qs(a), y28: qs(b) };
}
for (const p of [M.DEF, { ...M.DEF, pC: 35, pL: 80 }, { ...M.DEF, good: 90000, pC: 90, pL: 15, szC: 8, szP: 55, szR: 80, szL: 10, szS: 45, szM: 75 }]) {
  const r = M.run(p), m = mc(p);
  for (const y of ['y27', 'y28']) {
    const mix = y === 'y27' ? r.mix27 : r.mix28;   // the share of outcomes below the Monte Carlo's quantile should be that quantile
    for (const [q, f] of [['p10', .1], ['p25', .25], ['p50', .5], ['p75', .75], ['p90', .9]]) ok(m[y][q] >= 117999 || Math.abs(M.cdf(mix, m[y][q], M.CAP) - f) < 0.006, y + ' ' + q + ' ' + m[y][q]);
    near(r[y].under10, m[y].under10, 0.006, y + ' under10'); near(r[y].over50, m[y].over50, 0.006, y + ' over50');
  }
}
// 3. the model's fixed values against the tables they come from
near(M.lingerModel(), 0.40, 0.01, 'linger from timing and counts'); ok(M.DEF.pL === 25 && M.DEF.pC === 97 && M.DEF.sgC === 0.75, 'dial defaults');
// the wipe-out dial starts above the old fleets' 3.4: more of today's boats keep fishing (panel 06)
ok(M.DEF.szC === 3 && M.SIZE.collapse === 3.4 && M.DEF.good === 112000 && M.DEF.szP === M.SIZE.poor && M.DEF.szM === M.SIZE.mild && M.DEF.szR === 75 && M.SIZE.rebound === 100 && M.DEF.szL === M.SIZE.lost && M.DEF.szS === M.SIZE.slow, 'dial sizes: the fixed table, but for the two the forecaster set');
ok(M.rule(4.0) > 0.99, 'rule at +4.0');
const st = D.episodes.filter(e => e.peak >= 1.5), vs = st.filter(e => e.peak >= 2);
ok(D.episodes.length === 41 && st.length === 20 && vs.length === 8, 'episode counts');
const cnt = (a, t) => a.filter(e => e.timing === t).length;
ok(cnt(st, 't1') === 9 && cnt(st, 't2') === 6 && cnt(st, 't3') === 5 && cnt(vs, 't3') === 0, 'timing counts');
let warm = 0; for (const t of ['t1', 't2', 't3']) { const g = st.filter(e => e.timing === t), w = g.filter(e => e.pdo_w >= 0.25).length; warm += w;
  near(w / g.length, M.LINGER[t], 1e-9, 'linger ' + t); }
ok(warm === 7 && st.filter(e => e.timing !== 't1' && e.pdo_w >= 0.25).length === 6 && st.filter(e => e.timing !== 't1').length === 11, 'warm after 7 of 20, 6 of 11');
const ev = Object.fromEntries(D.events.filter(e => e.s1 != null).map(e => [e.y1, e]));
ok(Object.keys(ev).length === 10, 'ten events with a share');
const want = { 1983: [8.8, 2.7], 1998: [3.2, 102.5], 2016: [36.5, 61.5], 2024: [56.5, 77.8], 1973: [42.1, 94.9], 1992: [19.5, 60.9], 1958: [42.9, 113.0] };
for (const y in want) ok(ev[y].s1 === want[y][0] && ev[y].s2 === want[y][1], 'share ' + y + ' ' + ev[y].s1 + ' ' + ev[y].s2);
ok(X.cap_now === 111925, 'good year now ' + X.cap_now);
near(36.5 / 100 * X.cap_now, 41000, 0.01, '2016-type in today tons'); near(0.36 * 75168, 27000, 0.01, 'first version 2016-type');
const adj = Object.fromEntries(X.adj.map(a => [a.y, a]));
near(adj[1983].eq / adj[1983].t, 4.9, 0.03, '1980s rise'); near(adj[1998].eq / adj[1998].t, 1.125, 0.02, 'late 1990s rise by an eighth'); near(adj[2007].eq / adj[2007].t, 1.6, 0.02, '2005-09 rise by six-tenths'); ok(X.adj.filter(a => a.y >= 2010).every(a => a.eq === a.t), 'from 2010 nothing moves'); near(adj[2016].eq, adj[2016].t, 0.001, 'modern years unchanged');
const med = a => { a = [...a].sort((p, q) => p - q); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
const capOf = (a, b) => med(X.adj.filter(r => r.y >= a && r.y <= b).map(r => r.cap));
ok(Math.round(capOf(1981, 1985) / 100) === 229 && Math.round(capOf(1990, 1994) / 100) === 742 && Math.round(capOf(1997, 2001) / 100) === 989, 'good-year levels ' + [capOf(1981, 1985), capOf(1990, 1994), capOf(1997, 2001)]);
const fit = n => X.fits.find(f => f.name.startsWith(n));
ok(fit('California year vs hatchling').mult['1981-1989'] === 0.29 && fit('California year vs hatchling').mult['1990-2004'] === 1.06, 'hatchling era multipliers');
ok(fit('north season').r2 === 0.45 && fit('north season').r2_no_era === 0.44 && fit('California year vs young').r2 === 0.06, 'trawl fits');
const bt = Object.fromEntries(X.boats.map(b => [b.y, b]));
ok(bt[1983].pb === 17 && bt[1984].pb === 21 && bt[1981].pb === 31 && bt[1982].pb === 28 && bt[1997].pb === 46 && bt[1998].pb === 67 && bt[1996].pb === 77, 'permit boats');
ok(bt[1983].per === 44 && bt[1984].per === 23 && bt[1981].per === 366 && bt[1982].per === 252 && bt[1997].per === 216 && bt[1998].per === 141 && bt[1996].per > 1100 && bt[1999].per > 1100, 'tons per permit boat ' + [bt[1983].per, bt[1984].per, bt[1981].per, bt[1982].per, bt[1997].per, bt[1998].per, bt[1996].per, bt[1999].per]);
ok(bt[1981].boats === 152 && bt[2021].boats === 87 && X.boats.every(b => b.pb <= b.boats && b.pt <= b.tons), 'every-boat column');
const co = Object.fromEntries(X.corr.map(c => [c.species, c]));
ok(co.lobster.l1 === 0.34 && co.urchin.l0 === 0.5 && co.lobster['l-1'] === -0.24 && co['rock crab']['l-1'] === -0.25 && co.lobster.best === 1 && co.urchin.best === 0, 'lobster, crab, urchin correlations on the long record');
ok(['sardine', 'anchovy', 'mackerel'].every(k => ['l-1', 'l0', 'l1'].every(l => Math.abs(co[k][l]) <= 0.2)), 'sardine anchovy mackerel inside 0.2');
ok(Math.round(-X.lobster.before) === 2, 'lobster 2% under trend');
const oy = Object.fromEntries(X.other.map(o => [o.y, o]));
ok(X.other.length === 71 && X.other[0].y === 1955 && X.other[69].y === 2024 && X.other[70].y === 2025 && ['sardine', 'anchovy', 'mackerel', 'lobster', 'rock crab', 'urchin', 'sea cucumber'].every(s => X.other.every(o => o[s] >= 0) && Math.max(...X.other.map(o => o[s])) > 0), 'other fisheries, every year');
ok(oy[1983].mackerel > 56000 && oy[1984].mackerel > 56000 && oy[1998].sardine > 47000 && oy[1998].sardine < 48000 && Math.round(oy[2024].mackerel / 100) === 16, 'fallback tons');
// rev 5: 2025 for the other fisheries, the season so far, and the links with the law-bound years left out
ok(oy[2025].mackerel === 1754 && oy[2025].sardine === 1161 && oy[2025].lobster === 544 && oy[2025]['rock crab'] === 658 && oy[2025].urchin === 1302 && oy[2025]['sea cucumber'] === 43 && oy[2025].anchovy === 1692, '2025 other fisheries');
ok(D.sofar.season === 10170 && D.sofar.janmar === 3900 && D.sofar.year === 14000 && D.sofar.aprdec25 === 80643, 'season so far ' + JSON.stringify(D.sofar));
const sq = Object.fromEntries(D.annual.map(a => [a.y, a.t])); for (const r of X.share) if (sq[r.y] == null) sq[r.y] = r.t;
const rank = a => { const s = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
const pear = (a, b) => { const n = a.length, ma = a.reduce((p, c) => p + c, 0) / n, mb = b.reduce((p, c) => p + c, 0) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb); };
const dlog = (get, y) => Math.log(Math.max(1, get(y))) - Math.log(Math.max(1, get(y - 1)));
// lag -1: the other fishery's change a year before squid's. keep(y) says whether squid's change into year y counts.
const link = (k, lag, keep) => { const a = [], b = []; for (let y = 1982; y <= 2024; y++) { const yo = y + lag; if (yo < 1982 || yo > 2024 || !keep(y)) continue; a.push(dlog(t => oy[t][k], yo)); b.push(dlog(t => sq[t], y)); } return [+pear(rank(a), rank(b)).toFixed(2), a.length]; };
const allY = () => true, noCap = y => !(y >= 2010 && y <= 2014);
ok(link('lobster', -1, allY)[0] === -0.39 && link('rock crab', -1, allY)[0] === -0.4 && link('urchin', 0, allY)[0] === 0.53, 'links recomputed here ' + [link('lobster', -1, allY), link('rock crab', -1, allY), link('urchin', 0, allY)]);
ok(link('lobster', -1, noCap)[0] === -0.4 && link('rock crab', -1, noCap)[0] === -0.42 && link('urchin', 0, noCap)[0] === 0.56, 'links without the capped years ' + [link('lobster', -1, noCap), link('rock crab', -1, noCap), link('urchin', 0, noCap)]);
ok(link('lobster', -1, y => y <= 2016)[0] === -0.32, 'lobster before the trap limit ' + link('lobster', -1, y => y <= 2016));
ok(link('rock crab', -1, y => y <= 2004)[0] === -0.22 && link('rock crab', -1, y => y >= 2006)[0] === -0.65, 'rock crab before and after 2005 ' + [link('rock crab', -1, y => y <= 2004), link('rock crab', -1, y => y >= 2006)]);
ok(X.regs.every(g => g.y >= 1970 && g.y <= 2026 && (!g.bind || g.y2 >= g.y)) && X.regs.filter(g => g.k === 'squid' && g.bind)[0].y2 === 2013, 'law changes');
ok(D.nshare.find(r => r.y === 2014).v === 56 && D.nshare.find(r => r.y === 2020).v === 81 && D.nshare.at(-1).est, 'north share');
ok(D.pdo_peak.find(p => p.y === 2024).v === -1.52 && D.pdo_peak.filter(p => !p.now && p.v < -0.5).length === 1, 'PDO: 2024 the only cool one');
// the two end presets rest on real years: the sizes, the good-year band and Oregon's range
const strongY = new Set(D.episodes.filter(e => e.peak >= 1.5).map(e => e.y1)), ordinary = D.annual.filter(a => a.y >= 2005 && a.y <= 2025 && !strongY.has(a.y)).map(a => a.t).sort((p, q) => p - q);
const pctl = p => { const i = (ordinary.length - 1) * p, f = Math.floor(i); return ordinary[f] + (i - f) * ((ordinary[f + 1] ?? ordinary[f]) - ordinary[f]); };
ok(ordinary.length === 18, 'eighteen ordinary years since 2005');
// the fleet line steps at 2010 (Joe, 1 Dec 2026): each side is the 80th percentile of its own ordinary years
{ const FL = X.fleet, pick = (a, b) => D.annual.filter(r => r.y >= a && r.y <= b && !strongY.has(r.y)).map(r => r.t).sort((p, q) => p - q);
  const pc80 = (v, p) => { const i = (v.length - 1) * p, f = Math.floor(i); return v[f] + (i - f) * ((v[f + 1] ?? v[f]) - v[f]); }, o1 = pick(2005, 2009), o2 = pick(2010, 2025);
  ok(o1.length === 5 && o2.length === 13 && FL.n_before === 5 && FL.n_now === 13, 'five ordinary years before 2010, thirteen after');
  near(pc80(o2, .8), X.cap_now, 0.001, 'good year is the 80th percentile since 2010'); near(pc80(o1, .8), FL.before, 0.001, 'and of 2005-09 before'); near(pc80(ordinary, .8), FL.flat, 0.001, 'the old flat line');
  ok(Math.round(FL.now / 100) === 1119 && Math.round(FL.flat / 100) === 1057 && Math.round(FL.before / 100) === 697 && FL.step === 1.61, 'good year 111,900, was 105,700; 69,700 before 2010');
  ok(Math.round(o1[0] / 1000) === 42 && Math.round(o1[4] / 100) === 1026 && o1[3] < 62000 && o1[3] > 61000, 'the five before 2010: 42,000 to 102,600, four under 62,000');
  near(pc80(o2, .9), 115000, 0.005, 'top tenth since 2010'); ok(FL.best_since_2015 === 87116 && Math.max(...D.annual.filter(r => r.y >= 2015 && r.y <= 2025).map(r => r.t)) === 87116, 'no year since 2014 passed 87,100');
  ok(FL.hatch.mult === 1.45 && FL.hatch.lo === 0.71 && FL.hatch.hi === 2.95 && FL.hatch.n_after === 6 && FL.hatch.n_before === 5 && FL.hatch.lo < 1 && FL.hatch.hi > 1, 'hatchling check: 1.45, margin 0.7 to 3.0, spans one');
  ok(Math.round(FL.trawl.mult) === 5 && FL.trawl.lo === 0.84 && FL.trawl.hi > 30, 'trawl check: five times, 0.8 to over 30');
  const T2 = FL.turn; ok(T2.boats.w83.join() === '17,21,30' && T2.boats.w98.join() === '46,67,77' && T2.boats.now.join() === '66,72,78' && T2.w83[0] === 0.58 && T2.w98[1] === 0.87 && T2.now.join() === '0.85,0.93', 'boats that turned out');
  const lo = Math.min(...T2.w83, ...T2.w98), hi = Math.max(...T2.w83, ...T2.w98); ok(lo >= 0.55 && hi <= 0.9, 'six to nine in ten');
  near(3.4 * ((T2.now[0] + T2.now[1]) / 2) / ((T2.w83[0] + T2.w98[0]) / 2), 5, 0.04, 'about 5% if the turn-out held'); ok(M.DEF.szC === 3 && Math.abs(100 * D.fore.fit.past_cliff * D.fore.y2027.level / M.DEF.good - 2.9) < 0.1, 'the dial is now the forecaster\'s wipe-out, about 5% of the level, in good-year terms');
  // the same years in tons, before and after the step
  for (const [y, sz] of [[2024, M.DEF.szM], [2017, M.DEF.szS], [2025, M.SIZE.aftermild]]) near(sz / 100 * M.DEF.good, D.annual.find(r => r.y === y).t, 0.012, 'this fleet\'s own year comes to the same tons ' + y);
  const D1 = { ...M.DEF, pC: 70, pL: 40, szC: 4, szR: 100, sgC: 0.45 };   // the settings of 1 December, before the forecaster
  const old = M.run({ ...D1, good: 105000, szC: 3.4, szM: 60, szS: 63 }); near(old.y27.p50, 4600, 0.01, 'the 2027 middle before'); near(M.run(D1).y27.p50, 5800, 0.01, 'and after'); near(M.run(D1).y28.p50, 89200, 0.005, '2028 after');
  ok(/n:'Best Case'[^\n]*\n[^\n]*szM:57\}/.test(html), 'the best case is a 2024-type year on the new line'); }
near(pctl(.8), 105692, 0.001, 'the flat line was the 80th percentile since 2005');
// Joe's second note: Fort Bragg in 2026, and the split the year before carrying over
{ const A = D.areas, row = y => A.rows.find(r => r.y === y), ca = r => A.keys.filter(k => k !== 'OR').reduce((s, k) => s + r[k], 0), nth = r => A.north.filter(k => k !== 'OR').reduce((s, k) => s + r[k], 0), sh = y => Math.round(100 * nth(row(y)) / ca(row(y)));
  ok([1982, 1983, 1997, 1998, 2015, 2016, 2023, 2024].map(sh).join() === '65,53,12,0,55,35,2,3', 'north share the year before and the year after ' + [1982, 1983, 1997, 1998, 2015, 2016, 2023, 2024].map(sh));
  ok(A.rows.every(r => r.FB === (r.y === 2020 ? 55 : 0)) && A.rows[0].y === 1981 && A.rows.at(-1).y === 2025 && (A.estimated[2020] || []).includes('FB'), 'Fort Bragg: 55 tons in 2020, nothing else on the record');
  ok(D.joe.fb_tons === 400 && Math.round(100 * D.joe.fb_tons / D.sofar.year) === 3, 'Fort Bragg 2026 by Joe: 400 tons, about 3% of the year so far');
  ok(/if\(q\.fb>=\.5\)/.test(html) && /Math\.min\(nCA,tot\*D\.joe\.fb_tons\/D\.sofar\.year\)/.test(html), 'the ring is inside the north, not added'); }
near(pctl(.75), 99000, 0.005, 'top quarter ' + pctl(.75)); near(pctl(.9), 115000, 0.005, 'top tenth ' + pctl(.9));
ok(ev[1998].s1 === 3.2 && ev[1983].s2 === 2.7 && ev[2024].s1 === 56.5 && ev[2024].s2 === 77.8, 'record sizes behind the end presets');
const ore = Object.fromEntries(D.oregon.map(o => [o.y, o.t])); ok(ore[2016] === 1389 && ore[2020] === 5149 && ore[2017] === 0 && ore[2023] === 0 && Math.max(...D.oregon.map(o => o.t)) === 5149, 'Oregon range');
const worst = M.run({ ...M.DEF, good: 99000, pC: 100, pL: 60, szC: 3.2, szL: 2.7, szR: 100, sgC: 0.45 }), best = M.run({ ...M.DEF, good: 115000, pC: 0, pL: 0, mildShare: 100, szM: 57 });
near(worst.y27.p50, 3168, 0.01, 'worst 2027'); ok(M.LINGER.t3 === 0.6 && ore[2024] === 204, 'Byrne model: 3 of 5, Oregon 2024'); console.log('Byrne 2028', Math.round(worst.y28.p50), worst.y28.under10.toFixed(2), worst.y28.over50.toFixed(2)); ok(worst.y28.p50 > 3500 && worst.y28.p50 < 6500 && Math.abs(worst.y28.over50 - 0.4) < 0.01, 'worst 2028'); near(best.y27.p50, 65550, 0.01, 'best 2027'); near(best.y28.p50, 89700, 0.01, 'best 2028');
// panel 05's line: every year as a share of a good year then; it must agree with the event shares and with the labels drawn
const shr = Object.fromEntries(X.share.map(r => [r.y, r.s]));
ok(X.share.length === 71 && X.share[0].y === 1955 && Object.values(ev).every(e => shr[e.y1] === e.s1 && shr[e.y1 + 1] === e.s2) && Math.max(...X.share.map(r => r.s)) <= 150, 'share by year');
const missOf = (y, two) => { const h = M.hindcast(ev[y]); return Math.round(two ? ev[y].s2 - h.y2 : ev[y].s1 - h.y1); };
ok(missOf(2010, 0) === 75 && missOf(1992, 0) === -30 && missOf(1988, 0) === 50 && missOf(2024, 0) === 14 && Math.abs(missOf(1998, 0)) < 2 && Math.abs(missOf(1998, 1)) < 4 && Math.abs(missOf(1983, 0)) < 6, 'misses in points ' + [missOf(2010, 0), missOf(1992, 0), missOf(1988, 0), missOf(2024, 0)]);
// night pass 1: the season's pace, the North Pacific pattern's carry-over, and how well the ranges covered the past
const NP = D.night, pc = Object.fromEntries(NP.pace.map(r => [r.y, r])), bu = NP.pace.filter(r => r.build);
ok(NP.now.pace === 9.1 && bu.length === 7 && Math.min(...bu.map(r => r.pace)) === 11 && Math.max(...bu.map(r => Math.round(r.pace))) === 85 && bu.every(r => r.pace > NP.now.pace), 'this season is the weakest build-up');
ok(pc[1997].pace === 11 && pc[1997].next_share === 3.2 && pc[2023].pace === 14.1 && pc[2023].next_share === 56.5 && Math.round(pc[1997].octnov / 10) === 44 && Math.round(pc[2023].octnov / 100) === 134, 'the two nearest seasons');
const pp = NP.pace.filter(r => r.next_share != null); near(pear(rank(pp.map(r => r.pace)), rank(pp.map(r => r.next_share))), 0.38, 0.02, 'pace link');
const medOf = a => { a = [...a].sort((p, q) => p - q); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
near(medOf(pp.filter(r => r.pace <= 25).map(r => r.next_share)), 58, 0.02, 'after a slow season'); near(medOf(pp.filter(r => r.pace > 25).map(r => r.next_share)), 79, 0.02, 'after a better one');
const lg = g => [g.filter(r => r.after >= 0.25).length, g.length].join('/');
ok(NP.pdo.length === 34 && lg(NP.pdo.filter(r => r.peak <= -0.5)) === '2/8' && lg(NP.pdo.filter(r => r.peak > -0.5 && r.peak < 0.5)) === '3/13' && lg(NP.pdo.filter(r => r.peak >= 0.5)) === '6/13', 'lingering by the pattern at the peak');
near(pear(rank(NP.pdo.map(r => r.peak)), rank(NP.pdo.map(r => r.after))), 0.21, 0.03, 'pattern carry-over'); ok(NP.pdo_now === -2.2, 'PDO now');
let in1 = 0, in2 = 0; const capS = M.CAP / M.DEF.good * 100;
for (const e of Object.values(ev)) { const h = M.hindcast(e), L = e.pdo_w != null && e.pdo_w >= 0.25 ? 1 : 0, a = M.mix27(h.types, 100), b2 = M.mix28(h.types, L, 100);
  if (e.s1 >= M.quantile(a, .1, capS) && e.s1 <= M.quantile(a, .9, capS)) in1++; if (e.s2 >= M.quantile(b2, .1, capS) && e.s2 <= M.quantile(b2, .9, capS)) in2++; }
ok(in1 === 6 && in2 === 8, 'coverage of the 8-in-10 range ' + in1 + ' ' + in2);
const was = M.run({ ...M.DEF, pC: 70, pL: 40, szC: 4, szR: 100, sgC: 0.45 }); near(was.y27.p50, 5800, 0.01, 'the old settings, 2027'); near(was.y27.p90, 56200, 0.01, 'the old settings, 2027 high'); near(was.y28.p50, 89200, 0.01, 'the old settings, 2028');
{ const pr = /n:'Before 25 Dec'[^\n]*p:\{pC:70,pL:40,szC:4,szR:100,sgC:0\.45\}/.test(html) && !/With the signs so far/.test(html); ok(pr, 'the old settings sit on a button, and the signs button is gone'); }
// every year, for the boxes that show them all: the same series the El Nino charts are drawn from, only more of them
{ const PA = NP.pdo_all, byY = Object.fromEntries(PA.map(r => [r.y, r]));
  ok(PA.length === 126 && PA[0].y === 1900 && PA.at(-1).y === 2025 && PA.filter(r => r.nino).length === NP.pdo.length && NP.pdo.every(r => byY[r.y].nino && byY[r.y].peak === r.peak && byY[r.y].after === r.after && byY[r.y].strong === r.strong), 'every winter since 1900 holds the 34 El Nino winters unchanged');
  near(pear(rank(PA.map(r => r.peak)), rank(PA.map(r => r.after))), NP.pdo_all_link.all, 0.006, 'link across every winter'); ok(NP.pdo_all_link.all === 0.44 && NP.pdo_all_link.nino === 0.21 && NP.pdo_all_link.n === 126, 'every winter +0.44, El Nino winters +0.21');
  const cy = Object.keys(NP.cum).map(Number); ok(cy.length === 45 && Math.min(...cy) === 1981 && Math.max(...cy) === 2025 && cy.every(y => NP.cum[y].length === 12 && NP.mont[y].length === 12 && Math.abs(NP.cum[y][11] - X.share.find(r => r.y === y).s) < 1), 'running totals for every year end within a point of the year\'s share (the monthly and yearly files differ a little)');
  const py = Object.keys(NP.coast_paths).map(Number); ok(py.length === 46 && py.every(y => NP.coast_paths[y].south.length === 18 && NP.coast_paths[y].north.length === 18) && NP.coast_paths[1997].south[5] === NP.coast_paths[1996].south[17], 'water paths for every year, and they join up');
  ok((html.match(/data-ally="/g) || []).length === 5 && /var SM=\{a:'east',b:'other',m:4,all:true/.test(html) && /id="sm-play"/.test(html), 'five every-year boxes; the maps open on the two kinds, averaged'); }
// night pass 2: the watch list's counts, the tracking chart's benchmarks
const RS = NP.rest, live = RS.filter(r => r.decjan >= 10), rr = Object.fromEntries(RS.map(r => [r.y, r]));
ok(RS.length === 44 && live.length === 28 && Math.min(...live.map(r => r.nxt)) === 11 && Math.round(medOf(live.map(r => r.nxt))) === 57, 'a live winter never came before a wipe-out');
ok(rr[1982].decjan < 3 && rr[1997].decjan < 3 && Math.round(rr[2015].decjan) === 1 && Math.round(rr[2015].nxt) === 37 && rr[1982].nxt < 10 && rr[1997].nxt < 10, 'dead winters');
ok([1987, 1991, 2009, 2023].every(y => rr[y].decjan >= 10) && rr[2015].decjan < 10, 'four of five build-up winters were live');
near(0.1 * D.x.cap_now, 11200, 0.01, '10% of a good year'); near(0.09 * D.x.cap_now, 10100, 0.01, '9% of a good year'); near(D.sofar.season + 0.1 * D.x.cap_now, 21000, 0.02, 'a live winter on top of the count so far');
{ const p = 0.7, lr = 1 / 0.2, post = p / (1 - p) * lr; near(post / (1 + post), 0.92, 0.01, 'dead winter moves 70% to about 90%'); }
const J = NP.n12_jas; ok(J[2026] === 3.92 && J[1997] === 3.82 && J[1982] === 1.15 && J[2023] === 2.88, 'Nino 1+2 July-September');
ok(ev[1998].n12 === 3.47 && ev[1983].n12 === 2.84 && ev[2016].n12 === 1.74 && ev[2024].n12 === 1.34, 'Nino 1+2 winter'); ok(M.rule(3) > 0.9 && M.rule(2) < 0.3, 'rule at +3 and +2');
ok(lg(NP.pdo.filter(r => r.peak < 0.5)) === '5/21', 'cool or neutral peak: 5 of 21');
const lingerAt = t1 => t1 * M.LINGER.t1 + (1 - t1) * (5 / 7 * M.LINGER.t2 + 2 / 7 * M.LINGER.t3); near(lingerAt(0.6), 0.28, 0.02, 'linger at 60% by summer'); near(lingerAt(0.15), 0.47, 0.02, 'linger at 15% by summer'); near(lingerAt(0.3), 0.40, 0.02, 'linger at the model 30%');
ok(D.cpc.jja.join() === '33,61,6' && D.cpc.mjj.join() === '13,75,12', 'NOAA odds');
const CU = NP.cum, MT = NP.mont;
ok(CU[1998][6] === 0 && CU[1998][11] === 3.2 && CU[1983][11] === 8.8 && Math.max(CU[1983][11], CU[1998][11]) < 9 && CU[2016][5] > 6 && CU[2016][3] === 0, 'wipe-out years never passed 9%');
ok(Math.round(MT[2016][5] / 100) === 69 && Math.round(MT[2016][6] / 100) === 103 && MT[1998].slice(3, 7).reduce((a, b) => a + b) === 5 && MT[2016].slice(0, 4).reduce((a, b) => a + b) === 5, 'Monterey 2016 against 1998');
ok(Math.round(MT[1998][9] / 100) === 5 && Math.round(MT[1998][10] / 100) === 11 && Math.round(MT[1998][11] / 100) === 15 && MT[1983].slice(9).reduce((a, b) => a + b) === 1 && CU[1999][3] === 18 && CU[1984][3] === 0.4 && CU[1999][11] > 100, 'the fall of 1998 and of 1983');
ok(NP.cum_ord.med.length === 12 && NP.cum_ord.q25.every((v, i) => v <= NP.cum_ord.med[i] && NP.cum_ord.med[i] <= NP.cum_ord.q75[i]), 'ordinary band');
ok(D.x.regs.some(g => g.k === 'squid' && g.y === 2026), '2026 weekend closure'); ok(5 * 24 - 5 === 115 && 5 * 24 - 5 - 12 === 103, 'open hours');
// night pass 3: sea-surface temperature on the grounds
const CO = Object.fromEntries(NP.coast.map(r => [r.y, r])), CMn = NP.coast_mon, CP = NP.coast_paths, r1 = v => Math.round(v * 10) / 10;
ok(r1(CMn.south[10]) === 4.1 && r1(CMn.south[11]) === 5.4 && r1(CMn.north[10]) === 3.5 && r1(CMn.north[11]) === 5 && r1(4.1 * 1.8) === 7.4 && r1(5.4 * 1.8) === 9.7 && NP.coast_through === '2026-11-14', 'water in October and November 2026');
{ const prev = NP.coast.filter(r => r.y < 2026), ms = prev.reduce((a, r) => r.s_on > a.s_on ? r : a), mn = prev.reduce((a, r) => r.n_on > a.n_on ? r : a);
  ok(ms.y === 2015 && r1(ms.s_on) === 2.6 && mn.y === 1983 && r1(mn.n_on) === 2.4 && NP.coast.length === 46 && CO[2026].s_on > 4.5 && CO[2026].n_on > 4, 'warmest falls before this one');
  const warm = prev.filter(r => r.s_on >= 1 && r.nxt != null), rest = prev.filter(r => r.s_on < 1 && r.nxt != null);
  ok(warm.map(r => r.y).join() === '1983,1997,2014,2015,2018' && warm.map(r => Math.round(r.nxt)).join() === '3,3,36,37,12' && rest.length === 39 && Math.round(medOf(rest.map(r => r.nxt))) === 78, 'after a warm fall');
  ok(CO[2014].s_on > CO[1997].s_on && CO[2015].s_on > CO[1997].s_on, '2014 and 2015 were warmer in the south than 1997');
  const dj = prev.filter(r => r.s_djf != null && r.nxt != null); near(pear(rank(dj.map(r => r.s_djf)), rank(dj.map(r => r.nxt))), -0.60, 0.02, 'winter temperature link'); ok(dj.length === 44 && NP.coast_link.s_djf === -0.6, 'winter link n'); }
{ const s97 = CP[1997].south, s82 = CP[1982].south, q = (a, i0, i1) => a.slice(i0, i1 + 1).reduce((x, y) => x + y) / (i1 - i0 + 1);
  ok(Math.abs(s97[10]) < 0.25 && s97[15] < 0 && s97[16] < 0 && s97[17] < 0, 'the south was back to normal by May 1998');
  ok(q(s82, 15, 16) > q(s82, 5, 7) && r1(q(s82, 15, 17)) === 1.4, 'fall 1983 warmer than the winter before');
  ok(r1(q(s97, 15, 17)) === -0.9 && r1(q(CP[2015].south, 15, 17)) === 0.3 && r1(q(CP[2023].south, 15, 17)) === -0.5, 'fall of the year after');
  ok(ev[1998].s2 > 100 && Math.round(ev[2016].s2) === 62 && Math.round(ev[2024].s2) === 78, 'second years'); }
{ const ww = NP.coast.filter(r => r.s_djf != null && r.s_djf >= 1);
  ok(ww.map(r => r.y).join() === '1982,1997,2014,2015,2025' && ww.slice(0, 4).map(r => Math.round(r.nxt)).join() === '9,3,36,37' && r1(CO[2025].s_djf) === 1.7 && r1(CO[2023].s_djf) === 0.9 && Math.round(CO[2023].nxt) === 57, 'warm winters on the southern grounds');
  near(100 * D.sofar.year / D.x.cap_now, 13, 0.05, '2026 so far as a share of a good year'); ok(r1(CMn.south[11]) >= 5, 'about 5 above normal in early November'); }
// rev 10: the other fisheries on 1955-2025, recomputed here from the rows
{ const OS = D.x.other_start, CE = D.x.corr_era;
  const dl = (k, y) => { const g = t => k === 'squid' ? (t >= 1955 ? sq[t] : null) : (t >= OS[k] && oy[t] ? oy[t][k] : null); const a = g(y), b = g(y - 1); return a == null || b == null ? null : Math.log(Math.max(1, a)) - Math.log(Math.max(1, b)); };
  const pairs = (k, lag, keep = () => true) => { const o = []; for (let y = 1955; y <= 2025; y++) { if (!keep(y)) continue; const u = dl(k, y + lag), v = dl('squid', y); if (u == null || v == null) continue; o.push([u, v, y]); } return o; };
  const linkL = (k, lag, keep) => { const p = pairs(k, lag, keep); return [pear(rank(p.map(q => q[0])), rank(p.map(q => q[1]))), p.length]; };
  const eq = (a, b, m) => ok(Math.abs(a - b) < 0.011, m + ' ' + a.toFixed(3) + ' vs ' + b);
  for (const k of ['sardine', 'anchovy', 'mackerel', 'lobster', 'rock crab', 'urchin', 'sea cucumber']) for (const lag of [-1, 0, 1]) { const [v, n] = linkL(k, lag); eq(v, co[k]['l' + lag], 'long link ' + k + ' ' + lag); }
  ok(linkL('urchin', 0)[1] === 52 && linkL('lobster', 1)[1] === 69 && OS.urchin === 1973 && OS.lobster === 1955 && OS['rock crab'] === 1957, 'years behind the two links');
  eq(linkL('lobster', -1, y => y <= 1980)[0], CE.lob_ahead_early, 'lobster a year ahead before 1981'); eq(linkL('rock crab', -1, y => y >= 1958 && y <= 1980)[0], CE.crab_ahead_early, 'rock crab a year ahead before 1981');
  ok(CE.lob_ahead_early === -0.03 && CE.crab_ahead_early === 0.01 && CE.lob_ahead_8124 === -0.39 && CE.crab_ahead_8124 === -0.4, 'the a-year-ahead links by era');
  ok(['sardine', 'anchovy', 'mackerel'].every(k => [-2, -1, 0, 1].every(l => Math.abs(co[k]['l' + l]) <= 0.2)), 'wetfish inside 0.20');
  ok(co.urchin.free === 0.53 && co.lobster.free === 0.34 && co.lobster.early === 0.17 && co.lobster.late === 0.46 && co.lobster.n_early === 25 && co.lobster.n_late === 44, 'links without rule-set years, and lobster by era');
  const big = (k, lag) => { const p = pairs(k, lag).filter(q => q[0] !== 0 && q[1] !== 0), dn = p.filter(q => q[1] <= Math.log(2 / 3)), up = p.filter(q => q[1] >= Math.log(1.5)); return [dn.length, dn.filter(q => q[0] > 0).length, up.length, up.filter(q => q[0] > 0).length].join(); };
  ok(big('urchin', 0) === '9,0,12,8' && big('lobster', 1) === '14,3,14,10', 'squid\'s big moves: ' + big('urchin', 0) + ' | ' + big('lobster', 1));
  ok([co.urchin.dn_n, co.urchin.dn_up, co.urchin.up_n, co.urchin.up_up].join() === '9,0,12,8' && co.urchin.dn_med === -23 && co.urchin.up_med === 19 && co.lobster.dn_med === -9 && co.lobster.up_med === 8, 'card figures');
  ok(X.regs.some(g => g.k === 'sardine' && g.y === 1974 && g.y2 === 1985 && g.bind) && X.regs.some(g => g.k === 'mackerel' && g.y === 1970 && g.y2 === 1977 && g.bind), 'earlier closures'); }
// rev 10: dollars a ton; El Ninos of this one's kind; the boats-over-a-tonnage estimate
ok(D.episodes.filter(e => e.n12 != null && e.n12 >= 2.3).map(e => e.y1).join() === '1878,1983,1998', 'El Ninos hot against South America');
{ const Phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const S = 0.95, over = (n, t, x) => { if (!(n > 0) || !(t > 0)) return { n: 0, t: 0 }; const mu = Math.log(t / n) - S * S / 2, z = (Math.log(x) - mu) / S; return { n: n * (1 - Phi(z)), t: t * (1 - Phi(z - S)) }; };
  const B = Object.fromEntries(X.boats.map(b => [b.y, b])), row = y => { const b = B[y], a = over(b.pb, b.pt, 80), o = over(b.boats - b.pb, b.tons - b.pt, 80); return [a.n + o.n, (a.t + o.t) / (a.n + o.n)]; };
  console.log('boats over 80 tons:', [1981, 1983, 1996, 1997, 1998, 2021, 2022, 2023].map(y => y + ': ' + row(y)[0].toFixed(1) + ' at ' + Math.round(row(y)[1])).join('; '));
  ok(row(2022)[0] > 72 && row(2022)[0] < 78 && row(1983)[0] < 4 && row(1997)[0] < 45 && row(1996)[0] > 120, 'boats over 80 tons, by season');
  // the spread against the published shares: the top 29 of 72 boats (2023-24, 80% published), the top 52 of 64 (2014, 95% published)
  const top = (p) => { let lo = -5, hi = 5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (1 - Phi(m) > p) lo = m; else hi = m; } return 1 - Phi((lo + hi) / 2 - S); };
  near(top(29 / 72), 0.8, 0.08, 'top 29 of 72 boats'); near(top(52 / 64), 0.95, 0.03, 'top 52 of 64 boats'); }
// rev 12: Pacific maps, the box readings
{ const SE = Object.fromEntries(D.sst.events.map(e => [e.y1, e])), ndj = (e, k) => (e.box[5][k] + e.box[6][k] + e.box[7][k]) / 3, r1 = v => Math.round(v * 10) / 10;
  const others = D.sst.events.filter(e => !e.east), east = D.sst.events.filter(e => e.east && e.y1 !== 2027), mean = a => a.reduce((p, c) => p + c, 0) / a.length;
  ok(D.sst.events.length === 11 && east.map(e => e.y1).join() === '1983,1998' && others.length === 8 && SE[2027].months === 5 && D.sst.through === '2026-10', 'eleven events, two eastern, 2026 through October');
  ok(r1(ndj(SE[1983], 'n12')) === 2.9 && r1(ndj(SE[1998], 'n12')) === 4 && r1(mean(others.map(e => ndj(e, 'n12')))) === 1.1, 'off Peru, November to January');
  ok(r1(ndj(SE[1983], 'cal')) === 0.7 && r1(ndj(SE[1998], 'cal')) === 1.5 && r1(mean(others.map(e => ndj(e, 'cal')))) === 0.2 && r1(ndj(SE[2016], 'cal')) === 0.9 && r1(ndj(SE[2024], 'cal')) === 0.9, 'off California, November to January');
  const oct = k => D.sst.events.map(e => [e.box[4][k], e.y1]).sort((p, q) => q[0] - p[0]);
  ok(oct('n34')[0][1] === 2027 && oct('n12')[0][1] === 2027 && r1(SE[2027].box[4].n34) === 3.1 && r1(SE[2027].box[4].n12) === 4.7 && r1(SE[1998].box[4].n34) === 2.5 && r1(SE[1998].box[4].n12) === 3.6, 'October 2026 is the highest of the eleven');
  ok(oct('cal')[0][1] === 2016 && oct('cal')[1][1] === 2027 && r1(SE[2027].box[4].cal) === 1.9 && r1(SE[2016].box[4].cal) === 2.4, 'off California in October');
  ok(SE[2027].box[4].npac > 2 && SE[1998].box[4].npac < -1, 'the North Pacific: warm now, cool in 1997'); }
// rev 13: up the coast
{ const AR = D.areas, ay = Object.fromEntries(AR.rows.map(r => [r.y, r])), sum = (r, ks) => ks.reduce((a, k) => a + r[k], 0), sc = AR.scen, rp = v => Math.round(100 * v);
  ok(AR.rows.length === 45 && AR.rows[0].y === 1981 && AR.rows[44].y === 2025 && AR.keys.length === 10 && D.wcland.length > 5, 'port areas, 1981 to 2025');
  ok(rp(sc.w83.share.MON) === 30 && rp(sc.w83.share.SF) === 19 && rp(sc.w83.share.OR) === 19 && rp(sc.w83.north) === 68, 'where 1983 and 1984 were landed');
  ok(ay[1984].OR > Math.max(...AR.keys.filter(k => k !== 'OR').map(k => ay[1984][k])), 'Oregon ahead of every California area in 1984');
  ok(rp(sc.w98.share.SB) === 92 && sum(ay[1998], AR.north) === 10, '1998: nothing north');
  ok(rp(sc.p16.north) === 38 && Math.round(ay[2016].MON / 100) === 77 && Math.round(ay[2016].SF / 100) === 61 && Math.round(ay[2016].OR / 100) === 14, '2016 in the north');
  ok(Math.round(sum(ay[2014], AR.north) / 100) === 619 && Math.round(ay[2014].EU / 100) === 24 && Math.max(...AR.rows.map(r => sum(r, AR.north))) === sum(ay[2014], AR.north), 'the north\'s ceiling');
  ok(Math.max(...AR.rows.map(r => r.OR)) === ay[2020].OR && Math.round(ay[2020].OR / 100) === 51 && AR.rows.filter(r => r.OR >= 2000).map(r => r.y).join() === '2018,2019,2020,2021,2022', 'Oregon\'s best years');
  ok(AR.rows.filter(r => r.y < 2016 && r.OR >= 500).map(r => r.y).join() === '1985', 'Oregon before 2016');
  const G = AR.sub, F = G.orfit, wt = M.DEF.good * M.DEF.szC / 100, pt = M.DEF.good * M.DEF.szP / 100, caS = (k, a) => sc[k].share[a] / (1 - sc[k].share.OR), orule = (k, t) => M.orLine(G, G[k].north) * Math.min(1, t / F.floor);
  near(wt, 3400, 0.02, 'a wipe-out year in California'); near(wt * G.w83.north, 2000, 0.03, 'north in a 1983-84 pattern');
  near(wt * caS('w83', 'MON'), 1250, 0.03, 'Monterey'); near(wt * caS('w83', 'SF'), 800, 0.05, 'San Francisco'); near(orule('w83', wt), 1100, 0.04, 'Oregon by the rule, 1983-84 pattern'); near(orule('w98', wt), 100, 0.07, 'Oregon by the rule, 1998 pattern');
  near(pt * G.p16.north, 15900, 0.01, 'north in a 2016 pattern'); near(pt * caS('p16', 'MON'), 8400, 0.01, 'Monterey 2016'); near(pt * caS('p16', 'SF'), 6700, 0.01, 'San Francisco 2016'); near(orule('p16', pt), 2700, 0.015, 'Oregon by the rule, 2016 pattern');
  const ty = M.run(M.DEF).types; ok(ty.poor > 0.022 && ty.poor < 0.028, 'a poor year: about one chance in 40 ' + ty.poor.toFixed(3)); }
// ---- where it lands: Oregon's rule refitted here, the regional arithmetic against a Monte Carlo written here, and the figures the new panels state
{ const AR = D.areas, G = AR.sub, F = G.orfit, ay = Object.fromEntries(AR.rows.map(r => [r.y, r])), CAN = ['EU', 'FB', 'BB', 'SF', 'MON', 'MB'], CAS = ['SB', 'LA', 'SD'], sm = (r, ks) => ks.reduce((a, k) => a + r[k], 0);
  ok(M.DEF.nR === 50 && !('price' in M.DEF) && !('or27' in M.DEF) && !('or28' in M.DEF), 'dials: the wipe-out split is on one, price and Oregon are on none');
  const FY = []; for (let y = 2016; y <= 2025; y++) FY.push(y);
  const sh = FY.map(y => sm(ay[y], CAN) / sm(ay[y], CAN.concat(CAS))), orr = FY.map(y => ay[y].OR), cat = FY.map(y => sm(ay[y], CAN.concat(CAS))), cn = FY.map(y => sm(ay[y], CAN));
  const line = (xs, ys) => { const n = xs.length, mx = xs.reduce((a, v) => a + v, 0) / n, my = ys.reduce((a, v) => a + v, 0) / n; let sxy = 0, sxx = 0; xs.forEach((v, i) => { sxy += (v - mx) * (ys[i] - my); sxx += (v - mx) ** 2; }); const b = sxy / sxx; return [my - b * mx, b]; };
  const [a0, b0] = line(sh, orr), res = orr.map((v, i) => v - a0 - b0 * sh[i]), sd = Math.sqrt(res.reduce((a, v) => a + v * v, 0) / 8), r = pear(sh, orr);
  near(a0, F.a, 0.002, 'Oregon rule: what it gives with nothing north'); near(b0, F.b, 0.002, 'Oregon rule: slope'); near(sd, F.sd, 0.002, 'Oregon rule: its miss'); near(r * r, 0.69, 0.01, 'Oregon rule: 69% of the swings');
  near(a0, 400, 0.02, 'about 400 tons'); near(b0 / 10, 640, 0.01, 'about 640 a tenth'); near(sd, 1100, 0.02, 'a miss of about 1,100');
  ok(F.floor === Math.min(...cat) && F.floor_year === 2019 && Math.round(F.floor / 100) === 136, 'the smallest California year the rule was read from');
  const loo = f => FY.reduce((t, _, i) => { const k = FY.map((_, j) => j).filter(j => j !== i); return t + Math.abs(f(k, i) - orr[i]); }, 0) / FY.length;
  near(loo((k, i) => { const [a, b] = line(k.map(j => sh[j]), k.map(j => orr[j])); return Math.max(0, a + b * sh[i]); }), 910, 0.005, 'left-out miss: the rule');
  near(loo((k, i) => k.reduce((t, j) => t + orr[j], 0) / k.reduce((t, j) => t + cn[j], 0) * cn[i]), 1370, 0.005, 'left-out miss: a fixed fraction of the north');
  near(loo((k, i) => k.reduce((t, j) => t + orr[j], 0) / k.length), 1750, 0.005, 'left-out miss: the plain average');
  near(pear(cat, orr), -0.43, 0.02, 'Oregon against the California total'); near(pear(cat.map((v, i) => v - cn[i]), orr), -0.59, 0.02, 'Oregon against the south');
  ok(res.slice(7).every(v => v < 0) && Math.round(-Math.max(...res.slice(7)) / 10) === 28 && Math.round(-Math.min(...res.slice(7)) / 10) === 51, 'under the rule in all three years since the light-boat ban: ' + res.slice(7).map(Math.round));
  ok(orr.filter(v => v === 0).length === 2 && [2018, 2019, 2020, 2021].every(y => sh[y - 2016] > 0.2), 'two empty years; the big years had the catch north');
  const OG = Object.fromEntries(D.oregon.map(q => [q.y, q.t]));
  ok(Math.round(OG[1983]) === 149 && Math.round(OG[1984]) === 473 && Math.round(OG[1985]) === 876 && Math.round(OG[1998]) === 10, 'Oregon in the 1980s and 1998');
  near(D.oregon.filter(q => q.y <= 2015).reduce((t, q) => t + q.t, 0), 2300, 0.01, 'Oregon 1981-2015 in all'); near([2016, 2017, 2018, 2019, 2020].reduce((t, y) => t + OG[y], 0), 12700, 0.01, 'Oregon 2016-2020');
  ok(D.oregon.filter(q => q.t * 2000 > 4.5e6).map(q => q.y).join() === '2018,2019,2020,2021,2022' && OG[2020] * 2000 > 10e6, 'years past the 4.5 million pound review point');
  const pr = v => Math.round(100 * v);
  ok(pr(G.w83.north) === 61 && G.w98.north === 0 && pr(G.p16.north) === 35 && pr(G.o24.north) === 3 && pr(G.l84.north) === 87 && pr(G.s17.north) === 15 && pr(G.a25.north) === 8 && pr(G.ord.north) === 12, 'the north\'s share in each guide year');
  // the regional arithmetic against sampling
  const RG = M.regions(M.DEF, G), R0 = M.run(M.DEF), N = 400000, q = (a, p) => a[Math.floor(p * (a.length - 1))];
  for (const [yr, key, mix] of [[2027, 'y27', R0.mix27], [2028, 'y28', R0.mix28]]) {
    const north = new Float64Array(N), south = new Float64Array(N), og = new Float64Array(N), both = new Float64Array(N);
    for (let i = 0; i < N; i++) { let u = rnd(), c = mix[mix.length - 1]; for (const m of mix) { if (u < m.w) { c = m; break; } u -= m.w; }
      const ca = Math.min(M.CAP, c.med * Math.exp(c.sig * gauss()));
      const g = yr === 2027 ? (c.k === 'collapse' ? (rnd() < 0.5 ? 'w83' : 'w98') : M.GUIDE27[c.k]) : M.GUIDE28[c.k], s1 = G[g].north;
      const o = Math.max(0, F.a + F.b * s1 + F.sd * gauss()) * Math.min(1, ca / F.floor);
      north[i] = ca * s1; south[i] = ca * (1 - s1); og[i] = o; both[i] = ca + o; }
    for (const [nm, arr] of [['north', north], ['south', south], ['oregon', og], ['both', both]]) { arr.sort();
      for (const [p, k] of [[.1, 'p10'], [.5, 'p50'], [.9, 'p90']]) { const a = RG[key][nm][k], b = q(arr, p); ok(Math.abs(a - b) <= Math.max(90, 0.05 * b), `regions ${yr} ${nm} ${k}: model ${Math.round(a)} sampled ${Math.round(b)}`); } } }
  const t100 = v => Math.round(v / 100) * 100, t10 = v => Math.round(v / 10) * 10;
  near(RG.y27.oregon.p50, 470, 0.01, 'Oregon 2027 at the model settings'); near(RG.y28.oregon.p50, 1250, 0.01, 'Oregon 2028 at the model settings');
  ok(RG.y27.oregon.p10 === 0 && t100(RG.y27.oregon.p90) === 2200 && RG.y28.oregon.p10 === 0 && t100(RG.y28.oregon.p90) === 2700, 'Oregon ranges at the model settings');
  ok(t100(RG.y27.north.p50) === 500 && RG.y27.north.p10 === 0 && t100(RG.y27.north.p90) === 4400 && t100(RG.y27.south.p50) === 2200 && t100(RG.y27.south.p10) === 700 && t100(RG.y27.south.p90) === 7700, 'north and south at the model settings');
  ok(t100(RG.y27.both.p50) === 4100 && t100(RG.y28.both.p50) === 77200, 'both states at the model settings');
  ok(RG.y27.parts.length === 4 && RG.y28.parts.length === 5 && Math.abs(RG.y27.parts.reduce((t, c) => t + c.w, 0) - 1) < 1e-9 && Math.abs(RG.y28.parts.reduce((t, c) => t + c.w, 0) - 1) < 1e-9, 'kinds of year add to one');
  // the dials move it the right way: more chance the north holds means more in the north and in Oregon, and California is untouched
  const lo = M.regions({ ...M.DEF, nR: 0 }, G), hi = M.regions({ ...M.DEF, nR: 100 }, G);
  ok(hi.y27.north.p50 > lo.y27.north.p50 && hi.y27.oregon.p50 > lo.y27.oregon.p50 && hi.y27.south.p50 < lo.y27.south.p50 && M.run({ ...M.DEF, nR: 0 }).y27.p50 === M.run({ ...M.DEF, nR: 100 }).y27.p50, 'the wipe-out split dial');
  // north and south by season
  const SE = Object.fromEntries(AR.seasons.map(q => [q.y, q])), nsh = y => SE[y].n / (SE[y].n + SE[y].s);
  ok(AR.seasons.length === 46 && AR.seasons[0].y === 1980 && SE[2024].est && SE[2025].est && !SE[2023].est, 'seasons 1980-81 to 2025-26, the last two estimated');
  ok(Math.round(SE[1983].n / 10) === 106 && SE[1983].s === 27 && SE[1998].n === 26 && Math.round(SE[1998].s / 100) === 117 && Math.round(SE[2016].n / 100) === 150 && Math.round(SE[2016].s / 100) === 274, 'the seasons after 1982-83, 1997-98 and 2015-16');
  ok(Math.max(...AR.seasons.map(q => q.n)) === SE[2014].n && Math.round(SE[2014].n / 100) === 637 && pr(nsh(2020)) === 81 && [2022, 2023, 2024, 2025].every(y => nsh(y) < 0.1), 'the north: record, biggest share, and the last four seasons');
  ok(Math.max(...AR.seasons.map(q => q.s)) === SE[1999].s && Math.round(SE[1999].s / 100) === 1265, 'the south\'s record');
  // the three very strong El Ninos by month
  const M3 = Object.fromEntries(D.mon3.map(e => [e.y1, e.m])), tot = q => q.length > 1 ? q[0] + q[1] : q[0], yr = (y1, j) => M3[y1].slice(12 * j, 12 * j + 12);
  near(yr(1998, 1).slice(0, 9).reduce((t, q) => t + tot(q), 0), 115, 0.02, 'January to September 1998'); ok(yr(1998, 2).reduce((t, q) => t + tot(q), 0) > yr(1998, 0).reduce((t, q) => t + tot(q), 0), '1999 above 1997');
  const a83 = yr(1983, 1).slice(3); near(a83.reduce((t, q) => t + tot(q), 0), 1100, 0.04, '1983 after March'); ok(a83.reduce((t, q) => t + q[0], 0) / a83.reduce((t, q) => t + tot(q), 0) > 0.9, 'and almost all of it in the north');
  ok(yr(1983, 1).slice(3).reduce((t, q) => t + q[1], 0) < 20 && yr(1983, 2).reduce((t, q) => t + q[1], 0) < 100, 'the south empty from April 1983 through 1984');
  near(yr(2016, 1).slice(4).reduce((t, q) => t + tot(q), 0), 40900, 0.005, 'May to December 2016'); ok(Math.abs(sm(ay[2016], CAN) / sm(ay[2016], CAN.concat(CAS)) - 1 / 3) < 0.03, 'about a third of 2016 in the north');
  // the cross-check on every winter since 1952
  const RS = D.resp, xs = RS.rows.map(q => Math.max(0, q.x)), ys = RS.rows.map(q => Math.log(q.p / 100)), [ia, ib] = line(xs, ys), rr = pear(xs, ys);
  ok(RS.rows.length === 74 && RS.rows[0].y === 1952 && RS.rows[73].y === 2025, '74 winters'); near(ia, RS.fit.intercept, 0.01, 'cross-check intercept'); near(ib, RS.fit.slope, 0.01, 'cross-check slope'); near(rr * rr, 0.25, 0.03, 'about a quarter of the swing');
  const at = x => RS.fit.baseline_2027 * Math.exp(ia + ib * x); near(at(3.5), 5400, 0.02, 'cross-check at +3.5'); near(at(4.0), 3700, 0.02, 'at +4.0'); near(at(4.5), 2500, 0.03, 'at +4.5');
  ok(RS.at[0].p10 === 1700 && RS.at[0].p90 === 17400 && RS.at[0].p50 === 5400 && RS.at[1].p50 === 3700 && RS.at[2].p50 === 2500, 'cross-check readings as stated'); }
// ---- landing records a year, 2005-2021, and what the fleet panel says of them; the state's public table by area
{ const RC = Object.fromEntries(D.recs.map(r => [r.y, r])), per = y => RC[y].t / RC[y].n, yrs = (a, b) => D.recs.filter(r => r.y >= a && r.y <= b).map(r => r.t / r.n);
  ok(D.recs.length === 17 && D.recs[0].y === 2005 && D.recs[16].y === 2021, 'landing counts 2005 to 2021');
  ok(RC[2016].n === 2513 && RC[2015].n === 1497 && Math.abs(RC[2016].n / RC[2015].n - 5 / 3) < 0.02, '2016 against 2015: two-thirds more records');
  near(RC[2016].t, 40900, 0.002, '2016 catch'); near(RC[2015].t, 40600, 0.002, '2015 catch'); ok(Math.round(per(2016)) === 16 && Math.round(per(2015)) === 27, 'tons a record, 2016 and 2015');
  ok(Math.min(...yrs(2005, 2015)) >= 19.95 && Math.round(Math.max(...yrs(2005, 2015))) === 33 && Math.round(Math.min(...yrs(2016, 2021))) === 10 && Math.max(...yrs(2016, 2021)) < 19, 'loads: 20 to 33, then 10 to 19');
  ok(Math.round(per(2021)) === 15, '2021 tons a record'); near(D.x.cap_now / per(2021), 7400, 0.01, 'records a good year would take at 2021 loads');
  ok(Math.max(...D.recs.map(r => r.n)) === 4730 && RC[2011].n === 4730, 'most records on file');
  ok(D.recs.every(r => Math.abs(r.t - D.annual.find(a => a.y === r.y).t) <= 150 || r.y === 2005), 'state and PacFIN totals agree within 150 tons except 2005');
  near(RC[2005].t, 64400, 0.001, 'the state\'s 2005'); near(D.annual.find(a => a.y === 2005).t, 61400, 0.001, 'PacFIN\'s 2005');
  const ay = Object.fromEntries(D.areas.rows.map(r => [r.y, r]));
  near(ay[2005].SB - 24181, 2922, 0.01, 'the 2005 difference is all at Santa Barbara'); ok(ay[2020].SF === 2839 && ay[2020].MON === 13285 && ay[2016].MON === 7680, 'by-area figures from the state\'s table');
  ok(JSON.stringify(D.areas.estimated[2020]) === '["FB"]' && JSON.stringify(D.areas.estimated[2014]) === '["BB"]', 'one withheld area takes what is left'); }
// the moon: the short note in panel 10
{ const MO = D.moon; ok(Math.round(MO.age_oct1[0] * 100) === 3 && MO.age_oct1[1] > 0.3 && Math.round(MO.nodal[0] * 100) === 10 && MO.nodal[1] > 0.02 && MO.nodal[1] < 0.03, 'moon: alignment and tilt');
  ok(MO.newmoons.n5 === 10 && MO.newmoons.med5 === 90 && MO.newmoons.med4 === 69 && Math.abs(MO.newmoons.p - 1 / 7) < 0.01 && MO.nino_nodal[1] > 0.5 && MO.nino_metonic[1] > 0.5 && MO.years.join() === '1955,2025', 'moon: new moons and El Ninos'); }
const kr = (a, b) => pear(rank(a), rank(b)); near(kr(D.koslow.map(r => r.share), D.koslow.map(r => r.oni)), -0.34, 0.03, 'hatchlings against the winter index');
const lowest = [...D.rreas].sort((a, b) => a.v - b.v).map(r => r.y); ok(lowest[0] === 2006 && lowest[1] === 1998, 'RREAS order');
const cal = [...D.calcofi].sort((a, b) => a.share - b.share).slice(0, 2).map(r => r.y); ok(cal[0] === 1998 && cal[1] === 1984, 'CalCOFI lowest two');
// rev 23: the data made for views, and the views that come with the page
{ const CM = D.coast_monthly, yrs = Object.keys(CM.years).sort(), sum = (y, k) => (CM.years[y][k] || []).reduce((a, v) => a + (v || 0), 0), row = y => D.areas.rows.find(r => r.y === +y);
  ok(yrs[0] === '1981' && yrs[yrs.length - 1] === '2025' && yrs.length === 45, 'months by port area run 1981 to 2025');
  ok(yrs.every(y => Object.values(CM.years[y]).every(a => a.length === 12)), 'every area has twelve months');
  for (const [y, k] of [[1981, 'MON'], [1983, 'LA'], [1999, 'SB'], [2002, 'MON']]) ok(Math.abs(sum(y, k) - row(y)[k]) <= Math.max(5, 0.006 * row(y)[k]), `months add to the year: ${y} ${k}`);
  for (const [y, k] of [[2014, 'MON'], [2016, 'SB'], [2022, 'SB']]) ok(sum(y, k) <= row(y)[k] * 1.01 && sum(y, k) >= row(y)[k] * 0.9, `months shown sit within the year's total: ${y} ${k}`);
  const st = y => CM.statewide[y].reduce((a, v) => a + (v || 0), 0), ann = y => D.annual.find(a => a.y === +y).t;
  for (const y of [2010, 2016, 2024, 2025]) ok(Math.abs(st(y) - ann(y)) <= 0.02 * ann(y), `statewide months add to the page's year: ${y}`);
  ok(yrs.filter(y => +y >= 2003).every(y => CM.withheld_tons[y].every((h, m) => h == null || h <= (CM.statewide[y][m] || 0))), 'withheld tons never exceed the month');
  const B = D.blocks, by = Object.keys(B.years).sort();
  ok(by[0] === '2003' && by.length === 23 && Object.keys(B.centres).length === 116, 'blocks: 2003 to 2025, 116 blocks');
  ok(by.every(y => Object.values(B.years[y]).reduce((a, v) => a + v, 0) === B.shown_tons[y] && B.shown_tons[y] <= B.statewide_tons[y] && B.shown_tons[y] >= 0.7 * B.statewide_tons[y]), 'blocks shown fall a little short of each year, never over');
  ok(by.every(y => Object.keys(B.years[y]).every(b => B.centres[b] && B.centres[b][0] > 32 && B.centres[b][0] < 39 && B.centres[b][1] < -117 && B.centres[b][1] > -124)), 'every block has a centre off California');
  ok(B.years[2025]['807'] === 13458 && B.years[2014]['526'] === 24405 && B.centres['526'][0] === 36.6, 'blocks: spot checks');
  ok(D.sdm_boxes.by_year.length === 26 && D.sdm_boxes.by_year[0].y === 1998, 'squid-in-the-water yearly readings');
  ok(D.viewkit.js.includes('window.squid=') && D.viewkit.css.includes('--accent') && !/src=["']https?:/.test(D.viewkit.js), 'the view kit is in the page and loads nothing');
  ok(D.views_built.length === 3 && D.views_built.every(v => /^[a-z][a-z0-9-]{1,39}$/.test(v.id) && v.code.length > 500 && v.code.length <= 30000 && v.title && v.panel === 'upcoast'), 'three views come with the page, each small enough for the sidebar to republish');
  ok(html.includes("sandbox','allow-scripts allow-popups") && !html.includes('allow-same-origin'), 'views run in their own frame'); }
// rev 25: the cooperative hatchling survey, winter by winter, and what the page says of it
{ const Wn = D.winter, R = Wn.rows, ann = Object.fromEntries(D.annual.map(a => [a.y, a.t]));
  ok(R.length === 16 && R.every((r, i) => r.y === 2011 + i && r.season === r.y - 1 && r.d > 0 && r.winter === `${r.y - 1}–${String(r.y).slice(2)}`), 'sixteen winters, 2010-11 to 2025-26');
  ok(R[0].d === 189.72 && R[1].d === 376.69 && R[5].d === 0.69 && R[8].d === 3.17 && R[15].d === 3.77 && R[15].sst === 16.5, 'the counts as received');
  ok(R.every((r, i) => r.cal === (ann[r.y] ?? null) && r.nxt === (R[i + 1] ? R[i + 1].t : null)) && R[0].t === 133600 && R[9].t === 15200 && R[15].t === 84500, 'each winter sits beside its own season, the next one and the calendar year it opens');
  const lg = Math.log10, n = R.length, X_ = R.map(r => lg(r.d)), Y_ = R.map(r => lg(r.t)), mean = a => a.reduce((x, y) => x + y, 0) / a.length, mx = mean(X_), my = mean(Y_);
  const b = X_.reduce((a, c, i) => a + (c - mx) * (Y_[i] - my), 0) / X_.reduce((a, c) => a + (c - mx) ** 2, 0), a = my - b * mx, res = Y_.map((y, i) => y - a - b * X_[i]);
  near(b, Wn.fit.b, 0.002, 'slope of the line'); near(a, Wn.fit.a, 0.002, 'level of the line'); near(10 ** Math.sqrt(res.reduce((x, y) => x + y * y, 0) / (n - 2)), Wn.fit.scatter_factor, 0.01, 'scatter about the line');
  ok(Wn.fit.tenfold_fall_leaves_percent === Math.round(100 * 10 ** -Wn.fit.b) && Wn.fit.tenfold_fall_leaves_percent === 55 && Wn.fit.n === 16, 'a tenfold fall in hatchlings, in landings');
  ok(R.every(r => Math.abs(r.line - 10 ** (Wn.fit.a + Wn.fit.b * lg(r.d))) <= 250 && (r.t == null || Math.abs(r.over_line - r.t / r.line) <= 0.02)), 'what the line gives for each winter');
  const rank = v => { const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = Array(v.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  const corr = (u, v) => { const mu = mean(u), mv = mean(v); return u.reduce((s, x, i) => s + (x - mu) * (v[i] - mv), 0) / Math.sqrt(u.reduce((s, x) => s + (x - mu) ** 2, 0) * v.reduce((s, x) => s + (x - mv) ** 2, 0)); };
  const sp = (rows, kx, ky) => { const q = rows.filter(r => r[kx] != null && r[ky] != null); return [+corr(rank(q.map(r => r[kx])), rank(q.map(r => r[ky]))).toFixed(2), q.length]; };
  const late = R.filter(r => r.y >= 2015), early = R.filter(r => r.y <= 2014), med = v => { const s = [...v].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  ok(String(sp(R, 'd', 't')) === '0.82,16' && String(sp(late, 'd', 't')) === '0.63,12' && Wn.links.same_season.rank === 0.82 && Wn.links.same_season_2015_on.rank === 0.63, 'the count goes with its own season: ' + sp(R, 'd', 't') + ' ' + sp(late, 'd', 't'));
  ok(String(sp(R, 'd', 'cal')) === '0.56,15' && String(sp(late, 'd', 'cal')) === '-0.06,11' && Wn.lead.calendar_year_it_opens_2015_on.rank === -0.06, 'and has not led the calendar year it opens: ' + sp(R, 'd', 'cal') + ' ' + sp(late, 'd', 'cal'));
  const steps = k => { let same = 0, all = 0; for (let i = 1; i < n; i++) { if (R[i][k] == null || R[i - 1][k] == null) continue; all++; if ((R[i].d > R[i - 1].d) === (R[i][k] > R[i - 1][k])) same++; } return same + ' of ' + all; };
  ok(steps('t') === '13 of 15' && steps('cal') === '7 of 14' && Wn.lead.own_season_change.same_way === 13 && Wn.lead.year_on_year_change.same_way === 7, 'year-to-year steps: own season ' + steps('t') + ', the year it opens ' + steps('cal'));
  ok(Wn.lead.left_one_out_miss_factor.last_years_catch === 1.81 && Wn.lead.left_one_out_miss_factor.last_years_catch_and_count === 1.81, 'the count adds nothing to last year\'s catch');
  const lowW = late.filter(r => r.d <= 3), lowC = lowW.map(r => r.cal).filter(v => v != null);
  ok(late.length === 12 && lowW.length === 7 && lowC.length === 7 && Math.min(...lowC) === 22540 && Math.max(...lowC) === 87116, 'seven of twelve winters at 3 or under, and the years that followed');
  ok(R[5].d === 0.69 && ann[2016] === 40887 && R[13].d === 2.16 && ann[2024] === 63220 && D.episodes.filter(e => e.peak >= 1.5 && (e.y1 === 2016 || e.y1 === 2024)).length === 2 && D.episodes.every(e => !(e.y1 === 2016 || e.y1 === 2024) || !e.east), 'the two strong El Nino winters on file, neither the eastern kind');
  ok(med(early.map(r => r.d)) > 160.5 && med(early.map(r => r.d)) < 161.5 && Math.abs(med(late.map(r => r.d)) - 2.68) < 0.03 && Wn.era.times_lower === 60 && Math.max(...late.map(r => r.d)) === 18.66 && Math.min(...early.map(r => r.d)) === 70.41, 'the floor dropped after 2014');
  near(mean(early.map(r => r.t)) / mean(late.map(r => r.t)), 2.3, 0.03, 'landings across the same split');
  ok(Math.round(mean(early.map(r => r.zoo))) === 88 && Math.round(mean(R.filter(r => r.y >= 2015 && r.y <= 2019).map(r => r.zoo))) === 28 && Math.round(mean(R.filter(r => r.y >= 2020).map(r => r.zoo))) === 13, 'zooplankton in the same tows');
  const L = R[15], over = R.filter(r => r.over_line != null).sort((p, q) => q.over_line - p.over_line);
  ok(L.line === 49200 && L.t === 84500 && over[0].y === 2015 && over[1].y === 2026 && L.over_line === 1.72, 'the latest winter against the line');
  ok(Wn.label_check.dec_feb_at_the_turn === 0.96 && Wn.label_check.same_months_a_year_later < 0.5, 'which winter a labelled year is');
  for (const w of ['13 of 15 year-to-year steps', '7 of 14 steps', 'a factor of 1.81 either way', 'Seven of the 12 winters since 2015 counted 3 or under', 'from 22,500 to 87,100 tons', '0.7 in 2015–16, then 40,900 tons in 2016; 2.2 in 2023–24, then 63,200 tons in 2024',
    'counted 161', 'counts 2.7, sixty times lower', '(18.7, in 2022–23)', 'Landings fell 2.3 times', '88 on average in 2011–14, 28 in 2015–19, 13 since 2020', '3.8 per 1,000 m³, in water of 16.5 °C', 'about 49,200 tons. The season landed 84,500', 'id="c-winter"', 'id="c-winterfit"',
    'How many hatchlings are on the southern grounds?', 'hatchlings_each_winter_southern_grounds:D.winter', 'Built 25 Dec 2026'])
    ok(html.includes(w), 'the page says: ' + w);
  ok(/Van Noord and Dorval 2017/.test(Wn.source) && (html.match(/class="when"/g) || []).length === 8, 'the survey is credited by its method, and the watch list has eight readings'); }
// rev 26: the fitted forecaster, its record against two naive rules, and the settings it gave the page
{ const Fo = D.fore, R = Fo.rows, S = Fo.scores, ann = Object.fromEntries([...((D.x && D.x.share) || []).map(a => [a.y, a.t]), ...D.annual.map(a => [a.y, a.t])]), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  ok(R.length === 50 && R[0].y === 1976 && R[49].y === 2025 && R.every(r => r.actual === ann[r.y] && r.p10 <= r.p25 && r.p25 <= r.call && r.call <= r.p75 && r.p75 <= r.p90), 'fifty years called, each with its range, beside what was landed');
  const fac = (k, pick = () => true) => { const e = R.filter(pick).map(r => Math.abs(Math.log(r[k] / r.actual))); return +Math.exp(mean(e)).toFixed(2); }, ext = y => Fo.extreme_years.includes(y);
  ok(Math.abs(fac('call') - S.model.all.factor) <= 0.01 && Math.abs(fac('last') - S.last.all.factor) <= 0.01 && Math.abs(fac('half') - S.half.all.factor) <= 0.01, 'the typical misses, worked again from the rows: ' + [fac('call'), fac('last'), fac('half')]);
  ok(S.model.all.factor === 1.64 && S.last.all.factor === 1.85 && S.half.all.factor === 1.74 && S.model.all.tons === 17600 && S.last.all.tons === 20500 && S.half.all.tons === 20600, 'the scores the page states');
  ok(S.model.ordinary.factor === 1.48 && S.half.ordinary.factor === 1.49 && S.last.ordinary.factor === 1.48 && S.model.ordinary.n === 45 && Math.abs(fac('call', r => !ext(r.y)) - 1.48) <= 0.01, 'a tie in ordinary years');
  ok(S.model.extreme.factor === 4.18 && S.half.extreme.factor === 7.09 && S.last.extreme.factor === 13.23 && Math.abs(fac('call', r => ext(r.y)) - 4.18) <= 0.03, 'and a wide lead in the five extreme years');
  ok(S.model.since_2000.factor === 1.53 && S.half.since_2000.factor === 1.5 && S.last.since_2000.factor === 1.51, 'level with the naive rules since 2000');
  const in80 = R.filter(r => r.actual >= r.p10 && r.actual <= r.p90).length, in50 = R.filter(r => r.actual >= r.p25 && r.actual <= r.p75).length;
  ok(Fo.ranges.in_10_90 === 37 && Fo.ranges.in_25_75 === 25 && Math.abs(in80 - 37) <= 1 && Math.abs(in50 - 25) <= 1, 'how often its ranges held: ' + in80 + ' and ' + in50 + ' of 50');
  ok(Fo.margin.half.better_in === 0.86 && Fo.margin.years_model_closer_than_half === 27 && R.filter(r => Math.abs(Math.log(r.call / r.actual)) < Math.abs(Math.log(r.half / r.actual))).length === 27, 'the margin over the half-and-half rule');
  const cw = Fo.fit.cliff_weights, tot = Object.values(cw).reduce((a, b) => a + b, 0); ok(tot > 0.97 && tot <= 1.001 && cw['2.6'] + cw['2.8'] > 0.85 && Fo.fit.cliff_middle === 2.8 && Fo.fit.past_cliff === 0.052 && Fo.fit.hot_grounds_per_degree === 0.4, 'where the record puts the cliff, and what lies past it');
  const inp = Object.fromEntries(Fo.inputs.map(r => [r.y, r])); ok(inp[2016].nE === 2.19 && inp[2024].nE === 2.25 && inp[1983].nE === 2.86 && inp[1998].nE === 4.1 && inp[2027].nE === 5.21 && inp[1983].share < 0.2 && inp[1998].share < 0.2 && inp[2016].share > 0.4 && inp[2024].share > 1, 'the four falls on either side of the cliff, and this one');
  const y7 = Fo.y2027, q = y7.q; ok(y7.level === 63220 && q.p10 === 1200 && q.p25 === 2000 && q.p50 === 3300 && q.p75 === 5600 && q.p90 === 9900 && y7.under_10000 === 0.9 && Math.abs(y7.over_20000 - 1 / 30) < 0.005 && y7.nE_record === 4.1 && y7.nE_record_year === 1997, 'the 2027 call');
  const med = [49758, 70624, 26136, 63220, 87116].sort((a, b) => a - b)[2]; ok(med === 63220 && [2021, 2022, 2023, 2024, 2025].every((y, i) => ann[y] === [49758, 70624, 26136, 63220, 87116][i]) && Fo.collapse_years.includes(2026), 'its level: the middle of 2021 to 2025, with 2026 left out as a collapse year');
  ok(Fo.dials.pC === M.DEF.pC && Math.abs(Fo.dials.szC - M.DEF.szC) <= 0.15 && Fo.dials.collapse_spread === M.DEF.sgC && Fo.dials.largest_gap_in_chance < 0.02, 'the page\'s wipe-out settings are the forecaster\'s curve');
  const r = M.run(M.DEF); near(r.y27.p50, q.p50, 0.06, 'the page\'s 2027 middle against the forecaster\'s'); near(r.y27.p10, q.p10, 0.09, 'low end'); near(r.y27.p90, q.p90, 0.02, 'high end');
  near(r.y27.p50, 3500, 0.015, '2027 middle at the model settings'); near(r.y27.p10, 1300, 0.02, '2027 low'); near(r.y27.p90, 10000, 0.01, '2027 high'); near(r.y28.p50, 76000, 0.005, '2028 middle'); near(r.y28.p10, 2900, 0.02, '2028 low'); near(r.y28.p90, 112000, 0.005, '2028 high');
  const y8 = Fo.y2028, T2 = Fo.after_strong_falls; ok(y8.strong_falls === 12 && T2.length === 12 && T2.filter(t => t.sS_next > 1).map(t => t.fall).join() === '1957,1982' && y8.second_year_share_middle === 1.31 && Math.round(1.31 * y7.level / 1000) === 83 && y8.best_since_2015 === 87116 && T2.filter(t => t.collapse).length === 2, 'what followed the twelve strong falls');
  near(M.DEF.szR / 100 * M.DEF.good, 1.31 * y7.level, 0.02, 'the rebound setting is 1.3 times the level'); ok(M.DEF.pL === 25, 'lingering warm water: one in four');
  for (const w of ['its typical miss was a factor of 1.64', 'Last year’s catch missed by 1.85 and the half-and-half rule by 1.74', 'off by 17,600 a year, against 20,500 and 20,600', 'missed by a factor of 4.2, the half-and-half rule by 7.1 and last year’s catch by 13', '(1.53 against 1.50 and 1.51)',
    'in 86 draws of 100', 'in 27 of the 50 years', 'in 37 of 50 years', 'Its half range held 25', 'Level 63,200 tons', 'Middle 3,300 tons, half of outcomes between 2,000 and 5,600, 8 in 10 between 1,200 and 9,900', 'from 70% to 97%', 'from 4% to 3% of a good year',
    'A rebound is now 75% of a good year, not 100%', 'about 83,000 tons now, and no year has passed 87,100 since 2014', 'Lingering warm water is 25%, not 40%', 'after 2 of the 12', 'The weight sits at +2.6 to +2.8 °C', 'ran +2.2 and +2.3', 'ran +2.9 and +4.1', '2026 ran +5.2',
    'about 3,400 tons in California', 'about one chance in 40', 'id="c-fore"', 'id="c-cliff"', 'id="t-fore"', "n:'Before 25 Dec'", "else if(p==='forecaster')o.forecaster=D.fore;", 'wipe-out 3%, poor 40%, ordinary 57%; then rebound 75%'])
    ok(html.includes(w), 'the page says: ' + w); }
const r0 = M.run(M.DEF), f = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v > 1 ? Math.round(v) : +v.toFixed(3)]));
console.log('2027', JSON.stringify(f(r0.y27))); console.log('2028', JSON.stringify(f(r0.y28)));
for (const e of Object.values(ev)) { const h = M.hindcast(e); console.log(e.y1, 'y1 rule', h.y1.toFixed(1), 'landed', e.s1, '| y2 rule', h.y2.toFixed(1), 'landed', e.s2); }
console.log(bad ? bad + ' CHECKS FAILED' : 'all checks pass');
process.exit(bad ? 1 : 0);
