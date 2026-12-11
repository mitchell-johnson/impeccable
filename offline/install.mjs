import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const upgrade = args.includes('--upgrade');
const [project, harness = '.agents', extra] = args.filter(a => a !== '--upgrade');
const harnesses = JSON.parse(fs.readFileSync(new URL('./harnesses.json', import.meta.url)));
if (!project || extra || !harnesses.includes(harness)) throw Error('Usage: node offline/install.mjs PROJECT [HARNESS] [--upgrade]');
const parent = path.resolve(project, harness, 'skills');
const dest = path.join(parent, 'impeccable');
fs.mkdirSync(parent, {recursive:true});
const stage = fs.mkdtempSync(path.join(parent, '.impeccable-install-'));
let backup;
try {
  fs.cpSync(path.join(repo,'skill'), stage, {recursive:true});
  if (fs.existsSync(dest)) {
    if (!upgrade) throw Error('Already installed. Use --upgrade to retain a backup and replace the skill.');
    const stat = fs.lstatSync(dest);
    if (!stat.isDirectory() || !fs.existsSync(path.join(dest,'SKILL.md'))) throw Error('Expected a skill directory: ' + dest);
    const backupParent = path.resolve(project, '.impeccable', 'skill-backups');
    fs.mkdirSync(backupParent, {recursive:true});
    backup = path.join(fs.mkdtempSync(path.join(backupParent, harness.slice(1)+'-')), 'impeccable');
    fs.renameSync(dest, backup);
  }
  try { fs.renameSync(stage,dest); }
  catch (error) {
    if (backup && !fs.existsSync(dest)) fs.renameSync(backup,dest);
    throw error;
  }
} finally {
  fs.rmSync(stage,{recursive:true,force:true});
}
console.log('Installed ' + dest);
if (backup) console.log('Previous installation: ' + backup);
