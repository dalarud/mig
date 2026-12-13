'use strict';
const V = window.VIDARE;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString('sv-SE') : '–';
const fmtDT = iso => new Date(iso).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' });

const TYPNAMN = { 'avslag-ut': 'Avslag UT', overklagande: 'Överklagande', visum: 'Visum', medborgarskap: 'Medborgarskap', arbetstillstand: 'Arbetstillstånd', familj: 'Familj', studier: 'Studier', forlangning: 'Förlängning', annat: 'Annat' };
const STAGENAMN = { 'fore-ansokan': 'Inte ansökt', vantar: 'Väntar på beslut', beslut: 'Har fått beslut', overklagat: 'Överklagat', 'laga-kraft': 'Laga kraft' };
const STATUS = { ny: 'Ny', bedomning: 'Under bedömning', erbjudande: 'Erbjudande skickat', aktiv: 'Aktiv', vilande: 'Vilande', avslutad: 'Avslutad', hanvisad: 'Hänvisad', avbojd: 'Avböjd' };
const OPEN = ['ny', 'bedomning', 'erbjudande', 'aktiv'];

let state = { cases: [], settings: { freeCasesPerMonth: 4 }, filter: 'inkorg', q: '', sel: null, draft: null };

async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json' }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  if (r.status === 401 && path !== '/api/login') { showLogin(); throw new Error('Inte inloggad'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Fel');
  return j;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }

