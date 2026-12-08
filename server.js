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
const PUBLIC_DIR = path.join(__dirname, 'public');
const SESSION_HOURS = 8;

if (!ADMIN_PASSWORD) {
  console.warn('\n  ⚠  ADMIN_PASSWORD saknas – baksidan är låst tills du sätter den.\n');
}

// ---------- Lagring (JSON-fil, atomisk skrivning) ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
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
const loginAttempts = new Map(); // ip -> {n, until}

// ---------- Hjälpfunktioner ----------
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; frame-ancestors 'none'",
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

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  // Publik: ny ansökan
  if (route === 'POST /api/ansokan') {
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
        servedDate: str(b.servedDate, 10), deadline: str(b.deadline, 10), caseNumber: str(b.caseNumber, 60),
        hasCounsel: str(b.hasCounsel, 20), description, source: str(b.source, 40), goal: str(b.goal, 2000),
      },
      economy: {
        payer: str(b.payer, 20), householdAdults: Number(b.householdAdults) || 1, householdChildren: Number(b.householdChildren) || 0,
        incomeBand: str(b.incomeBand, 10),
        factors: Array.isArray(b.factors) ? b.factors.filter(f => /^[a-z]{2,12}$/.test(f)).slice(0, 10) : [],
        situation: str(b.situation, 2000), requestFree: !!b.requestFree, freeReason: str(b.freeReason, 2000),
      },
      assessment: null, offer: null, notes: [],
      log: [{ at: now, text: 'Ansökan inkom via webbplatsen' }],
    };
    db.cases.push(c); save();
    return send(res, 201, { ok: true, ref: c.ref });
  }

  // Inloggning
  if (route === 'POST /api/login') {
    const ip = req.socket.remoteAddress;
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

  if (route === 'GET /api/session') return send(res, 200, { ok: true });
  if (route === 'GET /api/arenden') return send(res, 200, { cases: db.cases, settings: db.settings });
  if (route === 'PUT /api/installningar') {
    const b = await readBody(req).catch(() => ({}));
    db.settings.freeCasesPerMonth = Math.max(0, Math.min(50, Number(b.freeCasesPerMonth) || 0));
    save(); return send(res, 200, { settings: db.settings });
  }

  const m = url.pathname.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})$/);
  if (m) {
    const c = db.cases.find(x => x.ref === m[1]);
    if (!c) return send(res, 404, { error: 'Ärendet finns inte' });
    if (req.method === 'GET') return send(res, 200, c);
    if (req.method === 'DELETE') { // gallring enligt GDPR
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
      return send(res, 200, c);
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
}).listen(PORT, () => console.log(`Vidare kör på http://localhost:${PORT}  –  baksida: /admin/`));
