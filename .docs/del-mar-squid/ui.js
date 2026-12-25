(function(){
var M=SquidModel,D=JSON.parse(document.getElementById('data').textContent),X=D.x;
var $=function(s){return document.querySelector(s);};
var KEY='dmsquid.v2',P={};
function fresh(){var o={};for(var k in M.DEF)o[k]=M.DEF[k];return o;}
var DEF0=fresh();                 /* the model as built: M.DEF itself moves when its settings are changed through Ask Claude */
P=fresh();
/* ---------- state: this browser, or the link */
(function load(){
  try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in M.DEF)if(typeof s[k]==='number'&&isFinite(s[k]))P[k]=s[k];}catch(e){}
  try{var h=new URLSearchParams(location.hash.slice(1));h.forEach(function(v,k){var n=parseFloat(v);if(k in M.DEF&&isFinite(n))P[k]=n;});}catch(e){}
})();
function save(){try{var k,own=false;for(k in M.DEF)if(P[k]!==M.DEF[k])own=true;if(own)localStorage.setItem(KEY,JSON.stringify(P));else localStorage.removeItem(KEY);}catch(e){}}
function link(){var q=[];for(var k in DEF0)if(P[k]!==DEF0[k])q.push(k+'='+P[k]);return location.origin+location.pathname+(q.length?'#'+q.join('&'):'');}

/* ---------- words and numbers */
function tons(x){var r=x>=1000?100:10;return (Math.round(x/r)*r).toLocaleString('en-US');}
function pc(x){return Math.round(x*100)+'%';}
function pct(x){return (x<10?Math.round(x*10)/10:Math.round(x))+'%';}
function sgn(x,d){d=d==null?1:d;var k=Math.pow(10,d),v=Math.round(Math.abs(x)*k+1e-9)/k;return (v===0?'':x>0?'+':'−')+v.toFixed(d);}
var SEASON={DJF:'Dec–Feb',JFM:'Jan–Mar',FMA:'Feb–Apr',MAM:'Mar–May',AMJ:'Apr–Jun',MJJ:'May–Jul',JJA:'Jun–Aug',JAS:'Jul–Sep',ASO:'Aug–Oct',SON:'Sep–Nov',OND:'Oct–Dec',NDJ:'Nov–Jan'};
function seas(s){var a=s.split(' ');return (SEASON[a[0]]||a[0])+' '+a[1];}
function evName(y1){return (y1-1)+'–'+String(y1).slice(2);}
var TLAB={t1:'by summer',t2:'fall or winter',t3:'not by winter'};
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* ---------- the dials, in groups; a size is a share of a good year and is shown in tons as well */
function share(v){return pct(v)+' · '+tons(P.good*v/100)+' tons';}
var GROUPS=[
 {h:'The three big calls',items:[
  {k:'good',label:'A good year for today’s fleet',min:70000,max:118000,step:1000,fmt:function(v){return tons(v)+' tons';},
   hint:'Four in five ordinary years since 2010 came in under 111,900. 2025 landed 87,100; the season limit is 118,000. The fleet stepped up around 2010 (panel 06).'},
  {k:'pC',label:'Chance 2027 is a wipe-out, like 1983 or 1998',min:0,max:100,step:1,fmt:function(v){return v+'%';},
   hint:'The fitted forecaster’s figure (section 05). The record puts the cliff at +2.6 to +2.8 °C in the eastern Pacific’s fall heat; this fall ran +5.2. It still leaves about 1 chance in 10 of more than 10,000 tons. Until 25 December this dial sat at 70%, by judgment.'},
  {k:'pL',label:'Chance the water is still warm off California in 2028',min:0,max:100,step:1,fmt:function(v){return v+'%';},
   hint:'This decides whether 2028 comes back. It stayed warm after 7 of the 20 strong El Niños since 1854: after 1 of 9 that turned to La Niña by summer, and after 6 of 11 that turned later or not at all. The dial sits at 25%: the southern grounds themselves were still hot a fall later after 2 of the 12 strong El Niño falls since 1940, and the North Pacific is in its cool pattern now (section 05). It sat at 40% until 25 December.'}]},
 {h:'2027: what lands',items:[
  {k:'szC',label:'A wipe-out year lands',min:0.5,max:15,step:.1,fmt:share,hint:'1998 landed 3.2% of a good year and 1983 landed 8.8%, both with some winter catch from before the squid left. The forecaster puts a wipe-out at about 5% of what the fleet has lately been landing, which is 3% of a good year now (section 05). More of today’s boats keep fishing in a bad year (panel 06), which is a reason to move it up.'},
  {k:'mildShare',label:'If it is not a wipe-out: an ordinary year, not a poor one',min:0,max:100,step:1,fmt:function(v){return v+'%';},hint:'Ordinary is like 2024. Poor is like 1958, 1973 or 2016.'},
  {k:'szP',label:'A poor year lands',min:15,max:70,step:1,fmt:share,hint:'1958 landed 43% of a good year, 1973 42%, 2016 37% and 1992 20%.'},
  {k:'szM',label:'An ordinary year after an El Niño lands',min:40,max:100,step:1,fmt:share,hint:'2024 landed 57%.'}]},
 {h:'2028: what comes back',items:[
  {k:'szR',label:'After a wipe-out, if the ocean cools',min:60,max:112,step:1,fmt:share,hint:'1999 landed 103% of a good year. The dial sits at 75%: two years after a strong El Niño fall the catch has run at 1.3 times the fleet’s level, about 83,000 tons now, and no year has passed 87,100 since 2014 (section 05).'},
  {k:'szL',label:'After a wipe-out, if it stays warm',min:0.5,max:20,step:.1,fmt:share,hint:'1984 landed 2.7%.'},
  {k:'szS',label:'After a poor year, if it stays warm',min:30,max:100,step:1,fmt:share,hint:'2017 landed 62% and 1993 landed 61%.'}]},
 {h:'Up the coast',items:[
  {k:'nR',label:'If it is a wipe-out: what is left is in the north',min:0,max:100,step:1,fmt:function(v){return v+'%';},
   hint:'Two wipe-outs on record. In 1983 and 1984, 61% of what California landed crossed the dock north of Point Conception. In 1998 nothing did. This moves the north, the south and Oregon; California’s total stays where it is.'}]}
];
/* the range first, worst to best with the model in the middle; then the years to start from. The two ends are the worst and
   the best the record shows, each number from a real year, not the ends of the sliders. */
var PRESETS=[
 {n:'Byrne model (Worst Case)',g:'range',t:'2027 is a wipe-out the size of 1998 (3.2% of a good year): the warm-water rule taken at its word. 2028 is a second lost year like 1984 six times in ten, the rate when La Niña does not arrive by winter (3 of 5), and a rebound otherwise. A good year taken as the top quarter of ordinary years since 2005 (99,000 tons). Nothing lands north of Point Conception, as in 1998.',
  p:{good:99000,pC:100,pL:60,szC:3.2,szL:2.7,nR:0,szR:100,sgC:0.45}},
 {n:'Model',g:'range',t:'Where the fitted forecaster puts it (section 05): a wipe-out 97 times in 100 in 2027, about 3,500 tons in the middle; warm water lingering 1 time in 4 in 2028, and a rebound to three quarters of a good year otherwise.',p:{pC:97,pL:25,mildShare:17}},
 {n:'Best Case',g:'range',t:'The best year after a strong El Niño for today’s fleet, 2024 (57% of a good year), then a recovery like 2025. A good year taken as the top tenth of ordinary years since 2010 (115,000 tons).',
  p:{good:115000,pC:0,pL:0,mildShare:100,szM:57}},
 {n:'Before 25 Dec',g:'was',t:'The settings this page carried until 25 December 2026, set by judgment from the same record: a wipe-out 7 times in 10 at 4% of a good year, warm water lingering 4 times in 10, and a rebound to a full good year.',p:{pC:70,pL:40,szC:4,szR:100,sgC:0.45}},
 {n:'1998 again',g:'same',t:'Hot against South America (+3.5 °C off Peru in the peak winter), then La Niña by summer. Nothing was landed in the north.',p:{pC:100,pL:0,nR:0,szC:3.2,szR:100,sgC:0.45}},
 {n:'1983 again',g:'same',t:'Hot against South America (+2.8 °C off Peru), and the warm water stayed a second year. What was landed came mostly from the north.',p:{pC:100,pL:100,nR:100,sgC:0.45}},
 {n:'2016 again',g:'other',t:'A different kind: +1.7 °C off Peru, with the warm water mostly out in mid-Pacific. This one is the eastern kind.',p:{pC:0,pL:100,mildShare:0}},
 {n:'2024 again',g:'other',t:'A different kind: +1.3 °C off Peru, and upwelling held off California. This one is the eastern kind.',p:{pC:0,pL:0,mildShare:100}}
];
/* figures the reader knows better than the public record: kept in this browser only */
var EKEY=KEY+'-edits',ED={boats:{},minTons:80};
try{var es=JSON.parse(localStorage.getItem(EKEY)||'{}');if(es&&typeof es==='object'){if(es.boats&&typeof es.boats==='object')ED.boats=es.boats;if(typeof es.minTons==='number'&&isFinite(es.minTons))ED.minTons=es.minTons;}}catch(e){}
function saveEd(){try{localStorage.setItem(EKEY,JSON.stringify(ED));}catch(e){}}
/* swap an element's words for a number box; done(number) on Enter or on leaving it, done(null) on Escape or nothing typed */
function typeIn(host,val,done,step){
  if(host.querySelector('input'))return;
  var inp=document.createElement('input'),fin=false;inp.type='number';inp.className='edin';inp.value=val;if(step)inp.step=step;inp.setAttribute('inputmode','decimal');
  function end(ok){if(fin)return;fin=true;var v=parseFloat(inp.value);host.textContent='';done(ok&&isFinite(v)?v:null);}
  host.textContent='';host.appendChild(inp);inp.focus();try{inp.select();}catch(e){}
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();end(true);}else if(e.key==='Escape'){e.preventDefault();end(false);}});
  inp.addEventListener('blur',function(){end(true);});
}
var outs={},inputs={},CASES=[];
(function build(){
  var host=$('#dials');
  GROUPS.forEach(function(gp){var hh=document.createElement('h3');hh.textContent=gp.h;host.appendChild(hh);gp.items.forEach(function(it){
    var w=document.createElement('div');w.className='dial',f=(M.DEF[it.k]-it.min)/(it.max-it.min);
    w.innerHTML='<div class="dl"><label for="d-'+it.k+'">'+it.label+'</label><span class="dv"><output id="o-'+it.k+'"></output><button type="button" class="ed" aria-label="Type a value for this dial" title="Type a value">✎</button></span></div>'+
      '<div class="track"><input type="range" id="d-'+it.k+'" min="'+it.min+'" max="'+it.max+'" step="'+it.step+'">'+
      '<i class="tick" id="tk-'+it.k+'" title="model" style="left:calc('+(f*100)+'% + '+(0.55-1.1*f)+'rem)"></i></div><p class="hint">'+it.hint+'</p>';
    host.appendChild(w);
    var inp=w.querySelector('input'),out=w.querySelector('output');
    inputs[it.k]=inp;outs[it.k]=function(){out.textContent=it.fmt(P[it.k]);};
    inp.value=P[it.k];
    inp.addEventListener('input',function(){P[it.k]=parseFloat(inp.value);sync();});
    w.querySelector('.ed').addEventListener('click',function(){typeIn(out,it.show?it.show(P[it.k]):P[it.k],function(v){
      if(v!=null){v=it.unshow?it.unshow(v):v;P[it.k]=Math.max(it.min,Math.min(it.max,v));sync();}outs[it.k]();},it.estep||it.step);});
  });});
  var ph=$('#presets');
  var PG={range:'The range: worst case, the model, best case',was:'What the page said before the forecaster was fitted',same:'Same kind of El Niño as this one: hot against South America',other:'A different kind: the warm water stayed out in mid-Pacific'},lastG='',cases=null;
  PRESETS.forEach(function(pr){
    if(pr.g!==lastG){lastG=pr.g;var gl=document.createElement('span');gl.className='pgl';gl.textContent=PG[pr.g];ph.appendChild(gl);
      if(pr.g==='range'){cases=document.createElement('div');cases.className='cases';ph.appendChild(cases);}}
    var b=document.createElement('button');b.textContent=pr.n;if(pr.t)b.title=pr.t;if(pr.g==='other')b.className='otherkind';
    b.addEventListener('click',function(){P=fresh();for(var k in pr.p)P[k]=pr.p[k];sync();});
    if(pr.g!=='range'){ph.appendChild(b);return;}
    /* a range button carries its own two middles, so the three can be read side by side */
    var o=fresh(),k,R,box=document.createElement('div'),nums=document.createElement('small');for(k in pr.p)o[k]=pr.p[k];R=M.run(o);
    box.className='case'+(pr.n==='Model'?' mid':'');nums.innerHTML='<i>2027</i> '+tons(R.y27.p50)+'<br><i>2028</i> '+tons(R.y28.p50);
    box.appendChild(b);box.appendChild(nums);cases.appendChild(box);CASES.push({pr:pr,nums:nums,b:b,p0:pr.p});
  });
  $('#reset').addEventListener('click',function(){P=fresh();sync();try{history.replaceState(null,'',location.pathname);}catch(e){}});
  $('#share').addEventListener('click',function(){
    var u=link(),done=function(){var c=$('#copied');c.hidden=false;setTimeout(function(){c.hidden=true;},2500);};
    try{history.replaceState(null,'',u);}catch(e){}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,function(){prompt('Copy this link',u);});else prompt('Copy this link',u);
  });
})();

/* when the model's settings move: the mark on each dial and the figures under the three range buttons follow */
function modelMoved(){
  GROUPS.forEach(function(gp){gp.items.forEach(function(it){var t=document.getElementById('tk-'+it.k),f=(M.DEF[it.k]-it.min)/(it.max-it.min);if(t)t.style.left='calc('+(f*100)+'% + '+(0.55-1.1*f)+'rem)';});});
  var k0,amended=false;for(k0 in DEF0)if(M.DEF[k0]!==DEF0[k0])amended=true;
  CASES.forEach(function(c){if(c.pr.n==='Model'){c.pr.p={};for(var q in c.p0)c.pr.p[q]=M.DEF[q];c.b.title=amended?'Where the model sits, as changed through Ask Claude.':c.pr.t;}});
  CASES.forEach(function(c){var o=fresh(),k,R;for(k in c.pr.p)o[k]=c.pr.p[k];R=M.run(o);c.nums.innerHTML='<i>2027</i> '+tons(R.y27.p50)+'<br><i>2028</i> '+tons(R.y28.p50);});
}
/* ---------- drawing helpers */
var NS='http://www.w3.org/2000/svg';
function S(tag,at,par,txt){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e;}
function stage(id,h){var host=document.getElementById(id);host.textContent='';var w=Math.max(280,host.clientWidth||600);
  var svg=S('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':host.getAttribute('data-label')||''},host);return {svg:svg,w:w,h:h,host:host};}
function css(v){return 'var(--'+v+')';}
function lin(d0,d1,r0,r1){return function(x){return r0+(x-d0)/(d1-d0)*(r1-r0);};}
function logs(d0,d1,r0,r1){var a=Math.log(d0),b=Math.log(d1);return function(x){return r0+(Math.log(Math.max(x,d0))-a)/(b-a)*(r1-r0);};}
D.episodes.forEach(function(e){e.east=e.n12!=null&&e.n12>=2.3;});
var STRONG={};D.episodes.forEach(function(e){if(e.peak>=1.5)STRONG[e.y1]=e;});
function ncol(east){return css(east?'nino-e':'accent');}
/* older readings sit back: a year's strength on the page, from y0 (dimmest) to y1 (full) */
function fade(y,y0,y1,lo){lo=lo==null?.3:lo;var f=Math.max(0,Math.min(1,(y-y0)/(y1-y0)));return (lo+(1-lo)*f*f).toFixed(2);}
/* colour follows value: a poor reading to a strong one runs red, amber, green (the same three as the odds bars) */
function mixc(a,b,t){return 'color-mix(in oklab,var(--'+a+') '+Math.round((1-t)*100)+'%,var(--'+b+'))';}
function vcol(t){t=Math.max(0,Math.min(1,t));return t<.5?mixc('c-bad','c-mid',t*2):mixc('c-mid','c-good',(t-.5)*2);}
function tcol(x){return vcol(x<=10000?.3*x/10000:x<=50000?.3+.4*(x-10000)/40000:.7+.3*(x-50000)/50000);}
function scol(p){return tcol(p/100*X.cap_now);}
/* the mark for a year after a strong El Nino peaked */
function tri(g,cx,y,yr){return S('path',{d:'M'+(cx-4)+','+(y-10)+'L'+(cx+4)+','+(y-10)+'L'+cx+','+(y-4)+'Z',fill:ncol(STRONG[yr]&&STRONG[yr].east),'pointer-events':'none'},g);}
/* El Nino seasons along a year axis: a gold bar under the axis for each one since 1854, taller and brighter the stronger it was */
var SEAS3=['DJF','JFM','FMA','MAM','AMJ','MJJ','JJA','JAS','ASO','SON','OND','NDJ'];
function sfrac(s,end){var a=s.split(' ');return +a[1]+(SEAS3.indexOf(a[0])+(end?1:0))/12;}
var NINO=D.episodes.map(function(e){return {a:sfrac(e.start),b:sfrac(e.end,1),peak:e.peak,st:e.strength,east:e.east,lab:seas(e.start)+' to '+seas(e.end)};});
NINO.push({a:2026+4/12,b:2026.92,peak:D.facts.oni,st:'very strong',east:true,lab:'Apr–Jun 2026 on, still running'});
function ninoAxis(svg,xf,y,x0,x1){
  NINO.forEach(function(n){
    if(n.b<=x0||n.a>=x1)return;
    var a=xf(Math.max(n.a,x0)),b=xf(Math.min(n.b,x1)),lv=n.peak>=2?3:n.peak>=1.5?2:n.peak>=1?1:0,wd=Math.max(2,b-a);
    var g=mk(svg,T('El Niño, '+n.st,n.lab+'<br>peak '+sgn(n.peak,1)+' °C in the central Pacific'+(n.east?'<br>hot against South America: the same kind as 2026':'')),1);
    S('rect',{class:'barv',x:a.toFixed(1),y:y+2,width:wd.toFixed(1),height:[2,3,4.5,6][lv],rx:1,fill:ncol(n.east),'fill-opacity':n.east?1:[.4,.6,.85,1][lv]},g);
    S('rect',{x:(a-2).toFixed(1),y:y,width:(wd+4).toFixed(1),height:12,fill:'transparent'},g);
  });
}
/* one hue, deeper with the value: for a reading that is neither good nor bad */
function seq(t,hue){t=Math.max(0,Math.min(1,t));return 'color-mix(in oklab,var(--'+(hue||'h2')+') '+Math.round(30+70*t)+'%,var(--panel))';}
document.querySelectorAll('.panel').forEach(function(p,i){p.style.setProperty('--c','var(--h'+(i%6+1)+')');});
/* a mark: a group that carries its own words; under the pointer it lights and the rest of its drawing dims */
function mk(svg,tipv,o){var g=S('g',{class:'mk'},svg);g.style.setProperty('--o',o==null?1:o);g._tip=tipv;return g;}
var tip=$('#tip'),lit=null;
function point(e){
  var t=e.target.closest&&(e.target.closest('.mk')||e.target.closest('[data-tip]'));
  if(lit&&lit!==t){lit.classList.remove('on');var s0=lit.ownerSVGElement;if(s0)s0.classList.remove('hov');if(lit._off)lit._off();lit=null;}
  if(!t){tip.hidden=true;return;}
  if(t.classList.contains('mk')){lit=t;t.classList.add('on');if(t.ownerSVGElement)t.ownerSVGElement.classList.add('hov');}
  var words=t._tip?(typeof t._tip==='function'?t._tip(e):t._tip):t.getAttribute('data-tip');
  tip.innerHTML=words;tip.hidden=false;
  var r=tip.getBoundingClientRect(),vw=document.documentElement.clientWidth;
  tip.style.left=Math.max(6,Math.min(vw-r.width-6,e.clientX+12))+'px';tip.style.top=Math.max(6,e.clientY-r.height-12)+'px';
}
document.addEventListener('pointermove',point);document.addEventListener('pointerdown',point);
function T(head,body){return '<b>'+head+'</b>'+(body?'<br>'+body:'');}

/* ---------- 03: the record with the two estimates */
function drawHist(R){
  var st=stage('c-hist',300),w=st.w,svg=st.svg,L=44,Rm=8,T0=14,B=40;
  var yrs=[];for(var y=1981;y<=2028;y++)yrs.push(y);
  var bw=(w-L-Rm)/yrs.length,x=function(y){return L+(y-1981)*bw;},Y=lin(0,150000,300-B,T0);
  [0,50000,100000,150000].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},svg,v?v/1000+'k':'0');});
  S('line',{x1:L,x2:w-Rm,y1:Y(P.good),y2:Y(P.good),stroke:css('dim'),'stroke-width':1.5,'stroke-dasharray':'5 4'},svg);
  S('line',{x1:L,x2:w-Rm,y1:Y(M.CAP),y2:Y(M.CAP),stroke:css('line'),'stroke-width':1},svg);
  var by={};D.annual.forEach(function(a){by[a.y]=a.t;});
  var gap=Math.min(2,bw*.2),bar=Math.min(24,bw-gap),narrow=bw<11;
  yrs.forEach(function(y){
    var cx=x(y)+bw/2;if(by[y]==null)return;
    var hot=!!STRONG[y],h=Math.max(1.5,Y(0)-Y(by[y]));
    var g=mk(svg,T(y,tons(by[y])+' tons'+(hot?'<br>year after the '+evName(y)+' El Niño peaked':'')),fade(y,1981,2025,.45));
    S('rect',{class:'barv',x:cx-bar/2,y:Y(0)-h,width:bar,height:h,rx:Math.min(3,bar/3),fill:tcol(by[y])},g);if(hot)tri(g,cx,Y(0)-h,y);
    S('rect',{x:x(y),y:T0,width:bw,height:300-B-T0,fill:'transparent'},g);
    if(narrow?(hot&&y!==1988&&y!==1992):(hot||y===1981))S('text',{x:cx,y:300-B+21,'text-anchor':'middle',class:hot?'lab':''},svg,bw<30?"'"+String(y).slice(2):y);
  });
  [[2027,R.y27],[2028,R.y28]].forEach(function(a){
    var cx=x(a[0])+bw/2,q=a[1],bx=Math.max(6,Math.min(24,bw-2));
    var g=mk(svg,T(a[0]+' estimate','middle '+tons(q.p50)+' tons<br>8 in 10 between '+tons(q.p10)+' and '+tons(q.p90)),1);
    S('line',{x1:cx,x2:cx,y1:Y(q.p10),y2:Y(q.p90),stroke:tcol(q.p50),'stroke-width':2},g);
    S('rect',{class:'barv',x:cx-bx/2,y:Y(q.p75),width:bx,height:Math.max(3,Y(q.p25)-Y(q.p75)),rx:2,fill:tcol(q.p50)},g);
    S('line',{x1:cx-bx/2-3,x2:cx+bx/2+3,y1:Y(q.p50),y2:Y(q.p50),stroke:css('c-now'),'stroke-width':3},g);
    S('rect',{x:x(a[0]),y:T0,width:bw,height:300-B-T0,fill:'transparent'},g);
  });
  var halo={'paint-order':'stroke',stroke:css('panel'),'stroke-width':4,'stroke-linejoin':'round'};
  halo.x=L+4;halo.y=Y(M.CAP)-4;S('text',halo,svg,'season limit 118k');
  if(narrow)S('text',{x:w-Rm,y:T0-2,'text-anchor':'end',class:'lab'},svg,"'27 '28");
  else S('text',{x:x(2028),y:300-B+21,'text-anchor':'middle',class:'lab'},svg,bw<34?"'27 '28":'2027  2028');
  if(D.sofar){var sf=D.sofar,c26=x(2026)+bw/2,h26=Math.max(2,Y(0)-Y(sf.year));
    var g26=mk(svg,T('2026 so far','about '+tons(sf.year)+' tons through '+sf.through+'<br>'+sf.season.toLocaleString('en-US')+' since the season opened on 1 April ('+sf.pct+'% of the limit)<br>plus about '+tons(sf.janmar)+' in January–March<br>not final'),1);
    S('rect',{class:'barv',x:c26-bar/2,y:Y(0)-h26,width:bar,height:h26,rx:Math.min(3,bar/3),fill:tcol(sf.year),'fill-opacity':.35,stroke:tcol(sf.year),'stroke-width':1.2,'stroke-dasharray':'3 2'},g26);
    S('rect',{x:x(2026),y:T0,width:bw,height:300-B-T0,fill:'transparent'},g26);}
  ninoAxis(svg,function(yf){return L+(yf-1981)*bw;},300-B,1981,2029);
  S('text',{x:L,y:300-4},svg,'short tons, California, calendar year');
}

/* ---------- 03: where the weight sits, and where past years would land */
var HEV=D.events.filter(function(e){return e.s1!=null;});
function drawDist(R){
  var rowH=146,st=stage('c-dist',rowH*2+30),w=st.w,svg=st.svg,L=46,Rm=14;
  var Xs=logs(500,150000,L,w-Rm),tk=[1000,3000,10000,30000,100000];
  var rows=[{y:2027,mix:R.mix27,q:R.y27,pts:HEV.map(function(e){return {yr:e.y1,v:e.s1};})},
            {y:2028,mix:R.mix28,q:R.y28,pts:HEV.map(function(e){return {yr:e.y1+1,v:e.s2};})}];
  rows.forEach(function(r,i){
    var top=i*rowH+8,base=top+52;
    tk.forEach(function(v){S('line',{x1:Xs(v),x2:Xs(v),y1:top,y2:base,class:'grid-l'},svg);});
    var n=160,pts=[],mx=0,a=Math.log(500),b=Math.log(150000),j;
    for(j=0;j<=n;j++){var lx=a+(b-a)*j/n,d=M.dens(r.mix,lx);pts.push([lx,d]);if(d>mx)mx=d;}
    var path='M'+L+','+base;pts.forEach(function(p){path+='L'+(L+(p[0]-a)/(b-a)*(w-Rm-L)).toFixed(1)+','+(base-p[1]/mx*44).toFixed(1);});path+='L'+(w-Rm)+','+base+'Z';
    S('path',{d:path,fill:css('dim'),opacity:.3},svg);
    S('line',{x1:L,x2:w-Rm,y1:base,y2:base,class:'ax'},svg);
    S('line',{x1:Xs(r.q.p10),x2:Xs(r.q.p90),y1:base+7,y2:base+7,stroke:tcol(r.q.p50),'stroke-width':2},svg);
    S('rect',{x:Xs(r.q.p25),y:base+4,width:Math.max(3,Xs(r.q.p75)-Xs(r.q.p25)),height:6,rx:2,fill:tcol(r.q.p50)},svg);
    S('line',{x1:Xs(r.q.p50),x2:Xs(r.q.p50),y1:base+1,y2:base+13,stroke:css('c-now'),'stroke-width':3},svg);
    S('text',{x:4,y:top+16,class:'lab','font-size':14},svg,r.y);
    var cl=[];
    r.pts.map(function(p){return {yr:p.yr,v:p.v,x:Xs(Math.min(150000,p.v/100*P.good))};}).sort(function(p,q){return p.x-q.x;}).forEach(function(p){
      var c=cl[cl.length-1];if(c&&p.x-c.x1<30){c.it.push(p);c.x1=p.x;}else cl.push({it:[p],x0:p.x,x1:p.x});
      var g=mk(svg,T(p.yr,pct(p.v)+' of a good year then<br>'+tons(Math.min(M.CAP*1.3,p.v/100*P.good))+' tons with today’s fleet'),fade(p.yr,1958,2025,.35));
      S('circle',{class:'dot',cx:p.x,cy:base+22,r:4.5,fill:tcol(p.v/100*P.good),stroke:css('panel'),'stroke-width':2},g);
      S('circle',{cx:p.x,cy:base+22,r:11,fill:'transparent'},g);
    });
    if(ALLY.dist)X.share.forEach(function(q){var x=Xs(Math.max(500,Math.min(150000,q.s/100*P.good))),g=mk(svg,T(q.y,pct(q.s)+' of a good year then<br>'+tons(Math.min(M.CAP*1.3,q.s/100*P.good))+' tons with today’s fleet'),1);
      S('line',{x1:x,x2:x,y1:base+15,y2:base+29,stroke:tcol(q.s/100*P.good),'stroke-width':1.4,opacity:.55},g);S('rect',{x:x-3,y:base+13,width:6,height:18,fill:'transparent'},g);});
    var edge=[];
    cl.forEach(function(c){
      for(var i=0;i<c.it.length;i+=3){
        var t=c.it.slice(i,i+3).map(function(p){return "'"+String(p.yr).slice(2);}).join(' '),half=t.length*3.4,ln=i/3;
        var cx=Math.max(L+half,Math.min(w-Rm-half,(c.x0+c.x1)/2));
        while(edge[ln]!=null&&cx-half<edge[ln]+6)ln++;
        edge[ln]=cx+half;
        S('text',{x:cx,y:base+38+ln*12,'text-anchor':'middle'},svg,t);
      }
    });
  });
  allyCap('dist','Ticks: every year from 1955 to 2025, the same on both lines.');
  var ay=rowH*2+22;tk.forEach(function(v){S('text',{x:Xs(v),y:ay,'text-anchor':'middle'},svg,v>=1000?v/1000+'k':v);});
  if(w>520)S('text',{x:w-Rm,y:ay,'text-anchor':'end'},svg,'tons');
}

