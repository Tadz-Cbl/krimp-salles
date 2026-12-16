// KrimpOS demo: the gym side of Krimp, with sample data kept in memory (a reload starts over).
import * as D from './donnees.js'; import { PRISES } from './prises.js'; import { MURS } from './murs.js'; import { QR } from './qr.js'; import { graphe, tracer, carteHeures } from './graphes.js'; import { brancher } from './contests.js';
const { T, EN, SALLE, esc, nb, eu, pc, pl, cn, sn, COUL, SECT, date, heure } = D;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.lang = EN ? 'en' : 'fr';

const E = { periode: 'semaine', blocs: D.blocs(), retires: [], vue: 'liste', couleur: '', secteur: '', tri: 'essais', choix: null, chutes: false, par: 'couleur',
  contests: D.contests(), annonces: D.annonces(), fils: D.fils(), mois: 'dec', aides: [], cat2: '', devis: [], groupe: false,
  equipe: D.equipe(), signale: D.signalements(), palette: D.palette(), edition: null, offre: 'groupe', reg: { cotes: true, classement: true, partage: true, affluence: false },
  soir: { la: 43, seances: 71, essais: 852, tops: 354, fil: [['lea.bloc', 15, '19:41'], ['tom_gr', 22, '19:39'], ['manon', 11, '19:38'], ['noah31', 14, '19:36']] } };

