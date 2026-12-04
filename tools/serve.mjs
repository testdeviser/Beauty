#!/usr/bin/env node
/*
  Local preview server for the theme/ folder.
  Usage: node tools/serve.mjs            (port 8080)
         node tools/serve.mjs 3000       (another port)
  Or double-click tools/Start Preview.command.

    http://localhost:8080/                      home page: templates/index.json put together with its sections
    http://localhost:8080/<name>.html           any other templates/<name>.json (product.html, ...)
    http://localhost:8080/styleguide.html       style guide (styleguide/index.html)
    /assets/..., /demo/...                      files from theme/assets and theme/demo
    /pages/index.html, /pages/home-v2.html      old addresses, forward to /

  Pages are put together on every request, so saving a section file and refreshing shows the change.
  Nothing is cached, so the browser never keeps an old CSS/JS file.
*/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { normalize } from 'node:path/posix'; // URL paths use "/" on every OS (win32 normalize would turn them into "\")
import { ROOT, THEME, renderPage, templateNames, OLD_PAGES } from './render.mjs';

const port = Number(process.argv[2]) || 8080;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.md': 'text/plain; charset=utf-8',
};

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

async function sendFile(req, res, file) {
  try {
    const info = await stat(file);
    if (!info.isFile()) return false;
    const type = types[extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
    const data = await readFile(file);
    if (range && type.startsWith('video/')) {
      const start = Number(range[1] || 0);
      const end = range[2] ? Number(range[2]) : data.length - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      return res.end(data.subarray(start, end + 1)), true;
    }
    send(res, 200, data, type);
    return true;
  } catch {
    return false;
  }
}

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.includes('..')) return send(res, 400, 'Bad path');

  const old = OLD_PAGES[path.slice(1)];
  if (old) {
    res.writeHead(301, { Location: new URL(old, `http://x${path}`).pathname, 'Cache-Control': 'no-store' });
    return res.end();
  }
  if (path === '/styleguide.html' && (await sendFile(req, res, join(ROOT, 'styleguide', 'index.html')))) return;
  const page = path === '/' ? ['', 'index'] : path.match(/^\/([\w.-]+)\.html$/);
  if (page) {
    try {
      const html = renderPage(page[1]);
      if (html) return send(res, 200, html, types['.html']);
    } catch (e) {
      console.error(`  ${path}: ${e.message}`);
      return send(res, 500, `Could not build ${path}:\n\n${e.message}`);
    }
  }
  if (/^\/(assets|demo)\//.test(path) && (await sendFile(req, res, join(THEME, path)))) return;
  send(res, 404, `Not found: ${path}\n\nPages: ${templateNames().map((t) => `/${t}.html`).join('  ')}  /styleguide.html`);
}).listen(port, () => {
  console.log(`Preview running. Open:`);
  console.log(`  http://localhost:${port}/                  (home page)`);
  console.log(`  http://localhost:${port}/styleguide.html   (style guide)`);
  console.log(`Stop with Ctrl+C.`);
}).on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy (another preview server?). Stop it, or run: node tools/serve.mjs 8081` : e.message);
  process.exit(1);
});
