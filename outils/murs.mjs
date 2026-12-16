// Draws one fake wall per sample problem (no photo of a real gym): img/murs/<n>.jpg, img/murs/v/<n>.jpg (thumbnail) + js/murs.js (hold positions, for the fall map).
// node outils/murs.mjs   (needs Google Chrome)
import { writeFileSync, mkdtempSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os';
globalThis.location = { search: '' }; const { blocs, rng } = await import('../js/donnees.js'), { PRISES } = await import('../js/prises.js');
const R = new URL('..', import.meta.url).pathname, TMP = mkdtempSync(tmpdir() + '/murs-'), CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FORMES = Object.values(PRISES).flat().map(p => [...p.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]])).filter(p => p.length > 12);
const C = { Jaune: '#f0bd12', Vert: '#2fae55', Bleu: '#1f66d8', Rouge: '#d92b2f', Violet: '#7d4bc4', Noir: '#25262a', Rose: '#e46aa5', Orange: '#f07d28' };
const TONS = { Dalle: ['#d9c7a6', '#c9b48f'], Angle: ['#cfd4d6', '#aeb7bb'], Fronton: ['#9fb3c4', '#869cb0'], 'Dévers': ['#d8d3ca', '#c2bcb0'], Proue: ['#dcc9aa', '#a9b2b6'], Toit: ['#b9c2c7', '#a0abb1'] };
const W = 900, H = 1200, pos = {};
for (const b of blocs()) {
  const r = rng(b.n * 97 + 5), poses = [], [A, B] = TONS[b.s], libre = (x, y, t) => poses.every(p => Math.hypot(p.x - x, p.y - y) > (p.t + t) * .62);
  const pose = (x, y, t, c, cible) => { const f = FORMES[Math.floor(r() * FORMES.length)], a = r() * 6.283, k = t / 100; poses.push({ x, y, t, c, cible, d: 'M' + f.map(([u, v]) => { u = (u - 50) * k; v = (v - 50) * k; return `${(x + u * Math.cos(a) - v * Math.sin(a)).toFixed(1)} ${(y + u * Math.sin(a) + v * Math.cos(a)).toFixed(1)}`; }).join('L') + 'Z' }); };
  let x = 330 + r() * 240; const nh = 6 + Math.floor(r() * 4);
  for (let i = 0; i < nh; i++) { pose(x, 1090 - i * 970 / (nh - 1) - r() * 22, 78 + r() * 46, C[b.c], true); x = Math.max(170, Math.min(730, x + (r() - .5) * 380 + (i % 2 ? 40 : -40))); }
  const autres = Object.keys(C).filter(k => k !== b.c);
  for (let i = 0, t = 0; i < 24 && t < 900; t++) { const s = r() < .2 ? 120 + r() * 50 : 46 + r() * 46, u = 40 + r() * 820, v = 40 + r() * 1120; if (libre(u, v, s + 34)) { pose(u, v, s, C[autres[Math.floor(r() * autres.length)]]); i++; } }
  const bord = 250 + r() * 400, pente = (r() - .5) * 420, vx = r() < .5 ? 90 : 560, vy = 330 + r() * 260;
  let trous = ''; for (let i = 0; i < 12; i++) for (let j = 0; j < 16; j++) trous += `<circle cx="${38 + i * 75 + (j % 2) * 18}" cy="${36 + j * 75}" r="3.1"/>`;
  writeFileSync(TMP + '/w.html', `<style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="4" seed="${b.n}" result="n"/><feColorMatrix in="n" values="0 0 0 0 .25  0 0 0 0 .2  0 0 0 0 .15  .55 0 0 0 -.2"/><feComposite in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
<filter id="h" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="a"/><feDiffuseLighting in="a" surfaceScale="11" diffuseConstant="1.15" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.1" k2=".06" result="m"/>
<feSpecularLighting in="a" surfaceScale="9" specularConstant=".5" specularExponent="22" lighting-color="#fff" result="k"><feDistantLight azimuth="235" elevation="55"/></feSpecularLighting><feComposite in="m" in2="k" operator="arithmetic" k2="1" k3=".55" result="o"/><feComposite in="o" in2="SourceAlpha" operator="in" result="p"/>
<feDropShadow in="SourceAlpha" dx="9" dy="15" stdDeviation="8" flood-color="#000" flood-opacity=".5" result="q"/><feMerge><feMergeNode in="q"/><feMergeNode in="p"/></feMerge></filter>
<linearGradient id="v" x2=".35" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs>
<g filter="url(#b)"><rect width="${W}" height="${H}" fill="${A}"/><path d="M${bord} 0L${W} 0L${W} ${H}L${bord + pente} ${H}Z" fill="${B}"/></g><g fill="#2a2622" opacity=".5">${trous}</g>
<path d="M${bord} 0L${bord + pente} ${H}" stroke="#000" stroke-opacity=".3" stroke-width="4"/>
<g style="filter:drop-shadow(8px 14px 9px #0007)"><path d="M${vx} ${vy}l150 -80l120 130l-170 70Z" fill="#8b9297"/><path d="M${vx} ${vy}l150 -80l-20 105Z" fill="#b4babd"/><path d="M${vx + 150} ${vy - 80}l120 130l-140 -25Z" fill="#99a0a5"/></g>
${poses.map(p => `<g filter="url(#h)"><path d="${p.d}" fill="${p.c}"/></g><circle cx="${p.x}" cy="${p.y}" r="${Math.max(3.5, p.t / 17)}" fill="#1a1a1a" opacity=".75"/>`).join('')}
<rect width="${W}" height="${H}" fill="url(#v)"/></svg>`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${TMP}/m.png`, 'file://' + TMP + '/w.html'], { stdio: 'ignore' });
  execFileSync('sips', ['-Z', '800', '-s', 'format', 'jpeg', '-s', 'formatOptions', '68', TMP + '/m.png', '--out', `${R}img/murs/${b.n}.jpg`], { stdio: 'ignore' });
  const t = poses.filter(p => p.cible)[Math.floor(nh / 2)], cx = Math.round(Math.max(0, Math.min(W - 420, t.x - 210))), cy = Math.round(Math.max(0, Math.min(H - 525, t.y - 262)));
  execFileSync('sips', ['-c', '525', '420', '--cropOffset', String(cy), String(cx), '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', TMP + '/m.png', '--out', `${R}img/murs/v/${b.n}.jpg`], { stdio: 'ignore' }); execFileSync('sips', ['-Z', '200', `${R}img/murs/v/${b.n}.jpg`], { stdio: 'ignore' });
  pos[b.n] = poses.filter(p => p.cible).map(p => [+(p.x / W * 100).toFixed(1), +(p.y / H * 100).toFixed(1)]);
}
writeFileSync(R + 'js/murs.js', '// written by outils/murs.mjs: hold positions of each wall, in % of the photo, bottom to top\nexport const MURS = ' + JSON.stringify(pos) + ';\n'); console.log(Object.keys(pos).length, 'murs');
