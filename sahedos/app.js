'use strict';
// All coordinates refer to the original 1672 × 941 artwork.
const $ = id => document.getElementById(id);
const root = document.body, dialog = $('panel'), scene = $('scene'), view = $('view');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const assets = {
  moon:'M6 1h5v2H8v2H6v5h2v2h5v-2h2v3h-2v2H5v-1H3v-2H2V5h2V3h2z',
  sun:'M7 0h2v3H7zm0 13h2v3H7zM0 7h3v2H0zm13 0h3v2h-3zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
  rain:'M5 1h5v2h2v2h2v1h1v3H1V6h1V4h2V3h1zM3 11h2v3H3zm4 1h2v3H7zm4-1h2v3h-2z',
  mute:'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zM10 5h2v2h1V5h2v2h-1v2h1v2h-2V9h-1v2h-2V9h1V7h-1z',
  sound:'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
  lamp:'M5 1h6v1h2v2h1v5h-2v2h-1v1H5v-1H4V9H2V4h1V2h2zM6 3v1H4v4h2v2h4V8h2V4h-2V3zM6 13h4v2H6z',
  full:'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
  shrink:'M1 5h4V1h2v6H1zM9 1h2v4h4v2H9zM1 9h6v6H5v-4H1zm8 0h6v2h-4v4H9z',
  menu:'M0 0h7v7H0zm9 0h7v7H9zM0 9h7v7H0zm9 0h7v7H9z',
  signal:'M1 11h2v4H1zm4-3h2v7H5zm4-3h2v10H9zm4-4h2v14h-2z',
  hand:'M4 0h3v6h2v1h2v1h3v5h-1v2H6v-1H5v-2H3v-2H2V8h2zM5 1v10H4v-1H3v1h1v1h2v2h6v-2h1V9h-2v1h-1V8H9v2H8V7H6V1z',
  x:'M2 1h2v2h2v2h2v1h1V5h1V3h2V1h2v3h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v3h-2v-2h-2v-2H9v-1H7v1H6v2H4v2H2v-3h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z',
  heart:'M2 3h1V2h3v1h1v1h2V3h1V2h3v1h1v1h1v5h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V4h1z',
  star:'M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z',
  paw:'M1 5h3v4H1zm4-3h2v4H5zm4 0h2v4H9zm3 3h3v4h-3zM6 8h4v2h2v1h1v3h-3v-1H6v1H3v-3h1v-1h2z',
  screen:'M1 1h14v11H9v1h3v2H4v-2h3v-1H1zM3 3v7h10V3z',
  terminal:'M2 2h2v2h2v2h2v3H6v2H4v2H2v-3h2V8h2V7H4V5H2zm6 10h7v2H8z',
  camera:'M1 4h4V2h5v2h5v10H1zM6 6v1H5v4h1v1h4v-1h1V7h-1V6zM7 8h2v2H7z',
  pad:'M2 4h2V3h3v1h2V3h3v1h2v2h1v8h-3v-2h-2v-1H6v1H4v2H1V6h1zM4 6v1H3v1h1v1h1V8h1V7H5V6zm6 2v1h1V8zm2-2v1h1V6z',
  play:'M3 1h2v1h2v1h2v2h2v1h2v1h1v2h-1v1h-2v1H9v2H7v1H5v1H3z',
  cube:'M7 0h2v1h2v1h2v1h2v10h-2v1h-2v1H9v1H7v-1H5v-1H3v-1H1V3h2V2h2V1h2zM3 4v1h2v1h2v7h2V6h2V5h2V4h-3v1H6V4z',
  rook:'M3 1h2v2h2V1h2v2h2V1h2v5h-2v5h1v2h2v2H2v-2h2v-2h1V6H3z',
  server:'M1 2h14v5H1zm10 2v1h2V4zM1 9h14v5H1zm10 2v1h2v-1z',
  cup:'M1 5h14v6h-4v2H9v1H3v-1H1zM11 7v2h2V7zM3 1h2v2H3zm4 1h2v2H7z',
  book:'M1 2h5v1h4V2h5v11h-5v1H6v-1H1zm2 2v7h3v1h1V5H6V4zm7 0v1H9v7h1v-1h3V4z',
  leaf:'M7 14V9H4V8H2V6H1V3h4v1h2v2h1v2h1V4h1V2h2V1h3v4h-1v2h-2v1h-2v2H9v4z',
  music:'M5 3h3V2h4V1h3v11h-1v1h-4v-1H9V9h1V8h3V5L7 6v8H6v1H2v-1H1v-3h1v-1h3z',
  about:'M7 1h2v2H7zM5 5h4v8h3v2H4v-2h3V7H5z'
};
function icon(id) {
  return '<svg aria-hidden="true" class="ico" viewBox="0 0 16 16"><path fill-rule="evenodd" d="'+assets[id]+'"/></svg>';
}
function read(key, fallback) {
  try {return JSON.parse(localStorage.getItem('sahedos.'+key)) ?? fallback;} catch {return fallback;}
}
function save(key,value) {
  try {localStorage.setItem('sahedos.'+key,JSON.stringify(value));} catch {}
}
function btn(id,name,cls='choice'){return '<button class="'+cls+'" id="'+id+'">'+name+'</button>';}
function key(id,name){return btn(id,name,'key');}
function action(id,fn){ $(id).onclick=fn; }
const clock = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit',hour12:true});
function tick(){
  const d=new Date();
  for(const node of document.querySelectorAll('time')){
    node.textContent=clock.format(d).replace(/\s+/g,' ');
    node.dateTime=d.toISOString();
  }
}
tick(); setInterval(tick,10000);
$('weatherIcon').innerHTML=icon('moon');
$('explore').insertAdjacentHTML('afterbegin',icon('menu'));
$('link').querySelector('#signal').innerHTML=icon('signal');
$('hints').innerHTML=icon('lamp')+'<span>Hints</span>';
$('hand').innerHTML=icon('hand');
$('sound').innerHTML=icon('mute');
$('close').innerHTML=icon('x');
$('full').innerHTML=icon('full');
if(!document.fullscreenEnabled)$('full').hidden=true;
let closing=()=>{};
function dismiss(){
  closing();closing=()=>{};
  if(dialog.open)dialog.close();
  $('inside').replaceChildren();
}
function show(title,html,ico='menu',wide=false){
  closing();closing=()=>{};
  $('title').textContent=title;
  $('winIcon').innerHTML=icon(ico);
  $('inside').innerHTML=html;
  dialog.classList.toggle('wide',wide);
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('close').focus({preventScroll:true});
}
action('close',dismiss);
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left || e.clientY<r.top || e.clientX>r.right || e.clientY>r.bottom)dismiss();
};
let isDay=false, muted=true, offline=false, notice, awake=false, pets=0;
function promptUser(){
  $('note').textContent=offline?'Link down! Check the server.':root.classList.contains('hints')?'Gold marks new finds. Mint means visited.':
  !$('pan').hidden?'Swipe or tap an object.':matchMedia('(pointer:coarse)').matches?'Tap an object to explore.':'Click an object to explore.';
}
function say(note,ms=4700){
  clearTimeout(notice);$('note').textContent=note;
  notice=setTimeout(()=>{notice=null;promptUser();},ms);
}
function hints(){
  clearTimeout(notice);notice=null;
  const on=root.classList.toggle('hints');
  $('hints').setAttribute('aria-pressed',on);
  $('hints').setAttribute('aria-label',on?'Hide hints':'Show hints');
  $('hints').title=on?'Hide hints (H)':'Show hints (H)';
  promptUser();
}
action('hints',hints);
async function fullscreen(){
  if(!document.fullscreenEnabled)return;
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{say('Full screen is unavailable in this view.');}
}
action('full',fullscreen);
document.addEventListener('fullscreenchange',()=>{
  const on=Boolean(document.fullscreenElement);
  $('full').innerHTML=icon(on?'shrink':'full');
  $('full').setAttribute('aria-label',on?'Exit full screen':'Full screen');
  $('full').title=$('full').getAttribute('aria-label')+' (F)';
});

