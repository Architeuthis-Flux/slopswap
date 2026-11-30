import fs from 'node:fs'; import {createRequire} from 'node:module';
const require=createRequire(import.meta.url); const M=require('/home/claude/work/squid2/model.js');
const D=JSON.parse(fs.readFileSync('/home/claude/work/long/page_data.json','utf8')), X=JSON.parse(fs.readFileSync('/home/claude/work/long/extra.json','utf8'));
const ev=D.events.filter(e=>X.ev2[e.y1]).map(e=>({...e,s1:X.ev2[e.y1].s1,s2:X.ev2[e.y1].s2}));
const cap=M.CAP/M.DEF.good*100; let in1=0,in2=0,in2b=0,half1=0,half2=0; const rows=[];
for(const e of ev){
  const c=M.rule(e.n12),non=1-c,felt=1/(1+Math.exp(-(e.n12-0.6)/0.25)),hit=non*felt,m=M.DEF.mildShare/100;
  const ty={collapse:c,poor:hit*(1-m),mild:hit*m+non*(1-felt)};
  const L=(e.pdo_w!=null&&e.pdo_w>=0.25)?1:0;
  const a=M.mix27(ty,100), b=M.mix28(ty,L,100), b2=M.mix28(ty,0.4,100);
  const q=(mix,f)=>M.quantile(mix,f,cap);
  const r={y:e.y1,s1:e.s1,lo1:+q(a,.1).toFixed(1),hi1:+q(a,.9).toFixed(1),s2:e.s2,lo2:+q(b,.1).toFixed(1),hi2:+q(b,.9).toFixed(1),lo2b:+q(b2,.1).toFixed(1),hi2b:+q(b2,.9).toFixed(1)};
  if(e.s1>=r.lo1&&e.s1<=r.hi1)in1++; if(e.s2>=r.lo2&&e.s2<=r.hi2)in2++; if(e.s2>=r.lo2b&&e.s2<=r.hi2b)in2b++;
  if(e.s1>=q(a,.25)&&e.s1<=q(a,.75))half1++; if(e.s2>=q(b2,.25)&&e.s2<=q(b2,.75))half2++;
  rows.push(r);
}
console.table(rows);
console.log('inside the 8-in-10 range: year after',in1,'of',ev.length,'| second year (ocean known)',in2,'| second year (ocean not known, 40%)',in2b,'| inside the middle half: y1',half1,'y2',half2);
// what the evidence-adjusted dials give
for(const [n,p] of [['model',{}],['pace 80',{pC:80}],['pdo 30',{pL:30}],['both',{pC:80,pL:30}],['both25',{pC:80,pL:25}]]){const r=M.run({...M.DEF,...p});
  console.log(n,'2027',Math.round(r.y27.p50),Math.round(r.y27.p10),Math.round(r.y27.p90),'u10',r.y27.under10.toFixed(2),'| 2028',Math.round(r.y28.p50),Math.round(r.y28.p10),Math.round(r.y28.p90),'u10',r.y28.under10.toFixed(2),'o50',r.y28.over50.toFixed(2));}