// ---------- Inloggning ----------
function showLogin() { $('#app').hidden = true; $('#login').hidden = false; $('#pw').focus(); }
$('#login-form').addEventListener('submit', async e => {
  e.preventDefault();
  try { await api('/api/login', { method: 'POST', body: { password: $('#pw').value } }); $('#pw').value = ''; start(); }
  catch (err) { $('#login-err').textContent = err.message; $('#login-err').classList.add('show'); }
});
$('#logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); showLogin(); });

async function start() {
  try { const j = await api('/api/session'); state.mail = !!j.mail; state.pay = j.pay || 'faktura'; } catch { return showLogin(); }
  $('#login').hidden = true; $('#app').hidden = false;
  await reload();
}
async function reload() {
  const j = await api('/api/arenden');
  state.cases = j.cases; state.settings = j.settings || state.settings;
  render();
}

// ---------- Beräkningar ----------
function daysLeft(c) {
  if (!c.case.deadline) return null;
  return Math.ceil((new Date(c.case.deadline) - new Date(new Date().toDateString())) / 864e5);
}
function fristBadge(c) {
  const d = daysLeft(c);
  if (d === null || !OPEN.includes(c.status)) return '';
  if (d < 0) return `<span class="badge frist-rod">Frist passerad</span>`;
  if (d <= 7) return `<span class="badge frist-rod">${d} d kvar</span>`;
  if (d <= 21) return `<span class="badge frist-gul">${d} d kvar</span>`;
  return `<span class="badge">${d} d kvar</span>`;
}
const thisMonth = iso => iso && iso.slice(0, 7) === new Date().toISOString().slice(0, 7);
function freeThisMonth(exceptRef) {
  return state.cases.filter(c => c.ref !== exceptRef && c.assessment?.levelId === 'fri' && thisMonth(c.assessment.at) && !['avbojd', 'hanvisad'].includes(c.status)).length;
}
function selfBand(c) { return V.foreslaBand(c.economy.incomeBand, c.economy.factors || [], c.economy.payer).band; }

function firstDraft(c) {
  const f = V.forstaBedomning(c);
  return { poang: { ...f.poang }, band: f.band, sparrar: {}, override: '', tjanster: [...f.tjanster], meddelande: '' };
}
function defaultDraft(c) {
  if (c.assessment) return JSON.parse(JSON.stringify({ poang: c.assessment.poang, band: c.assessment.band, sparrar: c.assessment.sparrar || {}, override: c.assessment.override || '', tjanster: c.offer?.tjanster || V.forstaBedomning(c).tjanster, meddelande: c.offer?.meddelande || '' }));
  return firstDraft(c);
}
function suggestion(c, dr) {
  return V.foreslaNiva({ poang: dr.poang, band: dr.band, sparrar: dr.sparrar, friaDennaManad: freeThisMonth(c.ref), friKvot: state.settings.freeCasesPerMonth });
}
function chosenLevel(c, dr) {
  const s = suggestion(c, dr);
  return dr.override ? V.NIVAER.find(n => n.id === dr.override) : s.niva;
}

// ---------- Rendering ----------
const FILTERS = {
  inkorg: c => ['ny', 'bedomning'].includes(c.status),
  bradskande: c => OPEN.includes(c.status) && daysLeft(c) !== null && daysLeft(c) <= 7,
  erbjudande: c => c.status === 'erbjudande',
  aktiv: c => c.status === 'aktiv',
  vilande: c => c.status === 'vilande',
  arkiv: c => ['avslutad', 'hanvisad', 'avbojd'].includes(c.status),
  alla: () => true,
};
function render() {
  for (const k in FILTERS) $('#c-' + k).textContent = state.cases.filter(FILTERS[k]).length || '';
  $('#view-title').textContent = document.querySelector(`[data-f="${state.filter}"]`).firstChild.textContent.trim();

  // KPI
  const open = state.cases.filter(c => OPEN.includes(c.status));
  const fri = freeThisMonth();
  const value = state.cases.filter(c => ['aktiv', 'avslutad'].includes(c.status) && c.offer && thisMonth(c.offer.at)).reduce((s, c) => s + (c.offer.total || 0), 0);
  const proBonoValue = state.cases.filter(c => c.offer && thisMonth(c.offer.at) && ['aktiv', 'avslutad', 'erbjudande'].includes(c.status)).reduce((s, c) => s + Math.max(0, (c.offer.standardTotal || 0) - (c.offer.total || 0)), 0);
  $('#kpis').innerHTML = `
    <div class="kpi"><b>${state.cases.filter(c => c.status === 'ny').length}</b><span>Nya att bedöma</span></div>
    <div class="kpi ${state.cases.filter(FILTERS.bradskande).length ? 'alert-k' : ''}"><b>${state.cases.filter(FILTERS.bradskande).length}</b><span>Frist inom 7 dagar</span></div>
    <div class="kpi"><b>${open.length}</b><span>Öppna ärenden</span></div>
    <div class="kpi"><b>${V.kr(value)}</b><span>Uppdragsvärde denna månad</span></div>
    <div class="kpi"><b>${V.kr(proBonoValue)}</b><span>Rabatt/pro bono-värde denna månad</span></div>`;
  const kv = state.settings.freeCasesPerMonth;
  $('#quota').innerHTML = `<b>Avgiftsfria ärenden</b><div class="meter"><i style="width:${kv ? Math.min(100, fri / kv * 100) : 100}%"></i></div>
    ${fri} av <input type="number" min="0" max="50" value="${kv}" id="kvot" aria-label="Månadskvot"> denna månad`;
  $('#kvot').addEventListener('change', async e => {
    const j = await api('/api/installningar', { method: 'PUT', body: { freeCasesPerMonth: e.target.value } });
    state.settings = j.settings; toast('Kvot sparad'); render();
  });

  // Lista
  const q = state.q.toLowerCase();
  const rows = state.cases.filter(FILTERS[state.filter]).filter(c => !q || JSON.stringify([c.ref, c.applicant, c.case.description]).toLowerCase().includes(q))
    .sort((a, b) => (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999) || b.createdAt.localeCompare(a.createdAt));
  $('#list').innerHTML = rows.length ? rows.map(c => `
    <div class="item ${c.ref === state.sel ? 'sel' : ''}" data-ref="${c.ref}">
      <span class="n">${esc(c.applicant.name)}</span><span class="r">${c.ref}</span>
      <span class="t"><span class="badge ${c.status}">${STATUS[c.status]}</span>${esc(TYPNAMN[c.case.type])} ${fristBadge(c)}${(c.files || []).length ? `<span class="badge">${c.files.length} dok</span>` : ''}
      ${c.assessment ? `<span class="badge ${c.assessment.levelId === 'fri' ? 'fri' : ''}">${esc(c.assessment.levelLabel)}</span>` : ''}
      ${c.economy.requestFree && !c.assessment ? '<span class="badge">Ber om avgiftsfri</span>' : ''}</span>
    </div>`).join('') : (state.cases.length ? '<div class="empty">Inga ärenden här.</div>' : '<div class="empty">Inga ansökningar har kommit in än. När någon skickar en ansökan via webbplatsen hamnar den här, med dokumenten.</div>');
  renderDetail();
}

function renderDetail() {
  const c = state.cases.find(x => x.ref === state.sel);
  if (!c) { $('#detail').innerHTML = '<div class="empty">Välj ett ärende i listan.</div>'; return; }
  if (!state.draft || state.draft._ref !== c.ref) state.draft = { ...defaultDraft(c), _ref: c.ref };
  const dr = state.draft;
  const s = suggestion(c, dr);
  const lvl = chosenLevel(c, dr);
  const sb = selfBand(c);

  $('#detail').innerHTML = `
  <div class="d-head">
    <div><h2>${esc(c.applicant.name)}</h2><span class="muted">${c.ref} · inkom ${fmtDT(c.createdAt)}</span></div>
    <select id="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === c.status ? 'selected' : ''}>${v}</option>`).join('')}</select>
  </div>
  <div class="d-body">
    <div class="d-sec"><h3>Ärendet</h3>
      <div class="facts-grid">
        <div><span>Typ</span>${esc(TYPNAMN[c.case.type])}</div>
        <div><span>Skede</span>${esc(STAGENAMN[c.case.stage] || '–')}</div>
        <div><span>Myndighet</span>${esc(c.case.authority || '–')}</div>
        <div><span>Ärendenr</span>${esc(c.case.caseNumber || '–')}</div>
        <div><span>Delgiven</span>${fmtDate(c.case.servedDate)}</div>
        ${c.case.appliedDate ? `<div><span>Ansökte</span>${fmtDate(c.case.appliedDate)}</div>` : ''}
        <div><span>Frist</span><input type="date" id="deadline" value="${esc(c.case.deadline)}" style="padding:4px 8px;font-size:.88rem"> ${fristBadge(c)}</div>
        <div><span>Ombud/biträde</span>${esc({ nej: 'Nej', offentligt: 'Offentligt biträde', annat: 'Advokat/annan' }[c.case.hasCounsel] || '–')}</div>
        <div><span>Kom via</span>${esc(c.case.source || 'webbplatsen')}</div>
        <div><span>Kontakt</span>${esc(c.applicant.email)}${c.applicant.phone ? '<br>' + esc(c.applicant.phone) : ''}</div>
        <div><span>Språk · land · föredrar</span>${c.applicant.ui === 'en' ? '<b>Engelska formuläret</b> · ' : ''}${esc([c.applicant.language, c.applicant.country, c.applicant.contactPref].filter(Boolean).join(' · ') || '–')}</div>
      </div>
    </div>
    <div class="d-sec"><h3>Beskrivning</h3><div class="quote">${esc(c.case.description)}</div>
      ${c.case.goal ? `<h3 style="margin-top:14px">Vill uppnå</h3><div class="quote">${esc(c.case.goal)}</div>` : ''}</div>
    ${renderDocs(c)}
    <div class="d-sec"><h3>Ekonomi (självskattad)</h3>
      <div class="facts-grid">
        <div><span>Betalare</span>${esc(c.economy.payer || '–')}</div>
        <div><span>Hushåll</span>${c.economy.householdAdults} vuxna, ${c.economy.householdChildren} barn</div>
        <div><span>Kvar per vuxen/mån</span>${esc((V.INKOMSTBAND.find(b => b.id === c.economy.incomeBand) || {}).namn || 'Ej angivet')}</div>
      </div>
      ${(c.economy.factors || []).length ? `<ul class="log" style="margin-top:10px">${c.economy.factors.map(id => `<li>${esc((V.FAKTORER.find(f => f.id === id) || { namn: id }).namn)}</li>`).join('')}</ul>` : ''}
      ${c.economy.situation ? `<div class="quote" style="margin-top:10px">${esc(c.economy.situation)}</div>` : ''}
      <p class="muted" style="font-size:.82rem;margin:10px 0 0">Föreslaget band <b>${sb}</b>: ${V.foreslaBand(c.economy.incomeBand, c.economy.factors || [], c.economy.payer).motivering.map(esc).join(' ')}</p>
      ${c.economy.requestFree ? `<div class="quote" style="margin-top:10px"><b>Ber om avgiftsfri prövning.</b> ${esc(c.economy.freeReason)}</div>` : ''}
    </div>

    ${renderFirst(c, dr)}
    <div class="d-sec"><h3>Betalningsförmåga</h3>
      <div class="bands">${V.INKOMSTBAND.map(b => `<button type="button" data-b="${b.id}" class="${dr.band === b.id ? 'on' : ''} ${sb === b.id ? 'self' : ''}" title="${esc(b.text)}"><b>${b.id}</b>${esc(b.namn)}</button>`).join('')}</div>
      <p class="muted" style="font-size:.8rem;margin:8px 0 0">Understruken = förslag utifrån personens uppgifter och omständigheter. Justera om du vet mer.</p>
    </div>
    <div class="d-sec blocks"><h3>Spärrar</h3>
      ${V.SPARRAR.map(sp => `<label><input type="checkbox" data-s="${sp.id}" ${dr.sparrar[sp.id] ? 'checked' : ''}> ${esc(sp.namn)}</label>`).join('')}
    </div>

    <div class="d-sec"><h3>Förslag</h3>
      <div class="suggest ${s.sparr ? 'blocked' : ''}">
        <div class="lvl"><small>${s.sparr ? 'Spärr' : 'Föreslagen nivå'}</small>${s.sparr ? (s.sparr.utfall === 'avbojd' ? 'Avböj' : 'Hänvisa') : esc(s.niva.namn)}</div>
        <div class="score">Behovspoäng ${s.summa}/18 · ${esc(s.behov.namn)} · Band ${dr.band}</div>
        <div class="why">${s.motivering.map(esc).join(' ')}</div>
      </div>
      ${s.varningar.length ? `<ul class="warns">${s.varningar.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
      ${s.sparr ? '' : `<div class="field" style="margin-top:14px"><label for="override">Välj annan nivå (motivera i anteckning)</label>
        <select id="override"><option value="">Använd förslaget</option>${V.NIVAER.map(n => `<option value="${n.id}" ${dr.override === n.id ? 'selected' : ''}>${n.namn} (${Math.round(n.andel * 100)} %)</option>`).join('')}</select></div>`}
      <div class="actions"><button class="btn btn-ghost small" id="save-assess">Spara bedömning</button></div>
    </div>

    ${s.sparr ? renderReferral(c, s) : renderOffer(c, dr, lvl)}

    <div class="d-sec"><h3>Anteckningar</h3>
      ${c.notes.map(n => `<div class="quote" style="margin-bottom:8px"><span class="muted" style="font-size:.78rem">${fmtDT(n.at)}</span><br>${esc(n.text)}</div>`).join('')}
      <textarea id="note" placeholder="Ny anteckning (endast för dig)…" style="min-height:70px"></textarea>
      <div class="actions" style="margin-top:8px"><button class="btn btn-ghost small" id="add-note">Lägg till</button></div>
    </div>
    <div class="d-sec"><h3>Händelselogg</h3><ul class="log">${c.log.slice().reverse().map(l => `<li><time>${fmtDT(l.at)}</time>${esc(l.text)}</li>`).join('')}</ul></div>
    <div class="d-sec"><h3>Data</h3><div class="actions">
      <button class="btn btn-ghost small" id="export">Ladda ner registerutdrag</button>
      <button class="btn btn-ghost small" id="export-copy">Kopiera registerutdrag</button>
      <button class="btn btn-ghost small" id="delete" style="color:var(--danger)">Radera ärendet permanent</button></div></div>
  </div>`;
  bindDetail(c);
}

