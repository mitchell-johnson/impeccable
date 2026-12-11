import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const harnesses = JSON.parse(fs.readFileSync(path.join(root,'offline/harnesses.json')));
const targets = [...harnesses.map(h => h + '/skills/impeccable'), 'plugin/skills/impeccable', 'cursor-plugin/skills/impeccable','workspace/custom-skills/impeccable'];
function manifest(dir) {
  const result = {};
  function walk(subdir) {
    for (const name of fs.readdirSync(path.join(dir,subdir)).sort()) {
      const rel = path.join(subdir,name);
      const file = path.join(dir,rel);
      if (fs.statSync(file).isDirectory()) walk(rel);
      else result[rel] = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    }
  }
  walk('');
  return result;
}
const canonical = manifest(path.join(root,'skill'));
for (const target of targets) assert.deepEqual(manifest(path.join(root,target)),canonical,target);
console.log('Verified ' + targets.length + ' distributions against the source skill.');
