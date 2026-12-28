'use strict';
/* Aussehen der Hauptfigur: Statur, Gesicht, Haare, Kleidung. Dazu die passende Anrede in Gesprächen */
const LKC = {
  skin: { heller: '#f8d8b8', hell: '#f0bc8c', sand: '#dca070', bronze: '#c08050', braun: '#96603c', dunkel: '#6c4430', tief: '#4c3024' },
  hair: { schwarz: '#221a1c', braun: '#4a2a1c', kastanie: '#74402a', rot: '#a8482a', kupfer: '#c8702c', blond: '#d8b060', hell: '#ecdca0', grau: '#8c8884', weiss: '#dcd8cc' },
  hat: { leder: '#a8703c', dunkel: '#4a3428', schwarz: '#2a2428', sand: '#d0b080', weiss: '#ece0c4', grau: '#7c7874', rot: '#8c3028', gruen: '#56683c', blau: '#3c5470' },
  coat: { staub: '#b87c44', dunkel: '#5c3c28', schwarz: '#302a30', grau: '#706c70', sand: '#d0b484', rot: '#94302a', gruen: '#4c6440', blau: '#345478', lila: '#5c3c60', tuerkis: '#2c7470' },
  shirt: { leinen: '#f4e8cc', weiss: '#fbf6ea', blau: '#88a4c0', rot: '#b8483c', gruen: '#7c9060', gelb: '#e0b458', rose: '#d89898', schwarz: '#3c363c' },
  vest: { blau: '#48628c', braun: '#6c4830', schwarz: '#2c282e', rot: '#8c2c30', gruen: '#4c6844', gold: '#b0863c', lila: '#644470' },
  pants: { jeans: '#46618f', dunkel: '#343c50', braun: '#6c5038', sand: '#a88c60', schwarz: '#2c2a30', grau: '#6c6a70', gruen: '#545c3c', rot: '#74322c' },
  scarf: { rot: '#e03428', blau: '#3c6cb0', gelb: '#e8b030', gruen: '#4c8c50', weiss: '#ece4d0', schwarz: '#2c282c', lila: '#8c4c94', tuerkis: '#30988c' }
};
const LKH = { kurz: 'Kurz', lang: 'Lang und offen', zopf: 'Zurückgebunden', flecht: 'Geflochten', dutt: 'Dutt', glatze: 'Glatze' }, LKB = { stoppel: 'Stoppeln', glatt: 'Glatt', schnurr: 'Schnurrbart', voll: 'Vollbart', lang: 'Langer Bart' };
const LKT = { cow: 'Cowboyhut', flat: 'Flacher Hut', bowler: 'Melone', sombrero: 'Sombrero', tuch: 'Kopftuch', ohne: 'Ohne Hut' }, LKM = { mantel: 'Mantel', poncho: 'Poncho', ohne: 'Ohne Mantel' };
const LOOK0 = { g: 0, skin: 'hell', hs: 'kurz', hair: 'braun', bd: 'stoppel', ht: 'cow', hat: 'leder', ck: 'mantel', coat: 'staub', shirt: 'leinen', vest: 'blau', pants: 'jeans', scarf: 'rot' };
const LOOK1 = { g: 1, skin: 'hell', hs: 'flecht', hair: 'kastanie', bd: 'glatt', ht: 'cow', hat: 'dunkel', ck: 'mantel', coat: 'rot', shirt: 'leinen', vest: 'braun', pants: 'dunkel', scarf: 'gelb' };
let lookSel = null, lkE = null, lkNew = false;
const isW = () => !!(S && S.look && S.look.g);
function lookOpt(L = S && S.look) {
  if (!L) return {}; const c = (k, v) => LKC[k][v || L[k]], h = c('hair') || '#4a2a1c', o = { lk: 1, fem: L.g ? 1 : 0, skin: c('skin'), hair: h, shirt: c('shirt'), pants: c('pants'), vest: c('vest'), scarf: c('scarf'), stub: !L.g && L.bd === 'stoppel' ? 1 : 0 };
  if (!L.g) { if (L.bd === 'schnurr') o.stache = h; if (L.bd === 'voll' || L.bd === 'lang') o.beard = h; if (L.bd === 'lang') o.longbeard = 1; }
  if (L.hs === 'lang') o.long = 1; if (L.hs === 'zopf') o.tail = 1; if (L.hs === 'flecht') o.braid = 1; if (L.hs === 'dutt') o.bun = 1; if (L.hs === 'glatze') o.bald = 1; o.tie = o.scarf || '#7a2430';
  if (L.ht === 'ohne') o.hat = undefined; else { o.hat = c('hat'); o.hatk = L.ht; o.band = L.ht === 'tuch' ? '#e8dcc0' : dark(o.hat, .5); }
  o.coat = L.ck === 'ohne' ? undefined : c('coat'); o.poncho = L.ck === 'poncho' ? 1 : 0; if (o.poncho) o.stripe = light(o.coat, .4); o.boots = dark(o.pants, .1) === o.pants ? '#5a3422' : L.g ? '#4c2c20' : '#5a3422'; return o;
}
const titleLook = () => mode === 'title' && saved ? saved.look : S && S.look || lookSel;
/* Nach einer Änderung alles neu zeichnen, was die Figur zeigt */
function lookFresh() { if (S && S.look) S.look = { ...LOOK0, ...S.look }; for (const k in heroCache) delete heroCache[k]; delete iconURL.p_hero; titleC = null; if (S) wear(); }

