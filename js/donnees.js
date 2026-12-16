// Sample data. Every number on screen comes from here, so screens agree with each other. Nothing is real.
export const AUJ = new Date(2026, 11, 17, 19, 42);
const q = new URLSearchParams(location.search), lu = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const EN = (q.get('l') || lu('ks-langue') || 'fr') === 'en';
export const T = (f, e) => EN ? e : f;
export const SALLE = (q.get('salle') || '').slice(0, 40).trim() || T('Votre salle', 'Your gym');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const nb = n => Number(n).toLocaleString(EN ? 'en-GB' : 'fr-FR').replace(/ /g, ' ');
export const eu = n => EN ? '€' + nb(n) : nb(n) + ' €';
export const pc = n => EN ? n + '%' : n + ' %';
export const pl = (n, f, e, fs = f + 's', es = e + 's') => `${nb(n)} ${EN ? (n === 1 ? e : es) : (n < 2 ? f : fs)}`;
export const date = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d).toLocaleDateString(EN ? 'en-GB' : 'fr-FR', o);
export const heure = d => { const x = new Date(d), m = String(x.getMinutes()).padStart(2, '0'); return EN ? `${x.getHours()}:${m}` : `${x.getHours()}\u00a0h${m === '00' ? '' : '\u00a0' + m}`; };

export const COUL = { Jaune: ['#F5C400', '#171717', 'Yellow'], Vert: ['#2E9E4F', '#14110F', 'Green'], Bleu: ['#1F5FD6', '#fff', 'Blue'], Rouge: ['#D3262E', '#fff', 'Red'], Violet: ['#7A4CC2', '#fff', 'Purple'], Noir: ['#1C1C1C', '#fff', 'Black'], Rose: ['#E46AA5', '#14110F', 'Pink'], Orange: ['#F07D28', '#14110F', 'Orange'], Blanc: ['#fff', '#171717', 'White'] };
export const cn = c => T(c, COUL[c][2]);
export const SECT = { Dalle: 'Slab', Angle: 'Corner', Fronton: 'Front wall', 'Dévers': 'Overhang', Proue: 'Prow', Toit: 'Roof' };
export const sn = s => T(s, SECT[s]);
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const TAUX = { Jaune: .92, Vert: .74, Bleu: .48, Rouge: .26, Violet: .11, Noir: .05 };
export const COTES = { Jaune: ['4', '4+'], Vert: ['5A', '5B', '5C'], Bleu: ['6A', '6A+', '6B'], Rouge: ['6B+', '6C', '6C+'], Violet: ['7A', '7A+'], Noir: ['7B', '7B+'] };
// number: [climbers, tops, attempts, easier, right, harder, grade]
const FIXES = { 4: [58, 55, 96, 5, 38, 2, '4'], 7: [52, 43, 171, 4, 30, 3, '5B'], 11: [49, 31, 188, 3, 9, 14, '5C'], 15: [61, 28, 242, 4, 18, 3, '6A'], 18: [47, 26, 139, 18, 4, 0, '6A+'], 22: [44, 14, 203, 1, 8, 3, '6C'], 26: [41, 0, 127, 0, 0, 0, '7A'] };
export function blocs() {
  const l = [], r = rng(11);
  for (const [s, noms, j] of [['Dalle', '1Jaune 2Jaune 3Vert 7Vert 5Bleu 6Bleu 8Rouge', 24], ['Angle', '4Jaune 9Vert 11Vert 10Bleu 12Bleu 13Rouge 14Violet', 12], ['Fronton', '16Jaune 17Jaune 19Vert 20Bleu 21Rouge 23Rouge 24Violet', 33], ['Dévers', '25Vert 27Vert 15Bleu 28Bleu 22Rouge 29Rouge 30Violet 31Noir', 9], ['Proue', '32Jaune 33Vert 18Bleu 34Bleu 35Rouge 26Violet', 19], ['Toit', '36Vert 37Bleu 38Rouge 39Violet 40Violet 41Noir', 16]])
    for (const x of noms.split(' ')) {
      const n = parseInt(x), c = x.replace(/\d+/, ''), f = FIXES[n], t = TAUX[c];
      const gr = f ? f[0] : Math.round((26 + r() * 30) * (c === 'Noir' ? .35 : c === 'Violet' ? .6 : 1)), tp = f ? f[1] : Math.max(1, Math.round(gr * Math.min(.97, t * (.75 + r() * .5))));
      const e = f ? f[2] : Math.max(tp, Math.round(gr * (1.2 + (1 - t) * 2.4 * (.5 + r() * .5)))), av = Math.round(tp * (.6 + r() * .3)), a = Math.round(av * r() * .28), b = Math.round((av - a) * r() * .28);
      const votes = f ? f.slice(3, 6) : [a, av - a - b, b], nv = votes[0] + votes[1] + votes[2];
      l.push({ n, c, s, j, gr, tp, e, votes, bon: Math.round(nv * (n === 18 ? .5 : .7 + r() * .28)), flash: Math.round(tp * t * .55), cote: f ? f[6] : COTES[c][Math.floor(r() * COTES[c].length)], img: `img/murs/${n}.jpg`, vig: `img/murs/v/${n}.jpg` });
    }
  return l;
}

