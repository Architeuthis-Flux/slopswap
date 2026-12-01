/* The kit every view gets: a global called squid. It talks to the page that holds the frame (data, dials, size, errors)
   and carries a few drawing helpers in the page's own look. Kept free of line comments: build.py puts it on one line,
   so that an error's line number counts from the first line of the view's own code. */
(function(){
'use strict';
var up=window.parent,seq=0,wait={},subs={dials:[],visible:[],resize:[]},vis=true,NS='http://www.w3.org/2000/svg',cache={};
function post(m){m.squid=1;try{up.postMessage(m,'*');}catch(e){}}
function fail(x){post({t:'error',msg:String(x&&x.message||x).slice(0,400)});}
function size(){return Math.ceil(document.documentElement.getBoundingClientRect().height);}
var OFF=window.__sqOff||0;window.addEventListener('error',function(e){fail((e.message||'Script error')+(e.lineno>OFF?' (line '+(e.lineno-OFF)+' of the view)':''));});
window.addEventListener('unhandledrejection',function(e){fail(e.reason);});
window.addEventListener('message',function(e){if(e.source!==up)return;var m=e.data||{};
  if(m.t==='data'){var w=wait[m.id];if(w){delete wait[m.id];if(m.error)w[1](new Error(m.error));else w[0](m.data);}}
  else if(m.t==='dials')subs.dials.forEach(function(f){try{f(m.dials,m.estimate);}catch(x){fail(x);}});
  else if(m.t==='visible'){vis=!!m.on;subs.visible.forEach(function(f){try{f(vis);}catch(x){fail(x);}});}
  else if(m.t==='report')post({t:'report',id:m.id,text:(document.body.innerText||'').replace(/\s+/g,' ').trim().slice(0,900),marks:document.querySelectorAll('svg *,canvas,img').length,
    controls:document.querySelectorAll('button,input,select').length,wider_than_frame_by:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),width:document.documentElement.clientWidth,height:size()});
});
function ask(t,o){return new Promise(function(res,rej){var id=++seq;wait[id]=[res,rej];o=o||{};o.t=t;o.id=id;post(o);});}
function set(e,at){for(var k in at||{}){var v=at[k];if(v==null||v===false)continue;
  if(k==='text')e.textContent=v;else if(k==='style'&&typeof v==='object'){for(var s in v)e.style.setProperty(s,v[s]);}
  else if(k.slice(0,2)==='on'&&typeof v==='function')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}return e;}
function add(e,kids){[].concat(kids==null?[]:kids).forEach(function(c){if(c!=null)e.appendChild(typeof c==='object'?c:document.createTextNode(String(c)));});return e;}
function el(tag,at,kids){return add(set(document.createElement(tag),at),kids);}
function svg(tag,at,par){var e=set(document.createElementNS(NS,tag),at);if(par)par.appendChild(e);return e;}
function host(h){return typeof h==='string'?document.querySelector(h):h||document.body;}
var HUE={h1:[210,166,84],h2:[106,155,220],h3:[69,179,154],h4:[220,127,138],h5:[164,147,220],h6:[174,187,98],bad:[217,95,114],mid:[189,147,47],good:[59,174,147],record:[100,144,220],ink:[232,228,220],warm:[240,118,60]},PANEL=[29,35,45];
function rgb(t,hue){t=Math.max(0,Math.min(1,+t||0));var c=HUE[hue]||HUE.h2,k=.2+.8*t;return [0,1,2].map(function(i){return Math.round(PANEL[i]+(c[i]-PANEL[i])*k);});}
function shade(t,hue){return 'rgb('+rgb(t,hue).join(',')+')';}
function fmt(n,d){return n==null||!isFinite(n)?'–':(+n).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});}
function csv(text){var rows=[],row=[],cell='',q=false,i,c;for(i=0;i<text.length;i++){c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}
  else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';if(row.length>1||row[0]!=='')rows.push(row);row=[];}else cell+=c;}
  if(cell!==''||row.length){row.push(cell);rows.push(row);}return rows;}
function get(url,as){return fetch(url,{credentials:'omit'}).then(function(r){if(!r.ok)throw new Error('The address answered '+r.status+': '+url.slice(0,120));return as==='json'?r.json():r.text().then(function(t){return as==='csv'?csv(t):t;});},
  function(){throw new Error('Could not read '+url.slice(0,120)+'. The site may not let other pages read it; try squid.jsonp if it offers a callback, or bring the numbers onto the page.');});}
