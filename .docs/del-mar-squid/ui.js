(function(){
var M=SquidModel,D=JSON.parse(document.getElementById('data').textContent),X=D.x;
var $=function(s){return document.querySelector(s);};
var KEY='dmsquid.v2',P={};
function fresh(){var o={};for(var k in M.DEF)o[k]=M.DEF[k];return o;}
P=fresh();
/* ---------- state: this browser, or the link */
(function load(){
  try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in M.DEF)if(typeof s[k]==='number'&&isFinite(s[k]))P[k]=s[k];}catch(e){}
  try{var h=new URLSearchParams(location.hash.slice(1));h.forEach(function(v,k){var n=parseFloat(v);if(k in M.DEF&&isFinite(n))P[k]=n;});}catch(e){}
})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}}
function link(){var q=[];for(var k in M.DEF)if(P[k]!==M.DEF[k])q.push(k+'='+P[k]);return location.origin+location.pathname+(q.length?'#'+q.join('&'):'');}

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
   hint:'Four in five ordinary years since 2005 came in under 105,700. 2025 landed 87,100; the season limit is 118,000.'},
  {k:'pC',label:'Chance 2027 is a wipe-out, like 1983 or 1998',min:0,max:100,step:1,fmt:function(v){return v+'%';},
   hint:'The warm-water rule alone says close to 100%. The model holds back 30 points because the fleet came through 2016 and 2024 far better than the rule expected.'},
  {k:'pL',label:'Chance the water is still warm off California in 2028',min:0,max:100,step:1,fmt:function(v){return v+'%';},
   hint:'This decides whether 2028 comes back. It stayed warm after 7 of the 20 strong El Niños since 1854: after 1 of 9 that turned to La Niña by summer, and after 6 of 11 that turned later or not at all.'}]},
 {h:'2027: what lands',items:[
  {k:'szC',label:'A wipe-out year lands',min:0.5,max:15,step:.1,fmt:share,hint:'1998 landed 3.2% of a good year and 1983 landed 8.8%, both with some winter catch from before the squid left.'},
  {k:'mildShare',label:'If it is not a wipe-out: an ordinary year, not a poor one',min:0,max:100,step:1,fmt:function(v){return v+'%';},hint:'Ordinary is like 2024. Poor is like 1958, 1973 or 2016.'},
  {k:'szP',label:'A poor year lands',min:15,max:70,step:1,fmt:share,hint:'1958 landed 43% of a good year, 1973 42%, 2016 39% and 1992 20%.'},
  {k:'szM',label:'An ordinary year after an El Niño lands',min:40,max:100,step:1,fmt:share,hint:'2024 landed 60%.'}]},
 {h:'2028: what comes back',items:[
  {k:'szR',label:'After a wipe-out, if the ocean cools',min:60,max:112,step:1,fmt:share,hint:'1999 landed 103% of a good year.'},
  {k:'szL',label:'After a wipe-out, if it stays warm',min:0.5,max:20,step:.1,fmt:share,hint:'1984 landed 2.7%.'},
  {k:'szS',label:'After a poor year, if it stays warm',min:30,max:100,step:1,fmt:share,hint:'2017 landed 65% and 1993 landed 61%.'}]},
 {h:'Oregon and price',items:[
  {k:'or27',label:'Oregon 2027',min:0,max:6000,step:20,fmt:function(v){return tons(v)+' tons';},hint:'2016 landed 1,400 tons, 2024 about 200 and 2025 about 650.'},
  {k:'or28',label:'Oregon 2028',min:0,max:6000,step:20,fmt:function(v){return tons(v)+' tons';},hint:'After 2016, Oregon landed nothing in 2017 and 3,500 tons in 2018.'},
  {k:'price',label:'Dock price',min:0.3,max:1.2,step:.01,fmt:function(v){return '$'+v.toFixed(2)+' a pound';},hint:'The median was $0.60 a pound from 2020 to 2024 and $0.50 in 2025. It has usually been higher when squid were scarce.'}]}
];
var PRESETS=[
 {n:'Model',p:{pC:70,pL:40,mildShare:17}},
 {n:'1998 again',p:{pC:100,pL:0}},
 {n:'1983 again',p:{pC:100,pL:100}},
 {n:'2016 again',p:{pC:0,pL:100,mildShare:0}},
 {n:'2024 again',p:{pC:0,pL:0,mildShare:100}}
];
var outs={},inputs={};
(function build(){
  var host=$('#dials');
  GROUPS.forEach(function(gp){var hh=document.createElement('h3');hh.textContent=gp.h;host.appendChild(hh);gp.items.forEach(function(it){
    var w=document.createElement('div');w.className='dial',f=(M.DEF[it.k]-it.min)/(it.max-it.min);
    w.innerHTML='<div class="dl"><label for="d-'+it.k+'">'+it.label+'</label><output id="o-'+it.k+'"></output></div>'+
      '<div class="track"><input type="range" id="d-'+it.k+'" min="'+it.min+'" max="'+it.max+'" step="'+it.step+'">'+
      '<i class="tick" title="model" style="left:calc('+(f*100)+'% + '+(0.55-1.1*f)+'rem)"></i></div><p class="hint">'+it.hint+'</p>';
    host.appendChild(w);
    var inp=w.querySelector('input'),out=w.querySelector('output');
    inputs[it.k]=inp;outs[it.k]=function(){out.textContent=it.fmt(P[it.k]);};
    inp.value=P[it.k];
    inp.addEventListener('input',function(){P[it.k]=parseFloat(inp.value);sync();});
  });});
  var ph=$('#presets');
  PRESETS.forEach(function(pr){var b=document.createElement('button');b.textContent=pr.n;b.addEventListener('click',function(){
    for(var k in pr.p)P[k]=pr.p[k];sync();});ph.appendChild(b);});
  $('#reset').addEventListener('click',function(){P=fresh();sync();try{history.replaceState(null,'',location.pathname);}catch(e){}});
  $('#share').addEventListener('click',function(){
    var u=link(),done=function(){var c=$('#copied');c.hidden=false;setTimeout(function(){c.hidden=true;},2500);};
    try{history.replaceState(null,'',u);}catch(e){}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,function(){prompt('Copy this link',u);});else prompt('Copy this link',u);
  });
})();

