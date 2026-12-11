#!/usr/bin/env node
if (process.argv[2] === 'install') {
  process.argv.splice(2,1);
  if (!process.argv[2] || process.argv[2].startsWith('--')) process.argv.splice(2,0,process.cwd());
  await import('../../offline/install.mjs');
} else {
  await import('../../skill/scripts/runtime/cli.mjs');
}
