// Lagring i Netlify Blobs: ett objekt per ärende, ett för inställningar och spärrar,
// och dokumenten i en egen lagring. Varje skrivning är villkorad (ETag), så två anrop
// som ändrar samma ärende samtidigt kan inte skriva över varandra.
import { getStore } from '@netlify/blobs';

export class Krock extends Error {}

export function blobStore(extra = {}) {
  const opts = { consistency: 'strong', ...extra };
  if (!opts.region && !opts.apiURL && !opts.edgeURL) opts.region = process.env.BLOBS_REGION || 'eu-central-1';
  const data = getStore({ name: 'vidare-arenden', ...opts });
  const files = getStore({ name: 'vidare-filer', ...opts });
  const snap = new Map(); // nyckel -> { json, etag }
  const key = ref => 'arende/' + ref;

  async function read(k) {
    const r = await data.getWithMetadata(k, { type: 'json' });
    if (r) snap.set(k, { json: JSON.stringify(r.data), etag: r.etag });
    return r ? r.data : null;
  }
  async function write(k, value) {
    const json = JSON.stringify(value), was = snap.get(k);
    if (was && was.json === json) return;
    const r = await data.set(k, json, was ? { onlyIfMatch: was.etag } : { onlyIfNew: true });
    if (!r.modified) throw new Krock(k);
  }

  return {
    async load(refs) {
      snap.clear();
      const meta = (await read('meta')) || { settings: { freeCasesPerMonth: 4 }, rl: {} };
      let keys;
      if (refs === null) keys = (await data.list({ prefix: 'arende/' })).blobs.map(b => b.key);
      else keys = refs.map(key);
      const cases = (await Promise.all(keys.map(read))).filter(Boolean);
      cases.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      return { cases, settings: meta.settings || { freeCasesPerMonth: 4 }, rl: meta.rl || {} };
    },
    async save(db) {
      const present = new Set();
      for (const c of db.cases) { present.add(key(c.ref)); await write(key(c.ref), c); }
      for (const k of snap.keys()) if (k.startsWith('arende/') && !present.has(k)) await data.delete(k);
      try { await write('meta', { settings: db.settings, rl: db.rl || {} }); }
      catch (e) { if (!(e instanceof Krock)) throw e; } // en tappad spärrnotering är ofarlig
    },
    putFile: (ref, id, buf) => files.set(`${ref}/${id}`, new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)),
    async getFile(ref, id) {
      const r = await files.get(`${ref}/${id}`, { type: 'arrayBuffer' });
      return r ? Buffer.from(r) : null;
    },
    delFile: (ref, id) => files.delete(`${ref}/${id}`),
    async delCaseFiles(ref) {
      const { blobs } = await files.list({ prefix: ref + '/' });
      await Promise.all(blobs.map(b => files.delete(b.key)));
    },
  };
}
