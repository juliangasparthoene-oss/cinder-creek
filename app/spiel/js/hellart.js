'use strict';
/* Bilder für Unterwelt, Portal, Tipi, Kleidung und Farmhaus-Stile */
const sheet = (n, w, h, f) => { const N = n * 2, [c, g] = cv(w * N, h); c.fw = w; c.fh = h; c.fn = N; for (let i = 0; i < N; i++) { const [k, q] = cv(w, h); f((col, x, y, a = 1, b = 1) => { if (a > 0 && b > 0) P(q, col, x, y, a, b); }, i / 2, q); outline(k); g.drawImage(k, i * w, 0); } return c; };

/* ---------- Bewohner der Unterwelt ---------- */
Object.assign(PEOPLE, {
  h_grunt: person({ hat: '#5a1c24', band: '#ff8a2a', coat: '#7a2028', shirt: '#3c1a28', pants: '#3a1a2c', skin: '#e0503c', eye: '#ffd84a', horns: '#f4e4bc' }),
  h_knife: person({ shirt: '#b83428', vest: '#3c1a2c', pants: '#54283a', bald: 1, skin: '#ff7a48', eye: '#fff27a', horns: '#fff0c8', scarf: '#5a2a8a' }),
  h_scatter: person({ hat: '#6a7a2c', band: '#d8ff48', coat: '#90a034', poncho: 1, stripe: '#f0d048', shirt: '#4a5428', pants: '#3c4424', skin: '#a8c850', eye: '#f4ff70', horns: '#e0d8a0' }),
  h_sniper: person({ hat: '#2c4a80', band: '#6ae8ff', coat: '#3a64a0', shirt: '#28406c', pants: '#283860', mask: '#1c2a50', skin: '#a8d0ec', eye: '#7af4ff', horns: '#d8f0ff' }),
  h_bomber: person({ shirt: '#e08030', vest: '#6a3420', pants: '#4a2a34', bald: 1, beard: '#ffa830', skin: '#e06040', apron: '#5a4048', eye: '#ffe860', horns: '#6a4a50' }),
  h_preacher: person({ hood: 1, coat: '#5a3090', shirt: '#cfc6d8', pants: '#3a2060', dress: 1, trim: '#e0b040', glow: '#f080ff', skin: '#c8b0e8', horns: '#efe4ff' }),
  h_silas: person({ hat: '#1c1428', band: '#ff4a2a', coat: '#2a1c3c', shirt: '#6a1c2c', vest: '#1c1428', pants: '#1c1428', beard: '#efe8f4', longbeard: 1, skin: '#9080b0', eye: '#ff4a3a' })
});
const tint = (s, f) => { const go = (q, k) => { const [c, g] = cv(q.width, q.height); g.drawImage(q, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const e = f(a[i], a[i + 1], a[i + 2], ((i / 4) % c.width) / k | 0, (i / 4 / c.width | 0) / k | 0); a[i] = e[0]; a[i + 1] = e[1]; a[i + 2] = e[2]; } g.putImageData(d, 0, 0); return c; }; if (s.lz) { let C = null; return { lz: 1, width: s.width, height: s.height, get hd() { return C || (C = go(s.hd, 2)); }, get uhd() { return go(s.uhd, 4); }, job: s.job && function* () { return go(yield* s.job(), 4); }, fw: s.fw, fh: s.fh, fn: s.fn, fk: s.fk, idl: s.idl, foot: s.foot }; } const c = go(s, 1); if (s.hd) { c.hd = go(s.hd, 2); c.mk = () => go(uh(s, 1), 4); } for (const q of ['fw', 'fh', 'fn', 'fk', 'foot']) if (s[q]) c[q] = s[q]; return c; };
let HOUND = tint(COYOTE, (r, g, b) => r > 225 && b < 100 ? [255, 240, 120] : [Math.min(255, r * .75 + 20), g * .3, b * .32]);
const FSKULL = sheet(4, 24, 28, (p, i) => { const fl = lp4([0, 2, 1, 3], i); for (const [x, h, c] of [[7, 8, '#c8321a'], [10, 11, '#e86a24'], [13, 9, '#c8321a'], [15, 6, '#e86a24']]) p(c, x, 13 - h - (x % 2 ? fl : 3 - fl), 3, h); p('#ffc04a', 10, 7 - (fl >> 1), 4, 6); p('#e8dcc0', 7, 11, 11, 8); p('#fff6e0', 8, 11, 7, 2); p('#a89a80', 15, 13, 3, 6); p('#1a0c0c', 9, 14, 3, 3); p('#1a0c0c', 14, 14, 3, 3); p('#ff7a2a', 10, 15); p('#ff7a2a', 15, 15); p('#e8dcc0', 9, 19, 8, 3); for (const x of [10, 12, 14]) p('#4a3a32', x, 20, 1, 2); });
/* große Gegner: 60x64, 4 Schritte, Füße bei 60 */
const brute = o => fig(o, { w: 60, h: 64, n: 4, foot: 60, k: 1.55, rows: [0] });
const BSPR = {
  brute: brute({ coat: '#a83c30', skin: '#e07050', pants: '#54283a', shirt: '#7a2430', glow: '#ffd04a', sack: 1, horns: '#f4e4bc', arm: 'chain', pads: '#c8963a' }),
  henker: brute({ coat: '#4a2038', skin: '#ff6a48', pants: '#3a1830', shirt: '#c83830', glow: '#ff4a2a', sack: 1, horns: '#fff0c8', arm: 'axe', pads: '#e0a838' }),
  mutter: brute({ dress: 1, hood: 1, coat: '#6a3ca8', shirt: '#6a3ca8', skin: '#e0c8f0', trim: '#e0b040', glow: '#f080ff', antler: '#f4e8d0', arm: 'staff' }),
  graeber: brute({ coat: '#5a7a38', skin: '#f4ecd0', pants: '#3a4828', shirt: '#2c3420', glow: '#c8ff40', skull: 1, hat: '#48602c', band: '#c8ff40', arm: 'shovel', bones: 1 }),
  kain: brute({ coat: '#c02c2c', skin: '#f4ecd0', pants: '#54202c', shirt: '#f0e0b8', glow: '#ff4a2a', skull: 1, hat: '#7a1c24', band: '#ffc040', pads: '#ffc040' }),
  abel: brute({ coat: '#2c64b0', skin: '#f4ecd0', pants: '#243860', shirt: '#f0e0b8', glow: '#5ae8ff', skull: 1, hat: '#1c3c74', band: '#d0e0f0', pads: '#d0e0f0' }),
  schatten: brute({ coat: '#30204c', skin: '#8a70b0', pants: '#241838', shirt: '#4a2c60', glow: '#ff3a5a', skull: 1, hat: '#241838', band: '#ff3a5a', antler: '#6a5090' })
};
BSPR.lok = (() => { const t = tint(TRAIN, (r, g, b) => r > 200 && g > 160 ? [255, 120 + g * .4, 40] : r > g * 1.6 ? [r * .35 + 14, g * .5, b * .7 + 10] : [r * .8, g * .75, b * .8]); const [c, g] = cv(112, 60); g.drawImage(t, 0, 16); const p = (k, x, y, w = 1, h = 1) => P(g, k, x, y, w, h); p('#26161d', 74, 24, 26, 25); p('#d8ccb0', 76, 25, 20, 14); p('#f2e8cc', 77, 25, 12, 4); p('#9a8c70', 91, 28, 5, 11); p('#120a0c', 79, 31, 5, 5); p('#120a0c', 88, 31, 5, 5); p('#ff6a2a', 81, 32, 2, 3); p('#ff6a2a', 90, 32, 2, 3); p('#d8ccb0', 78, 39, 17, 7); for (let i = 0; i < 5; i++) p('#26161d', 80 + i * 3, 40, 1, 6); for (const s of [0, 1]) for (let k = 0; k < 8; k++) p('#d8c6a0', s ? 95 + k : 76 - (k >> 1), 26 - k, 3, 3); outline(c); c.fw = 112; c.fh = 60; c.fn = 1; c.foot = 58; return c; })();

