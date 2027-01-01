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
    btn('mateBtn',icon('rook')+'Chess puzzles')+btn('ticBtn',icon('menu')+'Tic-Tac-Toe')+btn('quizBtn',icon('terminal')+'Subnet Sprint')+
    '</div><small>High scores stay in this browser.</small>','pad');
  action('packets',packetCatch);
  action('memoryBtn',memory);
  action('mateBtn',()=>chess());
  action('quizBtn',quiz);action('ticBtn',ticTacToe);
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

// The board accepts every winning continuation verified by the offline solver.
const files='abcdefgh';
function position(fen){
  const pieces={};
  fen.split(' ')[0].split('/').forEach((row,i)=>{
    let x=0;
    for(const c of row){
      if(Number(c))x+=Number(c);
      else pieces[files[x++]+(8-i)]=c;
    }
  });
  return pieces;
}
function movePiece(board,uci){
  const from=uci.slice(0,2),to=uci.slice(2,4);
  board[to]=board[from];delete board[from];
}
function gridArrows(board,side){
  board.onkeydown=e=>{
    const x=Array.from(board.children).indexOf(e.target);
    const step={ArrowUp:-side,ArrowDown:side,ArrowRight:1,ArrowLeft:-1}[e.key];
    if(x<0||!step)return;
    e.preventDefault();
    const next=board.children[x+step];
    if(next && (Math.abs(step)>1||Math.floor(x/side)===Math.floor((x+step)/side))){
      e.target.tabIndex=-1;next.tabIndex=0;next.focus();
    }
  };
}
function chess(){
  const levels=['Easy','Intermediate','Advanced'];
  const names={k:'king',q:'queen',b:'bishop',n:'knight',r:'rook',p:'pawn'};
  const symbols={k:'♚',q:'♛',b:'♝',n:'♞',r:'♜',p:'♟'};
  const saved=read('tactics',{});
  let level=levels[saved.level]?Number(saved.level):0;
  const completed=new Set(studies.map(s=>s.fen).filter(f=>Array.isArray(saved.done)&&saved.done.includes(f)));
  let streak=+saved.streak||0,best=+saved.best||0,clean=true;
  let puzzle,pieces,lines,ply,selected,solved,waiting,timer,hinted,last,moves;
  show('Chess · Tactics','<div class="labelrow"><label for="level">Level</label><select id="level">'+levels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('')+'</select>'+btn('random','Random','plain')+'</div>'+
    '<div id="counts"></div><div id="task"></div><div id="board" aria-label="Chessboard. Use arrow keys and Enter."></div>'+
    '<div class="answer" role="status" id="feedback"></div><div class="actions compact">'+btn('hint','Hint')+btn('retry','Retry')+key('skip','Skip')+btn('backArcade','Arcade','plain')+'</div>','rook');
  const board=$('board'),feedback=$('feedback');
  $('level').value=level;
  function stats(){
    $('counts').textContent=completed.size+' / '+studies.length+' solved · Streak '+streak+' · Best '+best;
    save('tactics',{level,streak,best,done:[...completed],current:puzzle.fen,clean});
  }
  function draw(){
    for(const b of board.children){
      const sq=b.dataset.square,p=pieces[sq],white=p&&p===p.toUpperCase(),kind=p?.toLowerCase();
      b.textContent=p?symbols[kind]:'';
      b.setAttribute('aria-label',sq+' '+(p?(white?'White ':'Black ')+names[kind]:'Empty'));
      b.setAttribute('aria-pressed',sq===selected);
      b.className='tile '+((files.indexOf(sq[0])+Number(sq[1]))%2?'dark':'light')+
        (white?' white':'')+(sq===selected?' chosen':sq===last?' done':'');
    }
  }
  function loadPuzzle(next,pristine=true){
    clearTimeout(timer);puzzle=next;clean=pristine;
    pieces=position(next.fen);lines=next.lines;ply=0;moves=[];
    selected=last=null;solved=waiting=hinted=false;
    $('skip').textContent='Skip';$('hint').disabled=false;dialog.scrollTop=0;
    const goal=next.code.startsWith('M')?'Mate':next.code==='C1'?'Take the loose piece':'Win a piece safely';
    $('task').textContent='White · '+goal+' in '+next.code[1];
    feedback.textContent='Select a white piece, then its destination.';
    stats();draw();
  }
  function choose(random=false){
    let pool=studies.filter(p=>p.level===level&&p!==puzzle);
    const fresh=pool.filter(p=>!completed.has(p.fen));
    if(!random&&fresh.length)pool=fresh;
    loadPuzzle(random?randomize(pool)[0]:pool[0]);
  }
  function play([uci,san]){
    movePiece(pieces,uci);last=uci.slice(2,4);moves.push(san);ply++;draw();
  }
  function square(sq){
    if(waiting||solved)return;
    const p=pieces[sq];
    if(p&&p===p.toUpperCase()){
      selected=sq===selected?null:sq;
      feedback.textContent=selected?'Move the '+names[p.toLowerCase()]+' from '+sq+'.':'Selection cleared.';
      draw();return;
    }
    if(!selected){feedback.textContent='White to move. Pick a white piece.';return;}
    const valid=lines.filter(line=>line[ply][0]===selected+sq);
    if(!valid.length){
      streak=0;clean=false;stats();
      feedback.textContent='Try another move. Your '+names[pieces[selected].toLowerCase()]+' is still selected.';return;
    }
    selected=null;lines=valid;hinted=false;play(lines[0][ply]);
    if(ply===lines[0].length){
      solved=true;
      if(clean&&!completed.has(puzzle.fen)){streak++;best=Math.max(best,streak);}
      completed.add(puzzle.fen);stats();
      $('skip').textContent='Next';$('hint').disabled=true;
      feedback.textContent='Solved! '+moves.join(' ')+' · '+puzzle.why;
      if(dialog.scrollHeight>dialog.clientHeight)dialog.scrollTop=dialog.scrollHeight;
      return;
    }
    waiting=true;feedback.textContent='Correct! '+moves.at(-1)+' · Black to move…';
    timer=setTimeout(()=>{
      play(lines[0][ply]);waiting=false;
      feedback.textContent='Black played '+moves.at(-1)+'. Your move.';
    },reduced.matches?0:480);
  }
  for(let rank=8;rank;rank--)for(const file of files){
    const sq=file+rank,b=document.createElement('button');b.dataset.square=sq;
    b.tabIndex=sq==='e1'?0:-1;
    b.onfocus=()=>{for(const tile of board.children)tile.tabIndex=tile===b?0:-1;};
    b.onclick=()=>square(sq);board.append(b);
  }
  gridArrows(board,8);
  function change(random){
    if(!solved)streak=0;
    choose(random);
  }
  $('level').onchange=()=>{level=Number($('level').value);choose();};
  action('random',()=>change(true));action('skip',()=>change(false));
  action('retry',()=>loadPuzzle(puzzle,clean&&!solved));
  action('hint',()=>{
    if(waiting||solved)return;
    const move=lines[0][ply][0];
    feedback.textContent=hinted?'Try '+move.slice(0,2)+' → '+move.slice(2)+'.':ply?'Look at the piece on '+move.slice(0,2)+'.':puzzle.hint;
    hinted=true;
  });
  action('backArcade',arcade);
  closing=()=>clearTimeout(timer);
  const previous=studies.find(p=>p.level===level&&p.fen===saved.current&&!completed.has(p.fen));
  if(previous)loadPuzzle(previous,saved.clean!==false);else choose();
}