/* ---------- 04: the swing */
function drawSwing(){
  var H=320,st=stage('c-swing',H),w=st.w,svg=st.svg,L=40,Rm=10,T0=12,B=40;
  var Xk=lin(-9,26,L,w-Rm),Y=lin(-2.8,3.4,H-B,T0),cl=function(z){return Math.max(-2.8,Math.min(3.4,z));};
  S('rect',{x:L,y:Y(-0.5),width:w-Rm-L,height:Y(-2.8)-Y(-0.5),fill:css('c-record'),opacity:.1},svg);
  [-2,-1,0,1,2,3].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},svg,sgn(v,0));});
  S('text',{x:w-Rm-4,y:Y(-2.8)-6,'text-anchor':'end'},svg,'La Niña water');
  var mo=['Apr','Jul','Oct','Jan','Apr','Jul','Oct','Jan','Apr','Jul','Oct','Jan'];
  for(var k=-9,i=0;k<=26;k+=3,i++){S('line',{x1:Xk(k),x2:Xk(k),y1:H-B,y2:H-B+4,class:'ax'},svg);if(w>520||i%2===1)S('text',{x:Xk(k),y:H-B+16,'text-anchor':'middle'},svg,mo[i]);}
  [[-4.5,w>520?'year it built':'built'],[5.5,'year after'],[17.5,'second year']].forEach(function(a){S('text',{x:Xk(a[0]),y:H-6,'text-anchor':'middle',class:'lab'},svg,a[1]);});
  [0,12,24].forEach(function(k){S('line',{x1:Xk(k),x2:Xk(k),y1:T0,y2:H-B,class:'grid-l','stroke-dasharray':'2 3'},svg);});
  var gr=S('linearGradient',{id:'g-temp',gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:Y(3),y2:Y(-2.2)},S('defs',{},svg));
  [[0,'c-bad'],[.42,'c-mid'],[.58,'dim'],[1,'c-record']].forEach(function(a){S('stop',{offset:a[0],style:'stop-color:var(--'+a[1]+')'},gr);});
  var hd=S('circle',{r:5,fill:css('c-now'),stroke:css('panel'),'stroke-width':2,visibility:'hidden','pointer-events':'none'});
  function dpath(v){var d='',pen=false;v.forEach(function(z,i){if(z==null){pen=false;return;}d+=(pen?'L':'M')+Xk(i-9).toFixed(1)+','+Y(cl(z)).toFixed(1);pen=true;});return d;}
  function series(v,y1,name,tail,o,at){
    var g=mk(svg,function(e){
      var r=svg.getBoundingClientRect(),k=Math.round(-9+(e.clientX-r.left-L)/(w-Rm-L)*35),i=Math.max(0,Math.min(35,k+9));
      while(i>0&&v[i]==null)i--;if(v[i]==null)return T(name,tail);
      hd.setAttribute('cx',Xk(i-9));hd.setAttribute('cy',Y(cl(v[i])));hd.setAttribute('visibility','visible');
      var m=i-9,yr=y1+Math.floor(m/12),mm=((m%12)+12)%12;
      return T(name,MON[mm]+' '+yr+': '+sgn(v[i])+' °C'+(tail?'<br>'+tail:''));
    },o);
    g._off=function(){hd.setAttribute('visibility','hidden');};
    at.d=dpath(v);at.fill='none';at.class='vis';at['stroke-linejoin']='round';S('path',at,g);
    S('path',{d:at.d,fill:'none',stroke:'transparent','stroke-width':12},g);
    return g;
  }
  D.paths.slice().sort(function(a,b){return a.y1-b.y1;}).forEach(function(p){
    var e=STRONG[p.y1];
    series(p.v,p.y1,evName(p.y1)+' El Niño','peak '+sgn(p.peak)+' °C; La Niña '+(e.months!=null?'after '+e.months+' months':'did not follow'),fade(p.y1,1854,2024,.22),{stroke:'url(#g-temp)','stroke-width':2});
  });
  S('path',{d:dpath(D.now),fill:'none',stroke:css('panel'),'stroke-width':7},svg);
  series(D.now,2027,'2026 so far','NOAA’s three-month index',1,{stroke:css('c-now'),'stroke-width':3.5,'stroke-linecap':'round'});
  var last=-1;D.now.forEach(function(z,i){if(z!=null)last=i;});
  S('circle',{cx:Xk(last-9),cy:Y(D.now[last]),r:5,fill:css('c-now'),stroke:css('panel'),'stroke-width':2,'pointer-events':'none'},svg);
  S('text',{x:Xk(last-9)+9,y:Y(D.now[last])-8,class:'lab','paint-order':'stroke',stroke:css('panel'),'stroke-width':4,'stroke-linejoin':'round','pointer-events':'none'},svg,'2026: '+sgn(D.now[last]));
  svg.appendChild(hd);
}
function drawMonths(){
  var st=stage('c-months',170),w=st.w,svg=st.svg,L=10,Rm=58,B=34,Xm=lin(0,24,L+8,w-Rm);
  S('line',{x1:L,x2:w-6,y1:170-B,y2:170-B,class:'ax'},svg);
  [0,3,6,9,12,15,18,21,24].forEach(function(m){S('line',{x1:Xm(m),x2:Xm(m),y1:170-B,y2:170-B+4,class:'ax'},svg);S('text',{x:Xm(m),y:170-B+16,'text-anchor':'middle'},svg,m);});
  S('text',{x:w-6,y:170-B+16,'text-anchor':'end'},svg,'never');S('text',{x:L,y:166},svg,'months');
  var stack={};
  D.episodes.filter(function(e){return e.peak>=1.5;}).sort(function(a,b){return b.y1-a.y1;}).forEach(function(e){
    var m=e.months==null?'n':Math.min(24,e.months),n=stack[m]=(stack[m]||0)+1,cx=m==='n'?w-22:Xm(m),cy=170-B-10-(n-1)*13;
    var g=mk(svg,T(evName(e.y1)+' El Niño',e.strength+', peak '+sgn(e.peak)+' °C<br>'+(e.months==null?'no La Niña before the next El Niño':'La Niña water after '+e.months+' months')),fade(e.y1,1854,2024,.25));
    S('circle',{class:'dot',cx:cx,cy:cy,r:5,fill:vcol(e.months==null?0:1-Math.min(1,(e.months-2)/12)),stroke:css('panel'),'stroke-width':1.5},g);
  });
}
function tables(){
  var st=D.episodes.filter(function(e){return e.peak>=1.5;}),vs=st.filter(function(e){return e.peak>=2;});
  $('#n-all').textContent=D.episodes.length;$('#n-strong').textContent=st.length;$('#n-vs').textContent=vs.length;
  function row(src,grp,era){var r=D.rates.filter(function(x){return x.source===src&&x.group.indexOf(grp)===0&&x.era===era;})[0];return r?'<td class="r">'+r.n+'</td><td class="r t1">'+r.t1+'</td><td class="r t2">'+r.t2+'</td><td class="r t3">'+r.t3+'</td>':'<td colspan="4"></td>';}
  var h='<thead><tr><th>Strong El Niños</th><th class="r">Count</th><th class="r">La Niña by summer</th><th class="r">In fall or winter</th><th class="r">Not by winter</th></tr></thead><tbody>';
  [['ERSSTv5','Strong','whole record','1854–2024, ERSST'],['ERSSTv5','Strong','before 1950','before 1950'],['ERSSTv5','Strong','1950 onward','since 1950'],['ERSSTv5','Very strong','whole record','very strong only'],['HadISST1','Strong','whole record','1870–2024, HadISST']].forEach(function(a){h+='<tr><td>'+a[3]+'</td>'+row(a[0],a[1],a[2])+'</tr>';});
  $('#t-rates').innerHTML=h+'</tbody>';
  var g=D.gergis.filter(function(x){return x.group.indexOf('Strong')===0;}),ga=g.filter(function(x){return x.era==='1525–2002';})[0],gb=g.filter(function(x){return x.era==='1525–1849';})[0];
  $('#gergis').textContent='Of '+ga.n+' strong-or-stronger El Niño runs in it, '+ga.next_year+' were followed by a La Niña the next year ('+pc(ga.next_year/ga.n)+') and '+ga.within2+' within two ('+pc(ga.within2/ga.n)+'). Before 1850 it is '+gb.next_year+' of '+gb.n+'.';
  h='<thead><tr><th>El Niño</th><th class="r">Peak °C</th><th>Strength</th><th>La Niña water first reached</th><th>Turned</th><th>HadISST says</th></tr></thead><tbody>';
  D.episodes.slice().reverse().forEach(function(e){h+='<tr><td>'+seas(e.start)+' to '+seas(e.end)+'</td><td class="r">'+sgn(e.peak)+'</td><td>'+e.strength+'</td><td>'+(e.months!=null?e.months+' months after it ended':'not before the next El Niño')+'</td><td class="'+e.timing+'">'+TLAB[e.timing]+'</td><td>'+(e.had_timing?TLAB[e.had_timing]+' (peak '+sgn(e.had_peak)+')':'no record')+'</td></tr>';});
  $('#t-eps').innerHTML=h+'</tbody>';
  /* other fisheries */
  var NM={sardine:'Sardine',anchovy:'Anchovy',mackerel:'Mackerel (Pacific and jack)',lobster:'Spiny lobster','rock crab':'Rock crab',urchin:'Red urchin','sea cucumber':'Sea cucumber'};
  function cc(v){return v==null?'<td></td>':'<td class="r'+(Math.abs(v)>=0.3?' sig':'')+'">'+sgn(v,2)+'</td>';}
  h='<thead><tr><th>Fishery</th><th class="r">A year before squid</th><th class="r">Same year</th><th class="r">A year after squid</th><th class="r">Years</th></tr></thead><tbody>';
  X.corr.slice().sort(function(a,b){return clink(b)-clink(a);}).forEach(function(r){var s=clink(r)>=.3;h+='<tr'+(s?' class="linked"':'')+'><td>'+NM[r.species]+(s?' <span class="pill">linked</span>':'')+'</td>'+cc(r['l-1'])+cc(r.l0)+cc(r.l1)+'<td class="r dimc">'+r.n+', from '+r.start+'</td></tr>';});
  $('#t-corr').innerHTML=h+'</tbody>';
  var oy={};X.other.forEach(function(o){oy[o.y]=o;});var by={};D.annual.forEach(function(a){by[a.y]=a.t;});
  h='<thead><tr><th>Year</th><th class="r">Squid</th><th class="r">Sardine</th><th class="r">Mackerel</th><th class="r">Anchovy</th></tr></thead><tbody>';
  [1983,1984,1998,2016,2024,2025].forEach(function(y){var o=oy[y];h+='<tr><td>'+y+'</td><td class="r">'+tons(by[y])+'</td><td class="r">'+tons(o.sardine)+'</td><td class="r">'+tons(o.mackerel)+'</td><td class="r">'+tons(o.anchovy)+'</td></tr>';});
  $('#t-fall').innerHTML=h+'</tbody>';
  sofarLine();
  boatsTable();
}
/* ---------- 06: how many boats landed more than so many tons. The state publishes no catch by boat, so the count is worked out:
   each group's landings are spread over its boats on a bell curve in the logarithm, as wide as the published shares imply
   (29 boats made 80% of the 2023-24 catch; 52 of 64 made 95% in 2014; 45 of 57 made 95% in a season reported in 2019). */
function Phi(z){var t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p;}
var BSIG=.95,BROWS=[[1981,''],[1982,''],[1983,'wipe-out'],[1984,'wipe-out'],[1996,''],[1997,'wipe-out'],[1998,'wipe-out'],[1999,''],[2020,''],[2021,''],[2022,''],[2023,'wipe-out, mild']];
BROWS[BROWS.length-1][1]='';
function over(n,t,x){if(!(n>0)||!(t>0))return {n:0,t:0};if(!(x>0))return {n:n,t:t};var mu=Math.log(t/n)-BSIG*BSIG/2,z=(Math.log(x)-mu)/BSIG;return {n:n*(1-Phi(z)),t:t*(1-Phi(z-BSIG))};}
function boatRow(b){var mine=ED.boats[b.y];if(mine!=null)return {n:mine,per:mine>0?b.tons/mine:0,mine:true};
  var a=over(b.pb,b.pt,ED.minTons),o=over(b.boats-b.pb,b.tons-b.pt,ED.minTons),n=a.n+o.n;return {n:n,per:n>=.5?(a.t+o.t)/n:0,mine:false};}
function boatsTable(){
  var bt={};X.boats.forEach(function(b){bt[b.y]=b;});
  var h='<thead><tr><th>Season</th><th class="r">Boats over '+ED.minTons.toLocaleString('en-US')+' tons</th><th class="r">Tons a boat among them</th><th class="r">Permit boats that landed</th><th class="r">Every boat with a landing</th></tr></thead><tbody>';
  BROWS.forEach(function(a){var b=bt[a[0]],r=boatRow(b);
    h+='<tr><td>'+a[0]+'–'+String(a[0]+1).slice(2)+(a[1]?' <span class="pill">'+a[1]+'</span>':'')+'</td><td class="r" style="white-space:nowrap"><span class="bn'+(r.mine?' mine':'')+'">'+(r.mine?r.n+' (yours)':r.n<.5?'none':'about '+Math.round(r.n))+'</span><button type="button" class="ed" data-y="'+b.y+'" aria-label="Type the number of boats for this season" title="Type the number of boats">✎</button></td><td class="r">'+(r.per?Math.round(r.per).toLocaleString('en-US'):'–')+'</td><td class="r dimc">'+b.pb+'</td><td class="r dimc">'+b.boats+'</td></tr>';});
  $('#t-boats').innerHTML=h+'</tbody>';
  [].slice.call(document.querySelectorAll('#t-boats .ed')).forEach(function(bn){bn.addEventListener('click',function(){var y=+bn.getAttribute('data-y'),sp=bn.parentNode.querySelector('.bn'),r=boatRow(bt[y]);
    typeIn(sp,Math.round(r.n),function(v){if(v!=null&&v>=0&&v<=400){ED.boats[y]=Math.round(v);saveEd();}boatsTable();},1);});});
  var br=$('#bt-reset');if(br)br.hidden=!Object.keys(ED.boats).length;
}
/* ---------- 05: the rule on past years */
/* ---------- the fitted forecaster: every year it was tested on, and where the record puts the cliff */
function drawFore(){
  var Fo=D.fore;if(!Fo||!document.getElementById('c-fore'))return;
  var f27=Fo.y2027,q=f27.q,rows=Fo.rows.slice(),lg=function(v){return Math.log(v)/Math.LN10;},kt=function(v){return v>=1000?(v/1000)+'k':String(v);};
  rows.push({y:2027,lev:f27.level,p10:q.p10,p25:q.p25,call:q.p50,p75:q.p75,p90:q.p90,actual:null,pcol:f27.under_20pct_of_level,nE:f27.nE,sS:f27.sS,next:true});
  /* a: range, call and catch, year by year, on a log scale so that a miss by a factor looks the same at any size */
  var n=rows.length,H=340,st=stage('c-fore',H),w=st.w,svg=st.svg,L=40,Rm=10,T0=14,B=24,lo=400,hi=250000,Y=lin(lg(lo),lg(hi),H-B,T0),bw=(w-L-Rm)/n,cx=function(i){return L+(i+.5)*bw;},cl=function(v){return Math.max(lo,Math.min(hi,v));};
  [1000,3000,10000,30000,100000].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(lg(v)),y2:Y(lg(v)),class:'grid-l'},svg);S('text',{x:L-6,y:Y(lg(v))+4,'text-anchor':'end'},svg,kt(v));});
  S('text',{x:L+4,y:T0-3},svg,'tons a year');
  var named={1976:1,1983:1,1998:1,2016:1,2027:1};if(bw>9){named[1990]=1;named[2008]=1;}
  rows.forEach(function(r,i){
    var miss=r.actual!=null?Math.max(r.call/r.actual,r.actual/r.call):null,x=cx(i),half=Math.max(2.2,Math.min(7,bw*.42));
    var g=mk(svg,T(r.next?'2027, the call now':String(r.y),'call: '+tons(r.call)+' tons<br>8 in 10 between '+tons(r.p10)+' and '+tons(r.p90)+
      (r.actual!=null?'<br>landed: '+tons(r.actual)+(miss<1.1?', on the call':', off by a factor of '+miss.toFixed(1))+'<br>last year’s catch said '+tons(r.last)+'; half-and-half said '+tons(r.half):'')+
      '<br>chance of a collapse: '+Math.round(100*r.pcol)+'%<br>the fall before: east Pacific '+sgn(r.nE)+' °C, southern grounds '+sgn(r.sS)+' °C'),1);
    S('line',{x1:x,x2:x,y1:Y(lg(cl(r.p10))),y2:Y(lg(cl(r.p90))),stroke:css('dim'),'stroke-width':1.2,opacity:.75},g);
    S('line',{x1:x,x2:x,y1:Y(lg(cl(r.p25))),y2:Y(lg(cl(r.p75))),stroke:css('dim'),'stroke-width':Math.max(2.4,Math.min(6,bw*.45))},g);
    S('line',{x1:x-half,x2:x+half,y1:Y(lg(cl(r.call))),y2:Y(lg(cl(r.call))),stroke:css('ink'),'stroke-width':2},g);
    if(r.actual!=null)S('circle',{class:'dot',cx:x,cy:Y(lg(cl(r.actual))),r:Math.max(2.4,Math.min(4.5,bw*.36)),fill:tcol(r.actual),stroke:css('panel'),'stroke-width':1},g);
    if(r.pcol>=.3)S('path',{d:'M'+(x-4).toFixed(1)+','+(T0+1)+'h8l-4,6z',fill:css('accent')},g);
    S('rect',{x:x-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    if(named[r.y])S('text',{x:r.next?x+bw/2:x,y:H-7,'text-anchor':r.next?'end':'middle',class:r.next||r.pcol>=.3||r.y===1983?'lab':''},svg,"'"+String(r.y).slice(2));
  });
  /* the scores */
  var tb=document.getElementById('t-fore'),SCO=Fo.scores,nm={model:'The fitted forecaster',half:'Half last year, half the five-year average',last:'Last year’s catch'},x2=function(v){return '×'+v.toFixed(2);};
  if(tb)tb.innerHTML='<thead><tr><th>Called each December</th><th>Typical miss</th><th>Ordinary years ('+SCO.model.ordinary.n+')</th><th>The '+SCO.model.extreme.n+' extreme years</th><th>Since 2000</th><th>Tons off, a year</th></tr></thead><tbody>'+
    ['model','half','last'].map(function(k){var s=SCO[k];return '<tr><th>'+nm[k]+'</th><td>'+x2(s.all.factor)+'</td><td>'+x2(s.ordinary.factor)+'</td><td>'+x2(s.extreme.factor)+'</td><td>'+x2(s.since_2000.factor)+'</td><td>'+tons(s.all.tons)+'</td></tr>';}).join('')+'</tbody>';
  var fs=document.getElementById('fore-say');
  if(fs)fs.innerHTML='These settings come from a forecaster fitted to the record. Run on every year from 1976 to 2025, knowing only the years before, its typical miss was a factor of '+SCO.model.all.factor.toFixed(2)+'; last year’s catch missed by '+SCO.last.all.factor.toFixed(2)+
    ' and half last year plus half the five-year average by '+SCO.half.all.factor.toFixed(2)+'. Its own figure for 2027 is '+tons(q.p50)+' tons, 8 in 10 between '+tons(q.p10)+' and '+tons(q.p90)+' (section 05).';
  /* b: next year's catch against the east Pacific's heat the fall before */
  if(!document.getElementById('c-cliff'))return;
  var H2=290,s2=stage('c-cliff',H2),w2=s2.w,v2=s2.svg,L2=42,B2=36,R2=12,X=lin(-2.4,5.7,L2,w2-R2),Yc=lin(lg(.02),lg(4),H2-B2,14),cw=Fo.fit.cliff_weights,mx=0,k;
  for(k in cw)mx=Math.max(mx,cw[k]);
  for(k in cw)S('rect',{x:X(+k-.1),y:14,width:X(+k+.1)-X(+k-.1),height:H2-B2-14,fill:css('accent'),opacity:(.42*cw[k]/mx).toFixed(3),'pointer-events':'none'},v2);
  [.03,.1,.3,1,3].forEach(function(v){S('line',{x1:L2,x2:w2-R2,y1:Yc(lg(v)),y2:Yc(lg(v)),class:v===1?'ax':'grid-l'},v2);S('text',{x:L2-6,y:Yc(lg(v))+4,'text-anchor':'end'},v2,Math.round(v*100)+'%');});
  [-2,-1,0,1,2,3,4,5].forEach(function(v){S('text',{x:X(v),y:H2-B2+15,'text-anchor':'middle'},v2,(v>0?'+':v<0?'−':'')+Math.abs(v));});
  S('text',{x:w2-R2,y:H2-5,'text-anchor':'end'},v2,'east Pacific, Oct–Nov, °C above normal');
  S('text',{x:L2+4,y:11},v2,'next year’s catch, share of the level');
  S('line',{x1:X(f27.nE),x2:X(f27.nE),y1:14,y2:H2-B2,stroke:css('ink'),'stroke-width':1.4,'stroke-dasharray':'4 3','pointer-events':'none'},v2);
  wlab(v2,X(f27.nE)-5,28,'end','2026: '+sgn(f27.nE),'lab');
  var lab={1973:'l',1983:'r',1984:'r',1998:'l',2016:'r',2024:'r',1960:'r'};
  Fo.inputs.forEach(function(r){
    if(r.share==null||r.nE==null)return;
    var px=X(r.nE),py=Yc(lg(Math.max(.02,Math.min(4,r.share)))),g=mk(v2,T('Fall '+(r.y-1)+', then '+r.y,'east Pacific '+sgn(r.nE)+' °C in October and November<br>'+r.y+' landed '+pct(100*r.share)+' of the level<br>southern grounds '+sgn(r.sS)+' °C'),1);
    S('circle',{class:'dot',cx:px,cy:py,r:lab[r.y]?5:3.6,fill:vcol((lg(r.share)-lg(.03))/(lg(1.6)-lg(.03))),stroke:css('panel'),'stroke-width':1.2},g);
    if(lab[r.y])wlab(v2,px+(lab[r.y]==='r'?8:-8),py+4,lab[r.y]==='r'?'start':'end',"'"+String(r.y).slice(2),'');
  });
}
function drawHind(){
  var H=330,st=stage('c-hind',H),w=st.w,svg=st.svg,L=40,Rm=10,T0=14,B=42,rows=X.share,y0=rows[0].y,y1=rows[rows.length-1].y;
  var bw=(w-L-Rm)/(y1-y0+1),Xc=function(y){return L+(y-y0+.5)*bw;},Y=lin(0,150,H-B,T0),tight=bw<8,ev={};
  HEV.forEach(function(e){var h=M.hindcast(e);ev[e.y1]={e:e,h:h,act:e.s1,mod:h.y1,two:0};ev[e.y1+1]={e:e,h:h,act:e.s2,mod:h.y2,two:1};});
  [0,50,100,150].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},svg,v+'%');});
  S('line',{x1:L,x2:w-Rm,y1:Y(100),y2:Y(100),stroke:css('dim'),'stroke-width':1.2,'stroke-dasharray':'5 4'},svg);
  /* the two years the rule speaks for, after each strong El Nino, as a pale band */
  HEV.forEach(function(e){S('rect',{x:(Xc(e.y1)-bw/2).toFixed(1),y:T0,width:(2*bw).toFixed(1),height:H-B-T0,fill:css('ink'),opacity:.06},svg);
    S('text',{x:Xc(e.y1)+bw/2,y:H-B+21,'text-anchor':'middle',class:'lab'},svg,"'"+String(e.y1).slice(2));});
  for(var y=1960;y<=2020;y+=10)S('text',{x:Xc(y),y:H-B+35,'text-anchor':'middle'},svg,y);
  /* the catch record, every year, coloured by how good the year was */
  var gr=S('linearGradient',{id:'g-hind',gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:Y(100),y2:Y(0)},S('defs',{},svg));
  [[0,'c-good'],[.5,'c-mid'],[1,'c-bad']].forEach(function(a){S('stop',{offset:a[0],style:'stop-color:var(--'+a[1]+')'},gr);});
  var dl='',da='M'+Xc(y0).toFixed(1)+','+Y(0);
  rows.forEach(function(r,i){var p=Xc(r.y).toFixed(1)+','+Y(Math.min(150,r.s)).toFixed(1);dl+=(i?'L':'M')+p;da+='L'+p;});
  S('path',{d:da+'L'+Xc(y1).toFixed(1)+','+Y(0)+'Z',fill:css('dim'),opacity:.1,'pointer-events':'none'},svg);
  S('path',{d:dl,fill:'none',stroke:'url(#g-hind)','stroke-width':2,'stroke-linejoin':'round','pointer-events':'none'},svg);
  /* the rule's call: a white dashed branch that leaves the catch line at each strong El Nino and runs through the two years it speaks for.
     The space between the branch and the catch is the miss. */
  var sh={};rows.forEach(function(r){sh[r.y]=Math.min(150,r.s);});
  HEV.forEach(function(e){var h=M.hindcast(e),xp=Xc(e.y1-1).toFixed(1),xa=Xc(e.y1).toFixed(1),xb=Xc(e.y1+1).toFixed(1),a0=Y(sh[e.y1-1]).toFixed(1),a1=Y(sh[e.y1]).toFixed(1),a2=Y(sh[e.y1+1]).toFixed(1),m1=Y(Math.min(150,h.y1)).toFixed(1),m2=Y(Math.min(150,h.y2)).toFixed(1);
    S('path',{d:'M'+xp+','+a0+'L'+xa+','+a1+'L'+xb+','+a2+'L'+xb+','+m2+'L'+xa+','+m1+'Z',fill:css('ink'),opacity:.2,'pointer-events':'none'},svg);
    S('path',{d:'M'+xp+','+a0+'L'+xa+','+m1+'L'+xb+','+m2,fill:'none',stroke:css('ink'),'stroke-width':2.6,'stroke-dasharray':'5 3','stroke-linejoin':'round','stroke-linecap':'round','pointer-events':'none'},svg);});
  rows.forEach(function(r){
    var cx=Xc(r.y),ya=Y(Math.min(150,r.s)),v=ev[r.y],words='landed '+pct(r.s)+' of a good year then<br>'+tons(r.t)+' tons';
    if(v){var d=v.act-v.mod,ad=Math.abs(d);
      words='the '+(v.two?'second year':'year')+' after the '+evName(v.e.y1)+' El Niño<br>The rule called <b>'+pct(v.mod)+'</b> of a good year.<br>The fleet landed <b>'+pct(v.act)+'</b> ('+tons(r.t)+' tons).<br>'+
        (ad<10?'Close: within '+Math.max(1,Math.round(ad))+' points.':d>0?'The fleet beat the rule by '+Math.round(ad)+' points.':'The rule was too high by '+Math.round(ad)+' points.');}
    var g=mk(svg,T(r.y,words),1);
    S('line',{class:'vis',x1:cx,x2:cx,y1:T0,y2:H-B,stroke:'transparent','stroke-width':1},g);
    if(v){var ym=Y(Math.min(150,v.mod)),big=Math.abs(v.act-v.mod)>=25;
      S('circle',{class:'dot',cx:cx,cy:ym,r:tight?3.8:5.2,fill:css('ink'),stroke:css('panel'),'stroke-width':1.5},g);
      S('circle',{class:'dot',cx:cx,cy:ya,r:tight?3.4:4.6,fill:scol(v.act),stroke:css('panel'),'stroke-width':1.5},g);
      if(big&&!(tight&&Math.abs(v.act-v.mod)<35))S('text',{x:cx+(v.two?6:-6),y:(ya+ym)/2+4,'text-anchor':v.two?'start':'end',class:'lab','paint-order':'stroke',stroke:css('panel'),'stroke-width':3,'stroke-linejoin':'round'},g,sgn(v.act-v.mod,0));
    }
    S('rect',{x:(cx-bw/2).toFixed(1),y:T0,width:bw.toFixed(1),height:H-B-T0,fill:'transparent'},g);
  });
  ninoAxis(svg,function(yf){return L+(yf-y0)*bw;},H-B,y0,y1+1);
}
function eventsTable(){
  var h='<thead><tr><th>El Niño</th><th class="r">Peak warmth off Peru</th><th>La Niña</th><th class="r">Year after, share of a good year then</th><th class="r">In today’s tons</th><th class="r">Second year</th><th class="r">In today’s tons</th><th>N. Pacific next winter</th></tr></thead><tbody>';
  HEV.slice().reverse().forEach(function(e){
    h+='<tr><td>'+evName(e.y1)+'</td><td class="r">'+sgn(e.n12)+' °C</td><td class="'+e.timing+'">'+TLAB[e.timing]+'</td><td class="r">'+pct(e.s1)+'</td><td class="r">'+tons(e.s1/100*X.cap_now)+'</td><td class="r">'+pct(e.s2)+'</td><td class="r">'+tons(e.s2/100*X.cap_now)+'</td><td>'+(e.pdo_w>=0.25?'warm':'cool')+' ('+sgn(e.pdo_w)+')</td></tr>';});
  $('#t-events').innerHTML=h+'</tbody>';
  var off=function(a,m){var d=Math.round(a-m),ad=Math.abs(d),t=Math.min(1,ad/60);
    return '<td class="r" style="color:color-mix(in oklab,var(--'+(d>=0?'c-good':'c-bad')+') '+Math.round(20+80*t)+'%,var(--ink))'+(ad>=25?';font-weight:700':'')+'">'+(ad<10?'close':sgn(d,0)+' points')+'</td>';};
  h='<thead><tr><th>El Niño</th><th class="r">Year after: the rule called</th><th class="r">Landed</th><th class="r">Off by</th><th class="r">Second year: the rule called</th><th class="r">Landed</th><th class="r">Off by</th></tr></thead><tbody>';
  HEV.forEach(function(e){var k=M.hindcast(e);
    h+='<tr><td>'+evName(e.y1)+'</td><td class="r">'+pct(k.y1)+'</td><td class="r">'+pct(e.s1)+'</td>'+off(e.s1,k.y1)+'<td class="r">'+pct(k.y2)+'</td><td class="r">'+pct(e.s2)+'</td>'+off(e.s2,k.y2)+'</tr>';});
  $('#t-hind').innerHTML=h+'</tbody>';
}

/* ---------- 06: fleet and effort */
function drawEffort(){
  var H=260,st=stage('c-eq',H),w=st.w,svg=st.svg,L=44,Rm=8,T0=12,B=26,rows=X.adj;
  var bw=(w-L-Rm)/rows.length,Y=lin(0,160000,H-B,T0),bar=Math.min(22,Math.max(2,bw-2));
  [0,50000,100000,150000].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},svg,v?v/1000+'k':'0');});
  var d='';
  rows.forEach(function(r,i){
    var cx=L+(i+.5)*bw,hot=!!STRONG[r.y],eq=Math.min(160000,r.eq);
    var g=mk(svg,T(r.y,'landed '+tons(r.t)+' tons<br>a good year then: '+tons(r.cap)+'<br>with today’s fleet: about '+tons(r.eq)),fade(r.y,1981,2025,.45));
    S('rect',{class:'barv',x:cx-bar/2,y:Y(r.t),width:bar,height:Math.max(1.5,Y(0)-Y(r.t)),rx:Math.min(3,bar/3),fill:tcol(r.t)},g);if(hot)tri(g,cx,Math.min(Y(r.t),Y(eq)),r.y);
    S('circle',{class:'dot',cx:cx,cy:Y(eq),r:Math.min(3.5,bw/2.4),fill:css('c-now'),stroke:css('panel'),'stroke-width':1},g);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    d+=(i?'L':'M')+cx.toFixed(1)+','+Y(eq).toFixed(1);
    if(r.y%10===0||r.y===1981)S('text',{x:cx,y:H-8,'text-anchor':'middle'},svg,bw<26?"'"+String(r.y).slice(2):r.y);
  });
  ninoAxis(svg,function(yf){return L+(yf-rows[0].y)*bw;},H-B,rows[0].y,rows[rows.length-1].y+1);
  S('path',{d:d,fill:'none',stroke:css('c-now'),'stroke-width':1.2,opacity:.55,'pointer-events':'none'},svg);
  /* landings against hatchlings, by fleet era */
  var f=X.fits.filter(function(x){return x.name.indexOf('California year vs hatchling')===0;})[0];
  var H2=260,s2=stage('c-hatch',H2),w2=s2.w,v2=s2.svg,L2=44,B2=34;
  var Xh=lin(Math.log(0.5),Math.log(30),L2,w2-10),Yh=lin(Math.log(400),Math.log(200000),H2-B2,10);
  [1,3,10,30].forEach(function(v){S('line',{x1:Xh(Math.log(v)),x2:Xh(Math.log(v)),y1:10,y2:H2-B2,class:'grid-l'},v2);S('text',{x:Xh(Math.log(v)),y:H2-B2+15,'text-anchor':'middle'},v2,v+'%');});
  [1000,10000,100000].forEach(function(v){S('line',{x1:L2,x2:w2-10,y1:Yh(Math.log(v)),y2:Yh(Math.log(v)),class:'grid-l'},v2);S('text',{x:L2-6,y:Yh(Math.log(v))+4,'text-anchor':'end'},v2,v/1000+'k');});
  S('text',{x:w2-10,y:H2-4,'text-anchor':'end'},v2,'share of tows with squid hatchlings, Jan–May');
  f.pts.forEach(function(p){
    var g=mk(v2,T(p.y,tons(Math.exp(p.ly))+' tons landed<br>hatchlings in '+pct(Math.exp(p.x))+' of tows'+(p.y<1990?'<br>the 1980s fleet':'')),fade(p.y,1981,2015,.3));
    S('circle',{class:'dot',cx:Xh(p.x),cy:Yh(p.ly),r:5,fill:tcol(Math.exp(p.ly)),stroke:STRONG[p.y]?ncol(STRONG[p.y].east):css('panel'),'stroke-width':STRONG[p.y]?2.5:1.5},g);
    if(STRONG[p.y]||p.y===1984)S('text',{x:Xh(p.x)+8,y:Yh(p.ly)+4,'pointer-events':'none'},v2,"'"+String(p.y).slice(2));
  });
}

/* ---------- 07: the other fisheries beside squid. Every series is a share of its own best year, so one scale fits all.
   The linked ones (a year-to-year link past ±0.30) come first and are the ones switched on to begin with. */