/* ---------- Unterwelt-Landschaft ---------- */
const THEME = [
  { k: 'asche', n: 'Aschengruft', f: ['#3a2a2a', '#42302e', '#4a3632'], face: '#6e3c32', cap: '#33201f', top: '#120b0b', glow: '#ff6a24', amb: '#a08c88' },
  { k: 'bein', n: 'Beinfelder', f: ['#574a3c', '#605243', '#6a5a49'], face: '#94805f', cap: '#4c3e33', top: '#1a1412', glow: '#f0a038', amb: '#ab9c8c' },
  { k: 'wasser', n: 'Ertrunkene Stadt', f: ['#23353c', '#293e46', '#304850'], face: '#46666c', cap: '#213338', top: '#0a1316', glow: '#4ac0c8', amb: '#8499a4' },
  { k: 'mine', n: 'Schwefelmine', f: ['#3c3c28', '#45442d', '#4e4d34'], face: '#7a713a', cap: '#393822', top: '#13130b', glow: '#c8d838', amb: '#a0a084' },
  { k: 'blut', n: 'Blutschlucht', f: ['#3c2128', '#45272d', '#502d33'], face: '#7e3038', cap: '#351a20', top: '#13090c', glow: '#ff3a44', amb: '#a48a92' }
];
THEME.forEach((t, n) => {
  const r = rng(40 + n), F = t.f, gl = dark(F[0], .28);
  /* Bodenplatten: 0 und 1 im Schachbrett, 2 Riss, 3 Fuge, 4 Schutt, 5 Knochen oder Rune */
  t.floor = Array.from({ length: 6 }, (_, k) => hdSpr(16, 16, g => {
    const c = k % 2 ? F[2] : F[1]; rr(g, gl, 0, 0, 32, 32); rr(g, c, 0, 0, 31, 31, 1); rr(g, light(c, .1), 1, 0, 29, 2); rr(g, light(c, .1), 0, 1, 2, 29); rr(g, dark(c, .12), 1, 29, 29, 2);
    if (k === 2) { let x = 8, y = 6; for (let i = 0; i < 7; i++) { rr(g, gl, x, y, 3, 3); x += 2 + r() * 2 | 0; y += 1 + r() * 3 | 0; } } if (k === 3) { rr(g, gl, 15, 0, 1, 32); rr(g, light(c, .1), 16, 0, 1, 30); }
    if (k === 4) for (const [x, y, a] of [[6, 20, 7], [15, 23, 5], [21, 9, 6]]) { rr(g, gl, x, y + 1, a + 1, a, 2); rr(g, light(c, .28), x, y, a, a - 2, 2); }
    if (k === 5) { if (n % 2) { rr(g, t.glow, 14, 7, 3, 18); rr(g, t.glow, 17, 9, 5, 3); rr(g, t.glow, 17, 15, 5, 3); } else { rr(g, '#f0e4c8', 8, 14, 16, 4, 1); for (const x of [6, 21]) { rr(g, '#f0e4c8', x, 11, 5, 5, 2); rr(g, '#f0e4c8', x, 16, 5, 5, 2); } } }
  }, 0, 1));
  /* Mauer: große, saubere Quader */
  t.wall = [0, 1].map(k => hdSpr(16, 16, g => { const a = t.face; rr(g, dark(a, .5), 0, 0, 32, 32); for (const [x, y, w, h] of [[0, 1, 19, 12], [21, 1, 11, 12], [0, 15, 9, 12], [11, 15, 21, 12]]) { rr(g, dark(a, .24), x, y, w, h, 2); rr(g, a, x, y, w, h - 3, 2); rr(g, light(a, .3), x + 2, y, w - 4, 2, 1); } rr(g, OUT, 0, 29, 32, 3); if (k) { rr(g, OUT, 9, 4, 14, 20, 3); rr(g, t.glow, 14, 7, 3, 14); rr(g, t.glow, 17, 9, 3, 3); rr(g, t.glow, 17, 14, 3, 3); } }, 0, 1));
  t.topT = hdSpr(16, 16, g => { rr(g, t.cap, 0, 0, 32, 32); for (const [x, y] of [[0, 0], [16, 16]]) rr(g, light(t.cap, .07), x, y, 16, 16, 3); }, 0, 1);
  t.pillar = hdSpr(20, 34, g => { const a = t.face; shade(g, a, 8, 14, 24, 46, 3); shade(g, light(a, .1), 3, 3, 34, 14, 4, 1); shade(g, dark(a, .15), 4, 54, 32, 11, 3, 1); rr(g, OUT, 13, 24, 14, 24, 3); rr(g, t.glow, 17, 27, 3, 18); rr(g, t.glow, 20, 29, 4, 3); rr(g, t.glow, 20, 36, 4, 3); }, 1, 1);
});
const HCRATE = hdSpr(18, 26, g => { shade(g, '#a8684a', 5, 14, 26, 34, 3); rr(g, '#7a4438', 5, 24, 26, 2); rr(g, '#7a4438', 5, 36, 26, 2); rr(g, '#d09060', 6, 10, 24, 7, 2); for (const y of [13, 43]) rr(g, '#8a94a0', 4, y, 28, 4, 1); rr(g, '#f4ecd0', 12, 24, 12, 10, 4); rr(g, '#f4ecd0', 14, 32, 8, 5, 1); rr(g, OUT, 14, 27, 3, 4, 1); rr(g, OUT, 19, 27, 3, 4, 1); });
const HTNT = hdSpr(16, 22, g => { shade(g, '#e03c2c', 5, 10, 22, 30, 5); rr(g, '#5a2030', 4, 15, 24, 3, 1); rr(g, '#5a2030', 4, 33, 24, 3, 1); rr(g, '#fff0c0', 6, 20, 20, 11, 2); rr(g, OUT, 11, 22, 10, 2); rr(g, OUT, 15, 22, 3, 8); rr(g, '#8a7050', 15, 4, 2, 7); rr(g, '#ffe860', 13, 0, 6, 6, 3); });
const HCHEST = [0, 1].map(o => hdSpr(26, 22, g => { shade(g, '#b8743c', 4, o ? 20 : 18, 44, o ? 20 : 22, 4); if (o) { shade(g, '#8a5030', 4, 4, 44, 14, 6, 1); rr(g, '#fff0a0', 8, 15, 36, 7, 3); rr(g, '#ffd040', 10, 12, 32, 6, 3); } else shade(g, '#d08c48', 4, 8, 44, 14, 6, 1); for (const x of [9, 37]) rr(g, '#ffd048', x, o ? 21 : 8, 6, o ? 18 : 31, 1); rr(g, '#ffd048', 4, 22, 44, 3); shade(g, '#ffe070', 21, 18, 10, 11, 3, 1); rr(g, OUT, 25, 22, 2, 4); }));
const HSHRINE = hdSpr(34, 44, g => { oval(g, '#54506e', 34, 74, 30, 11); oval(g, '#8480a0', 33, 71, 28, 9); shade(g, '#a09cb8', 22, 30, 24, 42, 4, 1); rr(g, '#c878ff', 30, 40, 4, 20); rr(g, '#c878ff', 34, 43, 6, 3); rr(g, '#c878ff', 34, 50, 6, 3); shade(g, '#f4ecd0', 18, 6, 32, 22, 9, 1); rr(g, '#f4ecd0', 24, 26, 20, 7, 2); rr(g, OUT, 22, 14, 9, 8, 3); rr(g, OUT, 37, 14, 9, 8, 3); for (let i = 0; i < 4; i++) rr(g, OUT, 27 + i * 4, 28, 1, 5); });
const HDOOR = hdSpr(16, 26, g => { for (let i = 0; i < 3; i++) shade(g, '#a8a4c0', 3 + i * 10, 5, 6, 45, 2, 1); for (let i = 0; i < 3; i++) rr(g, '#f4ecd0', 4 + i * 10, 1, 4, 6, 2); shade(g, '#6a6488', 0, 17, 32, 5, 1, 1); shade(g, '#6a6488', 0, 36, 32, 5, 1, 1); }, 0);

