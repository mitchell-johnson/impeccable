import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../',import.meta.url));
const env = {...process.env, IMPECCABLE_OFFLINE:'0', IMPECCABLE_BIN:'/missing', IMPECCABLE_CARD_BASE:'https://example.invalid'};
function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'impeccable project '));
  t.after(() => fs.rmSync(cwd,{recursive:true,force:true}));
  const install = (...args) => spawnSync(process.execPath,[path.join(repo,'offline/install.mjs'),cwd,...args],{encoding:'utf8'});
  assert.equal(install().status,0);
  const skill = path.join(cwd,'.agents/skills/impeccable');
  const win = process.platform === 'win32';
  const launcher = path.join(skill,'scripts',win ? 'impeccable.cmd' : 'impeccable');
  const cli = path.join(skill,'scripts/runtime/cli.mjs');
  const run = (...args) => win
    ? spawnSync(process.execPath,[cli,...args],{cwd,env,encoding:'utf8'})
    : spawnSync(launcher,args,{cwd,env,encoding:'utf8'});
  return {cwd,skill,launcher,cli,run,install};
}
test('installed skill creates a brief, offers real directions, preserves decisions and scans a project', t => {
  const {cwd,skill,run,install} = fixture(t);
  assert.equal(run('init').status,0);
  fs.appendFileSync(path.join(cwd,'PRODUCT.md'),'An index for the local library.');
  assert.match(run('context').stdout,/local library/);
  const choices = run('concept-seed','--scope','direction','--mode','read','--reroll','0');
  assert.equal(choices.status,0,choices.stderr);
  const id = choices.stdout.split('\n')[1].split(' · ')[0];
  const sample = JSON.parse(run('world',id,'--print').stdout);
  assert.equal(run('world',id).status,0);
  assert.equal(fs.readFileSync(path.join(cwd,'DESIGN.md'),'utf8'),sample.designMd);
  assert.notEqual(run('world','kiln-log').status,0);
  assert.match(run('context').stdout,new RegExp(id));
  assert.match(run('concept-seed','--scope','surface').stdout,/Established world:/);
  fs.writeFileSync(path.join(cwd,'brief.md'),'# Pricing\nChoose a plan.\n');
  const saved = run('surface-brief','write','src/pricing.html','brief.md');
  assert.equal(saved.status,0,saved.stderr);
  assert.match(run('context','--target','src/pricing.html').stdout,/Choose a plan/);
  assert.equal(run('comp-spec','--schema').status,0);
  assert.equal(run('palette').status,0);
  const index = run('guide','offline-guides').stdout;
  for (const [,href] of index.matchAll(/\]\(([^)]+)\)/g)) assert.ok(fs.statSync(path.resolve(skill,'reference',href)).isFile());
  fs.writeFileSync(path.join(cwd,'index.html'),'<html><body><h1>Books</h1><h4>Today</h4></body></html>');
  const scan = run('detect','--json','index.html');
  assert.equal(scan.status,2,scan.stderr);
  assert.ok(JSON.parse(scan.stdout).some(f => f.antipattern === 'skipped-heading'));
  for (const args of [['login'],['update'],['detect','https://example.invalid'],['detect','--cdp','9222'],['--online']]) assert.equal(run(...args).status,1,args.join(' '));
  fs.writeFileSync(path.join(skill,'local-note.txt'),'keep me');
  assert.notEqual(install().status,0);
  const updated = install('--upgrade');
  assert.equal(updated.status,0,updated.stderr);
  const backup = updated.stdout.split('Previous installation: ')[1].trim();
  assert.equal(fs.readFileSync(path.join(backup,'local-note.txt'),'utf8'),'keep me');
});
function request(url,method='GET') {
  return new Promise((resolve,reject) => {
    const req = http.request(url,{method}, res => {
      let body = '';res.setEncoding('utf8');res.on('data',chunk => body+=chunk);
      res.on('end',() => resolve({status:res.statusCode,body,headers:res.headers}));
    });
    req.on('error',reject);req.end();
  });
}
test('loopback chooser renders and applies the selected world', {timeout:15000}, async t => {
  const {cwd,launcher,cli} = fixture(t);
  const win = process.platform === 'win32';
  const child = spawn(win ? process.execPath : launcher,win ? [cli,'board'] : ['board'],{cwd,env,stdio:['ignore','pipe','pipe']});
  t.after(() => child.kill());
  const [data] = await once(child.stdout,'data');
  const url = new URL(data.toString().trim());
  assert.equal(url.hostname,'127.0.0.1');
  const page = await request(url);
  assert.equal(page.status,200);
  assert.match(page.headers['content-security-policy'],/default-src 'none'/);
  assert.equal([...page.body.matchAll(/<form /g)].length,6);
  assert.equal((await request(new URL('/bad',url))).status,404);
  const exit = once(child,'exit');
  assert.equal((await request(url.href+'/music-stand','POST')).status,200);
  assert.match(fs.readFileSync(path.join(cwd,'DESIGN.md'),'utf8'),/Music Stand/);
  assert.equal((await exit)[0],0);
});

test('installed workflow links resolve and every command guide uses local entry points', t => {
  const {skill,run} = fixture(t);
  const refs = path.join(skill,'reference');
  for (const file of [path.join(skill,'SKILL.md'),...fs.readdirSync(refs).filter(n => n.endsWith('.md')).map(n => path.join(refs,n))]) {
    const text = fs.readFileSync(file,'utf8');
    assert.doesNotMatch(text,/npx\s+impeccable|impeccable\s+(?:login|update|font-fetch|generate-image)\b|https?:\/\//i,file);
    for (const [,href] of text.matchAll(/\]\(([^\s)]+)\)/g)) {
      if (href.startsWith('#')) continue;
      assert.ok(fs.existsSync(path.resolve(path.dirname(file),href.split('#')[0])),file+' -> '+href);
    }
  }
  assert.doesNotMatch(run('help').stdout,/npx|login|download|--online/i);
  const module = new WebAssembly.Module(fs.readFileSync(path.join(skill,'scripts/runtime/file-tools.wasm')));
  const imports = WebAssembly.Module.imports(module);
  assert.ok(imports.every(i => i.module === 'wasi_snapshot_preview1'));
  assert.ok(imports.every(i => !i.name.startsWith('sock_')), 'file tools cannot import socket operations');
});
