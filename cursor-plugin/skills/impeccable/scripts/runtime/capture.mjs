import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function shot(args) {
  const [target,output='impeccable-shot.png',width='1280',height='900',extra] = args;
  if (!target || extra || ![width,height].every(s => /^\d+$/.test(s) && +s >= 160 && +s <= 4096)) throw Error('Usage: shot LOCAL_PAGE OUTPUT.png [WIDTH HEIGHT]');
  let url;
  if (/^https?:\/\//i.test(target)) {
    url = new URL(target);
    if (!['localhost','127.0.0.1','[::1]'].includes(url.hostname) || url.username || url.password) throw Error('Use a loopback page or a local HTML file.');
  } else {
    if (/^[\\/]{2}/.test(target) || !/\.html?$/i.test(target) || !fs.statSync(target).isFile()) throw Error('Use a local HTML file or a loopback URL.');
    url = pathToFileURL(path.resolve(target));
  }
  if (!/\.png$/i.test(output) || fs.existsSync(output)) throw Error('Choose a new .png output path.');
  const names = process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'] :
    process.platform === 'win32' ? [process.env.ProgramFiles,process.env['ProgramFiles(x86)']].filter(Boolean).flatMap(base => [path.join(base,'Google/Chrome/Application/chrome.exe'), path.join(base,'Microsoft/Edge/Application/msedge.exe')]) :
      ['/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'];
  const browser = names.find(n => fs.existsSync(n));
  if (!browser) throw Error('This capture requires an installed local Chrome, Chromium or Edge browser.');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'impeccable-capture-'));
  try {
    const image = path.join(temp,'capture.png');
    const result = spawnSync(browser,['--headless','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--disable-quic','--proxy-server=127.0.0.1:1','--proxy-bypass-list=localhost;127.0.0.1;[::1]','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--user-data-dir='+path.join(temp,'profile'),'--screenshot='+image,'--window-size='+width+','+height,url.href],{timeout:30000,encoding:'utf8'});
    if (result.status !== 0 || !fs.existsSync(image)) throw Error('Local capture failed: ' + (result.error?.message || result.stderr.slice(-400)));
    fs.copyFileSync(image,output,fs.constants.COPYFILE_EXCL);
    console.log(path.resolve(output));
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
}
