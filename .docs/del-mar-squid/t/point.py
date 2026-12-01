# Point at something: what each kind of thing resolves to, the whole flow into a message, and that the page's own controls stand still meanwhile.
W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
mock=r"""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});window.addEventListener('unhandledrejection',function(e){__err.push('rej '+String(e.reason&&e.reason.message||JSON.stringify(e.reason)));});
try{localStorage.clear();}catch(e){}window.__sent=[];
window.__askFetch=function(url,opt){
 function J(o,st){return Promise.resolve(new Response(JSON.stringify(o),{status:st||200,headers:{'Content-Type':'application/json'}}));}
 if(url.indexOf('/status')>0)return J({ready:true,version:'v1'});
 if(url.indexOf('/content')>0)return J({version:0,data:null});
 window.__sent.push(JSON.parse(opt.body));
 var lines=[{type:'text',delta:'Got it.'},{type:'message',version:'v1',message:{content:[{type:'text',text:'Got it.'}],stop_reason:'end_turn'}}].map(function(o){return JSON.stringify(o)+'\n';});
 var chunks=[new TextEncoder().encode(lines.join(''))],i=0;
 return Promise.resolve({ok:true,status:200,body:{getReader:function(){return {read:function(){return Promise.resolve(i<chunks.length?{done:false,value:chunks[i++]}:{done:true});}};}}});
};</script>"""
rep=r"""<script>
setTimeout(function(){var R={},SP=window.SquidPage,$=function(s){return document.querySelector(s);},q=function(s){return document.querySelectorAll(s).length;},root=document.documentElement;
 var done=function(){R.err=__err;var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';};
 try{
 var at=function(sel){var e=$(sel);if(!e)return 'NO '+sel;var t=SP.at(e);return t?t.label+' || under: '+t.under+' || part: '+(t.part||'')+' || '+t.say.slice(0,150):'null';};
 R.at={dial:at('#d-pC'),dialFolded:at('#d-szC'),button:at('#presets button'),card:at('#r27'),chart:at('#c-coast svg'),pace:at('#c-pace'),map:at('#sm-ca'),tableRow:at('#t-side tbody tr td'),table:at('#t-side thead th'),reading:at('ol.watch>li h3'),
   readingPoint:at('ol.watch>li li'),point:at('details.ctx li'),sub:at('#watch details.tuck>summary h2'),plainSub:at('#watch .body>h2'),section:at('#oregon .bar-note'),paper:at('#papers figure'),passage:at('#watch .body>p.prose'),outside:String(SP.at($('#ask-in'))),top:String(SP.at($('.topbar')))};
 R.wide=window.matchMedia('(min-width:64rem)').matches;if(!R.wide)$('#ask-open').click();R.paneOpen=!$('#ask').hidden;
 var r27=$('#r27').firstChild.nodeValue;
 $('#ask-point').click();
 R.on={picking:root.classList.contains('picking'),bar:!$('#pick-bar').hidden,btn:$('#ask-point').textContent,paneHidden:$('#ask').hidden,pe:getComputedStyle($('#presets button')).pointerEvents};
 /* a click on a button of the page while pointing picks it and does not press it */
 $('#presets button').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
 R.pick1={picking:root.classList.contains('picking'),chips:[].map.call(document.querySelectorAll('#ask-files .chip.ref'),function(c){return c.textContent;}),r27same:$('#r27').firstChild.nodeValue===r27,paneHidden:$('#ask').hidden,bar:$('#pick-bar').hidden};
 /* Escape cancels */
 $('#ask-point').click();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));R.esc={picking:root.classList.contains('picking'),chips:q('#ask-files .chip.ref'),paneHidden:$('#ask').hidden};
 /* a chart, then a point that sits in a shut fold */
 $('#ask-point').click();$('#c-pace').dispatchEvent(new MouseEvent('mousemove',{bubbles:true}));
 setTimeout(function(){try{R.hover={shown:!$('#pick-box').hidden,tag:$('#pick-box span').textContent};
  $('#c-pace').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  $('#ask-point').click();var li=$('#s-06 details.tuck li')||$('details.tuck:not([open]) li');li.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  $('#ask-point').click();R.fourth=[root.classList.contains('picking'),[].slice.call(document.querySelectorAll('#ask-log .msg.tool')).pop().textContent.slice(0,40)];
  R.chips=[].map.call(document.querySelectorAll('#ask-files .chip.ref .reft'),function(c){return c.textContent;});
  document.querySelector('#ask-files .chip.ref button:last-child').click();R.afterRemove=q('#ask-files .chip.ref');
  $('#ask-in').value='Why is this so low?';$('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
  setTimeout(function(){try{
   var c=__sent[0].messages[0].content;R.sentType=typeof c;R.sent=String(c).slice(0,900);R.who=__sent[0].who;
   R.after={chips:q('#ask-files .chip'),notes:[].map.call(document.querySelectorAll('#ask-log .msg.tool'),function(e){return e.textContent.slice(0,70);})};
   var fold=li.closest('details');R.foldBefore=fold.open;
   var btns=[].slice.call(document.querySelectorAll('#ask-log .msg.tool button'));btns[btns.length-1].click();
   setTimeout(function(){R.show={foldOpen:fold.open,pointed:q('.pointed'),isLi:!!$('li.pointed'),paneHidden:$('#ask').hidden};
    $('#ask-in').value='';$('#ask-point').click();$('#d-pC').closest('.dial').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));$('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));
    setTimeout(function(){var m=__sent[1].messages;R.second=String(m[m.length-1].content).slice(0,420);R.over=root.scrollWidth-root.clientWidth;done();},500);},400);
  }catch(e){R.fail='C '+String(e&&e.stack||e).slice(0,300);done();}},500);
 }catch(e){R.fail='B '+String(e&&e.stack||e).slice(0,300);done();}},200);
 }catch(e){R.fail='A '+String(e&&e.stack||e).slice(0,300);done();}
},1300);
</script>"""
s=s.replace("<head>","<head>"+mock,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:5000px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>120){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
