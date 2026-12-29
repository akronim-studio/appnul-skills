import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist-site');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('dist-site/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath === '/') relPath = '/index.html';
  const candidate = path.normalize(path.join(distDir, relPath));
  if (!candidate.startsWith(distDir + path.sep) && candidate !== distDir) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  let target = candidate;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const addr = server.address();
const baseUrl = `http://127.0.0.1:${addr.port}`;
const pythonBin = process.env.PLAYWRIGHT_PYTHON || 'python3';
const pyScript = path.join(rootDir, 'scripts', 'qa_site.py');
const shotDir = process.env.QA_SHOT_DIR || '';

const args = shotDir ? [pyScript, baseUrl, shotDir] : [pyScript, baseUrl];
const child = spawn(pythonBin, args, { stdio: 'inherit' });

const exitCode = await new Promise((resolve) => {
  child.on('exit', (code) => resolve(code ?? 1));
  child.on('error', (err) => {
    console.error('Failed to spawn Playwright Python:', err.message);
    resolve(1);
  });
});

server.close();
process.exit(exitCode);