/* ---------- drawing helpers */
var NS='http://www.w3.org/2000/svg';
function S(tag,at,par,txt){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e;}
function stage(id,h){var host=document.getElementById(id);host.textContent='';var w=Math.max(280,host.clientWidth||600);
  var svg=S('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':host.getAttribute('data-label')||''},host);return {svg:svg,w:w,h:h,host:host};}
function css(v){return 'var(--'+v+')';}
function lin(d0,d1,r0,r1){return function(x){return r0+(x-d0)/(d1-d0)*(r1-r0);};}
function logs(d0,d1,r0,r1){var a=Math.log(d0),b=Math.log(d1);return function(x){return r0+(Math.log(Math.max(x,d0))-a)/(b-a)*(r1-r0);};}
var STRONG={};D.episodes.forEach(function(e){if(e.peak>=1.5)STRONG[e.y1]=e;});
/* older readings sit back: a year's strength on the page, from y0 (dimmest) to y1 (full) */
function fade(y,y0,y1,lo){lo=lo==null?.3:lo;var f=Math.max(0,Math.min(1,(y-y0)/(y1-y0)));return (lo+(1-lo)*f*f).toFixed(2);}
/* colour follows value: a poor reading to a strong one runs red, amber, green (the same three as the odds bars) */
function mixc(a,b,t){return 'color-mix(in oklab,var(--'+a+') '+Math.round((1-t)*100)+'%,var(--'+b+'))';}
function vcol(t){t=Math.max(0,Math.min(1,t));return t<.5?mixc('c-bad','c-mid',t*2):mixc('c-mid','c-good',(t-.5)*2);}
function tcol(x){return vcol(x<=10000?.3*x/10000:x<=50000?.3+.4*(x-10000)/40000:.7+.3*(x-50000)/50000);}
function scol(p){return tcol(p/100*X.cap_now);}
/* the mark for a year after a strong El Nino peaked */
function tri(g,cx,y){return S('path',{d:'M'+(cx-4)+','+(y-10)+'L'+(cx+4)+','+(y-10)+'L'+cx+','+(y-4)+'Z',fill:css('accent'),'pointer-events':'none'},g);}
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
  var st=stage('c-hist',300),w=st.w,svg=st.svg,L=44,Rm=8,T0=14,B=34;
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
    S('rect',{class:'barv',x:cx-bar/2,y:Y(0)-h,width:bar,height:h,rx:Math.min(3,bar/3),fill:tcol(by[y])},g);if(hot)tri(g,cx,Y(0)-h);
    S('rect',{x:x(y),y:T0,width:bw,height:300-B-T0,fill:'transparent'},g);
    if(narrow?(hot&&y!==1988&&y!==1992):(hot||y===1981))S('text',{x:cx,y:300-B+14,'text-anchor':'middle',class:hot?'lab':''},svg,bw<30?"'"+String(y).slice(2):y);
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
  else S('text',{x:x(2028),y:300-B+14,'text-anchor':'middle',class:'lab'},svg,bw<34?"'27 '28":'2027  2028');
  if(!narrow)S('text',{x:x(2026)+bw/2,y:Y(0)-6,'text-anchor':'middle'},svg,'?');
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
  h='<thead><tr><th>Fishery</th><th class="r">A year before squid</th><th class="r">Same year</th><th class="r">A year after squid</th></tr></thead><tbody>';
  X.corr.forEach(function(r){h+='<tr><td>'+NM[r.species]+'</td>'+cc(r['l-1'])+cc(r.l0)+cc(r.l1)+'</tr>';});
  $('#t-corr').innerHTML=h+'</tbody>';
  var oy={};X.other.forEach(function(o){oy[o.y]=o;});var by={};D.annual.forEach(function(a){by[a.y]=a.t;});
  h='<thead><tr><th>Year</th><th class="r">Squid</th><th class="r">Sardine</th><th class="r">Mackerel</th><th class="r">Anchovy</th></tr></thead><tbody>';
  [1983,1984,1998,2016,2024].forEach(function(y){var o=oy[y];h+='<tr><td>'+y+'</td><td class="r">'+tons(by[y])+'</td><td class="r">'+tons(o.sardine)+'</td><td class="r">'+tons(o.mackerel)+'</td><td class="r">'+tons(o.anchovy)+'</td></tr>';});
  $('#t-fall').innerHTML=h+'</tbody>';
  /* boats */
  var bt={};X.boats.forEach(function(b){bt[b.y]=b;});
  h='<thead><tr><th>Season</th><th class="r">Permit boats that landed</th><th class="r">Tons they landed</th><th class="r">Tons per boat</th><th class="r">Every boat with a landing</th></tr></thead><tbody>';
  [[1981,''],[1982,''],[1983,'wipe-out'],[1984,'wipe-out'],[1996,''],[1997,'wipe-out'],[1998,'wipe-out'],[1999,''],[2021,''],[2022,'']].forEach(function(a){var b=bt[a[0]];
    h+='<tr><td>'+a[0]+'–'+String(a[0]+1).slice(2)+(a[1]?' <span class="pill">'+a[1]+'</span>':'')+'</td><td class="r">'+b.pb+'</td><td class="r">'+tons(b.pt)+'</td><td class="r">'+b.per.toLocaleString('en-US')+'</td><td class="r dimc">'+b.boats+'</td></tr>';});
  $('#t-boats').innerHTML=h+'</tbody>';
}

