// SPDX-License-Identifier: MIT
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./app/', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };
const port = Number(process.env.PORT || 8080);
createServer((request,response)=>{
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
    const path = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!path.startsWith(root.endsWith(sep)?root:root+sep)) {response.writeHead(403).end('Forbidden');return;}
    if (!statSync(path).isFile()) {response.writeHead(404).end('Not found');return;}
    response.writeHead(200, {'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    response.end(request.method==='HEAD'?undefined:readFileSync(path));
  } catch {response.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Common Ground: http://127.0.0.1:${port}`));
