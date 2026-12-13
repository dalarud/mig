'use strict';
{
const { INKOMSTBAND, FAKTORER, dokumentFor } = window.VIDARE;
const F = window.FILER;
const EN = F.EN, t = F.t;
const form = document.getElementById('form');
const steps = [...form.querySelectorAll('.fstep')];
const prog = [...document.querySelectorAll('#progress li')];
const back = document.getElementById('back'), next = document.getElementById('next');
const err = document.getElementById('error');
const $ = id => document.getElementById(id);
let cur = 0, warnedDocs = false;

const TYP = EN ? { 'avslag-ut': 'Residence permit', familj: 'Family', visum: 'Visa', medborgarskap: 'Citizenship', arbetstillstand: 'Work permit', studier: 'Studies', forlangning: 'Extension', overklagande: 'Other appeal', annat: 'Other' } : { 'avslag-ut': 'Uppehållstillstånd', familj: 'Familj och anhörig', visum: 'Visum', medborgarskap: 'Medborgarskap', arbetstillstand: 'Arbetstillstånd', studier: 'Studier', forlangning: 'Förlängning', overklagande: 'Annat överklagande', annat: 'Annat' };
const SKEDE = EN ? { 'fore-ansokan': 'Not applied yet', vantar: 'Waiting for a decision', beslut: 'Have a decision', overklagat: 'Have appealed', 'laga-kraft': 'Decision is final' } : { 'fore-ansokan': 'Inte ansökt än', vantar: 'Väntar på beslut', beslut: 'Har fått beslut', overklagat: 'Har överklagat', 'laga-kraft': 'Beslutet gäller' };
const EFTER = ['beslut', 'overklagat', 'laga-kraft'];

// Datum i lokal tid (inte UTC)
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const idag = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const lang = s => parse(s).toLocaleDateString(EN ? 'en-GB' : 'sv-SE', { day: 'numeric', month: 'long', year: 'numeric' });

$('income-bands').innerHTML = INKOMSTBAND.filter(b => b.id !== 'E').map(b =>
  `<label class="choice"><input type="radio" name="incomeBand" value="${b.id}"><span>${EN ? b.en.namn : b.namn}<small>${EN ? b.en.text : b.text}</small></span></label>`
).join('') + `<label class="choice"><input type="radio" name="incomeBand" value=""><span>${t('Vill inte svara nu', 'Prefer not to say')}<small>${t('Vi tar det i bedömningen', 'We will cover it in the assessment')}</small></span></label>`;
$('factors').innerHTML = FAKTORER.map(f =>
  `<label class="check"><input type="checkbox" name="factors" value="${f.id}"><span>${EN ? f.en.namn : f.namn}</span></label>`).join('');

const val = n => { const el = form.elements[n]; return el ? (el.value ?? '') : ''; };

// ---------- Dokument ----------
const SPR = EN ? 'en' : undefined;
const docs = F.mount($('docs'), dokumentFor('annat', '', SPR), {
  note: m => { err.textContent = m; err.classList.toggle('show', !!m); err.classList.remove('soft'); },
  onChange: files => {
    const b = files.reduce((s, f) => s + f.file.size, 0);
    $('docs-total').textContent = files.length ? (EN ? `${files.length} ${files.length === 1 ? 'file' : 'files'} selected, ${F.size(b)} in total. They are sent when you submit the application.` : `${files.length} ${files.length === 1 ? 'fil' : 'filer'} valda, ${F.size(b)} totalt. De skickas när du skickar ansökan.`) : '';
  },
});
function updateDocs() { docs.setDocs(dokumentFor(val('type') || 'annat', val('stage'), SPR)); }

// ---------- Vägledning i steg 2 ----------
const GUIDE_SKEDE = EN ? {
  efter: ['The reasons the authority gives in the decision', 'Whether anything in the decision is factually wrong', 'What you wanted to show but had no chance to'],
  vantar: ['When you applied and what you have heard since', 'Whether you have been asked questions or to add documents', 'Why the wait is a problem for you'],
  'fore-ansokan': ['What you want to apply for and why', 'What you are unsure about', 'Whether you have applied before and been refused'],
} : {
  efter: ['Vilka skäl myndigheten anger i beslutet', 'Om något i beslutet är fel i sak', 'Vad du hade velat visa men inte fick chans till'],
  vantar: ['När du ansökte och vad du hört sedan dess', 'Om du har fått frågor eller en begäran om komplettering', 'Varför väntan är ett problem för dig'],
  'fore-ansokan': ['Vad du vill söka och varför', 'Vad du är osäker på', 'Om du har sökt tidigare och fått avslag'],
};
const GUIDE_TYP = EN ? {
  visum: 'Which boxes are ticked on the refusal form (1–10)',
  familj: 'How long you have known each other and how you met',
  'avslag-ut': 'On what grounds you applied, for example family, work or studies',
  medborgarskap: 'How long you have lived in Sweden and any long periods abroad',
  arbetstillstand: 'Occupation, salary and employer',
  studier: 'Which programme and how you support yourself',
  forlangning: 'What has changed since your last permit',
} : {
  visum: 'Vilka rutor som är ikryssade på avslagsblanketten (1–10)',
  familj: 'Hur länge ni har känt varandra och hur ni har träffats',
  'avslag-ut': 'På vilken grund du har sökt, till exempel familj, arbete eller studier',
  medborgarskap: 'Hur länge du har bott i Sverige och om du varit utomlands långa perioder',
  arbetstillstand: 'Yrke, lön och arbetsgivare',
  studier: 'Vilken utbildning och hur du försörjer dig',
  forlangning: 'Vad som har ändrats sedan förra tillståndet',
};
function updateGuide() {
  const s = val('stage'), typ = val('type');
  const list = [...(GUIDE_SKEDE[EFTER.includes(s) ? 'efter' : s] || GUIDE_SKEDE.efter)];
  if (GUIDE_TYP[typ]) list.push(GUIDE_TYP[typ]);
  list.push(t('Om barn berörs', 'Whether children are affected'));
  $('guide').innerHTML = `<b>${t('Bra att ta med', 'Good to include')}</b><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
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
      const moved = y.getTime() !== x.getTime();
      msg = EN ? `The deadline to appeal is usually three weeks from the day you received the decision. In your case it is probably <b>${lang(d)}</b>${moved ? ', because a deadline that ends on a weekend or public holiday moves to the next working day' : ''}. Check what the decision says. ` : `Fristen för att överklaga är oftast tre veckor från dagen du fick beslutet. I ditt fall blir det troligen <b>${lang(d)}</b>${moved ? ', eftersom en frist som slutar på en helgdag flyttas till nästa vardag' : ''}. Kontrollera vad som står i beslutet. `;
    }
    if (d) {
      const days = Math.round((parse(d) - idag()) / 864e5);
      if (days < 0) msg += t('Fristen verkar ha gått ut. Ansök ändå – det kan finnas andra vägar, till exempel en ny ansökan eller att be om omprövning.', 'The deadline seems to have passed. Apply anyway – there may be other routes, such as a new application or asking for the decision to be reconsidered.');
      else if (days <= 7) msg += EN ? `<b>${days === 0 ? 'The deadline is today.' : `${days} ${days === 1 ? 'day' : 'days'} left.`}</b> I prioritise short deadlines, but do not wait for me: submit a short appeal in time and add to it later.` : `<b>${days === 0 ? 'Fristen går ut i dag.' : `Det är ${days} ${days === 1 ? 'dag' : 'dagar'} kvar.`}</b> Jag prioriterar korta frister, men vänta inte på mig: lämna in ett kort överklagande i tid och komplettera senare.`;
      else if (msg) msg += t(`Det är ${days} dagar kvar.`, `${days} days left.`);
    }
  }
  if (s === 'vantar' && val('appliedDate')) {
    const a = parse(val('appliedDate')), t = idag();
    const man = (t.getFullYear() - a.getFullYear()) * 12 + t.getMonth() - a.getMonth() - (t.getDate() < a.getDate() ? 1 : 0);
    if (a > t) msg = t('Datumet ligger i framtiden. Kontrollera dagen du ansökte.', 'The date is in the future. Check the day you applied.');
    else if (man >= 6) msg = EN ? `You have waited ${man} months. After six months you can ask the authority in writing to decide the case. <a href="/en/guides/long-processing-time/">How it works</a>.` : `Du har väntat i ${man} månader. Efter sex månader kan du skriftligen begära att myndigheten avgör ärendet. <a href="/verktyg/vantetid/">Räkna ut det och skapa brevet</a>.`;
    else if (man >= 0) msg = EN ? `You have waited ${man} ${man === 1 ? 'month' : 'months'}. After six months you can ask for the case to be decided.` : `Du har väntat i ${man} ${man === 1 ? 'månad' : 'månader'}. Efter sex månader kan du begära att ärendet avgörs.`;
  }
  warn.innerHTML = msg;
  warn.classList.toggle('show', !!msg);
}

// ---------- Sammanfattning ----------
function summary() {
  const rows = [
    [t('Ärende', 'Case'), `${TYP[val('type')] || '–'} · ${SKEDE[val('stage')] || '–'}`, 0],
    val('authority') ? [t('Myndighet', 'Authority'), form.authority.selectedOptions[0].text, 0] : null,
    val('deadline') ? [t('Frist', 'Deadline'), lang(val('deadline')), 0] : null,
    [t('Din berättelse', 'Your account'), `${val('description').trim().length} ${t('tecken', 'characters')}`, 1],
    [t('Dokument', 'Documents'), docs.files.length ? docs.files.map(f => F.esc(f.file.name)).join(', ') : `<span class="muted">${t('Inga ännu – du kan skicka senare', 'None yet – you can send them later')}</span>`, 2],
    [t('Prövning av avgift', 'Fee'), form.requestFree.checked ? t('Du ber om kostnadsfri hjälp', 'You ask for free help') : t('Rimligt pris utifrån din situation', 'A fair price based on your situation'), 3],
  ].filter(Boolean);
  $('summary').innerHTML = `<b>${t('Det här skickar du', 'What you are sending')}</b><dl>${rows.map(([k, v, s]) =>
    `<div><dt>${k}</dt><dd>${s === 2 ? v : F.esc(v)}</dd><button type="button" class="link" data-goto="${s}">${t('Ändra', 'Change')}</button></div>`).join('')}</dl>`;
}
$('summary').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) show(+b.dataset.goto); });

// ---------- Steg ----------
function validate(i) {
  const msgs = [];
  if (i === 0) {
    if (!val('type')) msgs.push(t('Välj vad ärendet gäller.', 'Choose what the case is about.'));
    if (!val('stage')) msgs.push(t('Välj var ärendet befinner sig.', 'Choose where the case stands.'));
  }
  if (i === 1 && val('description').trim().length < 20) msgs.push(t('Berätta med några meningar vad som har hänt (minst 20 tecken).', 'Describe what has happened in a few sentences (at least 20 characters).'));
  if (i === 2 && EFTER.includes(val('stage')) && !docs.files.some(f => f.kind === 'beslut' || f.kind === 'visumskal') && !warnedDocs) {
    warnedDocs = true;
    err.innerHTML = t('Du har inte lagt till <b>beslutet</b>. Det är det viktigaste dokumentet för att jag ska kunna bedöma ärendet. Lägg till det, eller tryck Fortsätt igen för att skicka det senare.', 'You have not added <b>the decision</b>. It is the most important document for assessing the case. Add it, or press Continue again to send it later.');
    err.classList.add('show', 'soft');
    return false;
  }
  if (i === 4) {
    if (!val('name').trim()) msgs.push(t('Fyll i ditt namn.', 'Enter your name.'));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email').trim())) msgs.push(t('Fyll i en e-postadress som fungerar, så att jag kan svara dig.', 'Enter a working email address so that I can reply.'));
    if (!form.consent.checked || !$('understand').checked) msgs.push(t('Kryssa i båda rutorna längst ned för att skicka.', 'Tick both boxes at the bottom to submit.'));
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
  next.innerHTML = (i === steps.length - 1 ? t('Skicka ansökan', 'Submit application') : t('Fortsätt', 'Continue')) + ' <span class="arrow">→</span>';
  cur = i;
  $('stepno').textContent = t(`Del ${i + 1} av ${steps.length}`, `Part ${i + 1} of ${steps.length}`);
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
  next.disabled = true; next.textContent = t('Skickar …', 'Sending …');
  const body = Object.fromEntries(new FormData(form).entries());
  body.requestFree = form.requestFree.checked;
  body.factors = [...form.querySelectorAll('input[name=factors]:checked')].map(i => i.value);
  body.consent = form.consent.checked;
  body.documentsPlanned = docs.files.length;
  if (EN) body.ui = 'en';
  try {
    const r = await fetch('/api/ansokan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || t('Ansökan kunde inte skickas.', 'The application could not be sent.'));
    try { sessionStorage.removeItem(DRAFT); } catch {}
    form.hidden = true; $('stepno').textContent = t('Inskickad', 'Submitted');
    $('done').hidden = false; $('ref').textContent = j.ref;
    prog.forEach(p => { p.classList.remove('active'); p.classList.add('done'); });
    $('done').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (docs.files.length && j.upload) sendFiles(j.ref, j.upload);
  } catch (e) {
    err.textContent = e.message + t(' Kontrollera din anslutning och försök igen.', ' Check your connection and try again.');
    err.classList.add('show');
    next.disabled = false; next.innerHTML = t('Skicka ansökan', 'Submit application') + ' <span class="arrow">→</span>';
  }
});

async function sendFiles(ref, key) {
  const items = docs.files.map(f => ({ file: f.file, kindName: docs.kindName(f.kind), kindSv: docs.kindSv(f.kind) }));
  const box = $('upload-status');
  box.innerHTML = `<h3 class="next-h">${t('Dina dokument', 'Your documents')}</h3>${F.statusList(items)}<p class="hint" id="up-msg">${t('Stäng inte sidan förrän alla dokument är mottagna.', 'Do not close the page until all documents are received.')}</p>`;
  const res = await F.upload(ref, key, items, F.setStatus);
  const failed = res.filter(r => !r.ok).length;
  const msg = $('up-msg');
  const allOk = () => t(`Alla ${items.length} dokument är mottagna.`, `All ${items.length} documents received.`);
  if (!failed) { msg.textContent = allOk(); return; }
  msg.innerHTML = `${t(`${failed} av ${items.length} dokument kom inte fram.`, `${failed} of ${items.length} documents did not arrive.`)} ${F.esc(res.find(r => !r.ok).error)} <button type="button" class="link" id="retry">${t('Försök igen', 'Try again')}</button>`;
  $('retry').addEventListener('click', async () => {
    const again = items.filter((_, i) => !res[i].ok);
    const idx = items.map((_, i) => i).filter(i => !res[i].ok);
    msg.textContent = t('Försöker igen …', 'Trying again …');
    const r2 = await F.upload(ref, key, again, (k, s, m) => F.setStatus(idx[k], s, m));
    r2.forEach((r, k) => { res[idx[k]] = r; });
    const left = res.filter(r => !r.ok).length;
    msg.textContent = left ? t(`${left} dokument kom fortfarande inte fram. Ansökan är mottagen ändå – jag skickar en länk så att du kan lägga till dem.`, `${left} documents still did not arrive. Your application is received anyway – I will send a link so you can add them.`) : allOk();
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
const cnt = () => { const n = val('description').trim().length; $('desc-count').textContent = n < 20 ? t(`${n} tecken – skriv minst 20`, `${n} characters – write at least 20`) : t(`${n} tecken`, `${n} characters`); };
form.description.addEventListener('input', cnt);
form.addEventListener('input', () => saveDraft());

// ---------- Utkast sparas i fliken om sidan laddas om (inte dokument) ----------
const DRAFT = 'vidare-ansokan-utkast';
let draftT;
function saveDraft() {
  clearTimeout(draftT);
  draftT = setTimeout(() => {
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