/* ---------- 05: the rule on past years */
function drawHind(){
  var rowH=30,H=HEV.length*rowH+44,st=stage('c-hind',H),w=st.w,svg=st.svg,L=58,gap=22,half=(w-L-8-gap)/2;
  [0,1].forEach(function(col){
    var x0=L+col*(half+gap),Xl=logs(1,200,x0,x0+half);
    S('text',{x:x0,y:12,class:'lab'},svg,col?'second year':'year after the peak');
    [1,3,10,30,100].forEach(function(v){S('line',{x1:Xl(v),x2:Xl(v),y1:20,y2:H-22,class:v===100?'ax':'grid-l'},svg);S('text',{x:Xl(v),y:H-6,'text-anchor':'middle'},svg,v+'%');});
    HEV.forEach(function(e,i){
      var y=20+rowH*i+rowH/2,act=col?e.s2:e.s1,h=M.hindcast(e),mod=col?h.y2:h.y1,yr=col?e.y1+1:e.y1;
      if(!col)S('text',{x:4,y:y+4,class:'lab',opacity:fade(e.y1,1958,2024,.45)},svg,evName(e.y1));
      var miss=Math.max(act,mod)/Math.min(act,mod);
      var g=mk(svg,T(yr,'landed '+pct(act)+' of a good year then<br>the rule said '+pct(mod)+(col?(h.lingered?' (warm water lingered)':' (ocean cooled)'):' (collapse chance '+pc(h.types.collapse)+')')+(miss>2?'<br>off by '+miss.toFixed(1)+'×':'')),fade(e.y1,1958,2024,.45));
      S('line',{x1:Xl(act),x2:Xl(mod),y1:y,y2:y,stroke:css('dim'),'stroke-width':miss>2?3:1.5},g);
      S('circle',{class:'dot',cx:Xl(mod),cy:y,r:5,fill:css('panel'),stroke:css('dim'),'stroke-width':2},g);
      S('circle',{class:'dot',cx:Xl(act),cy:y,r:5.5,fill:scol(act),stroke:css('panel'),'stroke-width':2},g);
      S('rect',{x:x0,y:y-rowH/2,width:half,height:rowH,fill:'transparent'},g);
    });
  });
}
function eventsTable(){
  var h='<thead><tr><th>El Niño</th><th class="r">Peak warmth off Peru</th><th>La Niña</th><th class="r">Year after, share of a good year then</th><th class="r">In today’s tons</th><th class="r">Second year</th><th class="r">In today’s tons</th><th>N. Pacific next winter</th></tr></thead><tbody>';
  HEV.slice().reverse().forEach(function(e){
    h+='<tr><td>'+evName(e.y1)+'</td><td class="r">'+sgn(e.n12)+' °C</td><td class="'+e.timing+'">'+TLAB[e.timing]+'</td><td class="r">'+pct(e.s1)+'</td><td class="r">'+tons(e.s1/100*X.cap_now)+'</td><td class="r">'+pct(e.s2)+'</td><td class="r">'+tons(e.s2/100*X.cap_now)+'</td><td>'+(e.pdo_w>=0.25?'warm':'cool')+' ('+sgn(e.pdo_w)+')</td></tr>';});
  $('#t-events').innerHTML=h+'</tbody>';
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
    S('rect',{class:'barv',x:cx-bar/2,y:Y(r.t),width:bar,height:Math.max(1.5,Y(0)-Y(r.t)),rx:Math.min(3,bar/3),fill:tcol(r.t)},g);if(hot)tri(g,cx,Math.min(Y(r.t),Y(eq)));
    S('circle',{class:'dot',cx:cx,cy:Y(eq),r:Math.min(3.5,bw/2.4),fill:css('c-now'),stroke:css('panel'),'stroke-width':1},g);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    d+=(i?'L':'M')+cx.toFixed(1)+','+Y(eq).toFixed(1);
    if(r.y%10===0||r.y===1981)S('text',{x:cx,y:H-8,'text-anchor':'middle'},svg,bw<26?"'"+String(r.y).slice(2):r.y);
  });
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
    S('circle',{class:'dot',cx:Xh(p.x),cy:Yh(p.ly),r:5,fill:tcol(Math.exp(p.ly)),stroke:css(STRONG[p.y]?'accent':'panel'),'stroke-width':STRONG[p.y]?2.5:1.5},g);
    if(STRONG[p.y]||p.y===1984)S('text',{x:Xh(p.x)+8,y:Yh(p.ly)+4,'pointer-events':'none'},v2,"'"+String(p.y).slice(2));
  });
}

