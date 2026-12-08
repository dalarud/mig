'use strict';
{
  const { parse, today, addDays, diffDays, lang, kort, helg, nastaVardag, ics, ymd, esc } = window.VT;
  const f = document.getElementById('f'), out = document.getElementById('out'), acts = document.getElementById('acts');
  const label = document.getElementById('datum-l');
  let senast = null;

  function render() {
    const hur = f.hur.value;
    label.textContent = hur === 'forenklad' ? 'Dag beslutet skickades (står i följebrevet)' : hur === 'kvitto' ? 'Dag du skrev under kvittot' : 'Dag du fick beslutet';
    const d = parse(f.datum.value);
    if (!d) { out.innerHTML = '<p class="empty-state">Fyll i datumet så visas din sista dag här, med en kalender över fristen.</p>'; acts.hidden = true; return; }
    const delg = hur === 'forenklad' ? addDays(d, 14) : d;
    const rak = addDays(delg, 21);
    const sist = nastaVardag(rak);
    const kvar = diffDays(today(), sist);
    senast = { delg, sist };

    // Kalender: från måndagen före delgivning till söndagen efter sista dag
    const start = addDays(delg, -((delg.getDay() + 6) % 7));
    const slut = addDays(sist, 6 - ((sist.getDay() + 6) % 7));
    const t = today();
    let cells = ['mån', 'tis', 'ons', 'tor', 'fre', 'lör', 'sön'].map(w => `<div class="wd">${w}</div>`).join('');
    for (let x = start; x <= slut; x = addDays(x, 1)) {
      const h = helg(x), inRun = x > delg && x < sist;
      let c = 'c';
      if (x < delg || x > sist) c += ' out';
      else if (+x === +delg) c += ' start';
      else if (+x === +sist) c += ' end';
      else if (h) c += ' off'; else if (inRun) c += ' run';
      if (+x === +t) c += ' now';
      const lbl = +x === +delg ? 'delgiven' : +x === +sist ? 'sista dag' : (h && !['Lördag', 'Söndag'].includes(h) ? h : '');
      cells += `<div class="${c}" title="${esc(lang(x))}${h ? ' – ' + esc(h) : ''}">${x.getDate()}${x.getDate() === 1 ? ' ' + kort(x).split(' ')[1] : ''}<small>${esc(lbl)}</small></div>`;
    }
    const flytt = +rak !== +sist ? `<p class="sub" style="margin-top:8px">Tre veckor efter delgivning blir ${esc(lang(rak))}, som är ${esc(helg(rak).toLowerCase())}. Fristen flyttas därför till nästa vardag.</p>` : '';
    const status = kvar < 0 ? `<span style="color:var(--pen)">Fristen gick ut för ${-kvar} dagar sedan.</span>`
      : kvar === 0 ? '<span style="color:var(--pen)">Fristen går ut i dag.</span>'
      : kvar <= 7 ? `<span style="color:var(--pen)">${kvar} dagar kvar. Börja i dag.</span>` : `${kvar} dagar kvar.`;
    out.innerHTML = `<span class="k">Sista dag för överklagandet att komma in</span>
      <p class="answer ${kvar <= 7 ? 'pen' : ''}">${esc(lang(sist).replace(/^./, c => c.toUpperCase()))}</p>
      <p class="sub">${status} ${hur === 'forenklad' ? `Du anses ha fått beslutet ${esc(lang(delg))}.` : ''}</p>${flytt}
      <div class="cal">${cells}</div>
      <div class="legend"><span><i style="background:var(--ink)"></i>delgivning</span><span><i style="background:#F1F0EC"></i>fristen löper</span><span><i style="background:repeating-linear-gradient(-45deg,#F1F0EC 0 3px,#E4E2DC 3px 6px)"></i>helg</span><span><i style="background:var(--mark);border-color:var(--ink)"></i>sista dag</span></div>`;
    acts.hidden = false;
    const q = new URLSearchParams({ skede: 'beslut', frist: ymd(sist), delgiven: ymd(delg), myndighet: f.vem.value, kalla: 'fristkollen' });
    if (f.vem.value === 'Ambassad / generalkonsulat') q.set('typ', 'visum');
    if (f.vem.value === 'Migrationsdomstol') q.set('skede', 'overklagat');
    document.getElementById('cta').href = '/ansok/?' + q;
  }
  f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('input', render); f.addEventListener('change', render);
  document.getElementById('ics').addEventListener('click', () => {
    if (!senast) return;
    ics({ datum: senast.sist, titel: 'Sista dag: överklagandet ska ha kommit in', text: `Överklagandet ska ha kommit in till ${f.vem.value} senast i dag. Uträknat med Vidares Fristkollen. Kontrollera alltid beslutets överklagandehänvisning.`, paminn: [7, 3, 1] });
  });
  render();
}
