'use strict';
// Gemensamma hjälpfunktioner för Vidares verktyg: datum, svenska helgdagar, kalenderfil.
(function (root) {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const addMonths = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); if (r.getDate() !== d.getDate()) r.setDate(0); return r; };
  const diffDays = (a, b) => Math.round((b - a) / 864e5);
  const DAGAR = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
  const MAN = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
  const lang = d => `${DAGAR[d.getDay()]} ${d.getDate()} ${MAN[d.getMonth()]} ${d.getFullYear()}`;
  const kort = d => `${d.getDate()} ${MAN[d.getMonth()].slice(0, 3)}`;

  function pask(y) { // Gregoriansk påskdag
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31);
    return new Date(y, mo - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  const cache = {};
  // Dagar då en frist inte kan löpa ut (lag 1930:173): helgdagar samt midsommar-, jul- och nyårsafton.
  function helger(y) {
    if (cache[y]) return cache[y];
    const p = pask(y), m = {};
    const put = (d, n) => { m[ymd(d)] = n; };
    put(new Date(y, 0, 1), 'Nyårsdagen'); put(new Date(y, 0, 6), 'Trettondedag jul');
    put(addDays(p, -2), 'Långfredagen'); put(p, 'Påskdagen'); put(addDays(p, 1), 'Annandag påsk');
    put(new Date(y, 4, 1), 'Första maj'); put(addDays(p, 39), 'Kristi himmelsfärd'); put(addDays(p, 49), 'Pingstdagen');
    put(new Date(y, 5, 6), 'Nationaldagen');
    for (let d = 19; d <= 25; d++) { const x = new Date(y, 5, d); if (x.getDay() === 5) { put(x, 'Midsommarafton'); put(addDays(x, 1), 'Midsommardagen'); } }
    for (let d = 0; d < 7; d++) { const x = new Date(y, 9, 31 + d); if (x.getDay() === 6) put(x, 'Alla helgons dag'); }
    put(new Date(y, 11, 24), 'Julafton'); put(new Date(y, 11, 25), 'Juldagen'); put(new Date(y, 11, 26), 'Annandag jul'); put(new Date(y, 11, 31), 'Nyårsafton');
    return (cache[y] = m);
  }
  const helg = d => helger(d.getFullYear())[ymd(d)] || (d.getDay() === 0 ? 'Söndag' : d.getDay() === 6 ? 'Lördag' : '');
  function nastaVardag(d) { let x = d; while (helg(x)) x = addDays(x, 1); return x; }

  // Kalenderfil (.ics) med heldagshändelse och påminnelser
  function ics({ datum, titel, text, paminn = [7, 2] }) {
    const d = ymd(datum).replace(/-/g, ''), e = ymd(addDays(datum, 1)).replace(/-/g, '');
    const esc = s => s.replace(/[\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vidare//Verktyg//SV', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${d}-${Math.random().toString(36).slice(2)}@vidare`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`,
      `SUMMARY:${esc(titel)}`, `DESCRIPTION:${esc(text)}`,
      ...paminn.flatMap(n => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(titel)}`, `TRIGGER:-P${n}D`, 'END:VALARM']),
      'END:VEVENT', 'END:VCALENDAR'];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = 'vidare-paminnelse.ics'; a.click();
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Kopiera text med reserv när webbläsaren nekar urklipp.
  async function kopiera(text, btn, label) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch {}
      t.remove();
    }
    if (btn) { btn.textContent = ok ? 'Kopierad ✓' : 'Kunde inte kopiera – markera texten'; setTimeout(() => { btn.textContent = label; }, 2400); }
    return ok;
  }
  root.VT = { kopiera, ymd, parse, today, addDays, addMonths, diffDays, lang, kort, helg, nastaVardag, ics, esc, MAN };
})(window);

// Mobilmeny
{
  const b = document.querySelector('.menu-btn'), n = document.getElementById('nav');
  if (b && n) b.addEventListener('click', () => b.setAttribute('aria-expanded', n.classList.toggle('open')));
}