/* ---------- 07: each other fishery beside squid, every series as a share of its own best year so one scale fits all */
var OF={mode:'all',year:1998};
var ONM={squid:'Squid',lobster:'Spiny lobster','rock crab':'Rock crab',urchin:'Red urchin','sea cucumber':'Sea cucumber',sardine:'Sardine',anchovy:'Anchovy',mackerel:'Mackerel'};
var OKEYS=['lobster','rock crab','urchin','sea cucumber','sardine','anchovy','mackerel'];
var OTH=(function(){
  var by={};D.annual.forEach(function(a){by[a.y]=a.t;});
  var rows=X.other.map(function(o){var r={y:o.y,squid:by[o.y]};OKEYS.forEach(function(k){r[k]=o[k];});return r;}),mx={};
  ['squid'].concat(OKEYS).forEach(function(k){mx[k]=Math.max.apply(null,rows.map(function(r){return r[k]||0;}));});
  return {rows:rows,max:mx};
})();
function oshare(r,k){return 100*(r[k]||0)/OTH.max[k];}
function drawOtherAll(){
  var host=$('#c-other-all');host.textContent='';
  OKEYS.forEach(function(k,ix){
    var f=document.createElement('figure');f.className='fig';f.innerHTML='<h3>'+ONM[k]+'</h3><div id="c-of-'+ix+'" data-label="'+ONM[k]+' and squid landings, each as a share of its own best year, 1981 to 2024"></div>';host.appendChild(f);
  });
  OKEYS.forEach(function(k,ix){
    var H=150,st=stage('c-of-'+ix,H),w=st.w,svg=st.svg,L=34,Rm=6,T0=8,B=22,rows=OTH.rows,n=rows.length;
    var bw=(w-L-Rm)/n,Xc=function(i){return L+(i+.5)*bw;},Y=lin(0,100,H-B,T0);
    [0,50,100].forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v?'grid-l':'ax'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,v+'%');});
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
      if(r.y%10===0||i===0)S('text',{x:Xc(i),y:H-6,'text-anchor':'middle'},svg,"'"+String(r.y).slice(2));
    });
  });
}
function drawOtherYear(){
  var keys=['squid'].concat(OKEYS),rowH=30,H=keys.length*rowH+34,st=stage('c-other-year',H),w=st.w,svg=st.svg,L=w<520?96:118,Rm=74;
  var r=OTH.rows.filter(function(x){return x.y===OF.year;})[0],Xb=lin(0,100,L,w-Rm);
  [0,25,50,75,100].forEach(function(v){S('line',{x1:Xb(v),x2:Xb(v),y1:6,y2:H-24,class:v?'grid-l':'ax'},svg);S('text',{x:Xb(v),y:H-8,'text-anchor':'middle'},svg,v+'%');});
  keys.forEach(function(k,i){
    var y=10+i*rowH,sh=oshare(r,k),g=mk(svg,T(ONM[k]+', '+r.y,tons(r[k])+' tons<br>'+pct(sh)+' of its best year since 1981 ('+tons(OTH.max[k])+' tons)'),1);
    S('text',{x:L-8,y:y+rowH/2+2,'text-anchor':'end',class:'lab'},g,ONM[k]);
    S('rect',{class:'barv',x:L,y:y+4,width:Math.max(1.5,Xb(sh)-L),height:rowH-10,rx:3,fill:vcol(sh/100)},g);
    S('text',{x:Xb(sh)+6,y:y+rowH/2+2},g,tons(r[k])+' t');
    S('rect',{x:0,y:y,width:w,height:rowH,fill:'transparent'},g);
    if(k==='squid')S('line',{x1:0,x2:w,y1:y+rowH+1,y2:y+rowH+1,class:'ax'},svg);
  });
}
function drawOther(){
  var all=OF.mode==='all';
  $('#of-all').setAttribute('aria-pressed',all);$('#of-one').setAttribute('aria-pressed',!all);
  $('#of-yr').hidden=all;$('#c-other-all').hidden=!all;$('#c-other-year').hidden=all;$('#of-yout').textContent=OF.year;
  if(all)drawOtherAll();else drawOtherYear();
}
$('#of-all').addEventListener('click',function(){OF.mode='all';drawOther();});
$('#of-one').addEventListener('click',function(){OF.mode='one';drawOther();});
$('#of-year').addEventListener('input',function(e){OF.year=parseInt(e.target.value,10);OF.mode='one';drawOther();});