// ---------- Dokument ----------
const fsize = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' kB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
function docCheck(c) {
  const files = c.files || [];
  return V.dokumentFor(c.case.type, c.case.stage).filter(d => d.id !== 'ovrigt')
    .map(d => ({ ...d, n: files.filter(f => f.kind === d.namn).length }));
}
function renderDocs(c) {
  const files = c.files || [], chk = docCheck(c);
  const missing = chk.filter(d => !d.n);
  return `<div class="d-sec"><h3>Dokument (${files.length})</h3>
    ${files.length ? `<ul class="files">${files.map(f => `<li>
      <span class="fk">${esc(f.kind)}</span><span class="fn" title="${esc(f.name)}">${esc(f.name)}</span>
      <span class="fs">${fsize(f.size)} · ${fmtDate(f.at)}</span>
      <span class="fa"><button class="btn btn-ghost small" data-view="${f.id}">Visa</button><button class="btn btn-ghost small" data-dl="${f.id}">Ladda ner</button><button class="btn btn-ghost small danger" data-del="${f.id}">Radera</button></span></li>`).join('')}</ul>`
      : '<p class="muted" style="margin:0 0 10px">Inga dokument har kommit in.</p>'}
    <div class="checklist">${chk.map(d => `<span class="${d.n ? 'ok' : d.viktig ? 'miss imp' : 'miss'}">${d.n ? '✓' : '–'} ${esc(d.namn)}</span>`).join('')}</div>
    <div class="actions" style="margin-top:12px"><button class="btn btn-ghost small" id="kompl">${c.uploadOpenUntil ? 'Skapa ny kompletteringslänk' : 'Be om komplettering'}</button>
      ${c.uploadOpenUntil ? `<span class="muted" style="font-size:.82rem;align-self:center">En uppladdningslänk gäller till ${fmtDT(new Date(c.uploadOpenUntil).toISOString())}</span>` : ''}</div>
    <div id="kompl-out"></div>
    ${missing.length ? '' : ''}</div>`;
}
function komplText(c, link, until) {
  const missing = docCheck(c).filter(d => !d.n);
  if (c.applicant.ui === 'en') {
    const en = Object.fromEntries(V.dokumentFor(c.case.type, c.case.stage, 'en').map(d => [d.id, d.namn]));
    return `Hello ${c.applicant.name.split(' ')[0]},

Thank you for your application (ref. ${c.ref}). To assess your case I need ${missing.length ? 'the following' : 'a few more documents'}:
${missing.map(d => `  • ${en[d.id] || d.namn}`).join('\n')}

You can upload them here:
${link}

The link is personal and valid until ${new Date(until).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. Photos taken with a phone in daylight are fine, as long as the whole page is visible.

Kind regards
Vidare – migration guidance`;
  }
  return `Hej ${c.applicant.name.split(' ')[0]},

Tack för din ansökan (ref. ${c.ref}). För att kunna bedöma ditt ärende behöver jag ${missing.length ? 'följande' : 'några fler dokument'}:
${missing.map(d => `  • ${d.namn}`).join('\n')}

Du laddar upp dem här:
${link}

Länken är personlig och gäller till ${new Date(until).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' })}. Fota gärna med mobilen i dagsljus, med hela sidan synlig.

Vänliga hälsningar
Vidare – migrationsvägledning`;
}
async function fileBlob(c, id) {
  const r = await fetch(`/api/arenden/${c.ref}/filer/${id}`);
  if (!r.ok) throw new Error('Filen kunde inte hämtas');
  return r.blob();
}
let viewUrl = '';
async function viewFile(c, f) {
  const dlg = $('#viewer');
  $('#viewer-title').textContent = `${f.kind} · ${f.name}`;
  $('#viewer-body').innerHTML = '<p class="muted">Hämtar …</p>';
  if (!dlg.open) dlg.showModal();
  try {
    const b = await fileBlob(c, f.id);
    if (viewUrl) URL.revokeObjectURL(viewUrl);
    viewUrl = URL.createObjectURL(new Blob([b], { type: f.mime }));
    $('#viewer-body').innerHTML = /^image\/(jpeg|png)$/.test(f.mime) ? `<img src="${viewUrl}" alt="${esc(f.name)}">`
      : f.mime === 'application/pdf' ? `<iframe src="${viewUrl}" title="${esc(f.name)}"></iframe>`
      : `<p>Det här formatet (${esc(f.mime.split('/').pop())}) kan inte visas i webbläsaren. Ladda ner filen och öppna den i ett annat program.</p>`;
  } catch (e) { $('#viewer-body').innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
}
async function downloadFile(c, f) {
  try {
    const b = await fileBlob(c, f.id);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = f.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (e) { toast(e.message); }
}
// Tvåstegsbekräftelse i stället för confirm(): första klicket frågar, andra utför.
function armed(btn, label) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = '1'; const old = btn.textContent; btn.textContent = label; btn.classList.add('armed');
  setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = old; btn.classList.remove('armed'); } }, 4000);
  return false;
}

