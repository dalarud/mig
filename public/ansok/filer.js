// Dokumentuppladdning: checklista med en ruta per dokumenttyp, kontroll av
// format och storlek i webbläsaren, och uppladdning fil för fil till servern.
// Används av ansökan och av kompletteringssidan.
(function (root) {
  'use strict';
  const MAX_FILE = 10 * 1024 * 1024, MAX_FILES = 15, MAX_TOTAL = 40 * 1024 * 1024;
  const OK_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'heic', 'heif', 'docx'];
  const ACCEPT = '.pdf,.jpg,.jpeg,.png,.heic,.heif,.docx,application/pdf,image/jpeg,image/png,image/heic';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const size = b => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' kB' : (b / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
  const ext = n => (n.split('.').pop() || '').toLowerCase();

  function mount(el, docs, opts = {}) {
    const st = { files: [], docs, already: opts.already || 0, alreadyBytes: opts.alreadyBytes || 0, seq: 0 };
    const note = opts.note || (() => {});
    const picker = document.createElement('input');
    picker.type = 'file'; picker.multiple = true; picker.accept = ACCEPT; picker.hidden = true;
    el.after(picker);
    let target = null;

    function add(list, kindId) {
      const msgs = [];
      for (const f of list) {
        const total = st.alreadyBytes + st.files.reduce((s, x) => s + x.file.size, 0);
        if (!OK_EXT.includes(ext(f.name))) { msgs.push(`${f.name}: formatet stöds inte. Spara som PDF eller ta en bild (JPG).`); continue; }
        if (f.size > MAX_FILE) { msgs.push(`${f.name} är ${size(f.size)}. Högst 10 MB per fil – dela upp den eller ta bilder i lägre upplösning.`); continue; }
        if (!f.size) { msgs.push(`${f.name} är tom.`); continue; }
        if (st.already + st.files.length >= MAX_FILES) { msgs.push(`Högst ${MAX_FILES} filer. Samla gärna flera sidor i en PDF.`); break; }
        if (total + f.size > MAX_TOTAL) { msgs.push('Det sammanlagda utrymmet (40 MB) är fullt.'); break; }
        if (st.files.some(x => x.file.name === f.name && x.file.size === f.size)) continue;
        st.files.push({ id: ++st.seq, file: f, kind: kindId, url: /^image\/(jpeg|png)$/.test(f.type) ? URL.createObjectURL(f) : '' });
      }
      note(msgs.join(' '));
      render();
    }

    function render() {
      el.innerHTML = st.docs.map(d => {
        const mine = st.files.filter(x => x.kind === d.id);
        return `<div class="doc ${mine.length ? 'has' : ''}" data-kind="${d.id}">
          <div class="doc-h"><span class="doc-n">${esc(d.namn)}</span>${d.viktig ? '<span class="tag">Viktigast</span>' : ''}${mine.length ? `<span class="tag ok">${mine.length} ${mine.length === 1 ? 'fil' : 'filer'}</span>` : ''}</div>
          <p>${esc(d.varfor)}</p>
          ${mine.length ? `<ul class="doc-files">${mine.map(x => `<li>${x.url ? `<img src="${x.url}" alt="">` : `<span class="ft">${esc(ext(x.file.name).toUpperCase())}</span>`}
            <span class="fn">${esc(x.file.name)}</span><span class="fs">${size(x.file.size)}</span>
            <button type="button" class="rm" data-rm="${x.id}" aria-label="Ta bort ${esc(x.file.name)}">Ta bort</button></li>`).join('')}</ul>` : ''}
          <button type="button" class="btn btn-ghost small add" data-add="${d.id}">+ ${mine.length ? 'Lägg till fler' : 'Lägg till fil'}</button>
          <span class="drop-hint">eller dra filen hit</span>
        </div>`;
      }).join('');
      if (opts.onChange) opts.onChange(st.files);
    }

    el.addEventListener('click', e => {
      const a = e.target.closest('[data-add]');
      if (a) { target = a.dataset.add; picker.value = ''; picker.click(); return; }
      const r = e.target.closest('[data-rm]');
      if (r) {
        const x = st.files.find(f => f.id === +r.dataset.rm);
        if (x && x.url) URL.revokeObjectURL(x.url);
        st.files = st.files.filter(f => f !== x); note(''); render();
      }
    });
    picker.addEventListener('change', () => { if (picker.files.length) add([...picker.files], target || 'ovrigt'); });
    el.addEventListener('dragover', e => { const d = e.target.closest('.doc'); if (!d) return; e.preventDefault(); d.classList.add('over'); });
    el.addEventListener('dragleave', e => { const d = e.target.closest('.doc'); if (d) d.classList.remove('over'); });
    el.addEventListener('drop', e => {
      const d = e.target.closest('.doc'); if (!d) return;
      e.preventDefault(); d.classList.remove('over');
      if (e.dataTransfer.files.length) add([...e.dataTransfer.files], d.dataset.kind);
    });

    render();
    return {
      get files() { return st.files; },
      setDocs(docs) {
        st.docs = docs;
        // filer under dokumenttyper som inte längre visas flyttas till "Annat"
        const ids = docs.map(d => d.id);
        st.files.forEach(f => { if (!ids.includes(f.kind)) f.kind = 'ovrigt'; });
        render();
      },
      kindName: id => (st.docs.find(d => d.id === id) || { namn: 'Annat' }).namn,
      remove(fn) { st.files = st.files.filter(f => { if (fn(f)) { if (f.url) URL.revokeObjectURL(f.url); st.already++; st.alreadyBytes += f.file.size; return false; } return true; }); render(); },
      clear() { st.files.forEach(f => f.url && URL.revokeObjectURL(f.url)); st.files = []; render(); },
    };
  }

  // Laddar upp filerna en i taget. onStep(index, status, felmeddelande)
  async function upload(ref, key, items, onStep) {
    const res = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      onStep(i, 'skickar');
      try {
        const r = await fetch(`/api/ansokan/${encodeURIComponent(ref)}/filer`, {
          method: 'POST', body: it.file,
          headers: { 'Content-Type': 'application/octet-stream', 'X-Upload-Key': key, 'X-Filnamn': encodeURIComponent(it.file.name), 'X-Dokumenttyp': encodeURIComponent(it.kindName) },
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Uppladdningen misslyckades');
        res.push({ ok: true }); onStep(i, 'klar');
      } catch (e) {
        res.push({ ok: false, error: e.message }); onStep(i, 'fel', e.message);
      }
    }
    return res;
  }

  function statusList(items) {
    return `<ul class="up-list">${items.map((it, i) => `<li id="up-${i}" class="vantar"><span class="st">Väntar</span><span class="fn">${esc(it.file.name)}</span><span class="fs">${esc(it.kindName)}</span></li>`).join('')}</ul>`;
  }
  function setStatus(i, status, msg) {
    const li = document.getElementById('up-' + i); if (!li) return;
    li.className = status;
    li.querySelector('.st').textContent = { skickar: 'Skickar …', klar: 'Mottagen', fel: 'Misslyckades' }[status] || status;
    if (msg) li.title = msg;
  }

  root.FILER = { mount, upload, statusList, setStatus, size, esc, MAX_FILES };
})(window);
