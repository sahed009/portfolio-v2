// Run with Node.js. No packages or network requests needed.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const root='sahedos/';
const text=name=>fs.readFileSync(root+name,'utf8');
const [html,css,app,games]=['index.html','style.css','app.js','games.js'].map(text);
new vm.Script(app);new vm.Script(games);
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
assert.equal(targets.length,14);
assert.equal(new Set(targets.map(t=>t[1])).size,14);
for(const [,name,x,y,w,h] of targets) {
  assert.ok(+x>=0&&+y>=0&&+x+ +w<=1672&&+y+ +h<=941,name);
}
const ctx=vm.createContext({});
vm.runInContext(games,ctx);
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
console.log('Syntax, assets, scene bounds, 14 objects and 2,000 subnet questions passed.');