// ---------- pieces ----------
const I = { accueil: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', blocs: '<path d="M6 5c3-3 9-2 11 1s3 8 0 11-8 3-11 1-3-10 0-13z"/><circle class="v" cx="11" cy="11" r="1.6"/>', contests: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M12 14v4M8 20h8M7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4" fill="none"/>', annonces: '<path d="M4 10v4h3l8 5V5L7 10z"/><path d="M18 9c1 1 1 5 0 6" fill="none"/>', reseau: '<circle cx="6" cy="7" r="2.6"/><circle cx="18" cy="7" r="2.6"/><circle cx="12" cy="18" r="2.6"/><path d="M8.6 7h6.8M7.4 9.2l3.2 6.5M16.6 9.2l-3.2 6.5" fill="none"/>', fournisseurs: '<path d="M4 8h16l-1.4 12H5.4z"/><path d="M8.5 8a3.5 3.5 0 0 1 7 0" fill="none"/>', salle: '<path d="M5 20V6l7-3 7 3v14z"/><path class="v" d="M10 20v-5h4v5"/>', plus: '<path d="M5 7h14M5 12h14M5 17h14"/>', ret: '<path d="M15 5l-7 7 7 7"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>', haut: '<path d="M6 15l6-6 6 6"/>', bas: '<path d="M6 9l6 6 6-6"/>', lune: '<path d="M19 14A8 8 0 1 1 10 5a6.5 6.5 0 0 0 9 9z"/>', suite: '<path d="M9 5l7 7-7 7"/>' };
const ic = (n, t = 22) => `<svg class="ic" viewBox="0 0 24 24" style="width:${t}px;height:${t}px" aria-hidden="true">${I[n]}</svg>`;
const disc = (n, c, t = 34) => `<span class="pastis" style="width:${t}px;height:${t}px;background:${COUL[c][0]};color:${COUL[c][1]};font-size:${t * .5}px${c === 'Noir' || c === 'Blanc' ? ';box-shadow:inset 0 0 0 1px #777' : ''}">${n}</span>`;
const puce = c => `<i class="puce${c === 'Noir' || c === 'Blanc' ? ' cerne' : ''}" style="background:${COUL[c][0]}"></i>`;
const barre = (v, m) => `<div class="barre"><i style="width:${m ? Math.round(100 * v / m) : 0}%"></i></div>`;
const btn = (a, t, cl = '', plus = '') => `<button class="btn ${cl}" data-a="${a}" ${plus}>${t}</button>`;
const seg = (a, l, v) => `<div class="seg" role="group">${l.map(([k, t]) => `<button data-a="${a}:${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
const inter = (a, t, v) => `<button type="button" class="inter" role="switch" aria-checked="${v}" data-a="${a}">${t}<i></i></button>`;
const chif = (l, cl = '') => `<div class="chiffres ${cl}">${l.map(([a, b, id]) => `<div><div class="g p">${a}</div><div class="n"${id ? ` id="${id}"` : ''}>${b}</div></div>`).join('')}</div>`;
const qr = (k, t) => `<svg viewBox="-2 -2 ${QR[k][0] + 4} ${QR[k][0] + 4}" ${t ? `width="${t}" height="${t}"` : ''} style="background:#fff;border-radius:6px" role="img" aria-label="QR code"><path d="${QR[k][1]}" fill="#171717"/></svg>`;
const ch = (t, c) => `<label class="ch">${t}${c}</label>`;
const opts = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${t}</option>`).join('');
const sg = { a: () => T('À venir', 'Coming soon') };
const nomBloc = b => E.reg.cotes ? `${cn(b.c)} ${b.cote}` : `${cn(b.c)} ${b.n}`;
const bloc = n => E.blocs.find(b => b.n === +n);
const avis = b => { const [f, j, d] = b.votes, t = f + j + d; return t < 5 ? '' : f > j && f > d ? 'facile' : d > j && d > f ? 'dur' : 'juste'; };
const AVIS = { facile: T('Plus facile', 'Easier'), juste: T('Juste', 'Right'), dur: T('Plus dur', 'Harder'), '': T('Pas assez d’avis', 'Too few votes') };
const somme = (l, f) => l.reduce((a, x) => a + f(x), 0);

// ---------- dialog, toast ----------
const dlg = $('#dlg');
const feuille = (titre, corps) => { dlg.innerHTML = `<h2 id="dlg-titre">${titre}<button class="rond" data-a="fermer" aria-label="${T('Fermer', 'Close')}">${ic('croix')}</button></h2>${corps}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const fermer = () => dlg.open && dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) fermer(); });
let tToast, annuler = null;
function dire(t, defaire) { annuler = defaire || null; $('#annonceur').innerHTML = `<div><span>${t}</span>${defaire ? `<button data-a="defaire">${T('Annuler', 'Undo')}</button>` : '<span></span>'}</div>`; clearTimeout(tToast); tToast = setTimeout(() => { $('#annonceur').innerHTML = ''; annuler = null; }, defaire ? 7000 : 3500); }
const pied = (t, cl = '') => `<div class="pied">${btn('fermer', T('Annuler', 'Cancel'), '', 'type="button"')}<button class="btn plein ${cl}">${t}</button></div>`;
function telecharger(nom, lignes) {
  const c = v => /[";\n]/.test(v = String(v ?? '')) ? `"${v.replace(/"/g, '""')}"` : v, a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + lignes.map(l => l.map(c).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); dire(`${nom}`);
}

// ---------- home ----------
function aRegarder() {
  const l = [], vieux = secteurs().filter(s => s.j > 21).sort((a, b) => b.j - a.j);
  for (const b of E.blocs) if (!b.tp && b.gr >= 20) l.push([b, T(`0 top sur ${b.gr} grimpeurs`, `0 sends from ${b.gr} climbers`)]);
  for (const b of E.blocs) if (avis(b) === 'facile') l.push([b, T(`Jugé plus facile, ${b.votes[0]} sur ${somme(b.votes, x => x)}`, `Rated easier, ${b.votes[0]} of ${somme(b.votes, x => x)}`)]);
  for (const b of E.blocs) if (avis(b) === 'dur') l.push([b, T(`Jugé plus dur, ${b.votes[2]} sur ${somme(b.votes, x => x)}`, `Rated harder, ${b.votes[2]} of ${somme(b.votes, x => x)}`)]);
  return l.slice(0, 3).map(([b, t]) => `<a class="rang" href="#/blocs/${b.n}"><img class="ph" src="${b.vig || b.img}" alt="" width="52" height="60"><div><b>${nomBloc(b)}</b> <span class="g p">${sn(b.s)}</span><div>${t}</div></div><span class="x g">${ic('suite', 18)}</span></a>`).join('')
    + vieux.map(s => `<div class="rang"><div><b>${sn(s.s)}</b><div class="g p">${pl(s.j, 'jour', 'day')}, ${pl(s.l.length, 'bloc', 'problem')}</div></div><span class="x">${btn('rouvrir:' + s.s, T('Rouvrir', 'Reset'), 'petit')}</span></div>`).join('')
    + (E.signale.length ? `<a class="rang" href="#/salle"><div><b>${pl(E.signale.length, 'photo signalée', 'reported photo', 'photos signalées')}</b></div><span class="x g">${ic('suite', 18)}</span></a>` : '') || `<p class="vide">${T('Rien à signaler', 'All clear')}</p>`;
}
const secteurs = () => Object.keys(SECT).map(s => { const l = E.blocs.filter(b => b.s === s); return { s, l, j: l.length ? Math.max(...l.map(b => b.j)) : 0 }; });
const V = {};
V.accueil = () => {
  const p = D.PERIODES[E.periode], top = [...E.blocs].sort((a, b) => b.e - a.e).slice(0, 5);
  return [T('Accueil', 'Home'), seg('periode', [['semaine', T('Semaine', 'Week')], ['mois', T('Mois', 'Month')], ['saison', T('Saison', 'Season')]], E.periode) + `<a class="btn" href="#/direct">${T('Ce soir', 'Tonight')}</a>` + btn('annonce', T('Publier une annonce', 'Post news'), 'plein'),
  `<div class="tete"><div><div class="g p">${p.t}</div><div class="n gros">${nb(p.v.at(-1))}</div></div><div class="trace">${graphe('line', { v: p.v, lab: p.lab, bouts: p.bouts, h: 150, nom: p.t })}</div>${chif([[T('Séances', 'Sessions'), nb(p.seances)], [T('Séances par grimpeur', 'Sessions per climber'), (p.seances / p.v.at(-1)).toLocaleString(EN ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 })], [T('Essais', 'Attempts'), nb(p.essais)], [T('Blocs topés', 'Problems sent'), nb(p.tops)]], 'g2')}</div>
  <div class="cols"><section><h2>${T('À regarder', 'To look at')}</h2><div>${aRegarder()}</div></section>
  <div><section><h2>${T('Quand ils grimpent', 'When they climb')}<span>${p.top}</span></h2>${carteHeures(D.heures(p.seances))}</section>
  <section class="suite"><h2>${T('Les blocs les plus essayés', 'Most tried problems')}<span>${T('essais', 'attempts')}</span></h2><div>${top.map(b => `<a class="lb" href="#/blocs/${b.n}">${disc(b.n, b.c, 38)}<div>${nomBloc(b)} <span class="g p">${sn(b.s)}</span>${barre(b.e, top[0].e)}</div><b class="n">${b.e}</b></a>`).join('')}</div></section></div></div>`];
};

// ---------- problems ----------
const TRIS = { essais: [T('Les plus essayés', 'Most tried'), (a, b) => b.e - a.e], rate: [T('Les moins topés', 'Least sent'), (a, b) => a.tp / (a.gr || 1) - b.tp / (b.gr || 1) || b.gr - a.gr], age: [T('Les plus anciens', 'Oldest'), (a, b) => b.j - a.j || a.n - b.n], num: [T('Numéro', 'Number'), (a, b) => a.n - b.n] };
const listeBlocs = () => E.blocs.filter(b => (!E.couleur || b.c === E.couleur) && (!E.secteur || b.s === E.secteur)).sort(TRIS[E.tri][1]);
function chutes(b) { // where the failed attempts end, spread over the holds around the hardest move
  const m = MURS[b.n]; if (!m || b.e <= b.tp) return ''; const r = D.rng(b.n * 13), dur = 2 + Math.floor(r() * (m.length - 3)), p = m.map((_, i) => i ? Math.exp(-((i - dur) ** 2) / 1.6) + .04 * r() : .02), t = p.reduce((a, x) => a + x), mx = Math.max(...p);
  return m.map(([x, y], i) => { const v = Math.round(100 * p[i] / t), d = 22 + 40 * Math.sqrt(p[i] / mx); return v < 3 ? '' : `<span class="chute" style="left:${x}%;top:${y}%;width:${d}px;height:${d}px;font-size:${Math.max(12, d * .36)}px">${d > 34 ? pc(v) : ''}</span>`; }).join('');
}
function fiche(b) {
  if (!b) return ''; const v = somme(b.votes, x => x), mx = Math.max(1, ...b.votes), a = avis(b), falls = chutes(b);
  return `<div><button class="lien large-cache" data-a="aller:blocs" style="margin-bottom:8px">${T('Tous les blocs', 'All problems')}</button>
  <div class="photo ${E.chutes && falls ? 'entier' : ''}"><img src="${b.img}" alt="${T('Photo du bloc', 'Photo of problem')} ${b.n}">${E.chutes ? falls : ''}</div>
  ${falls ? `<div style="margin-top:10px">${seg('chutes', [['0', T('Photo', 'Photo')], ['1', T('Où ils tombent', 'Where they fall')]], E.chutes ? '1' : '0')}</div>` : ''}
  <div style="display:flex;gap:12px;align-items:center;margin:18px 0">${disc(b.n, b.c, 46)}<div><b style="font-size:19px">${nomBloc(b)}</b><div class="g p">${sn(b.s)}, ${pl(b.j, 'jour', 'day')}</div></div></div>
  ${chif([[T('Essais', 'Attempts'), nb(b.e)], ['Tops', b.tp], ['Flash', b.flash]], 's')}
  <div class="suite"><h2>${T('La cotation', 'The grade')}<span>${pl(v, T('avis', 'avis'), 'vote', 'avis')}</span></h2><div>${['facile', 'juste', 'dur'].map((k, i) => `<div class="lt fin"><span>${AVIS[k]}</span>${barre(b.votes[i], mx)}<b>${b.votes[i]}</b></div>`).join('')}</div>
  ${E.reg.cotes && (a === 'facile' || a === 'dur') ? `<div style="margin-top:12px">${btn('recoter:' + b.n, T('Changer la cotation', 'Change the grade'), 'large')}</div>` : ''}</div>
  ${v ? `<div class="suite" style="margin-top:22px"><h2>${T('Bon bloc ?', 'Good problem?')}<span>${pc(Math.round(100 * b.bon / v))} ${T('disent oui', 'say yes')}</span></h2></div>` : ''}
  <div style="margin-top:18px">${btn('demonter:' + b.n, T('Démonter ce bloc', 'Take it down'), 'large')}</div></div>`;
}
V.blocs = id => {
  const l = listeBlocs(), sel = bloc(id) || (id ? null : l[0]), ouvert = id && sel, n = E.choix?.size || 0;
  const filtres = `<select class="filtre" data-i="secteur" id="f-secteur" aria-label="${T('Secteur', 'Sector')}">${opts([['', T('Tous les secteurs', 'All sectors')], ...Object.keys(SECT).map(s => [s, sn(s)])], E.secteur)}</select><select class="filtre" data-i="tri" id="f-tri" aria-label="${T('Trier', 'Sort')}">${opts(Object.entries(TRIS).map(([k, [t]]) => [k, t]), E.tri)}</select><button class="lien d" data-a="choisir">${E.choix ? T('Terminer', 'Done') : T('Choisir', 'Select')}</button>`;
  const chips = `<div class="chips defile" role="group" aria-label="${T('Couleur', 'Colour')}"><button class="chip" data-a="couleur:" aria-pressed="${!E.couleur}">${T('Toutes', 'All')}</button>${[...new Set(E.blocs.map(b => b.c))].map(c => `<button class="chip" data-a="couleur:${c}" aria-pressed="${E.couleur === c}">${puce(c)}${cn(c)}</button>`).join('')}</div>`;
  const liste = () => `<div class="avec-fiche ${ouvert ? 'ouverte' : ''}"><section class="gauche">
    <div class="outils-liste">${chips}</div>
    <table class="liste"><thead class="hm"><tr><th style="width:70px"></th><th>${T('Bloc', 'Problem')}</th><th>${T('Secteur', 'Sector')}</th><th>${T('En place', 'Up for')}</th><th>${T('Essais', 'Attempts')}</th><th style="width:150px">${T('Topé par', 'Sent by')}</th><th>${T('Cotation', 'Grade')}</th></tr></thead><tbody>
    ${l.map(b => `<tr data-a="${E.choix ? 'cocher' : 'ouvrir'}:${b.n}" class="${!E.choix && sel === b ? 'sel' : ''}"><td style="width:70px">${E.choix ? `<input type="checkbox" tabindex="-1" ${E.choix.has(b.n) ? 'checked' : ''} aria-label="${nomBloc(b)}">` : `<img class="ph" src="${b.vig || b.img}" alt="" loading="lazy" width="48" height="60">`}</td>
      <td><button class="nom">${disc(b.n, b.c, 30)}<span>${nomBloc(b)}<span class="sm g p" style="font-weight:400">${sn(b.s)}, ${b.tp} ${T('sur', 'of')} ${b.gr}${['facile', 'dur'].includes(avis(b)) ? `, ${AVIS[avis(b)].toLowerCase()}` : ''}</span></span></button></td><td class="hm">${sn(b.s)}</td><td class="hm nw">${pl(b.j, 'jour', 'day')}</td><td class="n">${b.e}</td>
      <td class="hm"><div style="margin-bottom:6px;font-size:14.5px">${b.tp} ${T('sur', 'of')} ${b.gr}</div>${barre(b.tp, b.gr)}</td><td class="hm">${avis(b) === 'juste' ? AVIS.juste : avis(b) ? `<b>${AVIS[avis(b)]}</b>` : `<span class="g">${AVIS['']}</span>`}</td></tr>`).join('')}</tbody></table>
    ${l.length ? '' : `<p class="vide">${T('Aucun bloc', 'No problems')}</p>`}
    ${E.choix ? `<div class="barre-choix"><b>${pl(n, 'bloc', 'problem')}</b><span class="d"></span>${btn('tous', T('Tout', 'All'))}${btn('demonter-choix', T('Démonter', 'Take down'), 'plein', n ? '' : 'disabled')}</div>` : ''}</section>
    <aside class="fiche">${fiche(sel)}</aside></div>`;
  const mur = () => secteurs().map(({ s, l, j }) => `<div class="secteur"><div><b>${sn(s)}</b><div class="g p">${l.length ? pl(j, 'jour', 'day') : T('À ouvrir', 'To set')}</div></div><div class="blocs">${l.map(b => `<a href="#/blocs/${b.n}" data-tip="${esc(`<b>${nomBloc(b)}</b> ${b.tp} ${T('sur', 'of')} ${b.gr}`)}" aria-label="${nomBloc(b)}, ${b.tp} ${T('sur', 'of')} ${b.gr}">${disc(b.n, b.c, 44)}${barre(b.tp, b.gr)}</a>`).join('')}</div><div>${l.length ? btn('rouvrir:' + s, T('Rouvrir', 'Reset'), 'petit') : btn('ajouter:' + s, T('Ajouter', 'Add'), 'petit')}</div></div>`).join('');
  const equilibre = () => {
    const g = (E.par === 'couleur' ? Object.keys(COUL) : Object.keys(SECT)).map(k => [k, E.blocs.filter(b => (E.par === 'couleur' ? b.c : b.s) === k)]).filter(x => x[1].length).map(([k, l]) => ({ k, n: l.length, e: somme(l, b => b.e) / l.length, t: 100 * somme(l, b => b.tp) / Math.max(1, somme(l, b => b.gr)), d: l.filter(b => ['facile', 'dur'].includes(avis(b))).length }));
    const mn = Math.max(...g.map(x => x.n)), me = Math.max(...g.map(x => x.e)), cel = (v, m, t) => `<td><div class="entre"><b class="n" style="font-size:22px;min-width:52px">${t}</b><div style="flex:1;min-width:24px">${barre(v, m)}</div></div></td>`;
    return `<div class="outils-liste">${seg('par', [['couleur', T('Par couleur', 'By colour')], ['secteur', T('Par secteur', 'By sector')]], E.par)}</div><table><thead><tr><th></th><th>${T('Blocs', 'Problems')}</th><th>${T('Essais par bloc', 'Attempts each')}</th><th>${T('Réussite', 'Success')}</th><th class="hm">${T('Cotation à revoir', 'Grade to review')}</th></tr></thead><tbody>${g.map(x => `<tr><td><b style="display:inline-flex;gap:9px;align-items:center">${E.par === 'couleur' ? puce(x.k) + cn(x.k) : sn(x.k)}</b></td>${cel(x.n, mn, x.n)}${cel(x.e, me, nb(Math.round(x.e)))}${cel(x.t, 100, pc(Math.round(x.t)))}<td class="hm">${x.d || `<span class="g">0</span>`}</td></tr>`).join('')}</tbody></table>`;
  };
  return [T('Blocs', 'Problems'), btn('export-blocs', T('Exporter', 'Export')) + btn('ajouter:', T('Ajouter des blocs', 'Add problems'), 'plein'),
    `<div class="outils-liste haut">${seg('vue', [['liste', T('Liste', 'List')], ['mur', T('Le mur', 'The wall')], ['equilibre', T('Équilibre', 'Balance')]], ouvert ? 'liste' : E.vue)}${E.vue === 'liste' || ouvert ? `<div class="filtres ${ouvert ? 'sans' : ''}">${filtres}</div>` : ''}</div>${ouvert || E.vue === 'liste' ? liste() : E.vue === 'mur' ? `<div style="margin-top:20px">${mur()}</div>` : equilibre()}`];
};

// ---------- contests ----------
V.contests = (...a) => K.vue(...a);

// ---------- tonight ----------
V.direct = () => { const s = E.soir, star = bloc(15) || [...E.blocs].sort((a, b) => b.e - a.e)[0], z = [18, 27, 14, 36, 22, 9];
  return [`<a class="retour" href="#/accueil" aria-label="${T('Quitter', 'Exit')}">${ic('ret')}</a>${T('Ce soir', 'Tonight')}`, `<span class="g hm">${date(D.AUJ)}, ${heure(D.AUJ)}</span>` + btn('plein', T('Plein écran', 'Full screen')),
  `<div class="soir"><section class="affi">${star ? `<img src="${star.img}" alt="">` : ''}<div style="font-size:17px">${T('En train de grimper', 'Climbing now')}</div><div class="n" id="s-la" style="font-size:clamp(130px,17vw,240px);margin-top:12px">${s.la}</div>${star ? `<div style="margin-top:auto;font-size:17px">${T('Le bloc du soir', 'Problem of the night')}</div><div style="display:flex;gap:16px;align-items:center;margin-top:12px">${disc(star.n, star.c, 76)}<div><div class="n" style="font-size:46px">${nomBloc(star)}</div><div style="margin-top:6px">${T('31 essais, 6 tops', '31 attempts, 6 sends')}</div></div></div>` : ''}</section>
  <section>${chif([[T('Séances ce soir', 'Sessions tonight'), s.seances, 's-seances'], [T('Essais', 'Attempts'), nb(s.essais), 's-essais'], ['Tops', nb(s.tops), 's-tops']])}
  <div class="suite"><h2>${T('Ça grimpe ici', 'Where it happens')}<span>${T('grimpeurs depuis 18 h', 'climbers since 6 pm')}</span></h2><div>${Object.keys(SECT).map((k, i) => `<div class="lt" style="--w:110px"><b>${sn(k)}</b>${barre(z[i], 36)}<b class="n">${z[i]}</b></div>`).join('')}</div></div>
  <div class="suite"><h2>${T('Au top', 'Just sent')}</h2><div id="s-fil">${filSoir()}</div></div></section></div>`, 'nuit']; };
const filSoir = () => E.soir.fil.slice(0, 4).map(([p, n, h]) => { const b = bloc(n); return `<div class="rang">${b ? disc(b.n, b.c, 36) : ''}<b>@${p}</b><span class="g p">${b ? nomBloc(b) : ''}</span><span class="x g p">${EN ? h : h.replace(':', ' h ')}</span></div>`; }).join('');

// ---------- news ----------
const quand = a => K.periode(a.quand, a.fin);
const post = a => `<article><div class="qui"><img src="img/krimp.png" alt=""><div><b>${esc(SALLE)}</b><div class="g" style="font-size:13px">${date(a.publie, { day: 'numeric', month: 'long' })}</div></div><span class="etat d">${D.GENRES[a.genre]}</span></div><div class="tit">${esc(a.titre) || `<span class="g">${T('Titre', 'Title')}</span>`}</div>${a.quand || a.fin ? `<div style="font-weight:600;margin-top:2px">${quand(a)}</div>` : ''}${a.texte ? `<div class="txt">${esc(a.texte)}</div>` : ''}${a.img ? `<img class="ph" src="${esc(a.img)}" alt="">` : ''}${K.detail(a)}</article>`;
let brouillon = null;
const tel = () => `<div class="tel"><div class="haut">${T('Fil', 'Feed')}</div><div class="fil" id="fil">${[...(brouillon ? [brouillon] : []), ...E.annonces.filter(a => a.id !== brouillon?.id)].map(post).join('')}</div></div>`;
V.annonces = () => {
  const f = brouillon;
  const form = f && `<form data-f="annonce" class="pile" style="display:grid;gap:16px;padding-top:22px"><div class="chips" role="group">${Object.entries(D.GENRES).map(([k, t]) => `<button type="button" class="chip" data-a="genre:${k}" aria-pressed="${f.genre === k}">${t}</button>`).join('')}</div>
    ${ch(T('Titre', 'Title'), `<input name="titre" id="a-titre" maxlength="80" required autocomplete="off" data-i="br" value="${esc(f.titre)}">`)}${ch(T('Descriptif', 'Description'), `<textarea name="texte" id="a-texte" maxlength="200" rows="2" data-i="br">${esc(f.texte)}</textarea>`)}${f.genre === 'info' ? '' : `<div class="${f.genre === 'evenement' ? 'duo dates' : ''}">${f.genre === 'evenement' ? ch(T('Début', 'Start'), `<input name="quand" id="a-quand" type="datetime-local" data-i="br" value="${esc(f.quand || '')}">`) : ''}${ch(T('Fin', 'End'), `<input name="fin" id="a-fin" type="datetime-local" data-i="br" min="${esc(f.quand || '')}" value="${esc(f.fin || '')}">`)}</div>`}
    ${K.visuel(f)}${K.cles(f)}${K.rubriques(f)}
    ${f.id ? '' : inter('notif', T('Notifier les grimpeurs', 'Notify climbers'), f.notif)}<div class="pied">${btn('annonce-annuler', T('Annuler', 'Cancel'), '', 'type="button"')}<button class="btn plein">${f.id ? T('Enregistrer', 'Save') : T('Publier', 'Post')}</button></div></form>`;
  const liste = `<div style="padding-top:12px">${E.annonces.map(a => `<div class="rang" style="border-top-width:${a === E.annonces[0] ? 0 : 1}px;align-items:flex-start;padding:16px 0">${a.img ? `<img class="ph" src="${esc(a.img)}" alt="" width="64" height="64">` : ''}<div><b style="overflow-wrap:anywhere">${esc(a.titre)}</b><div class="g p">${D.GENRES[a.genre]}${a.quand || a.fin ? ', ' + quand(a) : ''}</div><div class="hm" style="margin-top:3px">${esc(a.texte)}</div></div><span class="x"><button class="lien" data-a="modifier:${a.id}">${T('Modifier', 'Edit')}</button><button class="rond" data-a="retirer-annonce:${a.id}" aria-label="${T('Retirer', 'Remove')} ${esc(a.titre)}">${ic('croix', 20)}</button></span></div>`).join('') || `<p class="vide">${T('Aucune annonce', 'No news yet')}</p>`}</div>`;
  return [f ? (f.id ? T('Modifier l’annonce', 'Edit news') : T('Nouvelle annonce', 'New post')) : T('Annonces', 'News'), f ? '' : btn('annonce', T('Publier une annonce', 'Post news'), 'plein'), `<div class="cols nu" style="grid-template-columns:${innerWidth > 1000 ? 'minmax(0,1fr) 340px' : 'minmax(0,1fr)'};padding-top:0">${f ? form : liste}<aside style="padding-top:22px"><div id="apercu">${tel()}</div></aside></div>`];
};

// ---------- network ----------
V.reseau = (onglet = 'pass', id) => {
  const lu = onglet === 'messages' && E.fils.find(x => x.id === id); if (lu) lu.neuf = false;
  const neufs = E.fils.filter(f => f.neuf).length;
  if (E.offre !== 'groupe') return [T('Réseau', 'Network') + `<span class="etat">${sg.a()}</span>`, '', `<div class="tete"><div><div class="g p">${T('Par visite avec le pass', 'Per pass visit')}</div><div class="n gros">${eu(D.PRIX_VISITE)}</div></div>${chif([[T('Salles du groupe', 'Group gyms'), 3], [T('Réserve de solidarité', 'Solidarity reserve'), eu(D.RESERVE.at(-1))], ['KrimpOS', `${eu(20)} HT`]])}</div><div class="cols" style="display:block">${btn('offre:groupe', T('Rejoindre le groupe', 'Join the group'), 'plein')}</div>`];
  const nav = `<div class="seg">${[['pass', 'Pass'], ['messages', `Messages${neufs ? ` (${neufs})` : ''}`], ['reserve', T('Réserve', 'Reserve')]].map(([k, t]) => `<a href="#/reseau/${k}"${k === onglet ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>`, titre = T('Réseau', 'Network') + `<span class="etat">${sg.a()}</span>`;
  if (onglet === 'messages') {
    const f = E.fils.find(x => x.id === id), g = f || E.fils[0];
    return [titre, nav + btn('message', T('Écrire aux salles', 'Message the gyms'), 'plein'), `<div class="msg ${f ? 'ouverte' : ''}"><div class="fils">${E.fils.map(x => `<a href="#/reseau/messages/${x.id}" ${x === g ? 'aria-current="true"' : ''}><div><b>${x.neuf ? '<i class="point" style="margin-right:7px"></i>' : ''}${esc(x.objet)}</b></div><div class="g p">${esc(x.salle)}, ${x.msgs.at(-1)[2]}</div></a>`).join('')}</div>
      <div class="conv"><div><a class="lien large-cache" href="#/reseau/messages">${T('Tous les messages', 'All messages')}</a><h2 style="font-size:19px">${esc(g.objet)}</h2></div>${g.msgs.map(([q, t, h]) => `<div class="m"><b>${esc(q)}</b> <span class="g p">${h}</span><p>${esc(t)}</p></div>`).join('')}<form data-f="repondre:${g.id}"><textarea name="t" required maxlength="600" aria-label="${T('Répondre', 'Reply')}" placeholder="${T('Répondre', 'Reply')}"></textarea><button class="btn">${T('Envoyer', 'Send')}</button></form></div></div>`];
  }
  if (onglet === 'reserve') return [titre, nav + btn('aide', T('Demander une aide', 'Ask for support'), 'plein'), `<div class="tete"><div><div class="g p">${T('Réserve de solidarité', 'Solidarity reserve')}</div><div class="n gros">${eu(D.RESERVE.at(-1))}</div></div><div class="trace">${graphe('line', { v: D.RESERVE, lab: T(['Septembre', 'Octobre', 'Novembre', 'Décembre'], ['September', 'October', 'November', 'December']), bouts: [T('Sept.', 'Sept'), T('Déc.', 'Dec')], h: 150, nom: T('Réserve', 'Reserve'), u: eu })}</div></div>
    <div class="cols" style="display:block"><h2>${T('Mes demandes', 'My requests')}</h2><div>${E.aides.map(a => `<div class="rang"><div><b>${esc(a.motif)}</b><div class="g p">${eu(a.montant)} ${T('par mois', 'a month')}, ${a.duree} ${T('mois', a.duree > 1 ? 'months' : 'month')}</div></div><span class="x"><span class="etat">${T('Envoyée', 'Sent')}</span></span></div>`).join('') || `<p class="g">${T('Aucune demande', 'No requests')}</p>`}</div></div>`];
  const p = D.PASS[E.mois], s = somme(p.v, x => x);
  return [titre, nav, `<div class="tete"><div><div class="g p">${p.t}</div><div class="n gros">${eu(s * D.PRIX_VISITE)}</div></div>${chif([[T('Visites avec le pass', 'Pass visits'), s], [T('Par visite', 'Per visit'), eu(D.PRIX_VISITE)], [p.l, p.d]])}</div>
    <div class="cols"><section><h2>${T('Visites par jour', 'Visits per day')}${seg('mois', [['nov', T('Novembre', 'November')], ['dec', T('Décembre', 'December')]], E.mois)}</h2>${graphe('bars', { v: p.v, lab: p.v.map((_, i) => T(`le ${i + 1} ${p.m}`, `${i + 1} ${p.m}`)), h: 210, nom: T('Visites par jour', 'Visits per day') })}</section>
    <section><h2>${T('Leur salle habituelle', 'Their usual gym')}<span>${T('visites en décembre', 'visits in December')}</span></h2><div>${D.ORIGINE.map(([a, v]) => `<div class="lt" style="--w:min(200px,42%)"><span>${a}</span>${barre(v, 61)}<b class="n">${v}</b></div>`).join('')}</div></section></div>`];
};

// ---------- suppliers ----------
const visuel = p => p.forme === 'tapis' ? `<svg viewBox="0 0 240 120" width="220"><path d="M20 70l100-40 100 40-100 40z" fill="#3E4A57"/><path d="M20 70v14l100 40v-14zM220 70v14l-100 40v-14z" fill="#2B343D"/></svg>` : p.forme === 'vis' ? Array.from({ length: 7 }, (_, i) => `<svg viewBox="0 0 24 80" width="22" style="transform:rotate(${[8, -14, 24, -4, 16, -22, 3][i]}deg)"><path d="M4 2h16l-5 9H9z" fill="#8A8F94"/><path d="M9.5 11h5v54L12 78 9.500 65z" fill="#A9AEB3"/><path d="M8 24l8-4M8 33l8-4M8 42l8-4M8 51l8-4M8 60l8-4" stroke="#6B7075" stroke-width="2"/></svg>`).join('')
  : Array.from({ length: 5 }, (_, i) => { const t = [104, 76, 88, 62, 74][i], l = PRISES[p.forme]; return `<svg viewBox="-4 -4 108 108" width="${t}" height="${t}" style="transform:rotate(${[0, 38, -24, 70, 12][i]}deg)"><path d="${l[i % l.length]}" fill="${COUL[p.c][0]}" stroke="${COUL[p.c][0]}" stroke-width="4" stroke-linejoin="round"/></svg>`; }).join('');
V.fournisseurs = () => {
  const besoin = secteurs().filter(s => s.j > 14).sort((a, b) => b.j - a.j).slice(0, 3), n = E.groupe ? 4 : 3;
  return [T('Fournisseurs', 'Suppliers') + `<span class="etat">${sg.a()}</span>`, btn('demandes', `${T('Demandes envoyées', 'Sent requests')}${E.devis.length ? ` (${E.devis.length})` : ''}`), `<div class="outils-liste"><div class="chips defile" role="group"><button class="chip" data-a="cat2:" aria-pressed="${!E.cat2}">${T('Tous', 'All')}</button>${Object.entries(D.CATS).map(([k, t]) => `<button class="chip" data-a="cat2:${k}" aria-pressed="${E.cat2 === k}">${t}</button>`).join('')}</div></div>
  <div class="cols nu" style="grid-template-columns:${innerWidth > 1000 ? 'minmax(0,1fr) 290px' : 'minmax(0,1fr)'};gap:44px;padding-top:10px"><div class="prods">${D.PRODUITS.filter(p => !E.cat2 || p.cat === E.cat2).map(p => `<article><div class="visu" aria-hidden="true">${visuel(p)}</div><div class="entre" style="margin-top:13px;align-items:baseline"><b style="font-size:16.5px">${p.nom}</b><b class="nw">${p.prix}</b></div><div class="entre" style="margin-top:7px"><span class="g p">${p.par}<br>${T('Compte vérifié', 'Verified account')}</span>${E.devis.some(d => d.id === p.id) ? `<span class="etat">${T('Demande envoyée', 'Request sent')}</span>` : btn('devis:' + p.id, T('Demander un devis', 'Ask for a quote'), 'petit')}</div></article>`).join('')}</div>
  <aside><section><h2>${T('Vos murs en ont besoin', 'What your walls need')}</h2><div>${besoin.map(s => `<div class="rang"><div><b>${sn(s.s)}</b> <span class="g p">${pl(s.j, 'jour', 'day')}</span><div>${pl(s.l.length, 'bloc', 'problem')} ${T('à rouvrir', 'to reset')}</div></div></div>`).join('')}</div></section>
  <section class="suite"><h2>${T('Achat groupé', 'Group order')}<span>${n - 1} ${T('salles', 'gyms')}</span></h2><div class="rang" style="display:block"><b>${T('Macros de dalle', 'Slab macros')}</b><div class="g p" style="margin:3px 0 12px">${T('Salle Nord, Salle du Canal', 'North gym, Canal gym')}${E.groupe ? T(', vous', ', you') : ''}</div>${barre(n, 5)}<div style="margin:8px 0 16px;font-size:14.5px">${n} ${T('jeux sur 5 pour la remise', 'of 5 sets to get the discount')}</div>${btn('groupe', E.groupe ? T('Se retirer', 'Leave') : T('Rejoindre', 'Join in'), E.groupe ? 'large' : 'large plein')}</div></section></aside></div>`];
};

// ---------- the gym ----------
const CODE = 'KRMP-7Q2D';
V.salle = () => {
  const p = E.edition || E.palette, reste = Object.keys(COUL).filter(c => !p.some(x => x.c === c));
  const coul = E.edition ? `<div>${p.map((x, i) => `<div class="rang" style="gap:8px"><span style="display:flex;gap:10px;align-items:center;flex:1">${puce(x.c)}${cn(x.c)}</span>${x.mystere ? '' : `<input style="width:72px;min-height:40px" maxlength="6" value="${esc(x.cote)}" data-i="cote" data-k="${i}" aria-label="${T('Cotation', 'Grade')} ${cn(x.c)}">`}<button class="chip" data-a="mystere:${i}" aria-pressed="${x.mystere}">${T('Mystère', 'Mystery')}</button><button class="rond" data-a="monter:${i}" ${i ? '' : 'disabled style="opacity:.3"'} aria-label="${T('Plus facile', 'Easier')}">${ic('haut', 20)}</button><button class="rond" data-a="enlever:${i}" aria-label="${T('Retirer', 'Remove')} ${cn(x.c)}">${ic('croix', 20)}</button></div>`).join('')}<div class="chips" style="margin:14px 0">${reste.map(c => `<button class="chip" data-a="couleur-plus:${c}">${puce(c)}${cn(c)}</button>`).join('')}</div><div class="pied">${btn('palette-non', T('Annuler', 'Cancel'))}${btn('palette-oui', T('Enregistrer', 'Save'), 'plein')}</div></div>`
    : `<div>${p.map(x => `<div class="rang" style="min-height:46px;padding:6px 0">${puce(x.c)}${cn(x.c)}<span class="x g">${x.mystere ? T('mystère', 'mystery') : E.reg.cotes ? esc(x.cote) : ''}</span></div>`).join('')}</div>`;
  const offre = (k, t, prix, l) => `<button class="offre" data-a="offre:${k}" aria-pressed="${E.offre === k}"><div class="entre"><b style="font-size:17px">${t}</b><span class="nw"><span class="n">${eu(prix)}</span> <span class="g p">${T('HT par mois', 'a month, excl. VAT')}</span></span></div><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></button>`;
  return [esc(SALLE), btn('affiche:', T('Affiche à imprimer', 'Poster to print'), 'plein'), `<div class="cols nu"><div><section><h2>${T('Code de la salle', 'Gym code')}</h2><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">${qr('site', 120)}<div><div class="n code">${CODE}</div><div style="display:flex;gap:18px;margin-top:10px"><button class="lien" data-a="copier:code">${T('Copier le code', 'Copy the code')}</button><button class="lien" data-a="copier:lien">${T('Copier le lien', 'Copy the link')}</button></div></div></div></section>
   <section class="suite"><h2>${T('Équipe', 'Team')}</h2><div>${E.equipe.map((m, i) => `<div class="rang"><b>@${m.p}</b><span class="g p">${m.r === 'ouvreur' ? T('Ouvreur', 'Setter') : T('Demande', 'Request')}</span><span class="x">${m.r === 'ouvreur' ? `<button class="lien" data-a="equipe-non:${i}">${T('Retirer', 'Remove')}</button>` : btn('equipe-non:' + i, T('Refuser', 'Decline'), 'petit') + btn('equipe-oui:' + i, T('Accepter', 'Accept'), 'petit')}</span></div>`).join('')}</div></section>
   ${E.signale.length ? `<section class="suite"><h2>${T('Photos signalées', 'Reported photos')}</h2><div>${E.signale.map(s => { const b = bloc(s.n); return `<div class="rang">${b ? `<img class="ph" src="${b.vig || b.img}" alt="" width="46" height="58">` : ''}<div><b>${b ? nomBloc(b) : s.n}</b><div class="g p">${s.t}, ${pl(s.q, 'signalement', 'report')}</div></div><span class="x">${btn('signal-garder:' + s.id, T('Garder', 'Keep'), 'petit')}${btn('signal-retirer:' + s.id, T('Retirer', 'Remove'), 'petit')}</span></div>`; }).join('')}</div></section>` : ''}
   <section class="suite"><h2>${T('Réglages', 'Settings')}</h2><div>${[['cotes', T('Cotations chiffrées', 'Number grades')], ['classement', T('Classement du mois', 'Monthly ranking')], ['partage', T('Montrer nos blocs aux autres salles', 'Show our problems to other gyms')], ['affluence', T('Montrer l’affluence en direct', 'Show how busy we are, live')]].map(([k, t]) => inter('reg:' + k, t, E.reg[k])).join('')}</div></section></div>
   <div><section><h2>${T('Abonnement', 'Subscription')}</h2><div>${offre('groupe', T('Salle du groupe', 'Group gym'), 20, [T('Tout KrimpOS, contests inclus', 'All of KrimpOS, comps included'), T('Visites du pass payées', 'Paid pass visits'), T('Réserve de solidarité', 'Solidarity reserve')])}${offre('hors', T('Salle hors groupe', 'Independent gym'), 49, [T('Tout KrimpOS, contests inclus', 'All of KrimpOS, comps included')])}</div></section>
   <section class="suite"><h2>${T('Couleurs', 'Colours')}${E.edition ? '' : `<button class="lien" data-a="palette">${T('Modifier', 'Edit')}</button>`}</h2>${coul}</section></div></div>`];
};

// ---------- shell and routes ----------
const MENU = [['accueil', T('Accueil', 'Home')], ['blocs', T('Blocs', 'Problems')], ['contests', 'Contests'], ['annonces', T('Annonces', 'News')], ['reseau', T('Réseau', 'Network')], ['fournisseurs', T('Fournisseurs', 'Suppliers')], ['salle', T('Ma salle', 'My gym')]];
if (EN) MENU[2][1] = 'Comps';
const route = () => (location.hash.replace(/^#\/?/, '') || 'accueil').split('/').map(decodeURIComponent);
let avant = ''; history.scrollRestoration = 'manual';
function afficher() {
  const [r, ...a] = route(), v = V[r] ? r : 'accueil'; if (v !== 'annonces') brouillon = null; if (v !== 'blocs') E.choix = null; if (v !== 'salle') E.edition = null;
  const [titre, actions, corps, nuit] = V[v](...a), neufs = E.offre === 'groupe' ? E.fils.filter(f => f.neuf).length : 0, foc = document.activeElement?.id, meme = avant === location.hash;
  document.body.className = nuit ? 'tv' : ''; document.title = `${titre.replace(/<[^>]*>/g, '')}, KrimpOS`;
  $('#app').innerHTML = `<nav aria-label="${T('Menu', 'Menu')}"><a class="logo second" href="#/accueil" aria-label="Krimp"><img src="img/krimp.png" alt=""><span class="n">krimp</span></a>${MENU.map(([k, t], i) => `<a href="#/${k}" class="${i > 3 ? 'second' : ''}"${k === v ? ' aria-current="page"' : ''}>${ic(k)}${t}${k === 'reseau' && neufs ? `<i class="pastille" style="font-style:normal">${neufs}</i>` : ''}</a>`).join('')}<button class="plus" data-a="menu"${['reseau', 'fournisseurs', 'salle'].includes(v) ? ' aria-current="page"' : ''}>${ic('plus')}${T('Plus', 'More')}${neufs ? `<i class="pastille" style="font-style:normal">${neufs}</i>` : ''}</button>
    <div class="bas"><p class="demo">${T('Démo, données d’exemple', 'Demo, sample data')}</p><b>${esc(SALLE)}</b><span class="g p">${E.offre === 'groupe' ? T('Salle du groupe Krimp', 'Krimp group gym') : T('Salle hors groupe', 'Independent gym')}</span><div class="outils"><button class="rond" data-a="langue" aria-label="${T('English', 'Français')}">${EN ? 'FR' : 'EN'}</button><button class="rond" data-a="theme" aria-label="${T('Clair ou sombre', 'Light or dark')}">${ic('lune', 20)}</button></div></div></nav>
    <main class="${nuit || ''}"><header><h1 tabindex="-1">${titre}<span class="etat marque">${T('Démo', 'Demo')}</span></h1>${actions}</header>${corps}</main>`;
  tracer(); if (!meme) { scrollTo(0, 0); if (avant) $('h1').focus({ preventScroll: true }); } else if (foc) document.getElementById(foc)?.focus({ preventScroll: true });
  avant = location.hash;
}
const aller = h => { if (location.hash === '#/' + h) afficher(); else location.hash = '#/' + h; };
const copier = async t => { try { await navigator.clipboard.writeText(t); dire(T('Copié', 'Copied')); } catch { dire(esc(t)); } };
const base = () => location.href.split('#')[0];

// ---------- actions ----------
function demonter(ns) {
  const partis = E.blocs.filter(b => ns.includes(b.n)), copie = E.blocs; E.blocs = E.blocs.filter(b => !ns.includes(b.n)); E.retires.push(...partis.map(b => ({ ...b, retire: '2026-12-17' }))); E.choix = null;
  aller('blocs'); dire(`${pl(partis.length, 'bloc démonté', 'problem taken down', 'blocs démontés', 'problems taken down')}`, () => { E.blocs = copie; E.retires = E.retires.filter(b => !ns.includes(b.n)); afficher(); });
}
let photos = [];
function feuilleAjout(s) {
  photos = []; const c = E.palette[0].c;
  feuille(T('Ajouter des blocs', 'Add problems'), `<form data-f="blocs"><label class="btn large">${T('Choisir les photos', 'Choose photos')}<input type="file" accept="image/*" multiple data-i="photos" hidden></label><div class="vignettes" id="vignettes" hidden></div>
  <div class="chips" role="group" aria-label="${T('Couleur', 'Colour')}">${E.palette.map(x => `<button type="button" class="chip" data-a="coul-ajout:${x.c}" aria-pressed="${x.c === c}">${puce(x.c)}${cn(x.c)}</button>`).join('')}</div><input type="hidden" name="c" value="${c}">
  <div class="duo">${ch(T('Secteur', 'Sector'), `<select name="s">${opts(Object.keys(SECT).map(k => [k, sn(k)]), s)}</select>`)}${ch(T('Nombre de blocs', 'Number of problems'), '<input name="n" type="number" inputmode="numeric" min="1" max="30" value="1" required>')}</div>
  ${E.reg.cotes ? ch(T('Cotation', 'Grade'), `<input name="cote" maxlength="5" value="${esc(E.palette[0].cote)}">`) : ''}${pied(T('Ajouter', 'Add'))}</form>`);
}
const affiche = (t, sous, k, inscription, img) => feuille(T('Affiche', 'Poster'), `<div class="affiche">${img ? `<img src="${esc(img)}" alt="">` : ''}<div class="n">${t}</div><div style="margin-top:10px;font-size:18px">${sous}</div>${qr(k)}<div style="font-size:17px">${inscription ? T('Scanne pour t’inscrire', 'Scan to sign up') : T('Scanne, note tes blocs', 'Scan, log your problems')}</div>${!inscription ? `<div class="n" style="font-size:34px;margin-top:14px">${CODE}</div>` : ''}<div style="margin-top:22px;font-weight:650">krimp</div></div><div class="pied" style="margin-top:18px">${btn('imprimer', T('Imprimer', 'Print'), 'plein')}</div>`);
const nouvelle = o => { brouillon = { id: 0, genre: 'info', titre: '', texte: '', quand: '', img: '', fin: '', cles: [], rub: [], publie: D.AUJ, notif: true, ...structuredClone(o || {}) }; E.ap.a0 = ''; aller('annonces'); $('#a-titre')?.focus(); };
const ouvrirRouvrir = s => { const l = E.blocs.filter(b => b.s === s); feuille(`${T('Rouvrir', 'Reset')}${T(' : ', ': ')}${sn(s)}`, `<form data-f="rouvrir:${s}"><div style="display:flex;gap:8px;flex-wrap:wrap">${l.map(b => disc(b.n, b.c, 38)).join('')}</div><label style="display:flex;gap:12px;align-items:center;min-height:44px"><input type="checkbox" name="annonce" checked>${T('Préparer une annonce', 'Draft a post')}</label>${pied(`${T('Démonter', 'Take down')} ${pl(l.length, 'bloc', 'problem')}`)}</form>`); };

const A = {
  fermer, defaire() { const f = annuler; $('#annonceur').innerHTML = ''; annuler = null; f?.(); }, aller,
  periode(k) { E.periode = k; afficher(); }, vue(k) { E.vue = k; E.choix = null; aller('blocs'); }, couleur(c) { E.couleur = c; aller('blocs'); }, par(k) { E.par = k; afficher(); }, chutes(v) { E.chutes = v === '1'; afficher(); }, mois(m) { E.mois = m; afficher(); }, cat2(c) { E.cat2 = c; afficher(); },
  ouvrir(n) { const y = scrollY; aller('blocs/' + n); if (innerWidth > 1180) setTimeout(() => scrollTo(0, y)); }, choisir() { E.choix = E.choix ? null : new Set(); aller('blocs'); }, cocher(n) { n = +n; E.choix.has(n) ? E.choix.delete(n) : E.choix.add(n); afficher(); }, tous() { const l = listeBlocs(); E.choix = E.choix.size === l.length ? new Set() : new Set(l.map(b => b.n)); afficher(); },
  demonter(n) { demonter([+n]); }, 'demonter-choix'() { demonter([...E.choix]); }, rouvrir: ouvrirRouvrir, ajouter(s) { feuilleAjout(s); },
  'coul-ajout'(c) { $$('[data-a^="coul-ajout"]', dlg).forEach(b => b.setAttribute('aria-pressed', b.dataset.a.endsWith(':' + c))); $('[name=c]', dlg).value = c; const g = $('[name=cote]', dlg); if (g) g.value = E.palette.find(x => x.c === c).cote; },
  recoter(n) { const b = bloc(n), toutes = Object.values(D.COTES).flat(); feuille(`${cn(b.c)} ${b.n}`, `<form data-f="recoter:${n}">${ch(T('Cotation', 'Grade'), `<select name="cote">${opts([...new Set([b.cote, ...toutes])].sort().map(c => [c, c]), b.cote)}</select>`)}${pied(T('Enregistrer', 'Save'))}</form>`); },
  'export-blocs'() { telecharger(T('krimp-blocs.csv', 'krimp-problems.csv'), [T(['numéro', 'couleur', 'cotation', 'secteur', 'jours en place', 'grimpeurs', 'tops', 'flashs', 'essais', 'plus facile', 'juste', 'plus dur', 'bon bloc', 'retiré le'], ['number', 'colour', 'grade', 'sector', 'days up', 'climbers', 'sends', 'flashes', 'attempts', 'easier', 'right', 'harder', 'good problem', 'taken down']), ...[...E.blocs, ...E.retires].map(b => [b.n, cn(b.c), b.cote, sn(b.s), b.j, b.gr, b.tp, b.flash, b.e, ...b.votes, b.bon, b.retire])]); },
  plein() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); },
  annonce() { nouvelle(); }, genre(g) { brouillon.genre = g; if (g !== 'evenement') brouillon.quand = ''; if (g === 'info') brouillon.fin = ''; afficher(); }, notif() { brouillon.notif = !brouillon.notif; afficher(); }, 'annonce-annuler'() { brouillon = null; afficher(); }, modifier(id) { nouvelle({ ...E.annonces.find(a => a.id === +id) }); },
  'retirer-annonce'(id) { const i = E.annonces.findIndex(a => a.id === +id), [a] = E.annonces.splice(i, 1); afficher(); dire(T('Annonce retirée', 'Post removed'), () => { E.annonces.splice(i, 0, a); afficher(); }); },
  message() { feuille(T('Écrire aux salles', 'Message the gyms'), `<form data-f="message">${ch(T('Objet', 'Subject'), '<input name="objet" required maxlength="80" autocomplete="off">')}${ch('Message', '<textarea name="t" required maxlength="600"></textarea>')}${pied(T('Envoyer', 'Send'))}</form>`); },
  aide() { feuille(T('Demander une aide', 'Ask for support'), `<form data-f="aide">${ch(T('Motif', 'Reason'), `<select name="motif">${opts(T(['Sinistre', 'Travaux', 'Baisse d’activité', 'Autre'], ['Damage', 'Building work', 'Fewer visits', 'Other']).map(x => [x, x]))}</select>`)}<div class="duo">${ch(T('Montant par mois, en €', 'Amount a month, in €'), '<input name="montant" type="number" inputmode="numeric" min="50" max="5000" step="50" value="500" required>')}${ch(T('Nombre de mois', 'Number of months'), '<input name="duree" type="number" inputmode="numeric" min="1" max="6" value="3" required>')}</div>${ch(T('La situation', 'What happened'), '<textarea name="t" maxlength="600"></textarea>')}${pied(T('Envoyer', 'Send'))}</form>`); },
  devis(id) { const p = D.PRODUITS.find(x => x.id === id); feuille(T('Demander un devis', 'Ask for a quote'), `<form data-f="devis:${id}"><div><b>${p.nom}</b><div class="g p">${p.par}, ${p.prix}</div></div>${ch(T('Quantité', 'Quantity'), '<input name="q" type="number" inputmode="numeric" min="1" value="1" required>')}${ch('Message', '<textarea name="t" maxlength="600"></textarea>')}${pied(T('Envoyer', 'Send'))}</form>`); },
  demandes() { feuille(T('Demandes envoyées', 'Sent requests'), E.devis.length ? `<div>${E.devis.map(d => `<div class="rang"><div><b>${d.nom}</b><div class="g p">${d.par}, ${T('quantité', 'quantity')} ${d.q}</div></div><span class="x"><span class="etat">${T('En attente', 'Pending')}</span></span></div>`).join('')}</div>` : `<p class="g">${T('Aucune demande', 'No requests')}</p>`); },
  groupe() { E.groupe = !E.groupe; afficher(); },
  reg(k) { E.reg[k] = !E.reg[k]; afficher(); }, offre(k) { E.offre = k; afficher(); dire(k === 'groupe' ? T('Salle du groupe', 'Group gym') : T('Salle hors groupe', 'Independent gym')); }, copier(k) { copier(k === 'code' ? CODE : base() + (k.startsWith('contest/') ? '#/contests/' + k.slice(8) : '')); }, affiche(id) { const c = K.contest(id); c ? affiche(esc(c.nom), K.periode(c.debut, c.fin), c.id === 'jeudi' ? 'tv' : 'site', true, c.img) : affiche(esc(SALLE), T('Nos blocs sont sur Krimp', 'Our problems are on Krimp'), 'site'); }, imprimer() { print(); },
  'equipe-oui'(i) { const m = E.equipe[i]; m.r = 'ouvreur'; afficher(); dire(`@${m.p} ${T('est ouvreur', 'is a setter')}`); }, 'equipe-non'(i) { const [m] = E.equipe.splice(+i, 1); afficher(); dire(`@${m.p} ${m.r === 'ouvreur' ? T('retiré', 'removed') : T('refusé', 'declined')}`, () => { E.equipe.splice(+i, 0, m); afficher(); }); },
  'signal-garder'(id) { E.signale = E.signale.filter(s => s.id !== +id); afficher(); dire(T('Photo gardée', 'Photo kept')); }, 'signal-retirer'(id) { const s = E.signale.find(x => x.id === +id), l = E.signale, b = E.blocs; E.signale = l.filter(x => x !== s); E.blocs = b.filter(x => x.n !== s.n); afficher(); dire(T('Bloc et photo retirés', 'Problem and photo removed'), () => { E.signale = l; E.blocs = b; afficher(); }); },
  palette() { E.edition = E.palette.map(x => ({ ...x })); afficher(); }, 'palette-non'() { E.edition = null; afficher(); }, 'palette-oui'() { E.palette = E.edition; E.edition = null; afficher(); dire(T('Couleurs enregistrées', 'Colours saved')); }, mystere(i) { E.edition[i].mystere = !E.edition[i].mystere; afficher(); }, monter(i) { i = +i; const p = E.edition; [p[i - 1], p[i]] = [p[i], p[i - 1]]; afficher(); }, enlever(i) { if (E.edition.length > 1) E.edition.splice(+i, 1); afficher(); }, 'couleur-plus'(c) { E.edition.push({ c, cote: '', mystere: false }); afficher(); },
  menu() { feuille(esc(SALLE), `<div>${MENU.slice(4).map(([k, t]) => `<a class="rang" href="#/${k}">${ic(k)}<b>${t}</b><span class="x g">${ic('suite', 18)}</span></a>`).join('')}<button class="rang" data-a="langue"><b>${T('English', 'Français')}</b></button><button class="rang" data-a="theme"><b>${T('Clair ou sombre', 'Light or dark')}</b></button></div><p class="g p" style="margin-top:14px">${T('Démo, données d’exemple', 'Demo, sample data')}</p>`); },
  langue() { try { localStorage.setItem('ks-langue', EN ? 'fr' : 'en'); } catch { } const u = new URL(location.href); u.searchParams.set('l', EN ? 'fr' : 'en'); location.href = u.href; },
  theme() { const r = document.documentElement, t = r.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'sombre' : 'clair'); r.dataset.theme = t === 'sombre' ? 'clair' : 'sombre'; try { localStorage.setItem('ks-theme', r.dataset.theme); } catch { } } };
const F = {
  blocs(f) { const n0 = Math.max(0, ...[...E.blocs, ...E.retires].map(b => b.n)), n = Math.min(30, +f.n), l = Array.from({ length: n }, (_, i) => ({ n: n0 + 1 + i, c: f.c, s: f.s, j: 0, gr: 0, tp: 0, e: 0, votes: [0, 0, 0], bon: 0, flash: 0, cote: f.cote || D.COTES[f.c]?.[0] || '', img: photos[i] || E.blocs.find(b => b.c === f.c)?.img || 'img/murs/4.jpg' })); E.blocs = [...E.blocs, ...l]; Object.assign(E, { couleur: '', secteur: '', tri: 'essais', vue: 'liste' }); aller('blocs/' + l[0].n); dire(pl(n, 'bloc ajouté', 'problem added', 'blocs ajoutés', 'problems added')); },
  recoter(f, n) { const b = bloc(n); b.cote = f.cote; b.votes = [0, 0, 0]; b.bon = 0; afficher(); dire(`${nomBloc(b)}`); },
  rouvrir(f, s) { const ns = E.blocs.filter(b => b.s === s).map(b => b.n); if (!f.annonce) return demonter(ns); demonter(ns); nouvelle({ titre: T(`On rouvre : ${sn(s)}`, `Resetting: ${sn(s)}`), texte: T('De nouveaux blocs arrivent cette semaine.', 'New problems are coming this week.') }); },
  annonce(f) { const a = { ...brouillon, ...f, quand: f.quand || '', fin: f.fin || '', cles: brouillon.cles.filter(x => x.t || x.d), rub: brouillon.rub.filter(x => x.t || x.x) }; if (a.id) E.annonces = E.annonces.map(x => x.id === a.id ? a : x); else { a.id = Date.now(); E.annonces.unshift(a); } const neuf = !brouillon.id; brouillon = null; afficher(); dire(neuf ? T('Annonce publiée', 'Posted') : T('Annonce modifiée', 'Post updated')); },
  repondre(f, id) { const x = E.fils.find(y => y.id === id); x.neuf = false; x.msgs.push([SALLE, f.t, T('à l’instant', 'just now')]); aller('reseau/messages/' + id); },
  message(f) { const id = 'm' + Date.now().toString(36); E.fils.unshift({ id, salle: SALLE, objet: f.objet, neuf: false, msgs: [[SALLE, f.t, T('à l’instant', 'just now')]] }); aller('reseau/messages/' + id); dire(T('Message envoyé', 'Message sent')); },
  aide(f) { E.aides.unshift({ motif: f.motif, montant: +f.montant, duree: +f.duree }); aller('reseau/reserve'); dire(T('Demande envoyée', 'Request sent')); },
  devis(f, id) { E.devis.push({ ...D.PRODUITS.find(p => p.id === id), q: +f.q }); afficher(); dire(T('Demande envoyée', 'Request sent')); } };
const CH = {
  secteur(el) { E.secteur = el.value; aller('blocs'); }, tri(el) { E.tri = el.value; aller('blocs'); }, cote(el) { E.edition[+el.dataset.k].cote = el.value; },
  br(el) { brouillon[el.name] = el.value; if (el.name === 'quand') $('#a-fin').min = el.value; $('#fil article').outerHTML = post(brouillon); },
  photos(el) { photos = [...el.files].slice(0, 30).map(f => URL.createObjectURL(f)); const v = $('#vignettes'); v.hidden = !photos.length; v.innerHTML = photos.map(u => `<img class="ph" src="${u}" alt="">`).join(''); if (photos.length) $('[name=n]', dlg).value = photos.length; } };
const K = brancher({ E, $, ic, disc, puce, barre, btn, seg, inter, chif, qr, ch, opts, somme, feuille, fermer, ouvert: () => dlg.open, pied, telecharger, dire, afficher, aller, nouvelle, brouillon: () => brouillon, route, post });
Object.assign(A, K.A); Object.assign(F, K.F); Object.assign(CH, K.CH);
addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) { if (e.target.closest('dialog a[href]')) fermer(); return; } if (el.disabled) return; const i = el.dataset.a.indexOf(':'), k = i < 0 ? el.dataset.a : el.dataset.a.slice(0, i); A[k]?.(i < 0 ? undefined : el.dataset.a.slice(i + 1)); });
addEventListener('submit', e => { const el = e.target.closest('[data-f]'); if (!el) return; e.preventDefault(); const [k, x] = el.dataset.f.split(':'), d = Object.fromEntries([...new FormData(el)].map(([a, b]) => [a, typeof b === 'string' ? b.trim() : b])); fermer(); F[k](d, x); });
addEventListener('input', e => { const k = e.target.dataset?.i; if (k) CH[k](e.target); });
addEventListener('hashchange', () => { fermer(); afficher(); });
let tr, lg = innerWidth; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (innerWidth === lg) return; lg = innerWidth; /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) ? tracer() : afficher(); }, 150); });

// ---------- live ----------
const alea = l => l[Math.floor(Math.random() * l.length)], mettre = (id, t) => { const x = document.getElementById(id); if (x) x.textContent = t; };
let sec = 0;
setInterval(() => {
  sec++; const [r, id, sous] = route();
  K.tic(sec, r, id, sous);
  if (r === 'direct' && sec % 4 === 0) {
    const s = E.soir; s.essais += 1 + Math.floor(Math.random() * 4); if (Math.random() < .3) { s.la = Math.max(38, Math.min(49, s.la + alea([-1, 1]))); if (s.la > 43 && Math.random() < .5) s.seances++; }
    if (Math.random() < .6 && E.blocs.length) { s.tops++; s.fil.unshift([alea(['lea.bloc', 'tom_gr', 'manon', 'noah31', 'zoe.v', 'hugo_c', 'ines.b']), alea(E.blocs.filter(b => b.tp > 5).concat(E.blocs[0])).n, '19:42']); s.fil.length = 6; $('#s-fil').innerHTML = filSoir(); }
    mettre('s-la', s.la); mettre('s-essais', nb(s.essais)); mettre('s-tops', nb(s.tops)); mettre('s-seances', s.seances);
  }
}, 1000);
afficher();