/* ---------- Portal, Tipi ---------- */
const GATEW = (() => { const [c, g] = cv(84, 86), st = ['#33292e', '#4a3c40', '#665356', '#856d6a', '#a38a80']; for (const s of [0, 1]) for (let i = 0; i < 6; i++) blob(g, (s ? 70 : 14) + (i % 2 ? 1 : -1), 76 - i * 10, 9 - i * .3, 6.5, st, 11 + i + s * 9, .2); for (let i = 0; i < 9; i++) { const a = 3.14 + i / 8 * 3.14; blob(g, 42 + Math.cos(a) * 27, 26 + Math.sin(a) * 17, 7, 6, st, 40 + i, .2); } P(g, '#d8ccb0', 34, 2, 16, 11); P(g, '#f2e8cc', 35, 2, 8, 4); P(g, '#1a0c0c', 36, 6, 5, 4); P(g, '#1a0c0c', 43, 6, 5, 4); P(g, '#ff5a2a', 38, 7, 2, 2); P(g, '#ff5a2a', 45, 7, 2, 2); P(g, '#d8ccb0', 37, 13, 10, 3); for (const s of [-1, 1]) for (let k = 0; k < 12; k++) P(g, '#c8b68c', 42 + s * (9 + k) - 1, 6 - Math.round(k * k / 22), 3, 3 - (k >> 3)); outline(c); return c; })();
const RUNEP = [[12, 66], [13, 46], [12, 28], [71, 66], [70, 46], [71, 28]];
function tipiSpr(l) {
  const [c, g] = cv(84, 88), a = ['#b59a74', '#c4a67c', '#d4b78c'][l - 1], cx = 42;
  for (let i = 0; i < 6; i++) { const x = cx - 9 + i * 3.6; for (let k = 0; k < 20; k++) P(g, i % 2 ? '#6b4d38' : '#8a6547', x + (i - 2.5) * -k * .12 + (i - 2.5) * (20 - k) * .16, k, 2, 1); }
  for (let y = 0; y < 66; y++) { const w = 5 + y * .5, r = Math.sin(y * .7) * .6; for (let x = -w; x < w; x++) { const u = x / w, b = BAYER[(y & 3) * 4 + (x + 90 & 3)] * .12, v = -.75 * u + b; P(g, v > .35 ? light(a, .22) : v > -.15 ? a : v > -.5 ? dark(a, .18) : dark(a, .34), cx + x + r, 18 + y); } }
  const band = (y, h, col, f) => { for (let k = 0; k < h; k++) { const w = 5 + (y + k) * .5; for (let x = -w | 0; x < w; x++) if (!f || f(x, k, w)) P(g, x / w > .4 ? dark(col, .3) : col, cx + x, 18 + y + k); } };
  band(0, 9, '#5a2f24'); band(56, 8, '#7a2a20'); band(54, 1, '#e8d8b0'); band(57, 5, '#e8d8b0', (x, k) => Math.abs(((x + 80) % 10) - 5) < 4 - k * .8 && k < 5);
  if (l > 1) { band(14, 3, '#2f6f78'); band(18, 1, '#e8d8b0'); band(30, 9, '#8a2f28', (x, k) => Math.hypot((x + 14) / 1, (k - 4)) < 4.4); band(30, 9, '#d9a441', (x, k) => Math.hypot((x + 14), (k - 4)) < 2); }
  if (l > 2) { band(44, 6, '#2f6f78', (x, k) => ((x + 90 + k) % 12) < 6 && Math.abs(x) > 12); band(24, 2, '#d9a441'); }
  for (let y = 0; y < 34; y++) { const w = 1 + y * .27; P(g, '#1d1014', cx - w, 50 + y, w * 2, 1); } for (let y = 0; y < 32; y++) { const w = 1 + y * .27; P(g, light(a, .1), cx - w - 2, 50 + y, 2, 1); P(g, dark(a, .3), cx + w, 50 + y, 2, 1); } if (l > 1) { P(g, '#ff9a3a', cx - 4, 78, 8, 4); P(g, '#ffd773', cx - 2, 77, 4, 3); }
  return outline(c);
}
const TIPIS = [1, 2, 3].map(tipiSpr);
const TOTEMR = (() => { const [c, g] = cv(20, 30); blob(g, 10, 17, 7, 11, ['#3a3034', '#54464a', '#726062', '#938080'], 7, .2); P(g, '#ff6a3a', 8, 9, 2, 14); for (let i = 0; i < 4; i++) { P(g, '#ff6a3a', 10 + i, 12 - i, 1, 2); P(g, '#ff6a3a', 10 + i, 17 - i, 1, 2); } return outline(c); })();
PEOPLE.chaska = person({ hat: '#4a3c54', band: '#3cc8b8', shirt: '#d0b078', vest: '#3a608c', pants: '#6a5040', skin: '#b8744c', hair: '#201828', long: 1, shawl: '#b83c30' });

