import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.argv[2] || process.env.PORT || 5173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
};

// Serve only the app's runtime assets on loopback.
const allowed = /^(?:index\.html|dist\/app\.js|styles\/[\w-]+\.css|vendor\/katex\/(?:katex\.min\.(?:js|css)|fonts\/[\w-]+\.(?:woff2?|ttf)))$/;
http.createServer((req, res) => {
  const pathname = req.url.split('?')[0];
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!['GET', 'HEAD'].includes(req.method) || !allowed.test(file)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(root, file), (err, body) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)],
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}).listen(port, '127.0.0.1', () => {
  console.log('Calculus Lab  http://127.0.0.1:' + port + '/');
});
