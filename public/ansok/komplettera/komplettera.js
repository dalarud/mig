'use strict';
{
  const F = window.FILER, $ = id => document.getElementById(id), t = F.t, EN = F.EN;
  // Dokumenttyper lagras med svenska namn – visa dem på sidans språk
  const kindLabel = k => { if (!EN) return k; const d = Object.values(window.VIDARE.DOK).find(x => x.namn === k); return d && d.en ? d.en.namn : k; };
  const m = location.hash.slice(1).match(/^(V-\d{4}-[0-9A-F]{6})\.([A-Za-z0-9_-]{20,})$/);
  const bad = msg => { $('bad').hidden = false; $('ok').hidden = true; if (msg) $('bad-msg').textContent = msg; };
  let docs;

  async function start() {
    if (!m) return bad();
    const [, ref, key] = m;
    $('refno').textContent = ref;
    let st;
    try {
      const r = await fetch(`/api/ansokan/${ref}/status`, { headers: { 'X-Upload-Key': key } });
      st = await r.json();
      if (!r.ok) return bad(F.serverMsg(st.error));
    } catch { return bad(t('Det gick inte att nå servern. Försök igen om en stund.', 'Could not reach the server. Please try again in a while.')); }
    $('ok').hidden = false;
    $('until').textContent = t('Länken gäller till ', 'The link is valid until ') + new Date(st.until).toLocaleDateString(EN ? 'en-GB' : 'sv-SE', { day: 'numeric', month: 'long' }) + '.';
    $('have').innerHTML = st.files.length
      ? `<p class="muted">${t('Det här har jag redan fått:', 'I have already received:')}</p><ul class="up-list">${st.files.map(f => `<li class="klar"><span class="st">${t('Mottagen', 'Received')}</span><span class="fn">${F.esc(f.name)}</span><span class="fs">${F.esc(kindLabel(f.kind))}</span></li>`).join('')}</ul>`
      : `<p class="muted">${t('Jag har inte fått några dokument i ärendet ännu.', 'I have not received any documents in the case yet.')}</p>`;
    const total = st.files.reduce((s, f) => s + f.size, 0);
    docs = F.mount($('docs'), window.VIDARE.dokumentFor(st.type || 'annat', st.stage || '', EN ? 'en' : undefined), {
      already: st.files.length, alreadyBytes: total,
      note: msg => { $('error').textContent = msg; $('error').classList.toggle('show', !!msg); },
    });
    $('send').addEventListener('click', async () => {
      if (!docs.files.length) { $('error').textContent = t('Lägg till minst en fil först.', 'Add at least one file first.'); $('error').classList.add('show'); return; }
      $('send').disabled = true;
      const sel = docs.files.slice();
      const items = sel.map(f => ({ file: f.file, kindName: docs.kindName(f.kind), kindSv: docs.kindSv(f.kind) }));
      $('upload-status').innerHTML = F.statusList(items) + `<p class="hint" id="up-msg">${t('Stäng inte sidan förrän alla dokument är mottagna.', 'Do not close the page until all documents are received.')}</p>`;
      const res = await F.upload(ref, key, items, F.setStatus);
      const failed = res.filter(r => !r.ok);
      $('up-msg').textContent = failed.length ? t(`${failed.length} dokument kom inte fram: ${failed[0].error}`, `${failed.length} documents did not arrive: ${failed[0].error}`) : t('Tack. Alla dokument är mottagna. Du kan stänga sidan.', 'Thank you. All documents received. You can close the page.');
      const sent = new Set(sel.filter((_, i) => res[i].ok));
      docs.remove(f => sent.has(f));
      $('send').disabled = false;
    });
  }
  start();
  addEventListener('hashchange', () => location.reload());
}
