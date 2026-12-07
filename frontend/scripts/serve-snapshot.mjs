// Local GET/HEAD-only fixture for the generated static artifact and query routes.
// Provider routing must still be checked on a staged Vercel deployment.
import {createServer} from 'node:http';
import {readFileSync, statSync} from 'node:fs';
import {resolve, sep, extname} from 'node:path';

const [directory, port = '5182'] = process.argv.slice(2);
if (!directory) throw new Error('Supply the generated public artifact directory.');
const root = resolve(directory), config = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};
const server = createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {response.writeHead(405); response.end(); return;}
  try {
    const url = new URL(request.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/vercel.json' || pathname.startsWith('/.')) {response.writeHead(404); response.end(); return;}
    const headers = {};
    for (const route of config.routes || []) {
      if (route.handle === 'filesystem') break;
      if (!new RegExp(`^(?:${route.src})$`).test(pathname)) continue;
      if (route.has && !route.has.every(condition => condition.type === 'query' && url.searchParams.has(condition.key)
        && (!condition.value || new RegExp(condition.value).test(url.searchParams.getAll(condition.key).at(-1))))) continue;
      Object.assign(headers, route.headers);
      if (route.dest) pathname = route.dest;
      if (!route.continue) break;
    }
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + sep) || !statSync(file).isFile()) throw new Error('Not found');
    const body = readFileSync(file);
    response.writeHead(200, {...headers, 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': body.length});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {response.writeHead(404); response.end();}
});
server.listen(Number(port), '127.0.0.1', () => console.log(`Static snapshot: http://127.0.0.1:${server.address().port}`));
