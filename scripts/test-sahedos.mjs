// Run with Node.js. No packages or network requests needed.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const root='sahedos/';
const text=name=>fs.readFileSync(root+name,'utf8');
const [html,css,app,games]=['index.html','style.css','app.js','games.js'].map(text);
const music=text('music.js'), photos=text('album/photos.js'), tactics=text('puzzles.js');
new vm.Script([photos,app,music,tactics,games].join('\n'));
for(const f of ['room.png','morning.png']){
  const b=fs.readFileSync(root+f);
  assert.equal(b.readUInt32BE(16),1672);
  assert.equal(b.readUInt32BE(20),941);
}
for(const f of ['bits.woff','favicon.svg','rain.mp3','purr.mp3','album/hunt.webp','album/lookout.webp','album/shift.jpg','album/nap.webp']){
  assert.ok(fs.statSync(root+f).size>500,f);
}
assert.ok(html.indexOf('./app.js')<html.indexOf('./games.js'));
assert.ok(!/https?:\/\//.test(html+css));
assert.ok(!app.includes('eval(')&&!app.includes('fetch('));
const targets=[...app.matchAll(/^  \['(\w+)','[^']+','\w+',(\d+),(\d+),(\d+),(\d+),/gm)];
assert.equal(targets.length,16);
assert.equal(new Set(targets.map(t=>t[1])).size,16);
for(const [,name,x,y,w,h] of targets) {
  assert.ok(+x>=0&&+y>=0&&+x+ +w<=1672&&+y+ +h<=941,name);
}
const ctx=vm.createContext({});
vm.runInContext(tactics+games,ctx);
for(let i=0;i<2000;i++){
  const question=ctx.question();
  const {q,answer,list}=question;
  assert.equal(new Set(list).size,3);assert.ok(list.includes(answer));
  const prefix=Number(q.match(/\/(\d+)/)[1]);
  const size=2**(32-prefix);
  const addr=Number(q.match(/192\.0\.2\.(\d+)/)?.[1]||0);
  const network=addr-addr%size;
  const expected=q.includes('usable')?size-2:q.includes('broadcast')?network+size-1:network;
  assert.equal(answer,expected,q);
}
for(let i=0;i<targets.length;i++)for(const b of targets.slice(i+1)){
  const a=targets[i];
  const overlap=[2,3].every(j=>+a[j]<+b[j]+ +b[j+2]&&+b[j]<+a[j]+ +a[j+2]);
  assert.ok(!overlap,a[1]+' overlaps '+b[1]);
}
assert.doesNotMatch(css,/\.day #rain\s*[,{}]|button,\s*a\.key\s*\{/);
assert.match(css,/:where\(button,a\.key\)/);
assert.ok(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"));
assert.doesNotMatch(html,/<audio[^>]+autoplay|<audio id="deck"[^>]+src=/);
assert.doesNotMatch([app,games,music,photos,tactics].join(' '),/\b(fetch|WebSocket|XMLHttpRequest|sendBeacon|eval)\s*\(|sourceMappingURL/);
assert.equal(fs.existsSync('.env')&&fs.readFileSync('.gitignore','utf8').split('\n').includes('.env')===false,false);
const tracks=vm.runInNewContext(music.slice(0,music.indexOf('const deck='))+'; records');
assert.ok(tracks.length>=3&&tracks.length<=5);
for(const t of tracks){
  assert.equal(new URL(t.url).host,'purrplecat.itch.io');
  const data=fs.readFileSync(root+'music/'+t.file+'.mp3');
  const tag=data.subarray(0,800).toString('latin1').replaceAll('\0','');
  for(const word of [t.title,t.album,'Purrple Cat','CC BY 4.0','creativecommons.org/licenses/by/4.0/'])assert.ok(tag.includes(word),word);
  assert.ok(!tag.includes('APIC'));
}
const album=vm.runInNewContext(photos+';album');
assert.ok(album.length>=4);
assert.equal(album.length,new Set(album.map(a=>a[0])).size);
for(const [file,title,alt] of album){
  assert.match(file,/^[a-z0-9_-]+\.(webp|jpg|png)$/);
  assert.ok(title&&alt);
  const data=fs.readFileSync(root+'album/'+file);
  assert.ok(!/Exif\0\0|EXIF|xmpmeta/.test(data.toString('latin1')),file);
  if(file==='shift.jpg'){
    const sof=data.indexOf(Buffer.from([255,194]));
    assert.ok(sof>0&&data.readUInt16BE(sof+5)>data.readUInt16BE(sof+7));
  }
}
const studies=vm.runInContext('studies',ctx);
assert.ok(studies.length>=30);
assert.equal(studies.length,new Set(studies.map(s=>s.fen)).size);
for(let n=0;n<3;n++)assert.ok(studies.filter(s=>s.level===n).length>=10);
let solutions=0;
for(const p of studies){
  assert.ok(p.hint&&p.why&&p.lines.length);
  const choices=new Map();
  for(const line of p.lines){
    const b=ctx.position(p.fen);
    assert.ok(Object.values(b).includes('K')&&Object.values(b).includes('k'));
    let history='';
    assert.equal(line.length,2*Number(p.code[1])-1);
    for(const [i,[uci,san]] of line.entries()){
      assert.match(uci,/^[a-h][1-8][a-h][1-8]$/);
      const piece=b[uci.slice(0,2)];
      assert.ok(piece&&san);
      assert.equal(piece===piece.toUpperCase(),i%2===0);
      if(i%2){assert.equal(choices.get(history)??uci,uci);choices.set(history,uci);}
      history+=uci;
      ctx.movePiece(b,uci);
    }
    assert.ok(p.code[0]==='M'?line.at(-1)[1].includes('#'):line.at(-1)[1].includes('x'));
    solutions++;
  }
}
let endings=0;
function challenge(board){
  for(let i=0;i<9;i++){
    if(board[i])continue;
    const next=board.slice();next[i]='X';
    assert.ok(!ctx.winner(next),'Hard AI can lose');
    if(!next.includes('')){endings++;continue;}
    const reply=ctx.computerMove(next,'hard');
    assert.equal(next[reply],'');next[reply]='O';
    if(ctx.winner(next))endings++;else challenge(next);
  }
}
challenge(Array(9).fill(''));
assert.equal(ctx.winner('XOXXOOOXX'.split('')),undefined);
assert.equal(ctx.winner('OOOXX    '.split(''))[0],0);
console.log('Passed 16 hotspots, 2,000 subnet questions,',album.length,'photos,',tracks.length,'tracks,',studies.length,'puzzles,',solutions,'lines and',endings,'hard AI game endings.');
