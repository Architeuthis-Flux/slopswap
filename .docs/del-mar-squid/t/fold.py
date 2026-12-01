# Folds, the sidebar's default and width, the every-year boxes, and the maps' defaults and play.
W="/home/claude/work/squid2"
s=open(W+"/out/index.html").read()
catch=r"""<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message)+' @'+e.lineno);});window.addEventListener('unhandledrejection',function(e){__err.push('rej '+String(e.reason&&e.reason.message||JSON.stringify(e.reason)));});
try{localStorage.clear();}catch(e){}
window.__askFetch=function(url){return Promise.resolve(new Response(JSON.stringify(url.indexOf('/status')>0?{ready:true,version:'v1'}:{version:0,data:null}),{status:200,headers:{'Content-Type':'application/json'}}));};</script>"""
rep=r"""<script>
setTimeout(function(){var R={},SP=window.SquidPage,$=function(s){return document.querySelector(s);},q=function(s){return document.querySelectorAll(s).length;},root=document.documentElement;
 var done=function(){R.err=__err;var p=document.createElement('pre');p.id='report';p.textContent=JSON.stringify(R);document.body.appendChild(p);document.title='DONE';};
 try{
 var F=[].slice.call(document.querySelectorAll('details.tuck'));
 R.folds={n:F.length,open:F.filter(function(d){return d.open;}).map(function(d){return d.querySelector('summary').textContent.trim().slice(0,44);}),h2:q('details.tuck>summary>h2'),watch:q('ol.watch>li>details.wfold'),dials:q('#dials>details.dfold'),looseH2:q('.panel:not(#added) .body>h2'),count:window.SquidFolds.count()};
 R.wide=window.matchMedia('(min-width:64rem)').matches;
 R.hDefault=root.scrollHeight;R.side={open:!$('#ask').hidden,asking:root.classList.contains('asking'),opener:!$('#ask-open').hidden,focus:document.activeElement&&document.activeElement.id,w:Math.round($('#ask').getBoundingClientRect().width),margin:getComputedStyle(document.body).marginRight};
 /* width: arrow keys, then a drag */
 var grip=$('#ask-grip');R.gripShown=getComputedStyle(grip).display!=='none';
 if(R.side.open){grip.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));R.afterKey={w:Math.round($('#ask').getBoundingClientRect().width),margin:getComputedStyle(document.body).marginRight,saved:localStorage.getItem('squid-ask-w')};
  var pe=function(t,x){var e=new MouseEvent(t,{clientX:x,bubbles:true,cancelable:true});grip.dispatchEvent(e);};
  pe('pointerdown',innerWidth-460);pe('pointermove',innerWidth-600);R.dragging=root.classList.contains('ask-drag');pe('pointerup',innerWidth-600);
  R.afterDrag={w:Math.round($('#ask').getBoundingClientRect().width),saved:localStorage.getItem('squid-ask-w'),dragging:root.classList.contains('ask-drag')};
  pe('pointerdown',innerWidth-600);pe('pointermove',innerWidth-50);pe('pointerup',innerWidth-50);R.min=Math.round($('#ask').getBoundingClientRect().width);
  pe('pointerdown',innerWidth-300);pe('pointermove',10);pe('pointerup',10);R.max=[Math.round($('#ask').getBoundingClientRect().width),Math.round(innerWidth*.7)];
  grip.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));R.reset={w:Math.round($('#ask').getBoundingClientRect().width),saved:localStorage.getItem('squid-ask-w')};
  $('#ask-close').click();R.shut={open:!$('#ask').hidden,key:localStorage.getItem('squid-ask-shut')};$('#ask-open').click();R.reopen={open:!$('#ask').hidden,key:localStorage.getItem('squid-ask-shut')};$('#ask-close').click();}
 /* a chart inside a shut fold is drawn again, at its own width, when the fold opens */
 /* no chart sits inside a fold: every one is in view however the folds stand */
 R.chartsInFolds=q('details.tuck svg,details.tuck canvas,details.tuck [data-label]');R.hosts=q('[data-label]');
 R.hiddenCharts=[].filter.call(document.querySelectorAll('.panel:not([hidden]) [data-label]'),function(e){return !(e.offsetWidth>0&&e.offsetHeight>0);}).map(function(e){return e.id;});
 R.ctx=[].map.call(document.querySelectorAll('details.tuck.ctx'),function(d){var p=d.closest('.panel');return (p.id||(p.querySelector('.plate')||{}).textContent)+' :: '+d.querySelector('.cn').textContent+' :: '+d.querySelector('.ct').textContent.slice(0,46);});
 R.plainH2=[].map.call(document.querySelectorAll('.panel .body>h2'),function(h){return h.textContent.trim().slice(0,40);});
 R.foldH2=[].map.call(document.querySelectorAll('details.tuck>summary>h2'),function(h){return h.textContent.trim().slice(0,40);});
 setTimeout(function(){try{
  R.savedFolds=Object.keys(JSON.parse(localStorage.getItem('squid-folds-1')||'{}')).length;
  /* every year */
  var cnt=function(){return {coast:q('#c-coast svg path'),track:q('#c-track svg path'),pace:q('#c-pace svg rect.barv'),pdo:q('#c-pdo2 svg circle.dot'),dist:q('#c-dist svg line')};},c0=cnt();
  [].forEach.call(document.querySelectorAll('input[data-ally]'),function(b){b.checked=true;b.dispatchEvent(new Event('change'));});
  var c1=cnt();R.ally={before:c0,after:c1,caps:['coast','track','pace','pdo','dist'].map(function(k){return ($('#ally-'+k+'-cap').textContent||'').slice(0,34);})};
  [].forEach.call(document.querySelectorAll('input[data-ally]'),function(b){b.checked=false;b.dispatchEvent(new Event('change'));});R.allyBack=JSON.stringify(cnt())===JSON.stringify(c0);
  /* a dial moved inside a shut group marks the group */
  SP.set({szC:8},false);
  setTimeout(function(){try{
   R.dialMarks=[].map.call(document.querySelectorAll('#dials>details.dfold'),function(d){return d.querySelector('h3').textContent+':'+(d.classList.contains('chg')?'moved':'-')+(d.open?' open':'');});SP.set({},true);
   /* open and close everything */
   window.SquidFolds.all(true);
   setTimeout(function(){try{R.allOpen=window.SquidFolds.count();R.overOpen=root.scrollWidth-root.clientWidth;R.hOpen=root.scrollHeight;
    window.SquidFolds.all(false);
    setTimeout(function(){try{R.allShut=window.SquidFolds.count();R.hShut=root.scrollHeight;R.overShut=root.scrollWidth-root.clientWidth;
     $('#sec-btn').click();R.menuBtns=[].map.call(document.querySelectorAll('#sec-menu .foldall button'),function(b){return b.textContent;});$('#sec-btn').click();
     /* the maps */
     R.maps={a:$('#sm-a').value,b:$('#sm-b').value,all:$('#sm-all').checked,first:$('#sm-a').options[0].textContent};
     $('#seamaps').scrollIntoView();$('#sm-play').click();R.play0={label:$('#sm-play').textContent,pressed:$('#sm-play').getAttribute('aria-pressed'),all:$('#sm-all').checked,m:$('#sm-m').value};
     setTimeout(function(){try{R.play1={m:$('#sm-m').value,title:$('#sm-ta').textContent,loaded:!!window.SQUID_SST,painted:$('#sm-ca').width};
      $('#sm-play').click();R.play2={label:$('#sm-play').textContent,pressed:$('#sm-play').getAttribute('aria-pressed')};var m2=$('#sm-m').value;
      setTimeout(function(){R.stopped=$('#sm-m').value===m2;R.over=root.scrollWidth-root.clientWidth;done();},1900);
     }catch(e){R.fail='E '+String(e&&e.stack||e).slice(0,300);done();}},2700);
    }catch(e){R.fail='D '+String(e&&e.stack||e).slice(0,300);done();}},400);
   }catch(e){R.fail='C '+String(e&&e.stack||e).slice(0,300);done();}},400);
  }catch(e){R.fail='B2 '+String(e&&e.stack||e).slice(0,300);done();}},200);
 }catch(e){R.fail='B '+String(e&&e.stack||e).slice(0,300);done();}},300);
 }catch(e){R.fail='A '+String(e&&e.stack||e).slice(0,300);done();}
},1300);
</script>"""
s=s.replace("<head>","<head>"+catch,1).replace("</body>",rep+"</body>",1)
open(W+"/out/test.html","w").write(s)
open(W+"/out/phone.html","w").write('<!doctype html><html><body style="margin:0;background:#333"><iframe id="f" src="test.html" style="width:390px;height:5000px;border:0"></iframe><script>var n=0;var t=setInterval(function(){var d=document.getElementById("f").contentDocument;n++;if((d&&d.title==="DONE")||n>120){clearInterval(t);var p=document.createElement("pre");p.id="report";p.textContent=d&&d.getElementById("report")?d.getElementById("report").textContent:"none";document.body.appendChild(p);document.title="DONE";}},200);</script></body></html>')
