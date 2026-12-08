'use strict';
{
  const { esc } = window.VT;

  // ---------- Kunskapsbas ----------
  // Meningstyper, i prioritetsordning. Varje mening får en typ.
  const TYPER = {
    trov: { namn: 'Trovärdighet ifrågasatt', kort: 'Trovärdighet',
      re: /(motstridig|motsägelsefull|motsägelse|\bvag[at]?\b|svävande|inkonsekvent|inte (är |varit )?trovärdig|inte (är |framstår som )?tillförlitlig|trovärdighet|tilltro|ändrat (sina |dina )?uppgifter|lämnat olika uppgifter)/i,
      not: 'Här ifrågasätts trovärdigheten. Gå igenom varje uppgift som sägs vara motstridig eller vag, förklara den och visa stöd i handlingar. Det är ofta här ett överklagande vinns eller förloras.',
      gora: 'Förklara och belägg' },
    brist: { namn: 'Något sägs saknas', kort: 'Brist',
      re: /(saknas|saknar|inte (har )?(kommit in|inkommit|getts in|gett in|lämnats|lämnat|visats|visat|styrkts|styrkt|kunnat (visa|styrka)|gjorts sannolikt|gjort sannolikt|uppfyll|presenterat)|otillräcklig|inte tillräcklig|framgår inte|inte (har )?(någon |några )?(handling|underlag|bevis)|inga (handlingar|underlag|bevis))/i,
      not: 'Här säger myndigheten vad som saknas. Varje sådan mening är en punkt att bemöta: med ny bevisning, eller med en förklaring till varför den inte finns.',
      gora: 'Komplettera eller förklara' },
    samlad: { namn: 'Samlad bedömning', kort: 'Slutsats',
      re: /(sammantaget|vid en samlad bedömning|sammanfattningsvis|mot denna bakgrund|mot bakgrund av (det|ovan)|således|vid en helhetsbedömning)/i,
      not: 'Den samlade bedömningen. Angrip inte slutsatsen direkt, utan de bedömningar och brister den bygger på. Faller de, faller slutsatsen.',
      gora: 'Visa att grunden inte håller' },
    osaker: { namn: 'Försiktig formulering', kort: 'Osäkerhet',
      re: /(kan inte uteslutas|kan ifrågasättas|ger anledning att ifrågasätta|finns skäl att (anta|ifrågasätta)|talar för att|tyder på|kan inte bortses från|inte helt klarlagt|viss tveksamhet)/i,
      not: '”Kan inte uteslutas” och ”tyder på” är försiktiga ord. De visar att myndigheten är osäker, och det är svagare än en bestämd bedömning.',
      gora: 'Visa att osäkerheten går att undanröja' },
    bedom: { namn: 'Bedömning', kort: 'Bedömning',
      re: /(bedöm|\banser\b|\banses\b|framstår|\bfinner\b|uppfattning|gör den bedömningen|det är (inte )?rimligt|ifrågasätt|godta)/i,
      not: 'En bedömning, inte ett konstaterat faktum. Bedömningar kan prövas om igen och vägas på ett annat sätt i domstol.',
      gora: '' },
    fakta: { namn: 'Fakta eller bakgrund', kort: 'Fakta', re: null, not: '', gora: '' },
  };
  const ORDNING = ['samlad', 'trov', 'brist', 'osaker', 'bedom'];

  // Beviskrav som markeras i texten
  const BEVIS = [
    { re: /\b(styrkt|styrkts|styrka|styrks|styrkta)\b/gi, namn: 'styrkt', text: 'Högt beviskrav: det ska vara klarlagt. Kontrollera att det är rätt beviskrav för just den här frågan.' },
    { re: /\b(sannolikt|sannolikgjort|sannolikgjorts|gjort sannolikt|gjorts sannolikt|göra sannolikt)\b/gi, namn: 'sannolikt', text: 'Lägre beviskrav: mer troligt än inte. Ofta räcker en sammanhängande berättelse med visst stöd i handlingar.' },
    { re: /\b(övervägande skäl)\b/gi, namn: 'övervägande skäl', text: 'Beviskrav som bland annat används vid skyddsbehov och identitet.' },
  ];

  // Lagrum som känns igen
  const LAG = {
    'UtlL 1:10': 'Barnets bästa ska särskilt beaktas i fall som rör barn.',
    'UtlL 5:1': 'Skyddsstatus (asyl). Här har du oftast rätt till offentligt biträde.',
    'UtlL 5:3': 'Uppehållstillstånd på grund av anknytning, t.ex. make, sambo eller barn.',
    'UtlL 5:3a': 'Anknytning i andra fall, t.ex. den som ska gifta sig eller bli sambo.',
    'UtlL 5:6': 'Synnerligen ömmande omständigheter: en undantagsregel med högt ställda krav.',
    'UtlL 5:17': 'Bland annat bedömningen av om ett förhållande är seriöst menat.',
    'UtlL 5:18': 'Huvudregeln att tillstånd ska ordnas före inresan, och undantagen från den.',
    'UtlL 6:2': 'Villkoren för arbetstillstånd: anställning, lön, försäkringar.',
    'MBL 11': 'Villkoren för medborgarskap: identitet, ålder, hemvist och skötsamhet.',
    'FL 9': 'Ärenden ska handläggas så snabbt som möjligt.',
    'FL 12': 'Rätten att begära att ett ärende avgörs efter sex månader.',
    'FL 23': 'Myndighetens ansvar för att ärendet blir tillräckligt utrett.',
    'FL 25': 'Kommunicering: du ska ha fått möjlighet att yttra dig över uppgifter som tillförts av någon annan.',
    'FL 32': 'Beslut ska motiveras: vilka föreskrifter och omständigheter beslutet bygger på.',
    'FL 44': 'Fristen för att överklaga: tre veckor från att du fick del av beslutet.',
    'VK 32': 'Viseringskodexens grunder för avslag på visum.',
  };

  function lagrum(text) {
    const hit = [], seen = new Set();
    const add = (key, raw) => { if (!seen.has(key)) { seen.add(key); hit.push({ key, raw: raw.trim(), text: LAG[key] || '' }); } };
    for (const m of text.matchAll(/(\d+)\s*kap\.?\s*(\d+\s?[a-z]?)\s*§(.{0,60})/gi)) {
      const tail = m[3].toLowerCase();
      const law = /förvaltningslag/.test(tail) ? 'FL' : /2001:82|medborgarskap/.test(tail) ? 'MBL' : 'UtlL';
      add(`${law} ${m[1]}:${m[2].replace(/\s/g, '')}`, m[0].slice(0, m[0].indexOf('§') + 1));
    }
    for (const m of text.matchAll(/(\d+\s?[a-z]?)\s*§\s*(förvaltningslagen|lagen \(2001:82\)|lagen om svenskt medborgarskap|medborgarskapslagen)/gi))
      add(`${/förvaltning/i.test(m[2]) ? 'FL' : 'MBL'} ${m[1].replace(/\s/g, '')}`, m[0]);
    for (const m of text.matchAll(/artikel\s*(32)[^.]{0,40}(viseringskodex|visering)/gi)) add('VK 32', m[0]);
    for (const m of text.matchAll(/MIG\s*(\d{4})\s*:\s*(\d+)/g)) add(`MIG ${m[1]}:${m[2]}`, m[0]);
    return hit.map(h => h.key.startsWith('MIG') ? { ...h, text: 'Prejudikat från Migrationsöverdomstolen. Läs det: domstolar ska följa det, men ditt fall kan skilja sig på avgörande punkter.' } : h);
  }

  // ---------- Analys ----------
  function meningar(stycke) {
    return stycke.replace(/\s+/g, ' ').trim()
      .split(/(?<=[.!?])\s+(?=[A-ZÅÄÖ”"(])/)
      .filter(Boolean);
  }
  function typ(m) {
    if (m.split(' ').length < 4 && !/[.!?]$/.test(m)) return 'rubrik';
    for (const k of ORDNING) if (TYPER[k].re.test(m)) return k;
    return 'fakta';
  }

  function analysera(text) {
    const stycken = text.split(/\n\s*\n|\r?\n/).map(s => s.trim()).filter(Boolean)
      .map(s => meningar(s).map(m => ({ m, t: typ(m) })));
    const alla = stycken.flat().filter(x => x.t !== 'rubrik');
    const antal = Object.fromEntries(Object.keys(TYPER).map(k => [k, alla.filter(x => x.t === k).length]));
    const lag = lagrum(text);
    const lc = text.toLowerCase();
    const flaggor = [];

    const barn = /\b(barn|barnen|barnet|dotter|döttrar|son|söner|minderårig)\b/.test(lc);
    const bb = /barnets bästa|1 kap\.?\s*10 §|barnkonvention/.test(lc);
    if (barn && !bb) flaggor.push({ vikt: 'hog', rubrik: 'Barn nämns, men inte barnets bästa', text: 'I ärenden som rör barn ska barnets bästa särskilt beaktas, och bedömningen ska synas i beslutet. Saknas den kan det vara en stark grund för ett överklagande.' });
    if (!lag.length) flaggor.push({ vikt: 'hog', rubrik: 'Inga lagrum hittades', text: 'Ett beslut ska ange vilka föreskrifter det bygger på (32 § förvaltningslagen). Kontrollera att du har klistrat in hela beslutet. Saknas lagrummen helt är det en brist i motiveringen.' });
    if (antal.bedom + antal.trov + antal.osaker > antal.fakta && alla.length > 4) flaggor.push({ vikt: 'med', rubrik: 'Beslutet vilar mest på bedömningar', text: `${antal.bedom + antal.trov + antal.osaker} meningar är bedömningar och ${antal.fakta} är konstaterade fakta. Bedömningar kan vägas annorlunda, och det är där ett överklagande har störst utrymme.` });
    if (antal.osaker) flaggor.push({ vikt: 'med', rubrik: 'Myndigheten uttrycker osäkerhet', text: 'Formuleringar som ”kan inte uteslutas” eller ”tyder på” visar att bedömningen inte är säker. Ett överklagande kan bygga vidare på osäkerheten.' });
    if (/(skyddsbehov|flykting|alternativt skyddsbehövande|5 kap\.?\s*1 §|utvisning|avvisning|förvar)/.test(lc)) flaggor.push({ vikt: 'hog', rubrik: 'Ärendet kan ge rätt till offentligt biträde', text: 'Beslutet rör skydd, avvisning, utvisning eller förvar. Där har du ofta rätt till ett offentligt biträde som staten betalar. Begär det hos myndigheten eller domstolen.' });
    if (!antal.brist && !antal.trov && alla.length > 3) flaggor.push({ vikt: 'med', rubrik: 'Inga uttryckliga brister hittades', text: 'Beslutet kan bygga på en rättslig bedömning, till exempel att villkoren inte är uppfyllda, snarare än på bevisningen. Då handlar ett överklagande om hur lagen har tillämpats.' });
    const fristNamnd = /tre veckor|överklag/.test(lc);
    const visum = /visering|visum/.test(lc);
    const bevis = BEVIS.filter(b => b.re.test(text)); BEVIS.forEach(b => { b.re.lastIndex = 0; });
    return { stycken, antal, total: alla.length, lag, flaggor, fristNamnd, visum, bevis };
  }

  // ---------- Rendering ----------
  const markeraBevis = s => BEVIS.reduce((acc, b) => acc.replace(b.re, x => `<span class="bk" title="${esc(b.text)}">${x}</span>`), s);
  const markeraNyckel = (s, t) => { const re = TYPER[t] && TYPER[t].re; return re ? s.replace(new RegExp('(' + re.source + ')\\p{L}*', 'iu'), x => `<b class="kw">${x}</b>`) : s; };

  function rendera(a) {
    let nr = 0;
    const punkter = [], visad = new Set();
    const doc = a.stycken.map(st => {
      const refs = {};
      const html = st.map(({ m, t }) => {
        if (t === 'rubrik') return `<span class="s-rubrik">${esc(m)}</span>`;
        const inner = markeraBevis(markeraNyckel(esc(m), t));
        let sup = '';
        if (['brist', 'trov', 'samlad'].includes(t)) { nr++; punkter.push({ nr, t, m }); sup = `<sup class="ref">${nr}</sup>`; }
        if (t !== 'fakta' && t !== 'bedom') (refs[t] = refs[t] || []).push(sup ? nr : null);
        return `<span class="s s-${t}">${inner}${sup}</span>`;
      }).join(' ');
      const notes = Object.entries(refs).map(([t, nrs]) => {
        const lista = nrs.filter(Boolean);
        const pk = lista.length ? `<em class="pk">Punkt ${lista.join(', ')} i listan</em>` : '';
        const forst = !visad.has(t); visad.add(t);
        return `<aside class="r-note n-${t}"><small>${TYPER[t].namn}</small>${forst ? esc(TYPER[t].not) : ''}${pk}</aside>`;
      }).join('');
      return `<div class="r-row"><p>${html}</p><div class="r-notes">${notes}</div></div>`;
    }).join('');

    const typer = ['fakta', 'bedom', 'osaker', 'brist', 'trov', 'samlad'];
    const bar = typer.filter(k => a.antal[k]).map(k => `<span class="seg-${k}" style="flex:${a.antal[k]}" title="${TYPER[k].namn}: ${a.antal[k]}"></span>`).join('');
    const leg = typer.filter(k => a.antal[k]).map(k => `<span><i class="seg-${k}"></i>${TYPER[k].kort} <b>${a.antal[k]}</b></span>`).join('');

    return { doc, punkter, sammanfattning: `
      <span class="k">Beslutets anatomi · ${a.total} meningar</span>
      <div class="anat">${bar}</div><div class="anat-leg">${leg}</div>
      ${a.flaggor.length ? `<h3 class="r-h">Det här sticker ut</h3>${a.flaggor.map(f => `<div class="flag ${f.vikt}"><b>${esc(f.rubrik)}</b>${esc(f.text)}</div>`).join('')}` : ''}
      <h3 class="r-h">Det här måste ett överklagande bemöta</h3>
      ${punkter.length ? `<ol class="todo">${punkter.map(p => `<li><span class="tag t-${p.t}">${TYPER[p.t].gora}</span>”${esc(p.m.length > 170 ? p.m.slice(0, 167) + '…' : p.m)}”</li>`).join('')}</ol>` : '<p class="muted">Inga meningar om brister, trovärdighet eller samlad bedömning hittades.</p>'}
      ${a.lag.length ? `<h3 class="r-h">Lagrum i beslutet</h3><dl class="lag">${a.lag.map(l => `<div><dt>${esc(l.raw)}</dt><dd>${esc(l.text || 'Slå upp lagrummet och kontrollera att det passar din situation.')}</dd></div>`).join('')}</dl>` : ''}
      ${a.bevis.length ? `<h3 class="r-h">Beviskrav som används</h3><dl class="lag">${a.bevis.map(b => `<div><dt>”${esc(b.namn)}”</dt><dd>${esc(b.text)}</dd></div>`).join('')}</dl>` : ''}
      <div class="links">${a.fristNamnd ? '<a href="/verktyg/frist/">Räkna ut fristen →</a>' : ''}${a.visum ? '<a href="/verktyg/visumavslag/">Förstå visumskälen →</a>' : ''}</div>` };
  }

  // ---------- Exempel (påhittat) ----------
  const EXEMPEL = `Beslut
Migrationsverket avslår ansökan om uppehållstillstånd.

Skäl för beslutet
Sökanden ansöker om uppehållstillstånd på grund av anknytning till sin make som är bosatt i Sverige. Parterna ingick äktenskap i juni 2022. Paret har en gemensam dotter född 2023.

För att uppehållstillstånd ska kunna beviljas enligt 5 kap. 3 § utlänningslagen krävs att förhållandet framstår som seriöst menat. Vid intervjuerna har parterna lämnat motstridiga uppgifter om när och hur de träffades. Referenspersonen har vidare lämnat vaga uppgifter om sökandens familj och arbete. Det har inte kommit in någon utredning som styrker att parterna har haft kontakt under perioden 2021–2022.

Migrationsverket anser att det inte har gjorts sannolikt att förhållandet är seriöst menat. Det kan inte uteslutas att äktenskapet har ingåtts i syfte att sökanden ska få uppehållstillstånd.

Sammantaget finner Migrationsverket att sökanden inte uppfyller kraven för uppehållstillstånd enligt 5 kap. 3 § och 5 kap. 17 § utlänningslagen. Ansökan ska därför avslås.

Hur man överklagar
Om du vill överklaga ska överklagandet ha kommit in till Migrationsverket inom tre veckor från den dag du fick del av beslutet.`;

  // ---------- Koppling ----------
  const ta = document.getElementById('text'), out = document.getElementById('paper'), side = document.getElementById('side'), wrap = document.getElementById('res');
  let senaste = null, timer;
  function kor() {
    const txt = ta.value.trim();
    if (txt.length < 40) { wrap.hidden = true; return; }
    const a = analysera(txt), r = rendera(a);
    senaste = { a, r };
    out.innerHTML = `<div class="r-legend"><span class="s s-brist">brist</span><span class="s s-trov">trovärdighet</span><span class="s s-samlad">samlad bedömning</span><span class="s s-osaker">osäkerhet</span><span class="bk">beviskrav</span></div>` + r.doc;
    side.innerHTML = r.sammanfattning;
    wrap.hidden = false;
    const kort = `Beslutsröntgen: ${a.total} meningar, ${a.antal.brist} brister, ${a.antal.trov} om trovärdighet.${a.flaggor.length ? ' Flaggor: ' + a.flaggor.map(f => f.rubrik).join('; ') + '.' : ''}`;
    document.getElementById('cta').href = '/ansok/?' + new URLSearchParams({ skede: 'beslut', kalla: 'beslutsrontgen', text: kort, ...(a.visum ? { typ: 'visum' } : {}) });
  }
  ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(kor, 250); });
  document.getElementById('ex').addEventListener('click', () => { ta.value = EXEMPEL; kor(); document.getElementById('res').scrollIntoView({ behavior: 'smooth' }); });
  document.getElementById('clear').addEventListener('click', () => { ta.value = ''; kor(); ta.focus(); });
  document.getElementById('copy').addEventListener('click', async () => {
    if (!senaste) return;
    const t = 'Det här måste överklagandet bemöta:\n' + senaste.r.punkter.map(p => `${p.nr}. [${TYPER[p.t].gora}] ${p.m}`).join('\n') +
      (senaste.a.flaggor.length ? '\n\nAtt kontrollera:\n' + senaste.a.flaggor.map(f => `– ${f.rubrik}`).join('\n') : '');
    await navigator.clipboard.writeText(t);
    const b = document.getElementById('copy'); b.textContent = 'Kopierad ✓'; setTimeout(() => { b.textContent = 'Kopiera checklistan'; }, 1800);
  });
  if (new URLSearchParams(location.search).has('exempel')) { ta.value = EXEMPEL; kor(); }
}