/* ---------- Anrede: Texte sind für einen Mann geschrieben, für die Protagonistin werden die Stellen ersetzt ---------- */
const FEM = [['Danke, Fremder.', 'Danke, Fremde.'], ['bleibt Freund.', 'bleibt eine Freundin.'], ['Der Held der Nacht!', 'Die Heldin der Nacht!'], ['Eine Mutter hat ihren Sohn nach Ihnen benannt. Sie', 'Eine Mutter hat ihre Tochter nach Ihnen benannt. Sie'], ['„Bitte, Mister.', '„Bitte, Miss.'], ['„Mister, mein Amt', '„Miss, mein Amt'], ['ein Tor, mein Sohn.', 'ein Tor, meine Tochter.'], ['„Pech, mein Freund.', '„Pech, meine Liebe.'], ['Sie sind der mit der Farm.', 'Sie sind die mit der Farm.'], ['Du bist der mit den vier Tagen.', 'Du bist die mit den vier Tagen.'], ['Du bist der Erste, der', 'Du bist die Erste, die'], ['Weil du der Erste bist, der', 'Weil du die Erste bist, die'], ['Tritt näher, Kopfgeldjäger.', 'Tritt näher, Kopfgeldjägerin.'], ['Du bist nicht der Einzige, der', 'Du bist nicht die Einzige, die'], ['Kluger Mann. Der Whiskey', 'Kluge Frau. Der Whiskey'], ['Ein Mann, der rechnen kann.', 'Eine Frau, die rechnen kann.'], ['du bist ein Mann mit einem Loch', 'du bist eine Frau mit einem Loch'], ['wie jemand, der schon einmal', 'wie jemand, die schon einmal'], ['ein teurer Ratgeber', 'eine teure Ratgeberin']];
const fm = s => { if (typeof s === 'string' && isW()) for (const [a, b] of FEM) if (s.includes(a)) s = s.split(a).join(b); return s; };
{ const o = openPanel; openPanel = (h, b, c) => o(h, fm(b), c); const t = toast; toast = (s, b) => t(fm(s), b); }

