# Everything Ask Claude can publish, drawn on the page: pinned notes, charts and tables, the model's settings, the three updates, the log; then taken back.
W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
catch=r"""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});window.addEventListener('unhandledrejection',function(e){__err.push('rej '+String(e.reason&&e.reason.message||JSON.stringify(e.reason)));});
window.__askFetch=function(url){return Promise.resolve(new Response(JSON.stringify(url.indexOf('/status')>0?{ready:true,version:'v1'}:{version:0,data:null}),{status:200,headers:{'Content-Type':'application/json'}}));};</script>"""
rep=r"""<script>
setTimeout(function(){var R={},SP=window.SquidPage,q=function(s){return document.querySelectorAll(s).length;},tx=function(s){var e=document.querySelector(s);return e?e.textContent:null;};
 function snap(){return {r27:document.querySelector('#r27').firstChild.nodeValue,r28:document.querySelector('#r28').firstChild.nodeValue,r27w:tx('#r27w'),amended:!document.querySelector('#amended').hidden,amendedText:(tx('#amended')||'').slice(0,420),
   sofar:tx('#sofar'),recsAdded:tx('#recs-added'),recBars:q('#c-recn svg rect'),orBars:q('#c-or svg rect'),pinned:[].map.call(document.querySelectorAll('.pinned'),function(e){var p=e.closest('.panel');return (p.id||(p.querySelector('.plate')||{}).textContent)+':'+e.querySelectorAll('.anote').length+'n/'+e.querySelectorAll('figure').length+'f';}),
   byl:[].map.call(document.querySelectorAll('.byl'),function(e){return e.textContent;}),presetTitle:(document.querySelector('#presets button.added')||{}).title,logWho:[].map.call(document.querySelectorAll('#added-log i.who'),function(e){return e.textContent;}),addedHidden:document.querySelector('#added').hidden,notes11:q('#added-notes .anote'),cards11:q('#added-charts figure'),tableRows:q('.atable tbody tr'),tableSvg:q('.atable svg'),log:[].map.call(document.querySelectorAll('#added-log li'),function(e){return e.textContent;}),logH:!document.querySelector('#added-log-h').hidden,
   presets:[].map.call(document.querySelectorAll('#presets button.added'),function(e){return e.textContent;}),caseNums:[].map.call(document.querySelectorAll('#presets .case small'),function(e){return e.textContent;}),tick:document.getElementById('tk-pC').style.left,
   side:[].map.call(document.querySelectorAll('#t-side tbody tr'),function(e){return e.cells[0].textContent+'='+e.cells[3].textContent;}).filter(function(t){return /Model|dials/.test(t);}),
   link:(function(){document.querySelector('#share').click;return 0;})(),est:(function(){var e=SP.estimate();return {d:e.model_defaults.pC,b:e.model_as_built.pC,c:e.model_changed_through_ask_claude&&e.model_changed_through_ask_claude.reason,now:e.dials_now.pC};})(),
   html:q('.pinned b i,.pinned script,#added script,#amended i,.atable i:not(.ln),.alog li b ~ b'),over:document.documentElement.scrollWidth-document.documentElement.clientWidth};}
 var chart={title:'Squid and lobster',kind:'line',x:[2000,2001,2002,2003],yLabel:'short tons',series:[{name:'Squid',values:[130000,94000,80000,49000]},{name:'Lobster',values:[350,330,null,340]}],note:'Lobster dips first.',source:'This page'};
 var C={version:7,at:'2026-12-02T18:00:00Z',summary:'x',log:[{version:7,at:'2026-12-02T18:00:00Z',by:'Sam',summary:'adds <b>hatchling</b> counts'},{version:6,at:'2026-12-01T20:00:00Z',summary:'changes the model'}],data:{
  notes:[{title:'1992 <i>note</i>',text:'The fleet fished the north that year.',panel:5,by:'Joe <b>x</b>',at:'2026-12-01T18:30:47Z'},{title:'Light boats',text:'Seen off Newport.',panel:'oregon'},{title:'Loose',text:'No section.'},{title:'Bad pin',text:'x',panel:'nowhere'}],
  charts:[{title:chart.title,kind:chart.kind,x:chart.x,yLabel:chart.yLabel,series:chart.series,note:chart.note,source:chart.source,panel:'northsouth'},chart],
  tables:[{by:'Sam',at:'2026-12-02T10:00:00Z',title:'Hatchlings <i>off</i> the coast',columns:[{name:'Year'},{name:'South',unit:'per 1,000 m3'},{name:'North',unit:'per 1,000 m3'}],rows:[[2019,1.2,0.4],[2020,3.4,0.1],[2021,2.2,null],[2022,5.1,1.9],[2023,0.6,2.2],[2024,0.3,0.8],[2025,0.25,0.2]],source:'Survey reports',note:'Low since 2023.',link:'https://example.org/s',panel:8},
          {title:'By month',columns:[{name:'Month'},{name:'Tons',unit:'short tons'}],rows:[['Oct',1200],['Nov',3400],['Dec',null]],source:'Fleet count'}],
  presets:[{name:'Dad',dials:{pC:90,pL:30},note:'his call',by:'Joe'}],
  model:{dials:{pC:85,good:90000,bogus:4,szC:999},reason:'Loads have been half the size since 2016.',by:'Joe',at:'2026-12-01T20:00:00Z'},
  updates:{season_so_far:{season:11250,through:'9 December 2026',source:'weekly count',by:'Sam'},landing_counts:[{y:2022,n:4100,t:70625},{y:2016,n:5,t:5},{y:2023,n:2500,t:40000}],oregon:[{y:2026,t:310},{y:1999,t:5},{y:2027,t:9}]}}};
 R.before=snap();
 SP.added(C);
 setTimeout(function(){R.with=snap();var e0=SP.estimate();R.dbg={now:e0.dials_now,def:e0.model_defaults};
  SP.set({pC:40},false);R.moved=snap().est;SP.added(C);R.kept=snap().est.now;       /* a reader off the model stays where they are */
  SP.set({},true);
  SP.added({version:8,at:'2026-12-03T00:00:00Z',log:[],data:{notes:[],charts:[],presets:[]}});
  setTimeout(function(){R.after=snap();R.same=JSON.stringify(R.after)===JSON.stringify(R.before);
   if(!R.same){R.diff=Object.keys(R.before).filter(function(k){return JSON.stringify(R.before[k])!==JSON.stringify(R.after[k]);});}
   SP.added(null);R.err=__err;
   var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';},400);
 },500);
},1200);
</script>"""
s=s.replace("<head>","<head>"+catch,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:6000px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>80){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
