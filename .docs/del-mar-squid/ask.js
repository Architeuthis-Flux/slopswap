/* Ask Claude: a sidebar on this page. It talks to Kevin's shared chat server (the friend-sites kit), where this page is
   registered as an open site: no sign-in, a daily cap, and one fenced piece of JSON it may publish to the page.
   Everything Claude or the web sends is written with textContent; nothing is ever set as markup. */
(function(){
var CHAT='https://crabbe-construction-chat.kevinc-af9.workers.dev',SITE='del-mar-squid',SP=window.SquidPage;
if(!SP||!window.fetch||!window.ReadableStream||!window.TextDecoder)return;
var $=function(s){return document.querySelector(s);},pane=$('#ask'),log=$('#ask-log'),box=$('#ask-in'),opener=$('#ask-open');
var version=null,messages=[],busy=false,fetcher=window.__askFetch||window.fetch.bind(window);
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function bottom(){log.scrollTop=log.scrollHeight;}
function say(role,text){var m=el('div','msg '+role,text);log.appendChild(m);bottom();return m;}
function note(text){var m=el('div','msg tool',text);log.appendChild(m);bottom();return m;}
function getJSON(path){return fetcher(CHAT+path+'?site='+SITE,{cache:'no-store'}).then(function(r){return r.ok?r.json():null;});}
/* what readers have added to the page shows whether or not the chat is switched on */
function loadAdded(){return getJSON('/content').then(function(c){if(c)SP.added(c);return c;}).catch(function(){return null;});}
loadAdded();
/* on a screen wide enough for the page to sit beside it, the sidebar is open from the start, unless this reader closed it last time */
getJSON('/status').then(function(s){if(s&&s.ready&&s.version){version=s.version;opener.hidden=false;
  var shut=false;try{shut=localStorage.getItem(SKEY)==='1';}catch(e){}
  if(!shut&&window.matchMedia&&window.matchMedia('(min-width:64rem)').matches)show(true,true);}}).catch(function(){});

var WORDS={full:'Ask Claude has answered as many questions as it is allowed today. It opens again tomorrow.',slow:'That is a lot of questions in one hour. Try again in a little while.',
  off:'Ask Claude is switched off at the moment.',busy:'Claude is busy just now. Try again in a minute.',key:'Ask Claude is not set up correctly. Tell Kevin.',
  long:'This conversation has grown too long. Start a new chat.',origin:'Ask Claude only works on the page itself.',rejected:'Claude could not take that request.',failed:'Something went wrong on the way. Try again.'};
function words(e){return WORDS[e&&e.code]||WORDS.failed;}

/* one request to the server: the reply streams in as lines of JSON */
function call(){
  return fetcher(CHAT+'/chat?site='+SITE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:version,messages:messages,who:who()})}).then(function(r){
    if(!r.ok)return r.json().catch(function(){return {};}).then(function(j){throw {code:j.error||'failed',version:j.version};});
    var rd=r.body.getReader(),dec=new TextDecoder(),buf='',last=null,bubble=null,txt='';
    function line(ln){if(!ln.trim())return;var o;try{o=JSON.parse(ln);}catch(e){return;}
      if(o.type==='text'){if(!bubble)bubble=say('claude','');txt+=o.delta;bubble.textContent=txt;bottom();}
      else if(o.type==='message'||o.type==='error')last=o;}
    function pump(){return rd.read().then(function(x){
      if(x.done){if(buf)line(buf);if(!last)throw {code:'failed'};if(last.type==='error')throw {code:last.error,detail:last.detail};last.bubble=bubble;return last;}
      buf+=dec.decode(x.value,{stream:true});var i;while((i=buf.indexOf('\n'))>=0){line(buf.slice(0,i));buf=buf.slice(i+1);}
      return pump();});}
    return pump();
  });
}
/* addresses in a finished reply become links; only https ones */
function linkify(node){
  var t=node.textContent,re=/https:\/\/[^\s<>"')\]]+/g,m,at=0,frag=document.createDocumentFragment(),any=false;
  while((m=re.exec(t))){var u=m[0].replace(/[.,;:!?]+$/,'');any=true;frag.appendChild(document.createTextNode(t.slice(at,m.index)));var a=el('a','',u.replace(/^https:\/\/(www\.)?/,'').slice(0,60));a.href=u;a.target='_blank';a.rel='noopener';frag.appendChild(a);at=m.index+u.length;}
  if(!any)return;frag.appendChild(document.createTextNode(t.slice(at)));node.textContent='';node.appendChild(frag);
}
/* what Claude looked up: the searches as it goes, the pages as a short list under the reply */
function showWeb(content){
  var src=[];
  content.forEach(function(b){
    if(b.type==='server_tool_use'&&b.name==='web_search'&&b.input&&b.input.query)note('Searched the web: '+String(b.input.query).slice(0,120));
    else if(b.type==='server_tool_use'&&b.name==='web_fetch'&&b.input&&b.input.url)src.push({url:String(b.input.url),title:''});
    else if(b.type==='web_search_tool_result'&&Array.isArray(b.content))b.content.forEach(function(r){if(r&&r.url)src.push({url:String(r.url),title:String(r.title||'')});});
  });
  var seen={},list=src.filter(function(s){if(!/^https:\/\//.test(s.url)||seen[s.url])return false;seen[s.url]=1;return true;}).slice(0,6);
  if(!list.length)return;
  var d=el('details','msg src'),sm=el('summary','','Pages it looked at ('+list.length+')');d.appendChild(sm);
  list.forEach(function(s){var a=el('a','',s.title?s.title.slice(0,90):s.url.replace(/^https:\/\/(www\.)?/,'').slice(0,70));a.href=s.url;a.target='_blank';a.rel='noopener';d.appendChild(a);});
  log.appendChild(d);bottom();
}
/* the tools this page runs for Claude */
function run(u,published){
  var a=u.input||{};
  try{
    if(u.name==='get_page_data')return Promise.resolve(JSON.stringify(SP.data(a.parts)));
    if(u.name==='set_dials'){var e=SP.set(a.dials||{},!!a.reset);note('Moved the dials on your screen.');return Promise.resolve(JSON.stringify(e));}
    if(u.name==='show_chart'){var card=SP.chartCard(a);card.el.classList.add('msg');log.appendChild(card.el);card.draw();bottom();return Promise.resolve('Drawn in the sidebar.');}
    if(u.name==='try_view'){[].forEach.call(log.querySelectorAll('.vcard.msg'),function(o){if(o._vk){o._vk.stop();o.classList.add('old');}});
      var vk=SP.viewCard({id:'draft',title:a.title||'A draft view',about:a.about,code:a.code,height:a.height},{trial:true});vk.el.classList.add('msg');vk.el._vk=vk;log.appendChild(vk.el);note('Trying a view here in the sidebar.');bottom();
      return vk.trial().then(function(r){bottom();return JSON.stringify(r);});}
    if(u.name==='read_page_notes')return getJSON('/content').then(function(c){return JSON.stringify(c||{version:0,data:null});});
    if(u.name==='publish_to_page'||u.name==='undo_last_publish'||u.name==='restore_page_version'){
      var p=(published||[]).filter(function(x){return x.id===u.id;})[0];
      if(!p)return Promise.resolve('Not done: the server did not report on this.');
      if(!p.ok)return Promise.resolve('Not published. '+p.problem);
      return loadAdded().then(function(){var n=note(u.name==='undo_last_publish'?'Took back the last change to the page.':u.name==='restore_page_version'?'Put an earlier version of the page’s additions back.':'Published to the page. ');
        if(u.name==='publish_to_page'){var j=el('a','','See it');j.href='#added';n.appendChild(j);}
        return 'Done. It is live on the page now, for every reader (version '+p.version+').';});
    }
    return Promise.resolve('This page cannot do '+u.name+'.');
  }catch(err){return Promise.resolve('That did not work: '+String(err&&err.message||err).slice(0,200));}
}
/* a turn: ask, run whatever Claude asks the page to do, hand the results back, until it has answered */
function carryOn(left){
  var wait=note('Thinking…');
  return call().then(function(res){
    wait.remove();
    var msg=res.message;version=res.version||version;
    messages.push({role:'assistant',content:msg.content});
    showWeb(msg.content);
    if(res.bubble)linkify(res.bubble);
    if(msg.stop_reason==='pause_turn')return left>0?carryOn(left-1):undefined;
    if(msg.stop_reason!=='tool_use')return;
    var uses=msg.content.filter(function(b){return b.type==='tool_use';}),out=[];
    return uses.reduce(function(p,u){return p.then(function(){return run(u,res.published);}).then(function(text){out.push({type:'tool_result',tool_use_id:u.id,content:String(text).slice(0,60000)});});},Promise.resolve())
      .then(function(){messages.push({role:'user',content:out});if(left>0)return carryOn(left-1);note('That took a lot of steps. Say “carry on” to keep going.');});
  },function(err){wait.remove();throw err;});
}
function go(){
  busy=true;pane.classList.add('busy');
  carryOn(14).catch(function(err){
    var m=note(words(err));
    if(err&&err.code==='updated'){version=err.version||version;messages=[];m.textContent='Ask Claude was updated while you were away, so this starts a new chat. Ask again.';return;}
    var again=el('button','quiet','Try again');again.type='button';again.addEventListener('click',function(){if(busy)return;m.remove();go();});m.appendChild(document.createTextNode(' '));m.appendChild(again);
  }).then(function(){busy=false;pane.classList.remove('busy');box.focus();});
}
/* the name box: who is adding to the page. Kept in this browser; sent with each request so the server can put it on what is
   published; and said to Claude once, at the start of the reader's next message, whenever it changes. A label, not a login. */
var whoBox=$('#ask-who'),WKEY='squid-ask-who',told='';
function who(){return whoBox?String(whoBox.value||'').replace(/[<>\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,40):'';}
if(whoBox){try{whoBox.value=localStorage.getItem(WKEY)||'';}catch(e){}
  whoBox.addEventListener('change',function(){try{var w=who();if(w)localStorage.setItem(WKEY,w);else localStorage.removeItem(WKEY);}catch(e){}});}
function whoLine(){var w=who();if(w===told)return '';told=w;return w?'[Name box: '+w+']\n':'[Name box: now empty]\n';}
/* pointing: the reader presses Point at something, then clicks what they mean on the page. What it is goes with their next message. */
var refs=[],picking=false,pbtn=$('#ask-point'),pbox=null,pbar=null,ptag=null,pnarrow=false,praf=0,root=document.documentElement;
function narrow(){return !(window.matchMedia&&window.matchMedia('(min-width:64rem)').matches);}
/* on a phone the sidebar covers the page, so it steps aside while the page shows the thing */
function reveal(elx){if(narrow()&&!pane.hidden){pane.hidden=true;root.classList.remove('asking');opener.hidden=!version;}SP.flash(elx);}
function pickUI(){if(pbox)return;pbox=el('div');pbox.id='pick-box';pbox.hidden=true;ptag=el('span');pbox.appendChild(ptag);document.body.appendChild(pbox);
  pbar=el('div');pbar.id='pick-bar';pbar.hidden=true;pbar.setAttribute('role','status');pbar.appendChild(el('span','','Click what you mean: a section, a chart, a dial, a table or a point.'));
  var c=el('button','','Cancel');c.type='button';c.addEventListener('click',function(){pickOff(true);});pbar.appendChild(c);document.body.appendChild(pbar);}
function place(t){if(!t){pbox.hidden=true;return;}var r=t.el.getBoundingClientRect();pbox.hidden=false;pbox.style.left=Math.max(2,r.left-3)+'px';pbox.style.top=Math.max(2,r.top-3)+'px';
  pbox.style.width=Math.min(window.innerWidth-4-Math.max(2,r.left-3),r.width+6)+'px';pbox.style.height=Math.min(window.innerHeight-4-Math.max(2,r.top-3),r.height+6+Math.min(0,r.top-3))+'px';ptag.textContent=t.label;}
function pickOn(){if(picking)return;pickUI();picking=true;root.classList.add('picking');pbar.hidden=false;pbar.firstChild.textContent=(narrow()||(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)?'Tap':'Click')+' what you mean: a section, a chart, a dial, a table or a point.';pbtn.textContent='Cancel pointing';pbtn.setAttribute('aria-pressed','true');
  pnarrow=narrow();if(pnarrow){pane.hidden=true;root.classList.remove('asking');}}
function pickOff(back){if(!picking)return;picking=false;root.classList.remove('picking');pbox.hidden=true;pbar.hidden=true;pbtn.textContent='Point at something';pbtn.setAttribute('aria-pressed','false');
  if(pnarrow&&back!==false){pane.hidden=false;root.classList.add('asking');opener.hidden=true;}}
if(pbtn){
  pbtn.addEventListener('click',function(){if(picking)pickOff(true);else if(refs.length>=3)note('Three things at a time. Take one off to point at another.');else pickOn();});
  document.addEventListener('mousemove',function(e){if(!picking||praf)return;praf=requestAnimationFrame(function(){praf=0;if(picking)place(SP.at(e.target));});},true);
  document.addEventListener('scroll',function(){if(picking&&pbox)pbox.hidden=true;},true);
  document.addEventListener('click',function(e){if(!picking||(e.target.closest&&e.target.closest('#ask,#pick-bar')))return;
    e.preventDefault();e.stopPropagation();var t=SP.at(e.target);if(!t)return;
    if(!refs.some(function(r){return r.el===t.el;}))refs.push(t);pickOff(true);drawChips();try{box.focus();}catch(x){}},true);
  document.addEventListener('keydown',function(e){if(picking&&e.key==='Escape'){e.preventDefault();pickOff(true);}});
}
/* files a reader attaches: text and CSV only, read here and sent as part of their message. Nothing is uploaded anywhere else. */
var files=[],held=0,fin=$('#ask-file'),chips=$('#ask-files'),FILE_MAX=150000,HELD_MAX=450000;
function drawChips(){
  chips.textContent='';chips.hidden=!files.length&&!refs.length;
  refs.forEach(function(r,i){var c=el('span','chip ref'),t=el('button','quiet reft'),x=el('button','quiet','×');t.appendChild(el('span','refk','⌖ '+r.kind.charAt(0).toUpperCase()+r.kind.slice(1)));t.appendChild(document.createTextNode(r.label.split(' · ').slice(1).join(' · ')));t.type='button';t.title='Show it on the page';x.type='button';x.setAttribute('aria-label','Stop pointing at '+r.label);
    t.addEventListener('click',function(){reveal(r.el);});x.addEventListener('click',function(){refs.splice(i,1);drawChips();});c.appendChild(t);c.appendChild(x);chips.appendChild(c);});
  files.forEach(function(f,i){var c=el('span','chip',f.name+' '),x=el('button','quiet','×');x.type='button';x.setAttribute('aria-label','Remove '+f.name);
    x.addEventListener('click',function(){files.splice(i,1);drawChips();});c.appendChild(x);chips.appendChild(c);});
}
function take(f){
  var name=String(f.name||'file').slice(0,80);
  if(files.length>=3){note('Three files at a time.');return;}
  if(/\.(xlsx?|xlsm|numbers|pdf|docx?|pptx?|png|jpe?g|heic|gif|webp|zip)$/i.test(name)||/^(image|video|audio)\//.test(f.type||'')){note('“'+name+'” cannot be read here. Save it as CSV or plain text, or paste the numbers.');return;}
  var r=new FileReader();
  r.onload=function(){var t=String(r.result||'');
    if(t.indexOf('\u0000')>=0||!t.trim()){note('“'+name+'” cannot be read here. Save it as CSV or plain text, or paste the numbers.');return;}
    var cut=t.length>FILE_MAX;files.push({name:name,text:t.slice(0,FILE_MAX),cut:cut});drawChips();
    if(cut)note('“'+name+'” is long. Only its first part will be read; split it if the rest matters.');};
  r.onerror=function(){note('Could not read “'+name+'”.');};
  r.readAsText(f);
}
if(fin){$('#ask-attach').addEventListener('click',function(){fin.click();});
  fin.addEventListener('change',function(){[].slice.call(fin.files||[]).forEach(take);fin.value='';});}
function ask(text){
  text=String(text||'').trim();if((!text&&!files.length&&!refs.length)||busy||!version)return;
  var size=files.reduce(function(n,f){return n+f.text.length;},0);
  if(held+size>HELD_MAX){note('This chat is holding as many files as it can. Start a new chat to attach more.');return;}
  var att=files,pts=refs;files=[];refs=[];held+=size;drawChips();
  if(!text)text=att.length?(att.length>1?'Here are '+att.length+' files.':'Here is a file.'):pts.length>1?'Tell me about these.':'Tell me about this.';
  var hint=$('#ask-hint');if(hint)hint.hidden=true;
  say('you',text);att.forEach(function(f){note('Attached: '+f.name);});
  pts.forEach(function(r){var nn=note('Pointed at: '+r.label+' '),b=el('button','quiet','Show');b.type='button';b.addEventListener('click',function(){reveal(r.el);});nn.appendChild(b);});
  var blocks=att.map(function(f){return {type:'text',text:'[File the reader attached: '+f.name+(f.cut?', its first '+FILE_MAX.toLocaleString('en-US')+' characters':'')+']\n'+f.text};});
  var sent=whoLine()+pts.map(function(r){return r.say+'\n';}).join('')+text;
  blocks.push({type:'text',text:sent});
  var last=messages[messages.length-1];
  if(last&&last.role==='user'){if(!Array.isArray(last.content))last.content=[{type:'text',text:last.content}];blocks.forEach(function(b){last.content.push(b);});}   /* an unanswered turn: add to it */
  else messages.push({role:'user',content:att.length?blocks:sent});
  go();
}
var SKEY='squid-ask-shut';
function show(on,quiet){
  pane.hidden=!on;opener.hidden=on||!version;document.documentElement.classList.toggle('asking',on);
  setTimeout(function(){SP.redraw();if(on&&!quiet)box.focus();},60);
}
opener.addEventListener('click',function(){show(true);try{localStorage.removeItem(SKEY);}catch(e){}});
$('#ask-close').addEventListener('click',function(){show(false);try{localStorage.setItem(SKEY,'1');}catch(e){}});
/* the sidebar's width: drag its left edge, or use the left and right arrow keys on it. Kept in this browser. */
var grip=$('#ask-grip'),GKEY='squid-ask-w';
function clampW(w){return Math.max(300,Math.min(Math.min(1000,Math.round(window.innerWidth*.7)),Math.round(w)));}
function setW(w,save){
  if(w==null){document.documentElement.style.removeProperty('--ask-w');try{localStorage.removeItem(GKEY);}catch(e){}return;}
  w=clampW(w);document.documentElement.style.setProperty('--ask-w',w+'px');if(grip)grip.setAttribute('aria-valuenow',w);
  if(save)try{localStorage.setItem(GKEY,String(w));}catch(e){}
}
try{var w0=parseInt(localStorage.getItem(GKEY)||'',10);if(w0)setW(w0,false);}catch(e){}
if(grip){
  var drag=false,rt=0,later=function(){clearTimeout(rt);rt=setTimeout(function(){SP.redraw();},140);};
  grip.addEventListener('pointerdown',function(e){drag=true;try{grip.setPointerCapture(e.pointerId);}catch(x){}document.documentElement.classList.add('ask-drag');e.preventDefault();});
  grip.addEventListener('pointermove',function(e){if(!drag)return;setW(window.innerWidth-e.clientX,false);later();});
  var end=function(){if(!drag)return;drag=false;document.documentElement.classList.remove('ask-drag');setW(pane.getBoundingClientRect().width,true);later();};
  grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);
  grip.addEventListener('dblclick',function(){setW(null);later();});
  grip.addEventListener('keydown',function(e){var w=pane.getBoundingClientRect().width,d=e.key==='ArrowLeft'?32:e.key==='ArrowRight'?-32:0;
    if(d){e.preventDefault();setW(w+d,true);later();}else if(e.key==='Home'){e.preventDefault();setW(300,true);later();}else if(e.key==='End'){e.preventDefault();setW(9999,true);later();}});
  window.addEventListener('resize',function(){var cur=parseInt(document.documentElement.style.getPropertyValue('--ask-w'),10);if(cur)setW(cur,false);});
}
$('#ask-new').addEventListener('click',function(){if(busy)return;messages=[];held=0;files=[];refs=[];told='';drawChips();[].slice.call(log.querySelectorAll('.msg')).forEach(function(m){m.remove();});var h=$('#ask-hint');if(h)h.hidden=false;});
$('#ask-form').addEventListener('submit',function(e){e.preventDefault();var t=box.value;box.value='';ask(t);});
box.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#ask-form').dispatchEvent(new Event('submit',{cancelable:true}));}});
[].slice.call(document.querySelectorAll('#ask-hint button')).forEach(function(b){b.addEventListener('click',function(){ask(b.textContent);});});
})();
