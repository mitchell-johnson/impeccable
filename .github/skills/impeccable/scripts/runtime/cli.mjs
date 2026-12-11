#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { worlds, directions, seed, applyWorld } from './worlds.mjs';
import { board } from './board.mjs';
import { fileTools, runFileTool } from './tool-process.mjs';

const runtime = path.dirname(fileURLToPath(import.meta.url));
const skill = path.resolve(runtime, '../..');
const help = `Impeccable · local design tools
  context                          Read the project's product and design briefs
  init                             Create an editable PRODUCT.md brief
  concept-seed [--mode MODE]       Deal three bundled directions
  worlds                           List available design worlds
  world ID [--print]               Write DESIGN.md or inspect its seed as JSON
  board                            Choose a world in a local browser
  detect [--json] PATH ...         Scan local source files or directories
  detect --list-rules              List detector rules
  shot PAGE OUTPUT.png [W H]       Capture a local page with installed Chromium
  guide [NAME]                     Read a local playbook or the guide index
  Project tools: surface-brief, palette, design-lookup, design-compact, detect-csp
  Review tools: critique-storage, audit-storage, component-review
  Comp tools: comp-spec, comp-diff, build-phase, font-match
  Editor events: hook, hook-before-edit`;
function flags(args, names) {
  const result = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!names.includes(args[i]) || !args[i+1] || args[i+1].startsWith('--')) throw Error('Invalid option: ' + args[i]);
    result[args[i].slice(2)] = args[i+1];
  }
  return result;
}
async function main([verb = 'help', ...args]) {
  if (fileTools.includes(verb)) return runFileTool(verb,args);
  switch (verb) {
    case 'help': case '--help': case '-h': return console.log(help);
    case 'engine-probe': return console.log('impeccable-engine local-wasm');
    case 'init':
      fs.writeFileSync('PRODUCT.md', '# Product\n\n## Users\n\n## Purpose\n\n## Primary task\n\n## Constraints\n', {flag:'wx'});
      return console.log('Wrote PRODUCT.md. Fill in the audience, task and constraints before choosing a direction.');
    case 'context': {
      const {target} = flags(args, ['--target']);
      for (const name of ['PRODUCT.md','DESIGN.md']) {
        console.log(fs.existsSync(name) ? '# ' + name + '\n' + fs.readFileSync(name,'utf8') : name + ' has not been created.');
      }
      if (target) {
        runFileTool('surface-brief',['read',target]);
        if (process.exitCode === 2) process.exitCode = 0;
      }
      return;
    }
    case 'worlds': return console.log(worlds().map(w => w.id + '  ' + w.name + ' — ' + w.layout).join('\n'));
    case 'world':
      if (args.length === 2 && args[1] === '--print') return console.log(JSON.stringify(seed(args[0]), null, 2));
      if (args.length !== 1) throw Error('Usage: world ID [--print]');
      return console.log(applyWorld(args[0]));
    case 'concept-seed': {
      const options = flags(args, ['--scope','--mode','--reroll']);
      const mode = options.mode || 'persuade';
      if (!['persuade','experience','operate','read'].includes(mode)) throw Error('Unknown surface mode.');
      const scope = options.scope || 'direction';
      if (!['direction','surface'].includes(scope)) throw Error('Unknown scope.');
      if (fs.existsSync('DESIGN.md')) {
        const design = fs.readFileSync('DESIGN.md','utf8');
        const id = /^world:\s*["']?([a-z0-9-]+)/m.exec(design)?.[1];
        if (id) {
          const chosen = worlds().find(w => w.id === id);
          console.log('Established world: ' + id + '. Read DESIGN.md before changing this identity.');
          if (scope === 'surface' && chosen) console.log(chosen.layout + '\n' + chosen.behavior);
          return;
        }
      }
      console.log(scope + ' choices · ' + mode);
      for (const w of directions(mode, options.reroll)) {
        console.log(w.id + ' · ' + (scope === 'surface' ? w.layout : w.name + '\n' + w.material + ' ' + w.typography) + '\n' + w.behavior);
      }
      return;
    }
    case 'shot': return (await import('./capture.mjs')).shot(args);
    case 'board': return board();
    case 'guide': {
      const name = args[0] || 'offline-guides';
      if (!/^[a-z][a-z0-9.-]*$/.test(name)) throw Error('Use a guide name, for example colorize.');
      return console.log(fs.readFileSync(path.join(skill,'reference',name+'.md'),'utf8'));
    }
    default: throw Error('Unknown command.\n' + help);
  }
}
main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