/* ---------- Waffen der Unterwelt ---------- */
/* Farben nach Waffe, Formen stehen in gunart.js */
const gunC = o => { const m = o.met || AMET[0], w = o.wood || AWOOD[0]; return { m, d: dark(m, .46), l: light(m, .5), w, wl: light(w, .2), wd: dark(w, .4), t: o.trim || ATRIM[1], r: 0 }; };
function gunSpr(k, o) { const h = armDraw(k, gunC(o), 1, 1), [c, g] = cv(48, 18); g.imageSmoothingEnabled = true; g.drawImage(h, 0, 0, 48, 18); c.hd = h; return c; }

/* ---------- Kleidung ---------- */
const WEAR = {
  '': { n: 'Staubmantel', d: 'Das hattest du an, als Martha dich fand.', c: 0 },
  rider: { n: 'Schwarzer Reiter', d: 'Schwarzer Mantel, rotes Hutband.', c: 90, C: { coat: '#3c3850', hat: '#2c283c', band: '#f03428', pants: '#48445c', vest: '#7a2430', boots: '#2c2030' } },
  prairie: { n: 'Präriewolf', d: 'Grüner Mantel und eine Feder am Hut.', c: 160, C: { coat: '#5a8a44', hat: '#8a7444', band: '#4a3420', scarf: '#ffb830', pants: '#7a6444', deco: (R, d) => { const x = d === 2 ? -10 : 9; R(OUT, x - 2, -72, 8, 20, 3); R('#fff4dc', x, -70, 4, 16, 2); R('#e03428', x, -70, 4, 6, 2); } } },
  marshal: { n: 'Marschall', d: 'Dunkelblau, mit Messing und Stern.', c: 260, C: { coat: '#2f5a9c', hat: '#efe4c4', band: '#2f5a9c', scarf: '#efe4c4', vest: '#b03430', star: 1, pants: '#3a4468' } },
  bone: { n: 'Knochenmantel', d: 'Bleich wie die Beinfelder, mit Schädel am Hut.', c: 420, C: { coat: '#efe4c8', hat: '#6a5a60', band: '#3a2c38', scarf: '#54404c', pants: '#5c5060', bones: 1, deco: (R, d) => { if (d !== 1) { const x = d === 2 ? 2 : -5; R('#fffbe8', x, -62, 10, 8, 3); R('#fffbe8', x + 2, -55, 6, 3); R(OUT, x + 1, -59, 3, 3); R(OUT, x + 6, -59, 3, 3); } } } },
  hell: { n: 'Höllenfürst', d: 'Blutroter Mantel, goldene Nähte, zwei Hörner.', c: 700, C: { coat: '#c8242c', hat: '#2c1a30', band: '#ffc840', scarf: '#ffc840', pants: '#3c2038', vest: '#3c2038', horns: '#fff0c8', eye: '#ffd84a' } }
};
const heroCache = {}; const heroSpr = k => heroCache[k] || (heroCache[k] = makeHero({ ...lookOpt(), ...(WEAR[k].C || {}) }));
function wear() { HERO = heroSpr(WEAR[S.wear] ? S.wear : ''); PEOPLE.hero = HERO; }

