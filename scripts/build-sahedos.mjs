// Only the static room is served. Leave the original Vite source in place.
import { mkdirSync, readFileSync, cpSync, lstatSync, existsSync, rmSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
const output = fileURLToPath(new URL('../dist', import.meta.url));
const source = fileURLToPath(new URL('../sahedos', import.meta.url));
if (existsSync(output) && lstatSync(output).isSymbolicLink()) {
  throw new Error('Refusing to overwrite a symlinked output directory.');
}
rmSync(output, {recursive: true, force: true});
// A stray config, master photo or audio file must never become a public asset.
const entries=['index.html','style.css','bits.woff','favicon.svg','app.js','music.js',
  'games.js','puzzles.js','album/photos.js','room.png','morning.png','rain.mp3','purr.mp3'];
const album=readFileSync(source+'/album/photos.js','utf8');
const music=readFileSync(source+'/music.js','utf8');
for(const [file] of runInNewContext(album+';album')){
  if(!/^[a-z0-9_-]+\.(?:jpg|webp|png)$/.test(file))throw Error('Unexpected photo filename');
  entries.push('album/'+file);
}
for(const [,file] of music.matchAll(/file:\s*'([a-z0-9_-]+)'/g))entries.push('music/'+file+'.mp3');
mkdirSync(output,{recursive:true});
for(const file of entries){
  const input=source+'/'+file;
  if(!lstatSync(input).isFile()||lstatSync(input.slice(0,input.lastIndexOf('/'))).isSymbolicLink())throw Error('Unexpected asset '+file);
  cpSync(input,output+'/'+file);
}
console.log('Built the SahedOS room in dist.');
