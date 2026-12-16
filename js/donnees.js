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
export const heure = d => { const x = new Date(d), m = String(x.getMinutes()).padStart(2, '0'); return EN ? `${x.getHours()}:${m}` : `${x.getHours()} h${m === '00' ? '' : ' ' + m}`; };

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
export const CB = Array.from({ length: 30 }, (_, i) => ({ n: i + 1, c: i < 6 ? 'Jaune' : i < 12 ? 'Vert' : i < 18 ? 'Bleu' : i < 24 ? 'Rouge' : i < 28 ? 'Violet' : 'Noir', d: i / 30 }));
export const grimpeur = (nom, cat, niv) => ({ nom, cat, niv, res: {} });
export function essayer(g, b, r) { // one attempt of a climber on a problem, true on a top
  const x = g.res[b.n] ||= { e: 0, z: 0, t: 0 }; if (x.t) return false;
  x.e++; const p = 1 / (1 + Math.exp((b.d - g.niv) * 11));
  if (r() < p * .72) { x.t = x.e; x.z ||= x.e; return true; }
  if (!x.z && r() < p + .22) x.z = x.e;
  return false;
}
export const score = g => { const v = Object.values(g.res); return { g, t: v.filter(x => x.t).length, z: v.filter(x => x.z).length, e: v.reduce((a, x) => a + x.e, 0) }; };
export const classer = (c, cat) => c.grimpeurs.filter(g => !cat || g.cat === cat).map(score).sort((a, b) => b.t - a.t || b.z - a.z || a.e - b.e || a.g.nom.localeCompare(b.g.nom));
export const parBloc = c => CB.map(b => ({ ...b, t: c.grimpeurs.filter(g => g.res[b.n]?.t).length }));
function peupler(graine, n, essais, part = 1) {
  const r = rng(graine), l = NOMS.slice(0, n).map(([a, b], i) => grimpeur(a, b, Math.max(.1, .78 - i * .015 + (r() - .5) * .12)));
  for (const g of l) for (const b of CB) for (let k = 0; k < essais && b.d < g.niv + .3 && r() < part; k++) if (r() < .82 && essayer(g, b, r)) break;
  return l;
}
const H = 3600e3;
export const contests = () => [
  { id: 'jeudi', nom: T('Contest du jeudi', 'Thursday comp'), phase: 'direct', debut: new Date(2026, 11, 17, 19), fin: new Date(2026, 11, 17, 22), reste: 1 * H + 58 * 60e3 + 7e3, places: 60, support: 'murs', bareme: 'zones', accepter: true, public: true, grimpeurs: peupler(5, 41, 3, .68), demandes: [['clem.b', 'F', .6], ['jules_v', 'H', .45]] },
  { id: 'inter', nom: T('Inter-salles de février', 'February inter-gym comp'), phase: 'avenir', debut: new Date(2027, 1, 6, 14), fin: new Date(2027, 1, 6, 19), places: 120, support: 'murs', bareme: 'zones', accepter: true, public: true, grimpeurs: peupler(8, 26, 0), demandes: [['nora.k', 'F', .7], ['basile', 'H', .5], ['sam_bloc', 'H', .55]] },
  { id: 'kilter', nom: T('Soirée Kilter', 'Kilter night'), phase: 'fini', debut: new Date(2026, 10, 19, 19), fin: new Date(2026, 10, 19, 22), places: 40, support: 'kilter', bareme: 'tops', accepter: false, public: true, grimpeurs: peupler(3, 34, 4), demandes: [] }];

// ---------- news, network, suppliers, team ----------
export const GENRES = { evenement: T('Événement', 'Event'), promo: T('Promo', 'Offer'), info: T('Info', 'Info') };
export const annonces = () => [
  { id: 1, genre: 'evenement', titre: T('Contest du jeudi', 'Thursday comp'), texte: T('30 blocs, tous niveaux. Inscription dans l’app, on ouvre le mur à 19 h.', '30 problems, all levels. Sign up in the app, the wall opens at 7 pm.'), quand: '2026-12-17T19:00', publie: new Date(2026, 11, 14, 10), img: 'img/murs/15.jpg' },
  { id: 2, genre: 'info', titre: T('Nouveau dévers', 'New overhang'), texte: T('8 blocs ouverts cette semaine, du 5A au 7B.', '8 new problems this week, from 5A to 7B.'), publie: new Date(2026, 11, 8, 18), img: 'img/murs/22.jpg' },
  { id: 3, genre: 'promo', titre: T('Le midi à 9 €', '€9 at lunchtime'), texte: T('Du lundi au vendredi, entrée avant 14 h.', 'Monday to Friday, entry before 2 pm.'), publie: new Date(2026, 11, 1, 9) }];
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