// Fit the scene without stretching. Phones pan through three parts of one continuous desk.
const jumps=[...$('pan').querySelectorAll('button')];
let fraction=0,wideRoom=false;
function look(x,smooth=false){
  const left=scene.offsetWidth*x-view.clientWidth/2;
  view.scrollTo({left,behavior:smooth&&!reduced.matches?'smooth':'instant'});
}
function where(){
  if(!wideRoom)return;
  fraction=view.scrollLeft/Math.max(1,scene.offsetWidth-view.clientWidth);
  const active=fraction<.24?0:fraction>.76?2:1;
  jumps.forEach((button,i)=>button.setAttribute('aria-pressed',i===active));
}
function fit(){
  const w=view.clientWidth;
  const roomH=view.clientHeight+($('pan').hidden?0:$('pan').offsetHeight);
  const panoramic=w/roomH<1.52 && innerHeight>530;
  $('pan').hidden=!panoramic;
  const h=view.clientHeight;
  const sc=Math.min(Math.max(w/1672,h/941),h/798);
  const a=1672*sc,b=941*sc;
  scene.style.width=a+'px';
  scene.style.height=b+'px';
  scene.style.top=Math.round(Math.min(0,(h-b)*.44))+'px';
  if(!wideRoom && a>w+3)fraction=w/a<.66?0:.5;
  wideRoom=a>w+3;
  if(wideRoom)view.scrollLeft=Math.max(0,a-w)*fraction;
  where();
  if(!notice)promptUser();
}
view.addEventListener('scroll',where,{passive:true});
jumps.forEach((b,i)=>{
  b.insertAdjacentHTML('afterbegin',icon(['paw','screen','pad'][i]));
  b.onclick=()=>look(+b.dataset.pos,true);
});
fit();
new ResizeObserver(fit).observe(view);
addEventListener('resize',fit);
for(let i=0;i<58;i++){
  const drop=document.createElement('i');
  drop.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(.8+Math.random()*.7)+'s;animation-delay:-'+Math.random()*2+'s;opacity:'+(.35+.5*Math.random())+';--rest:'+Math.random()*96+'%';
  $('rain').append(drop);
}
[[13,66],[69,36],[90,70],[31,42],[78,43]].forEach(([x,y],i)=>{
  const s=document.createElement('div');s.className='spark';s.innerHTML=icon('star');
  s.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*1.4-.54)+'s';
  $('sparks').append(s);
});
let raining=true;
let lightOn=read('lightbar',true)===true;
const presets=['Original red','Monsoon teal','Warm amber','Purple','Ice blue','Rainbow','Lighting off'];
let rgb=Number(read('rgb',0));
if(!Number.isInteger(rgb)||!presets[rgb])rgb=0;
const levelValue=(key,fallback)=>Math.min(1,Math.max(0,Number(read(key,fallback))||0));
let rainLevel=levelValue('rainVolume',.56);
function soundFX(){
  const audio=$('shower');
  audio.volume=rainLevel;
  if(!muted&&raining&&rainLevel>0&&!document.hidden){
    if(audio.paused)audio.play().catch(e=>{if(e.name!=='AbortError'&&!muted&&raining)say('Rain audio blocked. Tap Sound to retry.');});
  }else audio.pause();
  if(muted||document.hidden)$('purr').pause();
  if(muted)$('deck').pause();
}
function toggleSound(){
  muted=!muted;
  $('sound').innerHTML=icon(muted?'mute':'sound');
  $('sound').setAttribute('aria-pressed',!muted);
  $('sound').setAttribute('aria-label',muted?'Turn on sound':'Mute sound');
  $('sound').title=muted?'Turn on sound (M)':'Mute sound (M)';
  soundFX();
  say(muted?'Sound off.':!raining||!rainLevel?'Sound on. Give Lily a scratch.':'Sound on. Rain over Sylhet.');
}
action('sound',toggleSound);
document.addEventListener('visibilitychange',()=>{
  root.classList.toggle('hidden-tab',document.hidden);soundFX();
});
function labelSpot(id,label,pressed){
  const b=$(id);
  b.querySelector('.tag').textContent=label;
  b.setAttribute('aria-label',label);
  if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
}
function sky(){
  root.classList.toggle('day',isDay);
  root.classList.toggle('still',!raining);
  $('weatherIcon').innerHTML=icon(raining?'rain':isDay?'sun':'moon');
  if(!focusUntil)$('edition').textContent=isDay?'Day Shift':'After Hours';
  labelSpot('window',raining?'Turn rain off':'Turn rain on',raining);
  labelSpot('lamp',isDay?'Switch to night':'Switch to day',isDay);
  scene.querySelector('img').alt=(isDay?'Day':'Night')+' in Sylhet, '+(raining?'raining':'dry')+'. Lily sleeps beside a laptop, monitor, home server and two docked gamepads.';
}
function lamp(){
  isDay=!isDay;sky();paintKeys();
  say((isDay?'Daylight':'Nightfall')+' · '+(raining?'Rain on.':'Clear skies.'));
}
function rain(){
  raining=!raining;sky();soundFX();
  say(!raining?'Rain off.':reduced.matches?'Rain on. Motion stays reduced.':'Rain on · '+(isDay?'Sunshower!':'Monsoon night.'));
}
function barState(){
  root.classList.toggle('bar-off',!lightOn);
  labelSpot('lightbar','Turn light bar '+(lightOn?'off':'on'),lightOn);
}
function lightBar(){
  lightOn=!lightOn;save('lightbar',lightOn);barState();
  say(lightOn?'Light bar on.':'Light bar off.');
}
// Remap only LED pixels on the built-in keyboard at the artwork's native resolution.
function paintKeys(){
  const canvas=$('keys'),img=scene.querySelector(isDay?'#daylight':'img');
  labelSpot('rgb','Laptop RGB · '+presets[rgb]);
  canvas.hidden=!rgb;
  if(!rgb||!img.complete||!img.naturalWidth)return;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,433,584,244,58,0,0,244,58);
  const pixels=ctx.getImageData(0,0,244,58),d=pixels.data;
  const colors=[[230,39,29],[60,255,205],[255,176,41],[181,93,255],[138,215,255],null,[54,63,67]];
  const spectrum=[colors[0],colors[2],[226,239,91],colors[1],colors[4],colors[3],[255,102,166]];
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],x=(i/4)%244,y=Math.floor(i/976);
    if(r<48||r<g*1.48||r<b*1.48||x<3+y*.46){d[i+3]=0;continue;}
    const c=rgb===5?spectrum[Math.max(0,Math.min(6,Math.floor((x-y*.46)/31)))]:colors[rgb];
    const strength=Math.min(1,Math.max(0,(r-g)/185));
    for(let j=0;j<3;j++)d[i+j]=[22,34,40][j]*(1-strength)+c[j]*strength;
  }
  ctx.putImageData(pixels,0,0);
}
function keyboardRGB(){
  rgb=(rgb+1)%presets.length;save('rgb',rgb);paintKeys();
  say(rgb===5?'Rainbow! RGB makes everything faster. Allegedly.':presets[rgb]+'.');
}
function camera(index=0){
  show('Lily · Photo album','<div id="albumFrame"><img id="photo" alt=""></div><div class="labelrow"><span id="caption"></span><span id="frame"></span></div><div class="actions" id="albumNav">'+btn('prev','Previous')+key('next','Next photo')+'</div><small>Photos by Sahed · Sylhet, Bangladesh</small>','camera');
  function move(dir){
    index=(index+dir+album.length)%album.length;
    const [filename,caption,alt,width,height]=album[index];
    $('photo').width=width;$('photo').height=height;
    $('photo').src='./album/'+filename;
    $('photo').alt=alt;$('caption').textContent=caption;$('frame').textContent=(index+1)+' / '+album.length;
  }
  action('prev',()=>move(-1));action('next',()=>move(1));move(0);
  const keyDown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}};
  window.addEventListener('keydown',keyDown);
  let start;
  $('albumFrame').ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
  $('albumFrame').ontouchcancel=()=>{start=null;};
  $('albumFrame').ontouchend=e=>{if(!start)return;const end=e.changedTouches[0],diff=end.clientX-start.clientX;if(Math.abs(diff)>40&&Math.abs(diff)>Math.abs(end.clientY-start.clientY))move(diff<0?1:-1);};
  closing=()=>{window.removeEventListener('keydown',keyDown);$('photo').removeAttribute('src');};
}
let bubbleTimer;
function reaction(message){
  if(!muted){$('purr').currentTime=0;$('purr').play().catch(()=>{});}
  root.classList.add('petting');
  $('reaction').innerHTML='<span id="bubble"></span><span class="heart" style="left:16%;top:63%">'+icon('heart')+'</span>';
  $('bubble').textContent=message;
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>{$('reaction').replaceChildren();root.classList.remove('petting');},2400);
}
function pet(){
  if(offline){reaction('Who, me?');say('Lily’s awake. Check the server.');return;}
  pets++;reaction(['Prrrr…','One more?','Mrrp!'][pets-1]);
  if(pets===3){awake=true;network(true);return;}
  say(pets===1?'Lily purrs in his sleep.':'He stirs. One paw finds a cable…');
}
function network(down){
  offline=down;root.classList.toggle('down',down);
  $('netlabel').textContent=down?'Link down':'Lab online';
  $('signal').innerHTML=icon(down?'x':'signal');
  $('link').setAttribute('aria-label',down?'Link down. Open support drill':'Home lab online. Open server');
  labelSpot('server',down?'Link down!':'Home server');
  root.classList.toggle('awake',down && awake);
  if(down)say(awake?'Lily knocked a cable loose! Check the server.':'Lab offline. Check the server.');
  else {awake=false;pets=0;say('Lab back online. Lily pleads innocent.');}
}
function server(){
  if(offline){
    show('mittensNAS · Link down','<h3>Jellyfin and Navidrome are down</h3><p>The gateway responds. The server has power, but its Ethernet light is dark. Where do you start?</p><div class="stack">'+btn('app','Restart Jellyfin')+btn('cable','Check the Ethernet cable')+btn('dns','Change the DNS resolver')+'</div><p class="answer" role="status" id="result"></p><small>Local support simulation · No live connection</small>','server');
    action('app',()=>$('result').textContent='Two services failed together. Check what they share first.');
    action('dns',()=>$('result').textContent='DNS maps names to addresses. Look at the physical link light first.');
    action('cable',()=>{
      network(false);
      show('Incident resolved','<h3>Link restored</h3><p>The plug was under Lily’s paw. Reseating it brought the link light back. Both services respond again.</p><p><b>Handover</b> · One host affected. Cable reseated and both services tested.</p><div class="actions">'+key('back','Back to desk')+btn('lilyPhoto','See the culprit')+'</div>','server');
      action('back',dismiss);action('lilyPhoto',()=>camera(Math.max(0,album.findIndex(p=>p[0]==='shift.jpg'))));
    });
    return;
  }
  show('mittensNAS · Home lab','<h3>One Debian server, two ways in</h3><p>At home I stream films with Jellyfin and music with Navidrome. When I’m away, I use Tailscale to reach the same machine.</p><p>Want to take a support shift? I’ve left a small network problem for you.</p><div class="actions">'+key('fault','Start a support drill')+btn('term','Terminal')+'</div><small>The lab is simulated. It never connects to my private server.</small>','server');
  action('fault',()=>{network(true);server();});action('term',terminal);
}
function terminal(){
  const cmds=['help','whoami','ping mittens','ip addr','ls','sudo','pet','clear','exit'];
  show('guest@sahedos ~','<pre role="log" id="log"></pre><form id="command"><span>$</span><input id="line" aria-label="Terminal command" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="72" placeholder="help">'+key('run','Run')+'</form><div class="cmds"></div>'+btn('checkServer','Check server')+'<small>Simulated shell · Commands only affect this room.</small>','terminal',true);
  const log=$('log'),input=$('line');
  log.textContent='SahedOS / Sylhet / Guest session\nTry "ping mittens" to test the lab.\n';
  const history=[];let cursor=0;
  function run(line){
    const op=line.toLowerCase().trim().replace(/\s+/g,' ');
    input.value='';
    if(!op)return;
    history.push(op);cursor=history.length;
    log.append('$ '+op+'\n');
    let result;
    switch(op){
      case 'clear':log.textContent='';break;
      case 'help':result=cmds.join(' · ');break;
      case 'whoami':result='guest. Sahed studies networks, Lily runs the place.';break;
      case 'ls':result='album/   arcade/   mittensNAS/   treats/';break;
      case 'ip addr':result='eth0   192.0.2.20/24   UP\nGateway   192.0.2.1';break;
      case 'ping mittens':case 'ping mittensnas':case 'ping 192.0.2.8':result=offline?'Request timed out. Check mittensNAS.':'Reply from mittensNAS (192.0.2.8) · 1 ms';break;
      case 'ping 192.0.2.1':result='Reply from gateway · 1 ms';break;
      case 'sudo':result='Permission denied. The administrator requires tuna.';break;
      case 'pet':pet();result=$('note').textContent;break;
      case 'exit':dismiss();return;
      default:result='Unknown command. Type help.';
    }
    if(result)log.append(result+'\n');
    log.scrollTop=log.scrollHeight;
  }
  for(const name of cmds.slice(0,-1)){
    const b=document.createElement('button');b.className='choice';b.textContent=name;b.onclick=()=>run(name);document.querySelector('.cmds').append(b);
  }
  input.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();cursor=Math.max(0,Math.min(cursor+(e.key==='ArrowUp'?-1:1),history.length));input.value=history[cursor]||'';
  };
  $('command').onsubmit=e=>{e.preventDefault();run(input.value);input.focus();};
  action('checkServer',server);
  if(!matchMedia('(pointer:coarse)').matches)input.focus();
}