// one period = a headline, its curve and the totals
export const PERIODES = {
  semaine: { t: T('Grimpeurs actifs cette semaine', 'Active climbers this week'), v: [96, 104, 118, 121, 139, 133, 152, 168, 171, 189, 203, 214], lab: Array.from({ length: 12 }, (_, i) => T(`Semaine ${40 + i}`, `Week ${40 + i}`)), bouts: [T('Sept.', 'Sept'), T('Déc.', 'Dec')], seances: 371, essais: 2386, tops: 854, top: T('Mardi et jeudi, 19 h', 'Tuesday and Thursday, 7 pm') },
  mois: { t: T('Grimpeurs actifs ce mois-ci', 'Active climbers this month'), v: [74, 92, 187, 241, 296, 338], lab: T(['Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'], ['July', 'August', 'September', 'October', 'November', 'December']), bouts: [T('Juil.', 'July'), T('Déc.', 'Dec')], seances: 905, essais: 5930, tops: 2108, top: T('Mardi et jeudi, 19 h', 'Tuesday and Thursday, 7 pm') },
  saison: { t: T('Grimpeurs actifs depuis septembre', 'Active climbers since September'), v: [187, 268, 351, 402], lab: T(['Septembre', 'Octobre', 'Novembre', 'Décembre'], ['September', 'October', 'November', 'December']), bouts: [T('Sept.', 'Sept'), T('Déc.', 'Dec')], seances: 4120, essais: 26800, tops: 9470, top: T('Mardi et jeudi, 19 h', 'Tuesday and Thursday, 7 pm') } };
