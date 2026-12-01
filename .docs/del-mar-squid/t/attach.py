W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
mock=r"""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});window.addEventListener('unhandledrejection',function(e){__err.push('rej '+String(e.reason&&e.reason.message||JSON.stringify(e.reason)));});
window.__sent=[];
window.__askFetch=function(url,opt){
 function J(o,st){return Promise.resolve(new Response(JSON.stringify(o),{status:st||200,headers:{'Content-Type':'application/json'}}));}
 if(url.indexOf('/status')>0)return J({ready:true,version:'v1'});
 if(url.indexOf('/content')>0)return J({version:1,at:'2026-12-01T18:30:47.755Z',summary:'Adds two notes from a reader',data:{notes:[{title:'The fleet has not stood still since 2010',text:'From someone in the fishery: modernized. The page measures every year against 105,700 tons, so none of this is in the model.',panel:6},{title:'Fort Bragg landed squid in 2026',text:'About 400 tons. Its 2027 map can place no catch there.'},{title:'Another',text:'x'}],charts:[],presets:[]}});
 window.__sent.push(JSON.parse(opt.body));
 var lines=[{type:'text',delta:'Got it.'},{type:'message',version:'v1',message:{content:[{type:'text',text:'Got it.'}],stop_reason:'end_turn'}}].map(function(o){return JSON.stringify(o)+'\n';});
 var chunks=[new TextEncoder().encode(lines.join(''))],i=0;
 return Promise.resolve({ok:true,status:200,body:{getReader:function(){return {read:function(){return Promise.resolve(i<chunks.length?{done:false,value:chunks[i++]}:{done:true});}};}}});
};</script>"""
rep=r"""<script>
setTimeout(function(){var R={},q=function(s){return document.querySelectorAll(s).length;};
 R.live={hidden:document.querySelector('#added').hidden,notes11:q('#added-notes .anote'),pinned:[].map.call(document.querySelectorAll('.pinned'),function(e){return ((e.closest('.panel').querySelector('.plate')||{}).textContent||'')+':'+e.querySelectorAll('.anote').length;}),log:[].map.call(document.querySelectorAll('#added-log li'),function(e){return e.textContent;}),byl:[].map.call(document.querySelectorAll('.anote'),function(e){return ((e.closest('.panel').id||(e.closest('.panel').querySelector('.plate')||{}).textContent)+' :: '+e.querySelector('p').textContent.slice(0,58)+' :: '+[].map.call(e.querySelectorAll('.byl'),function(b){return b.textContent.slice(0,40);}).join(' / '));}),stale:/so none of this is in the model|can place no catch/.test([].map.call(document.querySelectorAll('.anote'),function(e){return e.textContent;}).join(' '))};
 document.querySelector('#ask-open').click();
 var wb=document.querySelector('#ask-who');R.whoBox=!!wb;wb.value='  Joe  <x> ';wb.dispatchEvent(new Event('change'));
 var fin=document.querySelector('#ask-file'),dt=new DataTransfer();
 dt.items.add(new File(['year,tons\n2022,70625\n2023,40000\n'],'landings.csv',{type:'text/csv'}));
 dt.items.add(new File([new Uint8Array([80,75,3,4,0,0,0,1])],'book.xlsx',{type:'application/vnd.ms-excel'}));
 dt.items.add(new File([new Uint8Array([1,0,0,2])],'odd.dat',{type:''}));
 dt.items.add(new File([new Array(160001).join('x')],'big.txt',{type:'text/plain'}));
 fin.files=dt.files;fin.dispatchEvent(new Event('change'));
 setTimeout(function(){
  R.chips=[].map.call(document.querySelectorAll('#ask-files .chip'),function(e){return e.textContent;});R.chipsShown=!document.querySelector('#ask-files').hidden;
  R.notes1=[].map.call(document.querySelectorAll('#ask-log .msg.tool'),function(e){return e.textContent.slice(0,70);});
  document.querySelector('#ask-files .chip:last-child button').click();          /* drop big.txt */
  R.chips2=q('#ask-files .chip');
  document.querySelector('#ask-in').value='Add these landing counts';document.querySelector('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
  setTimeout(function(){try{
   var c=__sent[0].messages[0].content;R.blocks=c.map(function(b){return b.type+':'+b.text.slice(0,60).replace(/\n/g,'|');});R.who=[__sent[0].who,localStorage.getItem('squid-ask-who')];
   R.after={chips:q('#ask-files .chip'),hidden:document.querySelector('#ask-files').hidden,you:q('#ask-log .msg.you'),att:[].map.call(document.querySelectorAll('#ask-log .msg.tool'),function(e){return e.textContent.slice(0,40);}).filter(function(t){return /^Attached/.test(t);})};
   document.querySelector('#ask-in').value='plain';document.querySelector('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
   setTimeout(function(){R.second=typeof __sent[1].messages[2].content;R.secondText=__sent[1].messages[2].content;R.who2=__sent[1].who;R.over=document.documentElement.scrollWidth-document.documentElement.clientWidth;R.err=__err;
    var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';},500);
  }catch(e){R.fail=String(e&&e.stack||e).slice(0,300);R.err=__err;var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';}
  },600);
 },500);
},1000);
</script>"""
s=s.replace("<head>","<head>"+mock,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:900px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>80){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
