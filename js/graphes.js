// Small SVG charts drawn at their real width: <div data-g="line|bars"> is filled after each render. One ink, a tooltip on every mark.
import { JOURS, EN, nb, pl, esc } from './donnees.js';
const REG = {}; let k = 0;
export const graphe = (type, o) => { const id = 'g' + (++k % 500); REG[id] = { type, ...o }; return `<div data-g="${id}" style="min-height:${o.h}px"></div>`; };
const rond = m => { const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 3, 4, 6, 8, 10].map(x => x * p).find(x => x >= m); };
export function tracer(racine = document) {
  racine.querySelectorAll('[data-g]').forEach(el => {
    const o = REG[el.dataset.g]; if (!o) return; const w = Math.max(220, el.clientWidth), h = o.h, hb = h - 22, mx = rond(Math.max(...o.v)), y = a => hb - a / mx * (hb - 10), u = o.u || nb, D = w - Math.max(44, u(mx).length * 7.5 + 12);
    const grille = [0, mx / 2, mx].map(t => `<path d="M0 ${y(t)}H${D}" stroke="var(--t)"/><text x="${w}" y="${y(t) + 4}" text-anchor="end">${u(t)}</text>`).join('');
    const tip = i => `data-tip="${esc(`<b>${u(o.v[i])}</b> ${o.lab[i]}`)}"`;
    let c; if (o.type === 'line') {
      const x = i => 6 + i * (D - 14) / (o.v.length - 1), l = (D - 14) / (o.v.length - 1);
      c = `<path d="M${o.v.map((a, i) => x(i) + ' ' + y(a)).join('L')}" fill="none" stroke="var(--e)" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${x(o.v.length - 1)}" cy="${y(o.v.at(-1))}" r="5" fill="var(--e)" stroke="var(--f)" stroke-width="2"/>
      <text x="0" y="${h - 3}">${o.bouts[0]}</text><text x="${D}" y="${h - 3}" text-anchor="end">${o.bouts[1]}</text>${o.v.map((a, i) => `<g class="pt" ${tip(i)}><rect x="${x(i) - l / 2}" y="0" width="${l}" height="${h}" fill="transparent"/><path class="m" d="M${x(i)} 4V${hb}" stroke="var(--c)"/><circle class="m" cx="${x(i)}" cy="${y(a)}" r="5" fill="var(--e)" stroke="var(--f)" stroke-width="2"/></g>`).join('')}`;
    } else {
      const p = D / o.v.length, b = Math.min(24, p - 3), saut = Math.ceil(24 / p);
      c = o.v.map((a, i) => { const x = i * p + (p - b) / 2, t = hb - y(a); return `<g class="pt" ${tip(i)}><rect x="${i * p}" y="0" width="${p}" height="${h}" fill="transparent"/>${a ? `<path class="bb" d="M${x} ${hb}v${-Math.max(0, t - 4)}q0-4 4-4h${b - 8}q4 0 4 4v${Math.max(0, t - 4)}z" fill="var(--e)"/>` : ''}${i % saut ? '' : `<text x="${i * p + p / 2}" y="${h - 3}" text-anchor="middle">${o.axe ? o.axe[i] : i + 1}</text>`}</g>`; }).join('');
    }
    el.innerHTML = `<svg class="graphe" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.nom + ' : ' + o.v.map((a, i) => `${o.lab[i]} ${u(a)}`).join(', '))}">${grille}${c}</svg>`;
  });
}
export function carteHeures(z) {
  const mx = Math.max(...z.flat()), hh = i => EN ? `${i + 10}:00` : `${i + 10} h`;
  return `<div class="carte-h" role="img" aria-label="${esc(z.map((r, j) => `${JOURS[j]} ${r.reduce((a, b) => a + b)}`).join(', '))}">${z.map((r, j) => `<span>${JOURS[j]}</span>${r.map((v, i) => `<i data-tip="${esc(`<b>${pl(v, 'séance', 'session')}</b> ${JOURS[j]} ${hh(i)}`)}" style="background:color-mix(in srgb,var(--e) ${Math.round(5 + v / mx * 88)}%,var(--f))"></i>`).join('')}`).join('')}<span></span>${z[0].map((_, i) => `<span>${i % 2 ? '' : EN ? i + 10 : `${i + 10} h`}</span>`).join('')}</div>`;
}
const bulle = () => document.querySelector('#bulle');
addEventListener('pointermove', e => {
  const t = e.target.closest?.('[data-tip]'), b = bulle(); if (!t) { b.hidden = true; return; }
  b.innerHTML = t.dataset.tip; b.hidden = false; const r = b.getBoundingClientRect();
  b.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, e.clientX - r.width / 2)) + 'px'; b.style.top = (e.clientY - r.height - 14 < 4 ? e.clientY + 18 : e.clientY - r.height - 14) + 'px';
});
addEventListener('scroll', () => { bulle().hidden = true; }, true);
