# Views: a published view runs in its frame, gets the page's data, cannot reach into the page; a broken one says so; try_view reports.
import json
W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
doc=s[s.index("var VIEW_DOC=["):]; ex=doc[doc.index("'<div id=\"ctl\""):doc.index("'<\\/script>'].join")]
example="\n".join(eval(l.rstrip(",")) for l in ex.strip().split("\n"))+"\n</script>"
probe="""<p id="o">probe</p><script>
(async function(){var R={};
 try{R.parent=String(parent.document.title).slice(0,20);}catch(e){R.parent='blocked';}
 try{localStorage.setItem('a','1');R.store='open';}catch(e){R.store='blocked';}
 try{top.location.href='https://example.com/';R.top='tried';}catch(e){R.top='blocked';}
 var d=await squid.data(['coast','coast_map','coast_monthly','squid_in_water','estimate','all']);
 R.coast=d.coast.by_year.length;R.land=d.coast_map.land.length;R.ports=Object.keys(d.coast_map.ports).length;R.cm=Object.keys(d.coast_monthly.years).length;
 R.sdm=[d.squid_in_water.months.length,d.squid_in_water.cells.length,d.squid_in_water.values.length,d.squid_in_water.values[1000]];R.est=d.estimate.california_2027.middle;R.all=Object.keys(d.all.page).length;
 var e2=await squid.estimate({pC:100});R.est100=e2.california_2027.middle;var dn=await squid.dials();R.pC=dn.dials.pC;
 try{await squid.data('nonsense');}catch(e){R.bad=String(e.message).slice(0,40);}
 squid.on('dials',function(dl,es){R.moved=dl.pC;document.getElementById('o').textContent='moved '+dl.pC;squid.fail('TEST2:'+JSON.stringify(R));});
 squid.fail('TEST:'+JSON.stringify(R));
})();
</script>"""
broken="<p>before</p>\n<script>\nvar a=1;\nnotDefinedAnywhere.go();\n</script>"
content={"version":3,"at":"2026-12-01T21:00:00.000Z","summary":"views","data":{"notes":[],"charts":[],"presets":[],"views":[
  {"id":"coast-years","title":"The port areas through the years","panel":"upcoast","after":"c-up","about":"A test view.","code":example,"by":"Kevin","at":"2026-12-01T21:00:00.000Z"},
  {"id":"probe","title":"Probe","panel":"upcoast","code":probe},
  {"id":"broken","title":"Broken","panel":5,"code":broken},
  {"id":"loose","title":"Unpinned","code":"<p class='cap'>An unpinned view.</p>"}]},"log":[{"version":3,"at":"2026-12-01T21:00:00.000Z","summary":"views","by":"Kevin"}]}
