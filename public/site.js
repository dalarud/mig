'use strict';
{
  const menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open);
  });
  if (nav) nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('open'); });

  const { TJANSTER, kr } = window.VIDARE;
  const rows = document.getElementById('price-rows');
  if (rows) {
    const en = document.documentElement.lang === 'en';
    const max = Math.max(...TJANSTER.map(t => t.pris));
    const sek = v => new Intl.NumberFormat('en-GB').format(v) + ' SEK';
    rows.innerHTML = TJANSTER.map(t => { const x = en && t.en ? { ...t, ...t.en } : t; return `<tr><th>${x.namn}<span class="t">${x.tid}</span></th><td class="d">${x.kort}</td>
      <td class="rng">${t.pris ? `<span class="range" style="width:${t.pris / max * 100}%"></span>` : `<span class="zero">${en ? 'always free' : 'alltid gratis'}</span>`}</td>
      <td class="p">${en ? sek(t.pris) : t.pris === 0 ? '0 kr' : kr(t.pris)}</td></tr>`; }).join('');
  }
}