/* ---------- Farmhaus-Stile ---------- */
const FSKIN = {
  '': { n: 'Bauholz', d: 'So hat Henry gebaut.', c: 0 },
  adobe: { n: 'Lehm und Türkis', d: 'Heller Lehmputz, türkise Dächer.', c: 120, w: ['#5a3826', '#9a6440', '#c98f5e', '#e4b882', '#f4d8aa'], r: ['#173a42', '#2a6068', '#3f8f94', '#6fc0bc'], g: '#ffd773' },
  bone: { n: 'Gebeinhof', d: 'Gebleichte Balken unter schwarzen Dächern.', c: 220, w: ['#4a4038', '#8a7c68', '#b8aa8c', '#d8ccb0', '#f2e8cc'], r: ['#1a1518', '#2f282c', '#463c40', '#645658'], g: '#ff8a4a' },
  obs: { n: 'Obsidian', d: 'Schwarzer Stein mit glühenden Fugen.', c: 400, w: ['#0f0b12', '#1f1824', '#322738', '#4a3a50', '#6a5670'], r: ['#2a0c0c', '#4f1512', '#7d221a', '#b03a24'], g: '#ff5a2a', line: '#ff5a2a' },
  ghost: { n: 'Geisterholz', d: 'Fahles Holz, das nachts von selbst leuchtet.', c: 650, w: ['#1c3040', '#345468', '#5a8494', '#92bcc4', '#d0f0ee'], r: ['#1c1c3c', '#2f3264', '#4a5490', '#7a8cc4'], g: '#b0fff0', line: '#9ff0e8', lit: 1 }
};
const ROOFY = { house: 34, coop: 20, cowshed: 28, sty: 24, fold: 26, lodge: 29, store: 26, still: 22, tower: 10, well: 13, mill: 0, lamp: 0 }, skinCache = {};
function bSpr(t, l) {
  let k = S && S.skin, D = FSKIN[k]; if (t === 'lamp' || BUILD[t] && BUILD[t].deco) return fSpr(t, l); if (S && S.fd && !(D && D.w) && (WALLC[S.fd.w] || ROOFC[S.fd.r])) { const w = WALLC[S.fd.w], r = ROOFC[S.fd.r]; D = { w: w ? RP(w[1]) : [], r: r ? RP(r[1]) : [] }; k = 'c' + S.fd.w + '_' + S.fd.r + '_'; } if (!D || !D.w) return fSpr(t, l); const key = k + t + l; if (skinCache[key]) return skinCache[key]; const src = fSpr(t, l), W3 = D.w.map(hex), R3 = D.r.map(hex), G = D.g && hex(D.g), L = D.line && hex(D.line), win = ['#3d5c66', '#6f97a0', '#a9cbc9'].map(hex), ry = ROOFY[t] || 0;
  const c = tint(src, (r, g, b, x, y) => { if (!D.g && y >= ry && b > r + 6) return [r, g, b]; if (win.some(w => Math.abs(w[0] - r) + Math.abs(w[1] - g) + Math.abs(w[2] - b) < 6)) return G || [r, g, b]; const v = (r * .35 + g * .5 + b * .15) / 255; if (v < .13) return [r * .8, g * .8, b * .8]; if (L && v < .33 && y > ry + 3 && x > 6 && x < src.width - 7 && y < src.height - 5 && (x * 5 + y * 11) % 31 < 2) return L; const R = y < ry ? R3 : W3; if (!R.length) return [r, g, b]; const q = Math.max(0, Math.min(R.length - 1, (v - .15) / .6 * R.length | 0)); return R[q]; });
  if (k === 'bone' && ry) { const g = c.getContext('2d'), m = c.width >> 1, y = Math.max(1, ry - 12); P(g, '#f2e8cc', m - 4, y, 8, 6); P(g, '#d8ccb0', m - 3, y + 6, 6, 2); P(g, '#1a0c0c', m - 3, y + 2, 2, 2); P(g, '#1a0c0c', m + 1, y + 2, 2, 2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) P(g, '#f2e8cc', m + s * (5 + i) - (s < 0 ? 1 : 0), y + 1 - (i >> 1), 1, 2); } return skinCache[key] = c;
}

