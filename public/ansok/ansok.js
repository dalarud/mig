'use strict';
{
const { INKOMSTBAND, FAKTORER, dokumentFor } = window.VIDARE;
const F = window.FILER;
const form = document.getElementById('form');
const steps = [...form.querySelectorAll('.fstep')];
const prog = [...document.querySelectorAll('#progress li')];
const back = document.getElementById('back'), next = document.getElementById('next');
const err = document.getElementById('error');
const $ = id => document.getElementById(id);
let cur = 0, warnedDocs = false;

const TYP = { 'avslag-ut': 'Uppehållstillstånd', familj: 'Familj och anhörig', visum: 'Visum', medborgarskap: 'Medborgarskap', arbetstillstand: 'Arbetstillstånd', studier: 'Studier', forlangning: 'Förlängning', overklagande: 'Annat överklagande', annat: 'Annat' };
const SKEDE = { 'fore-ansokan': 'Inte ansökt än', vantar: 'Väntar på beslut', beslut: 'Har fått beslut', overklagat: 'Har överklagat', 'laga-kraft': 'Beslutet gäller' };
const EFTER = ['beslut', 'overklagat', 'laga-kraft'];

// Datum i lokal tid (inte UTC)
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const idag = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const lang = s => parse(s).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' });

$('income-bands').innerHTML = INKOMSTBAND.filter(b => b.id !== 'E').map(b =>
  `<label class="choice"><input type="radio" name="incomeBand" value="${b.id}"><span>${b.namn}<small>${b.text}</small></span></label>`
).join('') + `<label class="choice"><input type="radio" name="incomeBand" value=""><span>Vill inte svara nu<small>Vi tar det i bedömningen</small></span></label>`;
$('factors').innerHTML = FAKTORER.map(f =>
  `<label class="check"><input type="checkbox" name="factors" value="${f.id}"><span>${f.namn}</span></label>`).join('');

const val = n => { const el = form.elements[n]; return el ? (el.value ?? '') : ''; };

// ---------- Dokument ----------
const docs = F.mount($('docs'), dokumentFor('annat', ''), {
  note: m => { err.textContent = m; err.classList.toggle('show', !!m); err.classList.remove('soft'); },
  onChange: files => {
    const b = files.reduce((s, f) => s + f.file.size, 0);
    $('docs-total').textContent = files.length ? `${files.length} ${files.length === 1 ? 'fil' : 'filer'} valda, ${F.size(b)} totalt. De skickas när du skickar ansökan.` : '';
  },
});
function updateDocs() { docs.setDocs(dokumentFor(val('type') || 'annat', val('stage'))); }

// ---------- Vägledning i steg 2 ----------
const GUIDE_SKEDE = {
  efter: ['Vilka skäl myndigheten anger i beslutet', 'Om något i beslutet är fel i sak', 'Vad du hade velat visa men inte fick chans till'],
  vantar: ['När du ansökte och vad du hört sedan dess', 'Om du har fått frågor eller en begäran om komplettering', 'Varför väntan är ett problem för dig'],
  'fore-ansokan': ['Vad du vill söka och varför', 'Vad du är osäker på', 'Om du har sökt tidigare och fått avslag'],
};
const GUIDE_TYP = {
  visum: 'Vilka rutor som är ikryssade på avslagsblanketten (1–10)',
  familj: 'Hur länge ni har känt varandra och hur ni har träffats',
  'avslag-ut': 'På vilken grund du har sökt, till exempel familj, arbete eller studier',
  medborgarskap: 'Hur länge du har bott i Sverige och om du varit utomlands långa perioder',
  arbetstillstand: 'Yrke, lön och arbetsgivare',
  studier: 'Vilken utbildning och hur du försörjer dig',
  forlangning: 'Vad som har ändrats sedan förra tillståndet',
};
function updateGuide() {
  const s = val('stage'), t = val('type');
  const list = [...(GUIDE_SKEDE[EFTER.includes(s) ? 'efter' : s] || GUIDE_SKEDE.efter)];
  if (GUIDE_TYP[t]) list.push(GUIDE_TYP[t]);
  list.push('Om barn berörs');
  $('guide').innerHTML = `<b>Bra att ta med</b><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
}

// ---------- Datum, frist och väntetid ----------
const warn = $('deadline-warn');
function checkDates() {
  const s = val('stage');
  $('dates').hidden = !EFTER.includes(s) || s === 'laga-kraft';
  $('applied').hidden = s !== 'vantar';
  let msg = '';
  if (s === 'beslut' || s === 'overklagat') {
    let d = val('deadline');
    if (!d && val('servedDate')) {
      const x = parse(val('servedDate')); x.setDate(x.getDate() + 21);
      const y = window.VT ? window.VT.nastaVardag(x) : x; d = ymd(y);
      msg = `Fristen för att överklaga är oftast tre veckor från dagen du fick beslutet. I ditt fall blir det troligen <b>${lang(d)}</b>${y.getTime() !== x.getTime() ? ', eftersom en frist som slutar på en helgdag flyttas till nästa vardag' : ''}. Kontrollera vad som står i beslutet. `;
    }
    if (d) {
      const days = Math.round((parse(d) - idag()) / 864e5);
      if (days < 0) msg += 'Fristen verkar ha gått ut. Ansök ändå – det kan finnas andra vägar, till exempel en ny ansökan eller att be om omprövning.';
      else if (days <= 7) msg += `<b>${days === 0 ? 'Fristen går ut i dag.' : `Det är ${days} ${days === 1 ? 'dag' : 'dagar'} kvar.`}</b> Jag prioriterar korta frister, men vänta inte på mig: lämna in ett kort överklagande i tid och komplettera senare.`;
      else if (msg) msg += `Det är ${days} dagar kvar.`;
    }
  }
  if (s === 'vantar' && val('appliedDate')) {
    const a = parse(val('appliedDate')), t = idag();
    const man = (t.getFullYear() - a.getFullYear()) * 12 + t.getMonth() - a.getMonth() - (t.getDate() < a.getDate() ? 1 : 0);
    if (a > t) msg = 'Datumet ligger i framtiden. Kontrollera dagen du ansökte.';
    else if (man >= 6) msg = `Du har väntat i ${man} månader. Efter sex månader kan du skriftligen begära att myndigheten avgör ärendet. <a href="/verktyg/vantetid/">Räkna ut det och skapa brevet</a>.`;
    else if (man >= 0) msg = `Du har väntat i ${man} ${man === 1 ? 'månad' : 'månader'}. Efter sex månader kan du begära att ärendet avgörs.`;
  }
  warn.innerHTML = msg;
  warn.classList.toggle('show', !!msg);
}

// ---------- Sammanfattning ----------
function summary() {
  const rows = [
    ['Ärende', `${TYP[val('type')] || '–'} · ${SKEDE[val('stage')] || '–'}`, 0],
    val('authority') ? ['Myndighet', val('authority'), 0] : null,
    val('deadline') ? ['Frist', lang(val('deadline')), 0] : null,
    ['Din berättelse', `${val('description').trim().length} tecken`, 1],
    ['Dokument', docs.files.length ? docs.files.map(f => F.esc(f.file.name)).join(', ') : '<span class="muted">Inga ännu – du kan skicka senare</span>', 2],
    ['Prövning av avgift', form.requestFree.checked ? 'Du ber om kostnadsfri hjälp' : 'Rimligt pris utifrån din situation', 3],
  ].filter(Boolean);
  $('summary').innerHTML = `<b>Det här skickar du</b><dl>${rows.map(([k, v, s]) =>
    `<div><dt>${k}</dt><dd>${k === 'Dokument' ? v : F.esc(v)}</dd><button type="button" class="link" data-goto="${s}">Ändra</button></div>`).join('')}</dl>`;
}
$('summary').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) show(+b.dataset.goto); });

// ---------- Steg ----------
function validate(i) {
  const msgs = [];
  if (i === 0) {
    if (!val('type')) msgs.push('Välj vad ärendet gäller.');
    if (!val('stage')) msgs.push('Välj var ärendet befinner sig.');
  }
  if (i === 1 && val('description').trim().length < 20) msgs.push('Berätta med några meningar vad som har hänt (minst 20 tecken).');
  if (i === 2 && EFTER.includes(val('stage')) && !docs.files.some(f => f.kind === 'beslut' || f.kind === 'visumskal') && !warnedDocs) {
    warnedDocs = true;
    err.innerHTML = 'Du har inte lagt till <b>beslutet</b>. Det är det viktigaste dokumentet för att jag ska kunna bedöma ärendet. Lägg till det, eller tryck Fortsätt igen för att skicka det senare.';
    err.classList.add('show', 'soft');
    return false;
  }
  if (i === 4) {
    if (!val('name').trim()) msgs.push('Fyll i ditt namn.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email').trim())) msgs.push('Fyll i en e-postadress som fungerar, så att jag kan svara dig.');
    if (!form.consent.checked || !$('understand').checked) msgs.push('Kryssa i båda rutorna längst ned för att skicka.');
  }
  err.textContent = msgs.join(' ');
  err.classList.remove('soft');
  err.classList.toggle('show', msgs.length > 0);
  return msgs.length === 0;
}

function show(i) {
  steps.forEach((s, j) => s.classList.toggle('active', j === i));
  prog.forEach((p, j) => { p.classList.toggle('active', j === i); p.classList.toggle('done', j < i); });
  back.style.visibility = i === 0 ? 'hidden' : 'visible';
  next.innerHTML = i === steps.length - 1 ? 'Skicka ansökan <span class="arrow">→</span>' : 'Fortsätt <span class="arrow">→</span>';
  cur = i;
  $('stepno').textContent = `Del ${i + 1} av ${steps.length}`;
  if (i === 1) updateGuide();
  if (i === 2) updateDocs();
  if (i === 4) summary();
  err.classList.remove('show');
  form.closest('.panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

back.addEventListener('click', () => show(cur - 1));
next.addEventListener('click', async () => {
  if (!validate(cur)) return;
  if (cur < steps.length - 1) return show(cur + 1);
  next.disabled = true; next.textContent = 'Skickar …';
  const body = Object.fromEntries(new FormData(form).entries());
  body.requestFree = form.requestFree.checked;
  body.factors = [...form.querySelectorAll('input[name=factors]:checked')].map(i => i.value);
  body.consent = form.consent.checked;
  body.documentsPlanned = docs.files.length;
  try {
    const r = await fetch('/api/ansokan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Ansökan kunde inte skickas.');
    try { sessionStorage.removeItem(DRAFT); } catch {}
    form.hidden = true; $('stepno').textContent = 'Inskickad';
    $('done').hidden = false; $('ref').textContent = j.ref;
    prog.forEach(p => { p.classList.remove('active'); p.classList.add('done'); });
    $('done').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (docs.files.length && j.upload) sendFiles(j.ref, j.upload);
  } catch (e) {
    err.textContent = e.message + ' Kontrollera din anslutning och försök igen.';
    err.classList.add('show');
    next.disabled = false; next.innerHTML = 'Skicka ansökan <span class="arrow">→</span>';
  }
});

async function sendFiles(ref, key) {
  const items = docs.files.map(f => ({ file: f.file, kindName: docs.kindName(f.kind) }));
  const box = $('upload-status');
  box.innerHTML = `<h3 class="next-h">Dina dokument</h3>${F.statusList(items)}<p class="hint" id="up-msg">Stäng inte sidan förrän alla dokument är mottagna.</p>`;
  const res = await F.upload(ref, key, items, F.setStatus);
  const failed = res.filter(r => !r.ok).length;
  const msg = $('up-msg');
  if (!failed) { msg.textContent = `Alla ${items.length} dokument är mottagna.`; return; }
  msg.innerHTML = `${failed} av ${items.length} dokument kom inte fram. ${F.esc(res.find(r => !r.ok).error)} <button type="button" class="link" id="retry">Försök igen</button>`;
  $('retry').addEventListener('click', async () => {
    const again = items.filter((_, i) => !res[i].ok);
    const idx = items.map((_, i) => i).filter(i => !res[i].ok);
    msg.textContent = 'Försöker igen …';
    const r2 = await F.upload(ref, key, again, (k, s, m) => F.setStatus(idx[k], s, m));
    r2.forEach((r, k) => { res[idx[k]] = r; });
    const left = res.filter(r => !r.ok).length;
    msg.textContent = left ? `${left} dokument kom fortfarande inte fram. Ansökan är mottagen ändå – jag skickar en länk så att du kan lägga till dem.` : `Alla ${items.length} dokument är mottagna.`;
  });
}

form.addEventListener('change', e => {
  const n = e.target.name;
  if (['deadline', 'servedDate', 'stage', 'appliedDate'].includes(n)) checkDates();
  if (n === 'type' || n === 'stage') { warnedDocs = false; updateDocs(); }
  if (n === 'hasCounsel') $('counsel-info').classList.toggle('show', e.target.value === 'offentligt');
  if (n === 'requestFree') $('freeReason-wrap').hidden = !e.target.checked;
  if (n === 'payer') $('income-field').hidden = e.target.value === 'arbetsgivare';
  saveDraft();
});
const cnt = () => { const n = val('description').trim().length; $('desc-count').textContent = n < 20 ? `${n} tecken – skriv minst 20` : `${n} tecken`; };
form.description.addEventListener('input', cnt);
form.addEventListener('input', () => saveDraft());

// ---------- Utkast sparas i fliken om sidan laddas om (inte dokument) ----------
const DRAFT = 'vidare-ansokan-utkast';
let t;
function saveDraft() {
  clearTimeout(t);
  t = setTimeout(() => {
    const d = {};
    for (const el of form.elements) {
      if (!el.name || el.name === 'website' || el.type === 'file') continue;
      if (el.type === 'radio' || el.type === 'checkbox') { if (el.checked) (d[el.name] = d[el.name] || []).push(el.value); }
      else d[el.name] = el.value;
    }
    try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch {}
  }, 300);
}
function loadDraft() {
  let d; try { d = JSON.parse(sessionStorage.getItem(DRAFT)); } catch {}
  if (!d) return;
  for (const el of form.elements) {
    if (!el.name || !(el.name in d)) continue;
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = d[el.name].includes(el.value);
    else el.value = d[el.name];
  }
}

// ---------- Förifyllning från verktygen ----------
loadDraft();
{
  const q = new URLSearchParams(location.search);
  const pick = (name, v) => { const el = form.querySelector(`input[name=${name}][value="${CSS.escape(v)}"]`); if (el) el.checked = true; };
  if (q.get('typ')) pick('type', q.get('typ'));
  if (q.get('skede')) pick('stage', q.get('skede'));
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('frist') || '')) form.deadline.value = q.get('frist');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('delgiven') || '')) form.servedDate.value = q.get('delgiven');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('ansokt') || '')) form.appliedDate.value = q.get('ansokt');
  if (q.get('myndighet')) { const o = [...form.authority.options].find(o => o.text === q.get('myndighet')); if (o) form.authority.value = o.value || o.text; }
  if (q.get('text') && !form.description.value) form.description.value = q.get('text').slice(0, 2000);
  if (q.get('kalla')) $('source').value = q.get('kalla').slice(0, 40);
}
checkDates(); cnt(); updateDocs();
$('freeReason-wrap').hidden = !form.requestFree.checked;
$('income-field').hidden = val('payer') === 'arbetsgivare';
$('counsel-info').classList.toggle('show', val('hasCounsel') === 'offentligt');
}
