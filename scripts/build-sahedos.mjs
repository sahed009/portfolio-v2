// Only the static room is served. Leave the original Vite source in place.
import { cpSync, lstatSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const output = fileURLToPath(new URL('../dist', import.meta.url));
const source = fileURLToPath(new URL('../sahedos', import.meta.url));
if (existsSync(output) && lstatSync(output).isSymbolicLink()) {
  throw new Error('Refusing to overwrite a symlinked output directory.');
}
rmSync(output, {recursive: true, force: true});
cpSync(source, output, {recursive: true});
console.log('Built the SahedOS room in dist.');