export const JOURS = T(['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
// sessions by day and hour, rounded so that they add up to the total
export function heures(total) {
  const pj = [.9, 1.1, 1.05, 1.15, .8, 1, .85], ph = [.25, .3, .7, .6, .35, .4, .5, .8, 1.5, 2.1, 2, 1.2], pw = [.5, .9, 1.1, 1, 1, 1.4, 1.6, 1.5, 1.2, .8, .5, .3];
  const h = pj.map((p, j) => ph.map((x, i) => p * (j > 4 ? pw[i] : x))), t = h.flat().reduce((a, b) => a + b), f = h.map(r => r.map(v => v / t * total)), z = f.map(r => r.map(Math.floor));
  f.flatMap((r, j) => r.map((v, i) => [v - Math.floor(v), j, i])).sort((a, b) => b[0] - a[0]).slice(0, total - z.flat().reduce((a, b) => a + b)).forEach(([, j, i]) => z[j][i]++);
  return z;
}

// ---------- contests ----------
const NOMS = 'Enzo H,Gab H,Zoé F,Manon F,Eva F,Oscar H,Noah H,Rapha H,Léa F,Tom H,Inès F,Hugo H,Jade F,Lucas H,Chloé F,Malo H,Anna F,Sacha H,Lina F,Théo H,Nina F,Axel H,Rose F,Ilyes H,Maya F,Paul H,Alice F,Yanis H,Lou F,Jules H,Elsa F,Adam H,Clara F,Victor H,Salomé F,Robin H,Iris F,Mathis H,Louise F,Antoine H,Margot F,Simon H,Agathe F'.split(',').map(x => x.split(' '));
// problems of a comp: z zones and t tops to reach on each, p points for a top, d difficulty from 0 to 1
export const blocsContest = n => Array.from({ length: n }, (_, i) => { const d = i / n; return { n: i + 1, c: d < .2 ? 'Jaune' : d < .4 ? 'Vert' : d < .6 ? 'Bleu' : d < .8 ? 'Rouge' : d < .93 ? 'Violet' : 'Noir', d, z: 1, t: 1, p: 1000, nom: '', angle: '' }; });
export const NIVEAUX = [T('Explorateur', 'Explorer'), T('Spécialiste', 'Specialist')];
export const BAREMES = { zones: T('Tops, puis zones', 'Tops, then zones'), tops: T('Tops seuls', 'Tops only'), points: T('Points par bloc', 'Points per problem'), partage: T('Points partagés', 'Shared points') };
export const EGALITES = { essais: T('Moins d’essais au total', 'Fewer attempts overall'), essaisTop: T('Moins d’essais sur les tops', 'Fewer attempts on tops'), flash: T('Plus de blocs flashés', 'More flashes'), aucun: T('Ex æquo', 'Tied') };
export const VALIDATIONS = { soi: T('Le grimpeur', 'The climber'), binome: T('Un autre grimpeur', 'Another climber'), juge: T('Un juge', 'A judge') };
const reglesDeBase = () => ({ support: 'murs', bareme: 'zones', egalite: 'essais', egalite2: 'aucun', pts: { zone: 200, flash: 100, essai: 10 }, meilleurs: 0, essaisMax: 0, validation: 'soi', genres: true, niveaux: [...NIVEAUX], equipe: 1,
  chr: { mode: 'global', duree: 180, n: 3, v: 50, b: 4, r: 4 }, gel: 0, accepter: true, public: true, img: '', teinte: 'Violet', texte: '', cles: [], rub: [], ecoule: 0, plus: 0, pause: false, places: 0, grimpeurs: [], demandes: [] });
export const MODELES = { classique: [T('Classique', 'Classic'), {}], points: [T('Aux points', 'Points'), { bareme: 'points', egalite: 'flash' }], partage: [T('Points partagés', 'Shared points'), { bareme: 'partage', egalite: 'essaisTop' }], vagues: [T('Par vagues', 'In waves'), { chr: { mode: 'vagues', duree: 180, n: 3, v: 50, b: 4, r: 10 } }], finale: [T('Finale, chrono par bloc', 'Final, timed problems'), { nb: 4, essaisMax: 0, validation: 'juge', chr: { mode: 'bloc', duree: 180, n: 3, v: 50, b: 4, r: 4 } }], duo: [T('En duo', 'In pairs'), { equipe: 2 }] };
export const nouveauContest = (m, o) => { const { nb = 30, ...r } = structuredClone(MODELES[m]?.[1] || {}), c = { ...reglesDeBase(), ...r, ...o }; c.blocs ||= blocsContest(o.nb || nb); return c; };
export const grimpeur = (nom, cat, niv) => ({ nom, cat, niv, res: {} });
export const niveauDe = (c, g) => Math.max(0, Math.min(c.niveaux.length - 1, Math.floor((g.niv - .1) / .75 * c.niveaux.length)));
const boucle = (x, b) => b.t ? x.nt >= b.t : x.nz >= b.z;
export const ouvert = (c, g, b) => { const x = g.res[b.n]; return !x || (!boucle(x, b) && !(c.essaisMax && x.e >= c.essaisMax)); };
export function essayer(g, b, r) { // one attempt of a climber on a problem, true on a top. e attempts, z and t = attempt of the first zone and top, nz and nt = how many
  const x = g.res[b.n] ||= { e: 0, z: 0, t: 0, nz: 0, nt: 0 }; if (boucle(x, b)) return false;
  x.e++; const p = 1 / (1 + Math.exp((b.d - g.niv) * 11));
  if (r() < p * .72) { x.z ||= x.e; x.nz = b.z; if (b.t) { x.t ||= x.e; x.nt++; } return true; }
  if (x.nz < b.z && r() < p + .22) { x.z ||= x.e; x.nz++; }
  return false;
}
export function score(c, g, topeurs) {
  let l = [];
  for (const b of c.blocs) {
    const x = g.res[b.n]; if (!x?.e) continue;
    const t = Math.min(x.nt, b.t), z = x.nt ? b.z : Math.min(x.nz, b.z), f = t && x.t === 1 ? 1 : 0;
    const p = c.bareme === 'partage' ? (t ? b.p / topeurs[b.n] : 0) : c.bareme === 'points' && (t || z) ? Math.max(0, t * b.p + z * c.pts.zone + f * c.pts.flash - ((t ? x.t : x.z) - 1) * c.pts.essai) : 0;
    l.push({ t, z, e: x.e, eT: t ? x.t : 0, f, p });
  }
  if (c.meilleurs) l = l.sort((a, b) => b.p - a.p || b.t - a.t || b.z - a.z || a.e - b.e).slice(0, c.meilleurs);
  const s = k => l.reduce((a, x) => a + x[k], 0); return { gs: [g], nom: g.nom, t: s('t'), z: s('z'), e: s('e'), eT: s('eT'), f: s('f'), p: s('p') };
}
const DEPART = { essais: (a, b) => a.e - b.e, essaisTop: (a, b) => a.eT - b.eT, flash: (a, b) => b.f - a.f, aucun: () => 0 };
export function classer(c, cat = '', niv = '') { // best first, with the rank r, shared when nothing separates two results
  const topeurs = Object.fromEntries(c.blocs.map(b => [b.n, c.grimpeurs.filter(g => b.t && g.res[b.n]?.nt).length]));
  let l = c.grimpeurs.filter(g => c.equipe > 1 || ((!cat || !c.genres || g.cat === cat) && (niv === '' || niveauDe(c, g) === +niv))).map(g => score(c, g, topeurs));
  if (c.equipe > 1) { const q = []; for (let i = 0; i < l.length; i += c.equipe) q.push(l.slice(i, i + c.equipe).reduce((a, x) => ({ gs: [...a.gs, ...x.gs], nom: a.nom + ', ' + x.nom, t: a.t + x.t, z: a.z + x.z, e: a.e + x.e, eT: a.eT + x.eT, f: a.f + x.f, p: a.p + x.p }))); l = q; }
  l.forEach(x => { x.p = Math.round(x.p); });
  const cmp = (a, b) => (c.bareme === 'points' || c.bareme === 'partage' ? b.p - a.p : b.t - a.t || (c.bareme === 'zones' ? b.z - a.z : 0)) || DEPART[c.egalite](a, b) || (c.egalite === 'aucun' ? 0 : DEPART[c.egalite2](a, b));
  l.sort((a, b) => cmp(a, b) || a.nom.localeCompare(b.nom)); l.forEach((x, i) => { x.r = i && !cmp(l[i - 1], x) ? l[i - 1].r : i + 1; }); return l;
}
export const parBloc = c => c.blocs.map(b => ({ ...b, tp: c.grimpeurs.filter(g => b.t ? g.res[b.n]?.nt : g.res[b.n]?.nz >= b.z).length }));
// the clock: { t label, ms shown, fin true when the comp is over, reste total time left }
export function horloge(c) {
  const M = 60e3, h = c.chr, e = c.ecoule; if (h.mode === 'sans') return { t: T('Temps écoulé', 'Elapsed'), ms: e, fin: false, reste: Infinity };
  if (h.mode === 'global') { const r = h.duree * M + c.plus - e; return { t: T('Temps restant', 'Time left'), ms: r, fin: r <= 0, reste: r }; }
  const n = h.mode === 'vagues' ? h.n : c.blocs.length, d = (h.mode === 'vagues' ? h.v : h.b) * M, cy = d + h.r * M, i = Math.floor(e / cy), dans = e - i * cy, tot = n * cy - h.r * M - e, quoi = h.mode === 'vagues' ? T('Vague', 'Wave') : T('Rotation', 'Round');
  return { t: dans < d ? `${quoi} ${Math.min(n, i + 1)} ${T('sur', 'of')} ${n}` : `${T('Repos avant', 'Rest before')} ${quoi.toLowerCase()} ${i + 2}`, ms: dans < d ? d - dans : cy - dans, fin: tot <= 0, reste: tot };
}
function peupler(c, graine, n, essais, part = 1) {
  const r = rng(graine), l = NOMS.slice(0, n).map(([a, b], i) => grimpeur(a, b, Math.max(.1, .78 - i * .015 + (r() - .5) * .12)));
  for (const g of l) for (const b of c.blocs) for (let k = 0; k < essais && b.d < g.niv + .3 && r() < part; k++) if (r() < .82 && essayer(g, b, r)) break;
  c.grimpeurs = l; return c;
}
export const contests = () => [
  peupler(nouveauContest('classique', { id: 'jeudi', nom: T('Contest du jeudi', 'Thursday comp'), phase: 'direct', debut: new Date(2026, 11, 17, 19), fin: new Date(2026, 11, 17, 22), ecoule: 41 * 60e3 + 53e3, places: 60, demandes: [['clem.b', 'F', .6], ['jules_v', 'H', .45]], img: 'img/murs/15.jpg', teinte: 'Bleu', texte: T('30 blocs, tous niveaux. Viens comme tu es.', '30 problems, all levels. Come as you are.'),
    cles: [{ t: T('Finale', 'Final'), d: '2026-12-17T21:15' }, { t: T('Remise des prix', 'Prize-giving'), d: '2026-12-17T21:45' }], rub: [{ t: T('À gagner', 'Prizes'), x: T('Un mois d’abonnement pour chaque première place.', 'A month’s membership for each first place.') }, { t: T('Matériel', 'Gear'), x: T('Chaussons prêtés sur place.', 'Shoes lent on site.') }] }), 5, 41, 3, .68),
  peupler(nouveauContest('classique', { id: 'inter', nom: T('Inter-salles de février', 'February inter-gym comp'), phase: 'avenir', debut: new Date(2027, 1, 6, 14), fin: new Date(2027, 1, 6, 19), places: 120, demandes: [['nora.k', 'F', .7], ['basile', 'H', .5], ['sam_bloc', 'H', .55]], img: 'img/murs/22.jpg', teinte: 'Rouge', chr: { mode: 'vagues', duree: 300, n: 2, v: 120, b: 4, r: 30 }, texte: T('Trois salles, un seul classement.', 'Three gyms, one ranking.'),
    cles: [{ t: T('Fin des inscriptions', 'Sign-up closes'), d: '2027-02-03T20:00' }, { t: T('Première vague', 'First wave'), d: '2027-02-06T14:00' }, { t: T('Remise des prix', 'Prize-giving'), d: '2027-02-06T18:45' }], rub: [{ t: T('Au programme', 'Programme'), x: T('Deux vagues de deux heures, puis les prix.', 'Two waves of two hours, then the prizes.') }, { t: T('Accès', 'Getting here'), x: T('Parking gratuit, vestiaires ouverts dès 13 h.', 'Free parking, changing rooms open from 1 pm.') }] }), 8, 26, 0),
  peupler(nouveauContest('classique', { id: 'kilter', nom: T('Soirée Kilter', 'Kilter night'), phase: 'fini', debut: new Date(2026, 10, 19, 19), fin: new Date(2026, 10, 19, 22), places: 40, support: 'kilter', bareme: 'tops', accepter: false, img: 'img/murs/4.jpg', teinte: 'Orange', texte: T('30 blocs sur le Kilter.', '30 problems on the Kilter.') }), 3, 34, 4)];

// ---------- news, network, suppliers, team ----------
export const GENRES = { evenement: T('Événement', 'Event'), promo: T('Promo', 'Offer'), info: T('Info', 'Info') };
export const annonces = () => [
  { id: 1, genre: 'evenement', titre: T('Contest du jeudi', 'Thursday comp'), texte: T('30 blocs, tous niveaux. Inscription dans l’app, on ouvre le mur à 19 h.', '30 problems, all levels. Sign up in the app, the wall opens at 7 pm.'), quand: '2026-12-17T19:00', fin: '2026-12-17T22:00', cles: [{ t: T('Finale', 'Final'), d: '2026-12-17T21:15' }], rub: [{ t: T('À gagner', 'Prizes'), x: T('Un mois d’abonnement pour chaque première place.', 'A month’s membership for each first place.') }], publie: new Date(2026, 11, 14, 10), img: 'img/murs/15.jpg' },
  { id: 2, genre: 'info', titre: T('Nouveau dévers', 'New overhang'), texte: T('8 blocs ouverts cette semaine, du 5A au 7B.', '8 new problems this week, from 5A to 7B.'), cles: [], rub: [], publie: new Date(2026, 11, 8, 18), img: 'img/murs/22.jpg' },
  { id: 3, genre: 'promo', titre: T('Le midi à 9 €', '€9 at lunchtime'), texte: T('Du lundi au vendredi, entrée avant 14 h.', 'Monday to Friday, entry before 2 pm.'), fin: '2027-01-31T14:00', cles: [], rub: [], publie: new Date(2026, 11, 1, 9) }];
export const fils = () => [
  { id: 'canal', salle: T('Salle du Canal', 'Canal gym'), objet: T('Prêt de macros', 'Macros to borrow'), neuf: true, msgs: [[T('Salle du Canal', 'Canal gym'), T('On rouvre mardi, qui a un jeu de macros à prêter ?', 'We reset on Tuesday, who can lend us a set of macros?'), T('il y a 20 min', '20 min ago')]] },
  { id: 'nord', salle: T('Salle Nord', 'North gym'), objet: T('Ouvreuse en janvier', 'Setter in January'), neuf: true, msgs: [[T('Salle Nord', 'North gym'), T('Ouvreuse dispo du 4 au 8 janvier, on partage les frais ?', 'Setter free from 4 to 8 January, shall we split the cost?'), T('il y a 2 h', '2 h ago')], [T('Salle du Canal', 'Canal gym'), T('Partant pour le 6 et le 7.', 'In for the 6th and 7th.'), T('il y a 1 h', '1 h ago')]] },
  { id: 'gare', salle: T('Salle de la Gare', 'Station gym'), objet: T('Contest commun en février', 'Joint comp in February'), neuf: false, msgs: [[T('Salle de la Gare', 'Station gym'), T('Contest commun en février, trois salles, un classement.', 'Joint comp in February, three gyms, one ranking.'), T('hier', 'yesterday')], [SALLE, T('On prend la date du 6. Je crée le contest.', 'The 6th works. I’ll create the comp.'), T('hier', 'yesterday')]] }];
export const PASS = {
  nov: { t: T('Reçu pour novembre', 'Received for November'), m: T('novembre', 'November'), v: [3, 5, 2, 6, 7, 9, 8, 4, 3, 6, 5, 8, 11, 9, 5, 4, 7, 6, 9, 12, 10, 6, 5, 8, 7, 9, 13, 11, 6, 8], d: T('5 déc.', '5 Dec'), l: T('Versé', 'Paid') },
  dec: { t: T('À recevoir pour décembre', 'Due for December'), m: T('décembre', 'December'), v: [4, 6, 9, 5, 12, 15, 11, 5, 8, 10, 7, 13, 16, 12, 7, 12, 12], d: T('5 janv.', '5 Jan'), l: T('Versement', 'Payout') } };
export const PRIX_VISITE = 7;
export const ORIGINE = [[T('Salle Nord', 'North gym'), 61], [T('Salle du Canal', 'Canal gym'), 48], [T('Salle de la Gare', 'Station gym'), 37], [T('Sans abonnement ailleurs', 'No membership elsewhere'), 18]];
export const RESERVE = [2140, 3010, 4380, 6420];
export const CATS = { prises: T('Prises', 'Holds'), volumes: 'Volumes', tapis: T('Tapis', 'Mats'), merch: 'Merch', materiel: T('Matériel', 'Equipment') };
export const PRODUITS = [
  { id: 'a', cat: 'prises', forme: 'Vert07', c: 'Vert', nom: T('Macros de dalle, 12 pièces', 'Slab macros, 12 pieces'), par: T('Atelier Grès', 'Grès Workshop'), prix: T('690 € HT', '€690 excl. VAT') },
  { id: 'b', cat: 'prises', forme: 'Rouge22', c: 'Rouge', nom: T('Réglettes de dévers, 24 pièces', 'Overhang crimps, 24 pieces'), par: T('Prises du Causse', 'Causse Holds'), prix: T('480 € HT', '€480 excl. VAT') },
  { id: 'c', cat: 'volumes', forme: 'Bleu15', c: 'Bleu', nom: T('Volumes bois, 6 pièces', 'Wooden volumes, 6 pieces'), par: T('Volume Nord', 'North Volumes'), prix: T('1 150 € HT', '€1,150 excl. VAT') },
  { id: 'd', cat: 'merch', forme: 'Violet26', c: 'Violet', nom: T('Bacs, boules, t-shirts de salle', 'Chalk, balls, gym t-shirts'), par: T('Magnésie & Cie', 'Chalk & Co'), prix: T('Sur devis', 'On quote') },
  { id: 'e', cat: 'tapis', forme: 'tapis', nom: T('Tapis de réception, au m²', 'Landing mats, per m²'), par: T('Tapis du Lac', 'Lake Mats'), prix: T('Sur devis', 'On quote') },
  { id: 'f', cat: 'materiel', forme: 'vis', nom: T('Vis à bois, boîte de 500', 'Wood screws, box of 500'), par: T('Atelier Grès', 'Grès Workshop'), prix: T('38 € HT', '€38 excl. VAT') }];
export const equipe = () => [{ p: 'lea.ouvre', r: 'ouvreur' }, { p: 'max_g', r: 'ouvreur' }, { p: 'nino.b', r: 'demande' }];
export const signalements = () => [{ id: 1, n: 23, t: T('Photo floue', 'Blurry photo'), q: 3 }, { id: 2, n: 33, t: T('Mauvaise couleur', 'Wrong colour'), q: 2 }];
export const palette = () => [['Jaune', '4'], ['Vert', '5B'], ['Bleu', '6A'], ['Rouge', '6C'], ['Violet', '7A'], ['Noir', '7B']].map(([c, cote]) => ({ c, cote, mystere: false }));