/* ---------- 08: surveys */
function bars(id,rows,o){
  var H=190,st=stage(id,H),w=st.w,svg=st.svg,L=34,Rm=6,T0=10,B=24;
  var y0=rows[0].y,y1=rows[rows.length-1].y,bw=(w-L-Rm)/(y1-y0+1),lo=Math.min(0,o.min),Y=lin(lo,o.max,H-B,T0),bar=Math.min(24,Math.max(2,bw-2));
  o.ticks.forEach(function(v){S('line',{x1:L,x2:w-Rm,y1:Y(v),y2:Y(v),class:v===0?'ax':'grid-l'},svg);S('text',{x:L-5,y:Y(v)+4,'text-anchor':'end'},svg,o.tf(v));});
  rows.forEach(function(r){
    var hot=!!STRONG[r.y],cx=L+(r.y-y0+.5)*bw,a=Y(Math.max(0,r.v)),b=Y(Math.min(0,r.v));
    var g=mk(svg,T(r.y,o.tip(r)),fade(r.y,y0,y1,.45));
    S('rect',{class:'barv',x:cx-bar/2,y:a,width:bar,height:Math.max(1.5,b-a),rx:Math.min(3,bar/3),fill:o.col(r)},g);if(hot)tri(g,cx,a);
    S('rect',{x:cx-bw/2,y:T0,width:bw,height:H-B-T0,fill:'transparent'},g);
    if(hot||r.y===y0||(r.y===y1&&!STRONG[r.y-1]))S('text',{x:cx,y:H-6,'text-anchor':'middle',class:hot?'lab':''},svg,"'"+String(r.y).slice(2));
  });
}
function drawSurveys(){
  bars('c-rreas',D.rreas,{min:-2,max:2.5,ticks:[-2,-1,0,1,2],tf:function(v){return sgn(v,0);},col:function(r){return vcol(.5+.5*r.v/2.2);},tip:function(r){return sgn(r.v,2)+' (relative catch rate; 0 is the long-run average)';}});
  bars('c-calcofi',D.calcofi.map(function(r){return {y:r.y,v:r.share,n:r.tows};}),{min:0,max:25,ticks:[0,5,10,15,20,25],tf:function(v){return v+'%';},col:function(r){return vcol(r.v/15);},tip:function(r){return r.v+'% of '+r.n+' tows held squid hatchlings';}});
}

