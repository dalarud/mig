'use strict';
{
  const menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open);
  });
  if (nav) nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('open'); });

  const { TJANSTER, NIVAER, MATRIS, pris, kr } = window.VIDARE;
  const chips = document.getElementById('chips'), bars = document.getElementById('bars');
  const val = v => v === 0 ? '0 kr' : kr(v);
  const cls = { fri: 'fri', standard: 'std', arbetsgivare: 'ag' };

  if (chips && bars) {
    const visa = TJANSTER.filter(t => !t.alltidGratis);
    let vald = 'overklagande';
    const draw = () => {
      chips.innerHTML = visa.map(t => `<button type="button" class="chip" data-id="${t.id}" aria-pressed="${t.id === vald}">${t.namn}</button>`).join('');
      const max = pris(vald, 'arbetsgivare');
      bars.innerHTML = NIVAER.map(n => {
        const v = pris(vald, n.id);
        return `<div class="bar-row ${cls[n.id] || ''}">
          <div class="lbl"><span>${n.namn}</span><small>${Math.round(n.andel * 100)} %</small></div>
          <div class="bar-track"><div class="bar-fill" style="width:${max ? v / max * 100 : 0}%"></div></div>
          <div class="val">${val(v)}</div></div>`;
      }).join('');
    };
    chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { vald = b.dataset.id; draw(); } });
    draw();
  }

  const matrix = document.getElementById('matrix');
  if (matrix) {
    const kort = { fri: 'Gratis', solidaritet: '25 %', reducerad: '50 %', standard: '100 %', arbetsgivare: '150 %' };
    const namn = id => kort[id];
    const band = [['A', 'under 6 000 kr'], ['B', '6–12 000 kr'], ['C', '12–20 000 kr'], ['D', 'över 20 000 kr'], ['E', 'arbetsgivare']];
    matrix.innerHTML = `<thead><tr><th style="text-align:left">Kvar per vuxen/mån</th><th>Högt behov</th><th>Måttligt</th><th>Lägre</th></tr></thead><tbody>` +
      band.map(([b, t]) => `<tr><th>${b}<small>${t}</small></th>${['hogt', 'medel', 'lagt'].map(k => {
        const id = MATRIS[b][k]; return `<td class="${id === 'fri' ? 'fri' : id === 'arbetsgivare' ? 'ag' : ''}">${namn(id)}</td>`;
      }).join('')}</tr>`).join('') + '</tbody>';
  }

  const rows = document.getElementById('price-rows');
  if (rows) rows.innerHTML = TJANSTER.map(t => `<tr><th>${t.namn}</th><td class="d">${t.kort}</td><td class="t">${t.tid}</td><td class="p">${t.pris === 0 ? 'Gratis' : kr(t.pris)}</td></tr>`).join('');
}
