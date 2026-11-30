/* The arithmetic, with no page in it, so it can be loaded and checked outside a browser.
   Every outcome is a lognormal spread around a share of a good year for today's fleet; a year is a weighted blend of outcomes.
   The dials are the values in DEF; what is not a dial is fixed from the tables on the page. */
var SquidModel=(function(){
  var DEF={good:105000,pC:70,pL:40,mildShare:17,szC:3.4,szP:40,szM:60,szR:100,szL:3,szS:63,or27:540,or28:500,price:0.6};
  var CAP=118000;                              // California season limit, short tons
  /* share of a good year, in percent: what each kind of year was, measured against what the fleet of its day could take */
  var SIZE={collapse:3.4,poor:40,mild:60,rebound:100,lost:3,ordinary:95,slow:63,aftermild:85};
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
  function comp(k,w,base,sz){return {k:k,w:w,med:base*(sz!=null?sz:SIZE[k])/100,sig:SIG[k]};}
  function mix27(ty,base,p){p=p||{};return [comp('collapse',ty.collapse,base,p.szC),comp('poor',ty.poor,base,p.szP),comp('mild',ty.mild,base,p.szM)];}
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
  return {DEF:DEF,CAP:CAP,SIZE:SIZE,SIG:SIG,LINGER:LINGER,TIMING:TIMING,rule:rule,felt:felt,lingerModel:lingerModel,types:types,mix27:mix27,mix28:mix28,
          cdf:cdf,quantile:quantile,dens:dens,summary:summary,run:run,hindcast:hindcast,clamp:clamp};
})();
if(typeof module!=='undefined')module.exports=SquidModel;