function clink(r){return Math.max(Math.abs(r['l-1']),Math.abs(r.l0),Math.abs(r.l1));}
var ONM={squid:'Squid',lobster:'Spiny lobster','rock crab':'Rock crab',urchin:'Red urchin','sea cucumber':'Sea cucumber',sardine:'Sardine',anchovy:'Anchovy',mackerel:'Mackerel'};
var OCORR={};X.corr.forEach(function(r){OCORR[r.species]=r;});
var OKEYS=X.corr.slice().sort(function(a,b){return clink(b)-clink(a);}).map(function(r){return r.species;});
var OLINKED={};OKEYS.forEach(function(k){if(clink(OCORR[k])>=.3)OLINKED[k]=1;});
function olink(k){var r=OCORR[k],o=[];if(!r)return '';
  if(Math.abs(r['l-1'])>=.3)o.push(sgn(r['l-1'],2)+' a year ahead of squid');if(Math.abs(r.l0)>=.3)o.push(sgn(r.l0,2)+' the same year');if(Math.abs(r.l1)>=.3)o.push(sgn(r.l1,2)+' a year after');return o.join(', ');}
/* line colours: a fixed order, checked for colour-blind separation on the panel ground; squid is the ink */
var OCOLV={squid:'ink'};OKEYS.forEach(function(k,i){OCOLV[k]='s'+(i+1);});
var OTH=(function(){
  var by={};D.annual.forEach(function(a){by[a.y]=a.t;});X.share.forEach(function(r){if(by[r.y]==null)by[r.y]=r.t;});   /* squid before 1981 */
  var rows=X.other.map(function(o){var r={y:o.y,squid:by[o.y]};OKEYS.forEach(function(k){r[k]=o[k];});return r;}),mx={},at={};
  ['squid'].concat(OKEYS).forEach(function(k){mx[k]=Math.max.apply(null,rows.map(function(r){return r[k]||0;}));});
  rows.forEach(function(r){at[r.y]=r;});
  return {rows:rows,max:mx,at:at,y0:rows[0].y,y1:rows[rows.length-1].y};
})();
function oshare(r,k){return 100*(r[k]||0)/OTH.max[k];}
/* law and limit changes; BOUND marks the years a rule, not the fish, set the catch */
var REGS={},BOUND={};X.regs.forEach(function(g){(REGS[g.k]=REGS[g.k]||[]).push(g);if(g.bind)for(var y=g.y;y<=g.y2;y++)(BOUND[g.k]=BOUND[g.k]||{})[y]=1;});
function regWhen(g){return g.y2?(g.y2>=OTH.y1?'since '+g.y:g.y+'–'+g.y2):String(g.y);}
var RNOTE={squid:'In 2010–13, yes: the limit shut four seasons early. Otherwise the catch has run under it.',
  sardine:'Mostly, yes: closed, then on quotas, then closed again. Its landings say little about the fish.',
  mackerel:'Not in recent years: the 2026–27 catch is 11% of the target.',anchovy:'Not in recent years: the 2026 catch is 4% of the limit.',
  lobster:'No catch limit. Permits and traps are capped, which holds effort steady.','rock crab':'No catch limit. Southern permits are capped.',
  urchin:'No catch limit. Permits and fishing days are limited.','sea cucumber':'No catch limit. Permits are capped and spring is closed for one species.'};
function regsTable(){
  var h='<thead><tr><th>Fishery</th><th>What changed</th><th>Did the rule set the catch?</th></tr></thead><tbody>';
  ['squid'].concat(OKEYS).forEach(function(k){
    h+='<tr'+(OLINKED[k]?' class="linked"':'')+'><td>'+ONM[k]+'</td><td>'+(REGS[k]||[]).map(function(g){return '<b>'+regWhen(g)+'.</b> '+g.t;}).join('<br>')+'</td><td>'+RNOTE[k]+'</td></tr>';});
  $('#t-regs').innerHTML=h+'</tbody>';
}
var OF={mode:'one',year:1998,span:999,lag:0,nino:true,regs:true,on:{squid:1}};OKEYS.forEach(function(k){if(OLINKED[k])OF.on[k]=1;});
var OLO=OTH.y0-.5,OHI=OTH.y1+1.5,OALL=OHI-OLO;   /* the year after the last full one holds the squid catch so far */
function oview(){var span=Math.max(6,Math.min(OALL,OF.span)),lo=Math.max(OLO,Math.min(OHI-span,OF.year-span/2));return {lo:lo,hi:lo+span,span:span};}
function odot(k){return '<i style="display:inline-block;width:.6em;height:.6em;border-radius:50%;margin-right:.35em;background:var(--'+OCOLV[k]+')"></i>';}
function otip(yr,keys){
  var b='';keys.forEach(function(k){
    if(k==='squid'&&yr===OTH.y1+1){if(D.sofar)b+='<br>'+odot(k)+'Squid: about '+tons(D.sofar.year)+' t so far';return;}
    var r=OTH.at[k==='squid'?yr:yr+OF.lag];if(!r)return;
    b+='<br>'+odot(k)+ONM[k]+(k!=='squid'&&OF.lag?' ('+r.y+')':'')+': '+tons(r[k])+' t, '+pct(oshare(r,k))+(OF.regs&&BOUND[k]&&BOUND[k][r.y]?' · set by the rule':'');});
  var en=NINO.filter(function(n){return n.a<yr+1&&n.b>yr&&n.peak>=1;})[0];
  return '<b>'+yr+'</b>'+(en?' · El Niño, '+en.st:'')+b;
}
function drawOtherLine(){
  var host=$('#c-other-line'),v=oview(),H=(host.clientWidth||600)<520?300:360,st=stage('c-other-line',H),w=st.w,svg=st.svg,L=38,Rm=10,T0=22,B=30;
  var Xy=lin(v.lo,v.hi,L,w-Rm),Y=lin(0,100,H-B,T0),keys=['squid'].concat(OKEYS).filter(function(k){return OF.on[k];});
  OF._px=(w-L-Rm)/v.span;
  [0,25,50,75,100].forEach(function(p){S('line',{x1:L,x2:w-Rm,y1:Y(p),y2:Y(p),class:p?'grid-l':'ax'},svg);S('text',{x:L-5,y:Y(p)+4,'text-anchor':'end'},svg,p+'%');});
  var step=v.span>30?10:v.span>14?5:v.span>8?2:1;
  for(var y=Math.ceil(v.lo);y<=v.hi;y++)if(y%step===0){S('line',{x1:Xy(y),x2:Xy(y),y1:T0,y2:H-B,class:'grid-l'},svg);S('text',{x:Xy(y),y:H-B+23,'text-anchor':'middle'},svg,step>=5?y:"'"+String(y).slice(2));}
  var cp=S('clipPath',{id:'clip-ol'},S('defs',{},svg));S('rect',{x:L,y:0,width:w-L-Rm,height:H-B+1},cp);
  var plot=S('g',{'clip-path':'url(#clip-ol)'},svg);
  if(OF.nino)NINO.forEach(function(n){if(n.peak<1.5||n.b-.5<=v.lo||n.a-.5>=v.hi)return;
    S('rect',{x:Xy(n.a-.5).toFixed(1),y:T0,width:Math.max(1,Xy(n.b-.5)-Xy(n.a-.5)).toFixed(1),height:H-B-T0,fill:ncol(n.east),opacity:n.east?.13:.07,'pointer-events':'none'},plot);});
  keys.slice().reverse().forEach(function(k){
    var sh=k==='squid'?0:-OF.lag,col=css(OCOLV[k]),free='',bound='',prev=null;
    OTH.rows.forEach(function(r){
      var p=[Xy(r.y+sh),Y(oshare(r,k))];
      if(prev){var seg='M'+prev[0].toFixed(1)+','+prev[1].toFixed(1)+'L'+p[0].toFixed(1)+','+p[1].toFixed(1);if(OF.regs&&BOUND[k]&&BOUND[k][r.y])bound+=seg;else free+=seg;}
      prev=p;});
    var wd=k==='squid'?2.8:OLINKED[k]?2.2:1.6,op=k==='squid'||OLINKED[k]?1:.8;
    if(free)S('path',{d:free,fill:'none',stroke:col,'stroke-width':wd,'stroke-linecap':'round',opacity:op,'pointer-events':'none'},plot);
    if(bound)S('path',{d:bound,fill:'none',stroke:col,'stroke-width':wd,'stroke-dasharray':'1 5','stroke-linecap':'round',opacity:op,'pointer-events':'none'},plot);
  });
  var s26=D.sofar?100*D.sofar.year/OTH.max.squid:null;
  if(D.sofar)S('path',{d:'M'+Xy(OTH.y1).toFixed(1)+','+Y(oshare(OTH.at[OTH.y1],'squid')).toFixed(1)+'L'+Xy(OTH.y1+1).toFixed(1)+','+Y(s26).toFixed(1),fill:'none',stroke:css('ink'),'stroke-width':1.6,'stroke-dasharray':'3 3','pointer-events':'none'},plot);
  /* the pinned year */
  var px=Xy(OF.year);
  S('line',{x1:px,x2:px,y1:T0-4,y2:H-B,stroke:css('ink'),'stroke-width':1,opacity:.5,'pointer-events':'none'},svg);
  S('text',{x:Math.max(L+16,Math.min(w-Rm-16,px)),y:T0-8,'text-anchor':'middle',class:'lab','pointer-events':'none'},svg,OF.year);
  keys.forEach(function(k){var r=OTH.at[k==='squid'?OF.year:OF.year+OF.lag];if(!r)return;
    S('circle',{cx:px,cy:Y(oshare(r,k)),r:k==='squid'?4.6:3.8,fill:css(OCOLV[k]),stroke:css('panel'),'stroke-width':1.5,'pointer-events':'none'},svg);});
  /* the year under the pointer: a hairline and every line's reading */
  var cross=S('line',{x1:0,x2:0,y1:T0,y2:H-B,stroke:css('dim'),'stroke-width':1,'pointer-events':'none',visibility:'hidden'},svg);
  var ov=S('rect',{x:L,y:T0,width:w-L-Rm,height:H-B-T0,fill:'transparent','data-tip':''},svg);
  function yearAt(e){var bx=svg.getBoundingClientRect(),at=(e.clientX-bx.left)*(w/bx.width);return Math.max(OTH.y0,Math.min(OTH.y1+1,Math.round(v.lo+(at-L)/OF._px)));}
  OF._yearAt=yearAt;
  ov._tip=function(e){var yr=yearAt(e);cross.setAttribute('x1',Xy(yr));cross.setAttribute('x2',Xy(yr));cross.setAttribute('visibility','visible');return otip(yr,keys);};
  ov.addEventListener('pointerleave',function(){cross.setAttribute('visibility','hidden');});
  if(D.sofar&&OTH.y1+1<=v.hi){var g6=mk(svg,T('Squid, 2026 so far','about '+tons(D.sofar.year)+' tons through '+D.sofar.through+'<br>'+pct(s26)+' of its best year; not final'),1);
    S('circle',{class:'dot',cx:Xy(OTH.y1+1),cy:Y(s26),r:4.5,fill:css('panel'),stroke:css('ink'),'stroke-width':2},g6);S('circle',{cx:Xy(OTH.y1+1),cy:Y(s26),r:10,fill:'transparent'},g6);}
  if(OF.regs)keys.forEach(function(k){(REGS[k]||[]).forEach(function(g){
    var r=OTH.at[g.y],sh=k==='squid'?0:-OF.lag;if(!r||g.y+sh<v.lo||g.y+sh>v.hi)return;
    var cx=Xy(g.y+sh),cy=Y(oshare(r,k)),m=mk(svg,T(ONM[k]+', '+regWhen(g),g.t+(g.bind?'<br>In these years the rule set the catch.':'')),1);
    S('rect',{class:'dot',x:(cx-4).toFixed(1),y:(cy-4).toFixed(1),width:8,height:8,fill:css('panel'),stroke:css(OCOLV[k]),'stroke-width':2,transform:'rotate(45 '+cx.toFixed(1)+' '+cy.toFixed(1)+')'},m);
    S('circle',{cx:cx,cy:cy,r:10,fill:'transparent'},m);});});
  if(OF.nino)ninoAxis(svg,function(yf){return Xy(yf-.5);},H-B,v.lo+.5,v.hi+.5);
  document.querySelectorAll('#of-chks label').forEach(function(lab){var k=lab._k,r=OTH.at[k==='squid'?OF.year:OF.year+OF.lag];
    lab.querySelector('small').textContent=r?r.y+': '+tons(r[k])+' t, '+pct(oshare(r,k))+' of its best':'';});
  $('#of-yout').textContent=OF.year;$('#of-sout').textContent=v.span>=OALL?'all':Math.round(v.span);
  if(+$('#of-year').value!==OF.year)$('#of-year').value=OF.year;if(+$('#of-span').value!==Math.round(v.span))$('#of-span').value=Math.round(v.span);
}
function drawOtherAll(){
  var host=$('#c-other-all'),ks=OKEYS.filter(function(k){return OF.on[k];});host.textContent='';
  if(!ks.length){host.innerHTML='<p class="cap">Tick a fishery above.</p>';return;}
  ks.forEach(function(k){var f=document.createElement('figure');f.className='fig'+(OLINKED[k]?' linked':'');
    f.innerHTML='<h3>'+ONM[k]+(OLINKED[k]?' <small>'+olink(k)+'</small>':'')+'</h3><div id="c-of-'+OKEYS.indexOf(k)+'" data-label="'+ONM[k]+' and squid landings, each as a share of its own best year, 1981 to 2025"></div>';host.appendChild(f);});
  ks.forEach(function(k){
    var ix=OKEYS.indexOf(k),H=156,st=stage('c-of-'+ix,H),w=st.w,svg=st.svg,L=34,Rm=6,T0=8,B=24,rows=OTH.rows,n=rows.length;
    var bw=(w-L-Rm)/n,Xc=function(i){return L+(i+.5)*bw;},Y=lin(0,100,H-B,T0);
    [0,50,100].forEach(function(p){S('line',{x1:L,x2:w-Rm,y1:Y(p),y2:Y(p),class:p?'grid-l':'ax'},svg);S('text',{x:L-5,y:Y(p)+4,'text-anchor':'end'},svg,p+'%');});
    var gr=S('linearGradient',{id:'g-of-'+ix,gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:Y(100),y2:Y(0)},S('defs',{},svg));
    [[0,'c-good'],[.5,'c-mid'],[1,'c-bad']].forEach(function(a){S('stop',{offset:a[0],style:'stop-color:var(--'+a[1]+')'},gr);});
    var ds='M'+Xc(0).toFixed(1)+','+Y(0),dl='',dk='';
    rows.forEach(function(r,i){var ys=Y(oshare(r,'squid')).toFixed(1),yk=Y(oshare(r,k)).toFixed(1);ds+='L'+Xc(i).toFixed(1)+','+ys;dl+=(i?'L':'M')+Xc(i).toFixed(1)+','+ys;dk+=(i?'L':'M')+Xc(i).toFixed(1)+','+yk;});
    S('path',{d:ds+'L'+Xc(n-1).toFixed(1)+','+Y(0)+'Z',fill:css('dim'),opacity:.16},svg);
    S('path',{d:dl,fill:'none',stroke:css('dim'),'stroke-width':1.2,opacity:.7},svg);
    S('path',{d:dk,fill:'none',stroke:'url(#g-of-'+ix+')','stroke-width':2.2,'stroke-linejoin':'round'},svg);
    rows.forEach(function(r,i){
      var g=mk(svg,T(r.y,ONM[k]+': '+tons(r[k])+' tons, '+pct(oshare(r,k))+' of its best year<br>Squid: '+tons(r.squid)+' tons, '+pct(oshare(r,'squid'))),1);
      S('line',{class:'vis',x1:Xc(i),x2:Xc(i),y1:T0,y2:H-B,stroke:'transparent','stroke-width':1},g);
      S('circle',{class:'dot',cx:Xc(i),cy:Y(oshare(r,k)),r:3,fill:vcol(oshare(r,k)/100),stroke:'transparent','stroke-width':2},g);
      S('rect',{x:Xc(i)-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
      if(r.y%10===0||i===0)S('text',{x:Xc(i),y:H-5,'text-anchor':'middle'},svg,"'"+String(r.y).slice(2));
    });
    if(OF.regs)(REGS[k]||[]).forEach(function(g){var i=g.y-OTH.y0;if(i<0||i>=n)return;
      var cx=Xc(i),cy=Y(oshare(rows[i],k)),m=mk(svg,T(ONM[k]+', '+regWhen(g),g.t),1);
      S('rect',{class:'dot',x:(cx-3.5).toFixed(1),y:(cy-3.5).toFixed(1),width:7,height:7,fill:css('panel'),stroke:css('ink'),'stroke-width':1.6,transform:'rotate(45 '+cx.toFixed(1)+' '+cy.toFixed(1)+')'},m);
      S('circle',{cx:cx,cy:cy,r:9,fill:'transparent'},m);});
    if(OF.nino)ninoAxis(svg,function(yf){return L+(yf-OTH.y0)*bw;},H-B,OTH.y0,OTH.y1+1);
  });
}
function drawOther(){
  var one=OF.mode==='one';
  $('#of-one').setAttribute('aria-pressed',one);$('#of-all').setAttribute('aria-pressed',!one);
  $('#of-zoom').hidden=!one;$('#of-lag').hidden=!one;$('#of-linefig').hidden=!one;$('#c-other-all').hidden=one;
  if(one)drawOtherLine();else drawOtherAll();
}
(function wireOther(){
  var chks=$('#of-chks'),host=$('#c-other-line'),ptr={},drag=null,pin=null,tm=0,acc=0;
  $('#of-year').min=OTH.y0;$('#of-year').max=OTH.y1;$('#of-span').max=Math.ceil(OALL);$('#of-span').value=Math.ceil(OALL);
  ['squid'].concat(OKEYS).forEach(function(k){
    var lab=document.createElement('label');lab.className='ofchk'+(OLINKED[k]?' linked':'');lab._k=k;
    lab.innerHTML='<input type="checkbox"'+(OF.on[k]?' checked':'')+(k==='squid'?' disabled':'')+'><i style="background:var(--'+OCOLV[k]+')"></i><span><b>'+ONM[k]+'</b>'+(OLINKED[k]?'<em>'+olink(k)+'</em>':'')+'<small></small></span>';
    lab.querySelector('input').addEventListener('change',function(e){OF.on[k]=e.target.checked?1:0;drawOther();});
    chks.appendChild(lab);});
  function pick(fn){document.querySelectorAll('#of-chks label').forEach(function(lab){if(lab._k==='squid')return;OF.on[lab._k]=fn(lab._k)?1:0;lab.querySelector('input').checked=!!OF.on[lab._k];});drawOther();}
  $('#of-linked').addEventListener('click',function(){pick(function(k){return OLINKED[k];});});
  $('#of-every').addEventListener('click',function(){pick(function(){return true;});});
  $('#of-wet').addEventListener('click',function(){pick(function(k){return k==='sardine'||k==='anchovy'||k==='mackerel';});});
  $('#of-one').addEventListener('click',function(){OF.mode='one';drawOther();});
  $('#of-all').addEventListener('click',function(){OF.mode='all';drawOther();});
  $('#of-year').addEventListener('input',function(e){OF.year=parseInt(e.target.value,10);drawOtherLine();});
  $('#of-span').addEventListener('input',function(e){OF.span=parseInt(e.target.value,10);drawOtherLine();});
  $('#of-nino').addEventListener('change',function(e){OF.nino=e.target.checked;drawOther();});
  $('#of-regs').addEventListener('change',function(e){OF.regs=e.target.checked;drawOther();});
  document.querySelectorAll('#of-lag button').forEach(function(b){b.addEventListener('click',function(){
    OF.lag=parseInt(b.getAttribute('data-lag'),10);document.querySelectorAll('#of-lag button').forEach(function(o){o.setAttribute('aria-pressed',o===b);});drawOther();});});
  /* on the chart: drag to move, pinch or Ctrl and scroll to zoom, tap to pin a year, double-click for all years */
  function again(){clearTimeout(tm);tm=setTimeout(drawOtherLine,16);}
  function setYear(y){y=Math.max(OTH.y0,Math.min(OTH.y1,y));if(y!==OF.year){OF.year=y;again();}}
  function setSpan(s){s=Math.max(6,Math.min(OALL,s));if(s!==OF.span){OF.span=s;again();}}
  host.addEventListener('pointerdown',function(e){ptr[e.pointerId]=e.clientX;var ids=Object.keys(ptr);
    if(ids.length===1)drag={x:e.clientX,year:OF.year,moved:false};
    else if(ids.length===2){pin={d:Math.abs(ptr[ids[0]]-ptr[ids[1]])||1,span:oview().span};drag=null;}});
  host.addEventListener('pointermove',function(e){if(!(e.pointerId in ptr))return;ptr[e.pointerId]=e.clientX;var ids=Object.keys(ptr);
    if(pin&&ids.length===2)setSpan(pin.span*pin.d/(Math.abs(ptr[ids[0]]-ptr[ids[1]])||1));
    else if(drag){var dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved&&oview().span<OALL)setYear(Math.round(drag.year-dx/OF._px));}});
  function up(e){var was=drag;delete ptr[e.pointerId];if(Object.keys(ptr).length<2)pin=null;if(!Object.keys(ptr).length)drag=null;
    if(was&&!was.moved&&e.type==='pointerup'&&OF._yearAt&&e.target.closest&&e.target.closest('svg'))setYear(OF._yearAt(e));}
  host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);host.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')up(e);});
  host.addEventListener('wheel',function(e){
    if(e.ctrlKey||e.metaKey){e.preventDefault();setSpan(Math.round(oview().span*(e.deltaY>0?1.15:.87)));}
    else if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&oview().span<OALL){e.preventDefault();acc+=e.deltaX;var n=acc>0?Math.floor(acc/30):Math.ceil(acc/30);if(n){acc-=n*30;setYear(OF.year+n);}}
  },{passive:false});
  host.addEventListener('dblclick',function(){setSpan(OALL);});
})();

/* ---------- 08: surveys */
function bars(id,rows,o){
  var H=PAPH||o.H||190,st=stage(id,H),w=st.w,svg=st.svg,L=34,Rm=6,T0=10,B=24;
  var y0=rows[0].y,y1=rows[rows.length-1].y,bw=(w-L-Rm)/(y1-y0+1),lo=Math.min(0,o.min),Y=lin(lo,o.max,H-B,T0),bar=Math.min(24,Math.max(2,bw-2));
  o.ticks.forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,o.tf(v));});
  rows.forEach(function(r){
    var hot=!!STRONG[r.y],cx=L+(r.y-y0+.5)*bw,a=Y(Math.max(0,r.v)),b=Y(Math.min(0,r.v));
    var g=mk(svg,T(r.y,o.tip(r)),fade(r.y,y0,y1,.45));
    S('rect',{class:'barv',x:cx-bar/2,y:a,width:bar,height:Math.max(1.5,b-a),rx:Math.min(3,bar/3),fill:o.col(r)},g);if(hot)tri(g,cx,a,r.y);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    if(hot||(r.y===y0&&(bw>9||!(STRONG[y0+1]||STRONG[y0+2]||STRONG[y0+3])))||(r.y===y1&&!STRONG[r.y-1]))S('text',{x:cx,y:H-6,'text-anchor':'middle',class:hot?'lab':''},svg,"'"+String(r.y).slice(2));
  });
  ninoAxis(svg,function(yf){return L+(yf-y0)*bw;},H-B,y0,y1+1);
}
function drawSurveys(){
  bars('c-rreas',D.rreas,{min:-2,max:2.5,ticks:[-2,-1,0,1,2],tf:function(v){return sgn(v,0);},col:function(r){return vcol(.5+.5*r.v/2.2);},tip:function(r){return sgn(r.v,2)+' (relative catch rate; 0 is the long-run average)';}});
  bars('c-calcofi',D.calcofi.map(function(r){return {y:r.y,v:r.share,n:r.tows};}),{min:0,max:25,ticks:[0,5,10,15,20,25],tf:function(v){return v+'%';},col:function(r){return vcol(r.v/15);},tip:function(r){return r.v+'% of '+r.n+' tows held squid hatchlings';}});
  drawWinter();
}
/* the cooperative hatchling survey on the southern grounds: a count each winter, and the catch of the season it sits in.
   The count spans three decades, so it is drawn as points on a log axis; the tons are bars from zero on their own axis below. */
