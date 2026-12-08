'use strict';
const { INKOMSTBAND, FAKTORER } = window.VIDARE;
const form = document.getElementById('form');
const steps = [...form.querySelectorAll('.fstep')];
const prog = [...document.querySelectorAll('#progress li')];
const back = document.getElementById('back'), next = document.getElementById('next');
const err = document.getElementById('error');
let cur = 0;

document.getElementById('income-bands').innerHTML = INKOMSTBAND.filter(b => b.id !== 'E').map(b =>
  `<label class="choice"><input type="radio" name="incomeBand" value="${b.id}"><span>${b.namn}<small>${b.text}</small></span></label>`
).join('') + `<label class="choice"><input type="radio" name="incomeBand" value=""><span>Vill inte svara nu<small>Vi tar det i bedömningen</small></span></label>`;

document.getElementById('factors').innerHTML = FAKTORER.map(f =>
  `<label class="check"><input type="checkbox" name="factors" value="${f.id}"><span>${f.namn}</span></label>`).join('');

const val = n => { const el = form.elements[n]; return el ? (el.value ?? '') : ''; };

function validate(i) {
  const msgs = [];
  if (i === 0) {
    if (!val('type')) msgs.push('Välj typ av ärende.');
    if (!val('stage')) msgs.push('Ange var ärendet befinner sig.');
  }
  if (i === 1 && val('description').trim().length < 20) msgs.push('Beskriv ditt ärende med några meningar (minst 20 tecken).');
  if (i === 3) {
    if (!val('name').trim()) msgs.push('Fyll i ditt namn.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email'))) msgs.push('Fyll i en giltig e-postadress.');
    if (!form.consent.checked || !document.getElementById('understand').checked) msgs.push('Kryssa i båda rutorna för att skicka.');
  }
  err.textContent = msgs.join(' ');
  err.classList.toggle('show', msgs.length > 0);
  return msgs.length === 0;
}

function show(i) {
  steps.forEach((s, j) => s.classList.toggle('active', j === i));
  prog.forEach((p, j) => { p.classList.toggle('active', j === i); p.classList.toggle('done', j < i); });
  back.style.visibility = i === 0 ? 'hidden' : 'visible';
  next.innerHTML = i === steps.length - 1 ? 'Skicka ansökan <span class="arrow">→</span>' : 'Fortsätt <span class="arrow">→</span>';
  cur = i;
  document.getElementById('stepno').textContent = `Del ${i + 1} av ${steps.length}`;
  const first = steps[i].querySelector('input:not([type=hidden]), textarea, select');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (first && i > 0) setTimeout(() => first.focus({ preventScroll: true }), 300);
}

back.addEventListener('click', () => { err.classList.remove('show'); show(cur - 1); });
next.addEventListener('click', async () => {
  if (!validate(cur)) return;
  if (cur < steps.length - 1) return show(cur + 1);
  next.disabled = true; next.textContent = 'Skickar …';
  const fd = new FormData(form);
  const body = Object.fromEntries(fd.entries());
  body.requestFree = form.requestFree.checked;
  body.factors = [...form.querySelectorAll('input[name=factors]:checked')].map(i => i.value);
  body.consent = form.consent.checked;
  try {
    const r = await fetch('/api/ansokan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Något gick fel');
    form.hidden = true; document.getElementById('stepno').textContent = 'Inskickad';
    document.getElementById('done').hidden = false;
    document.getElementById('ref').textContent = j.ref;
    prog.forEach(p => { p.classList.remove('active'); p.classList.add('done'); });
  } catch (e) {
    err.textContent = e.message + ' Försök igen, eller mejla mig direkt.';
    err.classList.add('show');
    next.disabled = false; next.innerHTML = 'Skicka ansökan <span class="arrow">→</span>';
  }
});

// Fristvarning
const warn = document.getElementById('deadline-warn');
function checkDeadline() {
  let d = val('deadline');
  let msg = '';
  if (!d && val('servedDate') && val('stage') === 'beslut') {
    const s = new Date(val('servedDate')); s.setDate(s.getDate() + 21);
    d = s.toISOString().slice(0, 10);
    msg = `Om du ska överklaga är fristen oftast tre veckor från den dag du fick beslutet – i ditt fall troligen <b>${d}</b>. Kontrollera alltid vad som står i beslutet. `;
  }
  if (d) {
    const days = Math.ceil((new Date(d) - new Date(new Date().toDateString())) / 864e5);
    if (days < 0) msg += 'Fristen verkar ha passerat. Ansök ändå – det kan finnas andra vägar, till exempel en ny ansökan eller att begära omprövning.';
    else if (days <= 7) msg += `<b>Det är ${days} dagar kvar.</b> Jag prioriterar ansökningar med kort frist, men vänta inte på mig: lämna in ett kort överklagande i tid och komplettera senare.`;
    else if (msg) msg += `Det är ${days} dagar kvar.`;
  }
  warn.innerHTML = msg;
  warn.classList.toggle('show', !!msg);
}
form.addEventListener('change', e => {
  if (['deadline', 'servedDate', 'stage'].includes(e.target.name)) checkDeadline();
  if (e.target.name === 'hasCounsel') document.getElementById('counsel-info').classList.toggle('show', e.target.value === 'offentligt');
  if (e.target.name === 'requestFree') document.getElementById('freeReason-wrap').style.display = e.target.checked ? 'block' : 'none';
  if (e.target.name === 'payer' && e.target.value === 'arbetsgivare') {
    const e2 = form.querySelector('input[name=incomeBand][value=""]'); if (e2) e2.checked = true;
  }
});

// Förifyllning från verktygen, t.ex. /ansok/?typ=visum&skede=beslut&frist=2026-12-28&delgiven=2026-12-07&kalla=fristkollen
{
  const q = new URLSearchParams(location.search);
  const pick = (name, v) => { const el = form.querySelector(`input[name=${name}][value="${CSS.escape(v)}"]`); if (el) el.checked = true; };
  if (q.get('typ')) pick('type', q.get('typ'));
  if (q.get('skede')) pick('stage', q.get('skede'));
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('frist') || '')) form.deadline.value = q.get('frist');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('delgiven') || '')) form.servedDate.value = q.get('delgiven');
  if (q.get('myndighet')) { const o = [...form.authority.options].find(o => o.text === q.get('myndighet')); if (o) form.authority.value = o.value || o.text; }
  if (q.get('text')) form.description.value = q.get('text').slice(0, 2000);
  document.getElementById('source').value = (q.get('kalla') || '').slice(0, 40);
  if (q.toString()) checkDeadline();
}
