// Demoläge: ersätter serverns API med lagring i webbläsaren, så att sidan kan
// provas utan server. Ärenden sparas i localStorage och dokument i IndexedDB.
// Används bara i demobygget (scripts/bygg-demo.js). Innehåller inga påhittade ärenden.
(function () {
  'use strict';
  const KEY = 'vidare-demo-db', SKEY = 'vidare-demo-session';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    set(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; } },
  };
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
  const newRef = () => `V-${new Date().getFullYear()}-${rnd(3).toUpperCase()}`;

  // ---------- Dokument i IndexedDB ----------
  let dbp = null;
  function idb() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('vidare-demo-filer', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('filer');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function idbDo(mode, fn) {
    const db = await idb();
    return new Promise((res, rej) => {
      const tx = db.transaction('filer', mode), st = tx.objectStore('filer');
      const r = fn(st);
      tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
    });
  }
  const putFile = (id, blob) => idbDo('readwrite', st => st.put(blob, id));
  const getFile = id => idbDo('readonly', st => st.get(id));
  const delFile = id => idbDo('readwrite', st => st.delete(id));

  async function sniff(blob) {
    const h = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const s = (a, b) => String.fromCharCode(...h.slice(a, b));
    if (s(0, 4) === '%PDF') return { mime: 'application/pdf', ext: 'pdf' };
    if (h[0] === 0xFF && h[1] === 0xD8 && h[2] === 0xFF) return { mime: 'image/jpeg', ext: 'jpg' };
    if (h[0] === 0x89 && s(1, 4) === 'PNG') return { mime: 'image/png', ext: 'png' };
    if (s(4, 8) === 'ftyp' && /^(heic|heix|mif1|msf1|hevc)$/.test(s(8, 12))) return { mime: 'image/heic', ext: 'heic' };
    if (h[0] === 0x50 && h[1] === 0x4B && h[2] === 3 && h[3] === 4) return { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' };
    return null;
  }

  function mk(b) {
    const now = new Date().toISOString();
    return { ref: newRef(), createdAt: now, updatedAt: now, status: 'ny',
      applicant: { name: b.name, email: b.email, phone: b.phone || '', language: b.language || '', country: b.country || '', contactPref: b.contactPref || '' },
      case: { type: b.type || 'annat', stage: b.stage || '', authority: b.authority || '', decisionDate: '', servedDate: b.servedDate || '', deadline: b.deadline || '', appliedDate: b.appliedDate || '', caseNumber: b.caseNumber || '', hasCounsel: b.hasCounsel || '', description: b.description, goal: b.goal || '', source: b.source || '' },
      economy: { payer: b.payer || '', householdAdults: +b.householdAdults || 1, householdChildren: +b.householdChildren || 0, incomeBand: b.incomeBand || '', factors: b.factors || [], situation: b.situation || '', requestFree: !!b.requestFree, freeReason: b.freeReason || '' },
      assessment: null, offer: null, notes: [], files: [], log: [{ at: now, text: 'Ansökan inkom via webbplatsen' }] };
  }
  function load() {
    let x = store.get();
    if (!x) { x = { cases: [], settings: { freeCasesPerMonth: 4 } }; store.set(x); }
    // Tidigare demoversioner lade in påhittade exempelärenden – de tas bort.
    const n = x.cases.length;
    x.cases = x.cases.filter(c => !/\(exempel\)$/.test(c.applicant.name));
    if (x.cases.length !== n) store.set(x);
    x.cases.forEach(c => { c.files = c.files || []; });
    return x;
  }
  const grant = (c, hours) => { const k = rnd(18); c.uploadGrant = { key: k, until: Date.now() + hours * 3600e3 }; return k; };
  const grantOk = (c, k) => c.uploadGrant && c.uploadGrant.key === k && c.uploadGrant.until > Date.now();
  const view = c => { const { uploadGrant, ...r } = c; return { ...r, uploadOpenUntil: uploadGrant && uploadGrant.until > Date.now() ? uploadGrant.until : null }; };

  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const hdr = (opts, n) => { const h = opts.headers || {}; return h instanceof Headers ? h.get(n) : h[n] || h[n.toLowerCase()] || ''; };
  const dec = v => { try { return decodeURIComponent(v || ''); } catch { return ''; } };
  const real = window.fetch.bind(window);

  window.fetch = async (url, opts = {}) => {
    const u = new URL(url, location.href);
    const i = u.pathname.indexOf('/api/');
    if (i < 0) return real(url, opts);
    const path = u.pathname.slice(i), m = (opts.method || 'GET').toUpperCase();
    const b = typeof opts.body === 'string' ? JSON.parse(opts.body) : {};
    const x = load(), save = () => store.set(x);
    const authed = () => { try { return sessionStorage.getItem(SKEY) === '1'; } catch { return true; } };

    if (m === 'POST' && path === '/api/ansokan') {
      if (!b.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '') || (b.description || '').trim().length < 20 || b.consent !== true) return json(422, { error: 'Fyll i namn, giltig e-post, en beskrivning (minst 20 tecken) och lämna samtycke.' });
      const c = mk(b); const upload = grant(c, 2); x.cases.push(c);
      if (!save()) return json(507, { error: 'Webbläsarens lagring är full.' });
      return json(201, { ok: true, ref: c.ref, upload });
    }
    const up = path.match(/^\/api\/ansokan\/(V-\d{4}-[0-9A-F]{6})\/(filer|status)$/);
    if (up) {
      const c = x.cases.find(k => k.ref === up[1]);
      if (!c || !grantOk(c, hdr(opts, 'X-Upload-Key'))) return json(403, { error: 'Länken för uppladdning gäller inte längre. Be om en ny.' });
      if (up[2] === 'status') return json(200, { ref: c.ref, type: c.case.type, stage: c.case.stage, files: c.files.map(f => ({ name: f.name, kind: f.kind, size: f.size, at: f.at })), until: c.uploadGrant.until });
      const blob = opts.body;
      if (!(blob instanceof Blob) || !blob.size) return json(400, { error: 'Filen är tom.' });
      if (blob.size > 10 * 1048576) return json(413, { error: 'Filen är större än 10 MB.' });
      if (c.files.length >= 15) return json(413, { error: 'Högst 15 filer per ärende.' });
      if (c.files.reduce((s, f) => s + f.size, 0) + blob.size > 40 * 1048576) return json(413, { error: 'Ärendet har nått gränsen på 40 MB.' });
      const k = await sniff(blob);
      if (!k) return json(415, { error: 'Filformatet stöds inte. Använd PDF, JPG, PNG, HEIC eller Word (.docx).' });
      const f = { id: rnd(8), name: dec(hdr(opts, 'X-Filnamn')).slice(0, 120) || 'dokument.' + k.ext, kind: dec(hdr(opts, 'X-Dokumenttyp')).slice(0, 60) || 'Övrigt', mime: k.mime, size: blob.size, at: new Date().toISOString(), by: 'sökande' };
      try { await putFile(c.ref + '/' + f.id, new Blob([blob], { type: k.mime })); } catch { return json(507, { error: 'Webbläsaren kunde inte spara filen.' }); }
      c.files.push(f); c.log.push({ at: f.at, text: `Dokument uppladdat: ${f.kind} (${f.name})` }); c.updatedAt = f.at; save();
      return json(201, f);
    }
    if (m === 'POST' && path === '/api/login') {
      if ((b.password || '') !== 'demo') return json(401, { error: 'Fel lösenord. I demon är lösenordet: demo' });
      try { sessionStorage.setItem(SKEY, '1'); } catch {} return json(200, { ok: true });
    }
    if (m === 'POST' && path === '/api/logout') { try { sessionStorage.removeItem(SKEY); } catch {} return json(200, { ok: true }); }
    if (!authed()) return json(401, { error: 'Inte inloggad' });
    if (path === '/api/session') return json(200, { ok: true });
    if (path === '/api/arenden') return json(200, { cases: x.cases.map(view), settings: x.settings });
    if (path === '/api/installningar') { x.settings.freeCasesPerMonth = Math.max(0, Math.min(50, +b.freeCasesPerMonth || 0)); save(); return json(200, { settings: x.settings }); }

    const fm = path.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})\/(filer\/([0-9a-f]{16})|komplettering)$/);
    if (fm) {
      const c = x.cases.find(k => k.ref === fm[1]);
      if (!c) return json(404, { error: 'Ärendet finns inte' });
      if (fm[2] === 'komplettering') {
        const key = grant(c, 14 * 24); c.log.push({ at: new Date().toISOString(), text: 'Kompletteringslänk skapad (gäller 14 dagar)' }); save();
        return json(200, { key, until: c.uploadGrant.until });
      }
      const f = c.files.find(k => k.id === fm[3]);
      if (!f) return json(404, { error: 'Filen finns inte' });
      if (m === 'DELETE') {
        await delFile(c.ref + '/' + f.id).catch(() => {});
        c.files = c.files.filter(k => k !== f); c.log.push({ at: new Date().toISOString(), text: `Dokument raderat: ${f.name}` }); save();
        return json(200, { ok: true });
      }
      const blob = await getFile(c.ref + '/' + f.id).catch(() => null);
      if (!blob) return json(404, { error: 'Filen finns inte längre i webbläsaren' });
      return new Response(blob, { status: 200, headers: { 'Content-Type': f.mime } });
    }
    const mm = path.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})$/);
    const c = mm && x.cases.find(k => k.ref === mm[1]);
    if (!c) return json(404, { error: 'Ärendet finns inte' });
    if (m === 'GET') return json(200, view(c));
    if (m === 'DELETE') {
      for (const f of c.files) await delFile(c.ref + '/' + f.id).catch(() => {});
      x.cases = x.cases.filter(k => k !== c); save(); return json(200, { ok: true });
    }
    const now = new Date().toISOString();
    if (b.status && b.status !== c.status) { c.log.push({ at: now, text: `Status: ${c.status} → ${b.status}` }); c.status = b.status; }
    if (b.assessment) { c.assessment = { ...b.assessment, at: now }; c.log.push({ at: now, text: `Bedömning sparad – ${b.assessment.levelLabel || ''}` }); }
    if (b.offer) { c.offer = { ...b.offer, at: now }; c.log.push({ at: now, text: `Erbjudande upprättat – ${b.offer.total} kr` }); }
    if (b.note) { c.notes.push({ at: now, text: String(b.note).slice(0, 5000) }); c.log.push({ at: now, text: 'Anteckning tillagd' }); }
    if (b.case && b.case.deadline !== undefined) c.case.deadline = b.case.deadline;
    c.updatedAt = now; save(); return json(200, view(c));
  };

  // Demobanner
  addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div');
    el.className = 'demo-bar';
    el.innerHTML = 'Demoversion. Ansökningar och dokument sparas bara i din egen webbläsare och skickas inte till någon. <a href="DEMO_ADMIN">Öppna baksidan</a> (lösenord: demo)';
    document.body.prepend(el);
  });
})();