// Desk apps
function about(){
  show('About Sahed','<h3>Hi, I’m Sahed.</h3><p>I live in Sylhet, Bangladesh. I used to build websites. These days I’m studying for the CCNA and learning what happens between typing an address and seeing a page.</p><p>When I’m away from the terminal, I play chess, take photos and record games. Lily is my cat. He’s the one asleep on the job.</p><div class="actions"><a class="key" target="_blank" rel="noopener noreferrer" href="https://github.com/sahed009">GitHub</a><a class="key" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/@notstillsahed">Not Still Sahed</a>'+btn('album','Meet Lily')+'</div>','paw');
  action('album',()=>camera());
}
const shelves=[
  ['Silksong','Boss fights, close calls and a very long journey through Pharloom.','Silksong'],
  ['Nine Sols','I started recording this one for the story. The parries have my attention too.','Nine Sols'],
  ['Stray','A cat exploring a city. Lily would take a longer nap.'],
  ['Hades','In my library for the next trip to the underworld.'],
  ['Portal 2','On the puzzle shelf, next to the cube.']
];
function collection(){
  show('8BitDo · Game shelf','<h3>Not Still Sahed</h3><p>My games and the stories I record, usually without commentary.</p><div id="shelf" class="cmds"></div><div id="gameNote"></div><div class="rule"></div><div class="actions"><a href="https://www.youtube.com/@notstillsahed" rel="noopener noreferrer" target="_blank" class="key">My YouTube</a>'+btn('play','Open arcade')+'</div>','pad',true);
  const select=i=>{
    const [name,note,search]=shelves[i];
    $('gameNote').innerHTML='<p><b>'+name+'</b> · '+note+'</p>'+(search?'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/@notstillsahed/search?query='+encodeURIComponent(search)+'">Find my '+name+' videos</a>':'');
    [...$('shelf').children].forEach((b,n)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',i===n);});
  };
  shelves.forEach(([name],i)=>{
    const tab=document.createElement('button');tab.className='choice';tab.textContent=name;tab.onclick=()=>select(i);$('shelf').append(tab);
  });
  select(0);action('play',arcade);
}
const sunset='<svg viewBox="0 0 100 54" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="#ff9857" d="M0 0h100v54H0z"/><path fill="#f87452" d="M0 0h100v8H0zM0 12h33v2H0zm73 4h27v2H73z"/><path fill="#ffeb94" d="M46 9h9v2h3v3h2v3h2v8H39v-8h2v-3h2v-3h3z"/><path fill="#37727c" d="M0 17h9v3h5v2h5v2h8v-2h5v-3h6v2h4v3h5v2h8v-2h5v-2h5v-2h4v-3h8v3h9v3h14v31H0z"/><path fill="#123c4d" d="M0 26h9v-1h8v3h7v1h6v2h13v2h18v-2h10v-3h6v-2h5v-2h6v-2h12v32H0Z"/><path fill="#edb36c" d="M30 34h40v1H30zm8 3h20v1H38zm6 3h18v1H44zm3 4h9v1h-9zm-3 4h13v1H44z"/><path fill="#082131" d="M0 36h10v3h5v3h8v3h7v3h9v6H0zm100 1H90v3H80v4h-6v4H63v6h37z"/></svg>';
const walls=[['Orbit',''],['Sunset',sunset],['Sylhet clock','<small>SYLHET</small><time></time>']];
let wallpaper=read('wall',0);
function paint(){
  if(!Number.isInteger(wallpaper)||!walls[wallpaper])wallpaper=0;
  $('display').className=wallpaper===2?'clock':'';
  $('display').innerHTML=walls[wallpaper][1];tick();
}
paint();
function monitor(){
  show('SahedOS · Desktop','<h3>Choose a wallpaper</h3><div id="walls" class="rows"></div><div class="rule"></div><div class="actions">'+key('apps','Open apps')+btn('profile','About Sahed')+'</div>','screen',true);
  walls.forEach(([name,art],i)=>{
    const b=document.createElement('button');b.className='choice screen-option'+(i===wallpaper?' active':'');
    b.setAttribute('aria-pressed',i===wallpaper);b.setAttribute('aria-label',name);
    b.innerHTML='<span class="wall-sample '+(!i?'original':'')+'">'+(i===2?'<time></time>':art)+'</span>'+name;
    b.onclick=()=>{wallpaper=i;save('wall',i);paint();dismiss();say(name+' wallpaper set.');};
    $('walls').append(b);
  });
  tick();action('apps',explore);action('profile',about);
}
let focusUntil=0, focusTimer, focusLength=25;
function timerTick(){
  const duration=focusUntil?Math.max(0,Math.ceil((focusUntil-Date.now())/1000)):focusLength*60;
  const time=String(Math.floor(duration/60)).padStart(2,'0')+':'+String(duration%60).padStart(2,'0');
  if(focusUntil && duration===0){
    for(const m of [5,15,25]){if($('t'+m))$('t'+m).disabled=false;}
    clearInterval(focusTimer);focusUntil=0;say('Time for a stretch.');
    if(dialog.open&&$('focusClock')){$('focusState').textContent='Session complete. Stretch like Lily!';$('focusToggle').textContent='Start again';}
  }
  if($('focusClock'))$('focusClock').textContent=time;
  $('edition').textContent=focusUntil?'Focus '+time:isDay?'Day Shift':'After Hours';
  document.title=focusUntil?time+' · SahedOS':'SahedOS · After Hours';
}
function coffee(){
  show('Coffee · Focus timer','<div class="center"><p id="focusState">'+(focusUntil?'Session in progress':'Choose a session')+'</p><output class="big" id="focusClock"></output><div class="actions center">'+[5,15,25].map(m=>btn('t'+m,m+' min')).join('')+'</div><div class="actions center stack">'+key('focusToggle',focusUntil?'Stop and reset':'Start timer')+'</div><small>The timer keeps running while you explore. Reloading the page resets it.</small></div>','cup');
  const select=m=>{
    focusLength=m;
    [5,15,25].forEach(t=>{$('t'+t).classList.toggle('active',t===m);$('t'+t).disabled=!!focusUntil;});
    timerTick();
  };
  [5,15,25].forEach(m=>action('t'+m,()=>select(m)));select(focusLength);
  action('focusToggle',()=>{
    if(focusUntil){clearInterval(focusTimer);focusUntil=0;coffee();return;}
    focusUntil=Date.now()+focusLength*60000;focusTimer=setInterval(timerTick,1000);coffee();
  });
}
const objects=[
  ['cat','Pet Lily','paw',9,641,332,192,pet],
  ['camera','Lily’s album','camera',1483,48,154,126,camera],
  ['monitor','Desktop','screen',675,334,530,296,monitor],
  ['laptop','Terminal','terminal',397,400,273,176,terminal],
  ['rgb','Laptop RGB','lamp',420,577,250,86,keyboardRGB],
  ['lightbar','Light bar','lamp',788,269,302,65,lightBar],
  ['collection','Game shelf','pad',1239,672,189,158,collection],
  ['arcade','Arcade','play',1431,672,204,158,()=>arcade()],
  ['server','Home server','server',1218,493,214,174,server],
  ['numbers','Subnet quiz','menu',1078,670,116,110,()=>quiz()],
  ['rook','Chess','rook',1265,401,90,91,()=>chess()],
  ['cube','Cube timer','cube',399,750,105,99,()=>cube()],
  ['coffee','Focus timer','cup',344,665,102,85,coffee],
  ['lamp','Day / night','lamp',1377,228,265,190,lamp],
  ['window','Rain','rain',130,53,540,346,rain],
  ['books','About Sahed','book',1249,8,228,164,about]
];
const discovered=read('found',[]);
const found=new Set(Array.isArray(discovered)?discovered:[]);
for(const [id,name,ico,x,y,w,h] of objects){
  const spot=document.createElement('button');
  spot.id=id;spot.dataset.id=id;spot.className='spot'+(found.has(id)?' found':'')+(y<120?' above':'');
  spot.setAttribute('aria-label',name);
  spot.style.cssText='--x:'+x/16.72+'%;--y:'+y/9.41+'%;--w:'+w/16.72+'%;--h:'+h/9.41+'%';
  spot.innerHTML='<span aria-hidden="true" class="dot"></span><span class="tag">'+name+'</span>';
  spot.onfocus=()=>{if(wideRoom&&spot.matches(':focus-visible'))look((x+w/2)/1672);};
  spot.onclick=()=>activate(id);
  $('spots').append(spot);
}
sky();barState();paintKeys();
for(const img of scene.querySelectorAll('img'))img.addEventListener('load',paintKeys);
function activate(id,pan=false){
  const [,,,x,,w,,fn]=objects.find(item=>item[0]===id);
  if(pan && wideRoom)look((x+w/2)/1672);
  if(!found.has(id)){found.add(id);save('found',[...found]);$(id).classList.add('found');}
  fn();
}
function explore(){
  const count=objects.filter(o=>found.has(o[0])).length;
  show('Explore the room','<div class="labelrow"><span>'+(count===objects.length?'All found! Lily approves.':'Objects found')+'</span><span id="progress">'+count+' / '+objects.length+'</span></div><div class="meter"><div style="width:'+100*count/objects.length+'%"></div></div><div class="rows" id="menu"></div><small>Try petting Lily three times. Keyboard shortcuts are H for hints, M for sound, E for Explore and Esc to close.</small>','menu',true);
  for(const [id,name,ico] of objects){
    const b=document.createElement('button');b.className='choice'+(found.has(id)?' found':'');
    b.innerHTML=icon(ico)+(id==='rgb'?name:$(id).getAttribute('aria-label'));b.onclick=()=>{dismiss();activate(id,true);};$('menu').append(b);
  }
}
for(const [id,x,y,w,h,to] of [['keyboard',665,717,316,103,'laptop'],['mouse',994,732,84,82,'monitor'],['stand',1472,418,165,246,'lamp'],['plant',31,420,181,218,'books'],['glasses',726,662,137,52,'books']]){
  const s=document.createElement('div');s.className='spot extra';s.setAttribute('aria-hidden','true');
  s.style.cssText='--x:'+x/16.72+'%;--y:'+y/9.41+'%;--w:'+w/16.72+'%;--h:'+h/9.41+'%';
  s.onclick=()=>activate(to);$('spots').append(s);
}
action('brand',()=>activate('books'));action('link',()=>activate('server'));action('explore',explore);
document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  const callback={h:hints,m:toggleSound,e:explore,f:fullscreen}[e.key.toLowerCase()];
  if(callback){e.preventDefault();callback();}
});