function wnum(v){return v>=100?String(Math.round(v)):v>=10?v.toFixed(1):String(+v.toFixed(2));}
function wlab(svg,x,y,anchor,txt,cls){return S('text',{x:x,y:y,'text-anchor':anchor,class:cls||'','pointer-events':'none','paint-order':'stroke',stroke:css('panel'),'stroke-width':3.5,'stroke-linejoin':'round'},svg,txt);}
function drawWinter(){
  var Wn=D.winter;if(!Wn||!document.getElementById('c-winter'))return;
  var rows=Wn.rows,n=rows.length,E=Wn.era,F=Wn.fit,lg=function(v){return Math.log(v)/Math.LN10;},dcol=function(v){return vcol((lg(v)-lg(.5))/(lg(400)-lg(.5)));};
  function tip(r){return T('Winter '+r.winter,wnum(r.d)+' hatchlings per 1,000 m³'+(r.t!=null?'<br>'+tons(r.t)+' tons landed that season (April '+r.season+' to March '+r.y+')':'')+'<br>sea surface '+r.sst.toFixed(1)+' °C at the tows'+(STRONG[r.y]?'<br>a strong El Niño peaked this winter':''));}
  /* a: the count over the catch, winter by winter */
  var H=336,st=stage('c-winter',H),w=st.w,svg=st.svg,L=40,Rm=12,T0=14,mid=178,gap=24,B=22,bw=(w-L-Rm)/n,cx=function(i){return L+(i+.5)*bw;};
  var Yd=lin(lg(.4),lg(600),mid,T0),Yt=lin(0,150000,H-B,mid+gap),bar=Math.min(24,Math.max(3,bw-3));
  [1,3,10,30,100,300].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Yd(lg(v)),y2:Yd(lg(v)),class:'grid-l'},svg);S('text',{x:L-6,y:Yd(lg(v))+4,'text-anchor':'end'},svg,String(v));});
  [0,50000,100000,150000].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Yt(v),y2:Yt(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-6,y:Yt(v)+4,'text-anchor':'end'},svg,v?v/1000+'k':'0');});
  S('text',{x:w-Rm,y:T0+2,'text-anchor':'end'},svg,'hatchlings per 1,000 m³');
  S('text',{x:w-Rm,y:mid+gap-6,'text-anchor':'end'},svg,'tons landed that season');
  /* the middle winter of each stretch */
  var cut=0;rows.forEach(function(r,i){if(r.y<=2014)cut=i+1;});
  [[0,cut,E.median_2011_14],[cut,n,E.median_2015_on]].forEach(function(a){S('line',{x1:L+a[0]*bw+2,x2:L+a[1]*bw-2,y1:Yd(lg(a[2])),y2:Yd(lg(a[2])),stroke:css('dim'),'stroke-width':1.2,'stroke-dasharray':'5 4','pointer-events':'none'},svg);});
  var d='';rows.forEach(function(r,i){d+=(i?'L':'M')+cx(i).toFixed(1)+','+Yd(lg(r.d)).toFixed(1);});
  S('path',{d:d,fill:'none',stroke:css('dim'),'stroke-width':1.1,opacity:.55,'pointer-events':'none'},svg);
  var top=rows.reduce(function(a,r){return r.d>a.d?r:a;},rows[0]);
  rows.forEach(function(r,i){
    var g=mk(svg,tip(r),1),y=Yd(lg(r.d));
    if(r.t!=null){var a=Yt(r.t);S('rect',{class:'barv',x:cx(i)-bar/2,y:a,width:bar,height:Math.max(1.5,Yt(0)-a),rx:Math.min(3,bar/3),fill:tcol(r.t)},g);}
    S('circle',{class:'dot',cx:cx(i),cy:y,r:Math.min(5,Math.max(3,bw/3.2)),fill:dcol(r.d),stroke:css('panel'),'stroke-width':1.5},g);
    if(STRONG[r.y])tri(g,cx(i),y-4,r.y);
    S('rect',{x:cx(i)-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    if(r===top||i===n-1)wlab(svg,cx(i),y-10,'middle',wnum(+r.d.toPrecision(2)),'lab');
    if(i%5===0)S('text',{x:i===n-1?cx(i)+bw/2:cx(i),y:H-6,'text-anchor':i===n-1?'end':'middle',class:STRONG[r.y]?'lab':''},svg,bw<34?"'"+r.winter.slice(2):r.winter);
  });
  /* b: the count against the catch of the same season, with the line through all of them */
  var el=document.getElementById('wn-ten');if(el)el.textContent=F.tenfold_fall_leaves_percent;
  var H2=300,s2=stage('c-winterfit',H2),w2=s2.w,v2=s2.svg,L2=44,B2=34,R2=14,Xh=lin(lg(.4),lg(600),L2,w2-R2),Yh=lin(lg(10000),lg(300000),H2-B2,12);
  [1,3,10,30,100,300].forEach(function(v){S('line',{x1:Xh(lg(v)),x2:Xh(lg(v)),y1:12,y2:H2-B2,class:'grid-l'},v2);S('text',{x:Xh(lg(v)),y:H2-B2+15,'text-anchor':'middle'},v2,String(v));});
  [10000,20000,50000,100000,200000].forEach(function(v){S('line',{x1:L2,x2:w2-R2,y1:Yh(lg(v)),y2:Yh(lg(v)),class:'grid-l'},v2);S('text',{x:L2-6,y:Yh(lg(v))+4,'text-anchor':'end'},v2,v/1000+'k');});
  S('text',{x:w2-R2,y:H2-4,'text-anchor':'end'},v2,'hatchlings per 1,000 m³ that winter');
  S('text',{x:L2+4,y:10},v2,'tons landed that season');
  var sf=lg(F.scatter_factor),x0=lg(.5),x1=lg(450),fy=function(x){return F.a+F.b*x;},cl=function(y){return Math.max(12,Math.min(H2-B2,y));};
  var up='',dn='';for(var k=0;k<=24;k++){var xx=x0+(x1-x0)*k/24;up+=(k?'L':'M')+Xh(xx).toFixed(1)+','+cl(Yh(fy(xx)+sf)).toFixed(1);dn='L'+Xh(xx).toFixed(1)+','+cl(Yh(fy(xx)-sf)).toFixed(1)+dn;}
  S('path',{d:up+dn+'Z',fill:css('dim'),opacity:.16,'pointer-events':'none'},v2);
  S('line',{x1:Xh(x0),x2:Xh(x1),y1:Yh(fy(x0)),y2:Yh(fy(x1)),stroke:css('dim'),'stroke-width':1.6,'pointer-events':'none'},v2);
  var last=rows[n-1],low=rows.reduce(function(a,r){return r.t!=null&&r.t<a.t?r:a;},rows[0]),far=rows.reduce(function(a,r){return r.over_line!=null&&r.over_line>a.over_line?r:a;},rows[0]);
  rows.forEach(function(r){
    if(r.t==null)return;
    var g=mk(v2,T('Winter '+r.winter,wnum(r.d)+' hatchlings per 1,000 m³<br>'+tons(r.t)+' tons landed that season<br>the line gives '+tons(r.line)+', so '+(r.over_line>=1?(r.over_line).toFixed(2)+' times the line':Math.round(r.over_line*100)+'% of the line')+(STRONG[r.y]?'<br>a strong El Niño peaked this winter':'')),1);
    S('circle',{class:'dot',cx:Xh(lg(r.d)),cy:Yh(lg(r.t)),r:5,fill:tcol(r.t),stroke:STRONG[r.y]?ncol(STRONG[r.y].east):css('panel'),'stroke-width':STRONG[r.y]?2.5:1.5},g);
    /* six named winters; each label sits on the side its neighbours leave free */
    var side={2012:'below',2015:'right',2016:'above',2020:'right',2024:'below',2026:'left'}[r.y]||(r===last?'left':r===low||r===far?'right':r===top?'below':STRONG[r.y]?'above':'');
    if(side){var px=Xh(lg(r.d)),py=Yh(lg(r.t));wlab(v2,px+(side==='right'?8:side==='left'?-8:0),py+(side==='above'?-9:side==='below'?17:4),side==='right'?'start':side==='left'?'end':'middle',"'"+r.winter.slice(2),r===last?'lab':'');}
  });
}

/* ---------- 09: one small drawing for each paper the argument leans on */
var PAPH=0;   /* set while the paper cards draw, so their charts stand taller than the same helpers draw elsewhere */
function miniBars(id,rows,o){
  var H=PAPH||o.H||140,st=stage(id,H),w=st.w,svg=st.svg,L=o.L||34,Rm=6,T0=16,B=22,Y=lin(o.min||0,o.max,H-B,T0),bw=(w-L-Rm)/rows.length,bar=Math.min(48,bw*.64);
  o.ticks.forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,o.tf(v));});
  rows.forEach(function(r,i){
    var cx=L+(i+.5)*bw,a=Y(Math.max(0,r.v)),b=Y(Math.min(0,r.v)),g=mk(svg,r.tip,1);
    S('rect',{class:'barv',x:cx-bar/2,y:a,width:bar,height:Math.max(1.5,b-a),rx:Math.min(2,bar/3),fill:r.c,'fill-opacity':r.dim?.5:1,stroke:r.ring?css('ink'):'none','stroke-width':r.ring?1.6:0},g);
    if(o.val)S('text',{x:cx,y:r.v>=0?a-4:b+12,'text-anchor':'middle',class:'lab'},g,o.tf(r.v));
    S('text',{x:cx,y:H-6,'text-anchor':'middle'},svg,r.l);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
  });
}
function miniDots(id,pts,o){
  var H=PAPH||o.H||170,st=stage(id,H),w=st.w,svg=st.svg,L=o.L||38,Rm=12,T0=10,B=34,Xd=lin(o.x0,o.x1,L,w-Rm),Yd=o.logy?logs(o.y0,o.y1,H-B,T0):lin(o.y0,o.y1,H-B,T0);
  o.xt.forEach(function(v){S('line',{x1:Xd(v),x2:Xd(v),y1:T0,y2:H-B,class:'grid-l'},svg);S('text',{x:Xd(v),y:H-B+13,'text-anchor':'middle'},svg,o.xf(v));});
  o.yt.forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Yd(v),y2:Yd(v),class:'grid-l'},svg);S('text',{x:L-5,y:Yd(v)+4,'text-anchor':'end'},svg,o.yf(v));});
  S('text',{x:w-Rm,y:H-5,'text-anchor':'end'},svg,o.xl);
  if(o.hy!=null){S('line',{x1:L,x2:w-Rm,y1:Yd(o.hy),y2:Yd(o.hy),stroke:css('dim'),'stroke-width':1.2,'stroke-dasharray':'5 4'},svg);if(o.hl)S('text',{x:L+4,y:Yd(o.hy)-4},svg,o.hl);}
  if(o.fit&&pts.length>2){var fx=pts.map(function(p){return p.x;}),fy=pts.map(function(p){return o.logy?Math.log(p.y):p.y;}),fn=fx.length,mx=0,my=0,sxy=0,sxx=0;
    fx.forEach(function(v,i){mx+=v/fn;my+=fy[i]/fn;});fx.forEach(function(v,i){sxy+=(v-mx)*(fy[i]-my);sxx+=(v-mx)*(v-mx);});
    var sl=sxy/sxx,at=function(x){var v=my+sl*(x-mx);return Yd(o.logy?Math.exp(v):v);},xa=Math.min.apply(null,fx),xb=Math.max.apply(null,fx);
    S('line',{x1:Xd(xa),x2:Xd(xb),y1:at(xa),y2:at(xb),stroke:css('ink'),'stroke-width':1.6,opacity:.55,'stroke-linecap':'round'},svg);}
  if(o.zx!=null)S('line',{x1:Xd(o.zx),x2:Xd(o.zx),y1:T0,y2:H-B,stroke:css('dim'),'stroke-width':1.2,'stroke-dasharray':'5 4'},svg);
  if(o.vx!=null){S('line',{x1:Xd(o.vx),x2:Xd(o.vx),y1:T0,y2:H-B,stroke:css('accent'),'stroke-width':2,'stroke-dasharray':'4 3'},svg);if(o.vl)S('text',{x:Xd(o.vx)+5,y:T0+10,class:'lab'},svg,o.vl);}
  if(o.under)o.under(svg,Xd,Yd,{L:L,R:w-Rm,T:T0,B:H-B});
  pts.forEach(function(p){
    var cx=Xd(p.x),cy=Yd(p.y),g=mk(svg,p.tip,1);
    S('circle',{class:'dot',cx:cx,cy:cy,r:p.small?2.6:p.big?5.4:4.2,fill:p.c,stroke:p.ring||css(p.big?'ink':'panel'),'stroke-width':p.small?.6:p.ring||p.big?2:1.3,opacity:p.small?.5:p.dim?.55:1},g);S('circle',{cx:cx,cy:cy,r:9,fill:'transparent'},g);
    if(p.l)S('text',{x:cx+(p.lx!=null?p.lx:7),y:cy+(p.ly!=null?p.ly:4),'text-anchor':p.la||'start','pointer-events':'none'},svg,p.l);
  });
}
function yy(y){return "'"+String(y).slice(2);}
var PAPERS=[
 {id:'koslow',kind:'redrawn here',cite:'<a href="https://calcofi.com/publications/calcofireports/v52/Vol_52_205-213.Koslow.pdf">Koslow and Allen 2011</a>',
  find:'More El Niño, fewer hatchlings off southern California.',
  src:'From the public CalCOFI counts, 1981–2015: share of tows with squid hatchlings against the winter El Niño index. Rank link −0.34, and −0.44 with the North Pacific pattern.',
  draw:function(id){miniDots(id,D.koslow.map(function(r){return {x:r.oni,y:r.share,c:vcol(r.share/15),l:(STRONG[r.y]||r.y===1984||r.y===1999)?yy(r.y):'',big:!!STRONG[r.y],tip:T(r.y,r.share+'% of tows held hatchlings<br>winter El Niño index '+sgn(r.oni,1))};}),
    {fit:true,x0:-2.2,x1:2.9,y0:0,y1:25,xt:[-2,-1,0,1,2],yt:[0,5,10,15,20],xf:function(v){return sgn(v,0);},yf:function(v){return v+'%';},xl:'winter El Niño index'});}},
 {id:'zh',kind:'from the paper',cite:'<a href="https://link.springer.com/doi/10.1007/s00227-002-0813-x">Zeidberg and Hamner 2002</a> <small>(journal page; no free PDF)</small> and <a href="https://swfsc-publications.fisheries.noaa.gov/publications/CR/2006/06Zei.pdf">Zeidberg and others 2006</a>',
  find:'After 1997–98 the hatch stayed away a second year, then came back about fiftyfold.',
  src:'Hatchlings per 1,000 cubic metres of water in each spawning season, Southern California.',
  draw:function(id){miniBars(id,[[1999,1.5],[2000,77.9],[2001,73.6]].map(function(a){return {l:String(a[0]),v:a[1],c:vcol(a[1]/78),tip:T(a[0],a[1]+' hatchlings per 1,000 m³')};}),{max:90,ticks:[0,40,80],tf:function(v){return String(v);},val:true});}},
 {id:'vn',kind:'redrawn here',cite:'<a href="https://repository.library.noaa.gov/view/noaa/54936/noaa_54936_DS1.pdf">Van Noord and Dorval 2017</a>',
  find:'Larvae ran high through the cool years 2011–13 and were gone in 2015–16.',
  src:'From NOAA’s southern California larval squid index, 1999–2025 (no survey in 2020).',
  draw:function(id){bars(id,D.larval,{H:140,min:0,max:.65,ticks:[0,.3,.6],tf:function(v){return v?v.toFixed(1):'0';},col:function(r){return vcol(r.v/.4);},tip:function(r){return r.v.toFixed(2)+' (relative larval abundance)';}});}},
 {id:'ralston',kind:'redrawn here',cite:'<a href="https://core.ac.uk/download/188130039.pdf">Ralston and others 2018</a>',
  find:'More young squid in the May–June trawls, a bigger northern season that same year.',
  src:'Refit here: NOAA’s young-squid trawl index against the northern season’s catch, 1990–2023. It explains about 45% of the swings.',
  draw:function(id){var f=X.fits.filter(function(q){return q.name.indexOf('north season')===0;})[0];
    miniDots(id,f.pts.map(function(p){var t=Math.exp(p.ly);return {x:p.x,y:t,c:vcol(Math.log(Math.max(t,100)/100)/Math.log(400)),l:(STRONG[p.y]||p.y===2014||p.y===1999)?yy(p.y):'',big:!!STRONG[p.y],tip:T(p.y,'northern season '+tons(t)+' tons<br>young-squid index '+sgn(p.x,2))};}),
    {fit:true,x0:-2.2,x1:2.6,y0:12,y1:80000,logy:true,xt:[-2,-1,0,1,2],yt:[100,1000,10000],xf:function(v){return sgn(v,0);},yf:function(v){return v>=1000?v/1000+'k':String(v);},xl:'young-squid index, May–June'});}},
 {id:'north',kind:'redrawn here',cite:'<a href="https://repository.library.noaa.gov/view/noaa/47872/noaa_47872_DS1.pdf">Suca and others 2022</a>; <a href="https://repository.library.noaa.gov/view/noaa/61452/noaa_61452_DS1.pdf">Dorval, Porzio and Grady 2024</a>',
  find:'In warm years the squid, and the catch, move north.',
  src:'From CDFW season landings: share landed north of Point Conception, seasons 2000–01 to 2025–26. The last two are estimates from monthly port figures.',
  draw:function(id){bars(id,D.nshare,{H:140,min:0,max:90,ticks:[0,40,80],tf:function(v){return v+'%';},col:function(r){return seq(r.v/80,'h2');},tip:function(r){return r.v+'% of the '+r.y+'–'+String(r.y+1).slice(2)+' season landed in the north'+(r.est?' (estimate)':'');}});}},
 {id:'powell1',kind:'from the paper',cite:'<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9252554/pdf/10584_2022_Article_3394.pdf">Powell, Levine and Ordonez-Gauger 2022</a>',
  find:'The north’s share of the catch swings with the ocean.',
  src:'Mean share of the catch landed north of Point Conception in strong La Niña, neutral and strong El Niño seasons.',
  draw:function(id){miniBars(id,[['La Niña',5],['Neutral',21],['El Niño',71]].map(function(a){return {l:a[0],v:a[1],c:seq(a[1]/75,'h2'),tip:T(a[0]+' seasons',a[1]+'% of the catch landed in the north')};}),{max:85,ticks:[0,40,80],tf:function(v){return v+'%';},val:true});}},
 {id:'powell2',kind:'from the paper',cite:'<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9252554/pdf/10584_2022_Article_3394.pdf">Powell, Levine and Ordonez-Gauger 2022</a>',
  find:'Three in four of 54 squid fishermen change how they fish in an El Niño. What they do:',
  src:'Survey answers from those who changed; some gave more than one.',
  draw:function(id){miniBars(id,[['go north',59],['deeper',24],['offshore',17],['tie up',15]].map(function(a){return {l:a[0],v:a[1],c:seq(a[1]/60,'h3'),tip:T(a[0],a[1]+'% of the fishermen who changed')};}),{max:70,ticks:[0,30,60],tf:function(v){return v+'%';},val:true});}},
 {id:'lin',kind:'this page’s record',cite:'<a href="https://par.nsf.gov/servlets/purl/10644573">Lin and others 2025</a>',
  find:'It is warm water against South America, more than El Niño as such, that goes with a lost year.',
  src:'Ten El Niños from panel 05: the catch the year after against the peak-winter warmth off Peru. The paper sorts 1948–2018 by El Niño type and runs its own statistics.',
  draw:function(id){miniDots(id,HEV.map(function(e){return {x:e.n12,y:Math.min(142,e.s1),c:scol(e.s1),l:yy(e.y1),tip:T(e.y1,'landed '+pct(e.s1)+' of a good year<br>'+sgn(e.n12,1)+' °C off Peru in the peak winter')};}),
    {x0:-.3,x1:4.2,y0:0,y1:148,xt:[0,1,2,3,4],yt:[0,25,50,75,100,125],vx:D.night.n12_jas[2026],vl:'2026, Jul–Sep',xf:function(v){return v?'+'+v:'0';},yf:function(v){return v+'%';},xl:'°C off Peru, peak winter'});}},
 {id:'pdo',kind:'redrawn here',cite:'<a href="https://www.fisheries.noaa.gov/feature-story/california-current-ecosystem-shows-resilience-strong-el-nino">NOAA ecosystem status reports, 2024</a> and <a href="https://www.fisheries.noaa.gov/feature-story/el-nino-yields-upwelling-california-current-renewing-productivity-west-coast-ecosystem">2025</a>',
  find:'2024 is the only strong El Niño that came with the North Pacific firmly in its cool pattern. This one is cooler still so far.',
  src:'From NOAA’s PDO index: December to February of each strong El Niño’s peak winter since 1958. The last bar is October 2026.',
  draw:function(id){miniBars(id,D.pdo_peak.map(function(p){return {l:p.now?'now':yy(p.y),v:p.v,c:vcol(.5-p.v/3),tip:T(p.now?'October 2026':'Winter '+(p.y-1)+'–'+String(p.y).slice(2),'North Pacific pattern '+sgn(p.v,2)+(p.v<=-.5?' (cool)':p.v>=.5?' (warm)':' (neutral)'))};}),{H:150,min:-2.5,max:1.5,ticks:[-2,-1,0,1],tf:function(v){return sgn(v,0);}});}}
];
var PCTX={
 koslow:'<b>What they did.</b> Counted squid hatchlings in the CalCOFI plankton tows off southern California, year by year, and set the counts against the ocean record. <b>Why it matters here.</b> It is the longest record of squid that owes nothing to the fleet, and it says the ocean sets the size of the hatch. The line is the trend through the dots; ringed dots are years after a strong El Niño peaked.',
 zh:'<b>What they did.</b> Towed plankton nets in the Southern California Bight through the spawning seasons of 1999, 2000 and 2001: 422 samples, 10,560 hatchlings. Their reading is that the El Niño’s effect ran two years, with the hatch held down until the 1999–2000 season. <b>Also.</b> Their 2006 history of the fishery found landings fell hard after the big El Niños of 1982–83 and 1997–98 but not after the smaller ones of 1987 and 1992.',
 vn:'<b>What they did.</b> Sampled hatchlings from San Diego to Half Moon Bay from 2011 to 2016. They were plentiful in the cool La Niña years of 2011–13 and extraordinarily scarce in the warm ones of 2015–16. <b>Why it matters here.</b> The bars carry NOAA’s index on to 2025: nothing again in 2023 and 2024, around the last El Niño, and back in 2025. Section 08 carries the survey itself on, winter by winter, to 2025–26.',
 ralston:'<b>What they did.</b> Used NOAA’s May–June trawl survey off central California, which catches young squid, and showed that its catch predicts the landings that follow. <b>Why it matters here.</b> It is the one early reading on a season, and the next is due in May–June 2027. The line is the fit. It works for the north; no survey turns into a statewide tonnage.',
 north:'<b>What they did.</b> Suca and others modelled where young squid turn up in NOAA’s yearly trawl survey. Temperature and upwelling drive it, and recent changes in both go with the squid’s spread north. <b>Why it matters here.</b> If the squid sit farther north in 2027, the catch is there or nowhere: Monterey, San Francisco, or Oregon.',
 powell1:'<b>What they did.</b> Set the landings record against the ocean record, season by season. <b>Why it matters here.</b> In strong El Niño seasons most of what was landed came from north of Point Conception. That is a share of a small catch: in those seasons the south had little to land.',
 powell2:'<b>What they did.</b> Surveyed squid fishermen on what they did in past El Niños. <b>Why it matters here.</b> Following the squid north is the usual answer, and the paper warns it is getting harder: the squid now cross the state line, and other fisheries the boats used to fall back on have closed.',
 lin:'<b>What they did.</b> Sorted the El Niños of 1948–2018 by where the warm water sat. The eastern kind, common last century, cut squid landings hard. The central kind, common this century, cut them much less, and one variety of it went with bigger catches. <b>Why it matters here.</b> 2026 is the eastern kind. The dashed line is this one’s reading for July–September, already past 1998’s winter peak.',
 pdo:'<b>What it shows.</b> The North Pacific pattern in the peak winter of every strong El Niño since 1958. Most came with warm or neutral water in the North Pacific. <b>Why it matters here.</b> A cool North Pacific favours a quicker recovery once the El Niño ends, and this one is the coolest on the chart.'
};
function drawPapers(){
  var host=$('#papers');
  if(!host.firstChild)PAPERS.forEach(function(p){var f=document.createElement('figure');f.className='fig pcard';
    f.innerHTML='<h3>'+p.cite+'</h3><p class="pf">'+p.find+'</p><div id="p-'+p.id+'" data-label="'+p.find+'"></div><figcaption><span class="pill">'+p.kind+'</span> '+p.src+'</figcaption><p class="pctx">'+(PCTX[p.id]||'')+'</p>';
    [].forEach.call(f.querySelectorAll('h3 a'),function(a){a.target='_blank';a.rel='noopener';if(/\.pdf$|\/purl\//.test(a.href))a.insertAdjacentHTML('beforeend',' <span class="pdf">PDF</span>');});
    host.appendChild(f);});
  PAPH=236;try{PAPERS.forEach(function(p){p.draw('p-'+p.id);});}finally{PAPH=0;}
}

/* ---------- tracking: how the calendar year after each strong El Nino built up month by month, and the year after that */
var TRK={tab:'y1'},MON1=['J','F','M','A','M','J','J','A','S','O','N','D'],MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* charts that show only El Nino years can show every year too: one box on each */
var ALLY={coast:false,track:false,pace:false,pdo:false,dist:false};
function allyCap(k,t){var e=document.getElementById('ally-'+k+'-cap');if(e)e.textContent=ALLY[k]?' '+t:'';}
function spread(vs){vs=vs.slice().sort(function(a,b){return a-b;});return vs.length?{lo:vs[0],hi:vs[vs.length-1],mid:vs.length%2?vs[(vs.length-1)/2]:(vs[vs.length/2-1]+vs[vs.length/2])/2}:null;}
function drawTrack(){
  var N=D.night,y1=TRK.tab==='y1',yrs=y1?[1998,1983,2016,2024]:[1984,2017,2025,1999],top=ALLY.track?150:y1?72:112,every=Object.keys(N.cum).map(Number).sort();
  var H=310,st=stage('c-track',H),w=st.w,svg=st.svg,L=40,Rm=w<520?74:104,T0=14,B=30,Xm=lin(0,12,L,w-Rm),Y=lin(0,top,H-B,T0),o=N.cum_ord;
  (ALLY.track?[0,50,100,150]:y1?[0,20,40,60]:[0,25,50,75,100]).forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,v+'%');});
  MON1.forEach(function(m,i){S('text',{x:Xm(i+.5),y:H-B+15,'text-anchor':'middle'},svg,m);if(i)S('line',{x1:Xm(i),x2:Xm(i),y1:H-B,y2:H-B+4,class:'ax'},svg);});
  var pt=function(a,i){return Xm(i).toFixed(1)+','+Y(Math.min(top,i?a[i-1]:0)).toFixed(1);},path=function(a){var s='';for(var i=0;i<=12;i++)s+=(i?'L':'M')+pt(a,i);return s;};
  var band='';for(var i=0;i<=12;i++)band+=(i?'L':'M')+pt(o.q75,i);for(i=12;i>=0;i--)band+='L'+pt(o.q25,i);
  S('path',{d:band+'Z',fill:css('dim'),'fill-opacity':.16},svg);S('path',{d:path(o.med),fill:'none',stroke:css('dim'),'stroke-width':1.4,'stroke-dasharray':'5 4'},svg);
  var labs=[{v:o.med[11],t:w<520?'ordinary':'ordinary years',c:css('dim')}];
  if(y1){S('line',{x1:L,x2:w-Rm,y1:Y(9),y2:Y(9),stroke:css('accent'),'stroke-width':1.3,'stroke-dasharray':'3 4'},svg);S('text',{x:L+5,y:Y(9)-5,class:'lab'},svg,'past 9%: not a wipe-out');}
  if(ALLY.track)every.forEach(function(y){if(yrs.indexOf(y)<0)S('path',{d:path(N.cum[y]),fill:'none',stroke:scol(N.cum[y][11]),'stroke-width':1,opacity:.42,'stroke-linejoin':'round'},svg);});
  allyCap('track','Thin lines: every year from 1981 to 2025, coloured by where it ended.');
  yrs.forEach(function(y){var a=N.cum[y],c=scol(a[11]);S('path',{d:path(a),fill:'none',stroke:css('panel'),'stroke-width':5.5,'stroke-linejoin':'round'},svg);
    S('path',{d:path(a),fill:'none',stroke:c,'stroke-width':2.6,'stroke-linejoin':'round','stroke-linecap':'round'},svg);S('circle',{cx:Xm(12),cy:Y(Math.min(top,a[11])),r:4,fill:c,stroke:css('panel'),'stroke-width':1.5},svg);
    labs.push({v:Math.min(top,a[11]),t:y+' · '+pct(a[11]),c:css('ink'),b:1});});
  labs.sort(function(p,q){return q.v-p.v;});var last=-99;
  labs.forEach(function(l){var yp=Math.max(Y(l.v)+4,last+13);last=yp;S('text',{x:Xm(12)+8,y:yp,class:l.b?'lab':'',fill:l.c},svg,l.t);});
  for(i=0;i<12;i++){(function(i){
    var rows=yrs.slice().sort(function(p,q){return N.cum[q][i]-N.cum[p][i];}).map(function(y){return y+': '+pct(N.cum[y][i])+' of a good year, '+tons(N.cum[y][i]/100*X.cap_now)+' tons for today’s fleet ('+N.mont[y][i].toLocaleString('en-US')+' landed that month)';});
    var sp=ALLY.track?spread(every.map(function(y){return N.cum[y][i];})):null;
    var g=mk(svg,T('By the end of '+MONL[i],rows.join('<br>')+'<br>ordinary years: '+pct(o.q25[i])+' to '+pct(o.q75[i])+(sp?'<br>every year since 1981: '+pct(sp.lo)+' to '+pct(sp.hi)+', middle '+pct(sp.mid):'')),1);
    S('line',{class:'hair',x1:Xm(i+1),x2:Xm(i+1),y1:T0,y2:H-B,stroke:css('dim'),'stroke-width':1,opacity:0},g);
    S('rect',{x:Xm(i+.5),y:T0,width:Xm(1)-Xm(0),height:H-B-T0,fill:'transparent'},g);})(i);}
}
/* ---------- the water on the grounds: each strong El Nino's months, July of the build-up year to December of the year after, with 2026 */
var CST={tab:'south'},CM=['J','A','S','O','N','D','J','F','M','A','M','J','J','A','S','O','N','D'],CML=['July','August','September','October','November','December','January','February','March','April','May','June','July','August','September','October','November','December'];
function drawCoast(){
  var N=D.night,k=CST.tab,H=300,st=stage('c-coast',H),w=st.w,svg=st.svg,L=40,Rm=w<520?70:96,T0=18,B=30,Xm=lin(0,17,L,w-Rm),Y=lin(-2,6,H-B,T0),sh={};
  X.share.forEach(function(r){sh[r.y]=r.s;});
  [-2,0,2,4,6].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,sgn(v,0)+'°');});
  CM.forEach(function(m,i){S('text',{x:Xm(i),y:H-B+15,'text-anchor':'middle'},svg,m);});
  S('line',{x1:Xm(5.5),x2:Xm(5.5),y1:T0,y2:H-B,class:'grid-l'},svg);S('text',{x:Xm(5.5)-6,y:T0-5,'text-anchor':'end'},svg,'build-up year');S('text',{x:Xm(5.5)+6,y:T0-5},svg,'the year after');
  var path=function(a){var s='',pen=0;a.forEach(function(v,i){if(v==null){pen=0;return;}s+=(pen?'L':'M')+Xm(i).toFixed(1)+','+Y(v).toFixed(1);pen=1;});return s;},labs=[];
  var hot=[1982,1997,2015,2023],plain=[];for(var yq=1981;yq<=2024;yq++)if(hot.indexOf(yq)<0&&N.coast_paths[yq])plain.push(yq);
  if(ALLY.coast)plain.forEach(function(y){S('path',{d:path(N.coast_paths[y][k]),fill:'none',stroke:sh[y+1]!=null?scol(sh[y+1]):css('dim'),'stroke-width':1,opacity:.42,'stroke-linejoin':'round'},svg);});
  allyCap('coast',' Thin lines: every other year since 1981, coloured the same way.');
  [1982,1997,2015,2023].forEach(function(y){var a=N.coast_paths[y][k],c=scol(sh[y+1]);
    S('path',{d:path(a),fill:'none',stroke:css('panel'),'stroke-width':5,'stroke-linejoin':'round'},svg);S('path',{d:path(a),fill:'none',stroke:c,'stroke-width':2.2,'stroke-linejoin':'round','stroke-linecap':'round'},svg);
    S('circle',{cx:Xm(17),cy:Y(a[17]),r:3.5,fill:c,stroke:css('panel'),'stroke-width':1.5},svg);labs.push({v:a[17],t:y+'–'+String(y+1).slice(2)});});
  labs.sort(function(p,q){return q.v-p.v;});var last=-99;labs.forEach(function(l){var yp=Math.max(Y(l.v)+4,last+13);last=yp;S('text',{x:Xm(17)+8,y:yp,class:'lab'},svg,l.t);});
  var now=N.coast_paths[2026][k],n=0;now.forEach(function(v,i){if(v!=null)n=i;});
  S('path',{d:path(now),fill:'none',stroke:css('panel'),'stroke-width':7,'stroke-linejoin':'round'},svg);S('path',{d:path(now),fill:'none',stroke:css('ink'),'stroke-width':3.2,'stroke-linejoin':'round','stroke-linecap':'round'},svg);
  S('circle',{cx:Xm(n),cy:Y(now[n]),r:5,fill:css('ink'),stroke:css('panel'),'stroke-width':2},svg);S('text',{x:Xm(n)+9,y:Y(now[n])+4,class:'lab'},svg,'2026');
  var deg=function(v){return sgn(v,1)+' °C ('+sgn(v*1.8,1)+' °F)';};
  for(var i=0;i<18;i++){(function(i){
    var rows=[];if(now[i]!=null)rows.push('<b>2026: '+deg(now[i])+(i===n?', to the 14th':'')+'</b>');
    [1997,1982,2015,2023].forEach(function(y){var v=N.coast_paths[y][k][i];rows.push((i<6?y:y+1)+': '+deg(v)+'; '+(y+1)+' landed '+pct(sh[y+1])+' of a good year');});
    if(ALLY.coast){var sp=spread(plain.concat(hot).map(function(y){return N.coast_paths[y][k][i];}).filter(function(v){return v!=null;}));if(sp)rows.push('every year since 1981: '+sgn(sp.lo,1)+' to '+sgn(sp.hi,1)+' °C, middle '+sgn(sp.mid,1));}
    var g=mk(svg,T(CML[i]+(i<6?' of the build-up year':' of the year after'),rows.join('<br>')),1);
    S('line',{class:'hair',x1:Xm(i),x2:Xm(i),y1:T0,y2:H-B,stroke:css('dim'),'stroke-width':1,opacity:0},g);
    S('rect',{x:Xm(i-.5),y:T0,width:Xm(1)-Xm(0),height:H-B-T0,fill:'transparent'},g);})(i);}
}
/* ---------- 07: a card for each fishery with a real link to squid: the figure, what happened in squid's big moves, and every year as a dot */
function drawLinks(){
  var host=$('#links');if(!host)return;
  var WHEN={'-1':'a year ahead of squid','0':'in the same year','1':'the year after squid'},WS={'-1':'the year before','0':'the same year','1':'the next year'},lim=Math.log(6);
  var pc=function(v){return v===0?'0':(v>0?'+':'−')+Math.round(Math.abs(Math.exp(v)-1)*100)+'%';};
  var each=function(fn){OKEYS.forEach(function(k,i){if(OLINKED[k])fn(k,OCORR[k],'c-link-'+i);});};
  each(function(k,r,id){var v=r['l'+r.best],pos=v>0,nm=ONM[k];
    if(!document.getElementById(id)){var f=document.createElement('figure');f.className='fig lcard';
      var era=r.n_early>=10?'Before 1981 the link was '+sgn(r.early,2)+' over '+r.n_early+' years; since, '+sgn(r.late,2)+' over '+r.n_late+'.':'The record starts in '+r.start+', so there is no earlier stretch to test it on.';
      f.innerHTML='<h3>'+nm+' <small>'+(pos?'moves with squid ':'moves against squid ')+WHEN[r.best]+'</small></h3>'+
        '<p class="lnum"><b>'+sgn(v,2)+'</b><span>over '+r.n+' years, '+(r.start>1955?r.start:1956)+'–2025</span></p>'+
        '<div id="'+id+'" data-label="Year-to-year change in '+nm+' landings against the change in squid landings"></div>'+
        '<figcaption>Each dot is a year. Across: how much squid landings changed from the year before. Up: how much '+nm.toLowerCase()+' changed '+WS[r.best]+'. Bright dots moved the way the link says; dim ones did not.</figcaption>'+
        '<ul class="prose"><li><b>When squid fell by a third or more</b> ('+r.dn_n+' years), '+nm.toLowerCase()+' fell '+WS[r.best]+' in '+(r.dn_n-r.dn_up)+' of them'+(r.dn_med<0?', by '+Math.abs(r.dn_med)+'% in the middle case':'')+'.</li>'+
        '<li><b>When squid rose by half or more</b> ('+r.up_n+' years), it rose in '+r.up_up+(r.up_med>0?', by '+r.up_med+'% in the middle case':'')+'.</li>'+
        '<li>'+era+' With the years a rule set the catch left out it is '+sgn(r.free,2)+'.</li></ul>';
      host.appendChild(f);}});
  each(function(k,r,id){var pos=r['l'+r.best]>0,nm=ONM[k],top=0;r.pts.forEach(function(p){top=Math.max(top,Math.abs(p.a));});
    var yl=top>Math.log(3)?lim:top>Math.log(2)?Math.log(3):Math.log(2),yt=yl===lim?[Math.log(.25),Math.log(.5),0,Math.log(2),Math.log(4)]:yl>1?[Math.log(.5),Math.log(2/3),0,Math.log(1.5),Math.log(2)]:[Math.log(.5),Math.log(.75),0,Math.log(4/3),Math.log(2)];
    miniDots(id,r.pts.map(function(p){var ok=pos?p.a*p.b>0:p.a*p.b<0,ys=p.y+r.best;
      return {x:Math.max(-lim,Math.min(lim,p.b)),y:Math.max(-yl,Math.min(yl,p.a)),c:css(OCOLV[k]),dim:!ok,big:!!STRONG[p.y],l:STRONG[p.y]||p.y===1984||p.y===1999?yy(p.y):'',
        tip:T(p.y,'squid '+pc(p.b)+' from '+(p.y-1)+'<br>'+nm.toLowerCase()+' '+pc(p.a)+(r.best?' in '+ys:'')+(STRONG[p.y]?'<br>the year after a strong El Niño peaked':''))};}),
      {H:230,L:46,x0:-lim,x1:lim,y0:-yl*1.08,y1:yl*1.08,xt:[Math.log(.25),Math.log(.5),0,Math.log(2),Math.log(4)],yt:yt,xf:pc,yf:pc,xl:'change in squid landings',hy:0,zx:0});
  });
}

/* ---------- Up the coast: landings by port area on a map, by year, and where a 2027 catch would sit by kind of year */
var UPC={view:'scen',year:2016,scen:'w83'},CSC=[['w98','Wipe-out, like 1998'],['w83','Wipe-out, like 1983–84'],['p16','Poor year, like 2016'],['o24','Ordinary, like 2024']];
function cmRows(){var A=D.areas,R=M.run(P),o={};
  if(UPC.view==='year'){var r=A.rows.filter(function(q){return q.y===UPC.year;})[0],t=0;A.keys.forEach(function(k){t+=r[k];});
    A.keys.forEach(function(k){o[k]=r[k];});return {v:o,total:t,head:UPC.year+': '+tons(t)+' tons landed in California and Oregon',est:(A.estimated[UPC.year]||[])};}
  var s=A.scen[UPC.scen],G=A.sub,kind=UPC.scen.charAt(0),size=kind==='w'?P.szC:kind==='p'?P.szP:P.szM,tot=P.good*size/100,nR=M.clamp(P.nR,0,100)/100;
  var ch=UPC.scen==='w83'?R.types.collapse*nR:UPC.scen==='w98'?R.types.collapse*(1-nR):kind==='p'?R.types.poor:R.types.mild,orr=M.orLine(G,G[UPC.scen].north)*Math.min(1,tot/G.orfit.floor);
  A.keys.forEach(function(k){o[k]=k==='OR'?orr:tot*s.share[k]/(1-s.share.OR);});
  var nCA=0;A.north.forEach(function(k){if(k!=='OR')nCA+=o[k];});
  var fb=D.joe&&D.sofar?Math.min(nCA,tot*D.joe.fb_tons/D.sofar.year):0;
  return {fb:fb,v:o,total:tot+orr,head:s.label+': about '+tons(tot)+' tons in California for today’s fleet, spread the way '+(s.years.length>1?s.years.join(' and ')+' were':s.years[0]+' was')+', and '+tons(orr)+' in Oregon by its rule',chance:ch,est:[]};}
