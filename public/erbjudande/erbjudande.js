'use strict';
{
  const $ = id => document.getElementById(id);
  const kr = v => new Intl.NumberFormat('sv-SE').format(v) + ' kr';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const datum = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' }); };
  const m = location.hash.slice(1).match(/^(V-\d{4}-[0-9A-F]{6})\.([A-Za-z0-9_-]{20,})$/);
  const bad = msg => { $('loading').hidden = true; $('offer').hidden = true; $('bad').hidden = false; if (msg) $('bad-msg').textContent = msg; };
  let o;

  async function hamta() {
    const r = await fetch(`/api/erbjudande/${m[1]}`, { headers: { 'X-Offer-Key': m[2] } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Erbjudandet kunde inte hämtas.');
    return j;
  }

  function visa() {
    $('loading').hidden = true; $('offer').hidden = false;
    $('ref').textContent = o.ref;
    $('title').textContent = o.gratis ? `${o.fornamn}, jag hjälper dig utan kostnad.` : `Erbjudande till ${o.fornamn}.`;
    $('intro').textContent = o.gratis
      ? 'Jag har läst din ansökan och kan hjälpa dig. Utifrån din situation tar jag inte betalt. Det enda du behöver göra är att acceptera upplägget.'
      : o.arbetsgivare ? 'Jag har läst ansökan och kan hjälpa till. Eftersom ett företag betalar gäller arbetsgivarpris.'
      : 'Jag har läst din ansökan och kan hjälpa dig. Priset bygger på uppgifterna du lämnade.';
    $('rows').innerHTML = o.rader.map(r => `<tr><td><b>${esc(r.namn)}</b><span>${esc(r.kort)} <i>${esc(r.tid)}</i></span></td>
      <td class="num">${r.pris < r.lista ? `<s>${kr(r.lista)}</s>` : kr(r.lista)}</td><td class="num"><b>${kr(r.pris)}</b></td></tr>`).join('');
    const rad = (k, v, cls = '') => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
    $('sum').innerHTML = rad('Ordinarie pris enligt prislistan', kr(o.lista))
      + (o.nivaRabatt ? rad(o.gratis ? 'Kostnadsfri hjälp' : 'Behovsprövad rabatt', '−' + kr(o.nivaRabatt), 'minus') : '')
      + (o.paket ? rad(`Paketrabatt ${Math.round(window.VIDARE.PAKETRABATT * 100)} %`, '−' + kr(o.paket), 'minus') : '')
      + rad('Att betala', kr(o.total), 'total');
    $('saving').innerHTML = o.gratis ? `Hjälp värd <b>${kr(o.lista)}</b>. Du betalar <b>0 kr</b>.`
      : o.rabatt ? `Du sparar <b>${kr(o.rabatt)}</b>, eller ${o.rabattProcent} % av ordinarie pris.` : '';
    $('saving').hidden = !$('saving').innerHTML;
    const steg = o.gratis
      ? ['Acceptera upplägget nedan.', 'Jag hör av mig inom två arbetsdagar och vi börjar.', o.frist ? `Allt planeras så att vi hinner före fristen ${datum(o.frist)}.` : 'Behöver jag fler dokument får du en säker länk.']
      : [o.betalsatt === 'kort' ? `Acceptera och betala ${kr(o.total)} med kort eller annan metod på nästa sida.` : `Acceptera nedan. Du får en faktura på ${kr(o.total)}, med 30 dagars betalningstid.`,
         'Jag hör av mig inom två arbetsdagar och vi börjar.', o.frist ? `Allt planeras så att vi hinner före fristen ${datum(o.frist)}.` : 'Behöver jag fler dokument får du en säker länk.'];
    $('steps').innerHTML = steg.map(s => `<li>${esc(s)}</li>`).join('');
    $('term-withdraw').hidden = o.gratis;
    $('starta-wrap').hidden = o.gratis;
    $('villkor-text').textContent = o.gratis ? 'Jag accepterar upplägget: kostnadsfri hjälp enligt ovan.' : 'Jag accepterar erbjudandet och villkoren ovan.';
    $('go').innerHTML = o.gratis ? 'Acceptera upplägget' : o.betalsatt === 'kort' ? `Acceptera och betala ${kr(o.total)} <span class="arrow">→</span>` : 'Acceptera erbjudandet';
    $('pay-hint').textContent = o.gratis ? 'Inget kostar något, nu eller senare.' : o.betalsatt === 'kort' ? 'Betalningen sker säkert hos Stripe. Kortuppgifter når aldrig Vidare.' : '';
    klar();
  }

  function klar() {
    const done = o.status !== 'skickat';
    $('accept').hidden = done;
    $('done').hidden = !done;
    if (!done) return;
    $('done').innerHTML = o.status === 'betalt'
      ? `<h2>Tack! Betalningen är klar.</h2><p>Ditt uppdrag har startat. Jag hör av mig inom två arbetsdagar.</p>`
      : o.gratis ? `<h2>Tack! Upplägget är accepterat.</h2><p>Jag hör av mig inom två arbetsdagar och vi sätter igång.</p>`
      : o.betalsatt === 'kort' ? `<h2>Erbjudandet är accepterat.</h2><p>Betalningen är inte klar ännu. <button type="button" class="btn btn-primary" id="pay-again">Gå till betalningen</button></p><p class="hint" id="wait"></p>`
      : `<h2>Tack! Erbjudandet är accepterat.</h2><p>Du får en faktura på ${kr(o.total)} med 30 dagars betalningstid. Jag hör av mig inom två arbetsdagar.</p>`;
    $('pay-again')?.addEventListener('click', () => skicka(true));
  }

  async function skicka(bara) {
    const err = $('error');
    if (!bara) {
      const msg = !$('villkor').checked ? 'Kryssa i att du accepterar villkoren.' : !o.gratis && !$('starta').checked ? 'Kryssa i att arbetet får börja direkt.' : '';
      err.textContent = msg; err.classList.toggle('show', !!msg); if (msg) return;
    }
    $('go').disabled = true;
    try {
      const r = await fetch(`/api/erbjudande/${m[1]}/acceptera`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Offer-Key': m[2] }, body: JSON.stringify({ villkor: true, starta: !o.gratis }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Något gick fel.');
      if (j.betala) { location.href = j.betala; return; }
      if (j.demo) { // bara i demoversionen: ingen riktig betalning
        o = j.offer; klar();
        $('done').insertAdjacentHTML('beforeend', `<div class="alert info show">Demoversion: här skickas mottagaren till Stripe för att betala ${kr(o.total)}. <button type="button" class="btn btn-ghost small" id="demo-pay">Simulera genomförd betalning</button></div>`);
        $('pay-again').hidden = true;
        $('demo-pay').addEventListener('click', async () => {
          const r = await fetch(`/api/erbjudande/${m[1]}/demo-betala`, { method: 'POST', headers: { 'X-Offer-Key': m[2] } });
          o = (await r.json()).offer; klar();
        });
        return;
      }
      o = j.offer; klar(); $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) { err.textContent = e.message; err.classList.add('show'); $('go').disabled = false; }
  }
  $('accept').addEventListener('submit', e => { e.preventDefault(); skicka(false); });

  // Tillbaka från betalningen: vänta in bekräftelsen från Stripe en kort stund
  async function bevaka(n = 0) {
    if (o.status !== 'accepterat' || o.betalsatt !== 'kort' || n > 8) return;
    if ($('wait')) $('wait').textContent = n ? 'Väntar på bekräftelse från betalningen …' : '';
    await new Promise(r => setTimeout(r, 2500));
    try { o = await hamta(); klar(); } catch {}
    bevaka(n + 1);
  }

  if (!m) bad();
  else hamta().then(j => { o = j; visa(); bevaka(); }).catch(e => bad(e.message));
  addEventListener('hashchange', () => location.reload());
}
