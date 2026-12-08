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
    const max = Math.max(...TJANSTER.map(t => t.pris));
    rows.innerHTML = TJANSTER.map(t => `<tr><th>${t.namn}<span class="t">${t.tid}</span></th><td class="d">${t.kort}</td>
      <td class="rng">${t.pris ? `<span class="range" style="width:${t.pris / max * 100}%"></span>` : '<span class="zero">alltid gratis</span>'}</td>
      <td class="p">${t.pris === 0 ? '0 kr' : kr(t.pris)}</td></tr>`).join('');
  }
}
