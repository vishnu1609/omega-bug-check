/* GitHub Pages in miniature: the site sits under /omega-bug-check/, and any wrong address gets 404.html */
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), base = '/omega-bug-check/', types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webm': 'video/webm', '.mp4': 'video/mp4' };
createServer(async (q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname), file = path.startsWith(base) ? normalize(path.slice(base.length).replace(/(^|\/)$/, '$1index.html')) : '';
  try { if (!file || file.startsWith('..')) throw 0; const body = await readFile(join(root, file)), type = types[extname(file)] ?? 'text/plain', range = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? ''); if (range) { const a = +range[1], b = range[2] ? +range[2] : body.length - 1; r.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${body.length}` }).end(body.subarray(a, b + 1)); } else r.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes' }).end(body); }
  catch { r.writeHead(404, { 'content-type': 'text/html' }).end(await readFile(join(root, '404.html'))); }
}).listen(4810, '127.0.0.1');