function jsonp(url,param){return new Promise(function(res,rej){var name='__sq'+(++seq),s=document.createElement('script'),t=setTimeout(function(){done();rej(new Error('No answer from '+url.slice(0,120)));},30000);
  function done(){clearTimeout(t);try{delete window[name];}catch(e){window[name]=undefined;}s.remove();}
  window[name]=function(d){done();res(d);};s.onerror=function(){done();rej(new Error('Could not load '+url.slice(0,120)));};
  s.src=url+(url.indexOf('?')<0?'?':'&')+(param||'callback')+'='+name;document.head.appendChild(s);});}
var tipEl=null;
function tip(node,text){function show(e){if(!tipEl){tipEl=el('div',{class:'tip'});document.body.appendChild(tipEl);}var t=typeof text==='function'?text(e):text;if(t==null||t===''){hide();return;}
    tipEl.textContent=String(t);tipEl.hidden=false;var w=document.documentElement.clientWidth,r=tipEl.getBoundingClientRect(),x=(e.clientX||0)+12,y=(e.clientY||0)+14;
    if(x+r.width>w-4)x=Math.max(4,(e.clientX||0)-r.width-10);tipEl.style.left=x+'px';tipEl.style.top=Math.max(4,y)+'px';}
  function hide(){if(tipEl)tipEl.hidden=true;}
  node.addEventListener('pointermove',show);node.addEventListener('pointerdown',show);node.addEventListener('pointerleave',hide);return node;}
function pick(h,options,onPick,current){var box=el('div',{class:'pick',role:'group'}),val=current==null?options[0][0]:current,btns=[];
  options.forEach(function(o){var b=el('button',{type:'button','aria-pressed':String(o[0]===val),text:o[1],onclick:function(){setv(o[0],true);}});b._v=o[0];btns.push(b);box.appendChild(b);});
  function setv(v,tell){val=v;btns.forEach(function(b){b.setAttribute('aria-pressed',String(b._v===v));});if(tell&&onPick)onPick(v);}
  host(h).appendChild(box);return {el:box,value:function(){return val;},set:function(v){setv(v,false);}};}
function player(h,o){o=o||{};var n=o.n||1,i=Math.max(0,Math.min(n-1,o.start||0)),timer=null,ms=o.ms||800,
    btn=el('button',{type:'button',text:'Play','aria-pressed':'false'}),rng=el('input',{type:'range',min:0,max:n-1,step:1,value:i,'aria-label':o.name||'Step'}),out=el('output'),box=el('div',{class:'player'},[btn,rng,out]);
  function draw(){rng.value=i;out.textContent=o.label?o.label(i):String(i+1);try{if(o.onFrame)o.onFrame(i);}catch(x){fail(x);}}
  function stop(){if(timer){clearInterval(timer);timer=null;}btn.textContent='Play';btn.setAttribute('aria-pressed','false');}
  function play(){if(timer)return;if(i>=n-1&&!o.loop)i=-1;btn.textContent='Stop';btn.setAttribute('aria-pressed','true');
    timer=setInterval(function(){if(!vis)return;if(i>=n-1){if(o.loop===false){stop();return;}i=-1;}i++;draw();},ms);}
  btn.addEventListener('click',function(){if(timer)stop();else play();});rng.addEventListener('input',function(){stop();i=+rng.value;draw();});
  host(h).appendChild(box);draw();return {el:box,go:function(k){i=Math.max(0,Math.min(n-1,k));draw();},play:play,stop:stop,index:function(){return i;},count:function(k){n=k;rng.max=n-1;if(i>n-1)i=n-1;draw();}};}
function key(h,o){o=o||{};var bar=el('i');bar.style.background='linear-gradient(90deg,'+shade(0,o.hue)+','+shade(.5,o.hue)+','+shade(1,o.hue)+')';
  var box=el('div',{class:'key'},[el('span',{text:o.min==null?'0':String(o.min)}),bar,el('span',{text:o.max==null?'':String(o.max)}),o.label?el('span',{text:o.label}):null]);host(h).appendChild(box);return box;}
function data(part){var many=Array.isArray(part),k=many?null:part;if(k&&cache[k])return cache[k];
  var p=ask('get',{parts:[].concat(part)}).then(function(d){return many?d:d[part];});if(k)cache[k]=p;p.catch(function(){delete cache[k];});return p;}
