import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';

const folder = fileURLToPath(new URL('./catalog/', import.meta.url));
export function worlds() {
  return fs.readdirSync(folder).filter(f => f.endsWith('.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8')));
}
const preferred = {
  read: ['field-notes','music-stand','print-room'],
  operate: ['night-transit','harbor-chart','kiln-log'],
  persuade: ['print-room','field-notes','kiln-log'],
  experience: ['music-stand','harbor-chart','night-transit'],
};
export function directions(mode, reroll) {
  const all = worlds();
  const first = preferred[mode].map(id => all.find(w => w.id === id));
  const catalog = [...first,...all.filter(w => !first.includes(w))];
  const start = reroll === undefined ? randomInt(2) : Number(reroll);
  if (!Number.isSafeInteger(start) || start < 0) throw Error('Use a nonnegative integer for the round.');
  return Array.from({length: 3}, (_, n) => catalog[(start + n) % catalog.length]);
}
export function seed(id) {
  const world = worlds().find(w => w.id === id);
  if (!world) throw Error('Unknown world. Run worlds to list the bundled choices.');
  const [paper, ink, accent] = world.palette;
  const designMd = `---
name: "${world.name}"
world: "${world.id}"
colors:
  background: "${paper}"
  text: "${ink}"
  accent: "${accent}"
---

## Overview
${world.lineage}. ${world.material}

## Colors
Use ${paper} for the ground, ${ink} for text, and ${accent} for key actions.

## Typography
${world.typography}

## Layout
${world.layout}

## Components
${world.behavior}
`;
  return {id, name: world.name, designMd};
}
export function applyWorld(id) {
  const result = seed(id);
  if (fs.existsSync('.impeccable/design.json')) throw Error('Existing design system. Use world ID --print and merge it with the project.');
  fs.writeFileSync('DESIGN.md', result.designMd, {flag:'wx'});
  return 'Wrote DESIGN.md using ' + result.name;
}