// ---------- Förstabedömning ----------
function renderFirst(c, dr) {
  const f = V.forstaBedomning(c);
  const changed = V.KRITERIER.some(k => dr.poang[k.id] !== f.poang[k.id]) || dr.band !== f.band || dr.override || dr.tjanster.join() !== f.tjanster.join();
  return `<div class="d-sec"><h3>Förstabedömning av behov</h3>
    <div class="first"><p>Genererad enbart från uppgifterna i ansökan. Samma uppgifter ger alltid samma förslag. Understruket = förstabedömningen.</p>
      ${changed ? '<p><b>Du har ändrat förslaget.</b> <button type="button" class="link" id="reset-first">Återställ till förstabedömningen</button></p>' : ''}
      ${f.varningar.length ? `<ul class="warns">${f.varningar.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}</div>
    ${V.KRITERIER.map(k => `<div class="crit"><label>${k.namn}<small>${esc(f.skal[k.id])}</small></label><div class="seg" data-k="${k.id}">
      ${k.steg.map((t, i) => `<button type="button" data-v="${i}" class="${dr.poang[k.id] === i ? 'on' : ''} ${f.poang[k.id] === i ? 'auto' : ''}"><b>${i}</b>${esc(t)}</button>`).join('')}</div></div>`).join('')}
  </div>`;
}

function offerStatus(c) {
  const o = c.offer; if (!o || !o.sentAt) return '';
  const s = o.paidAt ? `Betalt ${fmtDT(o.paidAt)}${o.betalsatt === 'manuell' ? ' (registrerat manuellt)' : ''}`
    : o.acceptedAt ? `Accepterat ${fmtDT(o.acceptedAt)}${o.gratis ? ' – kostnadsfritt uppdrag' : o.betalsatt === 'faktura' ? ' – skicka faktura' : ' – väntar på betalning'}`
    : `Skickat ${fmtDT(o.sentAt)}${c.offerOpenUntil ? `. Länken gäller till ${fmtDate(new Date(c.offerOpenUntil).toISOString())}` : '. Länken har slutat gälla'}`;
  return `<div class="o-status ${o.paidAt || (o.acceptedAt && o.gratis) ? 'ok' : ''}"><b>${esc(s)}</b>
    ${o.acceptedAt && !o.paidAt && !o.gratis ? '<button type="button" class="btn btn-ghost small" id="mark-paid">Markera som betald</button>' : ''}</div>`;
}

function renderOffer(c, dr, lvl) {
  const locked = !!c.offer?.acceptedAt;
  const o = locked ? c.offer : V.offert(dr.tjanster, lvl.id);
  const lvlId = locked ? c.offer.levelId : lvl.id;
  const svcs = V.TJANSTER.filter(t => !t.alltidGratis);
  if (!dr.meddelande) dr.meddelande = offerText(c, o, lvlId);
  const row = (k, v, cls = '') => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
  const out = state.offerOut && state.offerOut.ref === c.ref ? state.offerOut : null;
  return `<div class="d-sec"><h3>Erbjudande – ${esc((V.NIVAER.find(n => n.id === lvlId) || lvl).namn)}</h3>
    ${offerStatus(c)}
    <div class="offer-grid">${svcs.map(t => { const p = V.pris(t.id, lvlId), li = lvlId === 'arbetsgivare' ? p : t.pris; const on = (locked ? c.offer.tjanster : dr.tjanster).includes(t.id);
      return `<label class="svc-row"><input type="checkbox" data-t="${t.id}" ${on ? 'checked' : ''} ${locked ? 'disabled' : ''}>
      <span>${esc(t.namn)} <span class="muted" style="font-size:.8rem">· ${t.tid}</span></span>
      ${p < li ? `<s>${V.kr(li)}</s>` : '<span></span>'}<b>${V.kr(p)}</b></label>`; }).join('')}</div>
    <dl class="o-sum">${row('Ordinarie pris', V.kr(o.lista))}${o.nivaRabatt ? row(lvlId === 'fri' ? 'Kostnadsfri hjälp' : 'Behovsprövad rabatt', '−' + V.kr(o.nivaRabatt), 'minus') : ''}${o.paket ? row(`Paketrabatt ${Math.round(V.PAKETRABATT * 100)} %`, '−' + V.kr(o.paket), 'minus') : ''}${row('Att betala', V.kr(o.total), 'tot')}</dl>
    <p class="o-save">${o.gratis ? `Mottagaren får hjälp värd ${V.kr(o.lista)} utan kostnad och behöver bara acceptera upplägget.` : o.rabatt ? `Mottagaren sparar ${V.kr(o.rabatt)} (${o.rabattProcent} %) jämfört med prislistan.` : 'Ingen rabatt: en tjänst till ordinarie pris. Med två tjänster eller fler får mottagaren paketrabatt.'}</p>
    ${locked ? '' : `<div class="field" style="margin-top:16px"><label for="msg">Meddelande till personen</label>
      <textarea id="msg" class="offer-text">${esc(dr.meddelande)}</textarea>
      <p class="muted" style="font-size:.8rem;margin:6px 0 0">{LÄNK} byts ut mot en personlig länk där personen ${o.gratis ? 'accepterar upplägget' : state.pay === 'stripe' ? 'accepterar och betalar via Stripe' : 'accepterar och sedan får en faktura (Stripe är inte påslaget)'}. Länken gäller i 30 dagar.</p></div>
    <div class="actions">
      <button class="btn btn-ghost small" id="regen">Skapa om text</button>
      <button class="btn btn-ghost small" id="save-offer">Spara utkast</button>
      ${state.mail ? '<button class="btn btn-primary small" id="send-offer">Skicka erbjudandet med e-post</button>' : ''}
      <button class="btn ${state.mail ? 'btn-ghost' : 'btn-primary'} small" id="link-offer">${state.mail ? 'Skapa länk utan att mejla' : 'Skapa länk och meddelande'}</button>
    </div>`}
    ${out ? `<div class="o-out"><p>${out.mailed ? '<b>Skickat med e-post.</b> ' : ''}Personlig länk (visas bara nu):</p>
      <input type="text" readonly value="${esc(out.link)}" id="o-link">
      ${out.mailed ? '' : `<textarea readonly class="offer-text" id="o-text">${esc(out.text)}</textarea>`}
      <div class="actions"><button class="btn btn-ghost small" id="o-copy">${out.mailed ? 'Kopiera länken' : 'Kopiera meddelandet'}</button><a class="btn btn-ghost small" href="${esc(out.link)}" target="_blank" rel="noopener">Öppna som mottagaren</a></div></div>` : ''}
  </div>`;
}

function renderReferral(c, s) {
  const text = referralText(c, s);
  return `<div class="d-sec"><h3>${s.sparr.utfall === 'avbojd' ? 'Avböja' : 'Hänvisa'}</h3>
    <textarea id="msg" class="offer-text">${esc(text)}</textarea>
    <div class="actions"><button class="btn btn-ghost small" id="copy">Kopiera text</button>
    ${state.mail ? '<button class="btn btn-ghost small" id="send-ref">Skicka med e-post</button>' : '<a class="btn btn-ghost small" id="mail" href="#">Öppna i e-post</a>'}
    <button class="btn btn-primary small" id="close-as" data-st="${s.sparr.utfall}">Markera som ${s.sparr.utfall === 'avbojd' ? 'avböjd' : 'hänvisad'}</button></div></div>`;
}

function offerText(c, o, lvlId) {
  const first = c.applicant.name.split(' ')[0];
  const rows = o.rader.map(r => `  • ${r.namn} – ${V.kr(r.pris)}${r.pris < r.lista ? ` (ordinarie ${V.kr(r.lista)})` : ''}`).join('\n');
  const d = daysLeft(c);
  const intro = o.gratis
    ? `Utifrån din situation hjälper jag dig utan kostnad. Hjälpen är värd ${V.kr(o.lista)} enligt min prislista, och du betalar ingenting.`
    : lvlId === 'arbetsgivare' ? 'Eftersom ett företag betalar gäller arbetsgivarpris.'
    : o.nivaRabatt ? 'Utifrån uppgifterna i din ansökan får du ett lägre pris än ordinarie.' : 'Priset är fast och ändras inte om arbetet tar längre tid.';
  const sum = [`Ordinarie pris: ${V.kr(o.lista)}`, o.nivaRabatt ? `${o.gratis ? 'Kostnadsfri hjälp' : 'Behovsprövad rabatt'}: −${V.kr(o.nivaRabatt)}` : '', o.paket ? `Paketrabatt ${Math.round(V.PAKETRABATT * 100)} %: −${V.kr(o.paket)}` : '', `Att betala: ${V.kr(o.total)}`].filter(Boolean).join('\n');
  const cta = o.gratis ? 'Det enda du behöver göra är att acceptera upplägget här:'
    : state.pay === 'stripe' ? 'Läs igenom erbjudandet, acceptera och betala här:' : 'Läs igenom erbjudandet och acceptera här. Du får sedan en faktura med 30 dagars betalningstid:';
  return `Hej ${first},

Tack för din ansökan (ref. ${c.ref}). Jag har läst den och kan hjälpa dig.

${intro}

Det här ingår:
${rows || '  • (välj tjänst)'}

${sum}
${!o.gratis && o.rabatt ? `\nDu sparar ${V.kr(o.rabatt)} (${o.rabattProcent} %).\n` : ''}${d !== null && d >= 0 ? `\nDin frist går ut ${c.case.deadline}. Jag planerar arbetet så att vi hinner.\n` : ''}
${cta}
{LÄNK}

Länken är personlig och gäller i 30 dagar.

Bra att veta: Jag är inte advokat och ingen kan garantera utgången i ett ärende. Jag lovar en ärlig bedömning och att ditt ärende presenteras så bra som möjligt.${o.gratis ? '' : ' Du har 14 dagars ångerrätt.'}

Vänliga hälsningar
Vidare – migrationsvägledning`;
}

function referralText(c, s) {
  const first = c.applicant.name.split(' ')[0];
  const why = {
    jav: 'Jag har tidigare varit involverad i ditt ärende, eller ett ärende med nära koppling till det, i min roll på myndigheten. För att du ska kunna lita fullt på den hjälp du får kan jag därför inte ta mig an det.',
    offentligt: 'I ärenden av det här slaget har du ofta rätt till ett offentligt biträde som staten betalar. Begär det hos Migrationsverket eller domstolen om du inte redan har ett. Det är en bättre och kostnadsfri väg för dig.',
    advokat: 'Ditt ärende kräver juridisk kompetens som en advokat har och jag inte har. Jag rekommenderar att du kontaktar en advokat med inriktning på migrationsrätt, eller en ideell organisation som erbjuder rättshjälp.',
    kapacitet: 'Tyvärr hinner jag inte ge ditt ärende den tid det förtjänar före fristen. Vänta inte – lämna in ett kort överklagande i tid och komplettera senare.',
  }[s.sparr.id];
  return `Hej ${first},

Tack för att du hörde av dig (ref. ${c.ref}). Jag har läst din ansökan noga.

${why}

Här kan du få hjälp vidare:
  • Advokatsamfundets sökfunktion för advokater: advokatsamfundet.se
  • Rådgivningsbyrån för asylsökande och flyktingar: sweref.org
  • Migrationsverket, om att begära offentligt biträde: migrationsverket.se

Jag önskar dig lycka till. Om situationen förändras är du välkommen att höra av dig igen.

Vänliga hälsningar
Vidare – migrationsvägledning`;
}

function assessmentPayload(c) {
  const dr = state.draft, s = suggestion(c, dr), lvl = chosenLevel(c, dr);
  return { poang: dr.poang, band: dr.band, sparrar: dr.sparrar, override: dr.override, summa: s.summa, behov: s.behov.id,
    levelId: s.sparr ? s.sparr.utfall : lvl.id, levelLabel: s.sparr ? (s.sparr.utfall === 'avbojd' ? 'Avböjs' : 'Hänvisas') : lvl.namn };
}

function bindDetail(c) {
  const dr = state.draft;
  const rerender = (regen = true) => { if (regen) dr.meddelande = ''; const y = $('#detail').scrollTop; renderDetail(); $('#detail').scrollTop = y; };
  document.querySelectorAll('.seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; dr.poang[seg.dataset.k] = Number(b.dataset.v); rerender();
  }));
  document.querySelectorAll('.bands button').forEach(b => b.addEventListener('click', () => { dr.band = b.dataset.b; rerender(); }));
  document.querySelectorAll('[data-s]').forEach(i => i.addEventListener('change', () => { dr.sparrar[i.dataset.s] = i.checked; rerender(); }));
  document.querySelectorAll('[data-t]').forEach(i => i.addEventListener('change', () => {
    dr.tjanster = i.checked ? [...dr.tjanster, i.dataset.t] : dr.tjanster.filter(x => x !== i.dataset.t); rerender();
  }));
  $('#override')?.addEventListener('change', e => { dr.override = e.target.value; rerender(); });
  $('#msg')?.addEventListener('input', e => { dr.meddelande = e.target.value; });
  $('#regen')?.addEventListener('click', () => rerender(true));
  $('#copy')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#msg').value); toast('Kopierat'); } catch { toast('Markera texten och kopiera'); } });
  $('#mail')?.addEventListener('click', e => {
    e.preventDefault();
    location.href = `mailto:${encodeURIComponent(c.applicant.email)}?subject=${encodeURIComponent('Ditt ärende hos Vidare – ' + c.ref)}&body=${encodeURIComponent($('#msg').value)}`;
  });

  const patch = async (body, msg) => {
    const upd = await api('/api/arenden/' + c.ref, { method: 'PATCH', body });
    Object.assign(c, upd); if (msg) toast(msg); render();
  };

  $('#status').addEventListener('change', e => patch({ status: e.target.value }, 'Status ändrad'));
  $('#deadline').addEventListener('change', e => patch({ case: { deadline: e.target.value } }, 'Frist uppdaterad'));
  $('#save-assess').addEventListener('click', () => patch({ assessment: assessmentPayload(c), status: c.status === 'ny' ? 'bedomning' : undefined }, 'Bedömning sparad'));
  const saveOffer = async () => {
    const lvl = chosenLevel(c, dr);
    if (!dr.tjanster.length) { toast('Välj minst en tjänst'); return false; }
    await patch({ assessment: assessmentPayload(c), offer: { tjanster: dr.tjanster, levelId: lvl.id, meddelande: dr.meddelande }, status: c.status === 'ny' ? 'bedomning' : undefined });
    return true;
  };
  $('#save-offer')?.addEventListener('click', async () => { try { if (await saveOffer()) toast('Utkastet är sparat'); } catch (e) { toast(e.message); } });
  const sendOffer = async (btn, mejla) => {
    btn.disabled = true;
    const text = dr.meddelande;
    try {
      if (!await saveOffer()) return;
      const j = await api(`/api/arenden/${c.ref}/erbjudande`, { method: 'POST', body: { meddelande: text, mejla } });
      Object.assign(c, j.case);
      const link = new URL(j.link, location.href).href;
      state.offerOut = { ref: c.ref, link, text: j.text.split(j.link).join(link), mailed: j.mailed };
      toast(j.mailed ? 'Erbjudandet är skickat' : 'Länken är skapad'); render();
    } catch (e) { toast(e.message); btn.disabled = false; }
  };
  $('#send-offer')?.addEventListener('click', e => sendOffer(e.target, true));
  $('#link-offer')?.addEventListener('click', e => sendOffer(e.target, false));
  $('#o-copy')?.addEventListener('click', async () => {
    const t = ($('#o-text') || $('#o-link')).value;
    try { await navigator.clipboard.writeText(t); toast('Kopierat'); } catch { ($('#o-text') || $('#o-link')).select(); toast('Markera och kopiera'); }
  });
  $('#mark-paid')?.addEventListener('click', async e => {
    if (!armed(e.target, 'Klicka igen för att bekräfta')) return;
    try { Object.assign(c, await api(`/api/arenden/${c.ref}/betald`, { method: 'POST' })); toast('Betalningen är registrerad'); render(); } catch (err) { toast(err.message); }
  });
  $('#reset-first')?.addEventListener('click', () => { state.draft = { ...firstDraft(c), _ref: c.ref }; rerender(false); });
  const sendMail = async (btn, subject, text, after) => {
    btn.disabled = true; const l = btn.textContent; btn.textContent = 'Skickar …';
    try {
      const upd = await api(`/api/arenden/${c.ref}/mejla`, { method: 'POST', body: { subject, text } });
      Object.assign(c, upd); toast('E-post skickad'); if (after) await after(); else render();
    } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = l; }
  };
  $('#send-ref')?.addEventListener('click', e => sendMail(e.target, `Besked om ditt ärende (${c.ref})`, $('#msg').value));
  $('#close-as')?.addEventListener('click', e => patch({ assessment: assessmentPayload(c), status: e.target.dataset.st }, 'Ärendet stängt'));
  $('#add-note').addEventListener('click', () => { const t = $('#note').value.trim(); if (t) patch({ note: t }, 'Anteckning sparad'); });
  $('#export').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' }));
    a.download = c.ref + '.json'; document.body.append(a); a.click(); a.remove();
  });
  $('#export-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(c, null, 2)); toast('Registerutdraget är kopierat'); } catch { toast('Kopieringen nekades av webbläsaren'); }
  });
  const fileOf = id => (c.files || []).find(f => f.id === id);
  $('#detail').querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => viewFile(c, fileOf(b.dataset.view))));
  $('#detail').querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => downloadFile(c, fileOf(b.dataset.dl))));
  $('#detail').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
    if (!armed(b, 'Klicka igen')) return;
    await api(`/api/arenden/${c.ref}/filer/${b.dataset.del}`, { method: 'DELETE' });
    toast('Dokumentet är raderat'); reload();
  }));
  $('#kompl').addEventListener('click', async () => {
    const j = await api(`/api/arenden/${c.ref}/komplettering`, { method: 'POST' });
    const link = new URL(`../${c.applicant.ui === 'en' ? 'en/apply/documents' : 'ansok/komplettera'}/index.html#${c.ref}.${j.key}`, location.href).href;
    $('#kompl-out').innerHTML = `<div class="field" style="margin-top:12px"><label for="kompl-msg">Meddelande att skicka</label>
      <textarea id="kompl-msg" class="offer-text" style="min-height:220px">${esc(komplText(c, link, j.until))}</textarea></div>
      <div class="actions">${state.mail ? '<button class="btn btn-primary small" id="kompl-send">Skicka med e-post</button>' : ''}<button class="btn btn-ghost small" id="kompl-copy">Kopiera meddelandet</button><a class="btn btn-ghost small" href="${esc(link)}" target="_blank" rel="noopener">Öppna länken</a></div>
      <p class="muted" style="font-size:.8rem">Länken visas bara nu. Skapar du en ny slutar den här att gälla.</p>`;
    $('#kompl-send')?.addEventListener('click', e => sendMail(e.target, c.applicant.ui === 'en' ? `Documents for your case (${c.ref})` : `Dokument till ditt ärende (${c.ref})`, $('#kompl-msg').value));
    $('#kompl-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('#kompl-msg').value); toast('Kopierat'); } catch { toast('Markera texten och kopiera'); }
    });
  });
  $('#delete').addEventListener('click', async () => {
    if (!armed($('#delete'), `Klicka igen för att radera ${c.ref} och alla dokument`)) return;
    await api('/api/arenden/' + c.ref, { method: 'DELETE' });
    state.sel = null; state.draft = null; toast('Raderat'); reload();
  });
}

// ---------- Händelser ----------
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#filters button').forEach(x => x.classList.toggle('on', x === b));
  state.filter = b.dataset.f; render();
});
$('#search').addEventListener('input', e => { state.q = e.target.value; render(); });
$('#list').addEventListener('click', e => {
  const it = e.target.closest('.item'); if (!it) return;
  state.sel = it.dataset.ref; state.draft = null; render();
});

start();
