// Netlify-funktion som kör Vidares API (server.js) med lagring i Netlify Blobs.
// Sidorna i public/ serveras direkt av Netlify; bara /api/* går hit.
import '../miljo.mjs';
import { Readable } from 'node:stream';
import a from '../../server.js';
import { blobStore, Krock } from '../lagring.mjs';

export default async function (request, context) {
  const u = new URL(request.url);
  a.siteUrl(process.env.URL || u.origin);
  a.useStore(blobStore());

  const body = ['GET', 'HEAD'].includes(request.method) ? null : Buffer.from(await request.arrayBuffer());
  const req = Readable.from(body && body.length ? [body] : []);
  req.method = request.method;
  req.url = u.pathname + u.search;
  req.headers = Object.fromEntries(request.headers);
  req.headers['x-forwarded-proto'] = u.protocol.replace(':', '');
  req.socket = { remoteAddress: context && context.ip || request.headers.get('x-nf-client-connection-ip') || '' };

  let status = 200; const headers = new Headers(); const chunks = [];
  const res = {
    headersSent: false,
    writeHead(s, h = {}) { status = s; for (const [k, v] of Object.entries(h)) headers.set(k, String(v)); this.headersSent = true; return this; },
    end(b) { if (b != null) chunks.push(Buffer.isBuffer(b) ? b : Buffer.from(String(b))); },
  };
  try {
    await a.handleApi(req, res);
  } catch (e) {
    const krock = e instanceof Krock;
    if (!krock) console.error(e);
    return Response.json({ error: krock ? 'Ärendet ändrades samtidigt från ett annat håll. Försök igen.' : 'Serverfel' },
      { status: krock ? 409 : 500, headers: { 'Cache-Control': 'no-store' } });
  }
  headers.set('Cache-Control', headers.get('Cache-Control') || 'no-store');
  return new Response(chunks.length ? Buffer.concat(chunks) : null, { status, headers });
}

export const config = { path: '/api/*' };
