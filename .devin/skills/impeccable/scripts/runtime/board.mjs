import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { worlds, applyWorld } from './worlds.mjs';

const escape = value => value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function board() {
  const token = randomBytes(24).toString('hex');
  const cards = worlds().map(w => {
    const [ground, ink, accent] = w.palette;
    return `<article style="background:${ground};color:${ink};border-top:8px solid ${accent}">
<h2>${escape(w.name)}</h2><p>${escape(w.layout)}</p><p>${escape(w.typography)}</p><p>${escape(w.behavior)}</p>
<form action="/${token}/${w.id}" method="post"><button>Use ${escape(w.name)}</button></form></article>`;
  }).join('');
  const server = http.createServer((req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
    res.setHeader('Cache-Control','no-store');
    if (req.headers.host !== host) { res.writeHead(403).end(); return; }
    if (req.method === 'GET' && req.url === '/' + token) {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Choose a design world</title><style>body{font:1rem/1.5 system-ui;margin:4vw}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(18rem,100%),1fr));gap:1rem}article{padding:1.5rem}button{font:inherit;padding:.5em 1em}</style><h1>Choose a design world</h1><main>${cards}</main>`); return;
    }
    if (req.method === 'POST' && req.url.startsWith('/' + token + '/') && (!req.headers.origin || req.headers.origin === 'http://' + host)) {
      try {
        res.end(applyWorld(req.url.split('/').at(-1)));
        server.close();
      } catch (error) { res.writeHead(409).end(error.message); }
      return;
    }
    res.writeHead(404).end();
  });
  server.on('error', error => {
    console.error('Could not start the loopback board: ' + error.message + '. Use worlds and world ID to choose in the terminal.');
    process.exitCode = 1;
  });
  server.listen(0, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/' + token));
}