function drawCoastMap(){
  var A=D.areas,q=cmRows(),host=$('#c-up'),w=Math.min(380,Math.max(240,host.clientWidth||320)),lon0=-130.6,lon1=-116.4,lat0=32.1,lat1=47.3,kx=Math.cos(40*Math.PI/180),H=Math.round(w*(lat1-lat0)/((lon1-lon0)*kx));
  var st=stage('c-up',H),svg=st.svg,sw=st.w,ox=(sw-w)/2;svg.style.overflow='hidden';var Xp=function(lo){return ox+(lo-lon0)/(lon1-lon0)*w;},Yp=function(la){return (lat1-la)/(lat1-lat0)*H;};
  D.wcland.forEach(function(r){var d='';for(var i=0;i<r.length;i+=2)d+=(i?'L':'M')+Xp(r[i]).toFixed(1)+','+Yp(r[i+1]).toFixed(1);S('path',{d:d+'Z',fill:'color-mix(in oklab,var(--ink) 9%,var(--panel))',stroke:css('line'),'stroke-width':1},svg);});
  [[42,'Oregon','California'],[46.25,'Washington','']].forEach(function(l){S('line',{x1:Xp(-124.3),x2:Xp(lon1),y1:Yp(l[0]),y2:Yp(l[0]),stroke:css('dim'),'stroke-width':1,'stroke-dasharray':'3 4',opacity:.7},svg);
    S('text',{x:Xp(-117.2),y:Yp(l[0])-5,'text-anchor':'end'},svg,l[1]);if(l[2])S('text',{x:Xp(-117.2),y:Yp(l[0])+14,'text-anchor':'end'},svg,l[2]);});
  var top=Math.max(60000,q.total*.75),rad=function(t){return t>0?Math.max(2.5,Math.sqrt(t/top)*w*.11):0;};
  A.keys.forEach(function(k){var p=A.pos[k],t=q.v[k],x=Xp(p[1]),y=Yp(p[0]),r=rad(t),g=mk(svg,T(A.names[k]+(k==='OR'?'':' area'),(t>=.5?Math.round(t).toLocaleString('en-US')+' tons, '+pct(100*t/Math.max(1,q.total))+' of the total':'nothing landed')+(q.est.indexOf(k)>=0?'<br>the area’s total is withheld; this is what the statewide figure leaves':'')),1);
    if(t>=.5)S('circle',{class:'dot',cx:x,cy:y,r:r,fill:tcol(t),'fill-opacity':.85,stroke:css('panel'),'stroke-width':1.5},g);else S('circle',{cx:x,cy:y,r:2.5,fill:'none',stroke:css('dim'),'stroke-width':1.2},g);
    S('text',{x:x-r-6-(k==='FB'&&q.fb>=.5?3:0),y:y+4,'text-anchor':'end',class:t>=.5?'lab':''},g,A.names[k]+(t>=.5?' · '+(t>=1000?tons(t):Math.round(t)):k==='FB'&&q.fb>=.5?' · ≈'+(q.fb>=1000?tons(q.fb):Math.round(q.fb/10)*10):''));
    S('circle',{cx:x,cy:y,r:Math.max(12,r),fill:'transparent'},g);});
  if(q.fb>=.5){var pf=A.pos.FB,fx=Xp(pf[1]),fy=Yp(pf[0]),fr=Math.max(5.5,rad(q.fb)),gf=mk(svg,T('Fort Bragg, if 2026 repeats','about '+tons(q.fb)+' tons<br>the share of California’s catch it took in 2026 by Joe’s count ('+pct(100*D.joe.fb_tons/D.sofar.year)+')<br>part of the north’s tons, not added to them'),1);
    S('circle',{cx:fx,cy:fy,r:fr,fill:'none',stroke:css('accent'),'stroke-width':1.6,'stroke-dasharray':'3 3'},gf);S('circle',{cx:fx,cy:fy,r:Math.max(12,fr),fill:'transparent'},gf);}
  var north=0;A.north.forEach(function(k){north+=q.v[k];});
  $('#up-head').innerHTML='<b>'+q.head+'.</b> '+(q.chance!=null?'The dials give this kind of year a '+pct(100*q.chance)+' chance. ':'')+'North of Point Conception, Oregon included: '+(north>=1000?tons(north):Math.round(north))+' tons ('+pct(100*north/Math.max(1,q.total))+').'+(q.fb>=.5?' The dashed ring is Fort Bragg at its 2026 share: about '+tons(q.fb)+' of those tons.':'');
  var h='<thead><tr><th>Area</th><th class="r">Tons</th><th class="r">Share</th></tr></thead><tbody>';
  A.keys.forEach(function(k){var t=q.v[k];h+='<tr'+(A.north.indexOf(k)>=0?' class="linked"':'')+'><td>'+A.names[k]+(q.est.indexOf(k)>=0?' <span class="pill">left over</span>':'')+'</td><td class="r">'+(t>=.5?Math.round(t).toLocaleString('en-US'):k==='FB'&&q.fb>=.5?'<span class="dimc">≈'+(Math.round(q.fb/10)*10).toLocaleString('en-US')+'</span>':'–')+'</td><td class="r dimc">'+(t>=.5?pct(100*t/Math.max(1,q.total)):k==='FB'&&q.fb>=.5?'if 2026 repeats':'')+'</td></tr>';});
  $('#t-up').innerHTML=h+'</tbody>';
  $('#up-yo').textContent=UPC.year;$('#up-yrow').hidden=UPC.view!=='year';$('#up-scen').hidden=UPC.view!=='scen';
}
(function wireUp(){
  var sc=$('#up-scen');CSC.forEach(function(c){var bt=document.createElement('button');bt.textContent=c[1];bt.setAttribute('data-s',c[0]);bt.setAttribute('aria-pressed',c[0]===UPC.scen);
    bt.addEventListener('click',function(){UPC.scen=c[0];[].forEach.call(sc.children,function(o){o.setAttribute('aria-pressed',o===bt);});drawCoastMap();});sc.appendChild(bt);});
  document.querySelectorAll('#up-view button').forEach(function(bt){bt.addEventListener('click',function(){UPC.view=bt.getAttribute('data-v');document.querySelectorAll('#up-view button').forEach(function(o){o.setAttribute('aria-pressed',o===bt);});drawCoastMap();});});
  $('#up-y').addEventListener('input',function(e){UPC.year=parseInt(e.target.value,10);drawCoastMap();});
})();

/* ---------- Pacific maps: sea-surface temperature by month for each strong El Nino and for 2026 (sst.js, fetched when the panel comes near) */
var SM={a:'east',b:'other',m:4,all:true,data:null,loading:false,timer:null},SMM=['June','July','August','September','October','November','December','January','February','March','April','May'];
function smName(k){return k==='east'?'The eastern kind: 1982–83 and 1997–98, averaged':k==='other'?'The other eight strong El Niños, averaged':k==='2027'?'2026, this one':SM.data?SM.data.ev[k].label:k;}
function smLoad(){if(SM.data||SM.loading)return;SM.loading=true;$('#sm-status').textContent='Loading the maps…';
  var s=document.createElement('script');s.src='sst.js';
  s.onload=function(){var G=window.SQUID_SST;if(!G){smFail();return;}var bin=atob(G.b64),n=G.ny*G.nx,off=0,arr=new Int8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    G.ev={};G.events.forEach(function(e){e.maps=[];for(var k=0;k<e.months;k++){e.maps.push(arr.subarray(off,off+n));off+=n;}G.ev[e.y1]=e;});
    SM.data=G;SM.loading=false;$('#sm-status').textContent='';drawMaps();};
  s.onerror=smFail;document.head.appendChild(s);}
function smStop(){if(SM.timer){clearInterval(SM.timer);SM.timer=null;}var b=document.getElementById('sm-play');if(b){b.textContent='Play month by month';b.setAttribute('aria-pressed','false');}}
function smFail(){SM.loading=false;$('#sm-status').textContent='The maps did not load. Check the connection and reload the page.';}
function smOne(e,m){var q=e.maps[m];if(!q)return null;var f=new Float32Array(q.length);for(var i=0;i<q.length;i++)f[i]=q[i]===-128?NaN:q[i]*SM.data.scale;return f;}
function smMean(fs){fs=fs.filter(Boolean);if(!fs.length)return null;if(fs.length===1)return fs[0];var n=fs[0].length,f=new Float32Array(n);
  for(var i=0;i<n;i++){var s=0,c=0;for(var j=0;j<fs.length;j++){var v=fs[j][i];if(v===v){s+=v;c++;}}f[i]=c?s/c:NaN;}return f;}
function smGroup(k){var G=SM.data;return k==='east'?G.events.filter(function(e){return e.east&&e.y1!==2027;}):k==='other'?G.events.filter(function(e){return !e.east;}):[G.ev[k]];}
function smMonths(k){return Math.min.apply(null,smGroup(k).map(function(e){return e.months;}));}
function smField(k,ms){return smMean(smGroup(k).map(function(e){return smMean(ms.map(function(m){return smOne(e,m);}));}));}
var SMW=[[42,49,60],[96,58,46],[163,74,44],[223,96,44],[246,143,74],[255,214,142]],SMC=[[42,49,60],[44,70,104],[47,98,162],[63,134,218],[125,180,243],[208,230,255]];
function smCol(v){var a=Math.min(4.999,Math.abs(v)),i=Math.floor(a),t=a-i,p=v>=0?SMW:SMC,c0=p[i],c1=p[i+1];return [c0[0]+(c1[0]-c0[0])*t,c0[1]+(c1[1]-c0[1])*t,c0[2]+(c1[2]-c0[2])*t];}
function smPaint(cv,f,full){
  var G=SM.data,w=Math.max(120,Math.round(cv.parentNode.clientWidth)),h=Math.round(w*(G.lat1-G.lat0)/(G.lon1-G.lon0)),dpr=Math.min(2,window.devicePixelRatio||1),ctx=cv.getContext('2d');
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cv._f=f;
  ctx.fillStyle='#232a35';ctx.fillRect(0,0,w,h);
  var Xp=function(lo){return (lo-G.lon0)/(G.lon1-G.lon0)*w;},Yp=function(la){return (G.lat1-la)/(G.lat1-G.lat0)*h;};
  if(f){var off=document.createElement('canvas');off.width=G.nx;off.height=G.ny;var o2=off.getContext('2d'),im=o2.createImageData(G.nx,G.ny),dt=im.data;
    for(var i=0;i<f.length;i++){var v=f[i],c=v===v?smCol(v):SMW[0];dt[4*i]=c[0];dt[4*i+1]=c[1];dt[4*i+2]=c[2];dt[4*i+3]=255;}
    o2.putImageData(im,0,0);ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(e){}ctx.drawImage(off,0,0,w,h);}
  ctx.fillStyle='#151a22';ctx.strokeStyle='#5b6676';ctx.lineWidth=.7;
  G.land.forEach(function(r){ctx.beginPath();for(var i=0;i<r.length;i+=2){var x=Xp(r[i]),y=Yp(r[i+1]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();});
  if(!f){ctx.fillStyle='#aab3c0';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('not measured yet',w/2,h/2);return;}
  if(!full)return;
  ctx.strokeStyle='rgba(255,255,255,.28)';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(0,Yp(0));ctx.lineTo(w,Yp(0));ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.fillStyle='rgba(255,255,255,.85)';ctx.font=(w<420?9:10.5)+'px ui-monospace,monospace';ctx.textAlign='left';
  [[190,240,-5,5,'mid-Pacific'],[270,280,-10,0,'Peru'],[234,244,30,40,'California']].forEach(function(q){ctx.strokeRect(Xp(q[0]),Yp(q[3]),Xp(q[1])-Xp(q[0]),Yp(q[2])-Yp(q[3]));
    if(q[4]==='Peru'){ctx.textAlign='right';ctx.fillText(q[4],Xp(q[0])-3,Yp(q[2])+1);ctx.textAlign='left';}else ctx.fillText(q[4],Xp(q[0]),Yp(q[3])-3);});
}
function smBoxCell(v){var t=Math.min(1,Math.abs(v)/4);return '<td class="r" style="color:color-mix(in oklab,'+(v>=0?'#f08a4a':'#6fb0f0')+' '+Math.round(25+75*t)+'%,var(--ink))">'+sgn(v,1)+'</td>';}
function drawMaps(){
  var S_=D.sst,ms=SM.all?null:[SM.m],byY={};S_.events.forEach(function(e){byY[e.y1]=e;});
  /* the readings table needs no maps */
  var avg=function(e,k,list){var s=0,c=0;list.forEach(function(m){if(e.box[m]){s+=e.box[m][k];c++;}});return c?s/c:null;};
  var h='<thead><tr><th>El Niño</th><th class="r">Mid-Pacific</th><th class="r">Off Peru</th><th class="r">Off California</th><th class="r">Catch the year after</th></tr></thead><tbody>';
  S_.events.slice().reverse().forEach(function(e){var list=SM.all?e.box.map(function(_,i){return i;}):[SM.m],a=avg(e,'n34',list);
    h+='<tr'+(e.east?' class="linked"':'')+'><td>'+e.label+(e.east?' <span class="pill">eastern</span>':'')+'</td>'+(a==null?'<td class="r dimc" colspan="3">not measured yet</td>':smBoxCell(a)+smBoxCell(avg(e,'n12',list))+smBoxCell(avg(e,'cal',list)))+'<td class="r">'+(e.share!=null?pct(e.share)+' of a good year':'—')+'</td></tr>';});
  $('#t-sm').innerHTML=h+'</tbody>';
  $('#sm-mo').textContent=SM.all?'June to May':SMM[SM.m];$('#sm-m').disabled=SM.all;
  if(!SM.data)return;
  var G=SM.data,na=smMonths(SM.a),nb=smMonths(SM.b),all=function(n){var o=[];for(var i=0;i<n;i++)o.push(i);return o;};
  var ma=SM.all?all(na):[SM.m],mb=SM.all?all(nb):[SM.m],md=SM.all?all(Math.min(na,nb)):[SM.m];
  var fa=smField(SM.a,ma),fb=smField(SM.b,mb),fda=smField(SM.a,md),fdb=smField(SM.b,md),fd=null;
  if(fda&&fdb){fd=new Float32Array(fda.length);for(var i=0;i<fd.length;i++)fd[i]=fda[i]-fdb[i];}
  var span=function(n){return SM.all?'June to '+SMM[n-1]:SMM[SM.m];};
  $('#sm-ta').textContent=smName(SM.a)+' · '+span(na);$('#sm-tb').textContent=smName(SM.b)+' · '+span(nb);
  $('#sm-td').textContent='The difference: first map minus second'+(SM.all&&na!==nb?' · June to '+SMM[Math.min(na,nb)-1]:'');
  smPaint($('#sm-ca'),fa,true);smPaint($('#sm-cb'),fb,true);smPaint($('#sm-cd'),fd,true);
  /* every strong El Nino for the same month, small */
  var th=$('#sm-th');if(!th.firstChild)G.events.forEach(function(e){var f=document.createElement('figure');f.className='smt'+(e.east?' east':'');f.setAttribute('data-y',e.y1);
    f.innerHTML='<canvas></canvas><figcaption><b>'+e.label+'</b>'+(e.share!=null?'<span style="color:'+scol(e.share)+'">'+(e.y1)+' landed '+pct(e.share)+'</span>':'<span>this one</span>')+'</figcaption>';
    f.addEventListener('click',function(){SM.b=String(e.y1);if(SM.b===SM.a)SM.a=SM.a==='2027'?'1998':'2027';$('#sm-a').value=SM.a;$('#sm-b').value=SM.b;drawMaps();});th.appendChild(f);});
  [].forEach.call(th.children,function(f){var e=G.ev[f.getAttribute('data-y')];f.className='smt'+(e.east?' east':'')+(String(e.y1)===SM.a||String(e.y1)===SM.b?' on':'');
    smPaint(f.querySelector('canvas'),smMean((SM.all?all(e.months):[SM.m]).map(function(m){return smOne(e,m);})),false);});
}
(function wireMaps(){
  var opts=[['east','Eastern kind, averaged (1982–83, 1997–98)'],['other','The other eight, averaged'],['2027','2026, this one']].concat(D.sst.events.filter(function(e){return e.y1!==2027;}).reverse().map(function(e){return [String(e.y1),e.label+(e.east?' (eastern kind)':'')];}));
  ['a','b'].forEach(function(k){var sel=$('#sm-'+k);opts.forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];sel.appendChild(op);});sel.value=SM[k];
    sel.addEventListener('change',function(){SM[k]=sel.value;drawMaps();});});
  $('#sm-all').checked=SM.all;
  $('#sm-m').addEventListener('input',function(e){smStop();SM.m=parseInt(e.target.value,10);drawMaps();});
  $('#sm-all').addEventListener('change',function(e){smStop();SM.all=e.target.checked;drawMaps();});
  $('#sm-play').addEventListener('click',function(){if(SM.timer){smStop();return;}smLoad();
    SM.all=false;$('#sm-all').checked=false;SM.m=0;$('#sm-m').value=0;drawMaps();
    var b=$('#sm-play');b.textContent='Stop';b.setAttribute('aria-pressed','true');
    SM.timer=setInterval(function(){var r=$('#seamaps').getBoundingClientRect();
      if(document.hidden||r.bottom<0||r.top>window.innerHeight){smStop();return;}       /* out of sight: stop */
      SM.m=(SM.m+1)%12;$('#sm-m').value=SM.m;drawMaps();},850);});
  ['a','b','d'].forEach(function(k){var cv=$('#sm-c'+k),rd=function(ev){if(!SM.data||!cv._f)return;var G=SM.data,r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
      if(x<0||x>1||y<0||y>1)return;var i=Math.min(G.nx-1,Math.floor(x*G.nx)),j=Math.min(G.ny-1,Math.floor(y*G.ny)),lo=G.lon0+x*(G.lon1-G.lon0),la=G.lat1-y*(G.lat1-G.lat0),q=j*G.nx+i;
      var val=function(c){var f=$('#sm-c'+c)._f,v=f?f[q]:NaN;return v===v?sgn(v,1)+' °C':'land';};
      $('#sm-read').textContent=Math.abs(Math.round(la))+'°'+(la>=0?'N':'S')+' '+Math.round(lo>180?360-lo:lo)+'°'+(lo>180?'W':'E')+' · first map '+val('a')+' · second '+val('b')+' · difference '+val('d');};
    cv.addEventListener('pointermove',rd);cv.addEventListener('pointerdown',rd);});
  var pn=$('#seamaps');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting;})){io.disconnect();smLoad();}},{rootMargin:'900px'});io.observe(pn);}else setTimeout(smLoad,1500);
})();

/* ---------- the boat filter and the reader's own boat counts */
(function wireBoats(){
  var bm=$('#bt-min');bm.value=ED.minTons;
  bm.addEventListener('input',function(){var v=parseFloat(bm.value);if(isFinite(v)&&v>=0&&v<=5000){ED.minTons=Math.round(v);saveEd();boatsTable();}});
  $('#bt-reset').addEventListener('click',function(){ED.boats={};saveEd();boatsTable();});
})();

/* ---------- where it lands: north and south of Point Conception and Oregon follow the dials (model.js, regions) */
var GLAB={w83:'Wipe-out, what is left is north (1983–84)',w98:'Wipe-out, nothing north (1998)',p16:'Poor year (2016)',o24:'Ordinary year (2024)',l84:'Second lost year (1984)',s17:'Slow recovery (2017)',a25:'After an ordinary year (2025)'};
function glab(c){return c.g==='ord'?(c.k==='rebound'?'Rebound after a wipe-out':'After a poor year, cooler')+' (2021–25)':GLAB[c.g];}
function rng(o){return tons(o.p10)+' to '+tons(o.p90);}
function btw(o){return tons(o.p10)+' and '+tons(o.p90);}
function regTable(RG,R){
  var cell=function(o){return '<td class="r"><b>'+tons(o.p50)+'</b><br><small>'+rng(o)+'</small></td>';};
  var rows=[['California','',R.y27,R.y28],['south of Pt. Conception','in',RG.y27.south,RG.y28.south],['north of it','in',RG.y27.north,RG.y28.north],['Oregon','',RG.y27.oregon,RG.y28.oregon],['Both states','sum',RG.y27.both,RG.y28.both]];
  $('#t-reg').innerHTML='<thead><tr><th></th><th class="r">2027</th><th class="r">2028</th></tr></thead><tbody>'+rows.map(function(r){return '<tr class="'+r[1]+'"><td>'+r[0]+'</td>'+cell(r[2])+cell(r[3])+'</tr>';}).join('')+'</tbody>';
}
function orHow(RG){
  var h='<thead><tr><th>Kind of year, and the year its split is from</th><th class="r">Chance</th><th class="r">California lands</th><th class="r">Oregon, by the rule</th></tr></thead><tbody>';
  [[2027,RG.y27],[2028,RG.y28]].forEach(function(a){
    h+='<tr class="yr"><td colspan="4">'+a[0]+'</td></tr>';
    a[1].parts.forEach(function(c){if(c.w<.0005)return;h+='<tr><td>'+glab(c)+'</td><td class="r">'+pc(c.w)+'</td><td class="r">'+tons(c.ca)+'<br><small>'+pct(100*c.sh)+' north</small></td><td class="r"><b>'+tons(c.rule)+'</b></td></tr>';});
    h+='<tr class="tot"><td>'+a[0]+' estimate</td><td></td><td></td><td class="r">'+tons(a[1].oregon.p50)+'<br><small>'+rng(a[1].oregon)+'</small></td></tr>';});
  $('#t-orhow').innerHTML=h+'</tbody>';
}
function drawOregon(RG){
  var a26=D.oregon.filter(function(r){return r.added;})[0];$('#or-cap').textContent='Short tons by calendar year. '+(a26?'The 2026 bar ('+Math.round(a26.t).toLocaleString('en-US')+' tons) was added through Ask Claude and is not a published figure.':'Oregon’s 2026 landings are not published yet.');
  var H=230,st=stage('c-or',H),w=st.w,svg=st.svg,L=34,Rm=8,T0=18,B=24,rows=D.oregon,y0=rows[0].y,y1=2028,bw=(w-L-Rm)/(y1-y0+1),top=6000,Y=lin(0,top,H-B,T0),bar=Math.min(22,Math.max(2,bw-2)),Xc=function(y){return L+(y-y0+.5)*bw;};
  [0,2000,4000,6000].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,v?v/1000+'k':'0');});
  rows.forEach(function(r){var hot=!!STRONG[r.y],cx=Xc(r.y),a=Y(r.t),g=mk(svg,T(r.y,Math.round(r.t).toLocaleString('en-US')+' tons landed in Oregon'+(r.added?'<br>added through Ask Claude':'')),fade(r.y,y0,2025,.5));
    S('rect',{class:'barv',x:cx-bar/2,y:a,width:bar,height:Math.max(1.5,Y(0)-a),rx:Math.min(3,bar/3),fill:vcol(r.t/5200)},g);if(hot)tri(g,cx,a,r.y);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    if(hot||r.y===2020||(r.y===y0&&bw>9))S('text',{x:cx,y:H-6,'text-anchor':'middle',class:hot?'lab':''},svg,yy(r.y));});
  var hi=0;
  [[2027,RG.y27.oregon],[2028,RG.y28.oregon]].forEach(function(a){var cx=Xc(a[0]),o=a[1],g=mk(svg,T(a[0]+', the estimate','middle '+tons(o.p50)+' tons<br>8 in 10 between '+btw(o)+'<br>half between '+tons(o.p25)+' and '+tons(o.p75)),1);
    hi=Math.max(hi,Math.min(top,o.p90));
    S('line',{x1:cx,x2:cx,y1:Y(Math.min(top,o.p90)),y2:Y(o.p10),stroke:css('c-now'),'stroke-width':1.6,'stroke-linecap':'round'},g);
    S('line',{x1:cx,x2:cx,y1:Y(Math.min(top,o.p75)),y2:Y(o.p25),stroke:css('c-now'),'stroke-width':Math.max(3.5,bar*.7),opacity:.5},g);
    S('circle',{class:'dot',cx:cx,cy:Y(Math.min(top,o.p50)),r:Math.max(3,Math.min(4.5,bw*.45)),fill:css('c-now'),stroke:css('panel'),'stroke-width':1.3},g);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);});
  S('text',{x:w-Rm,y:11,'text-anchor':'end',class:'lab'},svg,'estimates for 2027 and 2028 →');
  ninoAxis(svg,function(yf){return L+(yf-y0)*bw;},H-B,y0,y1+1);
}
function drawOrFit(){
  var f=D.areas.sub.orfit,top=7000,lab={2023:[7,12],2024:[8,1],2025:[8,-4],2017:[7,12]};
  var pts=f.pts.map(function(p){var q=lab[p.y]||[7,4];return {x:100*p.sh,y:p.orr,c:vcol(p.orr/5200),l:yy(p.y),lx:q[0],ly:q[1],
    tip:T(p.y,Math.round(p.orr).toLocaleString('en-US')+' tons in Oregon<br>'+pct(100*p.sh)+' of California’s '+tons(p.ca)+' tons landed in the north<br>the rule says '+tons(Math.max(0,f.a+f.b*p.sh)))};});
  f.early.forEach(function(p){pts.push({x:100*p.sh,y:p.orr,c:'none',ring:css('dim'),l:yy(p.y),lx:p.y===1998?-7:7,ly:4,la:p.y===1998?'end':'start',
    tip:T(p.y+', before Oregon had a squid fishery',Math.round(p.orr).toLocaleString('en-US')+' tons in Oregon<br>'+pct(100*p.sh)+' of California’s '+tons(p.ca)+' tons landed in the north')});});
  miniDots('c-orfit',pts,{H:240,x0:-9,x1:100,y0:-700,y1:top,xt:[0,25,50,75,100],yt:[0,2000,4000,6000],xf:function(v){return v+'%';},yf:function(v){return v?v/1000+'k':'0';},xl:'of California’s catch landed in the north',L:34,
    under:function(svg,Xd,Yd){var xu=100*(top-f.a-f.sd)/f.b,xl=100*(f.sd-f.a)/f.b,pt=function(x,y){return Xd(x).toFixed(1)+','+Yd(y).toFixed(1);};
      S('path',{d:'M'+pt(0,f.a+f.sd)+'L'+pt(xu,top)+'L'+pt(100,top)+'L'+pt(100,f.a+f.b-f.sd)+'L'+pt(xl,0)+'L'+pt(0,0)+'Z',fill:css('ink'),opacity:.07},svg);
      S('line',{x1:Xd(0),x2:Xd(100),y1:Yd(f.a),y2:Yd(f.a+f.b),stroke:css('ink'),'stroke-width':1.6,opacity:.55,'stroke-linecap':'round'},svg);}});
}
function sofarLine(){
  var f=D.sofar,e=$('#sofar');if(!f)return;e.textContent='';
  var b=document.createElement('b');b.textContent='This season so far:';e.appendChild(b);
  e.appendChild(document.createTextNode(' '+Math.round(f.season).toLocaleString('en-US')+' tons since 1 April, '+f.pct+'% of the limit, through '+f.through+(f.added?' (updated through Ask Claude'+(f.by?' by '+f.by:'')+(f.source?': '+f.source:'')+').':' (CDFW count).')+' With January–March that is about '+tons(f.year)+' tons for 2026.'));
}
/* landing records a year and tons a record, 2005-2021: the effort record for the years the boat table lacks */
function drawRecs(){
  var rows=D.recs,num=function(v){return Math.round(v).toLocaleString('en-US');},more=rows.filter(function(r){return r.added;}),ra=$('#recs-added');
  ra.hidden=!more.length;ra.textContent=more.length?'Added through Ask Claude, not part of the state’s tables above: '+more.map(function(r){return r.y+' ('+num(r.n)+' records, '+(r.t/r.n).toFixed(1)+' tons a record)';}).join('; ')+'.':'';
  bars('c-recn',rows.map(function(r){return {y:r.y,v:r.n,t:r.t,added:r.added};}),{H:190,min:0,max:5000,ticks:[0,1000,2000,3000,4000,5000],tf:function(v){return v?v/1000+'k':'0';},col:function(r){return vcol(r.v/4700);},
    tip:function(r){return num(r.v)+' landing records<br>'+num(r.t)+' tons landed<br>'+(r.t/r.v).toFixed(1)+' tons a record'+(r.added?'<br>added through Ask Claude':'');}});
  bars('c-rect',rows.map(function(r){return {y:r.y,v:r.t/r.n,n:r.n,t:r.t,added:r.added};}),{H:190,min:0,max:35,ticks:[0,10,20,30],tf:function(v){return String(v);},col:function(r){return vcol(r.v/33);},
    tip:function(r){return r.v.toFixed(1)+' tons a record<br>'+num(r.t)+' tons in '+num(r.n)+' records'+(r.added?'<br>added through Ask Claude':'');}});
}
/* north and south by fishing season; the last two seasons are this page's estimates and are drawn hollow */
function drawNS(){
  var rows=D.areas.seasons,tot={};rows.forEach(function(r){tot[r.y]=r.n+r.s;});
  [['c-ns-n','n',70000,[0,20000,40000,60000],45000,'north'],['c-ns-s','s',130000,[0,40000,80000,120000],100000,'south']].forEach(function(c){
    bars(c[0],rows.map(function(r){return {y:r.y,v:r[c[1]],est:r.est};}),{H:200,min:0,max:c[2],ticks:c[3],tf:function(v){return v?v/1000+'k':'0';},col:function(r){return vcol(r.v/c[4]);},
      tip:function(r){return 'the season that opened in April '+r.y+'<br>'+Math.round(r.v).toLocaleString('en-US')+' tons '+c[5]+' of Point Conception'+(r.est?' (this page’s estimate)':'')+'<br>'+pct(100*r.v/Math.max(1,tot[r.y]))+' of the season’s catch';}});
    var rc=document.getElementById(c[0]).querySelectorAll('rect.barv');rows.forEach(function(r,i){if(r.est&&rc[i]){rc[i].setAttribute('fill-opacity','.3');rc[i].setAttribute('stroke',css('dim'));rc[i].setAttribute('stroke-dasharray','3 2');rc[i].setAttribute('stroke-width','1.2');}});
  });
}
/* the three very strong El Ninos, 36 months each */
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function drawMon3(){
  D.mon3.forEach(function(e,i){
    var H=150,st=stage('c-m3-'+i,H),w=st.w,svg=st.svg,L=34,Rm=6,T0=10,B=24,bw=(w-L-Rm)/36,bar=Math.max(2,bw-1.5),tot=e.m.map(function(q){return q.length>1?q[0]+q[1]:q[0];}),mx=Math.max.apply(null,tot);
    var step=mx>20000?10000:mx>8000?5000:mx>2000?1000:mx>800?250:100,top=Math.ceil(mx/step)*step,Y=lin(0,top,H-B,T0);
    S('rect',{x:L+12*bw,y:T0,width:12*bw,height:H-B-T0,fill:css('ink'),opacity:.07},svg);
    [0,top/2,top].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,v>=1000?(v/1000)+'k':String(v));});
    e.m.forEach(function(q,k){var yr=e.y1-1+Math.floor(k/12),mo=k%12,cx=L+(k+.5)*bw,t=tot[k],op=(.4+.6*Math.sqrt(t/mx)).toFixed(2),
      g=mk(svg,T(MON[mo]+' '+yr,Math.round(t).toLocaleString('en-US')+' tons'+(q.length>1?'<br>north '+Math.round(q[0]).toLocaleString('en-US')+', south '+Math.round(q[1]).toLocaleString('en-US'):'')),1);
      if(q.length>1){var ys=Y(q[1]),yn=Y(q[0]+q[1]);
        if(q[1]>0)S('rect',{class:'barv',x:cx-bar/2,y:ys,width:bar,height:Math.max(1,Y(0)-ys),fill:css('h1'),'fill-opacity':op},g);
        if(q[0]>0)S('rect',{class:'barv',x:cx-bar/2,y:yn,width:bar,height:Math.max(1,ys-yn),fill:css('h2'),'fill-opacity':op},g);}
      else if(t>0)S('rect',{class:'barv',x:cx-bar/2,y:Y(t),width:bar,height:Math.max(1,Y(0)-Y(t)),fill:css('dim'),'fill-opacity':op},g);
      S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);});
    [0,1,2].forEach(function(j){S('text',{x:L+(j*12+6)*bw,y:H-6,'text-anchor':'middle',class:j===1?'lab':''},svg,e.y1-1+j);if(j)S('line',{x1:L+j*12*bw,x2:L+j*12*bw,y1:H-B,y2:H-B+5,class:'ax'},svg);});
  });
}
function nsTable(){
  var S2={};D.areas.seasons.forEach(function(r){S2[r.y]=r;});
  var cell=function(r,k){return r?'<td class="r">'+(r.est?'≈':'')+(r[k]>=1000?tons(r[k]):Math.round(r[k]))+'</td>':'<td class="r dimc">–</td>';};
  var h='<thead><tr><th>El Niño</th><th>Kind</th><th class="r">Year after, share of a good year</th><th class="r">North, season after</th><th class="r">South, season after</th><th class="r">North, next season</th><th class="r">South, next season</th></tr></thead><tbody>';
  HEV.slice().reverse().forEach(function(e){var a=S2[e.y1],b=S2[e.y1+1];if(!a)return;
    h+='<tr><td>'+evName(e.y1)+'</td><td>'+(e.n12>=2.3?'<span style="color:var(--nino-e)">like this one</span>':'other')+'</td><td class="r">'+pct(e.s1)+'</td>'+cell(a,'n')+cell(a,'s')+cell(b,'n')+cell(b,'s')+'</tr>';});
  $('#t-nsev').innerHTML=h+'</tbody>';
}
/* every year since 1952: winter warmth off Peru against the year's catch, with the first version's fitted trend */
function drawResp(){
  var F=D.resp.fit,pts=D.resp.rows.map(function(r){var hot=STRONG[r.y];return {x:r.x,y:Math.max(2.5,r.p),c:scol(Math.min(100,r.p)),l:hot?yy(r.y):'',ring:hot?ncol(hot.east):null,dim:!hot,
    tip:T(r.y,'landed '+pct(r.p)+' of the middle of the five years before<br>water off Peru '+sgn(r.x)+' °C that winter'+(hot?'<br>the year after the '+evName(r.y)+' El Niño peaked':''))};});
  miniDots('c-resp',pts,{H:260,x0:-2,x1:4.7,y0:2.5,y1:500,logy:true,xt:[-2,-1,0,1,2,3,4],yt:[3,10,30,100,300],xf:function(v){return v>0?'+'+v:String(v);},yf:function(v){return v+'%';},xl:'water off Peru, December to February, °C above normal',L:42,hy:100,
    under:function(svg,Xd,Yd,b){S('rect',{x:Xd(3.5),y:b.T,width:Xd(4.5)-Xd(3.5),height:b.B-b.T,fill:css('accent'),opacity:.1},svg);S('text',{x:Xd(4),y:b.T+11,'text-anchor':'middle',class:'lab'},svg,'2027?');
      var d='';for(var x=-2;x<=4.7001;x+=.1)d+=(d?'L':'M')+Xd(x).toFixed(1)+','+Yd(Math.max(2.5,100*Math.exp(F.intercept+F.slope*Math.max(0,x)))).toFixed(1);
      S('path',{d:d,fill:'none',stroke:css('ink'),'stroke-width':1.6,opacity:.55,'stroke-linecap':'round'},svg);}});
}
/* every button on the dials on one table, and the dials as they stand */
var SIDE=null;
function sideTable(R,RG){
  if(!SIDE)SIDE=PRESETS.map(function(pr){var p=fresh(),k;for(k in pr.p)p[k]=pr.p[k];return {pr:pr,R:M.run(p),G:M.regions(p,D.areas.sub)};});
  var row=function(n,R,G,cls,i){return '<tr class="'+cls+'"'+(i!=null?' data-i="'+i+'" tabindex="0" role="button"':'')+'><td>'+n+'</td><td class="r">'+pc(R.types.collapse)+'</td><td class="r">'+tons(R.y27.p10)+'</td><td class="r"><b>'+tons(R.y27.p50)+'</b></td><td class="r">'+tons(R.y27.p90)+'</td><td class="r">'+tons(G.y27.north.p50)+'</td><td class="r">'+tons(G.y27.oregon.p50)+'</td><td class="r"><b>'+tons(R.y28.p50)+'</b></td><td class="r">'+tons(G.y28.oregon.p50)+'</td></tr>';};
  var h='<thead><tr><th>Setting</th><th class="r">Chance of a wipe-out</th><th class="r">2027 low</th><th class="r">California 2027</th><th class="r">2027 high</th><th class="r">North of Pt. Conception 2027</th><th class="r">Oregon 2027</th><th class="r">California 2028</th><th class="r">Oregon 2028</th></tr></thead><tbody>';
  SIDE.forEach(function(q,i){h+=row(q.pr.n==='Model'&&ADDED&&ADDED.model?'Model, as changed through Ask Claude':q.pr.n,q.R,q.G,'pick'+(q.pr.n==='Model'?' mid':''),i);});
  if(ADDED&&ADDED.model)h+=row('Model as built',M.run(DEF0),M.regions(DEF0,D.areas.sub),'',null);
  $('#t-side').innerHTML=h+row('The dials now',R,RG,'now',null)+'</tbody>';
}
(function wireSide(){var t=$('#t-side'),go=function(e){var tr=e.target.closest&&e.target.closest('tr.pick');if(!tr)return;var pr=PRESETS[+tr.getAttribute('data-i')],k;P=fresh();for(k in pr.p)P[k]=pr.p[k];sync();};
  t.addEventListener('click',go);t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e);}});})();

