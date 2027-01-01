'use strict';
// Media is same-origin. The audio element stays sourceless until the first Play gesture.
const records=[
  {title:'Wispy Whiskers',file:'wispy-whiskers',album:'Cat Nap',url:'https://purrplecat.itch.io/cat-nap'},
  {title:'Wonderment',file:'wonderment',album:'Signs of Life',url:'https://purrplecat.itch.io/signs-of-life'},
  {title:'Wonderland',file:'wonderland',album:'Ice Palace',url:'https://purrplecat.itch.io/ice-palace'}
];
const deck=$('deck'),modes=['Off','All','One'];
let track=Number(read('track',0)),repeatMode=Number(read('repeat',1));
if(!Number.isInteger(track)||!records[track])track=0;
if(!Number.isInteger(repeatMode)||!modes[repeatMode])repeatMode=1;
let shuffled=read('shuffle',false)===true,historyStack=[],queue=[];
let musicLevel=levelValue('musicVolume',.48),audioMessage='';
deck.volume=musicLevel;
$('music').innerHTML=icon('music');
action('music',player);
function syncPlayer(){
  const current=records[track],playing=!deck.paused;
  $('music').classList.toggle('playing',playing);
  $('music').title=playing?'Playing '+current.title:'Music player';
  if(!$('trackTitle'))return;
  $('trackTitle').textContent=current.title;
  $('trackInfo').textContent='Purrple Cat · '+current.album;
  $('playMusic').textContent=playing?'Pause':'Play';
  $('mix').setAttribute('aria-pressed',shuffled);
  $('mix').textContent='Shuffle '+(shuffled?'on':'off');
  $('repeat').textContent='Repeat '+modes[repeatMode];
  $('playerStatus').textContent=audioMessage||((track+1)+' / '+records.length+' · '+(playing?'Playing':deck.ended?'Ended':deck.hasAttribute('src')?'Paused':'Ready'));
  $('rainMix').textContent=!raining?'Rain off':muted?'Rain muted':'Rain on';
  $('rainMix').setAttribute('aria-pressed',raining&&!muted);
}
function blocked(){
  audioMessage='Playback unavailable. Tap Play to retry.';
  syncPlayer();say(audioMessage);
}
function playTrack(){
  if(muted)toggleSound();
  audioMessage='';
  const file='./music/'+records[track].file+'.mp3';
  if(deck.getAttribute('src')!==file||deck.error)deck.src=file;
  deck.play().catch(e=>{if(e.name!=='AbortError')blocked();});
}
function chooseTrack(dir,ended=false){
  const play=ended||!deck.paused;
  if(ended&&repeatMode===2){deck.currentTime=0;playTrack();return;}
  if(ended&&repeatMode===0&&(shuffled?!queue.length:track===records.length-1)){
    audioMessage='End of playlist.';syncPlayer();return;
  }
  if(shuffled&&dir<0&&historyStack.length){
    queue.unshift(track);track=historyStack.pop();
  }else if(shuffled&&dir>0){
    if(!queue.length)queue=randomize(records.map((r,i)=>i).filter(i=>i!==track));
    historyStack.push(track);if(historyStack.length>32)historyStack.shift();
    track=queue.shift();
  }else{
    track=(track+dir+records.length)%records.length;
    queue=[];historyStack=[];
  }
  save('track',track);audioMessage='';
  deck.pause();deck.removeAttribute('src');deck.load();
  if(play)playTrack();
  syncPlayer();
}
deck.addEventListener('playing',syncPlayer);
deck.addEventListener('pause',syncPlayer);
deck.addEventListener('ended',()=>chooseTrack(1,true));
deck.addEventListener('error',()=>{if(deck.hasAttribute('src'))blocked();});
function player(){
  show('Monsoon · Music','<div class="record"><span>'+icon('music')+'</span><div><h3 id="trackTitle"></h3><div id="trackInfo"></div><small id="playerStatus" role="status"></small></div></div>'+
    '<div class="actions transport">'+btn('previousTrack','Previous')+key('playMusic','Play')+btn('nextTrack','Next')+'</div>'+
    '<div class="actions compact">'+btn('mix','Shuffle')+btn('repeat','Repeat')+'</div><div class="rule"></div>'+
    ['Music','Rain'].map((label,i)=>'<label class="volume">'+label+'<input type="range" min="0" max="100" id="vol'+i+'" aria-label="'+label+' volume"><output id="pct'+i+'"></output></label>').join('')+
    '<div class="actions compact">'+btn('rainMix','Rain')+btn('credits','Music credits','plain')+'</div>'+
    '<small>Music by Purrple Cat · CC BY 4.0<br>Mute pauses music. Press Play to resume.</small>','music');
  action('playMusic',()=>{
    if(!deck.paused){deck.pause();return;}
    if(shuffled&&!queue.length&&!deck.hasAttribute('src'))queue=randomize(records.map((r,i)=>i).filter(i=>i!==track));
    if(deck.ended&&repeatMode===0){
      track=0;save('track',0);historyStack=[];
      queue=shuffled?randomize(records.map((r,i)=>i).filter(i=>i!==track)):[];
    }
    playTrack();
  });
  action('nextTrack',()=>chooseTrack(1));action('previousTrack',()=>chooseTrack(-1));
  action('mix',()=>{
    shuffled=!shuffled;
    queue=shuffled?randomize(records.map((r,i)=>i).filter(i=>i!==track)):[];
    historyStack=[];save('shuffle',shuffled);syncPlayer();
  });
  action('repeat',()=>{repeatMode=(repeatMode+1)%modes.length;save('repeat',repeatMode);syncPlayer();});
  action('rainMix',()=>{
    if(!raining||!muted)rain();
    if(muted)toggleSound();
    syncPlayer();
  });
  [musicLevel,rainLevel].forEach((level,i)=>{
    const slider=$('vol'+i),pct=$('pct'+i);
    slider.value=Math.round(level*100);pct.textContent=slider.value+'%';
    slider.oninput=()=>{
      const value=Number(slider.value)/100;pct.textContent=slider.value+'%';
      if(i){rainLevel=value;save('rainVolume',value);soundFX();}
      else{musicLevel=value;deck.volume=value;save('musicVolume',value);}
    };
  });
  action('credits',credits);syncPlayer();
}
function credits(){
  const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
  const cc=link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0');
  show('Music credits','<h3>Music by Purrple Cat</h3><p>'+link('https://purrplecat.com','Artist website')+' · '+link('https://www.freelofi.com/','Free Lofi Picks')+'</p>'+
    '<section id="creditList">'+records.map(r=>'<p><b>'+r.title+'</b> · Purrple Cat<br>'+link(r.url,r.album+' · source')+' · '+cc+'</p>').join('')+'</section>'+
    '<p>All three tracks use the Creative Commons Attribution 4.0 International license. Original MP3 audio preserved. Cover images removed and credit tags updated.</p>'+key('backMusic','Back to player'),'music');
  action('backMusic',player);
}
