import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const fileTools = [
  'detect','surface-brief','palette','critique-storage','audit-storage','design-compact','design-lookup',
  'component-review','detect-csp','comp-spec','comp-diff','build-phase','font-match','hook','hook-before-edit',
];
export function runFileTool(verb, args) {
  if (verb === 'detect') {
    if (args.some(arg => /^\w+:\/\//.test(arg) || /^[\\/]{2}/.test(arg) || /^--(?:cdp|upload|share)(?:=|$)/.test(arg))) throw Error('Use local files or directories with detect.');
    if (args.includes('--help')) {
      console.log('detect [--json | --sarif | --github] [--scope type,layout] FILE_OR_DIRECTORY ...\ndetect --list-rules [--json]');
      return;
    }
  }
  const translated = args.map(arg => {
    if (!path.isAbsolute(arg)) return arg;
    const relative = path.relative(process.cwd(),arg);
    if (relative === '..' || relative.startsWith('..'+path.sep) || path.isAbsolute(relative)) throw Error('Run from the project containing the input: ' + arg);
    return relative.split(path.sep).join('/') || '.';
  });
  const runner = fileURLToPath(new URL('./file-tools.mjs',import.meta.url));
  const result = spawnSync(process.execPath,['--no-warnings',runner,verb,...translated],{stdio:'inherit'});
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
