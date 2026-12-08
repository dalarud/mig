// Demoläge: ersätter serverns API med lagring i webbläsaren (localStorage),
// så att sidan kan provas utan server. Används bara i demobygget.
(function () {
  'use strict';
  const KEY = 'vidare-demo-db', SKEY = 'vidare-demo-session';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    set(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} },
  };
  const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const ref = () => `V-${new Date().getFullYear()}-${Math.random().toString(16).slice(2, 8).toUpperCase().padEnd(6, '0')}`;
  function mk(b) {
    const now = new Date().toISOString();
    return { ref: ref(), createdAt: now, updatedAt: now, status: 'ny',
      applicant: { name: b.name, email: b.email, phone: b.phone || '', language: b.language || '', country: b.country || '', contactPref: b.contactPref || '' },
      case: { type: b.type || 'annat', stage: b.stage || '', authority: b.authority || '', decisionDate: '', servedDate: b.servedDate || '', deadline: b.deadline || '', caseNumber: b.caseNumber || '', hasCounsel: b.hasCounsel || '', description: b.description, goal: b.goal || '', source: b.source || '' },
      economy: { payer: b.payer || '', householdAdults: +b.householdAdults || 1, householdChildren: +b.householdChildren || 0, incomeBand: b.incomeBand || '', factors: b.factors || [], situation: b.situation || '', requestFree: !!b.requestFree, freeReason: b.freeReason || '' },
      assessment: null, offer: null, notes: [], log: [{ at: now, text: 'Ansökan inkom via webbplatsen' }] };
  }
  function db() {
    let x = store.get();
    if (!x) {
      x = { cases: [], settings: { freeCasesPerMonth: 4 } };
      [
        { name: 'Amina Yusuf (exempel)', email: 'amina@example.com', type: 'familj', stage: 'beslut', authority: 'Migrationsverket', servedDate: d(-16), deadline: d(5), hasCounsel: 'nej', payer: 'jag', incomeBand: 'B', factors: ['barn'], householdChildren: 2, requestFree: true, freeReason: 'Jag har två barn och försörjningsstöd.', description: 'Min man har fått avslag på uppehållstillstånd som anhörig. Migrationsverket skriver att förhållandet inte framstår som seriöst menat, men vi har varit gifta i fyra år och har två barn.', goal: 'Att familjen ska kunna leva tillsammans.', language: 'svenska, somaliska', source: 'beslutsrontgen' },
        { name: 'Nordtech AB (exempel)', email: 'hr@example.com', type: 'arbetstillstand', stage: 'vantar', authority: 'Migrationsverket', hasCounsel: 'nej', payer: 'arbetsgivare', description: 'Vi har en utvecklare som väntat sju månader på arbetstillstånd och vill veta om underlaget är komplett.', goal: 'Snabbare beslut.', source: 'vantetid' },
        { name: 'Mehmet Kaya (exempel)', email: 'mehmet@example.com', type: 'visum', stage: 'beslut', authority: 'Ambassad / generalkonsulat', servedDate: d(-4), deadline: d(17), hasCounsel: 'nej', payer: 'anhorig', incomeBand: 'C', factors: ['sponsor'], description: 'Min mamma fick avslag på besöksvisum till min dotters dop. Skäl 9 är ikryssat.', goal: 'Att mamma kan komma i sommar.', source: 'visumavslag' },
        { name: 'Sara Haile (exempel)', email: 'sara@example.com', type: 'medborgarskap', stage: 'vantar', authority: 'Migrationsverket', hasCounsel: 'nej', payer: 'jag', incomeBand: 'A', factors: ['kris'], description: 'Jag har väntat 26 månader på beslut om medborgarskap och får inget besked.', goal: 'Få ett beslut.' },
      ].forEach(b => x.cases.push(mk(b)));
      store.set(x);
    }
    return x;
  }
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const real = window.fetch.bind(window);
  window.fetch = async (url, opts = {}) => {
    const u = new URL(url, location.href);
    const i = u.pathname.indexOf('/api/');
    if (i < 0) return real(url, opts);
    const path = u.pathname.slice(i), m = (opts.method || 'GET').toUpperCase();
    const b = opts.body ? JSON.parse(opts.body) : {};
    const x = db(), save = () => store.set(x);
    const authed = () => { try { return sessionStorage.getItem(SKEY) === '1'; } catch { return true; } };
    if (m === 'POST' && path === '/api/ansokan') {
      if (!b.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '') || (b.description || '').length < 20 || b.consent !== true) return json(422, { error: 'Fyll i namn, giltig e-post, en beskrivning och lämna samtycke.' });
      const c = mk(b); x.cases.push(c); save(); return json(201, { ok: true, ref: c.ref });
    }
    if (m === 'POST' && path === '/api/login') {
      if ((b.password || '') !== 'demo') return json(401, { error: 'Fel lösenord. I demon är lösenordet: demo' });
      try { sessionStorage.setItem(SKEY, '1'); } catch {} return json(200, { ok: true });
    }
    if (m === 'POST' && path === '/api/logout') { try { sessionStorage.removeItem(SKEY); } catch {} return json(200, { ok: true }); }
    if (!authed()) return json(401, { error: 'Inte inloggad' });
    if (path === '/api/session') return json(200, { ok: true });
    if (path === '/api/arenden') return json(200, { cases: x.cases, settings: x.settings });
    if (path === '/api/installningar') { x.settings.freeCasesPerMonth = Math.max(0, Math.min(50, +b.freeCasesPerMonth || 0)); save(); return json(200, { settings: x.settings }); }
    const mm = path.match(/^\/api\/arenden\/(V-\d{4}-[0-9A-F]{6})$/);
    const c = mm && x.cases.find(k => k.ref === mm[1]);
    if (!c) return json(404, { error: 'Ärendet finns inte' });
    if (m === 'GET') return json(200, c);
    if (m === 'DELETE') { x.cases = x.cases.filter(k => k !== c); save(); return json(200, { ok: true }); }
    const now = new Date().toISOString();
    if (b.status && b.status !== c.status) { c.log.push({ at: now, text: `Status: ${c.status} → ${b.status}` }); c.status = b.status; }
    if (b.assessment) { c.assessment = { ...b.assessment, at: now }; c.log.push({ at: now, text: `Bedömning sparad – ${b.assessment.levelLabel || ''}` }); }
    if (b.offer) { c.offer = { ...b.offer, at: now }; c.log.push({ at: now, text: `Erbjudande upprättat – ${b.offer.total} kr` }); }
    if (b.note) { c.notes.push({ at: now, text: String(b.note).slice(0, 5000) }); c.log.push({ at: now, text: 'Anteckning tillagd' }); }
    if (b.case && b.case.deadline !== undefined) c.case.deadline = b.case.deadline;
    c.updatedAt = now; save(); return json(200, c);
  };
  // Bekräftelsedialoger är blockerade i förhandsvisningen
  window.confirm = () => true;
  // Demobanner
  addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div');
    el.className = 'demo-bar';
    el.innerHTML = 'Demoversion. Ansökningar sparas bara i din webbläsare. <a href="DEMO_ADMIN">Öppna baksidan</a> (lösenord: demo)';
    document.body.prepend(el);
  });
})();
