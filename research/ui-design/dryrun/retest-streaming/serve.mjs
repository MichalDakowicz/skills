// node serve.mjs [port]   Static files with byte ranges. Any other static server works too.
import { createServer } from 'node:http';
import { createReadStream, promises as fs } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url)), port = +process.argv[2] || 4822;
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
createServer(async (req, res) => {
  try {
    let file = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!(file + sep).startsWith(root)) throw 0;
    if ((await fs.stat(file)).isDirectory()) {
      if (!req.url.split('?')[0].endsWith('/')) return res.writeHead(301, { Location: req.url.split('?')[0] + '/' }).end();
      file = join(file, 'index.html');
    }
    const { size } = await fs.stat(file), head = { 'Content-Type': TYPE[extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (!r) { res.writeHead(200, { ...head, 'Content-Length': size }); return createReadStream(file).pipe(res); }
    const from = +r[1], to = Math.min(r[2] ? +r[2] : size - 1, size - 1);
    if (from > to) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': to - from + 1 });
    createReadStream(file, { start: from, end: to }).pipe(res);
  } catch { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(await fs.readFile(join(root, '404.html')).catch(() => 'Not found')); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
