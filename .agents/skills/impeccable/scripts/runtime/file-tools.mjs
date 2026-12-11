// Run trusted file-based Rust tools. The module receives the project directory
// and no process environment, network sockets, child processes or user home.
import fs from 'node:fs';
import { WASI } from 'node:wasi';
import {fileURLToPath} from 'node:url';
const args = process.argv.slice(2);
const wasi = new WASI({version:'preview1',args:['impeccable',...args],env:{IMPECCABLE_PROCESS_ID:String(process.pid),PWD:'/',HOME:'/__no_home__',IMPECCABLE_SKILL_DIR:'/skill',IMPECCABLE_OFFLINE:'1',IMPECCABLE_NO_TELEMETRY:'1',IMPECCABLE_NO_UPDATE_CHECK:'1',IMPECCABLE_NO_STALENESS_CHECK:'1'},preopens:{'/':process.cwd(),'/skill':fileURLToPath(new URL('../../',import.meta.url))},returnOnExit:true});
const module = new WebAssembly.Module(fs.readFileSync(new URL('./file-tools.wasm',import.meta.url)));
const instance = new WebAssembly.Instance(module,{wasi_snapshot_preview1:wasi.wasiImport});
process.exitCode = wasi.start(instance);
