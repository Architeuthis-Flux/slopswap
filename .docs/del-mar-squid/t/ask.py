W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
mock=r"""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});window.addEventListener('unhandledrejection',function(e){__err.push('rej '+String(e.reason&&e.reason.message||JSON.stringify(e.reason)));});
window.__sent=[];window.__content={version:0,data:null};
var chart={title:'Squid and lobster',kind:'line',x:[2000,2001,2002,2003],yLabel:'short tons',series:[{name:'Squid',values:[130000,94000,80000,49000]},{name:'Lobster',values:[350,330,null,340]}],note:'Lobster dips before squid peaks.',source:'This page'};
var Q=[
 {text:['Let me ','look.'],message:{content:[{type:'text',text:'Let me look.'},{type:'tool_use',id:'a',name:'get_page_data',input:{parts:['estimate','landings','other_fisheries','past_events','el_ninos','fleet','surveys']}}],stop_reason:'tool_use'}},
 {message:{content:[{type:'tool_use',id:'b',name:'show_chart',input:chart},{type:'tool_use',id:'c',name:'set_dials',input:{dials:{pC:100,pL:0,nope:5,szC:99}}}],stop_reason:'tool_use'}},
 {text:['Searching.'],message:{content:[{type:'text',text:'Searching.'},{type:'server_tool_use',id:'s1',name:'web_search',input:{query:'market squid landings 2026'}},{type:'web_search_tool_result',tool_use_id:'s1',content:[{type:'web_search_result',url:'https://wildlife.ca.gov/x',title:'CDFW <b>catch</b>'},{type:'web_search_result',url:'javascript:alert(1)',title:'bad'}]}],stop_reason:'pause_turn'}},
 {message:{content:[{type:'tool_use',id:'d',name:'read_page_notes',input:{}}],stop_reason:'tool_use'}},
 {publish:{version:1,data:{notes:[{title:'1992 <i>note</i>',text:'The fleet fished the north that year.\nSecond line.',panel:5,link:'https://example.org/a'}],charts:[chart],presets:[{name:'Dad',dials:{pC:90,pL:30},note:'his call'}]}},
  message:{content:[{type:'tool_use',id:'e',name:'publish_to_page',input:{summary:'adds a note'}}],stop_reason:'tool_use'},published:[{id:'e',ok:true,version:1}]},
 {text:['Done. See https://example.org/x. ','Say undo to take it back.'],message:{content:[{type:'text',text:'Done.'}],stop_reason:'end_turn'}},
 {status:429,body:{error:'full'}}
];
window.__askFetch=function(url,opt){
 function J(o,st){return Promise.resolve(new Response(JSON.stringify(o),{status:st||200,headers:{'Content-Type':'application/json'}}));}
 if(url.indexOf('/status')>0)return J({ready:true,version:'v1'});
 if(url.indexOf('/content')>0)return J(window.__content);
 window.__sent.push(JSON.parse(opt.body));var q=Q.shift();
 if(!q)return J({error:'failed'},500);if(q.status)return J(q.body,q.status);
 if(q.publish)window.__content=q.publish;
 var lines=[{type:'ping'}].concat((q.text||[]).map(function(t){return {type:'text',delta:t};}),[{type:'message',version:'v1',message:q.message,published:q.published}]).map(function(o){return JSON.stringify(o)+'\n';});
 var chunks=[lines.slice(0,2).join(''),lines.slice(2).join('')].map(function(t){return new TextEncoder().encode(t);}),i=0;
 return Promise.resolve({ok:true,status:200,body:{getReader:function(){return {read:function(){return Promise.resolve(i<chunks.length?{done:false,value:chunks[i++]}:{done:true});}};}}});
};</script>"""
rep=r"""<script>
setTimeout(function(){var R={};function q(s){return document.querySelectorAll(s).length;}
 R.opener=!document.querySelector('#ask-open').hidden;document.querySelector('#ask-open').click();
 setTimeout(function(){R.asking=document.documentElement.classList.contains('asking');
  document.querySelector('#ask-in').value='Chart squid against lobster and add my note';document.querySelector('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
  setTimeout(function(){try{
   R.sent=__sent.length;R.roles=__sent[__sent.length-1].messages.map(function(m){return m.role[0]+(Array.isArray(m.content)?m.content.map(function(b){return b.type.slice(0,6);}).join('+'):'txt');}).join(' ');
   var tr=__sent[1].messages[2].content[0];R.dataLen=tr.content.length;R.dataKeys=Object.keys(JSON.parse(tr.content));
   R.dial=__sent[2].messages[4].content.map(function(b){return String(b.content).slice(0,60);});
   R.pub=__sent[5].messages[__sent[5].messages.length-1].content[0].content;
   R.msgs={you:q('#ask-log .msg.you'),claude:q('#ask-log .msg.claude'),tool:[].map.call(document.querySelectorAll('#ask-log .msg.tool'),function(e){return e.textContent;}),chart:q('#ask-log figure svg'),chartMarks:q('#ask-log figure svg .mk'),src:q('#ask-log details a'),srcText:(document.querySelector('#ask-log details a')||{}).textContent,links:q('#ask-log .msg.claude a')};
   R.last=document.querySelector('#ask-log .msg.claude:last-of-type')?[].slice.call(document.querySelectorAll('#ask-log .msg.claude')).pop().textContent:'';
   R.readout=document.querySelector('#r27').firstChild.nodeValue+'/'+document.querySelector('#r28').firstChild.nodeValue;
   R.added={hidden:document.querySelector('#added').hidden,notes:q('#added-notes .anote'),noteHTML:document.querySelector('#added-notes .anote')?document.querySelector('#added-notes .anote').innerHTML.slice(0,160):'',charts:q('#added-charts svg'),preset:[].map.call(document.querySelectorAll('#presets .added'),function(e){return e.textContent;})};
   R.over=document.documentElement.scrollWidth-document.documentElement.clientWidth;
   document.querySelector('#ask-in').value='again';document.querySelector('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
   setTimeout(function(){R.capMsg=[].slice.call(document.querySelectorAll('#ask-log .msg.tool')).pop().textContent;R.err=__err;
    var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';},500);
  }catch(e){R.fail=String(e&&e.stack||e).slice(0,300);R.err=__err;R.sentN=__sent.length;R.log=document.querySelector('#ask-log').textContent.slice(-260);var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';}
  },2500);},300);},900);
</script>"""
s=s.replace("<head>","<head>"+mock,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:900px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>80){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
