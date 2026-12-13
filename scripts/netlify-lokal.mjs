// Kör Netlify-varianten lokalt: Netlifys egen Blobs-emulator, funktionen i
// netlify/functions/api.mjs och sidorna i public/. För att prova innan man publicerar.
//   ADMIN_PASSWORD=test node scripts/netlify-lokal.mjs   (port 8888, data i .netlify-lokal/)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BlobsServer } from '@netlify/blobs/server';
import { setEnvironmentContext } from '@netlify/blobs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8888), BPORT = PORT + 1;
const blobs = new BlobsServer({ directory: path.join(ROOT, '.netlify-lokal'), port: BPORT, token: 'lokal' });
await blobs.start();
setEnvironmentContext({ siteID: 'lokal', token: 'lokal', edgeURL: `http://localhost:${BPORT}`, uncachedEdgeURL: `http://localhost:${BPORT}` });
process.env.BLOBS_REGION = process.env.BLOBS_REGION || 'us-east-2';
const fn = (await import('../netlify/functions/api.mjs')).default;

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://localhost:${PORT}`);
  if (u.pathname.startsWith('/api/')) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await fn(new Request(u, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }),
      { ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress) });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let p = path.join(ROOT, 'public', decodeURIComponent(u.pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(path.join(ROOT, 'public')) || !fs.existsSync(p)) { res.writeHead(404); return res.end('Sidan finns inte'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  res.end(fs.readFileSync(p));
}).listen(PORT, () => console.log(`Netlify-varianten kör lokalt på http://localhost:${PORT}`));
