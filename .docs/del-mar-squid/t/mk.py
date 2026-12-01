import sys
W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
catch="<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});</script>"
rep=r"""<script>
setTimeout(function(){
 var R={err:__err.slice()};
 function q(s){return document.querySelectorAll(s).length;}
 function click(el){el.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
 R.over=document.documentElement.scrollWidth-document.documentElement.clientWidth;
 R.w=document.documentElement.clientWidth;
 R.papers=q('#papers figure svg');R.paperMarks=q('#papers svg .mk');
 R.hind=q('#c-hind svg .mk');R.histMarks=q('#c-hist svg .mk');
 R.line={paths:q('#c-other-line svg path'),mk:q('#c-other-line svg .mk'),chk:q('#of-chks label'),on:q('#of-chks input:checked')};
 R.regs=q('#t-regs tbody tr');R.corr1=document.querySelector('#t-corr tbody tr td').textContent;
 R.sofar=document.querySelector('#sofar').textContent;
 R.presets=[].map.call(document.querySelectorAll('#presets button'),function(b){return b.textContent;});
 var r27=function(){return document.querySelector('#r27').firstChild.nodeValue+'/'+document.querySelector('#r28').firstChild.nodeValue;};
 R.model=r27();
 R.reg=q('#t-reg tbody tr');R.sideRows=q('#t-side tbody tr');R.orhow=q('#t-orhow tbody tr');R.nsev=q('#t-nsev tbody tr');
 R.charts={or:q('#c-or svg .mk'),fit:q('#c-orfit svg .mk'),nsn:q('#c-ns-n svg .mk'),nss:q('#c-ns-s svg .mk'),m0:q('#c-m3-0 svg .mk'),m2:q('#c-m3-2 svg .mk'),resp:q('#c-resp svg .mk')};
 R.ror=document.querySelector('#ror').textContent;R.gone=q('#c-price')+q('#pr-editor')+q('#pr-tab');R.dials=q('.dock input[type=range]');
 R.regText=document.querySelector('#t-reg').textContent.replace(/\s+/g,' ').slice(0,260);
 click(document.querySelectorAll('#t-side tr.pick')[4]);R.sidePick=null;
 var sb=document.querySelector('#sec-btn'),sm=document.querySelector('#sec-menu');
 click(sb);R.sec={open:!sm.hidden,n:q('#sec-menu a'),first:sm.querySelector('a').textContent,names:[].map.call(sm.querySelectorAll('a'),function(a){return a.textContent;}).join(' | '),here:q('#sec-menu a.here'),w:Math.round(sm.getBoundingClientRect().width),right:Math.round(sm.getBoundingClientRect().right),left:Math.round(sm.getBoundingClientRect().left)};
 var y0=window.pageYOffset;click(sm.querySelectorAll('a')[9]);R.sec.shut=sm.hidden;
 setTimeout(function(){R.sec.moved=Math.round(window.pageYOffset-y0);R.sec.landed=Math.round(document.querySelector('#oregon').getBoundingClientRect().top);R.sec.now=document.querySelector('#sec-now').textContent;window.scrollTo(0,0);},650);
 var pb=document.querySelectorAll('#presets button');
 R.sidePick=0;setTimeout(function(){R.sidePick=r27()+' or '+document.querySelector('#ror').textContent;},120);
 setTimeout(function(){click(pb[0]);
 setTimeout(function(){R.byrne=r27();click(pb[2]);
 setTimeout(function(){R.best=r27();click(pb[1]);
 setTimeout(function(){R.back=r27();
  // fisheries chart: all on, zoom, lag, side by side
  click(document.querySelector('#of-every'));R.allPaths=q('#c-other-line svg path');R.allOn=q('#of-chks input:checked');
  var sp=document.querySelector('#of-span');sp.value=12;sp.dispatchEvent(new Event('input',{bubbles:true}));
  R.zoomLab=document.querySelector('#of-sout').textContent;R.zoomTicks=[].map.call(document.querySelectorAll('#c-other-line svg text'),function(t){return t.textContent;}).join(' ').slice(0,120);
  var yr=document.querySelector('#of-year');yr.value=2015;yr.dispatchEvent(new Event('input',{bubbles:true}));
  R.read=document.querySelector('#of-chks label small').textContent+' | '+document.querySelectorAll('#of-chks label small')[2].textContent;
  click(document.querySelector('#of-lag button'));R.lagRead=document.querySelectorAll('#of-chks label small')[2].textContent;
  var ov=document.querySelector('#c-other-line svg rect[data-tip]'),bx=ov.getBoundingClientRect();
  ov.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:bx.left+bx.width*0.5,clientY:bx.top+20}));
  R.tip=document.querySelector('#tip').textContent.slice(0,220);
  var dia=document.querySelector('#c-other-line svg .mk rect[transform]');
  if(dia){var d=dia.getBoundingClientRect();dia.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:d.left+3,clientY:d.top+3}));R.regTip=document.querySelector('#tip').textContent.slice(0,160);}
  click(document.querySelector('#of-all'));R.side=q('#c-other-all figure svg');R.sideLinked=q('#c-other-all figure.linked');R.sideFirst=document.querySelector('#c-other-all h3').textContent;
  click(document.querySelector('#of-one'));
  R.over2=document.documentElement.scrollWidth-document.documentElement.clientWidth;R.err2=__err.slice();
  var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';
 },250);},250);},250);},200);
},700);
</script>"""
s=s.replace("<head>","<head>"+catch,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:6000px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>80){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
