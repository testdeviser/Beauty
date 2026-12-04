#!/usr/bin/env node
/*
  Local preview server for the theme/ folder.
  Usage: node tools/serve.mjs            (port 8080)
         node tools/serve.mjs 3000       (another port)
  Or double-click tools/Start Preview.command.

    http://localhost:8080/                      style guide (styleguide/index.html)
    http://localhost:8080/pages/index.html      home page: templates/index.json put together with its sections
    http://localhost:8080/pages/<name>.html     any other templates/<name>.json
    /assets/..., /demo/...                      files from theme/assets and theme/demo

  Pages are put together on every request, so saving a section file and refreshing shows the change.
  Nothing is cached, so the browser never keeps an old CSS/JS file.
*/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { ROOT, THEME, renderPage, templateNames } from './render.mjs';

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

  if (path === '/' || path === '/index.html') {
    if (await sendFile(req, res, join(ROOT, 'styleguide', 'index.html'))) return;
  }
  const page = path.match(/^\/pages\/([\w.-]+)\.html$/);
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
  send(res, 404, `Not found: ${path}\n\nPages: ${templateNames().map((t) => `/pages/${t}.html`).join('  ')}`);
}).listen(port, () => {
  console.log(`Preview running. Open:`);
  console.log(`  http://localhost:${port}/pages/index.html   (home)`);
  console.log(`  http://localhost:${port}/                   (style guide)`);
  console.log(`Stop with Ctrl+C.`);
}).on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy (another preview server?). Stop it, or run: node tools/serve.mjs 8081` : e.message);
  process.exit(1);
});
