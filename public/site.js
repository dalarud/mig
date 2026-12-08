'use strict';
// Header-skugga och mobilmeny
const header = document.querySelector('.site-header');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });
const menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
if (menuBtn) menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open);
});
nav && nav.addEventListener('click', e => { if (e.target.tagName === 'A') nav.classList.remove('open'); });

// Prislistan byggs från modell.js så att sida och baksida alltid stämmer
const { TJANSTER, NIVAER, kr } = window.VIDARE;
const ladder = document.getElementById('ladder');
if (ladder) ladder.innerHTML = NIVAER.map(n => `
  <div class="rung ${n.id === 'fri' ? 'free' : ''}">
    <div class="pct">${n.andel === 0 ? '0 %' : Math.round(n.andel * 100) + ' %'}</div>
    <div class="bar"><i style="width:${Math.min(100, n.andel / 1.5 * 100)}%"></i></div>
    <h4>${n.namn}</h4><p>${n.text}</p>
  </div>`).join('');
const rows = document.getElementById('price-rows');
if (rows) rows.innerHTML = TJANSTER.map(t => `
  <tr><td class="svc"><b>${t.namn}</b></td><td class="svc"><span>${t.kort}</span></td>
  <td class="p">${t.pris === 0 ? 'Kostnadsfri' : kr(t.pris)}<small>${t.tid}</small></td></tr>`).join('');