/* ---------- Exotische Tiere ---------- */
{ const leg = (p, x, y, h, s, a, b) => { p(a, x, y, 3, h >> 1); p(b, x + s, y + (h >> 1), 2, h - (h >> 1)); }, ST = [0, 1, 0, -1];
  PETS.jack = sheet(4, 26, 26, (p, i) => { const a = '#a88a64', b = '#7a6044', l = '#e4d4b4', h = lp4([0, 2, 3, 1], i), y = 25 - h; p(b, 4, y - 5, 4, 4); p(l, 2, y - 8, 3, 3); p(a, 5, y - 9, 11, 6); p(l, 8, y - 4, 7, 1); p(a, 14, y - 12, 6, 6); p('#1c1416', 17, y - 10); p('#c88a80', 20, y - 9); p(a, 13, y - 18, 2, 7); p(b, 16, y - 17, 2, 6); p('#e0b890', 14, y - 17, 1, 4); const k = '#d8c6a0'; p(k, 18, y - 16, 1, 4); p(k, 19, y - 18, 1, 3); p(k, 20, y - 15, 2, 1); p(k, 21, y - 17, 1, 2); p(b, 6 - (h > 1 ? 2 : 0), y - 3, 4, 3); p(a, 14 + (h > 1 ? 2 : 0), y - 4, 2, 4); });
  PETS.wolf = sheet(4, 34, 26, (p, i) => { const s = lp4(ST, i), a = '#6f9cb8', b = '#3f627e', l = '#c8ecf4', e = '#fff6b0'; leg(p, 9, 16, 7, -s * 2, b, b); leg(p, 21, 16, 7, s * 2, b, b); p(a, 7, 9, 18, 7); p(b, 7, 8, 14, 2); p(l, 10, 15, 11, 1); p(a, 20, 7, 6, 8); p(l, 22, 12, 4, 3); leg(p, 7, 15, 8, s * 2, a, l); leg(p, 19, 15, 8, -s * 2, a, l); p(a, 22, 3, 7, 7); p(b, 21, 0, 2, 5); p(b, 25, 0, 2, 4); p(l, 28, 6, 4, 3); p('#101820', 31, 6, 2, 1); p(e, 27, 5); p(b, 2, 9 + (tri(i)), 6, 3); p(l, 1, 11 + (tri(i)), 3, 2); });
  PETS.sala = sheet(4, 38, 20, (p, i) => { const s = lp4(ST, i), a = '#1f1a20', o = '#ff7a2a', y = '#ffc84a'; p(a, 10 + s, 13, 3, 4); p(a, 23 - s, 13, 3, 4); p(a, 9, 9, 19, 5); p(a, 2, 11 + s * .5, 8, 3); p(a, 0, 12 + s, 4, 2); for (const x of [5, 11, 16, 21]) { p(o, x, 9, 3, 2); p(y, x + 1, 9, 1, 1); p(o, x + 1, 12, 2, 1); } p(a, 27, 7, 8, 6); p(o, 28, 7, 4, 1); p(y, 32, 8, 2, 1); p('#fff', 32, 9); p(o, 35, 11, 2 + tri(i), 1); p(a, 8 - s, 14, 3, 4); p(a, 21 + s, 14, 3, 4); if (tri(i)) { p(y, 14, 6, 1, 2); p(o, 20, 5, 1, 3); } else { p(o, 12, 5, 1, 3); p(y, 18, 6, 1, 2); } }); }

