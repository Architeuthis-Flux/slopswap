/* The arithmetic, with no page in it, so it can be loaded and checked outside a browser.
   Every outcome is a lognormal spread around a share of a good year for today's fleet; a year is a weighted blend of outcomes.
   The dials are the values in DEF; what is not a dial is fixed from the tables on the page. */
var SquidModel=(function(){
  /* Since 25 Dec 2026 the settings are fitted, not judged (night/forecaster.py, D.fore on the page). pC, szC and sgC are the forecaster's curve for 2027:
     a wipe-out 97 times in 100, 3% of a good year in the middle, spread 0.75. szR and pL are what followed the 12 strong El Nino falls on record:
     the second year ran at 1.3 times the fleet's level (about 83,000 tons now), and the grounds were still hot a fall later after 2 of the 12. */
  var DEF={good:112000,pC:97,pL:25,mildShare:17,szC:3,szP:40,szM:57,szR:75,szL:3,szS:61,nR:50,sgC:0.75};
  var CAP=118000;                              // California season limit, short tons
  /* share of a good year, in percent: what each kind of year was, measured against what the fleet of its day could take.
     Since 1 Dec 2026 the fleet's line steps up at 2010 (Joe: the fleet modernized), so the years of today's fleet (2017, 2024, 2025)
     are smaller shares of a bigger good year and come to the same tons. A wipe-out stays what the old fleets landed (3.4) in this
     table, which is the rule run on past years; the dial (DEF.szC) is the forecaster's: about 5% of the fleet's recent level, 3% of a good year. */
  var SIZE={collapse:3.4,poor:40,mild:57,rebound:100,lost:3,ordinary:95,slow:61,aftermild:78};
  var SIG={collapse:.45,poor:.35,mild:.25,rebound:.25,lost:.6,ordinary:.25,slow:.3,aftermild:.25};
  var LINGER={t1:1/9,t2:3/6,t3:3/5};           // strong El Ninos whose next winter stayed PDO-warm, by when La Nina came
  var TIMING={t1:.30,t2:.50,t3:.20};           // the model's odds for when La Nina comes
  function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
  function logistic(x){return 1/(1+Math.exp(-x));}
  function rule(n12){return logistic((n12-2.3)/0.3);}      // chance of a collapse from peak-winter Nino 1+2 alone
  function felt(n12){return logistic((n12-0.6)/0.25);}     // chance the coast felt the El Nino at all
  function lingerModel(){var s=0;for(var t in TIMING)s+=TIMING[t]*LINGER[t];return s;}
  function phi(z){
    var t=1/(1+0.2316419*Math.abs(z)),d=0.3989422804*Math.exp(-z*z/2);
    var p=d*t*(0.31938153+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
    return z>0?1-p:p;
  }
  function types(p){var c=clamp(p.pC,0,100)/100,m=clamp(p.mildShare,0,100)/100;return {collapse:c,poor:(1-c)*(1-m),mild:(1-c)*m};}
  /* p, when given, carries the dialled sizes; without it the fixed table is used (the rule on past years) */
  function comp(k,w,base,sz,sg){return {k:k,w:w,med:base*(sz!=null?sz:SIZE[k])/100,sig:sg!=null?sg:SIG[k]};}
  function mix27(ty,base,p){p=p||{};return [comp('collapse',ty.collapse,base,p.szC,p.sgC),comp('poor',ty.poor,base,p.szP),comp('mild',ty.mild,base,p.szM)];}
  function mix28(ty,L,base,p){p=p||{};return [comp('lost',ty.collapse*L,base,p.szL),comp('rebound',ty.collapse*(1-L),base,p.szR),comp('slow',ty.poor*L,base,p.szS),
                                    comp('ordinary',ty.poor*(1-L),base),comp('aftermild',ty.mild,base)];}
  function cdf(mix,x,cap){
    if(cap!=null&&x>=cap)return 1; if(x<=0)return 0;
    var s=0,lx=Math.log(x);for(var i=0;i<mix.length;i++)if(mix[i].w>0)s+=mix[i].w*phi((lx-Math.log(mix[i].med))/mix[i].sig);
    return s;
  }
  function quantile(mix,q,cap){
    var hi=Math.log(cap!=null?cap:1e9),lo=Math.log(1e-3);
    if(cap!=null&&cdf(mix,cap*0.999999,null)<q)return cap;
    for(var i=0;i<60;i++){var m=(lo+hi)/2;if(cdf(mix,Math.exp(m),null)<q)lo=m;else hi=m;}
    return Math.exp((lo+hi)/2);
  }
  function dens(mix,lx){var s=0;for(var i=0;i<mix.length;i++){var c=mix[i];if(c.w>0){var z=(lx-Math.log(c.med))/c.sig;s+=c.w*Math.exp(-z*z/2)/c.sig;}}return s*0.3989422804;}
  function summary(mix,cap){
    return {p10:quantile(mix,.1,cap),p25:quantile(mix,.25,cap),p50:quantile(mix,.5,cap),p75:quantile(mix,.75,cap),p90:quantile(mix,.9,cap),
            under10:cdf(mix,10000,cap),over50:1-cdf(mix,50000,cap)};
  }
  function run(p){
    var ty=types(p),L=clamp(p.pL,0,100)/100,a=mix27(ty,p.good,p),b=mix28(ty,L,p.good,p);
    return {types:ty,linger:L,mix27:a,mix28:b,y27:summary(a,CAP),y28:summary(b,CAP)};
  }
  /* the warm-water rule run on a past El Nino: e has n12 (peak-winter Nino 1+2) and pdo_w (PDO the winter after).
     Answers are shares of a good year for that era, in percent. */
  function hindcast(e){
    var c=rule(e.n12),non=1-c,hit=non*felt(e.n12),m=DEF.mildShare/100;
    var ty={collapse:c,poor:hit*(1-m),mild:hit*m+non*(1-felt(e.n12))};
    var L=(e.pdo_w!=null&&e.pdo_w>=0.25)?1:0,cap=CAP/DEF.good*100;
    return {y1:quantile(mix27(ty,100),.5,cap),y2:quantile(mix28(ty,L,100),.5,cap),types:ty,lingered:L===1};
  }
  /* ---- Where it lands. Each kind of year carries the split of a year that went that way: of each California ton, how much
     crossed the dock north of Point Conception (G.<guide>.north). A wipe-out has two guides: 1983-84, when what was left was in
     the north, and 1998, when nothing was; p.nR is the chance of the first.
     Oregon follows a rule fitted to its directed fishery (G.orfit, 2016-2025): tons = a + b x (the north's share of California's
     catch), give or take the rule's own miss, never below nothing. The rule was learned in years when California landed at
     least G.orfit.floor tons; in a smaller year the figure is scaled down in step. */
  var GUIDE27={collapseN:'w83',collapseS:'w98',poor:'p16',mild:'o24'},GUIDE28={lost:'l84',rebound:'ord',slow:'s17',ordinary:'ord',aftermild:'a25'};
  function parts(year,p,G){
    var r=run(p),o=[],nR=clamp(p.nR==null?DEF.nR:p.nR,0,100)/100;
    if(year===2027)r.mix27.forEach(function(c){
      if(c.k==='collapse'){o.push({k:c.k,g:'w83',w:c.w*nR,med:c.med,sig:c.sig,sh:G.w83.north});o.push({k:c.k,g:'w98',w:c.w*(1-nR),med:c.med,sig:c.sig,sh:G.w98.north});}
      else o.push({k:c.k,g:GUIDE27[c.k],w:c.w,med:c.med,sig:c.sig,sh:G[GUIDE27[c.k]].north});});
    else r.mix28.forEach(function(c){o.push({k:c.k,g:GUIDE28[c.k],w:c.w,med:c.med,sig:c.sig,sh:G[GUIDE28[c.k]].north});});
    return o;
  }
  function cdf1(c,x){return x>=CAP?1:x<=0?0:phi((Math.log(x)-Math.log(c.med))/c.sig);}
  /* the rule's miss, taken as bell-shaped with the spread of its ten misses (G.orfit.sd), cut into 41 equally likely steps */
  var ZN=(function(){var z=[];for(var j=0;j<41;j++){var q=(j+.5)/41,lo=-6,hi=6;for(var i=0;i<50;i++){var m=(lo+hi)/2;if(phi(m)<q)lo=m;else hi=m;}z.push((lo+hi)/2);}return z;})();
  function orLine(G,sh){return Math.max(0,G.orfit.a+G.orfit.b*sh);}
  function orLevels(G,sh){var f=G.orfit;return ZN.map(function(z){return Math.max(0,f.a+f.b*sh+z*f.sd);});}
  /* chance the region lands x tons or less, for one kind of year */
  function regCdf(c,G,what,x){
    if(what==='ca')return cdf1(c,x);
    if(what==='north')return c.sh>0?cdf1(c,x/c.sh):1;
    if(what==='south')return c.sh<1?cdf1(c,x/(1-c.sh)):1;
    var T=G.orfit.floor,L=orLevels(G,c.sh),s=0;
    for(var j=0;j<L.length;j++){
      if(what==='oregon')s+=L[j]<=x?1:cdf1(c,x*T/L[j]);
      else s+=x<=T+L[j]?cdf1(c,x/(1+L[j]/T)):cdf1(c,x-L[j]);      // both states: California plus Oregon
    }
    return s/L.length;
  }
  function regQ(ps,G,what,q){
    var F=function(x){var s=0;for(var i=0;i<ps.length;i++)if(ps[i].w>0)s+=ps[i].w*regCdf(ps[i],G,what,x);return s;};
    if(F(0.5)>=q)return 0;
    var lo=0,hi=CAP*1.2;for(var i=0;i<60;i++){var m=(lo+hi)/2;if(F(m)<q)lo=m;else hi=m;}
    return (lo+hi)/2;
  }
  function regions(p,G){
    var out={};[2027,2028].forEach(function(y){
      var ps=parts(y,p,G),o={parts:ps.map(function(c){var one=[{k:c.k,g:c.g,w:1,med:c.med,sig:c.sig,sh:c.sh}],ca=Math.min(c.med,CAP);
        return {k:c.k,g:c.g,w:c.w,sh:c.sh,ca:ca,north:ca*c.sh,south:ca*(1-c.sh),rule:orLine(G,c.sh)*Math.min(1,ca/G.orfit.floor),oregon:regQ(one,G,'oregon',.5)};})};
      ['north','south','oregon','both'].forEach(function(k){o[k]={p10:regQ(ps,G,k,.1),p25:regQ(ps,G,k,.25),p50:regQ(ps,G,k,.5),p75:regQ(ps,G,k,.75),p90:regQ(ps,G,k,.9)};});
      out['y'+String(y).slice(2)]=o;});
    return out;
  }
  return {DEF:DEF,CAP:CAP,SIZE:SIZE,SIG:SIG,LINGER:LINGER,TIMING:TIMING,rule:rule,felt:felt,lingerModel:lingerModel,types:types,mix27:mix27,mix28:mix28,
          cdf:cdf,quantile:quantile,dens:dens,summary:summary,run:run,hindcast:hindcast,clamp:clamp,regions:regions,regParts:parts,regCdf:regCdf,regQ:regQ,orLevels:orLevels,orLine:orLine,GUIDE27:GUIDE27,GUIDE28:GUIDE28};
})();
if(typeof module!=='undefined')module.exports=SquidModel;
