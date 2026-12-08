// Vidare – enkel server utan beroenden (Node 20+).
// Serverar den publika sidan, tar emot ansökningar och ger en lösenordsskyddad
// baksida för bedömning och ärendehantering.
//
// Start:  ADMIN_PASSWORD='ett-långt-lösenord' node server.js
// Öppna:  http://localhost:3000  (publik)  och  http://localhost:3000/admin/  (baksida)
//
// OBS: Detta är en fungerande prototyp. Ärendena innehåller känsliga
// personuppgifter (GDPR art. 9). Kör den bakom HTTPS, med krypterad disk och
// säkerhetskopior innan den används skarpt – se KONCEPT.md, avsnitt 8.

'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'arenden.json');
const FILE_DIR = path.join(DATA_DIR, 'filer');
const PUBLIC_DIR = path.join(__dirname, 'public');
const SESSION_HOURS = 8;
const TRUST_PROXY = process.env.TRUST_PROXY === '1'; // sätts när servern ligger bakom Caddy
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

// ---------- E-post (Brevo, valfritt) ----------
const MAIL = {
  key: process.env.BREVO_API_KEY || '',
  url: process.env.MAIL_API_URL || 'https://api.brevo.com/v3/smtp/email',
  from: process.env.MAIL_FROM || '',
  fromName: process.env.MAIL_FROM_NAME || 'Vidare',
  notify: process.env.NOTIFY_TO || '',
};
const mailOn = () => !!(MAIL.key && MAIL.from);
async function mail(to, subject, text) {
  if (!mailOn() || !to) return false;
  try {
    const r = await fetch(MAIL.url, {
      method: 'POST',
      headers: { 'api-key': MAIL.key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ sender: { name: MAIL.fromName, email: MAIL.from }, to: [{ email: to }], replyTo: { email: MAIL.from }, subject, textContent: text }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) { console.error('E-post misslyckades:', r.status, (await r.text()).slice(0, 300)); return false; }
    return true;
  } catch (e) { console.error('E-post misslyckades:', e.message); return false; }
}
// Aviseringar till dig innehåller aldrig namn eller ärendets innehåll, bara referens och läge.
const TYPNAMN = { 'avslag-ut': 'Uppehållstillstånd', overklagande: 'Överklagande', visum: 'Visum', medborgarskap: 'Medborgarskap', arbetstillstand: 'Arbetstillstånd', familj: 'Familj', studier: 'Studier', forlangning: 'Förlängning', annat: 'Annat' };
const pending = new Map(); // ref -> timer
function notifyOwner(ref, delayMs, kind) {
  if (!mailOn() || !MAIL.notify) return;
  clearTimeout(pending.get(ref));
  pending.set(ref, setTimeout(() => {
    pending.delete(ref);
    const c = db.cases.find(x => x.ref === ref); if (!c) return;
    const n = (c.files || []).length;
    let frist = '';
    if (c.case.deadline) {
      const d = Math.round((new Date(c.case.deadline + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5);
      frist = d < 0 ? '\nFristen har passerat.' : `\nFrist: ${c.case.deadline} (${d} dagar kvar).`;
    }
    const subject = kind === 'ny' ? `Ny ansökan ${ref}${c.case.deadline ? ' · frist ' + c.case.deadline : ''}` : `Nya dokument i ${ref}`;
    const text = (kind === 'ny' ? `En ny ansökan har kommit in.\n\nReferens: ${ref}\nTyp: ${TYPNAMN[c.case.type] || c.case.type}${frist}\nDokument: ${n}` : `Det har kommit in nya dokument i ${ref}. Ärendet har nu ${n} dokument.`)
      + `\n\nÖppna baksidan: ${SITE_URL || ''}/admin/\n\n(Av hänsyn till de sökandes integritet innehåller det här mejlet inga personuppgifter.)`;
    mail(MAIL.notify, subject, text);
  }, delayMs));
}
function receipt(c) {
  return mail(c.applicant.email, `Din ansökan har kommit fram (${c.ref})`,
`Hej,

Tack för din ansökan till Vidare. Den har kommit fram och ditt referensnummer är ${c.ref}.

Så här går det vidare:
1. Jag läser allt personligen inom tre arbetsdagar, snabbare om fristen är nära.
2. Du får ett skriftligt besked om hur jag kan hjälpa och vad det kostar, eller att det är gratis. Kan jag inte hjälpa får du veta vart du kan vända dig.
3. Du bestämmer om du vill gå vidare. Inget händer utan att du säger ja.

Har du en frist, vänta inte på mig. Ett kort överklagande kan lämnas in i tid och kompletteras senare.

Skicka inte dokument som svar på det här mejlet. Behöver jag fler handlingar får du en säker länk.

Har du inte skickat någon ansökan kan du bortse från det här mejlet.

Vänliga hälsningar
Vidare – migrationsvägledning${SITE_URL ? '\n' + SITE_URL : ''}`);
}

if (!ADMIN_PASSWORD) {
  console.warn('\n  ⚠  ADMIN_PASSWORD saknas – baksidan är låst tills du sätter den.\n');
}

// ---------- Lagring (JSON-fil, atomisk skrivning) ----------
fs.mkdirSync(FILE_DIR, { recursive: true, mode: 0o700 });
function load() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { cases: [], settings: { freeCasesPerMonth: 4 } }; }
}
let db = load();
function save() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, DB_FILE);
}

