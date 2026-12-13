// Dokumentuppladdning: checklista med en ruta per dokumenttyp, kontroll av
// format och storlek i webbläsaren, och uppladdning fil för fil till servern.
// Används av ansökan och av kompletteringssidan.
(function (root) {
  'use strict';
  const EN = document.documentElement.lang === 'en';
  const t = (sv, en) => EN ? en : sv;
// Serverns felmeddelanden är på svenska
const SERVER_EN = {
  'Länken för uppladdning gäller inte längre. Be om en ny.': 'The upload link is no longer valid. Ask for a new one.',
  'Filen är tom.': 'The file is empty.',
  'Ärendet har nått gränsen på 40 MB.': 'The case has reached the 40 MB limit.',
  'Filformatet stöds inte. Använd PDF, JPG, PNG, HEIC eller Word (.docx).': 'The file format is not supported. Use PDF, JPG, PNG, HEIC or Word (.docx).',
};
  let MAX_FILE = 10 * 1024 * 1024;
  const MAX_FILES = 15, MAX_TOTAL = 40 * 1024 * 1024;
  const mb = b => Math.round(b / 1048576) + ' MB';
  // Servern talar om hur stora filer den tar emot (olika beroende på var sidan körs).
  const limits = fetch('/api/grans').then(r => r.ok ? r.json() : null).then(j => {
    if (j && j.maxFile) MAX_FILE = j.maxFile;
    document.querySelectorAll('[data-maxfil]').forEach(el => { el.textContent = mb(MAX_FILE); });
  }).catch(() => {});

  // Stora foton förminskas i webbläsaren innan de skickas, så att de ryms och går snabbare.
  async function shrink(f) {
    if (!/^image\/(jpeg|png)$/.test(f.type) || f.size <= MAX_FILE || !window.createImageBitmap) return f;
    try {
      const bmp = await createImageBitmap(f);
      for (const [side, q] of [[2600, 0.85], [2000, 0.8], [1600, 0.72]]) {
        const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
        if (blob && blob.size <= MAX_FILE) return new File([blob], f.name.replace(/\.(png|jpe?g)$/i, '') + '.jpg', { type: 'image/jpeg', lastModified: f.lastModified });
      }
    } catch { /* faller tillbaka på felmeddelandet nedan */ }
    return f;
  }
  const OK_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'heic', 'heif', 'docx'];
  const ACCEPT = '.pdf,.jpg,.jpeg,.png,.heic,.heif,.docx,application/pdf,image/jpeg,image/png,image/heic';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const size = b => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' kB' : (EN ? (b / 1024 / 1024).toFixed(1) : (b / 1024 / 1024).toFixed(1).replace('.', ',')) + ' MB';
  const ext = n => (n.split('.').pop() || '').toLowerCase();

  function mount(el, docs, opts = {}) {
    const st = { files: [], docs, already: opts.already || 0, alreadyBytes: opts.alreadyBytes || 0, seq: 0 };
    const note = opts.note || (() => {});
    const picker = document.createElement('input');
    picker.type = 'file'; picker.multiple = true; picker.accept = ACCEPT; picker.hidden = true;
    el.after(picker);
    let target = null;

    async function add(list, kindId) {
      const msgs = [];
      await limits;
      for (let f of list) {
        f = await shrink(f);
        const total = st.alreadyBytes + st.files.reduce((s, x) => s + x.file.size, 0);
        if (!OK_EXT.includes(ext(f.name))) { msgs.push(t(`${f.name}: formatet stöds inte. Spara som PDF eller ta en bild (JPG).`, `${f.name}: this format is not supported. Save it as a PDF or take a photo (JPG).`)); continue; }
        if (f.size > MAX_FILE) { msgs.push(t(`${f.name} är ${size(f.size)}. Högst ${mb(MAX_FILE)} per fil – dela upp den eller ta bilder i lägre upplösning.`, `${f.name} is ${size(f.size)}. At most ${mb(MAX_FILE)} per file – split it or take photos at a lower resolution.`)); continue; }
        if (!f.size) { msgs.push(t(`${f.name} är tom.`, `${f.name} is empty.`)); continue; }
        if (st.already + st.files.length >= MAX_FILES) { msgs.push(t(`Högst ${MAX_FILES} filer. Samla gärna flera sidor i en PDF.`, `At most ${MAX_FILES} files. You can combine several pages into one PDF.`)); break; }
        if (total + f.size > MAX_TOTAL) { msgs.push(t('Det sammanlagda utrymmet (40 MB) är fullt.', 'The total space (40 MB) is full.')); break; }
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
          <div class="doc-h"><span class="doc-n">${esc(d.namn)}</span>${d.viktig ? `<span class="tag">${t('Viktigast', 'Most important')}</span>` : ''}${mine.length ? `<span class="tag ok">${mine.length} ${mine.length === 1 ? t('fil', 'file') : t('filer', 'files')}</span>` : ''}</div>
          <p>${esc(d.varfor)}</p>
          ${mine.length ? `<ul class="doc-files">${mine.map(x => `<li>${x.url ? `<img src="${x.url}" alt="">` : `<span class="ft">${esc(ext(x.file.name).toUpperCase())}</span>`}
            <span class="fn">${esc(x.file.name)}</span><span class="fs">${size(x.file.size)}</span>
            <button type="button" class="rm" data-rm="${x.id}" aria-label="${t('Ta bort', 'Remove')} ${esc(x.file.name)}">${t('Ta bort', 'Remove')}</button></li>`).join('')}</ul>` : ''}
          <button type="button" class="btn btn-ghost small add" data-add="${d.id}">+ ${mine.length ? t('Lägg till fler', 'Add more') : t('Lägg till fil', 'Add file')}</button>
          <span class="drop-hint">${t('eller dra filen hit', 'or drag the file here')}</span>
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
      kindName: id => (st.docs.find(d => d.id === id) || { namn: t('Annat', 'Other') }).namn,
      kindSv: id => (st.docs.find(d => d.id === id) || { namnSv: 'Annat' }).namnSv || 'Annat',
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
          headers: { 'Content-Type': 'application/octet-stream', 'X-Upload-Key': key, 'X-Filnamn': encodeURIComponent(it.file.name), 'X-Dokumenttyp': encodeURIComponent(it.kindSv || it.kindName) },
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error((EN && SERVER_EN[j.error]) || j.error || t('Uppladdningen misslyckades', 'The upload failed'));
        res.push({ ok: true }); onStep(i, 'klar');
      } catch (e) {
        res.push({ ok: false, error: e.message }); onStep(i, 'fel', e.message);
      }
    }
    return res;
  }

  function statusList(items) {
    return `<ul class="up-list">${items.map((it, i) => `<li id="up-${i}" class="vantar"><span class="st">${t('Väntar', 'Waiting')}</span><span class="fn">${esc(it.file.name)}</span><span class="fs">${esc(it.kindName)}</span></li>`).join('')}</ul>`;
  }
  function setStatus(i, status, msg) {
    const li = document.getElementById('up-' + i); if (!li) return;
    li.className = status;
    li.querySelector('.st').textContent = (EN ? { skickar: 'Sending …', klar: 'Received', fel: 'Failed' } : { skickar: 'Skickar …', klar: 'Mottagen', fel: 'Misslyckades' })[status] || status;
    if (msg) li.title = msg;
  }

  root.FILER = { mount, upload, statusList, setStatus, size, esc, MAX_FILES, EN, t, serverMsg: m => (EN && SERVER_EN[m]) || m };
})(window);