const winRows=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(board){
  return winRows.find(([a,b,c])=>board[a]&&board[a]===board[b]&&board[a]===board[c]);
}
function computerMove(board,level){
  const free=board.map((p,i)=>p?-1:i).filter(i=>i>=0);
  if(level==='easy'||(level==='medium'&&Math.random()<.38))return randomize(free)[0];
  function score(turn,depth,alpha,beta){
    const row=winner(board);
    if(row)return board[row[0]]==='O'?10-depth:depth-10;
    if(!board.includes(''))return 0;
    let value=turn==='O'?-20:20;
    for(let i=0;i<9;i++){
      if(board[i])continue;
      board[i]=turn;
      const n=score(turn==='O'?'X':'O',depth+1,alpha,beta);
      board[i]='';
      if(turn==='O'){value=Math.max(value,n);alpha=Math.max(alpha,value);}
      else {value=Math.min(value,n);beta=Math.min(beta,value);}
      if(alpha>=beta)break;
    }
    return value;
  }
  let best=-20,pick;
  for(const i of free){
    board[i]='O';const n=score('X',1,-20,20);board[i]='';
    if(n>best){best=n;pick=i;}
  }
  return pick;
}
function ticTacToe(){
  show('Arcade · Tic-Tac-Toe','<div class="actions compact"><select id="opponent" aria-label="Opponent"><option value="cpu">Computer</option><option value="local">Two players</option></select>'+
    '<select id="strength" aria-label="Computer difficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></div>'+
    '<div class="labelrow" id="scores"></div><div id="tic" aria-label="Tic-Tac-Toe board"></div><div class="answer" id="turn" role="status"></div>'+
    '<div class="actions compact">'+key('restart','Restart')+btn('reset','Reset scores')+btn('backArcade','Arcade','plain')+'</div>','pad');
  const grid=$('tic'),status=$('turn');
  let board,player,ended,timer,points,scoreKey;
  const cpu=()=>$('opponent').value==='cpu';
  function scoreboard(){
    $('scores').textContent='X '+points.X+' · Draw '+points.draw+' · '+(cpu()?'CPU ':'O ')+points.O;
  }
  function play(i){
    if(ended||board[i])return;
    board[i]=player;
    const tile=grid.children[i];
    tile.textContent=player;tile.dataset.mark=player;
    tile.setAttribute('aria-label','Cell '+(i+1)+' '+player);
    const row=winner(board);
    if(row||!board.includes('')){
      ended=true;
      if(row)row.forEach(n=>grid.children[n].classList.add('won'));
      points[row?player:'draw']++;save(scoreKey,points);scoreboard();
      status.textContent=!row?'Draw! Another round?':!cpu()?player+' wins!':player==='X'?'You win!':'Computer wins. Try again!';
      $('restart').textContent='Next round';return;
    }
    player=player==='X'?'O':'X';
    status.textContent=player+' to move.';
    if(cpu()&&player==='O'){
      status.textContent='Computer thinking…';
      timer=setTimeout(()=>play(computerMove(board,$('strength').value)),300);
    }
  }
  function reset(clear=false){
    clearTimeout(timer);ended=false;player='X';board=Array(9).fill('');
    $('strength').hidden=!cpu();
    scoreKey='tic.'+(cpu()?$('strength').value:'local');
    const old=clear?{}:read(scoreKey,{});
    points={X:+old.X||0,O:+old.O||0,draw:+old.draw||0};
    if(clear)save(scoreKey,points);
    scoreboard();
    $('restart').textContent='Restart';status.textContent=cpu()?'You play X. Pick a square.':'X to move.';
    [...grid.children].forEach((b,i)=>{
      b.textContent='';b.className='';b.removeAttribute('data-mark');
      b.setAttribute('aria-label','Cell '+(i+1)+' empty');
    });
  }
  for(let i=0;i<9;i++){
    const b=document.createElement('button');
    b.onclick=()=>{if(!cpu()||player==='X')play(i);};grid.append(b);
  }
  gridArrows(grid,3);
  $('opponent').onchange=$('strength').onchange=()=>reset();
  action('restart',()=>reset());action('reset',()=>reset(true));action('backArcade',arcade);
  closing=()=>clearTimeout(timer);reset();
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
