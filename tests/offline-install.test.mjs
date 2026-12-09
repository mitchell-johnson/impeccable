import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ENGINE_TARGETS, binaryPath, expectedChecksum, readEngineVersion } from '../scripts/fetch-engine.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
test('all bundled engines match their pinned release digests', () => {
  for (const target of ENGINE_TARGETS) {
    const file = binaryPath(target, path.join(root, 'offline/engines'));
    const digest = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(digest, expectedChecksum(readEngineVersion(root), target, root), target);
  }
});

test('project install ships the indexed guides and preserves an existing skill', () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'impeccable-offline-'));
  try {
    const args = [path.join(root, 'offline/install.mjs'), project];
    const first = spawnSync(process.execPath, args, { encoding: 'utf8' });
    assert.equal(first.status, 0, first.stderr);
    const skill = path.join(project, '.agents/skills/impeccable');
    const index = fs.readFileSync(path.join(skill, 'reference/offline-guides.md'), 'utf8');
    const links = [...index.matchAll(/\]\(([^)]+)\)/g)];
    assert.equal(links.length, 10);
    for (const [, link] of links) assert.ok(fs.statSync(path.join(skill, 'reference', link)).isFile(), link);
    fs.writeFileSync(path.join(skill, 'SKILL.md'), 'existing content');
    const second = spawnSync(process.execPath, args, { encoding: 'utf8' });
    assert.notEqual(second.status, 0);
    assert.equal(fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8'), 'existing content');
  } finally {
    fs.rmSync(project, { recursive: true, force: true });
  }
});