/* ---------- the signs so far: this season's pace, and how far the North Pacific pattern carries */
function drawSigns(){
  var N=D.night,bu=N.pace.filter(function(r){return r.build;}),rows=(ALLY.pace?N.pace:bu).map(function(r){return {l:!ALLY.pace||r.build?yy(r.y):'',v:r.pace,c:r.next_share!=null?scol(r.next_share):css('dim'),dim:ALLY.pace&&!r.build,
    tip:T('April to November '+r.y,tons(r.todate)+' tons, '+pct(r.pace)+' of a good year then'+(r.next_share!=null?'<br>The year after, '+(r.y+1)+', landed '+pct(r.next_share)+' of a good year.':'')+(ALLY.pace&&r.build?'<br>led into a strong El Niño year':''))};});
  rows.push({l:yy(N.now.y),v:N.now.pace,c:css('ink'),tip:T('April to 25 November '+N.now.y,N.now.todate.toLocaleString('en-US')+' tons, '+pct(N.now.pace)+' of a good year<br>The lowest of any season that led into a strong El Niño year.')});
  miniBars('c-pace',rows,ALLY.pace?{H:190,max:125,ticks:[0,50,100],tf:function(v){return v+'%';},val:false}:{H:190,max:95,ticks:[0,20,40,60,80],tf:function(v){return v+'%';},val:true});
  allyCap('pace','With every season shown, the ones that led into a strong El Niño year carry their year and the rest are dimmer.');
  miniDots('c-pace2',N.pace.filter(function(r){return r.next_share!=null;}).map(function(r){return {x:Math.min(118,r.pace),y:Math.min(145,r.next_share),c:scol(r.next_share),big:r.build,dim:!r.build,l:r.build?yy(r.y):'',
      tip:T(r.y,'through November: '+pct(r.pace)+' of a good year<br>'+(r.y+1)+' landed '+pct(r.next_share)+(r.build?'<br>led into a strong El Niño year':''))};}),
    {H:230,x0:0,x1:120,y0:0,y1:168,xt:[0,25,50,75,100],yt:[0,50,100,150],xf:function(v){return v+'%';},yf:function(v){return v+'%';},xl:'catch through November, share of a good year',vx:N.now.pace,vl:'2026'});
  var pd=ALLY.pdo?N.pdo_all:N.pdo;
  miniDots('c-pdo2',pd.map(function(r){var el=!ALLY.pdo||r.nino;return {x:r.peak,y:r.after,c:vcol(.5-r.after/3),big:r.strong,dim:!r.strong,small:!el,l:(r.y===2024||r.y===1998||r.y===1983||r.y===2016)?yy(r.y):'',
      tip:T(el?evName(r.y)+' El Niño'+(r.strong?' (strong)':''):'Winter of '+evName(r.y)+', no El Niño','North Pacific pattern '+(el?'at the peak':'that winter')+': '+sgn(r.peak,2)+'<br>the winter after: '+sgn(r.after,2)+(r.after>=.25?' (warm)':' (cool or neutral)'))};}),
    {H:230,x0:-2.6,x1:2.6,y0:-2.6,y1:2.6,xt:[-2,-1,0,1,2],yt:[-2,-1,0,1,2],xf:function(v){return sgn(v,0);},yf:function(v){return sgn(v,0);},xl:ALLY.pdo?'North Pacific pattern, December to February':'North Pacific pattern in the peak winter',hy:.25,hl:'above: lingered',vx:N.pdo_now,vl:'now'});
  allyCap('pdo','Small dots: every other winter since 1900. Across all '+N.pdo_all_link.n+' winters the link between one winter and the next is '+sgn(N.pdo_all_link.all,2)+', against '+sgn(N.pdo_all_link.nino,2)+' after an El Niño.');
}

/* ---------- everything that follows the dials */
var BASE=M.run(M.DEF);
function render(){
  if(UPC&&UPC.view==='scen'&&document.getElementById('c-up')&&document.getElementById('c-up').firstChild)drawCoastMap();   /* CM is not set yet on the first pass */
  var R=M.run(P),RG=M.regions(P,D.areas.sub),changed=false,k;
  for(k in M.DEF)if(P[k]!==M.DEF[k])changed=true;
  dialMarks();
  $('#r27').firstChild.nodeValue=tons(R.y27.p50);$('#r28').firstChild.nodeValue=tons(R.y28.p50);
  $('#r27s').innerHTML='8 in 10: <b>'+tons(R.y27.p10)+' to '+tons(R.y27.p90)+'</b><br>'+pct(R.y27.p50/P.good*100)+' of a good year';
  $('#r28s').innerHTML='8 in 10: <b>'+tons(R.y28.p10)+' to '+tons(R.y28.p90)+'</b><br>'+pct(R.y28.p50/P.good*100)+' of a good year';
  $('#r27w').textContent=changed?'Model: '+tons(BASE.y27.p50):'';$('#r28w').textContent=changed?'Model: '+tons(BASE.y28.p50):'';
  var mb=function(y){var b=y.under10,g=y.over50,m=Math.max(0,1-b-g);return '<span class="mbar"><i class="bad" style="flex:'+b+' 1 0"></i><i class="mid" style="flex:'+m+' 1 0"></i><i class="good" style="flex:'+g+' 1 0"></i></span>';};
  $('#mini').innerHTML='<span><em>California</em></span>'+[[2027,R.y27],[2028,R.y28]].map(function(a){
    return '<span data-tip="<b>'+a[0]+'</b><br>middle '+tons(a[1].p50)+' tons<br>8 in 10 between '+tons(a[1].p10)+' and '+tons(a[1].p90)+'<br>'+pc(a[1].under10)+' under 10,000, '+pc(a[1].over50)+' over 50,000"><em>'+a[0]+'</em><b>'+tons(a[1].p50)+'</b><small>'+tons(a[1].p10)+' to '+tons(a[1].p90)+'</small>'+mb(a[1])+'</span>';}).join('')+
    '<span data-tip="<b>Oregon</b><br>2027: 8 in 10 between '+btw(RG.y27.oregon)+'<br>2028: 8 in 10 between '+btw(RG.y28.oregon)+'<br>worked out from the dials"><em>Oregon</em><b>'+tons(RG.y27.oregon.p50)+' · '+tons(RG.y28.oregon.p50)+'</b></span>';
  var o='';[[2027,R.y27],[2028,R.y28]].forEach(function(a){
    var b=a[1].under10,g=a[1].over50,m=Math.max(0,1-b-g),seg=function(c,v){return v<.005?'':'<i class="'+c+'" style="flex:'+v+' 1 0">'+(v>=.08?pc(v):'')+'</i>';};
    o+='<div class="orow"><span>'+a[0]+'</span><div class="obar" data-tip="<b>'+a[0]+'</b><br>'+pc(b)+' under 10,000 tons<br>'+pc(m)+' between<br>'+pc(g)+' over 50,000">'+seg('bad',b)+seg('mid',m)+seg('good',g)+'</div></div>';});
  $('#odds').innerHTML=o;
  var two=R.y28.under10>.15&&R.y28.over50>.15;
  $('#say').textContent='With these settings 2027 is a wipe-out '+pc(R.types.collapse)+' of the time, a poor year (around '+tons(P.good*P.szP/100)+' tons) '+pc(R.types.poor)+', and an ordinary one '+pc(R.types.mild)+'. '+
    (two?'2028 is close to one thing or the other: a second lost year ('+pc(R.y28.under10)+') or a catch back above 50,000 tons ('+pc(R.y28.over50)+'). The middle figure sits between the two and is the less useful number.':'2028 comes in above 50,000 tons '+pc(R.y28.over50)+' of the time and under 10,000 '+pc(R.y28.under10)+'.');
  $('#ror').textContent=tons(RG.y27.oregon.p50)+' · '+tons(RG.y28.oregon.p50);
  $('#rors').innerHTML='2027, then 2028, tons.<br>8 in 10: <b>'+rng(RG.y27.oregon)+'</b>, then <b>'+rng(RG.y28.oregon)+'</b><br>Worked out from the dials, not set by hand. <a href="#oregon">How</a>';
  regTable(RG,R);
  $('#val').textContent='Each line is its own middle, so the lines need not add up. North and south split California’s catch the way a past year of that kind was split; Oregon follows its own rule.';
  $('#ns-lead').textContent='With the dials as they stand, the north lands about '+tons(RG.y27.north.p50)+' tons in calendar 2027 (8 in 10 outcomes between '+btw(RG.y27.north)+') and the south about '+tons(RG.y27.south.p50)+' ('+rng(RG.y27.south)+').';
  $('#or-lead').textContent='With the dials as they stand: about '+tons(RG.y27.oregon.p50)+' tons in 2027 (8 in 10 outcomes between '+btw(RG.y27.oregon)+') and '+tons(RG.y28.oregon.p50)+' in 2028 ('+rng(RG.y28.oregon)+').';
  orHow(RG);sideTable(R,RG);drawOregon(RG);
  for(k in outs){outs[k]();if(parseFloat(inputs[k].value)!==P[k])inputs[k].value=P[k];}
  drawHist(R);drawDist(R);
}
/* one redraw per frame; the timer is for a page whose frames are paused (a hidden pane) */
var pend=false;function sync(){save();if(pend)return;pend=true;var go=function(){if(!pend)return;pend=false;render();tellViews();};requestAnimationFrame(go);setTimeout(go,80);}
function all(){render();drawSwing();drawMonths();drawHind();drawFore();drawEffort();drawOther();drawSurveys();drawPapers();drawSigns();drawTrack();drawCoast();drawLinks();drawRecs();drawNS();drawMon3();drawOrFit();drawResp();drawMaps();drawCoastMap();drawAdded();}
tables();eventsTable();regsTable();nsTable();all();
document.querySelectorAll('#cst-tab button').forEach(function(b){b.addEventListener('click',function(){CST.tab=b.getAttribute('data-t');document.querySelectorAll('#cst-tab button').forEach(function(o){o.setAttribute('aria-pressed',o===b);});drawCoast();});});
document.querySelectorAll('#trk-tab button').forEach(function(b){b.addEventListener('click',function(){TRK.tab=b.getAttribute('data-t');document.querySelectorAll('#trk-tab button').forEach(function(o){o.setAttribute('aria-pressed',o===b);});drawTrack();});});
var rz=0,lastW=document.documentElement.clientWidth;
window.addEventListener('resize',function(){var w=document.documentElement.clientWidth;if(w===lastW)return;lastW=w;clearTimeout(rz);rz=setTimeout(all,120);});
/* ---------- a chart from a plain description: used for what Ask Claude draws in its sidebar and for what it adds to the page.
   Everything in a description is written with textContent or as a number, never as markup. */
function niceTicks(lo,hi){var raw=(hi-lo)/4||1,p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),m=raw/p,st=(m<=1?1:m<=2?2:m<=5?5:10)*p,t=[];
  for(var v=Math.floor(lo/st)*st;v<=hi+st*.001;v+=st)t.push(+v.toPrecision(12));if(t[t.length-1]<hi)t.push(+(t[t.length-1]+st).toPrecision(12));return t;}
