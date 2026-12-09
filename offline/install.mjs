import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { binaryName, currentTarget, expectedChecksum } from '../scripts/fetch-engine.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const [project, harness = '.agents'] = process.argv.slice(2);
if (!project || !/^\.[a-z][a-z0-9-]*$/.test(harness)) {
  throw new Error('Usage: node offline/install.mjs PROJECT [HARNESS_DIRECTORY]');
}
const source = path.join(repo, harness, 'skills', 'impeccable');
if (!fs.existsSync(path.join(source, 'SKILL.md'))) throw new Error('Unknown harness: ' + harness);
const target = process.platform === 'win32' && process.arch === 'arm64' ? 'windows-x64' : currentTarget();
const version = fs.readFileSync(path.join(source, 'scripts/VERSION'), 'utf8').trim();
const engine = fs.readFileSync(path.join(repo, 'offline/engines', target, binaryName(target)));
if (createHash('sha256').update(engine).digest('hex') !== expectedChecksum(version, target, repo)) {
  throw new Error('Bundled engine checksum does not match the pinned release.');
}
const parent = path.resolve(project, harness, 'skills');
const dest = path.join(parent, 'impeccable');
fs.mkdirSync(parent, { recursive: true });
if (fs.existsSync(dest)) throw new Error('Already installed: ' + dest);
const stage = fs.mkdtempSync(path.join(parent, '.impeccable-install-'));
try {
  fs.cpSync(source, stage, {
    recursive: true,
    filter: p => p !== path.join(source, 'scripts/bin'),
  });
  const scripts = path.join(stage, 'scripts');
  const bin = path.join(scripts, 'bin', target);
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, binaryName(target)), engine, { mode: 0o755 });
  for (const name of ['impeccable', 'impeccable.cmd']) {
    fs.copyFileSync(path.join(repo, 'offline', name), path.join(scripts, name));
  }
  fs.chmodSync(path.join(scripts, 'impeccable'), 0o755);
  fs.copyFileSync(path.join(repo, 'NOTICE.md'), path.join(stage, 'NOTICE.md'));
  fs.copyFileSync(path.join(repo, 'LICENSE'), path.join(stage, 'LICENSE'));
  fs.renameSync(stage, dest);
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
console.log('Installed ' + dest);