function newRef() {
  const y = new Date().getFullYear();
  let ref;
  do { ref = `V-${y}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }
  while (db.cases.some(c => c.ref === ref));
  return ref;
}

// ---------- Sessioner ----------
const sessions = new Map(); // token -> utgångstid
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(p => p[0]));
}
function authed(req) {
  const t = cookies(req).vidare_session;
  const exp = t && sessions.get(t);
  if (!exp) return false;
  if (exp < Date.now()) { sessions.delete(t); return false; }
  return true;
}
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}
const loginAttempts = new Map();
const appHits = new Map(); // ip -> tidpunkter för ansökningar (spärr mot missbruk) // ip -> {n, until}

// ---------- Hjälpfunktioner ----------
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; frame-src blob:; object-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; frame-ancestors 'none'",
};
function send(res, status, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SEC_HEADERS, 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
}
function readBody(req, limit = 200_000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('för stor')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('för stor')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
const str = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
function serveStatic(req, res, urlPath) {
  let p = decodeURIComponent(urlPath);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'Förbjudet');
  fs.readFile(file, (err, buf) => {
    if (err) {
      if (!path.extname(file)) return serveStatic(req, res, p + '/');
      return send(res, 404, 'Sidan finns inte');
    }
    const headers = { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' };
    if (p.startsWith('/admin')) headers['Cache-Control'] = 'no-store';
    else if (p.startsWith('/fonts/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    send(res, 200, buf, headers);
  });
}

// ---------- API ----------
const CASE_TYPES = ['avslag-ut', 'overklagande', 'visum', 'medborgarskap', 'arbetstillstand', 'familj', 'studier', 'forlangning', 'annat'];
const STATUSES = ['ny', 'bedomning', 'erbjudande', 'aktiv', 'vilande', 'avslutad', 'hanvisad', 'avbojd'];

// ---------- Dokument ----------
const MAX_FILE = 10 * 1024 * 1024, MAX_FILES = 15, MAX_TOTAL = 40 * 1024 * 1024;
const UPLOAD_HOURS = 2, KOMPL_DAYS = 14;
// Godkända format, kontrolleras mot filens första byte – inte bara filändelsen.
function sniff(buf) {
  const h = buf.subarray(0, 12);
  if (h.subarray(0, 4).toString('latin1') === '%PDF') return { mime: 'application/pdf', ext: 'pdf' };
  if (h[0] === 0xFF && h[1] === 0xD8 && h[2] === 0xFF) return { mime: 'image/jpeg', ext: 'jpg' };
  if (h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return { mime: 'image/png', ext: 'png' };
  if (h.subarray(4, 8).toString('latin1') === 'ftyp' && /^(heic|heix|mif1|msf1|hevc)$/.test(h.subarray(8, 12).toString('latin1'))) return { mime: 'image/heic', ext: 'heic' };
  if (h[0] === 0x50 && h[1] === 0x4B && h[2] === 0x03 && h[3] === 0x04) return { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' };
  return null;
}
const hashToken = t => crypto.createHash('sha256').update(String(t)).digest('hex');
function grant(c, hours) {
  const t = crypto.randomBytes(24).toString('base64url');
  c.uploadGrant = { hash: hashToken(t), until: Date.now() + hours * 3600_000 };
  return t;
}
function grantOk(c, t) {
  const g = c.uploadGrant;
  return !!(g && t && g.until > Date.now() && safeEqual(g.hash, hashToken(t)));
}
const caseDir = ref => path.join(FILE_DIR, ref);
// Det som baksidan får se av ett ärende (utan nyckel-hashar)
function view(c) {
  const { uploadGrant, ...rest } = c;
  return { ...rest, files: (c.files || []).map(publicFile), uploadOpenUntil: uploadGrant && uploadGrant.until > Date.now() ? uploadGrant.until : null };
}
const publicFile = f => ({ id: f.id, name: f.name, kind: f.kind, mime: f.mime, size: f.size, at: f.at, by: f.by });

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  // Publik: ny ansökan
  if (route === 'POST /api/ansokan') {
    const ip = (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress;
    const now0 = Date.now(), hits = (appHits.get(ip) || []).filter(t => t > now0 - 3600_000);
    if (hits.length >= 5) return send(res, 429, { error: 'Du har skickat flera ansökningar på kort tid. Vänta en stund och försök igen.' });
    hits.push(now0); appHits.set(ip, hits);
    let b; try { b = await readBody(req); } catch { return send(res, 400, { error: 'Ogiltig förfrågan' }); }
    if (b.website) return send(res, 200, { ok: true, ref: 'V-0000-000000' }); // honungsfälla mot spam
    const name = str(b.name, 120), email = str(b.email, 200), description = str(b.description, 8000);
    if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || description.length < 20 || b.consent !== true) {
      return send(res, 422, { error: 'Fyll i namn, giltig e-post, en beskrivning (minst 20 tecken) och lämna samtycke.' });
    }
    const now = new Date().toISOString();
    const c = {
      ref: newRef(), createdAt: now, updatedAt: now, status: 'ny',
      applicant: {
        name, email, phone: str(b.phone, 40), language: str(b.language, 60), country: str(b.country, 80),
        contactPref: str(b.contactPref, 20),
      },
      case: {
        type: CASE_TYPES.includes(b.type) ? b.type : 'annat',
        stage: str(b.stage, 40), authority: str(b.authority, 80), decisionDate: str(b.decisionDate, 10),
        servedDate: str(b.servedDate, 10), deadline: str(b.deadline, 10), appliedDate: str(b.appliedDate, 10), caseNumber: str(b.caseNumber, 60),
        hasCounsel: str(b.hasCounsel, 20), description, source: str(b.source, 40), goal: str(b.goal, 2000),
      },
      economy: {
        payer: str(b.payer, 20), householdAdults: Number(b.householdAdults) || 1, householdChildren: Number(b.householdChildren) || 0,
        incomeBand: str(b.incomeBand, 10),
        factors: Array.isArray(b.factors) ? b.factors.filter(f => /^[a-z]{2,12}$/.test(f)).slice(0, 10) : [],
        situation: str(b.situation, 2000), requestFree: !!b.requestFree, freeReason: str(b.freeReason, 2000),
      },
      assessment: null, offer: null, notes: [], files: [],
      log: [{ at: now, text: 'Ansökan inkom via webbplatsen' }],
    };
    const upload = grant(c, UPLOAD_HOURS);
    db.cases.push(c); save();
    if (mailOn()) {
      receipt(c).then(ok => { if (ok) { c.log.push({ at: new Date().toISOString(), text: 'Kvitto skickat med e-post' }); save(); } });
      notifyOwner(c.ref, (Number(process.env.NOTIFY_DELAY) || 90) * 1000, 'ny'); // väntar in dokumenten som laddas upp direkt efter
    }
    return send(res, 201, { ok: true, ref: c.ref, upload });
  }

  // Publik: ladda upp ett dokument till ett ärende (kräver uppladdningsnyckel)
  const up = url.pathname.match(/^\/api\/ansokan\/(V-\d{4}-[0-9A-F]{6})\/(filer|status)$/);
  if (up) {
    const c = db.cases.find(x => x.ref === up[1]);
    const t = req.headers['x-upload-key'] || '';
    if (!c || !grantOk(c, t)) return send(res, 403, { error: 'Länken för uppladdning gäller inte längre. Be om en ny.' });
    if (req.method === 'GET' && up[2] === 'status') {
      return send(res, 200, { ref: c.ref, type: c.case.type, stage: c.case.stage, files: (c.files || []).map(f => ({ name: f.name, kind: f.kind, size: f.size, at: f.at })), until: c.uploadGrant.until });
    }
    if (req.method !== 'POST' || up[2] !== 'filer') return send(res, 405, { error: 'Metoden stöds inte' });
    c.files = c.files || [];
    const total = c.files.reduce((s, f) => s + f.size, 0);
    if (c.files.length >= MAX_FILES) return send(res, 413, { error: `Högst ${MAX_FILES} filer per ärende.` });
    let buf; try { buf = await readRaw(req, MAX_FILE); } catch { return send(res, 413, { error: 'Filen är större än 10 MB.' }); }
    if (!buf.length) return send(res, 400, { error: 'Filen är tom.' });
    if (total + buf.length > MAX_TOTAL) return send(res, 413, { error: 'Ärendet har nått gränsen på 40 MB.' });
    const kind = sniff(buf);
    if (!kind) return send(res, 415, { error: 'Filformatet stöds inte. Använd PDF, JPG, PNG, HEIC eller Word (.docx).' });
    const dec = v => { try { return decodeURIComponent(String(v || '')); } catch { return ''; } };
    let name = dec(req.headers['x-filnamn']);
    name = name.replace(/[\\/\x00-\x1f]/g, '_').trim().slice(0, 120) || `dokument.${kind.ext}`;
    const f = { id: crypto.randomBytes(8).toString('hex'), name, kind: str(dec(req.headers['x-dokumenttyp']), 60) || 'Övrigt',
      mime: kind.mime, ext: kind.ext, size: buf.length, at: new Date().toISOString(), by: 'sökande' };
    fs.mkdirSync(caseDir(c.ref), { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(caseDir(c.ref), f.id), buf, { mode: 0o600 });
    c.files.push(f);
    c.log.push({ at: f.at, text: `Dokument uppladdat: ${f.kind} (${f.name})` });
    c.updatedAt = f.at; save();
    if (!pending.has(c.ref)) notifyOwner(c.ref, (Number(process.env.NOTIFY_DELAY) || 180) * 1000, 'dok');
    return send(res, 201, publicFile(f));
  }

  // Inloggning
  if (route === 'POST /api/login') {
    const ip = (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress;
    const a = loginAttempts.get(ip) || { n: 0, until: 0 };
    if (a.until > Date.now()) return send(res, 429, { error: 'För många försök. Vänta en stund.' });
    let b; try { b = await readBody(req); } catch { return send(res, 400, { error: 'Ogiltig förfrågan' }); }
    if (!ADMIN_PASSWORD || !safeEqual(b.password || '', ADMIN_PASSWORD)) {
      a.n++; if (a.n >= 5) { a.until = Date.now() + 10 * 60_000; a.n = 0; }
      loginAttempts.set(ip, a);
      return send(res, 401, { error: ADMIN_PASSWORD ? 'Fel lösenord' : 'ADMIN_PASSWORD är inte satt på servern' });
    }
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + SESSION_HOURS * 3600_000);
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    return send(res, 200, { ok: true }, { 'Set-Cookie': `vidare_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}${secure}` });
  }
  if (route === 'POST /api/logout') {
    sessions.delete(cookies(req).vidare_session);
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'vidare_session=; Path=/; Max-Age=0' });
  }

  // Allt nedan kräver inloggning
  if (!authed(req)) return send(res, 401, { error: 'Inte inloggad' });

  if (route === 'GET /api/session') return send(res, 200, { ok: true, mail: mailOn() });
  if (route === 'GET /api/arenden') return send(res, 200, { cases: db.cases.map(view), settings: db.settings });
  if (route === 'PUT /api/installningar') {
    const b = await readBody(req).catch(() => ({}));
    db.settings.freeCasesPerMonth = Math.max(0, Math.min(50, Number(b.freeCasesPerMonth) || 0));
    save(); return send(res, 200, { settings: db.settings });
  }

  const fm = url.pathname.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})\/(filer\/([0-9a-f]{16})|komplettering|mejla)$/);
  if (fm) {
    const c = db.cases.find(x => x.ref === fm[1]);
    if (!c) return send(res, 404, { error: 'Ärendet finns inte' });
    if (fm[2] === 'mejla' && req.method === 'POST') {
      if (!mailOn()) return send(res, 503, { error: 'E-post är inte inställd på servern.' });
      let b; try { b = await readBody(req, 100_000); } catch { return send(res, 400, { error: 'Ogiltig förfrågan' }); }
      const subject = str(b.subject, 200), text = str(b.text, 20000);
      if (!subject || !text) return send(res, 422, { error: 'Ämne och text behövs.' });
      if (!await mail(c.applicant.email, subject, text)) return send(res, 502, { error: 'E-posttjänsten svarade inte. Försök igen eller kopiera texten.' });
      const at = new Date().toISOString();
      c.mail = c.mail || []; c.mail.push({ at, subject, text });
      c.log.push({ at, text: `E-post skickad: ${subject}` }); c.updatedAt = at; save();
      return send(res, 200, view(c));
    }
    if (fm[2] === 'komplettering' && req.method === 'POST') {
      const key = grant(c, KOMPL_DAYS * 24);
      c.log.push({ at: new Date().toISOString(), text: `Kompletteringslänk skapad (gäller ${KOMPL_DAYS} dagar)` });
      save();
      return send(res, 200, { key, until: c.uploadGrant.until });
    }
    const f = (c.files || []).find(x => x.id === fm[3]);
    if (!f) return send(res, 404, { error: 'Filen finns inte' });
    if (req.method === 'DELETE') {
      fs.rmSync(path.join(caseDir(c.ref), f.id), { force: true });
      c.files = c.files.filter(x => x !== f);
      c.log.push({ at: new Date().toISOString(), text: `Dokument raderat: ${f.name}` }); save();
      return send(res, 200, { ok: true });
    }
    if (req.method !== 'GET') return send(res, 405, { error: 'Metoden stöds inte' });
    let buf; try { buf = fs.readFileSync(path.join(caseDir(c.ref), f.id)); } catch { return send(res, 404, { error: 'Filen saknas på disken' }); }
    const inline = /^(application\/pdf|image\/(jpeg|png))$/.test(f.mime) && url.searchParams.get('ladda') !== '1';
    return send(res, 200, buf, {
      'Content-Type': f.mime, 'Cache-Control': 'no-store', 'Content-Security-Policy': f.mime === 'application/pdf' ? "default-src 'none'; style-src 'unsafe-inline'" : "sandbox; default-src 'none'; img-src 'self'",
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
    });
  }

  const m = url.pathname.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})$/);
  if (m) {
    const c = db.cases.find(x => x.ref === m[1]);
    if (!c) return send(res, 404, { error: 'Ärendet finns inte' });
    if (req.method === 'GET') return send(res, 200, view(c));
    if (req.method === 'DELETE') { // gallring enligt GDPR – ärendet och alla dess dokument
      fs.rmSync(caseDir(c.ref), { recursive: true, force: true });
      db.cases = db.cases.filter(x => x !== c); save();
      return send(res, 200, { ok: true });
    }
    if (req.method === 'PATCH') {
      let b; try { b = await readBody(req); } catch { return send(res, 400, { error: 'Ogiltig förfrågan' }); }
      const now = new Date().toISOString();
      if (b.status && STATUSES.includes(b.status) && b.status !== c.status) {
        c.log.push({ at: now, text: `Status: ${c.status} → ${b.status}` }); c.status = b.status;
      }
      if (b.assessment && typeof b.assessment === 'object') {
        c.assessment = { ...b.assessment, at: now };
        c.log.push({ at: now, text: `Bedömning sparad – ${b.assessment.levelLabel || ''}` });
      }
      if (b.offer && typeof b.offer === 'object') {
        c.offer = { ...b.offer, at: now };
        c.log.push({ at: now, text: `Erbjudande upprättat – ${b.offer.total} kr` });
      }
      if (b.note) { c.notes.push({ at: now, text: str(b.note, 5000) }); c.log.push({ at: now, text: 'Anteckning tillagd' }); }
      if (b.case && typeof b.case === 'object' && b.case.deadline !== undefined) c.case.deadline = str(b.case.deadline, 10);
      c.updatedAt = now; save();
      return send(res, 200, view(c));
    }
  }
  return send(res, 404, { error: 'Okänd väg' });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Metoden stöds inte');
    serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e); send(res, 500, { error: 'Serverfel' });
  }
}).listen(PORT, process.env.HOST || '0.0.0.0', () => {
  console.log(`Vidare kör på port ${PORT}  –  baksida: /admin/`);
  console.log(mailOn() ? `E-post är på (avisering till ${MAIL.notify ? 'angiven adress' : 'ingen – NOTIFY_TO saknas'})` : 'E-post är av (BREVO_API_KEY och MAIL_FROM saknas)');
});