/* the west coast as a base map: land, the state lines, and x(lon), y(lat) to place anything on it */
function map(h,o){o=o||{};return data('coast_map').then(function(G){
  var hs=host(h),lon=o.lon||G.lon,lat=o.lat||G.lat,W=Math.max(200,Math.min(o.maxWidth||440,hs.clientWidth||document.documentElement.clientWidth||320)),kx=Math.cos((lat[0]+lat[1])/2*Math.PI/180),
    H=Math.round(W*(lat[1]-lat[0])/((lon[1]-lon[0])*kx)),s=svg('svg',{viewBox:'0 0 '+W+' '+H,width:W,height:H,role:'img','aria-label':o.label||'Map of the coast'}),
    x=function(lo){return (lo-lon[0])/(lon[1]-lon[0])*W;},y=function(la){return (lat[1]-la)/(lat[1]-lat[0])*H;};
  s.style.overflow='hidden';var under=svg('g',{},s),land=svg('g',{},s),over=svg('g',{},s);
  G.land.forEach(function(r){var d='';for(var i=0;i<r.length;i+=2)d+=(i?'L':'M')+x(r[i]).toFixed(1)+','+y(r[i+1]).toFixed(1);svg('path',{d:d+'Z',class:'land'},land);});
  if(o.lines!==false)G.lines.forEach(function(l){if(l.lat<lat[0]||l.lat>lat[1])return;svg('line',{x1:x(-124.4),x2:W,y1:y(l.lat),y2:y(l.lat),class:'stateline'},land);
    svg('text',{x:W-6,y:y(l.lat)-5,'text-anchor':'end',text:l.above},land);if(l.below)svg('text',{x:W-6,y:y(l.lat)+14,'text-anchor':'end',text:l.below},land);});
  hs.appendChild(s);return {svg:s,under:under,land:land,over:over,x:x,y:y,w:W,h:H,lon:lon,lat:lat,ports:G.ports,order:G.order};});}
/* a grid of values over the sea, drawn smooth under the land. grid: {lat0, lon0, dlat, dlon, ny, nx} with row 0 the southernmost */
function heat(m,grid,o){o=o||{};var c=document.createElement('canvas'),big=document.createElement('canvas'),k=o.scale||6;c.width=grid.nx;c.height=grid.ny;big.width=grid.nx*k;big.height=grid.ny*k;
  var g=c.getContext('2d'),gb=big.getContext('2d'),im=g.createImageData(grid.nx,grid.ny),
    img=svg('image',{x:m.x(grid.lon0-grid.dlon/2),y:m.y(grid.lat0+(grid.ny-.5)*grid.dlat),width:m.x(grid.lon0+(grid.nx-.5)*grid.dlon)-m.x(grid.lon0-grid.dlon/2),
      height:m.y(grid.lat0-grid.dlat/2)-m.y(grid.lat0+(grid.ny-.5)*grid.dlat),preserveAspectRatio:'none'},m.under);
  function paint(v,max){max=max||o.max||1;var hue=HUE[o.hue]||HUE.h1,lo=o.floor==null?.02:o.floor;
    for(var r=0;r<grid.ny;r++)for(var q=0;q<grid.nx;q++){var val=v[(grid.ny-1-r)*grid.nx+q],p=(r*grid.nx+q)*4,t=val==null||val!==val||val<0?0:Math.min(1,val/max);
      im.data[p]=hue[0];im.data[p+1]=hue[1];im.data[p+2]=hue[2];im.data[p+3]=t<=lo?0:Math.round(255*Math.min(1,.12+.88*Math.pow(t,o.gamma||.8)));}
    g.putImageData(im,0,0);gb.clearRect(0,0,big.width,big.height);gb.imageSmoothingEnabled=o.smooth!==false;gb.imageSmoothingQuality='high';gb.drawImage(c,0,0,big.width,big.height);
    img.setAttribute('href',big.toDataURL());}
  return {el:img,paint:paint};}
window.squid={data:data,estimate:function(d){return ask('estimate',{dials:d||null});},dials:function(){return ask('dials');},
  on:function(what,fn){if(subs[what])subs[what].push(fn);return window.squid;},visible:function(){return vis;},
  el:el,svg:svg,fmt:fmt,shade:shade,rgb:rgb,csv:csv,get:get,jsonp:jsonp,tip:tip,pick:pick,player:player,key:key,map:map,heat:heat,
  width:function(){return document.documentElement.clientWidth;},fail:fail};
var rt=0;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){subs.resize.forEach(function(f){try{f(document.documentElement.clientWidth);}catch(x){fail(x);}});},150);});
if(window.ResizeObserver)new ResizeObserver(function(){post({t:'size',h:size()});}).observe(document.documentElement);
var mt=0;if(window.MutationObserver)new MutationObserver(function(){clearTimeout(mt);mt=setTimeout(function(){post({t:'size',h:size()});},60);}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
window.addEventListener('load',function(){post({t:'size',h:size()});post({t:'ready'});});
})();
