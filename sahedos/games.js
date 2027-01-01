'use strict';
// Each game releases its keyboard hooks and timers when another window opens.
function randomize(values){
  const a=values.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function record(keyName,score,lower=false){
  const old=read(keyName,null);
  const best=old===null|| (lower?score<old:score>old)?score:old;
  save(keyName,best);return best;
}
function arcade(){
  show('Fantech · Arcade','<h3>Choose a game</h3><div class="stack">'+
    btn('packets',icon('server')+'Packet Catch')+btn('memoryBtn',icon('paw')+'Desk Pairs')+
    btn('mateBtn',icon('rook')+'Mate in One')+btn('quizBtn',icon('terminal')+'Subnet Sprint')+
    '</div><small>High scores stay in this browser.</small>','pad');
  action('packets',packetCatch);
  action('memoryBtn',memory);
  action('mateBtn',()=>chess());
  action('quizBtn',quiz);
}
function packetCatch(){
  show('Arcade · Packet Catch','<div class="labelrow"><span id="score">Score 0</span><span id="lives">Lives 3</span><span id="best"></span></div><canvas id="field" width="240" height="132" aria-label="Move the receiver under mint packets. Avoid red crosses."></canvas><div class="actions" id="steer">'+btn('left','Left')+key('go','Start')+btn('right','Right')+'</div><p class="answer" role="status" id="gameNote">Catch mint packets. Dodge the red crosses.</p><div class="actions">'+btn('otherGames','Arcade','plain')+'</div><small>Hold Left or Right, use the arrow keys, or drag across the playfield. Space pauses.</small>','play');
  const canvas=$('field'),ctx=canvas.getContext('2d');
  const dirs=new Set();
  let player=104,frame=0,items=[],mode='ready',lives=3,points=0,last=0,next=0,elapsed=0,flash=0;
  function hud(){
    $('best').textContent='Best '+read('packets',0);
    $('lives').textContent='Lives '+lives;
    $('score').textContent='Score '+points;
  }
  const block=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h);};
  function draw(){
    block(0,0,240,132,flash>0?'#522832':'#061c28');
    for(let x=0;x<240;x+=16)for(let y=6;y<112;y+=16)block(x,y,1,1,'#255462');
    for(let i=0;i<16;i++){
      const h=6+(i*7%17);
      block(i*16,132-h,14,h,'#0e3844');
      if(i%2)block(i*16+2,134-h,3,2,'#a57736');
    }
    block(0,120,240,1,'#408284');
    for(const item of items){
      const {x,y,good}=item;
      if(good){
        block(x,y,12,9,'#69efd3');block(x+2,y+2,8,5,'#154853');
        block(x+3,y+3,3,1,'#69efd3');block(x+8,y+5,1,1,'#69efd3');
      }else{
        for(let i=0;i<4;i++){
          block(x+2*i,y+2*i,4,3,'#ff735a');block(x+6-2*i,y+2*i,4,3,'#ff735a');
        }
      }
    }
    block(player,111,32,7,'#ec9736');block(player,110,32,4,'#ffda7f');block(player,107,4,5,'#ffda7f');block(player+28,107,4,5,'#ffda7f');
    block(player+3,115,19,1,'#1c3a3a');block(player+26,115,3,1,'#1c3a3a');
  }
  function spawn(){
    const good=Math.random()>.27||elapsed<2;
    items.push({x:4+Math.floor(Math.random()*220),y:-10,good,v:39+Math.min(70,elapsed*1.65)});
    next=Math.max(.44,1.04-elapsed*.013);
  }
  function loseLife(){
    flash=.12;lives--;
    if(lives===0){
      mode='over';dirs.clear();$('go').textContent='Retry';
      $('gameNote').textContent='Shift over. You delivered '+points+' packet'+(points===1?'':'s')+'.';
    }
  }
  function loop(now){
    if(mode!=='running')return;
    const dt=Math.min(.05,(now-last)/1000);last=now;
    elapsed+=dt;next-=dt;flash-=dt;
    player=Math.min(208,Math.max(0,player+dt*165*(Number(dirs.has('right'))-Number(dirs.has('left')))));
    if(next<=0)spawn();
    for(const item of items){
      item.y+=dt*item.v;
      const caught=item.y>=99 && item.y<=110 && item.x+11>player && item.x<player+32;
      if(!caught&&item.y<=111)continue;
      item.gone=true;
      if(caught && item.good){points++;record('packets',points);}
      else if(item.good||caught)loseLife();
      hud();if(!lives)break;
    }
    items=items.filter(i=>!i.gone);draw();
    if(mode==='running')frame=requestAnimationFrame(loop);
  }
  function toggle(){
    if(mode==='running'){
      cancelAnimationFrame(frame);mode='paused';dirs.clear();$('go').textContent='Resume';$('gameNote').textContent='Paused.';return;
    }
    if(mode==='over'||mode==='ready'){
      items=[];player=104;points=elapsed=next=flash=0;lives=3;hud();
    }
    mode='running';last=performance.now();$('go').textContent='Pause';$('gameNote').textContent='Mint scores a point. Missing one costs a life.';
    frame=requestAnimationFrame(loop);
  }
  function steer(name,on){if(on)dirs.add(name);else dirs.delete(name);$(name).classList.toggle('held',on);}
  for(const id of ['left','right']){
    const button=$(id);
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);steer(id,true);};
    button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>steer(id,false);
    button.onclick=e=>{if(e.detail===0){player=Math.max(0,Math.min(208,player+(id==='left'?-20:20)));draw();}};
  }
  const move=e=>{
    const r=canvas.getBoundingClientRect();
    player=Math.max(0,Math.min(208,(e.clientX-r.left)*240/r.width-16));draw();
  };
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e);};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e);};
  const keys=e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat&&e.type==='keydown')toggle();}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();steer(e.key==='ArrowLeft'?'left':'right',e.type==='keydown');
    }
  };
  const hide=()=>{if(mode==='running')toggle();};
  window.addEventListener('keydown',keys);window.addEventListener('keyup',keys);window.addEventListener('blur',hide);
  action('otherGames',arcade);action('go',toggle);
  hud();items=[{x:56,y:26,good:true},{x:180,y:50,good:false},{x:106,y:76,good:true}];draw();
  closing=()=>{
    cancelAnimationFrame(frame);window.removeEventListener('keydown',keys);window.removeEventListener('keyup',keys);window.removeEventListener('blur',hide);
  };
}
function memory(){
  show('Arcade · Desk Pairs','<div class="labelrow"><span id="moves">Moves 0</span><span id="pairs">Pairs 0 / 6</span></div><div id="memory"></div><p id="matchText" role="status">Find the six matching pairs.</p><div class="actions">'+key('resetDeck','Shuffle')+btn('backArcade','Arcade')+'</div>','paw');
  const shapes=['paw','pad','rook','lamp','cup','camera'];
  let first=null,moves=0,matched=0,timer=0;
  const hide=b=>{b.className='';b.textContent='?';b.setAttribute('aria-label','Card '+b.dataset.n);};
  for(const [i,shape] of randomize(shapes.concat(shapes)).entries()){
    const b=document.createElement('button');
    b.dataset.n=i+1;b.dataset.shape=shape;hide(b);
    b.onclick=()=>{
      if(timer||first===b||b.disabled)return;
      b.className='open';b.innerHTML=icon(shape);b.setAttribute('aria-label',shape);
      if(!first){first=b;return;}
      $('moves').textContent='Moves '+(++moves);
      const other=first;first=null;
      if(other.dataset.shape===shape){
        b.className=other.className='match';b.disabled=other.disabled=true;
        $('pairs').textContent='Pairs '+(++matched)+' / 6';
        if(matched===6){
          $('matchText').textContent='All six in '+moves+' moves! Personal best · '+record('memory',moves,true);
          $('resetDeck').textContent='Play again';
        }
      }else timer=setTimeout(()=>{hide(b);hide(other);timer=0;},740);
    };
    $('memory').append(b);
  }
  action('resetDeck',memory);action('backArcade',arcade);closing=()=>clearTimeout(timer);
}
function question(){
  const prefix=24+Math.floor(Math.random()*7),size=2**(32-prefix);
  const base=size*Math.floor(Math.random()*(256/size));
  const host=base+1+Math.floor(Math.random()*(size-2));
  const n=Math.floor(Math.random()*3);
  const ip='192.0.2.'+host+'/'+prefix;
  const q=['Which network contains '+ip+'?', 'What is the broadcast address for '+ip+'?', 'How many usable host addresses are in a /'+prefix+'?'][n];
  const answer=[base,base+size-1,size-2][n];
  const candidates=n===2?[size-1,size,2*size-2]:[base,base+size-1,host,base===0?1:base-1,base+1,base+size-2];
  const other=[...new Set(candidates)].filter(v=>v!==answer);
  const list=randomize([answer,...randomize(other).slice(0,2)]);
  const desc=n===2?'Subtract the network and broadcast addresses from '+size+'.':('The block size is '+size+'. This block runs from .'+base+' to .'+(base+size-1)+'.');
  return {q,answer,desc,list,label:v=>n===2?String(v):'192.0.2.'+v};
}
function quiz(){
  let round=0,score=0;
  function ask(){
    round++;const {q,answer,desc,list,label}=question();
    show('Subnet Sprint · '+round+'/5','<h3>'+q+'</h3><div id="answers" class="stack"></div><p id="explain" class="answer" role="status">Think in blocks of 2 to the power of (32 minus the prefix).</p><div class="actions stack"><button id="continue" class="key" hidden>Next</button></div>','terminal');
    for(const value of list){
      const b=document.createElement('button');b.className='choice';b.textContent=label(value);
      b.onclick=()=>{
        const ok=value===answer;
        if(ok)score++;
        for(const a of $('answers').children){a.disabled=true;if(a.textContent===label(answer))a.classList.add('active');}
        $('explain').textContent=(ok?'Correct. ':'Answer · '+label(answer)+'. ')+desc;
        $('continue').hidden=false;$('continue').textContent=round===5?'See score':'Next question';$('continue').focus();
      };
      $('answers').append(b);
    }
    action('continue',()=>{
      if(round<5){ask();return;}
      show('Subnet Sprint','<h3>'+score+' correct out of 5</h3><p>Best score on this device · '+record('quiz',score)+' / 5</p><div class="actions">'+key('again','Try again')+btn('backArcade','Arcade')+'</div>','terminal');
      action('again',quiz);action('backArcade',arcade);
    });
  }
  ask();
}