/* ---------- Symbole ---------- */
{ const I = (n, f, s = 18) => { const [c, g] = cv(s, s); f((col, x, y, w, h) => P(g, col, x, y, w, h), g); ICONS[n] = outline(c); };
  I('rune', (p, g) => { blob(g, 9, 9, 6, 7, ['#3a3048', '#54466a', '#76658e', '#9c8cb4'], 5, .2); p('#ffb04a', 7, 4, 2, 10); for (let i = 0; i < 3; i++) { p('#ffb04a', 9 + i, 6 - i, 1, 2); p('#ffb04a', 9 + i, 10 - i, 1, 2); } p('#fff0b0', 7, 5, 1, 4); });
  I('shield', p => { p('#5c7a94', 4, 3, 10, 7); p('#8fb0c8', 4, 3, 4, 7); p('#5c7a94', 5, 10, 8, 3); p('#5c7a94', 7, 13, 4, 2); p('#dfe5e2', 8, 4, 2, 9); p('#dfe5e2', 5, 7, 8, 2); });
  I('orb', (p, g) => { blob(g, 9, 9, 6, 6, ['#5a2a7a', '#8a4ab0', '#c07ae0', '#f0c0ff'], 5, .1); p('#fff', 6, 6, 2, 2); });
  I('soul', p => { p('#5f9cb0', 1, 6, 12, 2); p('#d0f8ff', 1, 6, 10, 1); p('#33445a', 5, 8, 7, 2); p('#33445a', 11, 7, 6, 4); p('#9ff0ff', 8, 8, 3, 1); });
  I('hellshot', p => { p('#3a2428', 1, 5, 11, 4); p('#ff7a2a', 1, 5, 10, 1); p('#ffc84a', 1, 7, 3, 1); p('#7a2018', 10, 7, 7, 4); p('#b8362a', 10, 7, 5, 1); });
  for (const [k, c1, c2] of [['r_hoe', '#ff9a4a', '#ffe0a0'], ['r_can', '#6fe0ff', '#e0fbff'], ['r_axe', '#c07aff', '#f0d8ff']]) { const s = ICONS[k.slice(2)]; ICONS[k] = tint(s, (r, g, b) => b > r * .92 && r > 60 ? hex(r > 190 ? c2 : c1) : [r, g, b]); } }
