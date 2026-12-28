'use strict';
/* Baumeister Wendell Pike: Wiederaufbau, Ausbau und Projekte für die ganze Stadt */
WHO.pike = { k: 'pike', n: 'Wendell Pike', job: 'Stadtbaumeister' };
const PIKE = { x: 84.9 * T, y: 34 * T + 12 }; SPOTS.pike = { x: PIKE.x, y: PIKE.y };
const UPG = {
  store: ['Otis zahlt 15 % mehr und führt Baumwollsaat', 'Otis zahlt 25 % mehr', 'Otis zahlt 35 % mehr'], smith: ['Waffen und bessere Werkzeuge', 'Alles in der Schmiede 10 % günstiger', 'Alles in der Schmiede 20 % günstiger'],
  sheriff: ['Kopfgelder und kleinere Überfälle', 'Noch weniger Banditen, 27 $ je Kopf', 'Kaum halb so viele Banditen, 32 $ je Kopf'], saloon: ['Farmhilfen, Katze und mehr Geld für Whiskey', 'Whiskey bringt 50 % mehr', 'Whiskey bringt 70 % mehr'],
  doctor: ['Heilung, Tonikum und mehr Leben', 'Tonikum heilt 75 und kostet 25 $', 'Tonikum heilt 90 und kostet 20 $'], station: ['Exportaufträge und Tabaksaat', 'Aufträge zahlen 15 % mehr, 4 am Tag', 'Aufträge zahlen 30 % mehr, 5 am Tag']
};
const PROJ = {
  lamps: { n: 'Straßenlaternen', d: 'Licht in allen Straßen. Bringt 6 $ am Tag.', c: { money: 220, wood: 20 }, tax: 6 },
  well: { n: 'Stadtbrunnen', d: 'Frisches Wasser: Neben dem Brunnen füllt sich deine Ausdauer sofort. Bringt 6 $ am Tag.', c: { money: 320, stone: 35 }, tax: 6 },
  green: { n: 'Bäume und Bänke', d: 'Ein Platz zum Bleiben. Vier neue Bewohner, 10 $ am Tag.', c: { money: 380, wood: 40 }, tax: 10 },
  guard: { n: 'Stadtwache', d: 'Zwei Wachtürme. Überfälle fallen ein Fünftel kleiner aus.', c: { money: 600, wood: 50, stone: 30 }, tax: 0 },
  church: { n: 'Kirche', d: 'Die Glocke holt Familien zurück. Bringt 25 $ am Tag.', c: { money: 950, wood: 70, stone: 45 }, tax: 25 }
};
const tl = k => S.town[k] || 0;
const CHURCH = { w: 6, x: 131, y: 45, wall: '#cfc4a8', trim: '#f0e6cc', sign: 'KIRCHE', signCol: '#5a3a2a', awn: '#6b4a34', tower: 1, seed: 9 };
const churchSpr = facade(CHURCH), LVSPR = {}; const townSpr = (t, l) => l < 2 ? t.spr : LVSPR[t.id + l] || (LVSPR[t.id + l] = facade({ ...t, lv: l }));
const LAMPS = [[83, 38.3], [92, 38.3], [102, 38.3], [109.6, 38.3], [119, 38.3], [129, 38.3], [138.6, 38.3], [147, 38.3], [86, 48.8], [98.5, 48.8], [106.6, 48.8], [117.4, 48.8], [130, 48.8], [139.6, 48.8], [88, 27.8], [104, 27.8], [117.6, 27.8], [133, 27.8], [144, 27.8]].map(([x, y]) => ({ x: x * T, y: y * T }));
const WELL_AT = { x: 98.7 * T, y: 41.4 * T }, GREEN = [['b', 93.4, 39.6], ['f', 96, 39.7], ['b', 107.4, 44.6], ['f', 109, 45.2], ['f', 116, 45.2], ['b', 109.4, 38.9], ['b', 115.6, 38.9], ['f', 124.6, 39.7], ['b', 127, 39.6], ['f', 135, 39.7], ['b', 137.4, 39.6], ['b', 94, 28.6], ['f', 126, 28.8], ['b', 128.4, 28.7], ['t', 101.9, 43.4], ['t', 117.2, 42.8], ['t', 129.6, 43.2], ['t', 139.4, 43.2], ['t', 94.2, 33], ['t', 131.6, 32.4], ['t', 98.6, 22.8], ['t', 133, 22.6], ['t', 143.6, 22.8], ['t', 81.4, 22.6]], GUARD = [[79.4, 38.8], [147.6, 39.4]];
const BENCH = (() => { const [c, g] = cv(28, 16); planks(g, 3, 2, 22, 4, '#8a6547', 3, false, 4); planks(g, 2, 8, 24, 3, '#a47a4e', 4, false, 3); P(g, '#33302f', 4, 11, 2, 4); P(g, '#33302f', 22, 11, 2, 4); return outline(c); })();
const BED = (() => { const [c, g] = cv(26, 16); P(g, '#7a5c45', 1, 9, 24, 5); P(g, '#957457', 1, 9, 24, 1); blob(g, 7, 7, 5, 4, LEAF, 4, .4); blob(g, 18, 7, 6, 4, LEAF, 7, .4); for (const [x, y, k] of [[5, 5, '#c8433a'], [9, 7, '#e8c25a'], [16, 5, '#e8dcc4'], [20, 6, '#c8433a'], [13, 8, '#e8c25a']]) P(g, k, x, y, 2, 2); return outline(c); })();
const FOUNT = (() => { const [c, g] = cv(46, 40); blob(g, 23, 28, 21, 9, ROCKR, 5, .15); P(g, '#26464d', 8, 23, 30, 7); P(g, '#5d8d90', 10, 24, 14, 1); P(g, '#775a49', 20, 8, 6, 18); P(g, '#957358', 20, 8, 2, 18); blob(g, 23, 9, 9, 4, ROCKR, 5, .15); P(g, '#5d8d90', 17, 7, 12, 2); return outline(c); })();
const TABLE = (() => { const [c, g] = cv(30, 22); P(g, '#5b4334', 4, 10, 2, 11); P(g, '#5b4334', 24, 10, 2, 11); planks(g, 2, 7, 26, 5, '#8a6547', 3, false, 5); P(g, '#e3d8bf', 6, 5, 14, 5); P(g, '#39424e', 8, 6, 5, 1); P(g, '#39424e', 8, 8, 9, 1); P(g, '#b3261e', 21, 6, 4, 2); return outline(c); })();
const upgCost = (k, l) => { const c = TOWN_COST[k], r = {}; for (const q in c) r[q] = Math.round(c[q] * (q === 'money' ? [1, 1.6, 3][l - 1] * (perk('pike') ? .9 : 1) : [1, 1.2, 1.8][l - 1])); return r; };
const taxes = () => Math.round((k2is('verk') ? 1.6 : 1) * (Object.keys(TOWN_COST).reduce((a, k) => a + tl(k) * 4, 0) + (perk('hall') ? 25 : 0) + Object.keys(PROJ).reduce((a, k) => a + (S.proj[k] ? PROJ[k].tax : 0), 0)));
const rank = () => { const n = Object.keys(TOWN_COST).reduce((a, k) => a + tl(k), 0) + Object.keys(S.proj).length * 2; return [n, n < 2 ? 'Geisterstadt' : n < 6 ? 'Außenposten' : n < 12 ? 'Siedlung' : n < 20 ? 'Kleinstadt' : 'Blühende Stadt']; };
function commission(kind, k) { if (S.con) return; const l = tl(k) + 1, c = kind === 'p' ? PROJ[k].c : upgCost(k, l); if (!has(c)) return; pay(c); const T0 = kind === 'p' ? 30 : [20, 30, 40][l - 1]; S.con = { kind, k, l, t: T0, T: T0 }; sfx('build'); toast(`Wendells Leute fangen an: ${kind === 'p' ? PROJ[k].n : TOWN[k].name}. Fertig in etwa ${T0} Sekunden.`); save(true); }
function conStep(dt) {
  const c = S.con; if (!c) return; const o = c.t; c.t -= dt; const at = c.kind === 'b' ? SPOTS[c.k] : null; if (at && dist(at, p) < 260 && Math.floor(o * 1.6) !== Math.floor(c.t * 1.6)) { sfx('chop'); puff(at.x + rand(-40, 40), at.y - rand(10, 60), '#b99a78', 3); }
  if (c.t > 0) return; S.con = null; if (c.kind === 'p') { S.proj[c.k] = 1; townSolids(); bigCard(PROJ[c.k].n, 'Fertig gebaut'); } else { S.town[c.k] = c.l; fame(1, `${TOWN[c.k].name} ${c.l > 1 ? 'ausgebaut' : 'wieder aufgebaut'}`); bigCard(TOWN[c.k].name, c.l > 1 ? `Ausgebaut auf Stufe ${c.l}` : c.k === 'casino' ? 'Neu eröffnet' : 'Steht wieder'); toast('Neu: ' + UPG[c.k][c.l - 1] + '.'); if (c.k === 'station' && c.l === 1) newOrder(); } makeFolks(); sfx('win'); hud(true); save(true);
}
function townSolids() { for (let y = 20; y < 46; y++) for (let x = 78; x < 156; x++) { const i = TI(x, y); if (townSolid[i] === 2) townSolid[i] = 0; } const put = (x, y, w = 1, h = 1) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = TI(x + a, y + b); if (!townSolid[i]) townSolid[i] = 2; } }; if (S.proj.well) put(97, 40, 3, 1); if (S.proj.green) for (const [t, x, y] of GREEN) if (t === 't') put(x | 0, y - .3 | 0); if (S.proj.guard) for (const [x, y] of GUARD) put(x | 0, y - .3 | 0, 1, 1); if (S.proj.church) put(CHURCH.x, CHURCH.y - 4, CHURCH.w, 4); }
function scaffold(x, y, w, h, q) { const c1 = '#a88254', c2 = '#6b4d32'; for (let i = 0; i <= w; i += 22) { P(ctx, c1, x + i, y - h, 2, h); P(ctx, c2, x + i + 1, y - h, 1, h); } for (let j = 14; j < h; j += 20) { P(ctx, c1, x - 3, y - j, w + 8, 3); P(ctx, c2, x - 3, y - j + 2, w + 8, 1); } P(ctx, '#1a1110', x + w / 2 - 26, y - h - 10, 52, 6); P(ctx, '#d9a441', x + w / 2 - 25, y - h - 9, 50 * q, 4); }
function drawTownExtras(push, lights, SH, dk) {
  if (S.pro) return; const D = (s, x, y) => { SH.push([s, x, y]); push(y, () => ctx.drawImage(s, x - s.width / 2 | 0, y - s.height + 2 | 0)); };
  D(TABLE, PIKE.x - 21, PIKE.y); push(PIKE.y, () => drawP('pike', { d: 0, f: 0, fx: 1 }, PIKE.x, PIKE.y)); SH.push([PEOPLE.pike, PIKE.x, PIKE.y, 0, 0, 1]);
  if (S.proj.lamps) for (const l of LAMPS) { D(fSpr('lamp', 1), l.x, l.y); if (dk) lights.push([l.x, l.y - 24, 70]); }
  if (S.proj.well) { D(FOUNT, WELL_AT.x, WELL_AT.y); push(WELL_AT.y + 1, () => { for (let i = 0; i < 6; i++) { const t = (time * 1.4 + i / 6) % 1; P(ctx, '#a9cdca', WELL_AT.x + (i % 2 ? 1 : -1) * (3 + t * 10), WELL_AT.y - 30 + t * t * 20 - Math.sin(t * 3) * 3, 1, 2); } }); }
  if (S.proj.green) for (const [t, x, y] of GREEN) D(t === 't' ? SPR.tree[1] : t === 'b' ? BENCH : BED, x * T, y * T);
  if (S.proj.guard) for (const [x, y] of GUARD) { const s = fSpr('tower', 3); D(s, x * T, y * T); push(y * T + .1, () => ctx.drawImage(PEOPLE.amos, 0, 0, FW, 20, x * T - 12 | 0, y * T - s.height | 0, FW, 20)); if (dk) lights.push([x * T, y * T - 40, 60]); }
  if (S.proj.church) { D(churchSpr, 134 * T, 45 * T); if (dk) lights.push([134 * T, 45 * T - 18, 70]); }
}
let ptab = 're'; function openPike() {
  panel = openPike; const c = S.con; let h = `<nav>${[['re', 'Wiederaufbau'], ['up', 'Ausbau'], ['pr', 'Stadtprojekte'], ['fa', 'Deine Farm']].map(([a, n]) => btn('ptab:' + a, n, true, ptab === a ? 'on' : '')).join('')}</nav>`;
  if (c) h += `<div class="job"><b>In Arbeit: ${c.kind === 'p' ? PROJ[c.k].n : TOWN[c.k].name}</b><div class="meter"><i style="width:${(1 - c.t / c.T) * 100}%"></i></div><p>Noch etwa ${Math.ceil(c.t)} Sekunden. Danach hat die Mannschaft wieder Zeit.</p></div>`;
  const R = (img, t, d, cost, act) => row(img, t, d, cost ? `<div class="cost">${costHtml(cost)}</div>${btn(act, 'Beauftragen', !c && has(cost), 'main')}` : '<span class="up">fertig</span>'), im = s => `<span class="thumb"><img src="${uiURL(s)}" alt=""></span>`, B = Object.keys(TOWN_COST);
  if (ptab === 're') { const o = B.filter(k => !tl(k)); h += o.length ? o.map(k => R(im(TOWN[k].old), TOWN[k].name, UPG[k][0], upgCost(k, 1), 'com:b:' + k)).join('') : '<p class="note">Jedes Haus steht wieder. Unter „Ausbau“ geht es weiter.</p>'; }
  if (ptab === 'up') { const o = B.filter(k => tl(k)); h += o.length ? o.map(k => { const l = tl(k); return R(im(townSpr(TOWN[k], Math.min(3, l + 1))), `${TOWN[k].name} <small>Stufe ${l}</small>`, l < 3 ? UPG[k][l] : UPG[k][2], l < 3 ? upgCost(k, l + 1) : null, 'com:b:' + k); }).join('') : '<p class="note">Baue zuerst ein Gebäude wieder auf.</p>'; }
  if (ptab === 'pr') h += Object.entries(PROJ).map(([k, P0]) => R(im({ lamps: fSpr('lamp', 1), well: FOUNT, green: BED, guard: fSpr('tower', 3), church: churchSpr }[k]), P0.n, P0.d, S.proj[k] ? null : P0.c, 'com:p:' + k)).join('');
  if (ptab === 'fa') h += '<p class="note">Neue Gebäude setzt du auf der Farm mit B. Bestehende kannst du hier ausbauen lassen.</p>' + [S.house, ...S.blds].map((b, i) => [b, i]).filter(([b]) => b.t === 'house' || BUILD[b.t].max > 1).map(([b, i]) => { const u = upCost(b); return row(im(fSpr(b.t, b.l)), `${(BUILD[b.t] || HOUSE).n} <small>Stufe ${b.l}</small>`, b.hp <= 0 ? 'Beschädigt. Repariere es zuerst vor Ort.' : u ? 'Nächste Stufe' : 'Höchste Stufe', u ? `<div class="cost">${costHtml(u)}</div>${btn('upfar:' + i, 'Ausbauen', has(u) && b.hp > 0, 'main')}` : '<span class="up">fertig</span>'); }).join('');
  h += `<div class="sum"><span>${S.money} $ &nbsp; ${S.wood} Holz &nbsp; ${S.stone} Stein</span></div>`; openPanel(talkHead('pike'), talkNav('pike', 'shop') + h);
}