// Sparse back-rank puzzles. No chess engine or game service is involved.
function chess(n=0){
  const puzzles=[
    {king:'g8',guard:['f7','g7','h7'],white:'g1',start:'e1',end:'e8'},
    {king:'a8',guard:['a7','b7'],white:'b1',start:'h5',end:'h8'},
    {king:'d8',guard:['c7','d7','e7'],white:'b2',start:'a3',end:'a8'}
  ];
  const puzzle=puzzles[n];
  show('Chess · Mate in one','<p>White to move. Select the rook, then its destination.</p><div id="board" aria-label="Chessboard"></div><p role="status" id="feedback" class="answer">Puzzle '+(n+1)+' of '+puzzles.length+'</p><div class="actions" style="margin-top:12px"><button class="key" id="newChess" hidden>Next puzzle</button>'+btn('backArcade','Arcade','plain')+'</div>','rook');
  const board=$('board');
  const pieces={[puzzle.king]:['♚','Black king'],[puzzle.white]:['♚','White king'],[puzzle.start]:['♜','White rook']};
  puzzle.guard.forEach(p=>pieces[p]=['♟','Black pawn']);
  let selected=false,solved=false;
  function draw(){
    board.replaceChildren();
    for(let rank=8;rank>=1;rank--) for(let file=0;file<8;file++){
      const square='abcdefgh'[file]+rank;
      const [symbol,label]=pieces[square]||['','Empty'];
      const b=document.createElement('button');
      b.className='tile '+((file+rank)%2===0?'light':'dark')+(label.startsWith('White')?' white':'')+(solved&&square===puzzle.end?' done':'');
      b.textContent=symbol;b.setAttribute('aria-label',square+' '+label);b.setAttribute('data-square',square);
      b.onclick=()=>{
        if(solved)return;
        if(square===puzzle.start){
          selected=!selected;b.classList.toggle('chosen',selected);
          $('feedback').textContent=selected?'Rook selected. Where can it give check?':'Select your rook.';
        }else if(selected&&square===puzzle.end){
          selected=false;solved=true;pieces[puzzle.end]=pieces[puzzle.start];delete pieces[puzzle.start];
          $('feedback').textContent='R'+puzzle.end+'# · The king’s own pawns block its escape!';
          $('newChess').hidden=false;
          if(n===puzzles.length-1)$('newChess').textContent='Play again';
          draw();
        }else $('feedback').textContent=selected?'Look along the back rank.':'Start with the white rook on '+puzzle.start+'.';
      };
      board.append(b);
    }
  }
  action('newChess',()=>chess((n+1)%puzzles.length));action('backArcade',arcade);draw();
}
function cube(){
  const seq=[];
  while(seq.length<18){
    const face='UDLRFB'[Math.floor(Math.random()*6)];
    if(seq.length&&seq[seq.length-1][0]===face)continue;
    seq.push(face+['','2',"'"][Math.floor(Math.random()*3)]);
  }
  show('Cube · Practice timer','<p>Scramble your cube with these moves.</p><p id="scramble"></p><output id="timer" class="big" aria-live="off">0.00</output><div class="actions">'+key('start','Start timer')+btn('shuffle','New scramble')+'</div><small id="bestCube"></small><small>Tap the timer button or press Space. Closing ends this attempt.</small>','cube');
  $('scramble').textContent=seq.join(' ');
  let start=null,frame,finished=false;
  function best(){
    const value=read('cube',null);
    $('bestCube').textContent=value!==null?'Personal best · '+Number(value).toFixed(2)+' s':'First solve on this device';
  }
  function update(){ $('timer').textContent=((performance.now()-start)/1000).toFixed(2); }
  function loop(){update();frame=requestAnimationFrame(loop);}
  function toggle(){
    if(finished){cube();return;}
    if(start===null){start=performance.now();loop();$('start').textContent='Stop timer';$('shuffle').hidden=true;}
    else {cancelAnimationFrame(frame);update();finished=true;record('cube',Number($('timer').textContent),true);best();$('start').textContent='Next solve';}
  }
  const keypress=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();}};
  action('start',toggle);action('shuffle',cube);best();
  window.addEventListener('keydown',keypress);
  closing=()=>{window.removeEventListener('keydown',keypress);cancelAnimationFrame(frame);};
}