function num(v){var a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e4?Math.round(v/1e3)+'k':a>=100?Math.round(v).toLocaleString('en-US'):a>=10?String(Math.round(v*10)/10):String(Math.round(v*100)/100);}
function full(v){return Math.abs(v)>=100?Math.round(v).toLocaleString('en-US'):String(Math.round(v*100)/100);}
function specChart(host,c){
  host.textContent='';
  var w=Math.max(240,host.clientWidth||320),H=200,svg=S('svg',{viewBox:'0 0 '+w+' '+H,width:w,height:H,role:'img','aria-label':String(c.title||'')},host);
  var L=44,Rm=10,T0=12,B=c.xLabel?40:26,n=c.x.length,vals=[],many=c.series.length>1,unit=c.yLabel?' '+c.yLabel:'';
  c.series.forEach(function(s){s.values.forEach(function(v){if(typeof v==='number')vals.push(v);});});
  if(!vals.length)vals=[0,1];
  var yt=niceTicks(Math.min(0,Math.min.apply(null,vals)),Math.max.apply(null,vals)),Y=lin(yt[0],yt[yt.length-1],H-B,T0),top=yt[yt.length-1]||1;
  yt.forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,num(v));});
  var dots=c.kind==='dots',bw=(w-L-Rm)/n,Xc,xt=null;
  if(dots){var xs=c.x.map(Number);xt=niceTicks(Math.min.apply(null,xs),Math.max.apply(null,xs));var Xn=lin(xt[0],xt[xt.length-1]===xt[0]?xt[0]+1:xt[xt.length-1],L+6,w-Rm-6);Xc=function(i){return Xn(xs[i]);};
    xt.forEach(function(v){S('text',{x:Xn(v),y:H-B+14,'text-anchor':'middle'},svg,num(v));});}
  else{Xc=function(i){return L+(i+.5)*bw;};var every=Math.max(1,Math.ceil(n/Math.max(2,Math.floor((w-L-Rm)/46))));
    c.x.forEach(function(v,i){if(i%every===0||i===n-1&&(n-1)%every>every/2)S('text',{x:Xc(i),y:H-B+14,'text-anchor':'middle'},svg,String(v));});}
  if(c.xLabel)S('text',{x:w-Rm,y:H-5,'text-anchor':'end'},svg,String(c.xLabel));
  c.series.forEach(function(s,si){
    var col=many?css('s'+(si%7+1)):null,d='',pen=false;
    if(c.kind==='line'){s.values.forEach(function(v,i){if(typeof v!=='number'){pen=false;return;}d+=(pen?'L':'M')+Xc(i).toFixed(1)+','+Y(v).toFixed(1);pen=true;});
      S('path',{d:d,fill:'none',stroke:col||css('ink'),'stroke-width':2,'stroke-linejoin':'round','pointer-events':'none'},svg);}
    s.values.forEach(function(v,i){
      if(typeof v!=='number')return;
      var g=mk(svg,'',1),cx=Xc(i),fill=col||(c.kind==='line'?css('ink'):seq(Math.abs(v)/Math.abs(top),'h2'));
      g._tip=function(){var b=document.createElement('b');b.textContent=(dots&&c.xLabel?c.xLabel+' ':'')+String(c.x[i]);var sp=document.createElement('span');sp.textContent=s.name+': '+full(v)+unit;return b.outerHTML+'<br>'+sp.innerHTML;};
      if(c.kind==='bar'){var each=Math.min(40,bw*.72)/c.series.length,x0=cx-each*c.series.length/2+si*each,a=Y(Math.max(0,v)),b2=Y(Math.min(0,v));
        S('rect',{class:'barv',x:x0.toFixed(1),y:a,width:Math.max(1.5,each-1.5).toFixed(1),height:Math.max(1.5,b2-a),rx:2,fill:fill},g);}
      else S('circle',{class:'dot',cx:cx,cy:Y(v),r:c.kind==='line'?(n>30?2.2:3):4.2,fill:fill,stroke:css('panel'),'stroke-width':1},g);
      S('circle',{cx:cx,cy:Y(v),r:9,fill:'transparent'},g);
    });
  });
}
/* a card holding one such chart, with its title, legend, note and source */
function specCard(c){
  var f=document.createElement('figure'),add=function(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;f.appendChild(e);return e;};f.className='fig pcard';
  add('h3','',String(c.title||''));var box=document.createElement('div');f.appendChild(box);
  if(c.series.length>1){var k=document.createElement('div');k.className='key';c.series.forEach(function(s,i){var sp=document.createElement('span'),sw=document.createElement('i');sw.className='ln';sw.style.background='var(--s'+(i%7+1)+')';sp.appendChild(sw);sp.appendChild(document.createTextNode(s.name));k.appendChild(sp);});f.appendChild(k);}
  if(c.note)add('p','pf',String(c.note));
  if(c.source||c.link){var cap=add('figcaption','',c.source?String(c.source)+' ':'');if(typeof c.link==='string'&&/^https:\/\//.test(c.link)){var a=document.createElement('a');a.href=c.link;a.rel='noopener';a.target='_blank';a.textContent='source';cap.appendChild(a);}}
  return {el:f,draw:function(){specChart(box,c);}};
}
/* ---------- 11: what readers have added through Ask Claude (kept by the chat server, read when the page opens).
   Notes, charts, tables, saved settings; the model's settings for every reader; updates to three running figures; and a log.
   Everything is drawn as text and numbers: nothing from the server is ever put into the page as HTML. */
var ADDED=null,addedDraw=[],SOFAR0=D.sofar?JSON.parse(JSON.stringify(D.sofar)):null,RECS0=D.recs.slice(),OR0=D.oregon.slice();
function elt(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function srcLink(link){if(typeof link!=='string'||!/^https:\/\//.test(link))return null;var a=elt('a','','source');a.href=link;a.rel='noopener';a.target='_blank';return a;}
/* a numbered section by its number, any other by its name */
function panelFor(p){
  if(typeof p==='number'){var want=('0'+p).slice(-2),hit=null;[].forEach.call(document.querySelectorAll('.panel .plate b'),function(b){if(b.textContent.trim()===want)hit=b.closest('.panel');});return hit;}
  if(typeof p!=='string'||!/^[a-z]+$/.test(p))return null;
  if(p==='readout')return document.querySelector('.panel.readout');if(p==='dials')return document.querySelector('.panel.dock');
  var e=document.getElementById(p);return e&&e.classList.contains('panel')?e:null;
}
/* where a pinned note, chart or table goes: one strip at the end of its section, or null for section 11 */
function pinHost(p){
  var panel=p==null?null:panelFor(p);if(!panel||panel.id==='added')return null;
  var body=panel.querySelector('.body')||panel,h=null;[].forEach.call(body.children,function(c){if(c.classList&&c.classList.contains('pinned'))h=c;});
  if(!h){h=elt('div','pinned');h.appendChild(elt('p','pl','Added through Ask Claude, not checked'));body.appendChild(h);}
  return h;
}
/* who added a thing and when: the name is what its author typed in the sidebar's name box, the date is the server's */
function byLine(x){if(!x||(!x.by&&!x.at))return null;var d=x.at?when(x.at):'';return elt('small','byl',(x.by?'Added by '+String(x.by).slice(0,40):'Added')+(d?(x.by?', ':' ')+d:''));}
/* Two notes were added on 1 December 2026, before the sidebar had a name box, so the server holds no name for them and
   their text still carries the sidebar's framing from before the page changed. Kevin says they are Joe's, and the page has
   since built both in. So the page itself shows them with his name, in his own words, and says where each went.
   This applies only while a note is still as it was stored that morning (same title, no name or date on it): once it is
   changed through the sidebar, the server's own text, name and date take over. */
var EARLY_AT='2026-12-01T18:30:47.755Z',EARLY={
  'The fleet has not stood still since 2010':{text:'The fleet has modernized since 2010, and higher squid prices have increased effort and drawn in better, more talented fishermen.',
    since:'Built into the page on 1 December 2026: the fleet line now steps at 2010 and a wipe-out lands 4% of a good year. See “The fleet since 2010” in this section.'},
  'Fort Bragg landed squid in 2026':{panel:'upcoast',text:'About 400 tons were landed at Fort Bragg this year, for the first time, and boats are now willing to work as far north as Fort Bragg and Crescent City. Rough weather has held effort down this season, so the low pace through November is partly lost fishing time and not only missing squid. Not yet confirmed from state data, which has no 2026 landings by port.',
    since:'Built into the page on 1 December 2026: the watch list, and Fort Bragg on the map in this section.'}};
function early(nt){return nt&&!nt.by&&!nt.at&&Object.prototype.hasOwnProperty.call(EARLY,nt.title)?EARLY[nt.title]:null;}
function noteBox(nt){
  var e=early(nt),box=elt('div','callout anote');box.appendChild(elt('b','',String(nt.title||'')));box.appendChild(elt('p','',e?e.text:String(nt.text||'')));
  var a=srcLink(nt.link);if(a)box.appendChild(a);
  var by=byLine(e?{by:'Joe',at:EARLY_AT}:nt);if(by)box.appendChild(by);
  if(e)box.appendChild(elt('small','byl',e.since));
  return box;
}
function fmtCell(v){return v==null?'–':typeof v==='number'?(Math.abs(v)>=100?Math.round(v).toLocaleString('en-US'):String(Math.round(v*100)/100)):String(v);}
/* a table of data: a chart of its numbers where that can be drawn, then the numbers themselves */
function tableCard(t){
  var f=elt('figure','fig pcard atable'),cols=t.columns||[],rows=t.rows||[],draw=function(){};
  f.appendChild(elt('h3','',String(t.title||'')));
  var ser=cols.slice(1,7).map(function(c,ci){return {name:String(c.name)+(c.unit?' ('+c.unit+')':''),values:rows.map(function(r){return typeof r[ci+1]==='number'?r[ci+1]:null;})};});
  if(rows.length>1&&rows.length<=60&&ser.length){
    var allNum=rows.every(function(r){return typeof r[0]==='number';}),spec={title:'',kind:allNum&&rows.length>6?'line':'bar',x:rows.map(function(r){return allNum?r[0]:String(r[0]).slice(0,16);}),series:ser,xLabel:String(cols[0].name||''),yLabel:cols[1]&&cols[1].unit?String(cols[1].unit):''};
    var box=elt('div');f.appendChild(box);draw=function(){specChart(box,spec);};
    if(ser.length>1){var k=elt('div','key');ser.forEach(function(q,i){var sp=elt('span'),sw=elt('i','ln');sw.style.background='var(--s'+(i%7+1)+')';sp.appendChild(sw);sp.appendChild(document.createTextNode(q.name));k.appendChild(sp);});f.appendChild(k);}
  }
  var wrap=elt('div','table-wrap'),tb=elt('table'),th=elt('thead'),hr=elt('tr'),bd=elt('tbody');
  cols.forEach(function(c,i){var h=elt('th',i?'r':'',String(c.name)+(c.unit?', '+c.unit:''));hr.appendChild(h);});th.appendChild(hr);tb.appendChild(th);
  rows.forEach(function(r){var tr=elt('tr');r.forEach(function(v,i){tr.appendChild(elt('td',i?'r':'',i?fmtCell(v):String(v)));});bd.appendChild(tr);});
  tb.appendChild(bd);wrap.appendChild(tb);f.appendChild(wrap);
  if(t.note)f.appendChild(elt('p','pf',String(t.note)));
  var cap=elt('figcaption','',String(t.source||'')+' '),a=srcLink(t.link);if(a)cap.appendChild(a);f.appendChild(cap);
  return {el:f,draw:draw};
}
/* the model's settings as changed for every reader, or back to the model as built */
function applyModel(m){
  var k,on=true,was={};for(k in M.DEF){was[k]=M.DEF[k];if(P[k]!==M.DEF[k])on=false;}       /* a reader sitting on the model moves with it */
  for(k in DEF0)M.DEF[k]=DEF0[k];
  if(m&&m.dials)for(k in m.dials)if(k in DEF0&&RANGES[k]&&typeof m.dials[k]==='number'&&isFinite(m.dials[k]))M.DEF[k]=Math.max(RANGES[k][0],Math.min(RANGES[k][1],m.dials[k]));
  var moved=false;for(k in M.DEF)if(M.DEF[k]!==was[k])moved=true;
  if(moved){BASE=M.run(M.DEF);SIDE=null;if(on){P=fresh();for(k in inputs)inputs[k].value=P[k];}modelMoved();}
  var box=$('#amended');box.textContent='';box.hidden=true;
  var diff=[];for(k in DEF0)if(M.DEF[k]!==DEF0[k])diff.push(k);
  if(!diff.length)return;
  var B0=M.run(DEF0),label={};GROUPS.forEach(function(gp){gp.items.forEach(function(it){label[it.k]=it;});});
  box.hidden=false;box.appendChild(elt('b','','The model’s settings were changed through Ask Claude'+(m.by?' by '+String(m.by).slice(0,40):'')+(m.at?' on '+when(m.at):'')+'.'));
  box.appendChild(elt('p','',String(m.reason||'')));
  var ul=elt('ul');diff.forEach(function(k2){var it=label[k2];ul.appendChild(elt('li','',it.label+': '+it.fmt(DEF0[k2])+' as built, now '+it.fmt(M.DEF[k2])));});box.appendChild(ul);
  box.appendChild(elt('p','','As built, the model gave '+tons(B0.y27.p50)+' tons for 2027 and '+tons(B0.y28.p50)+' for 2028. The text further down the page was written for those settings.'));
  var b=elt('button','','See the model as built');b.type='button';b.addEventListener('click',function(){P={};for(var q in DEF0)P[q]=DEF0[q];sync();});box.appendChild(b);
}
function when(iso){var d=new Date(iso);if(isNaN(d))return '';return d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getFullYear();}
/* updates to three figures the page already shows; each starts again from what the page was built with */
function applyUpdates(u){
  u=u||{};
  if(SOFAR0){D.sofar=JSON.parse(JSON.stringify(SOFAR0));var f=u.season_so_far;
    if(f&&typeof f.season==='number'&&isFinite(f.season)&&f.season>=0){D.sofar.season=Math.round(f.season);D.sofar.pct=Math.round(1000*f.season/M.CAP)/10;D.sofar.through=String(f.through||'');
      if(typeof f.year==='number'&&isFinite(f.year))D.sofar.year=Math.round(f.year);D.sofar.added=true;D.sofar.source=f.source?String(f.source):'';D.sofar.by=f.by?String(f.by).slice(0,40):'';}}
  var ok=function(v,lo,hi){return typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi;};
  D.recs=RECS0.slice();(Array.isArray(u.landing_counts)?u.landing_counts:[]).forEach(function(r){if(r&&ok(r.y,2022,2032)&&ok(r.n,1,20000)&&ok(r.t,0,200000)&&!D.recs.some(function(q){return q.y===r.y;}))D.recs.push({y:r.y,n:r.n,t:r.t,added:true});});
  D.recs.sort(function(a,b){return a.y-b.y;});
  D.oregon=OR0.slice();(Array.isArray(u.oregon)?u.oregon:[]).forEach(function(r){if(r&&r.y===2026&&ok(r.t,0,30000)&&!D.oregon.some(function(q){return q.y===r.y;}))D.oregon.push({y:r.y,t:r.t,added:true});});
  D.oregon.sort(function(a,b){return a.y-b.y;});
}
function renderAdded(content){
  ADDED=content&&content.data?content.data:null;addedDraw=[];
  var sec=$('#added'),nh=$('#added-notes'),ch=$('#added-charts'),ph=$('#presets'),lg=$('#added-log'),d=ADDED||{},notes=d.notes||[],charts=d.charts||[],tables=d.tables||[],presets=d.presets||[],log=content&&Array.isArray(content.log)?content.log:(content&&content.version&&content.data?[{version:content.version,at:content.at,summary:content.summary}]:[]),here=0;
  nh.textContent='';ch.textContent='';lg.textContent='';
  [].slice.call(document.querySelectorAll('.pinned')).forEach(function(e){e.remove();});
  [].slice.call(ph.querySelectorAll('.added')).forEach(function(e){e.remove();});
  notes.forEach(function(nt){try{var e0=early(nt),host=pinHost(e0&&e0.panel?e0.panel:nt.panel);if(host)host.appendChild(noteBox(nt));else{nh.appendChild(noteBox(nt));here++;}}catch(e){}});
  var card=function(c,make){try{var k=make(c),by=byLine(c),host=pinHost(c.panel);if(by)k.el.appendChild(by);if(host)host.appendChild(k.el);else{ch.appendChild(k.el);here++;}addedDraw.push(k.draw);}catch(e){}};
  tables.forEach(function(t){card(t,tableCard);});charts.forEach(function(c){card(c,specCard);});
  if(presets.length){var gl=document.createElement('span');gl.className='pgl added';gl.textContent='Saved through Ask Claude';ph.appendChild(gl);
    presets.forEach(function(pr){var b=document.createElement('button');b.className='added';b.textContent=String(pr.name||'');b.title=[pr.note?String(pr.note):'',pr.by?'Saved by '+String(pr.by).slice(0,40):''].filter(Boolean).join(' · ');
      b.addEventListener('click',function(){window.SquidPage.set(pr.dials||{},true);});ph.appendChild(b);});}
  log.slice(0,20).forEach(function(l){var li=elt('li');var lby=l.by||(l.version===1&&l.at===EARLY_AT?'Joe':'');li.appendChild(elt('b','',when(l.at)));if(lby)li.appendChild(elt('i','who',String(lby).slice(0,40)));li.appendChild(document.createTextNode(String(l.summary||'a change')+' (version '+l.version+')'));lg.appendChild(li);});
  here+=drawViews();
  $('#added-log-h').hidden=!log.length;sec.hidden=!(here||log.length);
  applyModel(d.model||null);applyUpdates(d.updates);sofarLine();
  all();
}
function drawAdded(){(addedDraw||[]).forEach(function(f){try{f();}catch(e){}});}

/* ---------- views: live blocks written through Ask Claude (and a few that came with the page). A view is HTML, CSS and script
   for one thing: a map, an animation, a chart with its own controls. Each runs in its own frame, so it draws in a clean place
   and cannot break the page's own charts. It asks the page for data by message, and may read data from the web. */
var VK=D.viewkit||{js:'',css:''},VIEWS_OFF=/[?&]views=off\b/.test(location.search),LIVE=[],VIO=null,VCARDS=[],VHID={},VSEED=(D.views_built||[]).map(function(v){v.built=true;return v;});
try{(JSON.parse(localStorage.getItem('squid-views-hidden')||'[]')||[]).forEach(function(k){VHID[k]=1;});}catch(e){}
function viewDoc(code){
  var fonts='';try{if(/^https?:$/.test(location.protocol)){var fu=new URL('../styles/fonts/',location.href).href;
    fonts='@font-face{font-family:"Unica One";font-weight:400;font-display:swap;src:url('+fu+'UnicaOne-400.woff2) format("woff2")}@font-face{font-family:Overpass;font-weight:100 900;font-display:swap;src:url('+fu+'Overpass-var.woff2) format("woff2")}'+
      '@font-face{font-family:"IBM Plex Mono";font-weight:400;font-display:swap;src:url('+fu+'IBMPlexMono-400.woff2) format("woff2")}@font-face{font-family:"IBM Plex Mono";font-weight:600;font-display:swap;src:url('+fu+'IBMPlexMono-600.woff2) format("woff2")}';}}catch(e){}
  var head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="darkreader-lock"><style>'+fonts+VK.css+'<\/style><script>window.__sqOff=@@;<\/script><script>'+VK.js+'<\/script><\/head><body>\n';
  head=head.replace('@@',function(){return String(head.split('\n').length-1);});
  return head+String(code||'')+'\n<\/body><\/html>';
}
function viewCard(v,o){o=o||{};
  var f=elt('figure','fig pcard vcard'),st={id:String(v.id||''),frame:null,ready:false,err:'',h:0,vis:true,wait:[],timer:0,report:null},shut=false;
  f.setAttribute('data-view',st.id);f.appendChild(elt('h3','',String(v.title||'A view')));
  var box=elt('div','vbox'),msg=elt('p','verr');msg.hidden=true;f.appendChild(box);f.appendChild(msg);
  if(v.about)f.appendChild(elt('p','pf',String(v.about)));
  var foot=elt('p','vfoot'),tg=elt('button','quiet','Hide');tg.type='button';
  foot.appendChild(elt('span','',o.trial?'A draft, shown only here until it is published.':(v.built?'Came with the page':'Built through Ask Claude')+(v.by?' by '+String(v.by).slice(0,40):'')+(v.at?', '+when(v.at):'')+'. Ask Claude can change it.'));
  if(!o.trial)foot.appendChild(tg);f.appendChild(foot);
  function say(t){msg.textContent=t;msg.hidden=!t;}
  function settle(){var w=st.wait;st.wait=[];w.forEach(function(fn){fn();});}
  function start(){if(st.frame)return;st.ready=false;st.err='';st.report=null;say('');
    var fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads allow-forms');fr.setAttribute('title',String(v.title||'A view'));
    fr.style.height=Math.max(60,Math.min(2400,+v.height||240))+'px';fr.srcdoc=viewDoc(v.code);box.textContent='';box.appendChild(fr);st.frame=fr;LIVE.push(st);
    st.timer=setTimeout(function(){if(!st.ready&&st.frame){if(!st.err)say('This block did not start.');settle();}},9000);}
  function stop(){clearTimeout(st.timer);if(st.frame){st.frame.remove();st.frame=null;}var i=LIVE.indexOf(st);if(i>=0)LIVE.splice(i,1);}
  function rest(text,label){stop();shut=true;box.textContent='';box.appendChild(elt('p','cap',text));tg.textContent=label;}
  st.say=say;st.settle=settle;
  tg.addEventListener('click',function(){if(VIEWS_OFF)return;if(shut){shut=false;delete VHID[st.id];tg.textContent='Hide';start();}else{VHID[st.id]=1;rest('Hidden on this device.','Show');}
    try{localStorage.setItem('squid-views-hidden',JSON.stringify(Object.keys(VHID)));}catch(e){}});
  var k={el:f,st:st,stop:stop,
    start:function(){if(st.frame||shut)return;if(VIEWS_OFF){rest('Views are switched off for this visit: the address ends in ?views=off.','');tg.hidden=true;return;}if(VHID[st.id]&&!o.trial){rest('Hidden on this device.','Show');return;}start();},
    /* a draft in the sidebar: run it, let it settle, and report what happened in words Claude can act on */
    trial:function(){start();var t0=Date.now(),until=function(test,ms){return new Promise(function(res){var done=false,fin=function(){if(done)return;if(test()||Date.now()-t0>ms){done=true;res();}else st.wait.push(fin);};st.wait.push(fin);setTimeout(function(){done||(done=true,res());},ms);fin();});};
      return until(function(){return st.ready;},9500).then(function(){
        if(!st.ready)return {started:false,error:st.err||'The view did not start within 9 seconds. Check for a script that never finishes or a syntax error.'};
        return new Promise(function(res){setTimeout(res,2200);}).then(function(){st.report=null;try{st.frame.contentWindow.postMessage({t:'report',id:1},'*');}catch(e){}
          t0=Date.now();return until(function(){return !!st.report;},1500);}).then(function(){var r=st.report||{};
          return {started:true,error:st.err||null,width:r.width,height:r.height,marks_drawn:r.marks,controls:r.controls,wider_than_frame_by:r.wider_than_frame_by,words_it_shows:r.text,
            note:st.err?'It started but then hit the error above.':(!r.marks?'It drew no marks. If it waits on data, check the part name and the field names.':'It ran. This draft is '+r.width+' px wide; on the page it may be up to about 1,100 px, so make sure it fits both.')};});});}};
  return k;
}
window.addEventListener('message',function(e){var m=e.data;if(!m||m.squid!==1)return;var st=null;for(var i=0;i<LIVE.length;i++)if(LIVE[i].frame&&LIVE[i].frame.contentWindow===e.source){st=LIVE[i];break;}if(!st)return;
  var back=function(o){try{if(st.frame)st.frame.contentWindow.postMessage(o,'*');}catch(x){}};
  if(m.t==='ready'){st.ready=true;clearTimeout(st.timer);back({t:'visible',on:st.vis});st.settle();}
  else if(m.t==='size'){var h=Math.max(40,Math.min(2400,Math.round(+m.h||0)));if(h!==st.h&&st.frame){st.h=h;st.frame.style.height=h+'px';}}
  else if(m.t==='error'){st.err=String(m.msg||'error').slice(0,400);st.say('This block hit a problem: '+st.err);st.settle();}
  else if(m.t==='report'){st.report=m;st.settle();}
  else if(m.t==='get'){viewData(m.parts).then(function(d){back({t:'data',id:m.id,data:d});},function(x){back({t:'data',id:m.id,error:String(x&&x.message||x).slice(0,400)});});}
  else if(m.t==='estimate'){var keep=P,r;try{P=fresh();var k;for(k in keep)P[k]=keep[k];for(k in m.dials||{})if(RANGES[k]&&isFinite(m.dials[k]))P[k]=Math.max(RANGES[k][0],Math.min(RANGES[k][1],+m.dials[k]));r=estimate();}finally{P=keep;}back({t:'data',id:m.id,data:r});}
  else if(m.t==='dials'){var e2=estimate();back({t:'data',id:m.id,data:{dials:e2.dials_now,estimate:e2}});}
});
function tellViews(){if(!LIVE.length)return;var e=estimate();LIVE.forEach(function(st){if(st.ready&&st.frame)try{st.frame.contentWindow.postMessage({t:'dials',dials:e.dials_now,estimate:e},'*');}catch(x){}});}
/* NOAA's map of where the ocean suits market squid, month by month (sdm.js, fetched the first time a view asks for it) */
var SDM=null;
function loadSDM(){if(SDM)return SDM;SDM=new Promise(function(res,rej){var s=document.createElement('script');s.src='sdm.js';
    s.onload=function(){var G=window.SQUID_SDM;if(!G){rej(new Error('The squid-in-the-water maps did not load.'));return;}var bin=atob(G.b64),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
      res({note:SDM_NOTE,lat0:G.lat0,lon0:G.lon0,dlat:G.dlat,dlon:G.dlon,ny:G.ny,nx:G.nx,months:G.months,cells:G.cells,per:G.per,values:a});};
    s.onerror=function(){SDM=null;rej(new Error('The squid-in-the-water maps did not load.'));};document.head.appendChild(s);});return SDM;}
var SDM_NOTE='NOAA Southwest Fisheries Science Center, species distribution model for market squid (the GAM version; ERDDAP dataset FRD_CPS_SDMs). Each value is the modelled chance, from 0 to 1, that a survey trawl at that spot would catch market squid, given the ocean that month. It is built from juvenile-salmon survey trawls and an ocean model. It shows where the water suits squid, not how many squid there are, and not the spawning schools the fleet fishes. Monthly means of the daily fields, October 1997 to June 2024, on a 0.2-degree grid, sea cells only. The level steps up in 2011, when the ocean model behind it changed: compare months inside 1997-2010 or inside 2011-2024, not across. values is one byte a sea cell for each month in turn (months.length x cells.length); a value divided by per is the chance. cells gives each sea cell\'s place in the full grid: row = Math.floor(c / nx) counted from the south (lat0 + row x dlat), column = c % nx counted from the west (lon0 + column x dlon).';
function viewData(parts){try{parts=[].concat(parts||[]).map(String).slice(0,12);var out={};
    return Promise.all(parts.map(function(p){if(p==='squid_in_water')return loadSDM().then(function(g){out[p]=g;});
      var d=window.SquidPage.data([p],true);if(!(p in d))throw new Error('There is no part called '+p+'. Ask get_page_data for the guide part to see the parts.');out[p]=d[p];})).then(function(){return out;});
  }catch(x){return Promise.reject(x);}}
/* where a view sits: right under the chart it names (after), else at the end of its section, else in section 11 */
function viewPlace(strip,v){
  if(typeof v.after==='string'&&/^[A-Za-z][\w-]*$/.test(v.after)){var a=document.getElementById(v.after),panel=a&&a.closest('.panel');
    if(a&&panel&&panel.id!=='added'){var b=a;while(b.parentNode&&!(b.parentNode.classList&&(b.parentNode.classList.contains('body')||b.parentNode.tagName==='DETAILS')))b=b.parentNode;
      if(b.parentNode){var nx=b.nextSibling;while(nx&&nx.classList&&nx.classList.contains('vstrip'))nx=nx.nextSibling;b.parentNode.insertBefore(strip,nx);return true;}}}
  var panel2=v.panel==null?null:panelFor(v.panel);if(!panel2||panel2.id==='added')return false;(panel2.querySelector('.body')||panel2).appendChild(strip);return true;
}
function viewWatch(k){if(!('IntersectionObserver' in window)){k.start();return;}
  if(!VIO)VIO=new IntersectionObserver(function(es){es.forEach(function(en){var q=en.target._vk;if(!q)return;q.st.vis=en.isIntersecting;if(en.isIntersecting)q.start();
    if(q.st.ready&&q.st.frame)try{q.st.frame.contentWindow.postMessage({t:'visible',on:en.isIntersecting},'*');}catch(x){}});},{rootMargin:'350px 0px'});
  k.el._vk=k;VIO.observe(k.el);}
function viewList(){var seen={},all=[];((ADDED&&ADDED.views)||[]).forEach(function(v){if(v&&v.id){seen[v.id]=1;if(!v.off)all.push(v);}});VSEED.forEach(function(v){if(!seen[v.id])all.push(v);});return all;}
function drawViews(){
  VCARDS.forEach(function(k){if(VIO)VIO.unobserve(k.el);k.stop();});VCARDS=[];[].slice.call(document.querySelectorAll('.vstrip')).forEach(function(e){e.remove();});
  var here=0,ch=$('#added-charts');
  viewList().forEach(function(v){try{var k=viewCard(v),strip=elt('div','vstrip');if(!v.built)strip.appendChild(elt('p','pl','Built through Ask Claude, not checked'));strip.appendChild(k.el);
    if(!viewPlace(strip,v)){ch.appendChild(strip);here++;}VCARDS.push(k);viewWatch(k);}catch(e){}});
  return here;
}
/* how to build a view: handed to Ask Claude as the view_kit part, so it always matches the kit on this page */
var VIEW_DOC=[
'A view is a block of your own HTML, CSS and JavaScript that the page runs for every reader: a map, an animation, a chart with its own controls and layers, a calculator. Build one when show_chart, charts and tables cannot do what was asked. Kevin\'s rule: build what the person asks for; do not answer that the sidebar cannot do it.',
'WHERE IT RUNS. In its own frame inside the section it belongs to. It can draw anything, read every number the page holds, and read data from the web. It is a new block beside the page\'s built-in charts; it cannot redraw those. If someone expects a built-in chart itself to change, say in one sentence that yours will sit right under it, and build it.',
'WHAT YOU WRITE. One string, code: what goes inside <body>. Plain HTML with <style> and <script> blocks; no <html> or <head>. Write the code out in full: no libraries loaded from other sites (this page keeps to its own code and fonts). The frame is as wide as its section: about 300 px in this sidebar and on a phone, up to about 1,100 px on a desk. Measure squid.width(), draw to fit, and redraw on squid.on(\'resize\', fn). The frame\'s height follows its content. Dark theme only. Nothing is kept between visits: a view has no storage.',
'THE LOOK is already there. Colours as CSS variables: --bg --panel --panel-2 --line --ink --dim --head --accent; hues --h1 to --h6; marks --c-record --c-bad --c-mid --c-good; series --s1 to --s7. Fonts: --body, --mono (figures), --label (headings and buttons). Already styled: button (aria-pressed="true" marks the chosen one), select, label, input, table (td.r for figures), h4, p, .row (a line of controls), .cap (a caption), details with a summary (fold a long explanation under a short caption, as the page does), .key, .two (two columns that stack on a phone), .big (a headline figure), svg text (class lab for a brighter label). In an SVG the classes land, stateline, axis and grid are styled.',
'THE KIT is a global called squid.',
'- squid.data(part) gives a Promise of one part of the page\'s data: the same parts get_page_data gives you, whole. squid.data([\'a\',\'b\']) gives an object holding both.',
'- squid.estimate(dials) gives a Promise of the estimate (the estimate part) with your dials laid over the reader\'s, moving nothing on the page. squid.dials() gives {dials, estimate} as they stand. squid.on(\'dials\', function(dials, estimate){ }) runs whenever the reader moves a dial.',
'- squid.get(url, \'json\' or \'csv\' or \'text\') gives a Promise: it reads an https address on the web. Many data sites refuse to be read by another page; then it rejects and says so. squid.jsonp(url, param) is for services that offer a callback: NOAA\'s ERDDAP servers do, with \'.jsonp\' as param on a .json address. squid.csv(text) gives rows of cells. If a site cannot be read either way, read it yourself with web_fetch and write the numbers into the view, or publish them as a table.',
'- squid.el(tag, attrs, children) and squid.svg(tag, attrs, parent) make elements. In attrs, text sets the words, style takes an object, and onclick and the like take a function.',
'- squid.shade(t, hue) gives a colour for t from 0 to 1, faint to strong, in hue \'h1\' to \'h6\', \'bad\', \'mid\', \'good\', \'record\' or \'warm\'. Shade every mark by its value this way. squid.fmt(n, decimals) gives 12,345.',
'- squid.pick(host, [[value, label], ...], onPick, current) makes a row of buttons with one chosen: use it for layers. It has value() and set(v).',
'- squid.player(host, {n, label: function(i){ }, onFrame: function(i){ }, ms, start, loop}) makes a Play button, a slider and a label that step through n frames, and pauses when the view is off screen. It has go(i), play(), stop(), index().',
'- squid.map(host, {lat: [south, north], lon: [west, east], maxWidth}) gives a Promise of a base map of the west coast: {svg, x(lon), y(lat), w, h, under, over, ports, order}. Draw marks into over (above the land) or under (below it). ports is {key: {name, lat, lon, north}} for the port areas in the coast part; order lists the keys from north to south. Left out, lat and lon show Oregon to San Diego.',
'- squid.heat(map, {lat0, lon0, dlat, dlon, ny, nx}, {hue, max, gamma}) gives {paint(values, max)}: a smooth field under the land from a full grid of values (ny x nx, row 0 the southernmost; NaN or null leaves a cell clear).',
'- squid.key(host, {hue, min, max, label}) draws a legend for a shade. squid.tip(node, text or function) gives a hover and tap label. squid.width() is the frame\'s width.',
'DATA MADE FOR VIEWS. coast_map: the coast outline and where each port area sits. coast_monthly: landings by port area and month, 1981 to 2025. catch_by_block: tons by the fishing block the catch was reported from, by year, 2003 to 2025. squid_in_water: NOAA\'s monthly map of where the ocean suits market squid, 1997 to 2024 (read its note before describing it: it is not a count of squid). all: everything the page holds, as the page keeps it. From here, get_page_data gives these in outline (their notes, shapes and a sample), which is what you need to write the code; raw lists every key the page holds with its size, and raw:<key> reads one.',
'HOW TO BUILD ONE.',
'1. Read the parts you will use with get_page_data, so you know their exact shape. Never guess a field name.',
'2. Write the view. Aim for under 250 lines. Put a caption (class cap) under it: what is measured, where it is from, and what it cannot show. Use no number that is not from the page\'s data, a source the view reads, or the person.',
'3. Call try_view. It runs the draft here in the sidebar and reports: whether it started, any error and its line, its width and height, how many marks and controls it drew, and the words it shows. A draft with an error, no marks, or wider_than_frame_by above 0 is not ready: fix it and try again. Three or four rounds is normal. Do not publish a draft you have not tried.',
'4. Say in a sentence or two what you built and where it will sit; with the person\'s yes, publish it: publish_to_page with views: [{id, title, panel, after, about, code}]. id is a short name in small letters and hyphens. Each view you send is added, or replaces the one with the same id; views you leave out stay as they are. {id, remove: true} takes one away. after is optional: the id of a chart on the page (a Point note gives it), so the view sits right under that chart; without it the view goes to the end of its section (panel).',
'To change a view that is on the page, read it with get_page_data part view:<id> (the views part lists them), change the code, try it, and publish it under the same id. The views that came with the page (built_in) are changed the same way, and hidden with {id, off: true}.',
'A SMALL EXAMPLE (a map of the port areas that plays through the years):',
'<div id="ctl" class="row"></div><div id="m"></div><p class="cap">Landings by port area, short tons. From the page\'s coast part.</p>',
'<script>',
'Promise.all([squid.data(\'coast\'), squid.map(\'#m\', {maxWidth: 380})]).then(function(r){',
'  var rows = r[0].by_year, m = r[1], dots = {};',
'  m.order.forEach(function(k){ var p = m.ports[k]; dots[k] = squid.svg(\'circle\', {cx: m.x(p.lon), cy: m.y(p.lat), r: 0}, m.over);',
'    squid.tip(dots[k], function(){ return p.name + \': \' + squid.fmt(dots[k].tons) + \' tons\'; }); });',
'  squid.player(\'#ctl\', {n: rows.length, start: rows.length - 1, label: function(i){ return String(rows[i].y); }, onFrame: function(i){',
'    m.order.forEach(function(k){ var t = rows[i][k] || 0; dots[k].tons = t;',
'      dots[k].setAttribute(\'r\', t > 0 ? Math.max(2.5, Math.sqrt(t / 60000) * m.w * .11) : 0); dots[k].setAttribute(\'fill\', squid.shade(t / 60000, \'h1\')); }); }});',
'});',
'<\/script>'].join('\n');
/* ---------- the section table on the top bar: read off the panels on the page, so it cannot go stale */
(function secNav(){
  var btn=$('#sec-btn'),menu=$('#sec-menu'),now=$('#sec-now'),bar=$('#topbar'),items=[];
  function list(){
    menu.textContent='';items=[];
    [].forEach.call(document.querySelectorAll('.panel'),function(p,i){
      var pl=p.querySelector('.plate');if(p.hidden||!pl)return;
      var nb=pl.querySelector('b'),num=nb?nb.textContent.trim():'',name=pl.textContent.replace(num,'').trim();
      if(!p.id)p.id='s-'+(num||i);
      var a=document.createElement('a'),b=document.createElement('b'),t=document.createElement('span');
      a.href='#'+p.id;b.textContent=num||'·';t.textContent=name;a.appendChild(b);a.appendChild(t);
      a.addEventListener('click',function(e){e.preventDefault();shut();go(p);});
      menu.appendChild(a);items.push({p:p,a:a,name:name});});
    var row=document.createElement('div');row.className='foldall';
    [['Open every part',true],['Close every part',false]].forEach(function(q){var b=document.createElement('button');b.type='button';b.className='quiet';b.textContent=q[0];
      b.addEventListener('click',function(){if(window.SquidFolds)window.SquidFolds.all(q[1]);shut();});row.appendChild(b);});
    menu.appendChild(row);
  }
  function go(p){var y=p.getBoundingClientRect().top+window.pageYOffset-bar.offsetHeight-10;try{window.scrollTo({top:Math.max(0,y),behavior:'smooth'});}catch(e){window.scrollTo(0,Math.max(0,y));}}
  /* the section under the bar right now; the dials are left out where they ride along at the side */
  function spy(){var lim=bar.offsetHeight+70,cur=null;
    items.forEach(function(it){if(getComputedStyle(it.p).position==='sticky')return;if(it.p.getBoundingClientRect().top<=lim)cur=it;});
    if(!cur)cur=items[0];
    items.forEach(function(it){it.a.classList.toggle('here',it===cur);});now.textContent=cur?cur.name:'';}
  function open(){list();spy();menu.hidden=false;btn.setAttribute('aria-expanded','true');}
  function shut(){menu.hidden=true;btn.setAttribute('aria-expanded','false');}
  btn.addEventListener('click',function(){if(menu.hidden)open();else shut();});
  document.addEventListener('click',function(e){if(!menu.hidden&&!e.target.closest('.secnav'))shut();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){shut();btn.focus();}});
  var tick=false;window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;spy();});},{passive:true});
  list();spy();
})();
/* ---------- folding: the detail stays on the page, closed until it is wanted. Every sub-heading in a section is the handle of
   its own fold; so is each reading in the watch list, and each group of finer dials. A reader's choices are kept in this browser. */
var FOLD_OPEN={'Where things stand, end of November 2026':1,'What would change it':1,'What that says about going north in 2027':1,'The fleet since 2010':1,'Why this one may not follow the recent pattern':1};
var FOLDS=[],DIALFOLDS=[];
function dialMarks(){(DIALFOLDS||[]).forEach(function(f){f.el.classList.toggle('chg',f.keys.some(function(k){return P[k]!==M.DEF[k];}));});}
(function folds(){
  var FKEY='squid-folds-1',saved={},t=0,quiet=false;try{saved=JSON.parse(localStorage.getItem(FKEY)||'{}')||{};}catch(e){}
  function keep(){try{var o={};FOLDS.forEach(function(f){o[f.key]=f.el.open?1:0;});localStorage.setItem(FKEY,JSON.stringify(o));}catch(e){}}
  function fold(key,open,cls){var d=document.createElement('details');d.className='tuck'+(cls?' '+cls:'');d.appendChild(document.createElement('summary'));
    d.open=Object.prototype.hasOwnProperty.call(saved,key)?!!saved[key]:!!open;FOLDS.push({key:key,el:d});
    /* a chart drawn while its fold was shut has no width to go by, so it is drawn again when the fold opens */
    d.addEventListener('toggle',function(){if(quiet)return;keep();if(d.open&&d.querySelector('svg,canvas')){clearTimeout(t);t=setTimeout(all,40);}});return d;}
  function until(n,stop,into){while(n&&!stop(n)){var nx=n.nextSibling;into.appendChild(n);n=nx;}}
  /* 1. Each section, sub-heading by sub-heading. A chart, its controls and its key always stay in view; what folds is the
     context under a chart: the points, the figures behind it, the notes on the data. A sub-section with no chart in it
     (a list of points, a table) folds whole, under its heading. The section a reader's additions go in is left alone. */
  function chartish(n){return n.nodeType===1&&(n.matches('.smthumbs,.smgrid,.lgrid,.pgrid,.ofgrid')||(n.matches('figure,.two,.m3,.upgrid')&&!!n.querySelector('svg,canvas,[data-label]')));}
  function stays(n){return n.matches('.ofrow,.ofctl,.ofchks,.key,.smkey,.callout,details,#up-head,#sm-read,#sm-status,#recs-added,#fore-score');}
  function worth(els){var txt=0,hit=false;els.forEach(function(n){if(n.matches('ul,ol,.table-wrap')||n.querySelector('ul,ol,table'))hit=true;txt+=n.textContent.length;});return hit||txt>280;}
  function label(els){var lis=0,lead='',tab=false;els.forEach(function(n){
      (n.matches('ul,ol')?[n]:[].slice.call(n.querySelectorAll('ul,ol'))).forEach(function(l){[].forEach.call(l.children,function(li){if(li.tagName!=='LI')return;lis++;
        if(!lead){var b=li.querySelector('b');lead=(b?b.textContent:li.textContent).trim().replace(/[.:]$/,'');}});});
      if(n.matches('.table-wrap')||n.querySelector('table'))tab=true;});
    return {n:lis?(lis===1?'1 point':lis+' points'):tab?'The figures':'Notes on the data',t:lead.slice(0,110)};}
  function ctx(key,run){var els=run.filter(function(n){return n.nodeType===1;});if(!els.length||!worth(els))return;
    var L=label(els),d=fold(key,false,'ctx'),a=document.createElement('span'),b=document.createElement('span');a.className='cn';a.textContent=L.n;b.className='ct';b.textContent=L.t;
    d.firstChild.appendChild(a);d.firstChild.appendChild(b);els[0].parentNode.insertBefore(d,els[0]);run.forEach(function(n){d.appendChild(n);});}
  /* a list that sits beside its chart, in the same row, folds where it is */
  function beside(key,box){if(!box.matches('.two,.upgrid'))return;[].slice.call(box.querySelectorAll('ul.prose')).forEach(function(u,i){if(!u.closest('details')&&u.children.length>1)ctx(key+'|beside'+i,[u]);});}
  function under(key,nodes){var seen=false,run=[],k=0,flush=function(){if(run.length)ctx(key+'|'+(k++),run);run=[];};
    nodes.forEach(function(n){
      if(n.nodeType!==1){if(run.length)run.push(n);return;}
      if(chartish(n)){flush();seen=true;beside(key,n);return;}
      if(!seen||stays(n)){flush();return;}
      run.push(n);});
    flush();}
  [].forEach.call(document.querySelectorAll('.panel'),function(p,pi){
    if(p.id==='added')return;var body=p.querySelector('.body');if(!body)return;
    var pl=p.querySelector('.plate'),pk=p.id||(pl?pl.textContent.trim():'p'+pi),parts=[{h:null,nodes:[]}];
    [].slice.call(body.childNodes).forEach(function(n){
      if(n.nodeType===1&&n.classList.contains('pinned'))return;
      if(n.nodeType===1&&n.tagName==='H2')parts.push({h:n,nodes:[]});else parts[parts.length-1].nodes.push(n);});
    parts.forEach(function(part){
      var name=part.h?part.h.textContent.trim():'top',key=pk+'|'+name;
      if(part.h&&!part.nodes.some(chartish)){var d=fold(key,FOLD_OPEN[name]);body.insertBefore(d,part.h);d.firstChild.appendChild(part.h);part.nodes.forEach(function(n){d.appendChild(n);});}
      else under(key,part.nodes);});
  });
  /* 2. the watch list: each reading opens on its own; the one that is live now starts open */
  [].forEach.call(document.querySelectorAll('ol.watch > li'),function(li,i){
    var h=li.querySelector('h3'),when=li.querySelector('.when'),d=fold('watch|'+(h?h.textContent.trim():i),i===0,'wfold'),kids=[].slice.call(li.childNodes);
    li.appendChild(d);kids.forEach(function(n){if(n===when||n===h)d.firstChild.appendChild(n);else d.appendChild(n);});});
  /* 3. the dials: the three big calls stay in view, the finer groups fold under their own names */
  var host=$('#dials');[].slice.call(host.children).filter(function(c){return c.tagName==='H3';}).forEach(function(h,gi){
    if(gi===0)return;var d=fold('dials|'+h.textContent.trim(),false,'dfold'),n=h.nextSibling;host.insertBefore(d,h);d.firstChild.appendChild(h);
    until(n,function(q){return q.nodeType===1&&q.tagName==='H3';},d);
    DIALFOLDS.push({el:d,keys:GROUPS[gi].items.map(function(it){return it.k;})});});
  dialMarks();
  function setAll(open){quiet=true;FOLDS.forEach(function(f){f.el.open=open;});setTimeout(function(){quiet=false;keep();},80);}
  window.SquidFolds={all:setAll,count:function(){return {n:FOLDS.length,open:FOLDS.filter(function(f){return f.el.open;}).length};}};
  /* on paper everything is open */
  var was=null;window.addEventListener('beforeprint',function(){was=FOLDS.map(function(f){return f.el.open;});quiet=true;FOLDS.forEach(function(f){f.el.open=true;});all();});
  window.addEventListener('afterprint',function(){if(!was)return;FOLDS.forEach(function(f,i){f.el.open=was[i];});was=null;setTimeout(function(){quiet=false;},120);});
})();
/* the boxes that show every year */
[].forEach.call(document.querySelectorAll('input[data-ally]'),function(b){var k=b.getAttribute('data-ally');b.checked=ALLY[k];
  b.addEventListener('change',function(){ALLY[k]=b.checked;if(k==='coast')drawCoast();else if(k==='track')drawTrack();else if(k==='dist')render();else drawSigns();});});
