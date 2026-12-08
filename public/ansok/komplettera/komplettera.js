'use strict';
{
  const F = window.FILER, $ = id => document.getElementById(id);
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
      if (!r.ok) return bad(st.error);
    } catch { return bad('Det gick inte att nå servern. Försök igen om en stund.'); }
    $('ok').hidden = false;
    $('until').textContent = 'Länken gäller till ' + new Date(st.until).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' }) + '.';
    $('have').innerHTML = st.files.length
      ? `<p class="muted">Det här har jag redan fått:</p><ul class="up-list">${st.files.map(f => `<li class="klar"><span class="st">Mottagen</span><span class="fn">${F.esc(f.name)}</span><span class="fs">${F.esc(f.kind)}</span></li>`).join('')}</ul>`
      : '<p class="muted">Jag har inte fått några dokument i ärendet ännu.</p>';
    const total = st.files.reduce((s, f) => s + f.size, 0);
    docs = F.mount($('docs'), window.VIDARE.dokumentFor(st.type || 'annat', st.stage || ''), {
      already: st.files.length, alreadyBytes: total,
      note: msg => { $('error').textContent = msg; $('error').classList.toggle('show', !!msg); },
    });
    $('send').addEventListener('click', async () => {
      if (!docs.files.length) { $('error').textContent = 'Lägg till minst en fil först.'; $('error').classList.add('show'); return; }
      $('send').disabled = true;
      const sel = docs.files.slice();
      const items = sel.map(f => ({ file: f.file, kindName: docs.kindName(f.kind) }));
      $('upload-status').innerHTML = F.statusList(items) + '<p class="hint" id="up-msg">Stäng inte sidan förrän alla dokument är mottagna.</p>';
      const res = await F.upload(ref, key, items, F.setStatus);
      const failed = res.filter(r => !r.ok);
      $('up-msg').textContent = failed.length ? `${failed.length} dokument kom inte fram: ${failed[0].error}` : 'Tack. Alla dokument är mottagna. Du kan stänga sidan.';
      const sent = new Set(sel.filter((_, i) => res[i].ok));
      docs.remove(f => sent.has(f));
      $('send').disabled = false;
    });
  }
  start();
  addEventListener('hashchange', () => location.reload());
}