/* ---------- Bildschirm zum Gestalten ---------- */
const LKR = [['skin', 'Haut'], ['hs', 'Frisur', LKH], ['hair', 'Haarfarbe'], ['bd', 'Bart', LKB], ['ht', 'Kopfbedeckung', LKT], ['hat', 'Hutfarbe'], ['ck', 'Oberteil', LKM], ['coat', 'Farbe des Oberteils'], ['shirt', 'Hemd'], ['vest', 'Weste'], ['pants', 'Hose'], ['scarf', 'Halstuch']], LKO = ['vest', 'scarf'];
let lkTab = 0; const LKTAB = [['Körper', ['skin', 'hs', 'hair', 'bd']], ['Hut und Mantel', ['ht', 'hat', 'ck', 'coat']], ['Kleidung', ['shirt', 'vest', 'pants', 'scarf']]];
function lookPic() { const c = $('lkc'); if (!c) return; const g = c.getContext('2d'), k = 2.75, f = fig({ ...HOPT, ...lookOpt(lkE) }, { w: 76, h: 100, n: 1, foot: 95, k, rows: [0, 2, 1] }), q = f.hd; c.width = 456; c.height = 200; g.imageSmoothingEnabled = false; for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(76 + i * 152, 188, 48, 8, 0, 0, 7); g.fill(); g.drawImage(q, 0, i * 200, 152, 200, i * 152, 0, 152, 200); } }
function lookHtml() {
  const L = lkE, R = Object.fromEntries(LKR.map(r => [r[0], r])), sw = k => { const [, n, T] = R[k]; if (k === 'bd' && L.g) return ''; if (k === 'hat' && L.ht === 'ohne' || k === 'coat' && L.ck === 'ohne' || k === 'hair' && L.hs === 'glatze' && (L.g || L.bd === 'glatt')) return '';
    return `<div class="lkr"><h3>${n}</h3><div class="lks">${T ? Object.keys(T).map(v => `<button data-act="lkset:${k}:${v}" class="${L[k] === v ? 'on' : ''}">${T[v]}</button>`).join('') : (LKO.includes(k) ? `<button data-act="lkset:${k}:" class="${L[k] ? '' : 'on'}">Ohne</button>` : '') + Object.entries(LKC[k]).map(([v, c], i) => `<button data-act="lkset:${k}:${v}" class="sw ${L[k] === v ? 'on' : ''}" style="--c:${c}" aria-label="${n}, Farbe ${i + 1}"></button>`).join('')}</div></div>`; };
  const w = !lkNew && S && S.wear && WEAR[S.wear] ? `<p class="note">Du trägst gerade „${WEAR[S.wear].n}“ aus Chaskas Tipi. Gesicht und Haare siehst du sofort, die eigene Kleidung erst ohne dieses Gewand. ${btn('lkbare', 'Eigene Kleidung anziehen')}</p>` : '';
  return `<div class="lk"><div class="lkp"><canvas id="lkc" width="456" height="200" aria-label="Vorschau von vorn, der Seite und hinten"></canvas><div class="lks g2"><button data-act="lkg:0" class="${L.g ? '' : 'on'}">Mann</button><button data-act="lkg:1" class="${L.g ? 'on' : ''}">Frau</button></div><div class="btns">${btn('lkrnd', 'Zufällig')}${btn('lkdone', lkNew ? 'Los geht’s' : 'Übernehmen', true, 'main')}</div></div><div><nav>${LKTAB.map(([n], i) => btn('lktab:' + i, n, true, lkTab === i ? 'on' : '')).join('')}</nav>${LKTAB[lkTab][1].map(sw).join('')}</div></div>${w}`;
}
const LKHEAD = '<div><h2>Wer reitet nach Cinder Creek?</h2><p>Du kannst dein Aussehen später jederzeit ändern</p></div>';
function lookShow() {
  if (lkNew) { const s = $('body') ? $('body').scrollTop : 0; $('panel').className = 'night wide'; $('panel').innerHTML = `<header>${LKHEAD}<button data-act="lkback" class="x">Zurück</button></header><div id="body">${lookHtml()}</div>`; $('body').scrollTop = s; $('modal').className = 'on'; }
  else { panel = lookShow; openPanel(LKHEAD, lookHtml(), 'night wide'); } lookPic();
}
function lookNew() { lkNew = true; lkTab = 0; lkE = { ...(lookSel || LOOK0) }; $('title').className = ''; lookShow(); }
function openLook() { if (S.pro || HL || !['play', 'room', 'panel'].includes(mode)) return; lkNew = false; lkTab = 0; lkE = { ...(S.look || LOOK0) }; lookShow(); }
Object.assign(ACT, {
  look: openLook, lktab: i => { lkTab = +i; lookShow(); }, lkset: (k, v) => { lkE[k] = v || ''; lookShow(); },
  lkg: g => { if (lkE.g === +g) return; const a = lkE.g ? LOOK1 : LOOK0, same = Object.keys(a).every(k => a[k] === lkE[k]); lkE = same ? { ...(+g ? LOOK1 : LOOK0) } : { ...lkE, g: +g }; lookShow(); },
  lkrnd: () => { const g = Math.random() < .5 ? 1 : 0, r = o => pick(Object.keys(o)); lkE = { g, bd: g ? 'glatt' : r(LKB), hs: g ? pick(['kurz', 'lang', 'zopf', 'flecht', 'dutt']) : pick(['kurz', 'kurz', 'lang', 'zopf', 'glatze']), ht: pick(['cow', 'cow', 'cow', 'flat', 'bowler', 'sombrero', 'tuch', 'ohne']), ck: pick(['mantel', 'mantel', 'poncho', 'ohne']) }; for (const k in LKC) lkE[k] = LKO.includes(k) && Math.random() < .2 ? '' : r(LKC[k]); lookShow(); },
  lkbare: () => { S.wear = ''; lookFresh(); lookShow(); }, lkback: () => { lkNew = false; $('modal').className = ''; showTitle(); },
  lkdone: () => { if (lkNew) { lkNew = false; lookSel = { ...lkE }; $('modal').className = ''; if (S) S.look = null; for (const k in heroCache) delete heroCache[k]; delete iconURL.p_hero; titleC = null; return startPrologue(); } S.look = { ...lkE }; lookFresh(); sfx('load'); save(true); closePanel(); }
});