/* ---------- everything that follows the dials */
var BASE=M.run(M.DEF);
function render(){
  var R=M.run(P),changed=false,k;
  for(k in M.DEF)if(P[k]!==M.DEF[k])changed=true;
  $('#r27').firstChild.nodeValue=tons(R.y27.p50);$('#r28').firstChild.nodeValue=tons(R.y28.p50);
  $('#r27s').innerHTML='8 in 10: <b>'+tons(R.y27.p10)+' to '+tons(R.y27.p90)+'</b><br>'+pct(R.y27.p50/P.good*100)+' of a good year';
  $('#r28s').innerHTML='8 in 10: <b>'+tons(R.y28.p10)+' to '+tons(R.y28.p90)+'</b><br>'+pct(R.y28.p50/P.good*100)+' of a good year';
  $('#r27w').textContent=changed?'Model: '+tons(BASE.y27.p50):'';$('#r28w').textContent=changed?'Model: '+tons(BASE.y28.p50):'';
  var mb=function(y){var b=y.under10,g=y.over50,m=Math.max(0,1-b-g);return '<span class="mbar"><i class="bad" style="flex:'+b+' 1 0"></i><i class="mid" style="flex:'+m+' 1 0"></i><i class="good" style="flex:'+g+' 1 0"></i></span>';};
  $('#mini').innerHTML='<span><em>California</em></span>'+[[2027,R.y27],[2028,R.y28]].map(function(a){
    return '<span data-tip="<b>'+a[0]+'</b><br>middle '+tons(a[1].p50)+' tons<br>8 in 10 between '+tons(a[1].p10)+' and '+tons(a[1].p90)+'<br>'+pc(a[1].under10)+' under 10,000, '+pc(a[1].over50)+' over 50,000"><em>'+a[0]+'</em><b>'+tons(a[1].p50)+'</b><small>'+tons(a[1].p10)+' to '+tons(a[1].p90)+'</small>'+mb(a[1])+'</span>';}).join('')+
    '<span><em>Oregon</em><b>'+tons(P.or27)+' · '+tons(P.or28)+'</b></span>';
  var o='';[[2027,R.y27],[2028,R.y28]].forEach(function(a){
    var b=a[1].under10,g=a[1].over50,m=Math.max(0,1-b-g),seg=function(c,v){return v<.005?'':'<i class="'+c+'" style="flex:'+v+' 1 0">'+(v>=.08?pc(v):'')+'</i>';};
    o+='<div class="orow"><span>'+a[0]+'</span><div class="obar" data-tip="<b>'+a[0]+'</b><br>'+pc(b)+' under 10,000 tons<br>'+pc(m)+' between<br>'+pc(g)+' over 50,000">'+seg('bad',b)+seg('mid',m)+seg('good',g)+'</div></div>';});
  $('#odds').innerHTML=o;
  var two=R.y28.under10>.15&&R.y28.over50>.15;
  $('#say').textContent='With these settings 2027 is a wipe-out '+pc(R.types.collapse)+' of the time, a poor year (around '+tons(P.good*P.szP/100)+' tons) '+pc(R.types.poor)+', and an ordinary one '+pc(R.types.mild)+'. '+
    (two?'2028 is close to one thing or the other: a second lost year ('+pc(R.y28.under10)+') or a catch back above 50,000 tons ('+pc(R.y28.over50)+'). The middle figure sits between the two and is the less useful number.':'2028 comes in above 50,000 tons '+pc(R.y28.over50)+' of the time and under 10,000 '+pc(R.y28.under10)+'.');
  $('#ror').textContent=tons(P.or27)+' · '+tons(P.or28);
  var usd=function(t){var d=t*2000*P.price;return d>=1e6?'$'+(d/1e6).toFixed(d>=2e7?0:1)+' million':'$'+Math.round(d/1e3)+',000';};
  $('#val').textContent='Dock value at $'+P.price.toFixed(2)+' a pound, on the middle estimates: about '+usd(R.y27.p50)+' in 2027 and '+usd(R.y28.p50)+' in 2028 for California. Both states: about '+tons(R.y27.p50+P.or27)+' tons in 2027 and '+tons(R.y28.p50+P.or28)+' in 2028.';
  for(k in outs){outs[k]();if(parseFloat(inputs[k].value)!==P[k])inputs[k].value=P[k];}
  drawHist(R);drawDist(R);
}
/* one redraw per frame; the timer is for a page whose frames are paused (a hidden pane) */
var pend=false;function sync(){save();if(pend)return;pend=true;var go=function(){if(!pend)return;pend=false;render();};requestAnimationFrame(go);setTimeout(go,80);}
function all(){render();drawSwing();drawMonths();drawHind();drawEffort();drawOther();drawSurveys();}
tables();eventsTable();all();
var rz=0,lastW=document.documentElement.clientWidth;
window.addEventListener('resize',function(){var w=document.documentElement.clientWidth;if(w===lastW)return;lastW=w;clearTimeout(rz);rz=setTimeout(all,120);});
})();
