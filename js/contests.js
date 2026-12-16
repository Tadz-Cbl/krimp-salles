// Comps: follow-up, problems, start page, rules. Everything a gym can set is here; the maths (ranking, clock) is in donnees.js.
import * as D from './donnees.js';
const { T, EN, SALLE, esc, nb, pl, cn, COUL, date, heure } = D;

export function brancher(o) { // o: what app.js lends
  const { E, $, ic, disc, puce, barre, btn, seg, inter, chif, qr, ch, opts, somme, feuille, pied, telecharger, dire, afficher, aller, nouvelle, brouillon, route } = o;
  E.cat = ''; E.niv = ''; E.triC = 'moins'; E.triB = 'n'; E.ap = {};
  const PH = { direct: T('En cours', 'Live'), avenir: T('À venir', 'Upcoming'), fini: T('Terminé', 'Finished') };
  const contest = id => E.contests.find(c => c.id === id);
  const cible = () => route()[0] === 'annonces' ? brouillon() : contest(route()[1]); // what the fields below edit
  const M = 60e3, p2 = n => String(n).padStart(2, '0'), local = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const chrono = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 3600)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`; };
  const places = c => `${c.grimpeurs.length}${c.places ? ' / ' + c.places : ''}`;
  const jour = d => date(d, { weekday: 'short', day: 'numeric', month: 'long' });
  const periode = (a, b) => !a ? (b ? `${T('Jusqu’au', 'Until')} ${jour(b)}, ${heure(b)}` : '') : !b ? `${jour(a)}, ${heure(a)}` : new Date(a).toDateString() === new Date(b).toDateString() ? `${jour(a)}, ${heure(a)} ${T('à', 'to')} ${heure(b)}` : `${jour(a)}, ${heure(a)} ${T('au', 'to')} ${jour(b)}, ${heure(b)}`;
  const auxPoints = c => c.bareme === 'points' || c.bareme === 'partage';

  // ---------- ranking ----------
  const rangs = (c, max, monte, l = D.classer(c, E.cat, E.niv)) => l.slice(0, max).map(x => `<tr class="${x.gs.includes(monte) ? 'monte' : ''}"><td class="n" style="width:44px;color:var(--${x.r < 4 ? 'e' : 'g'})">${x.r}</td><td><b>${esc(x.nom)}</b></td>${auxPoints(c) ? `<td class="n">${nb(x.p)}</td>` : ''}<td class="n">${x.t}</td>${c.bareme === 'tops' ? '' : `<td${auxPoints(c) ? ' class="hm"' : ''}>${x.z}</td>`}<td>${x.e}</td></tr>`).join('') || `<tr><td colspan="6" class="g">${T('Personne', 'Nobody')}</td></tr>`;
  const tableau = (c, max, l) => `<table><thead><tr><th></th><th></th>${auxPoints(c) ? '<th>Points</th>' : ''}<th>Tops</th>${c.bareme === 'tops' ? '' : `<th${auxPoints(c) ? ' class="hm"' : ''}>Zones</th>`}<th>${T('Essais', 'Attempts')}</th></tr></thead><tbody id="classement">${rangs(c, max, null, l)}</tbody></table>`;
  const filtresClass = c => c.equipe > 1 ? '' : `<div class="filtres-c">${c.niveaux.length > 1 ? `<select class="filtre" id="f-niv" data-i="niv" aria-label="${T('Niveau', 'Level')}">${opts([['', T('Tous niveaux', 'All levels')], ...c.niveaux.map((n, i) => [String(i), esc(n)])], E.niv)}</select>` : ''}${c.genres ? seg('cat', [['F', T('Femmes', 'Women')], ['H', T('Hommes', 'Men')], ['', T('Tous', 'All')]], E.cat) : ''}</div>`;
  const classement = (c, max) => `<section><h2>${T('Classement', 'Ranking')}${filtresClass(c)}</h2>${tableau(c, max)}</section>`;
  const TRIS = { moins: T('Moins enchaînés', 'Least sent'), plus: T('Plus enchaînés', 'Most sent'), n: T('Par numéro', 'By number') };
  const trier = (l, t) => [...l].sort((a, b) => t === 'n' ? a.n - b.n : (t === 'plus' ? b.tp - a.tp : a.tp - b.tp) || a.n - b.n);
  const listeBlocs = c => { const l = trier(D.parBloc(c), E.triC); return (E.triC === 'n' ? l : l.slice(0, 6)).map(b => `<div class="lb" style="min-height:50px">${disc(b.n, b.c, 34)}${barre(b.tp, c.grimpeurs.length)}<b class="n" style="font-size:22px">${b.tp}</b></div>`).join(''); };
  const choixTri = k => `<select class="filtre" id="f-${k}" data-i="tri-contest" data-k="${k}" aria-label="${T('Trier les blocs', 'Sort problems')}">${opts(Object.entries(TRIS), E[k])}</select>`;
  const blocsSuivi = c => `<section><h2>${T('Blocs', 'Problems')}${choixTri('triC')}</h2><div id="moins">${listeBlocs(c)}</div></section>`;
  const demandes = c => c.demandes.length ? `<section class="suite"><h2>${T('Demandes', 'Requests')}<button class="lien" data-a="accepter-tous:${c.id}">${T('Tout accepter', 'Accept all')}</button></h2><div>${c.demandes.map(([p, cat], i) => `<div class="rang"><b>@${esc(p)}</b><span class="g p hm">${cat === 'F' ? T('Femmes', 'Women') : T('Hommes', 'Men')}</span><span class="x">${btn(`refuser:${c.id}/${i}`, T('Refuser', 'Decline'), 'petit')}${btn(`accepter:${c.id}/${i}`, T('Accepter', 'Accept'), 'petit')}</span></div>`).join('')}</div></section>` : '';

  // ---------- fields bound to the comp or the post being edited ----------
  const lire = (obj, k) => k.split('/').reduce((a, x) => a?.[x], obj);
  const ecrire = (obj, k, v) => { const t = k.split('/'), d = t.pop(); t.reduce((a, x) => a[x], obj)[d] = v; };
  const lie = (k, plus = '') => `data-i="ed" data-k="${k}" id="ed-${k.replaceAll('/', '-')}" ${plus}`;
  const champ = (obj, k, t, plus = '') => ch(t, `<input ${lie(k, plus)} autocomplete="off" value="${esc(lire(obj, k))}">`);
  const nombre = (obj, k, t, min, max, vide = '') => ch(t, `<input type="number" inputmode="numeric" min="${min}" max="${max}" ${lie(k, 'data-t="n"')} placeholder="${vide}" value="${lire(obj, k) || (vide ? '' : 0)}">`);
  const liste = (obj, k, t, l) => ch(t, `<select ${lie(k, 'data-r="1"')}>${opts(Object.entries(l).map(([a, b]) => [a, Array.isArray(b) ? b[0] : b]), String(lire(obj, k)))}</select>`);
  const pas = (a, v, t, min, max) => `<div class="pas" role="group" aria-label="${t}"><button type="button" data-a="${a}/-1" aria-label="${T('Moins', 'Less')}"${v <= min ? ' disabled' : ''}>−</button><b class="n">${v}</b><button type="button" data-a="${a}/1" aria-label="${T('Plus', 'More')}"${v >= max ? ' disabled' : ''}>+</button></div>`;
  const croix = (a, t) => `<button type="button" class="rond" data-a="${a}" aria-label="${T('Retirer', 'Remove')} ${t}">${ic('croix', 20)}</button>`;
  const visuel = obj => `<div><div class="g p" style="margin-bottom:6px">${T('Visuel', 'Picture')}</div><div class="visuels">${[15, 22, 4, 9, 28].map(n => `<button type="button" data-a="ed-img:${n}" aria-pressed="${obj.img === `img/murs/${n}.jpg`}" aria-label="${T('Mur', 'Wall')} ${n}"><img class="ph" src="img/murs/v/${n}.jpg" alt=""></button>`).join('')}</div><div style="display:flex;gap:14px;align-items:center;margin-top:10px"><label class="btn">${T('Ajouter une image', 'Add an image')}<input type="file" accept="image/*" data-i="ed-photo" hidden></label>${obj.img ? `<button type="button" class="lien" data-a="ed-img:">${T('Retirer', 'Remove')}</button>` : ''}</div></div>`;
  const cles = obj => `<div><h2>${T('Dates clés', 'Key dates')}<button type="button" class="lien" data-a="cle-plus">${T('Ajouter', 'Add')}</button></h2><div class="lignes">${obj.cles.map((x, i) => `<div class="ligne-ed"><input ${lie(`cles/${i}/t`)} maxlength="60" autocomplete="off" aria-label="${T('Nom de la date', 'Name of the date')}" placeholder="${T('Finale', 'Final')}" value="${esc(x.t)}"><input type="datetime-local" ${lie(`cles/${i}/d`)} aria-label="${T('Date et heure', 'Date and time')}" value="${esc(x.d)}">${croix('ed-moins:cles/' + i, esc(x.t))}</div>`).join('')}</div></div>`;
  const RUB = T(['Au programme', 'À gagner', 'Matériel', 'Accès', 'Restauration', 'Règlement'], ['Programme', 'Prizes', 'Gear', 'Getting here', 'Food', 'Rules']);
  const rubriques = obj => `<div><h2>${T('Plus d’infos', 'More info')}</h2><div class="lignes">${obj.rub.map((x, i) => `<div class="rub-ed"><input ${lie(`rub/${i}/t`)} maxlength="60" autocomplete="off" aria-label="${T('Titre de la rubrique', 'Section title')}" placeholder="${T('Titre', 'Title')}" value="${esc(x.t)}">${croix('ed-moins:rub/' + i, esc(x.t))}<textarea ${lie(`rub/${i}/x`)} maxlength="1500" rows="3" aria-label="${T('Texte de la rubrique', 'Section text')}">${esc(x.x)}</textarea></div>`).join('')}</div><div class="chips" style="margin-top:12px">${RUB.filter(t => !obj.rub.some(x => x.t === t)).map(t => `<button type="button" class="chip" data-a="rub-plus:${t}">+ ${t}</button>`).join('')}<button type="button" class="chip" data-a="rub-plus:">+ ${T('Autre', 'Other')}</button></div></div>`;

  // ---------- what climbers see ----------
  const voirCles = l => l.some(x => x.t || x.d) ? `<dl class="cles">${[...l].filter(x => x.t || x.d).sort((a, b) => (a.d || '9').localeCompare(b.d || '9')).map(x => `<div><dt>${esc(x.t)}</dt><dd>${x.d ? `${date(x.d, { weekday: 'short', day: 'numeric', month: 'short' })}, ${heure(x.d)}` : ''}</dd></div>`).join('')}</dl>` : '';
  const voirRub = l => l.map(x => `<h3>${esc(x.t)}</h3><p>${esc(x.x)}</p>`).join('') || `<p class="g">${T('Rien pour l’instant', 'Nothing yet')}</p>`;
  const onglets = (id, un) => `<div class="onglets">${[['', un], ['infos', T('Plus d’infos', 'More info')]].map(([k, t]) => `<button type="button" data-a="ap:${id}/${k}" aria-pressed="${(E.ap[id] || '') === k}">${t}</button>`).join('')}</div>`;
  const detail = a => { // key dates and "more info" tab of a post
    const c = voirCles(a.cles || []), r = (a.rub || []).length; if (!r) return c; const id = 'a' + a.id;
    return onglets(id, T('L’essentiel', 'Overview')) + (E.ap[id] ? `<div class="infos">${voirRub(a.rub)}</div>` : c);
  };
  const duree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + p2(m % 60) : ''}`;
  const resumeChrono = c => ({ global: duree(c.chr.duree), vagues: `${c.chr.n} × ${duree(c.chr.v)}`, bloc: `${c.chr.b} min ${T('par bloc', 'per problem')}`, sans: T('Sans limite', 'No limit') })[c.chr.mode];
  const PART = { 1: 'Solo', 2: 'Duo', 3: T('Équipe de 3', 'Team of 3'), 4: T('Équipe de 4', 'Team of 4') };
  const regles = c => [[T('Blocs', 'Problems'), c.blocs.length + (c.meilleurs ? `, ${T('les', 'best')} ${c.meilleurs} ${T('meilleurs comptent', 'count')}` : '')], [T('Chrono', 'Timer'), resumeChrono(c)], [T('Classement', 'Ranking'), D.BAREMES[c.bareme]], [T('Égalité', 'Ties'), D.EGALITES[c.egalite]], ...(c.essaisMax ? [[T('Essais', 'Attempts'), `${c.essaisMax} ${T('par bloc', 'per problem')}`]] : []), [T('Participation', 'Entry'), PART[c.equipe]], ...(c.niveaux.length ? [[T('Niveaux', 'Levels'), c.niveaux.map(esc).join(', ')]] : []), [T('Validation', 'Checked by'), D.VALIDATIONS[c.validation]]];
  const hero = (c, cl = '') => `<div class="hero ${cl}" style="background:${c.img ? '#000' : COUL[c.teinte][0]};color:${c.img ? '#fff' : COUL[c.teinte][1]}">${c.img ? `<img src="${esc(c.img)}" alt="">` : ''}<div><div>${esc(SALLE)}</div><div class="n">${esc(c.nom) || T('Nom', 'Name')}</div><div>${periode(c.debut, c.fin)}</div></div></div>`;
  const telContest = c => `<div class="tel" id="ap"><div class="fil" style="height:600px">${hero(c)}<div class="corps-c">${c.texte ? `<p>${esc(c.texte)}</p>` : ''}${onglets(c.id, T('Contest', 'Comp'))}${E.ap[c.id] ? `<div class="infos">${voirRub(c.rub)}</div>` : `${voirCles(c.cles)}<dl class="cles">${regles(c).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`}<span class="btn large" style="background:${COUL[c.teinte][0]};color:${COUL[c.teinte][1]};border-color:${COUL[c.teinte][0]}">${c.phase === 'avenir' ? T('M’inscrire', 'Sign up') : T('Voir le classement', 'See the ranking')}</span></div></div></div>`;

  // ---------- the four tabs ----------
  const suivi = c => {
    const b = D.classer(c), tot = k => somme(b, x => x[k]), h = D.horloge(c);
    if (c.phase === 'avenir') return `<div class="tete"><div><div class="g p">${T('Inscrits', 'Signed up')}</div><div class="n gros">${places(c)}</div></div>${chif([[T('Date', 'Date'), date(c.debut, { day: 'numeric', month: 'short' })], [T('Début', 'Start'), heure(c.debut)], [T('Blocs', 'Problems'), c.blocs.length]])}</div><div class="cols"><section><h2>${T('Inscription', 'Sign-up')}</h2><div style="display:flex;gap:20px;align-items:center">${qr(c.id === 'jeudi' ? 'tv' : 'site', 132)}<div style="display:grid;gap:10px;flex:1">${btn('copier:contest/' + c.id, T('Copier le lien', 'Copy the link'))}${btn('affiche:' + c.id, T('Affiche à imprimer', 'Poster to print'))}</div></div></section><div>${demandes(c).replace('class="suite"', '') || `<section><h2>${T('Demandes', 'Requests')}</h2><p class="g">${T('Aucune en attente', 'None waiting')}</p></section>`}</div></div>`;
    if (c.phase === 'fini') return `<div class="tete"><div><div class="g p">${T('1re place', '1st place')}</div><div class="n gros${c.equipe > 1 ? ' equipe' : ''}">${b[0] ? esc(b[0].nom) : '–'}</div></div>${chif([[T('Grimpeurs', 'Climbers'), c.grimpeurs.length], [T('Essais', 'Attempts'), nb(tot('e'))], ['Tops', nb(tot('t'))]])}</div><div class="cols">${classement(c, 60)}${blocsSuivi(c)}</div>`;
    return `<div class="tete"><div><div class="g p" id="chrono-t">${h.t}</div><div class="n gros" id="chrono">${chrono(h.ms)}</div><div class="commandes">${btn('c-pause', c.pause ? T('Reprendre', 'Resume') : 'Pause', 'petit')}${c.chr.mode === 'global' ? btn('c-plus', '+ 5 min', 'petit') : c.chr.mode === 'sans' ? '' : btn('c-suivant', T('Passer', 'Skip'), 'petit')}</div></div>${chif([[T('Essais', 'Attempts'), nb(tot('e')), 'c-essais'], ['Tops', nb(tot('t')), 'c-tops'], [T('Places', 'Spots'), places(c)]])}</div><div class="cols">${classement(c, 10)}<div>${blocsSuivi(c)}${demandes(c)}</div></div>`;
  };
  const ongletBlocs = c => {
    const tous = k => { const v = new Set(c.blocs.map(b => b[k])); return v.size === 1 ? [...v][0] : '–'; }, pts = auxPoints(c);
    const l = trier(D.parBloc(c), E.triB);
    return `<div class="cbloc entete"><b class="nom">${T('Tous les blocs', 'All problems')}</b><label>Zones${pas('bloc-tous:z', tous('z'), T('Zones de tous les blocs', 'Zones on every problem'), 0, 4)}</label><label>Tops${pas('bloc-tous:t', tous('t'), T('Tops de tous les blocs', 'Tops on every problem'), 0, 3)}</label>${pts ? `<label>Points<input type="number" inputmode="numeric" min="0" max="9999" step="50" id="pts-tous" data-i="pts-tous" value="${tous('p') === '–' ? '' : tous('p')}"></label>` : ''}</div>
    <div>${l.map(b => `<div class="cbloc"><button class="nom" data-a="bloc-c:${b.n}">${disc(b.n, b.c, 38)}<span><b>${esc(b.nom) || `${T('Bloc', 'Problem')} ${b.n}`}</b><span class="g p">${[cn(b.c), b.angle ? b.angle + '°' : '', c.phase === 'avenir' ? '' : pl(b.tp, 'top', 'top')].filter(Boolean).join(', ')}</span></span></button><label>Zones${pas(`bloc-pas:${b.n}/z`, b.z, `Zones, ${b.n}`, b.t ? 0 : 1, 4)}</label><label>Tops${pas(`bloc-pas:${b.n}/t`, b.t, `Tops, ${b.n}`, b.z ? 0 : 1, 3)}</label>${pts ? `<label>Points<input type="number" inputmode="numeric" min="0" max="9999" step="50" id="pts-${b.n}" data-i="pts" data-n="${b.n}" value="${b.p}"></label>` : ''}</div>`).join('')}</div>`;
  };
  const ongletPage = c => `<div class="cols nu reglages"><div class="pile">${champ(c, 'nom', T('Nom', 'Name'), 'maxlength="60"')}${ch(T('Descriptif', 'Description'), `<textarea ${lie('texte')} maxlength="200" rows="2">${esc(c.texte)}</textarea>`)}
    <div class="duo dates">${ch(T('Début', 'Start'), `<input type="datetime-local" ${lie('debut', 'data-t="d"')} value="${local(c.debut)}">`)}${ch(T('Fin', 'End'), `<input type="datetime-local" ${lie('fin', 'data-t="d"')} value="${local(c.fin)}">`)}</div>
    ${visuel(c)}<div><div class="g p" style="margin-bottom:6px">${T('Couleur', 'Colour')}</div><div class="teintes" role="group">${Object.keys(COUL).map(k => `<button type="button" data-a="teinte:${k}" aria-pressed="${c.teinte === k}" aria-label="${cn(k)}" style="background:${COUL[k][0]}"></button>`).join('')}</div></div>${cles(c)}${rubriques(c)}</div><aside>${telContest(c)}</aside></div>`;
  const niveaux = c => `<div><h2>${T('Niveaux', 'Levels')}<button type="button" class="lien" data-a="niv-plus">${T('Ajouter', 'Add')}</button></h2><div class="lignes">${c.niveaux.map((n, i) => `<div class="niv-ed"><input ${lie(`niveaux/${i}`)} maxlength="24" autocomplete="off" aria-label="${T('Niveau', 'Level')} ${i + 1}" value="${esc(n)}">${croix('ed-moins:niveaux/' + i, esc(n))}</div>`).join('') || `<p class="g">${T('Un seul classement', 'One ranking')}</p>`}</div></div>`;
  const ongletRegle = c => { const h = c.chr; return `<div class="cols nu regles"><div><section class="pile"><h2>${T('Classement', 'Ranking')}</h2>${liste(c, 'bareme', T('Barème', 'Scoring'), D.BAREMES)}
      ${c.bareme === 'points' ? `<div class="trio">${nombre(c, 'pts/zone', T('Par zone', 'Per zone'), 0, 9999)}${nombre(c, 'pts/flash', T('Bonus flash', 'Flash bonus'), 0, 9999)}${nombre(c, 'pts/essai', T('Retrait par essai', 'Off per attempt'), 0, 9999)}</div>` : ''}
      ${liste(c, 'egalite', T('En cas d’égalité', 'In a tie'), D.EGALITES)}${c.egalite === 'aucun' ? '' : liste(c, 'egalite2', T('Si l’égalité reste', 'If still tied'), Object.fromEntries(Object.entries(D.EGALITES).filter(([k]) => k !== c.egalite)))}
      <div class="duo">${nombre(c, 'meilleurs', T('Meilleurs blocs comptés', 'Best problems counted'), 1, 200, T('Tous', 'All'))}${nombre(c, 'essaisMax', T('Essais par bloc', 'Attempts per problem'), 1, 99, T('Sans limite', 'No limit'))}</div>${liste(c, 'validation', T('Qui valide', 'Who checks'), D.VALIDATIONS)}</section>
    <section class="suite pile"><h2>${T('Chrono', 'Timer')}</h2>${seg('chr', [['global', T('Unique', 'Single')], ['vagues', T('Vagues', 'Waves')], ['bloc', T('Par bloc', 'Per problem')], ['sans', T('Sans', 'None')]], h.mode)}
      ${h.mode === 'global' ? nombre(c, 'chr/duree', T('Durée, en minutes', 'Length, in minutes'), 1, 1440) : h.mode === 'vagues' ? `<div class="trio">${nombre(c, 'chr/n', T('Vagues', 'Waves'), 1, 20)}${nombre(c, 'chr/v', T('Minutes', 'Minutes'), 1, 600)}${nombre(c, 'chr/r', T('Repos', 'Rest'), 0, 120)}</div>` : h.mode === 'bloc' ? `<div class="duo">${nombre(c, 'chr/b', T('Minutes par bloc', 'Minutes per problem'), 1, 60)}${nombre(c, 'chr/r', T('Repos', 'Rest'), 0, 60)}</div>` : ''}
      ${h.mode === 'sans' ? '' : liste(c, 'gel', T('Figer le classement sur la télé', 'Freeze the TV ranking'), { 0: T('Jamais', 'Never'), 10: T('Les 10 dernières minutes', 'Last 10 minutes'), 15: T('Les 15 dernières minutes', 'Last 15 minutes'), 30: T('Les 30 dernières minutes', 'Last 30 minutes'), 60: T('La dernière heure', 'Last hour') })}</section></div>
    <div><section class="pile"><h2>${T('Participants', 'Climbers')}</h2>${seg('equipe', [[1, 'Solo'], [2, 'Duo'], [3, T('À 3', 'Of 3')], [4, T('À 4', 'Of 4')]], c.equipe)}${nombre(c, 'places', T('Places', 'Spots'), 1, 5000, T('Sans limite', 'No limit'))}${niveaux(c)}</section>
      <section class="suite"><h2>${T('Réglages', 'Settings')}</h2><div>${inter('ed-inv:genres', T('Classement femmes et hommes', 'Women’s and men’s rankings'), c.genres)}${inter('ed-inv:accepter', T('Accepter chaque inscription', 'Approve each sign-up'), c.accepter)}${inter('ed-inv:public', T('Classement visible en direct', 'Live public ranking'), c.public)}</div></section>
      <section class="suite" style="display:flex;gap:20px">${btn('c-dupliquer', T('Dupliquer', 'Duplicate'))}${btn('c-supprimer', T('Supprimer', 'Delete'))}</section></div></div>`; };

  // ---------- screens ----------
  function tv(c) {
    const ret = `<a class="retour" href="#/contests/${c.id}" aria-label="${T('Quitter', 'Exit')}">${ic('ret')}</a>${esc(c.nom)}`, plein = btn('plein', T('Plein écran', 'Full screen'));
    if (c.phase === 'avenir') return [ret, plein, `<div class="depart">${hero(c, 'grand')}<div class="depart-bas">${c.texte ? `<p>${esc(c.texte)}</p>` : ''}${chif([[T('Blocs', 'Problems'), c.blocs.length], [T('Inscrits', 'Signed up'), places(c)], [T('Chrono', 'Timer'), resumeChrono(c)]])}<div class="d hm" style="text-align:center">${qr('site', 150)}<div class="g p" style="margin-top:8px">${T('S’inscrire', 'Sign up')}</div></div></div></div>`, 'nuit'];
    const b = D.classer(c), h = D.horloge(c), tot = k => somme(b, x => x[k]);
    return [ret, (c.fige && c.phase === 'direct' ? `<span class="etat">${T('Classement figé', 'Ranking frozen')}</span>` : '') + plein, `<div class="tete" style="padding:20px 0"><div><div class="g p" id="chrono-t">${c.phase === 'direct' ? h.t : PH.fini}</div><div class="n gros" id="chrono">${chrono(c.phase === 'direct' ? h.ms : 0)}</div></div>${chif([['Tops', nb(tot('t')), 'c-tops'], [T('Essais', 'Attempts'), nb(tot('e')), 'c-essais'], [T('Grimpeurs', 'Climbers'), c.grimpeurs.length]])}<div class="d hm" style="text-align:center">${qr('tv', 150)}<div class="g p" style="margin-top:8px">${T('Suivre', 'Follow')}</div></div></div>${tableau(c, 8, (c.phase === 'direct' && c.fige) || b)}`, 'nuit'];
  }
  const ONG = [['', T('Suivi', 'Overview')], ['blocs', T('Blocs', 'Problems')], ['page', T('Page', 'Page')], ['regle', T('Règle', 'Rules')]];
  const vue = (id, sous = '') => {
    const c = contest(id);
    if (!c) return [T('Contests', 'Comps'), btn('contest', T('Créer un contest', 'Create a comp'), 'plein'), ['direct', 'avenir', 'fini'].map(p => [p, E.contests.filter(x => x.phase === p)]).filter(x => x[1].length).map(([p, l]) => `<section class="suite"><h2>${PH[p]}</h2><div>${l.map(x => `<a class="rang" href="#/contests/${x.id}" style="min-height:76px">${x.img ? `<img class="ph" src="${esc(x.img)}" alt="" width="52" height="52">` : `<span class="ph" style="width:52px;height:52px;background:${COUL[x.teinte][0]}"></span>`}<div><b style="font-size:17px">${esc(x.nom)}</b><div class="g p">${periode(x.debut, x.fin)}</div></div><span class="x"><span class="n" style="font-size:26px">${places(x)}</span><span class="g">${ic('suite', 18)}</span></span></a>`).join('')}</div></section>`).join('') || `<p class="vide">${T('Aucun contest', 'No comps')}</p>`];
    if (sous === 'tv') return tv(c);
    const corps = { blocs: ongletBlocs, page: ongletPage, regle: ongletRegle }[sous];
    const tele = `<a class="btn" href="#/contests/${c.id}/tv">${T('Télé', 'TV')}</a>`, actions = c.phase === 'avenir' ? tele + btn('annonce-contest:' + c.id, T('Annoncer', 'Announce')) + btn('demarrer:' + c.id, T('Démarrer', 'Start'), 'plein') : c.phase === 'direct' ? tele + btn('cloturer:' + c.id, T('Clôturer', 'Close'), 'plein') : btn('export-contest:' + c.id, T('Exporter', 'Export'), 'plein');
    const nav = `<div class="outils-liste haut"><div class="seg">${ONG.map(([k, t]) => `<a href="#/contests/${c.id}${k && '/' + k}"${k === (corps ? sous : '') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>${sous === 'blocs' ? `${choixTri('triB')}<span class="d"></span>${btn('bloc-plus', T('Ajouter un bloc', 'Add a problem'))}` : ''}</div>`;
    return [`<a class="retour" href="#/contests" aria-label="${T('Tous les contests', 'All comps')}">${ic('ret')}</a>${esc(c.nom)}`, `<span class="g nw">${c.phase === 'direct' ? '<i class="point"></i>' : ''}${PH[c.phase]}</span>${actions}`, nav + (corps || suivi)(c)];
  };

  // ---------- actions ----------
  const ici = () => contest(route()[1]), inscrire = (c, [p, cat, niv]) => c.grimpeurs.push(D.grimpeur(p, cat, niv));
  const gardeFige = c => { c.fige = null; };
  const majApercu = () => { const a = cible(); if (!a) return; if (route()[0] === 'annonces') { const f = $('#fil article'); if (f) f.outerHTML = o.post(a); } else { const t = $('#ap'); if (t) { const y = $('.fil', t).scrollTop; t.outerHTML = telContest(a); $('#ap .fil').scrollTop = y; } const h1 = $('h1'); if (h1) { const n = [...h1.childNodes].find(x => x.nodeType === 3); if (n) n.data = a.nom; } } };
  const A = {
    cat(c) { E.cat = c; afficher(); },
    contest() { const m = [...Object.entries(D.MODELES).map(([k, [t]]) => [k, t]), ...E.contests.map(c => ['copie:' + c.id, `${T('Copie', 'Copy')}, ${esc(c.nom)}`])]; feuille(T('Créer un contest', 'Create a comp'), `<form data-f="contest">${ch(T('Nom', 'Name'), '<input name="nom" required maxlength="60" autocomplete="off">')}${ch(T('Modèle', 'Template'), `<select name="modele">${opts(m)}</select>`)}<div class="duo dates">${ch(T('Début', 'Start'), '<input name="debut" type="datetime-local" required value="2027-01-14T19:00">')}${ch(T('Fin', 'End'), '<input name="fin" type="datetime-local" required value="2027-01-14T22:00">')}</div><div class="duo">${ch(T('Places', 'Spots'), `<input name="places" type="number" inputmode="numeric" min="1" max="5000" placeholder="${T('Sans limite', 'No limit')}">`)}${ch(T('Blocs', 'Problems'), `<input name="nb" type="number" inputmode="numeric" min="1" max="200" placeholder="${T('Selon le modèle', 'As in template')}">`)}</div>${pied(T('Créer', 'Create'))}</form>`); },
    accepter(x) { const [id, i] = x.split('/'), c = contest(id), d = c.demandes.splice(+i, 1)[0]; inscrire(c, d); afficher(); dire(`@${esc(d[0])} ${T('est inscrit', 'is in')}`); },
    refuser(x) { const [id, i] = x.split('/'), c = contest(id), d = c.demandes.splice(+i, 1)[0]; afficher(); dire(`@${esc(d[0])} ${T('refusé', 'declined')}`, () => { c.demandes.splice(+i, 0, d); afficher(); }); },
    'accepter-tous'(id) { const c = contest(id), l = c.demandes.splice(0); l.forEach(d => inscrire(c, d)); afficher(); dire(pl(l.length, 'inscription acceptée', 'sign-up accepted', 'inscriptions acceptées', 'sign-ups accepted')); },
    demarrer(id) { const c = contest(id); Object.assign(c, { phase: 'direct', ecoule: 0, plus: 0, pause: false, fige: null }); aller('contests/' + id); },
    cloturer(id) { const c = contest(id); c.phase = 'fini'; afficher(); dire(T('Contest clôturé', 'Comp closed'), () => { c.phase = 'direct'; afficher(); }); },
    'c-pause'() { const c = ici(); c.pause = !c.pause; afficher(); }, 'c-plus'() { const c = ici(); c.plus += 5 * M; gardeFige(c); afficher(); dire(T('5 minutes ajoutées', '5 minutes added')); }, 'c-suivant'() { const c = ici(); c.ecoule += D.horloge(c).ms; c.ecoule = Math.round(c.ecoule); if (D.horloge(c).fin) c.phase = 'fini'; afficher(); },
    'c-dupliquer'() { const c = ici(), id = 'c' + Date.now().toString(36); E.contests.push({ ...structuredClone({ ...c, fige: null }), id, nom: `${c.nom} 2`, phase: 'avenir', grimpeurs: [], demandes: [], ecoule: 0, plus: 0, pause: false }); aller(`contests/${id}/page`); dire(T('Contest dupliqué', 'Comp duplicated')); },
    'c-supprimer'() { const c = ici(), l = E.contests; E.contests = l.filter(x => x !== c); aller('contests'); dire(T('Contest supprimé', 'Comp deleted'), () => { E.contests = l; afficher(); }); },
    'annonce-contest'(id) { const c = contest(id); nouvelle({ genre: 'evenement', titre: c.nom, texte: c.texte || T('Inscription dans l’app.', 'Sign up in the app.'), quand: local(c.debut), fin: local(c.fin), cles: c.cles, rub: c.rub, img: c.img }); },
    'export-contest'(id) { const c = contest(id), z = c.bareme !== 'tops', p = auxPoints(c); telecharger(`krimp-contest-${id}.csv`, [[T('place', 'rank'), T('pseudo', 'name'), T('catégorie', 'category'), T('niveau', 'level'), ...(p ? ['points'] : []), 'tops', ...(z ? ['zones'] : []), T('essais', 'attempts'), ...c.blocs.map(b => `${b.n} ${cn(b.c)}`)], ...D.classer(c).map(x => [x.r, x.nom, c.equipe > 1 ? '' : x.gs[0].cat, c.equipe > 1 ? '' : c.niveaux[D.niveauDe(c, x.gs[0])], ...(p ? [x.p] : []), x.t, ...(z ? [x.z] : []), x.e, ...c.blocs.map(b => x.gs.map(g => { const r = g.res[b.n]; return !r ? '' : r.t || (z && r.z ? 'Z' + r.z : 0); }).join(' / '))])]); },
    // problems
    'bloc-pas'(x) { const [n, k, d] = x.split('/'), c = ici(), b = c.blocs.find(y => y.n === +n); b[k] = Math.max(0, Math.min(k === 'z' ? 4 : 3, b[k] + +d)); if (!b.z && !b.t) b[k] = 1; gardeFige(c); afficher(); },
    'bloc-tous'(x) { const [k, d] = x.split('/'), c = ici(), v = new Set(c.blocs.map(b => b[k])), w = v.size > 1 ? Math.max(...v) : Math.max(0, Math.min(k === 'z' ? 4 : 3, [...v][0] + +d)); c.blocs.forEach(b => { b[k] = w; if (!b.z && !b.t) b[k === 'z' ? 't' : 'z'] = 1; }); gardeFige(c); afficher(); },
    'bloc-plus'() { const c = ici(), n = Math.max(0, ...c.blocs.map(b => b.n)) + 1, der = c.blocs.at(-1); c.blocs.push({ ...(der || D.blocsContest(1)[0]), n, nom: '' }); E.triB = 'n'; A['bloc-c'](n); afficher(); },
    'bloc-c'(n) { const c = ici(), b = c.blocs.find(y => y.n === +n); feuille(`${T('Bloc', 'Problem')} ${b.n}`, `<form data-f="bloc-c:${b.n}"><div class="chips" role="group" aria-label="${T('Couleur', 'Colour')}">${Object.keys(COUL).map(k => `<button type="button" class="chip" data-a="coul-ajout:${k}" aria-pressed="${k === b.c}">${puce(k)}${cn(k)}</button>`).join('')}</div><input type="hidden" name="c" value="${b.c}"><div class="duo">${ch(T('Numéro', 'Number'), `<input name="n" type="number" inputmode="numeric" min="1" max="999" required value="${b.n}">`)}${c.support === 'kilter' ? ch(T('Inclinaison', 'Angle'), `<input name="angle" type="number" inputmode="numeric" min="0" max="70" step="5" value="${b.angle}">`) : ch(T('Nom', 'Name'), `<input name="nom" maxlength="40" autocomplete="off" value="${esc(b.nom)}">`)}</div><div class="pied">${btn('bloc-moins:' + b.n, T('Retirer', 'Remove'), '', `type="button"${c.blocs.length < 2 ? ' disabled' : ''}`)}<button class="btn plein">${T('Enregistrer', 'Save')}</button></div></form>`); },
    'bloc-moins'(n) { const c = ici(), l = c.blocs; c.blocs = l.filter(b => b.n !== +n); o.fermer(); gardeFige(c); afficher(); dire(T('Bloc retiré', 'Problem removed'), () => { c.blocs = l; afficher(); }); },
    // rules and page
    chr(k) { const c = ici(); c.chr.mode = k; c.ecoule = c.phase === 'direct' && k !== 'global' ? 0 : c.ecoule; gardeFige(c); afficher(); }, equipe(n) { ici().equipe = +n; gardeFige(ici()); afficher(); }, teinte(k) { ici().teinte = k; afficher(); },
    'ed-inv'(k) { const c = cible(); c[k] = !c[k]; E.cat = ''; afficher(); }, 'ed-moins'(x) { const [k, i] = x.split('/'); cible()[k].splice(+i, 1); E.niv = ''; afficher(); },
    'niv-plus'() { const c = ici(); c.niveaux.push(T('Nouveau niveau', 'New level')); E.niv = ''; afficher(); $(`#ed-niveaux-${c.niveaux.length - 1}`)?.select(); },
    'cle-plus'() { const c = cible(), d = c.debut ? local(c.debut) : c.quand || ''; c.cles.push({ t: '', d }); afficher(); $(`#ed-cles-${c.cles.length - 1}-t`)?.focus(); },
    'rub-plus'(t) { const c = cible(); c.rub.push({ t, x: '' }); E.ap[c.debut ? c.id : 'a' + c.id] = 'infos'; afficher(); $(`#ed-rub-${c.rub.length - 1}-${t ? 'x' : 't'}`)?.focus(); },
    'ed-img'(n) { cible().img = n && `img/murs/${n}.jpg`; afficher(); },
    ap(x) { const [id, k] = x.split('/'); E.ap[id] = k; if (id[0] === 'a' && route()[0] === 'annonces') { const a = [...(brouillon() ? [brouillon()] : []), ...E.annonces].find(y => 'a' + y.id === id), el = document.querySelector(`[data-a^="ap:${id}/"]`)?.closest('article'); if (a && el) el.outerHTML = o.post(a); } else majApercu(); },
  };
  const F = {
    contest(f) {
      const id = 'c' + Date.now().toString(36), debut = new Date(f.debut), fin = new Date(f.fin); if (fin <= debut) fin.setTime(+debut + 180 * M);
      const comm = { id, nom: f.nom, phase: 'avenir', debut, fin }, src = f.modele.startsWith('copie:') && contest(f.modele.slice(6));
      const c = src ? { ...structuredClone({ ...src, fige: null }), ...comm, cles: [], grimpeurs: [], demandes: [], ecoule: 0, plus: 0, pause: false } : D.nouveauContest(f.modele, { ...comm, nb: +f.nb || 0 });
      if (src && +f.nb) c.blocs = D.blocsContest(+f.nb); c.places = +f.places || (src ? src.places : 0); if (c.chr.mode === 'global') c.chr.duree = Math.round((fin - debut) / M);
      E.contests.push(c); aller(`contests/${id}/page`); dire(T('Contest créé', 'Comp created'));
    },
    'bloc-c'(f, n) { const c = ici(), b = c.blocs.find(y => y.n === +n), v = +f.n; if (v !== b.n) { const x = c.blocs.find(y => y.n === v); if (x) return dire(`${T('Numéro déjà pris', 'Number already used')} : ${v}`); c.grimpeurs.forEach(g => { if (g.res[b.n]) { g.res[v] = g.res[b.n]; delete g.res[b.n]; } }); b.n = v; } b.c = f.c; if ('nom' in f) b.nom = f.nom; if ('angle' in f) b.angle = f.angle; afficher(); },
  };
  const CH = {
    niv(el) { E.niv = el.value; afficher(); }, 'tri-contest'(el) { E[el.dataset.k] = el.value; afficher(); },
    pts(el) { ici().blocs.find(b => b.n === +el.dataset.n).p = Math.max(0, +el.value || 0); gardeFige(ici()); }, 'pts-tous'(el) { ici().blocs.forEach(b => { b.p = Math.max(0, +el.value || 0); const i = document.getElementById('pts-' + b.n); if (i) i.value = b.p; }); gardeFige(ici()); },
    ed(el) {
      const a = cible(), k = el.dataset.k, t = el.dataset.t; let v = el.value;
      if (t === 'd') { v = new Date(v); if (isNaN(v)) return; }
      if (t === 'n') v = Math.max(0, Math.min(+el.max || Infinity, Math.round(+v || 0))); if (t === 'n' && !v && +el.min > 0 && !el.placeholder) return;
      ecrire(a, k, v); if (k === 'egalite' && a.egalite2 === v) a.egalite2 = 'aucun'; if (k === 'gel') a.gel = +v;
      if (t === 'd') { if (a.fin <= a.debut) { a.fin = new Date(+a.debut + 180 * M); const f = $('#ed-fin'); if (f && el !== f) f.value = local(a.fin); } if (a.chr.mode === 'global') a.chr.duree = Math.round((a.fin - a.debut) / M); }
      if (a.grimpeurs) gardeFige(a); el.dataset.r ? afficher() : majApercu();
    },
    'ed-photo'(el) { if (el.files[0]) { cible().img = URL.createObjectURL(el.files[0]); afficher(); } },
  };

  // ---------- one second of a live comp ----------
  const alea = l => l[Math.floor(Math.random() * l.length)], mettre = (id, t) => { const x = document.getElementById(id); if (x) x.textContent = t; };
  function tic(sec, r, id, sous) {
    for (const c of E.contests) if (c.phase === 'direct' && !c.pause) { c.ecoule += 1000; const h = D.horloge(c); if (h.fin) { c.phase = 'fini'; if (r === 'contests' && id === c.id && !o.ouvert()) afficher(); } else if (c.gel && !c.fige && h.reste <= c.gel * M) { c.fige = D.classer(c); if (r === 'contests' && id === c.id && sous === 'tv') afficher(); } }
    const c = r === 'contests' && contest(id); if (!c) return;
    if (c.phase === 'direct' && !c.pause) {
      const h = D.horloge(c); mettre('chrono', chrono(h.ms)); mettre('chrono-t', h.t);
      if (sec % 3 === 0 && c.grimpeurs.length) {
        let monte = null; for (let k = 0; k < 4; k++) { const g = alea(c.grimpeurs), b = alea(c.blocs.filter(x => D.ouvert(c, g, x) && x.d < g.niv + .35)); if (b && D.essayer(g, b, Math.random)) monte = g; }
        const b = D.classer(c), corps = $('#classement'), tele = sous === 'tv'; mettre('c-essais', nb(somme(b, x => x.e))); mettre('c-tops', nb(somme(b, x => x.t)));
        if (corps && !(tele && c.fige)) corps.innerHTML = rangs(c, tele ? 8 : 10, monte, tele ? b : undefined); if ($('#moins')) $('#moins').innerHTML = listeBlocs(c);
      }
    }
    if (c.phase === 'avenir' && !sous && sec % 6 === 0 && c.grimpeurs.length + c.demandes.length < Math.min(c.places || 99, 8) && !o.ouvert()) { const p = ['lou.grimpe', 'maxou', 'ines.b', 'théo_v', 'camille', 'yan.k', 'sofia', 'remi31'].find(n => !c.demandes.some(d => d[0] === n) && !c.grimpeurs.some(g => g.nom === n)); if (p) { const d = [p, alea(['F', 'H']), .15 + Math.random() * .65]; c.accepter ? c.demandes.push(d) : inscrire(c, d); afficher(); } }
  }
  return { vue, A, F, CH, tic, contest, detail, cles, rubriques, visuel, periode };
}