/* ---------- pointing: what on the page a reader means. Given anything on the page, find the dial, chart, table, reading, point,
   sub-section or section it belongs to, and say what that is in words the sidebar can pass on to Claude. */
var CHART_PART={'c-coast':'water','c-track':'watch','c-hist':'landings','c-dist':'estimate','c-pace':'watch','c-pace2':'watch','c-resp':'regions','c-swing':'el_ninos','c-months':'el_ninos','c-pdo2':'el_ninos',
  'c-up':'coast','c-ns-n':'regions','c-ns-s':'regions','c-m3-0':'regions','c-m3-1':'regions','c-m3-2':'regions','c-or':'regions','c-orfit':'regions','c-hind':'past_events','c-fore':'forecaster','c-cliff':'forecaster','c-eq':'fleet','c-hatch':'fleet',
  'c-recn':'fleet','c-rect':'fleet','c-other-line':'other_fisheries','c-rreas':'surveys','c-calcofi':'surveys','c-winter':'surveys','c-winterfit':'surveys','sm-ca':'sea_maps','sm-cb':'sea_maps','sm-cd':'sea_maps'};
var PANEL_PART={watch:'watch',sidebyside:'estimate',seamaps:'sea_maps',upcoast:'coast',northsouth:'regions',oregon:'regions','01':'estimate','02':'estimate','03':'landings','04':'el_ninos','05':'past_events','06':'fleet','07':'other_fisheries','08':'surveys'};
function clip(t,m){t=String(t==null?'':t).replace(/\s+/g,' ').trim();return t.length>m?t.slice(0,m-1).trim()+'…':t;}
/* the words of a thing, a space between its pieces, and a sentence that ends */
function words(e){var o=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,null),n;while((n=w.nextNode())){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)o.push(t);}return o.join(' ');}
function dot(t){return !t||/[.!?…:;]$/.test(t)?t:t+'.';}
/* the sub-heading a thing sits under, if any */
function subHead(e,panel){var body=panel.querySelector('.body')||panel,c=e;while(c&&c.parentNode!==body)c=c.parentNode;if(!c)return '';
  if(c.tagName==='H2')return c.textContent.trim();
  if(c.tagName==='DETAILS'&&c.firstElementChild&&c.firstElementChild.querySelector('h2'))return c.firstElementChild.querySelector('h2').textContent.trim();
  for(var p=c.previousElementSibling;p;p=p.previousElementSibling){if(p.tagName==='H2')return p.textContent.trim();if(p.tagName==='DETAILS'&&p.firstElementChild&&p.firstElementChild.querySelector('h2'))return '';}
  return '';}
function pointAt(n){
  if(n&&n.nodeType!==1)n=n.parentNode;if(!n||!n.closest||n.closest('#ask,#ask-open,#pick-bar,#pick-box,#tip,.topbar'))return null;
  var panel=n.closest('.panel');if(!panel)return null;
  var pl=panel.querySelector('.plate'),num=pl&&pl.querySelector('b')?pl.querySelector('b').textContent.trim():'',sec=pl?pl.textContent.replace(/^(\d\d)/,'$1 ').trim():'',sub=subHead(n,panel),ppart=PANEL_PART[panel.id]||PANEL_PART[num]||'',o,e,h;
  if((e=n.closest('.vcard'))){o={el:e,kind:'view',name:clip((e.querySelector('h3')||e).textContent,80),about:clip((e.querySelector('.pf')||{}).textContent||'',300),part:'view:'+e.getAttribute('data-view')};}
  else if((e=n.closest('.dial'))){var k=e.querySelector('input[type=range]').id.slice(2),it=null;GROUPS.forEach(function(g){g.items.forEach(function(q){if(q.k===k)it=q;});});
    o={el:e,kind:'dial',name:it.label,key:k,now:it.fmt(P[k]),model:it.fmt(M.DEF[k]),lowest:it.fmt(it.min),highest:it.fmt(it.max),about:clip(it.hint,320),part:'estimate'};
    h=e.closest('details');sub=h?h.querySelector('h3').textContent.trim():((document.querySelector('#dials>h3')||{}).textContent||'').trim();}
  else if((e=n.closest('#presets button'))){o={el:e,kind:'button',name:clip(e.textContent,60),about:clip(e.title,420),part:'estimate'};sub='';}
  else if((e=n.closest('.card'))&&e.closest('.cards')){o={el:e,kind:'readout figure',name:clip((e.querySelector('.label')||e).textContent,40),text:clip(words(e),220),part:'estimate'};sub='';}
  else if((e=n.closest('figure'))&&e.querySelector('[data-label],svg,canvas')){var host=e.querySelector('[data-label]')||e.querySelector('canvas'),h3=e.querySelector('h3,figcaption b'),cap=e.querySelector('figcaption'),id=host&&host.id||'';
    var box=e.querySelector('input[data-ally]')||(e.previousElementSibling&&e.previousElementSibling.querySelector?e.previousElementSibling.querySelector('input[data-ally]'):null);
    o={el:e,kind:e.closest('#papers')?'paper card':host&&host.tagName==='CANVAS'?'map':'chart',name:clip(h3?h3.textContent:sub||sec,100),shows:clip(host?(host.getAttribute('data-label')||host.getAttribute('aria-label')||''):'',280),
      caption:cap&&!e.closest('#papers,.smt')?clip(cap.textContent,340):'',id:id,part:CHART_PART[id]||(e.closest('#papers')?'':ppart),every:!!(box&&box.checked)};
    if(e.closest('#papers'))o.text=clip(e.textContent,420);}
  else if((e=n.closest('.table-wrap'))){var ths=[].map.call(e.querySelectorAll('thead th'),function(t){return clip(t.textContent,30);}).slice(0,10),tr=n.closest('tbody tr');
    o={el:tr||e,kind:tr?'table row':'table',name:clip(sub||sec,100),columns:ths,rows:e.querySelectorAll('tbody tr').length,row:tr?clip([].map.call(tr.cells,function(c){return c.textContent.trim();}).join(' | '),260):'',part:ppart};}
  else if((e=n.closest('.anote'))){o={el:e,kind:'note added through Ask Claude',name:clip((e.querySelector('b')||e).textContent,100),text:clip((e.querySelector('p')||e).textContent,420)};}
  else if((e=n.closest('li'))&&e.closest('.body')){
    var w=e.closest('ol.watch>li');
    if(w&&(w===e||!e.closest('ol.watch ul'))){o={el:w,kind:'watch-list reading',name:clip((w.querySelector('h3')||w).textContent,110),when:clip((w.querySelector('.when')||{}).textContent,60),part:'watch'};}
    else{var b=e.querySelector('b');o={el:e,kind:'point',name:clip(b?b.textContent.replace(/[.:]$/,''):e.textContent,110),text:clip(e.textContent,460),part:ppart};if(w)sub=clip((w.querySelector('h3')||w).textContent,110);}}
  else if((e=n.closest('ol.watch>li'))){o={el:e,kind:'watch-list reading',name:clip((e.querySelector('h3')||e).textContent,110),when:clip((e.querySelector('.when')||{}).textContent,60),part:'watch'};}
  else if((e=n.closest('.callout,p.prose,p.say,p.cap,figcaption'))&&e.textContent.trim()){o={el:e,kind:'passage',name:clip(e.textContent,70),text:clip(e.textContent,460),part:ppart};}
  else if((e=n.closest('h2'))||((e=n.closest('details.tuck'))&&e.firstElementChild.querySelector('h2'))){h=e.tagName==='H2'?e:e.firstElementChild.querySelector('h2');
    o={el:e.tagName==='H2'&&e.parentNode.tagName==='SUMMARY'?e.parentNode.parentNode:e,kind:'sub-section',name:clip(h.textContent,110),part:ppart};sub='';}
  else{var bn=panel.querySelector('.bar-note');o={el:panel,kind:'section',name:sec,about:bn?clip(bn.textContent,200):'',part:ppart};sub='';}
  o.section=sec;o.under=sub&&sub!==o.name?sub:'';
  var cap1=o.kind.charAt(0).toUpperCase()+o.kind.slice(1);o.label=cap1+' · '+clip(o.name,54);
  var q=function(t){return '“'+t+'”';},t='[Pointing at '+(/^[aeiou]/.test(o.kind)?'an ':'a ')+o.kind+' on the page: '+q(o.name);
  if(o.under)t+=', under '+q(o.under);if(o.kind!=='section'&&o.section)t+=', in the section '+q(o.section);t+='.';
  if(o.kind==='dial')t+=' It reads '+o.now+' now; the model has it at '+o.model+'; it runs from '+o.lowest+' to '+o.highest+'. In set_dials it is '+o.key+'.';
  if(o.when)t+=' When: '+o.when+'.';
  if(o.shows)t+=' It shows: '+o.shows+'.';
  if(o.columns&&o.columns.length)t+=' Columns: '+o.columns.join(', ')+'. Rows: '+o.rows+'.';
  if(o.row)t+=' The row pointed at: '+o.row+'.';
  if(o.text)t+=' It reads: '+dot(o.text);
  if(o.about)t+=' About it: '+dot(o.about);
  if(o.caption)t+=' Caption: '+dot(o.caption);
  if(o.every)t+=' The box that shows every year is ticked.';
  if(o.part)t+=' Its numbers are in get_page_data part '+o.part+'.';
  o.say=t+' This note comes from the page’s Point button, not from the reader’s typing.]';
  return o;}
/* bring a thing into view and mark it for a moment: open whatever it is folded inside first */
function flashAt(el){if(!el||!document.body.contains(el))return false;
  for(var d=el.closest('details');d;d=d.parentNode&&d.parentNode.closest?d.parentNode.closest('details'):null)d.open=true;
  if(el.tagName==='DETAILS')el.open=true;
  try{el.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){el.scrollIntoView();}
  el.classList.remove('pointed');void el.offsetWidth;el.classList.add('pointed');setTimeout(function(){el.classList.remove('pointed');},2400);return true;}
/* ---------- what the Ask Claude sidebar may use of this page */
var RANGES={};GROUPS.forEach(function(gp){gp.items.forEach(function(it){RANGES[it.k]=[it.min,it.max];});});
function estimate(){var R=M.run(P),RG=M.regions(P,D.areas.sub),o={},df={},rg={},k;for(k in M.DEF){o[k]=P[k];df[k]=M.DEF[k];}for(k in RANGES)rg[k]=RANGES[k];
  var q=function(y){return {middle:Math.round(y.p50),low_1_in_10:Math.round(y.p10),high_9_in_10:Math.round(y.p90),chance_under_10000:+y.under10.toFixed(3),chance_over_50000:+y.over50.toFixed(3)};};
  var q3=function(y){return {middle:Math.round(y.p50),low_1_in_10:Math.round(y.p10),high_9_in_10:Math.round(y.p90)};},lands=function(g){return {south_of_point_conception:q3(g.south),north_of_point_conception:q3(g.north),oregon:q3(g.oregon),both_states:q3(g.both)};};
  var amended=ADDED&&ADDED.model?{dials:ADDED.model.dials,reason:ADDED.model.reason,by:ADDED.model.by||null,at:ADDED.model.at||null}:null;
  return {units:'short tons, calendar year',dials_now:o,model_defaults:df,model_as_built:DEF0,model_changed_through_ask_claude:amended,dial_ranges:rg,california_2027:q(R.y27),california_2028:q(R.y28),
    kinds_of_2027:{wipe_out:+R.types.collapse.toFixed(3),poor:+R.types.poor.toFixed(3),ordinary:+R.types.mild.toFixed(3)},
    where_it_lands:{note:'Worked out from the dials, not set by hand; the regions part shows how. Each line is its own middle, so the lines need not add up.',y2027:lands(RG.y27),y2028:lands(RG.y28)},
    season_limit:M.CAP,dials_no_longer_on_the_page:'price, or27 and or28. Dock prices were taken off the page, and Oregon now follows a rule. nR is the chance that what is left after a wipe-out is in the north.'};}
/* what is on the page right now, read off the page itself, so the description never goes stale */
function guide(){
  var secs=[].map.call(document.querySelectorAll('.panel'),function(p){var pl=p.querySelector('.plate'),bn=p.querySelector('.bar-note');
    return {panel:pl?pl.textContent.replace(/^(\d\d)/,'$1 ').trim():'',about:bn?bn.textContent.trim():'',sections:[].map.call(p.querySelectorAll('h2'),function(h){return h.textContent.trim();})};});
  return {note:'The page\'s panels in order, with their section headings, and the parts get_page_data can return. Read the part that holds a figure before quoting it.',
    pointing:'The sidebar has a Point at something button. The reader presses it and then clicks a dial, chart, table, watch-list reading, point, sub-section or section. Their next message then starts with a note in square brackets saying what they pointed at, where it is, what it shows and which part of get_page_data holds its numbers. Read that part before answering about it.',
    folded:'Every chart is always in view. What folds is the context: the points under a chart sit behind a small handle that says how many there are and how the first one begins, and a sub-section with no chart in it (a list of points, a table) opens from its heading. The section menu on the top bar has Open every part and Close every part. The watch list\'s readings and the finer dial groups fold the same way. If you point a reader to something, name the section and the heading so they can open it. Several charts have a box that shows every year and not only the El Niño ones. The Pacific maps open on the two kinds of El Niño averaged, and have a Play button that steps through the months.',
    views:'Ask Claude can build views: live blocks of its own code on the page (a map, an animation, a chart with layers and controls), each in its own frame, reading the page\'s data and the web. Read the view_kit part before writing one; the views part lists the ones on the page.',
    built_in_1_december_2026:'Two things from Joe, added through this sidebar, were built into the page. (1) The fleet modernized after 2010, so the fleet line steps at 2010: a good year is 111,900 tons (was 105,700), 2005-2009 are measured against 69,700, and the wipe-out dial starts at 4% (was 3.4%) because more of today\'s boats keep fishing in a bad year. Ordinary is 57%, slow recovery 61%, after an ordinary year 78%: the same tons as before for this fleet\'s own years. The model\'s middle went from about 4,600 to 5,800 tons for 2027 and from 84,600 to 89,200 for 2028 (on 1 December; the refit of 25 December moved both again, see the forecaster part). Every share of a good year on the page was restated. The fleet part has the figures and the checks. (2) About 400 tons landed at Fort Bragg in 2026 and rough weather held effort down; both are in the watch list and Up the coast, unconfirmed by state data.',
    changed_1_december_2026:'A name box in the sidebar puts the reader\'s name and the date on what they add; the page shows it. Ask Claude can now keep tables of data on the page, change the model\'s settings for every reader, update three running figures (this season so far, landing records after 2021, Oregon in 2026) and pin a note, chart or table to any section. Section 11 keeps a log of every change. In the estimate part, model_defaults is the model as it stands, model_as_built is the model before any change, and model_changed_through_ask_claude says what was changed and why. The text of the page was written for the model as built.',
    changed_30_november_2026:'The dock price section, the price dial and the two Oregon dials are gone. Oregon, the north and the south are worked out from the dials; the regions part shows how. set_dials ignores price, or27 and or28. The one new dial is nR.',panels:secs,
    parts:{estimate:'dial settings now, the model\'s defaults, and the 2027 and 2028 estimates',landings:'California tons by year, Oregon, 2026 so far',el_ninos:'every El Niño since 1854',past_events:'the ten strong El Niños since 1957 and what the fleet landed after each',
      other_fisheries:'seven other fisheries by year from 1955, their links with squid, law changes',forecaster:'the fitted forecaster that sets the estimate: every year 1976 to 2025 called the December before (call, range, what was landed, the two naive rules), its scores, where the record puts the cliff, the 2027 call and what followed each strong El Niño fall',fleet:'boats by season, boats over a tonnage (an estimate), each year on today\'s fleet, and landing records a year for 2005-2021',regions:'north and south of Point Conception and Oregon for 2027 and 2028 and how they are worked out, Oregon\'s rule and the years it was read from, landings north and south by season, the three very strong El Niños month by month, and the cross-check on every winter since 1952',
      water:'sea temperature on the grounds, 1981 to now',coast:'landings by port area from San Diego to Oregon, 1981 to 2025, and where the catch sat in the guide years',sea_maps:'Pacific sea-surface temperature by month for each strong El Niño: readings for the mid-Pacific, off Peru and off California',watch:'the figures behind the watch list',surveys:'young-squid surveys, the hatchling count on the southern grounds each winter since 2011 beside that season\'s catch, and the north\'s share',view_kit:'how to build a view: the rules, the kit and an example',views:'the views on the page now (view:<id> reads one whole)',coast_map:'the coast outline and where the port areas sit, for a view\'s map',coast_monthly:'landings by port area and month, 1981 to 2025',catch_by_block:'tons by the 10-minute fishing block the catch was reported from, by year, 2003 to 2025',squid_in_water:'NOAA\'s monthly map of where the ocean suits market squid, 1997 to 2024 (an outline; a view gets the maps)',raw:'every key the page holds, with sizes (raw:<key> reads one)'},
    built:(document.querySelector('.stamp')||{}).textContent||'',where_it_stands:[].map.call((document.querySelector('#watch ul.prose')||{children:[]}).children,function(li){return li.textContent.trim();})};
}
window.SquidPage={
  at:pointAt,flash:flashAt,
  estimate:estimate,
  set:function(d,reset){if(reset)P=fresh();for(var k in d)if(RANGES[k]&&typeof d[k]==='number'&&isFinite(d[k]))P[k]=Math.max(RANGES[k][0],Math.min(RANGES[k][1],d[k]));sync();return estimate();},
  data:function(parts,whole){var o={};(parts||[]).forEach(function(p){
    if(p==='estimate')o.estimate=estimate();
    else if(p==='view_kit')o.view_kit=VIEW_DOC;
    else if(p==='views')o.views={note:'The views on the page now. built_in ones came with the page. Read one whole with the part view:<id>.',views:viewList().map(function(v){return {id:v.id,title:v.title,panel:v.panel==null?null:v.panel,after:v.after||null,about:v.about||'',by:v.by||null,at:v.at||null,built_in:!!v.built,lines_of_code:String(v.code||'').split('\n').length};})};
    else if(p.indexOf('view:')===0){var vw=viewList().filter(function(v){return v.id===p.slice(5);})[0];o[p]=vw?{id:vw.id,title:vw.title,panel:vw.panel==null?null:vw.panel,after:vw.after||null,about:vw.about||'',built_in:!!vw.built,code:vw.code}:{error:'There is no view with that id. The views part lists them.'};}
    else if(p==='coast_map'){var A2=D.areas,pp={};A2.keys.forEach(function(k){pp[k]={name:A2.names[k],lat:A2.pos[k][0],lon:A2.pos[k][1],north:A2.north.indexOf(k)>=0};});
      o.coast_map={note:'The west coast, for squid.map: land as rings of lon, lat, lon, lat and so on; the state lines; and where each port area in the coast part sits. north marks the areas north of Point Conception.',lon:[-130.6,-116.4],lat:[32.1,47.3],
        land:whole?D.wcland:'(a view gets the rings whole)',lines:[{lat:42,above:'Oregon',below:'California'},{lat:46.25,above:'Washington',below:''}],ports:pp,order:A2.keys};}
    else if(p==='coast_monthly'){var CMo=D.coast_monthly||{years:{}},yk=Object.keys(CMo.years).sort();
      o.coast_monthly=whole?CMo:{note:'Landings by port area and month. A view gets every year whole; here are the notes, the years it covers and two years as a sample. years[year][area] is a list of twelve figures, January to December; null is a month the state withholds.',units:CMo.units,months:CMo.months,regions_1981_2002:CMo.regions_1981_2002,source_1981_2002:CMo.source_1981_2002,source_later_years:CMo.source_later_years||null,later_years_note:CMo.later_years_note||null,statewide_and_withheld_tons:'From 2003 a view also gets statewide[year] (the state\'s own total for each month) and withheld_tons[year] (what that total leaves after the areas shown).',
        years_covered:yk,sample:(function(){var s={};[yk[2],yk[yk.length-1]].forEach(function(y){if(y)s[y]=CMo.years[y];});return s;})()};}
    else if(p==='catch_by_block'){var BK=D.blocks||{years:{},centres:{}};o.catch_by_block=whole?BK:{note:BK.note,source:BK.source,a_view_gets:'{centres: {block: [lat, lon]}, years: {year: {block: tons}}, statewide_tons: {year: tons}, shown_tons: {year: tons}}, whole.',years_covered:Object.keys(BK.years).sort(),blocks:Object.keys(BK.centres).length,statewide_tons:BK.statewide_tons,shown_tons:BK.shown_tons,
      sample:(function(){var y=Object.keys(BK.years).sort().pop(),s={};if(y)s[y]=BK.years[y];return s;})(),centres_sample:(function(){var s={};Object.keys(BK.centres).slice(0,6).forEach(function(k){s[k]=BK.centres[k];});return s;})()};}
    else if(p==='squid_in_water')o.squid_in_water={note:SDM_NOTE,a_view_gets:'{note, lat0, lon0, dlat, dlon, ny, nx, months: ["1997-10", ... "2024-06"], cells: [...], per: 250, values: Uint8Array}. To paint month i with squid.heat: make a Float32Array(ny*nx) filled with NaN, set grid[cells[j]] = values[i*cells.length + j] / per for each j, then heat.paint(grid, max).',
      grid:{lat0:31,lon0:-127,dlat:.2,dlon:.2,ny:86,nx:53},months_covered:'1997-10 to 2024-06, 321 months',yearly_mean_chance_on_three_stretches_of_coast:D.sdm_boxes||null};
    else if(p==='raw'){var rk={};Object.keys(D).forEach(function(k){if(k!=='viewkit'&&k!=='views_built')rk[k]=JSON.stringify(D[k]).length;});o.raw={note:'Every key the page holds, with its size in characters. Read one with the part raw:<key> (x holds the other fisheries, the fleet and the boats; night holds the season, the water and the watch list). A view gets all of it at once with squid.data(\'all\').',keys:rk};}
    else if(p.indexOf('raw:')===0){var rkk=p.slice(4);o[p]=rkk!=='viewkit'&&Object.prototype.hasOwnProperty.call(D,rkk)?D[rkk]:{error:'The page holds no key called '+rkk+'. The raw part lists the keys.'};}
    else if(p==='all'){if(whole){var cp={};Object.keys(D).forEach(function(k){if(k!=='viewkit'&&k!=='views_built')cp[k]=D[k];});o.all={note:'Everything the page holds, as the page keeps it. The other parts say what each piece means.',page:cp};}
      else o.all={note:'A view gets everything the page holds with squid.data(\'all\') as {page: {...}}. From here, read the raw part for the keys and raw:<key> for one of them.'};}
    else if(p==='landings')o.landings={units:'short tons',california_by_calendar_year:D.annual,oregon_by_year:D.oregon||null,so_far_2026:D.sofar,note:'2026 is a count in progress, not a final figure.'};
    else if(p==='el_ninos')o.el_ninos={note:'peak is the three-month central Pacific index at its highest; n12 is the peak-winter warmth off Peru and Ecuador in degrees C; timing t1 means La Nina arrived by the next summer, t2 by the next winter, t3 not by winter; pdo_w is the North Pacific pattern the winter after (0.25 or more counts as warm water lingering).',episodes:D.episodes,how_strong_ones_ended:D.rates,current:{start:'Apr-Jun 2026',latest_three_month_index:D.facts.oni,latest_season:D.facts.oni_last,still_running:true}};
    else if(p==='past_events')o.past_events={note:'Shares are percent of a good year for the fleet of that day. rule_ is what the model\'s rule would have said.',events:HEV.map(function(e){var h=M.hindcast(e);return {el_nino:evName(e.y1),year_after_peak:e.y1,landed_share_year1:e.s1,landed_share_year2:e.s2,rule_share_year1:+h.y1.toFixed(1),rule_share_year2:+h.y2.toFixed(1),warmth_off_peru_c:e.n12,strength:e.strength,la_nina_timing:e.timing};})};
    else if(p==='other_fisheries')o.other_fisheries={units:'short tons, California, calendar year',by_year:X.other,link_with_squid:{note:'Rank correlation of year-to-year changes, 1955-2025, each fishery from its start year. l-1: the other fishery a year before squid; l0: same year; l1: a year after; best: the lead with the strongest link; early and late: that link before 1981 and since; free: with the years a rule set the catch left out; dn_n: years squid fell by a third or more, dn_up: in how many of those the other fishery rose; up_n and up_up: the same for years squid rose by half or more. The page counts a link as real past 0.30 either way.',rows:X.corr.map(function(r){var c={};for(var q in r)if(q!=='pts')c[q]=r[q];return c;}),on_1981_to_2024_only:X.corr_era},law_and_limit_changes:X.regs};
    else if(p==='fleet')o.fleet={good_year_for_todays_fleet:X.cap_now,fleet_line_since_2005:{note:'Stepped at 2010 on 1 December 2026, on Joe\'s knowledge of the fleet. flat: the one line the page used before (2005-2025 as one fleet). before: good year for 2005-2009. now: for 2010-2025, which is today\'s fleet. hatch and trawl: what each survey says the later years landed against the earlier ones at the same count, with a margin of two standard errors. turn: share of permit boats that landed squid in the wipe-out seasons and in this fleet\'s two poor seasons.',figures:X.fleet,fort_bragg_2026:D.joe},landing_records_by_year:{note:'California, calendar years 2005-2021. n: market squid landing records (a line on a landing receipt, not a trip); t: short tons landed. Tons a record ran 20 to 33 in 2005-2015 and 10 to 19 in 2016-2021. The state\'s tables end in 2021; a row marked added was put in through Ask Claude.',rows:D.recs},boats_by_season:{note:'pb: permit boats that landed squid; pt: tons they landed; per: tons per permit boat; boats: every boat with a landing.',rows:X.boats},boats_over_a_tonnage:{note:'An estimate, not a count: the state publishes no catch by boat, so each season\'s catch is spread over its boats as unevenly as the published shares imply. typed_by_reader is a count the reader entered on this device.',minimum_tons_a_season:ED.minTons,rows:X.boats.map(function(b){var r=boatRow(b);return {season_starting:b.y,boats_over:Math.round(r.n),tons_a_boat_among_them:Math.round(r.per),typed_by_reader:r.mine};})},each_year_on_todays_fleet:{note:'t: landed; cap: a good year for the fleet then; eq: the same year restated for today\'s fleet.',rows:X.adj}};
    else if(p==='prices')o.prices={note:'Dock prices were taken off this page on 30 November 2026. There is no price section and no price dial, so there is nothing to report or to set.'};
    else if(p==='regions'){var RG=M.regions(P,D.areas.sub),f=D.areas.sub.orfit,kinds=function(g){return g.parts.filter(function(c){return c.w>=.0005;}).map(function(c){return {kind:glab(c),chance:+c.w.toFixed(3),california_tons:Math.round(c.ca),north_share_of_california:c.sh,north_tons:Math.round(c.north),south_tons:Math.round(c.south),oregon_by_the_rule:Math.round(c.rule)};});};
      o.regions={units:'short tons; estimates are calendar years, the season table is April-March fishing seasons',note:'How the north, the south and Oregon are worked out from the dials. Each kind of year takes California\'s tons from the dials and the north\'s share of California\'s catch from the year that went that way. Oregon by the rule = a + b x that share, scaled by California tons / floor when California lands less than floor. The estimate blends the kinds, each with the rule\'s own miss (sd), never below nothing.',
        estimate:estimate().where_it_lands,kinds_of_2027:kinds(RG.y27),kinds_of_2028:kinds(RG.y28),
        oregon_rule:{a:f.a,b:f.b,sd:f.sd,share_of_swings_explained:f.r2,floor:f.floor,read_from:f.pts,before_oregon_had_a_squid_fishery:f.early,average_miss_leaving_each_year_out:{the_rule:f.loo.line,a_fixed_fraction_of_north_tons:f.loo.ratio,the_plain_average:f.loo.mean},caution:'Oregon banned separate light boats in March 2023; 2023, 2024 and 2025 all landed less than the rule says. The rule cannot see effort moving north.'},
        north_and_south_by_season:{note:'y is the April the season opened; n north and s south of Point Conception; est marks this page\'s estimates for the two seasons the state has not split.',rows:D.areas.seasons},
        three_very_strong_el_ninos_by_month:{note:'36 months from January of the build-up year; each month is [north, south], or [statewide] where the months are not split.',events:D.mon3},
        winter_warmth_cross_check:{note:'x: December-February warmth off Peru and Ecuador, degrees C; p: that year\'s California catch as a percent of the middle of the five years ending two years earlier. fit: ln(p/100) = intercept + slope x max(x,0). at: what the fit gives for 2027 at three readings.',fit:D.resp.fit,at:D.resp.at,rows:D.resp.rows}};}
    else if(p==='water')o.water={note:'Sea-surface temperature on the squid grounds, NOAA OISST, degrees C above the 1991-2020 normal for the month. south is the Channel Islands grounds (33.0-34.5 N, 118.0-120.5 W), north is Monterey Bay (36.0-37.5 N, 121.75-123.25 W). by_year: s_on and n_on are October-November, s_djf and n_djf the following December-February, nxt the next calendar year\'s catch as a percent of a good year.',data_through:D.night.coast_through,months_of_2026:D.night.coast_mon,by_year:D.night.coast,rank_link_with_next_years_catch:D.night.coast_link,months_through_each_strong_el_nino_july_to_december_of_the_year_after:D.night.coast_paths};
    else if(p==='watch')o.watch={note:'What the watch list is built on. pace: catch from April through November as a percent of a good year, and the next calendar year\'s share; rest: December plus January catch (decjan) against the following April-December (nxt), both percent of a good year; running_totals: cumulative percent of a good year by month for the years after the last four strong El Niños and the years after those.',season_so_far:D.sofar,pace_by_year:D.night.pace,this_season:D.night.now,winter_catch:D.night.rest,running_totals_by_month:D.night.cum,ordinary_years:D.night.cum_ord,noaa_odds_issued_november_2026_percent_la_nina_neutral_el_nino:D.cpc,north_pacific_pattern_at_peak_and_the_winter_after:D.night.pdo,signs_so_far_button:{pC:85,pL:30}};
    else if(p==='sea_maps')o.sea_maps={note:'NOAA ERSSTv5, degrees C above the 30 years around each event (1991-2020 for recent ones). Months run June of the build-up year to May of the year after. n34: mid-Pacific (5S-5N, 170-120W); n12: off Peru and Ecuador (10S-0, 90-80W); cal: off California (30-40N, 126-116W, a coarse 2-degree grid that misses the narrow strip at the coast); npac: central North Pacific. east marks the El Niños hot against South America. share is the next year\'s squid catch as a percent of a good year.',months:D.sst.months,data_through:D.sst.through,events:D.sst.events};
    else if(p==='coast')o.coast={units:'short tons, calendar years',note:'Landings by port area. OR is all of Oregon; the rest are California port areas from north (EU, Eureka) to south (SD, San Diego). north lists the areas north of Point Conception. estimated: areas whose total the state withholds for that year, filled with what the statewide total leaves. scenarios give the share of the catch each area took in the guide years; multiply by the size of that kind of year from the estimate part.',names:D.areas.names,north:D.areas.north,by_year:D.areas.rows,estimated:D.areas.estimated,scenarios:D.areas.scen};
    else if(p==='guide')o.guide=guide();
    else if(p==='forecaster')o.forecaster=D.fore;
    else if(p==='surveys')o.surveys={young_squid_trawl_index_central_california:D.rreas,hatchling_share_of_tows_southern_california:D.calcofi,larval_index_southern_california:D.larval,north_share_of_catch_by_season_percent:D.nshare,north_pacific_pattern_at_each_strong_el_nino_peak:D.pdo_peak,hatchlings_each_winter_southern_grounds:D.winter};
  });return o;},
  chartCard:specCard,viewCard:viewCard,added:renderAdded,redraw:function(){all();}
};
drawViews();
})();
