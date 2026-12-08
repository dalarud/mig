'use strict';
{
  const { parse, today, addDays, addMonths, diffDays, lang, ymd, ics, esc } = window.VT;
  const f = document.getElementById('f'), out = document.getElementById('out'), acts = document.getElementById('acts');
  let st = null;
  const pct = (d, a, b) => Math.max(0, Math.min(100, (d - a) / (b - a) * 100));
  function langd(a, b) {
    let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
    if (b.getDate() < a.getDate()) m--;
    const dagar = diffDays(addMonths(a, m), b);
    return m > 0 ? `${m} mån${dagar ? ` ${dagar} d` : ''}` : `${diffDays(a, b)} dagar`;
  }

  function brev(tidigast) {
    const v = n => (f[n].value || '').trim();
    const slag = v('slag') === 'annat' ? '[beskriv ärendet]' : v('slag');
    const ans = parse(v('ansokt'));
    return `Till Migrationsverket

Begäran om att ärendet avgörs enligt 12 § förvaltningslagen (2017:900)

Sökande: ${v('namn') || '[namn]'}
Födelsedatum: ${v('fodd') || '[födelsedatum]'}
Ärende-/kontrollnummer: ${v('nr') || '[nummer]'}

Jag ansökte om ${slag}. Ansökan kom in till Migrationsverket den ${ans ? ymd(ans) : '[datum]'}. Ärendet har ännu inte avgjorts, och det har gått mer än sex månader sedan ansökan kom in.

Jag begär därför att ärendet avgörs. Enligt 12 § förvaltningslagen ska myndigheten inom fyra veckor från den dag då denna begäran kom in antingen avgöra ärendet eller i ett särskilt beslut avslå begäran.

Om det finns uppgifter eller handlingar som saknas i mitt ärende ber jag att ni meddelar mig det så snart som möjligt, så att jag kan komplettera.

Svar kan skickas till: ${v('kontakt') || '[adress eller e-post]'}

${'[Ort]'}, ${ymd(today())}

${v('namn') || '[namn]'}${tidigast ? `\n\n(Begäran kan skickas tidigast ${ymd(tidigast)}.)` : ''}`;
  }

  function render() {
    document.getElementById('begart-wrap').hidden = f.begart.value !== 'ja';
    const a = parse(f.ansokt.value);
    if (!a) { out.innerHTML = '<p class="empty-state">Ange dagen då din ansökan kom in så visas hur länge du har väntat och vad du kan göra.</p>'; acts.hidden = true; return; }
    const t = today(), sex = addMonths(a, 6);
    const b = f.begart.value === 'ja' ? parse(f.begartdag.value) : null;
    const fyra = b ? addDays(b, 28) : null;
    const kan = t >= sex;
    const slut = new Date(Math.max(+addDays(fyra || sex, 30), +addDays(t, 30), +addMonths(a, 8)));
    st = { sex, fyra, kan };

    let rubrik, text;
    if (t < a) { rubrik = 'Datumet ligger i framtiden.'; text = 'Kontrollera dagen då ansökan kom in.'; }
    else if (b && fyra && t > fyra) { rubrik = 'Fyraveckorsfristen har passerat.'; text = `Myndigheten skulle senast ${lang(fyra)} ha avgjort ärendet eller avslagit din begäran i ett särskilt beslut. Har du inte fått något av det kan du överklaga dröjsmålet. Då är det klokt att få hjälp.`; }
    else if (b && fyra) { rubrik = `Myndigheten ska svara senast ${lang(fyra)}.`; text = `Det är ${diffDays(t, fyra)} dagar kvar. Antingen avgörs ärendet, eller så avslås begäran i ett särskilt beslut som du kan överklaga.`; }
    else if (kan) { rubrik = 'Du kan begära att ärendet avgörs nu.'; text = `Sex månader gick ${lang(sex)}. Använd begäran nedan och skicka den skriftligt.`; }
    else { rubrik = `Du kan begära avgörande från ${lang(sex)}.`; text = `Det är ${diffDays(t, sex)} dagar kvar. Fram till dess: se till att ansökan är komplett, och lägg in en påminnelse.`; }

    const p = d => pct(d, a, slut).toFixed(2);
    const markers = [
      `<span class="mk" style="left:0"></span><span class="lb bot l" style="left:0"><b>Ansökan</b>${esc(ymd(a))}</span>`,
      `<span class="mk" style="left:${p(sex)}%"></span><span class="lb top" style="left:${p(sex)}%"><b>6 månader</b>${esc(ymd(sex))}</span>`,
      b ? `<span class="mk" style="left:${p(b)}%"></span><span class="lb bot" style="left:${p(b)}%"><b>Begäran</b>${esc(ymd(b))}</span>` : '',
      fyra ? `<span class="mk" style="left:${p(fyra)}%"></span><span class="lb low ${p(fyra) > 85 ? 'r' : ''}" style="left:${p(fyra)}%"><b>Svar senast</b>${esc(ymd(fyra))}</span>` : '',
      `<span class="mk pen" style="left:${p(t)}%"></span>`,
    ].join('');
    out.innerHTML = `<span class="k">Du har väntat</span>
      <p class="answer">${t >= a ? esc(langd(a, t)) : '–'}</p>
      <p class="sub"><b>${esc(rubrik)}</b> ${esc(text)}</p>
      <div class="tl ${fyra ? 'tall' : ''}"><span class="track"></span><span class="done" style="width:${p(t)}%"></span>${markers}</div>
      <div class="legend"><span><i style="background:var(--pen);border-color:var(--pen);width:3px"></i>i dag</span><span><i style="background:var(--ink)"></i>tid du har väntat</span></div>
      <span class="k" style="margin-top:22px">Din begäran${kan ? '' : ' (kan skickas när sex månader har gått)'}</span>
      <div class="letter ${kan ? '' : 'locked'}" id="brev">${esc(brev(kan ? null : sex))}</div>`;
    acts.hidden = false;
    document.getElementById('cta').href = '/ansok/?' + new URLSearchParams({ typ: f.slag.value === 'medborgarskap' ? 'medborgarskap' : f.slag.value.includes('arbete') ? 'arbetstillstand' : f.slag.value.includes('anknytning') ? 'familj' : f.slag.value.includes('studier') ? 'studier' : f.slag.value.includes('förlängning') ? 'forlangning' : 'annat', skede: 'vantar', myndighet: 'Migrationsverket', kalla: 'vantetid', ansokt: ymd(a), text: `Jag har väntat ${langd(a, t)} på beslut (ansökan kom in ${ymd(a)}).` });
  }
  f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('input', render); f.addEventListener('change', render);
  document.getElementById('copy').addEventListener('click', async () => {
    window.VT.kopiera(document.getElementById('brev').textContent, document.getElementById('copy'), 'Kopiera begäran');
  });
  document.getElementById('print').addEventListener('click', () => {
    let w = null; try { w = window.open('', '_blank'); } catch {}
    if (!w) { const b = document.getElementById('print'), l = b.textContent; b.textContent = 'Utskrift stöds inte här – kopiera texten'; setTimeout(() => { b.textContent = l; }, 2600); return; }
    w.document.write('<pre style="font:12pt/1.5 Times New Roman,serif;white-space:pre-wrap;margin:2.5cm">' + esc(document.getElementById('brev').textContent) + '</pre>');
    w.document.close(); w.print();
  });
  document.getElementById('ics').addEventListener('click', () => {
    if (!st) return;
    const d = st.fyra || st.sex;
    ics({ datum: d < today() ? today() : d, titel: st.fyra ? 'Migrationsverket ska ha svarat på min begäran om avgörande' : 'Nu kan jag begära att mitt ärende avgörs', text: 'Påminnelse från Vidares verktyg Väntat för länge? Gör om beräkningen: ' + location.href.split('#')[0] + '', paminn: [1] });
  });
  render();
}