draft="<div id='x' class='row'></div><svg id='s' width='200' height='60'><rect x='0' y='0' width='120' height='30' fill='red'/></svg><p class='cap'>Draft words here.</p><script>squid.pick('#x',[['a','Tons'],['b','Share']],function(){});</script>"
mock="""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});
try{localStorage.clear();}catch(e){}window.__sent=[];var __n=0;
window.__askFetch=function(url,opt){
 function J(o,st){return Promise.resolve(new Response(JSON.stringify(o),{status:st||200,headers:{'Content-Type':'application/json'}}));}
 if(url.indexOf('/status')>0)return J({ready:true,version:'v1'});
 if(url.indexOf('/content')>0)return J(%s);
 window.__sent.push(JSON.parse(opt.body));__n++;
 var msg=__n===1?{content:[{type:'tool_use',id:'t1',name:'try_view',input:{title:'Draft',code:%s}}],stop_reason:'tool_use'}:__n===2?{content:[{type:'tool_use',id:'t2',name:'try_view',input:{title:'Draft 2',code:%s}}],stop_reason:'tool_use'}:{content:[{type:'text',text:'Done.'}],stop_reason:'end_turn'};
 var lines=[{type:'message',version:'v1',message:msg}].map(function(o){return JSON.stringify(o)+'\\n';});
 var chunks=[new TextEncoder().encode(lines.join(''))],i=0;
 return Promise.resolve({ok:true,status:200,body:{getReader:function(){return {read:function(){return Promise.resolve(i<chunks.length?{done:false,value:chunks[i++]}:{done:true});}};}}});
};</script>""" % (json.dumps(content).replace("</","<\\/"),json.dumps(draft).replace("</","<\\/"),json.dumps(broken).replace("</","<\\/"))
rep="""<script>
setTimeout(function(){var R={},$=function(s){return document.querySelector(s);},root=document.documentElement;
 var done=function(){R.err=__err;var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';};
 try{
 [].forEach.call(document.querySelectorAll('.vcard'),function(c){if(c._vk)c._vk.start();});
 var cards=function(){return [].map.call(document.querySelectorAll('.panel .vcard'),function(c){var f=c.querySelector('iframe');return {id:c.getAttribute('data-view'),panel:(c.closest('.panel')||{}).id,frame:!!f,h:f?f.offsetHeight:0,err:(c.querySelector('.verr')||{}).textContent||'',foot:c.querySelector('.vfoot span').textContent.slice(0,60),prev:c.parentNode.previousElementSibling?(c.parentNode.previousElementSibling.id||c.parentNode.previousElementSibling.className):''};});};
 setTimeout(function(){try{
  R.cards=cards();R.sandbox=$('.vcard iframe').getAttribute('sandbox');R.addedShown=!$('#added').hidden;
  window.SquidPage.set({pC:91});
  setTimeout(function(){try{R.afterDial=cards().filter(function(c){return c.id==='probe';})[0].err;
   R.kit=window.SquidPage.data(['view_kit']).view_kit.length;R.views=window.SquidPage.data(['views']).views.views.map(function(v){return v.id+':'+v.lines_of_code;});R.one=Object.keys(window.SquidPage.data(['view:probe'])['view:probe']);
   R.outline=JSON.stringify(window.SquidPage.data(['coast_map','coast_monthly','squid_in_water','raw','all'])).length;R.point=(window.SquidPage.at($('.panel .vcard h3'))||{}).say;
   if(!window.matchMedia('(min-width:64rem)').matches)$('#ask-open').click();
   $('#ask-in').value='build it';$('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
   var n=0,t=setInterval(function(){n++;if(__sent.length>=3||n>150){clearInterval(t);try{
     var res=[];__sent.forEach(function(b){b.messages.forEach(function(m){if(Array.isArray(m.content))m.content.forEach(function(c){if(c.type==='tool_result'&&res.indexOf(c.content)<0)res.push(c.content);});});});
     R.trials=res;R.drafts=[].map.call(document.querySelectorAll('#ask-log .vcard'),function(c){return [c.className,!!c.querySelector('iframe'),(c.querySelector('.verr')||{}).textContent];});
     R.live=document.querySelectorAll('iframe').length;R.over=root.scrollWidth-root.clientWidth;
     var hb=document.querySelector('.panel .vcard[data-view=coast-years] .vfoot button');hb.click();R.hidden=[!!document.querySelector('.panel .vcard[data-view=coast-years] iframe'),hb.textContent,localStorage.getItem('squid-views-hidden')];hb.click();R.shown=!!document.querySelector('.panel .vcard[data-view=coast-years] iframe');
     }catch(e){R.fail='D '+String(e&&e.stack||e).slice(0,300);}done();}},200);
  }catch(e){R.fail='C '+String(e&&e.stack||e).slice(0,300);done();}},900);
 }catch(e){R.fail='B '+String(e&&e.stack||e).slice(0,300);done();}},3500);
 }catch(e){R.fail='A '+String(e&&e.stack||e).slice(0,300);done();}
},1300);
</script>"""
s=s.replace("<head>","<head>"+mock,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:5000px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>300){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
