'use strict';
/* Der Norden: vier Landschaften, Banditenlager mit wechselnder Besatzung, Gefahr für die Farm, Grizzly und weitere Tiere */
/* ---------- Boden in Streifen, jeder erst bei Bedarf gemalt ---------- */
const NCH = 13, NSTR = new Array(NH / NCH).fill(null);
function* northPaint(q) {
  const ph = NCH * T, oy = PY0 + q * ph, N = PW * ph, id = new Uint8Array(N), out = new Uint32Array(N), px = c => { const a = hex(c); return (255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0; };
  const C = [0, 0, 0, ['#a08262', '#a88a6a', '#b09274', '#7e6248'], ['#6e5c4c', '#6e5c4c', '#786654', '#4c4038'], ['#1e343c', '#284450', '#385864', '#14262e'], ['#5a3a30', '#644236', '#6e4a3e', '#40281f'], ['#38241f', '#482e27', '#583a30', '#241614'], ['#87492f', '#925238', '#9e5e42', '#6a3624'], ['#3a422e', '#434b34', '#4d553c', '#2b3222'], ['#a4aeb4', '#b2bbbf', '#c2c9cc', '#828e98'], ['#a89c86', '#b4a994', '#c2b9a6', '#8c806a'], ['#87939c', '#98a4ab', '#aeb8bd', '#5e6a74'], ['#231b1b', '#2b2121', '#342a2a', '#171111']].map(a => a && a.map(px));
  /* auf der Passhöhe geht das Gestein des Tals unregelmäßig in das rote über */
  const TAL = [0, 0, 0, ['#a98a66', '#b0926e', '#b89b78', '#8c7052'], ['#83684c', '#83684c', '#8c7256', '#5f4936'], ['#22383e', '#2b464c', '#3a5a5e', '#182a30'], ['#5c4438', '#64493c', '#6d5144', '#443029'], ['#3c2a28', '#4a342f', '#5a4038', '#281b1b'], ['#8e6c4c', '#967352', '#9e7b5a', '#7c5d42'], ['#4c5c36', '#55653c', '#606f44', '#3c4a2c']].map(a => a && a.map(px));
  for (let j = 0; j < ph; j++) { const y = oy + j, cx = creekX(y); if (j % 6 === 5) yield;
    for (let x = 0; x < PW; x++) {
      const n = noise(x / 46, y / 46), m = noise(x / 15 + 40, y / 15), i = j * PW + x, e = edge(x, y), b = biome(x, y); let k = [8, 9, 11, 10][b], v = n * .6 + m * .4;
      const r = road(x, y) + (m - .5) * 9; if (r < 16) { k = b === 3 ? 4 : 3; if (Math.abs(r - 7) < 1.6) v = .1; }
      const w = y > -46 * T ? Math.abs(x - cx) + (m - .5) * 8 - 21 : 99, l = y < -36 * T ? lakeD(x, y) + (m - .5) * 9 - 2 : 99, d = Math.min(w, l); if (d < 15 + n * 12 && k > 7 && b < 3) k = 9; if (d < 5) k = 4; if (d < 0) { k = 5; v = d > -4 ? .9 : d > -14 ? .5 : .1; }
      if (y < -54 * T && y > -73 * T && inDen(x, y) > 0 && y < -59.5 * T) k = 13;
      if (e < 12) { if (e > -16 && edge(x, y + 22) > 8) { k = 7; v = ((y + 2000 + (n * 14 | 0)) % 11 < 2 || (x + (m * 9 | 0)) % 17 < 1) ? .1 : e < -6 ? .9 : .5; } else k = e > 7 ? 7 : b === 3 ? 12 : 6; }
      id[i] = k; out[i] = (y > -46 + (n - .5) * 80 && TAL[k] || C[k])[v < .42 ? 0 : v < .6 ? 1 : 2];
    } }
  for (let y = 1; y < ph - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x, k = id[i]; if (k !== 5 && (id[i - 1] < k || id[i + 1] < k || id[i - PW] < k || id[i + PW] < k)) out[i] = C[k][3]; }
  const [c, g] = cvp(PW * 2, ph * 2); g.putImageData(new ImageData(new Uint8ClampedArray(scale2(out, PW, ph).buffer), PW * 2, ph * 2), 0, 0); hdCtx(g); g.translate(0, -oy); const r = rng(400 + q), H1 = (c, x, y, w, h) => P(g, c, x, y, w, h);
  for (let i = 0; i < 620; i++) { const x = r() * PW | 0, y = oy + 6 + r() * (ph - 12) | 0, a = r(), k = id[(y - oy) * PW + x]; if (k < 8 || k > 11 || road(x, y) < 22) continue;
    if (k === 11) { let u = x, v = y, t = r() * 6.28; for (let s = 0; s < 18; s++) { H1('#8a7e6a', u, v, 1.5, 1); u += Math.cos(t) * 1.4; v += Math.sin(t) * .8; t += (r() - .5) * .8; } }
    else if (k === 10 && a < .6) { H1('#d6dcdd', x, y, 9 + r() * 12, 1.5); H1('#8c98a2', x + 3, y + 2, 9 + r() * 9, 1); }
    else if (a < .5) { const c = ['#5e2e1e', '#272e1e', '#7c868a'][k - 8], l = ['#b88a56', '#6a7448', '#d0d6d6'][k - 8]; H1(c, x, y - 3, 1, 5); H1(c, x - 2, y - 1, 1, 3); H1(c, x + 2, y - 2, 1, 4); H1(l, x, y - 3, .5, 3); H1(l, x + 2, y - 2, .5, 2); }
    else if (a < .8) { const c = ['#5a2c20', '#2c2e28', '#76828c'][k - 8], l = ['#b87256', '#6e6e60', '#c8d0d2'][k - 8]; H1(c, x, y, 5, 3); H1(l, x + .5, y - .5, 3.5, 2); } }
  if (oy <= -24 * T && oy + ph > -24 * T) northBridge(g); return c;
}
const northBridge = g => { const bx = creekX(-22 * T) - 32 | 0, y = -24 * T; P(g, 'rgba(20,14,30,.4)', bx, y + 64, 64, 5); planks(g, bx, y, 64, 64, '#5e4634', 4, true, 5); for (const v of [y, y + 60]) { P(g, '#34261f', bx - 2, v - 2, 68, 5); P(g, '#6c5340', bx - 2, v - 2, 68, 1); } };
const NGEN = []; function northWork(q, ms) { const g = NGEN[q] || (NGEN[q] = northPaint(q)), t = performance.now(); do { const a = g.next(); if (a.done) { NSTR[q] = a.value; NGEN[q] = null; if (MINI) miniStrip(q); return true; } } while (performance.now() - t < ms); return false; }
function northStrip(q) { if (!NSTR[q]) northWork(q, 1e9); return NSTR[q]; }
function northGround(cy) { for (let q = Math.max(0, Math.floor((cy - PY0) / (NCH * T))); q < NSTR.length && PY0 + q * NCH * T < cy + VH; q++) ctx.drawImage(northStrip(q), 0, PY0 + q * NCH * T); }
const northAll = () => { for (let q = 0; q < NSTR.length; q++) northStrip(q); };
let MG = null; const miniStrip = q => MG.drawImage(NSTR[q], 0, q * NCH * 4, W * 4, NCH * 4);
function miniMake() { [MINI, MG] = cv(W * 4, HT * 4); MG.imageSmoothingEnabled = true; MG.fillStyle = '#4a3a30'; MG.fillRect(0, 0, W * 4, HT * 4); MG.drawImage(GROUND, 0, NH * 4, W * 4, H0 * 4); NSTR.forEach((s, q) => s && miniStrip(q)); SSTR.forEach((s, q) => s && miniStripS(q)); }
/* nach dem Start nacheinander vorbereiten, damit unterwegs nichts ruckelt; die südlichen zuerst */
function northWarm() { let q = NSTR.length - 1; const f = () => { while (q >= 0 && NSTR[q]) q--; if (q < 0) return; northWork(q, 5); setTimeout(f, mode === 'play' ? 24 : 6); }; setTimeout(f, 500); }

/* ---------- Bäume, Felsen, Bauteile ---------- */
function reSpr(s, f) { const k0 = hdOf(s), [k, g] = cv(k0.width, k0.height); g.drawImage(k0, 0, 0); const im = g.getImageData(0, 0, k.width, k.height); f(im.data, k.width, k.height); g.putImageData(im, 0, 0); const [c, q] = cv(s.width, s.height); q.imageSmoothingEnabled = true; q.drawImage(k, 0, 0, s.width, s.height); c.hd = k; return c; }
const snowCap = (s, n = 7, gap = 22) => reSpr(s, (d, w, h) => { for (let x = 0; x < w; x++) { let run = 99, on = 0; for (let y = 0; y < h; y++) { const i = (y * w + x) * 4; if (d[i + 3] < 40) { run = 99; on = 0; continue; } if (run > 90 || run > gap && (x * 7 + y * 3) % 11 < 3) { on = n - (x * 5 % 3); run = 0; } run++; if (on > 0 && run > 2) { const c = on > 2 ? [214, 221, 224] : [156, 170, 180]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } if (run > 2) on--; } } });
const hueSpr = (s, f) => reSpr(s, d => { for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; [d[i], d[i + 1], d[i + 2]] = l < 30 ? [d[i], d[i + 1], d[i + 2]] : f(l); } });
SPR.pine = [PINES[0], PINES[1], PINES[2]]; SPR.spine = [PINES[0], PINES[1], PINES[3]].map(s => snowCap(s, 8, 24)); SPR.mesa = [hueSpr(SPR.rock[0], l => [l * 1.5, l * .78, l * .55])]; SPR.salt = [hueSpr(SPR.rock[0], l => [l * 1.45 + 20, l * 1.35 + 18, l * 1.15 + 14])]; SPR.ice = [snowCap(hueSpr(SPR.rock[0], l => [l * .8, l * .92, l * 1.05]), 9, 99)];
const SHELL = hdSpr(10, 14, g => { shade(g, '#4a4a52', 5, 7, 10, 15, 4); rr(g, '#b8482c', 6, 4, 8, 5, 3); rr(g, '#26262c', 3, 22, 4, 5); rr(g, '#26262c', 13, 22, 4, 5); });
const BAGS = hdSpr(24, 24, g => { for (const [x, y] of [[2, 32], [17, 32], [32, 32], [9, 23], [24, 23], [16, 14]]) { shade(g, '#8a7450', x, y, 14, 10, 4); rr(g, '#5c4a30', x + 6, y + 2, 1, 7); } });
const PALI = hdSpr(18, 40, g => { for (const [x, h] of [[2, 6], [12, 2], [22, 5]]) { shade(g, '#6a4a34', x, h + 8, 10, 66 - h, 2); for (let i = 0; i < 5; i++) rr(g, '#7e5a40', x + 5 - i, h + i * 2, i * 2, 2); rr(g, '#3c281c', x + 3, h + 20, 2, 9); } rr(g, '#33231a', 0, 34, 36, 4); rr(g, '#33231a', 0, 58, 36, 4); });
const STASH = [0, 1].map(o => hdSpr(28, 24, g => { shade(g, '#5c4030', 5, 20, 46, 24, 2); for (const x of [9, 42]) shade(g, '#80746a', x, 18, 5, 26, 1); if (o) { rr(g, '#17100d', 7, 20, 42, 7); shade(g, '#4c3426', 5, 4, 46, 13, 3); } else { shade(g, '#6e4c38', 4, 12, 48, 12, 4); shade(g, '#c8a050', 24, 20, 8, 9, 1); rr(g, '#1c1410', 27, 23, 2, 4); } }));
const NCAGE = hdSpr(54, 44, g => { rr(g, '#2e2019', 4, 78, 100, 8, 2); rr(g, '#5a3f2e', 4, 77, 100, 4, 1); shade(g, '#5a3f2e', 4, 6, 100, 8, 2); for (let x = 6; x < 104; x += 12) shade(g, '#3c3a3e', x, 12, 4, 68, 1); });
const DENP = hdSpr(130, 58, g => { /* Felstor der Höhle */ for (const [x, w] of [[2, 46], [210, 46]]) for (let i = 0; i < 6; i++) { shade(g, i % 2 ? '#4e4a44' : '#5c5850', x + (i * 7 % 9), 14 + i * 17, w - (i * 5 % 11), 18, 7); } for (let i = 0; i < 8; i++) shade(g, i % 2 ? '#56524a' : '#46433e', 8 + i * 30, 2 + (i * 13 % 7), 34, 20, 8); for (let i = 0; i < 9; i++) rr(g, '#38462a', 14 + i * 27, 2 + i % 3 * 3, 14, 5, 2); });
/* Tiere. Der Grizzly als Gegner und als Begleiter ist derselbe */
BEAST.grizz = quad({ w: 62, h: 43, c: '#6b4a32', nc: '#7c5a3e', belly: '#543825', l: 62, b: 38, leg: 18, lw: 14, st: 7, hump: 11, nx: 6, ny: 8, nk: 26, hd: 22, sn: 13, sc: '#a07c58', ear: 6, foot: '#241812', deco: (g, q) => { for (let i = 0; i < 18; i++) rr(g, '#a88058', q.x0 + 12 + i * 2.2, q.y - 25 - Math.sin(i / 5.6) * 4, 2, 5); } });
PETS.bear = BEAST.grizz;
PETS.luchs = quad({ w: 40, h: 29, c: '#b9b8b2', nc: '#cccac4', belly: '#e8e6de', l: 34, b: 17, leg: 18, lw: 7, st: 8, nx: 5, ny: 10, nk: 14, hd: 14, sn: 6, sc: '#eceae2', ear: 6, eye: '#7ad8d0', foot: '#8a8a88', cx: .46, tail: (g, x, y) => { rr(g, '#b9b8b2', x - 3, y - 8, 6, 4, 2); rr(g, '#2a2a2e', x - 5, y - 9, 4, 5, 1); }, deco: (g, q) => { for (const [x, y] of [[8, -4], [13, 1], [18, -5], [23, 0], [28, -4]]) rr(g, '#6e6e6c', q.x0 + x, q.y + y, 3, 3, 1); rr(g, '#1c1c20', q.hx - 5, q.hy - 17, 2, 5); rr(g, '#1c1c20', q.hx, q.hy - 17, 2, 5); rr(g, '#eceae2', q.hx - 6, q.hy + 5, 7, 4, 1); } });
PETS.bison = quad({ w: 44, h: 34, c: '#7a5234', nc: '#4a3020', hc: '#3c261a', sc: '#2e1d15', belly: '#5c3c28', l: 40, b: 24, leg: 15, lw: 7, st: 6, hump: 10, nx: 3, ny: 0, nk: 25, hd: 18, sn: 8, nose: '#161010', ear: 0, foot: '#1a1210', tail: TAILS.down('#241812', 9), deco: (g, q) => { for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 5 + i % 5 * 2; oval(g, i % 3 ? '#4a3020' : '#5e3e2a', q.hx - 9 + Math.cos(a) * r, q.hy - 3 + Math.sin(a) * r, 3, 3); } rr(g, OUT, q.hx + 1, q.hy - 4, 3, 3); rr(g, '#d8ccb0', q.hx - 4, q.hy - 12, 3, 5, 1); rr(g, '#d8ccb0', q.hx + 3, q.hy - 12, 3, 5, 1); rr(g, '#241812', q.hx + 1, q.hy + 8, 5, 7, 2); } });
PETS.owl = hdSheet(26, 24, (g, i) => { const u = [-9, -2, 6, -2][i]; rr(g, '#5a4636', 6, 26, 12, 7, 2); for (const [k, x] of [['#4a392c', 16], ['#7a6048', 22]]) for (let q = 0; q < 15; q++) rr(g, q > 11 ? '#8c7658' : k, x - q * .6, 24 + u * q / 15, 13 - q * .35, 3, 1); oval(g, '#5a4636', 27, 26, 12, 9); oval(g, '#8c7658', 30, 29, 7, 6); for (let q = 0; q < 5; q++) rr(g, '#6a523c', 26 + q * 2, 26 + q % 2 * 3, 1, 3); oval(g, '#6e5640', 37, 17, 9, 9); oval(g, '#7c6750', 39, 19, 7, 6); rr(g, '#4a392c', 38, 11, 2, 6); for (const x of [35, 42]) { rr(g, '#2a1f18', x - 1, 15, 4, 4, 1); rr(g, '#b8862e', x, 16, 2, 2); } rr(g, '#4a392c', 33, 13, 5, 1); rr(g, '#4a392c', 40, 13, 5, 1); rr(g, '#241a14', 38, 19, 3, 5, 1); rr(g, '#4a392c', 30, 5, 3, 7, 1); rr(g, '#4a392c', 41, 5, 3, 7, 1); });
Object.assign(PEOPLE, {
  capt: person({ hat: '#1e1a1e', band: '#c8a050', coat: '#5a2620', shirt: '#c8bca0', pants: '#2c2830', beard: '#2a1c16', scarf: '#1c181c', deco: (R, d) => { if (d !== 1) { R('#c8a050', -9, -24, 3, 3, 1); R('#c8a050', -9, -18, 3, 3, 1); } } }),
  gat: person({ hat: '#5a5a44', coat: '#54604a', shirt: '#a89c80', pants: '#3c3c38', mask: '#7a2a24' }), moer: person({ shirt: '#8a4a34', vest: '#3a3430', pants: '#4a4038', hair: '#6a3a24', beard: '#6a3a24', apron: '#5c4634' })
});
Object.assign(FOE, { capt: { hp: 250, sp: 48, dmg: 11, r: 130, cd: 2.1, gun: 1 }, gat: { hp: 150, sp: 0, dmg: 8, r: 240, cd: 3, gun: 1 }, moer: { hp: 95, sp: 0, dmg: 34, r: 290, cd: 3.7, gun: 1 }, grizz: { hp: 880, sp: 82, dmg: 29, r: 29, cd: 1.5 } });
ICONS.geistfl = hdSpr(18, 18, g => { oval(g, '#5a8a8c', 16, 18, 14, 12); oval(g, '#cfe8e4', 15, 16, 12, 10); oval(g, '#8a3a40', 14, 16, 8, 6); rr(g, '#f2fffc', 9, 11, 8, 2, 1); rr(g, '#f2fffc', 13, 17, 7, 2, 1); rr(g, '#f2efe0', 24, 24, 8, 4, 1); oval(g, '#f2efe0', 32, 25, 3, 3); });
INFO.geistfl = 'Es ist noch kalt und schimmert im Dunkeln. Essen würdest du es nicht. Aber hoch im Norden haust einer, der dafür alles täte.';

/* ---------- Lager ---------- */
/* w: Gewicht für schwach, mittel, stark; pr: Ausstattung, cov: Deckung, g und z: Platz der Gatling und des Mörsers. Alles in Feldern vom Feuer aus */
const NCAMP = {
  asche: { n: 'Lager der Aschebande', x: MX(78), y: 10, w: [.35, .5, .15], g: [-2, -2.4], z: [3.2, -3.2], box: [-3.5, 4], pr: [], cov: [[-6, 3], [6, 5]] },
  senke: { n: 'Kojotensenke', x: MX(14), y: -15, w: [.75, .25, 0], g: [2, -3], z: [-3, -3], box: [3.6, -1.6], pr: [['TENT', -3.4, -1.8], ['barrel', 1.9, -2.3], ['bones', -4, 3.4], ['sack', -1, -2.6]], cov: [[5, 3], [-6, 2]] },
  furt: { n: 'Rote Furt', x: MX(56), y: -10, w: [.65, .35, 0], g: [-2.6, -2.6], z: [3, -2.6], box: [-4, 1.4], pr: [['WAGON', 3.8, -1.2], ['TENT', -1.4, -3], ['crate', 1.6, -2.4], ['wheel', 5.4, 2.6]], cov: [[-5.5, 4], [6, 4]] },
  saege: { n: 'Alte Sägemühle', x: MX(14), y: -49, w: [.35, .45, .2], g: [2.5, 3.4], z: [-3.4, -3], box: [-5, 1], pr: [['TENT', -4, -2.2], ['TENT', 2.4, -3.8], ['LOG', 5.6, -1.4], ['LOG', 5, .4], ['LOG', -2, 5], ['crate', -1.6, -3.2], ['barrel', -.6, -3.4]], cov: [[6, 5], [-6, 5], [7, -3]] },
  fort: { n: 'Rotfels-Fort', x: MX(92), y: -26, w: [.12, .33, .55], g: [-3.4, -.4], z: [3.4, -3.4], box: [0, -4.4], pr: [['TENT', -4.2, -3.6], ['TENT', 3.8, 1.4], ['FLAG', 1.8, -4.6], ['WAGON', -3.6, 3.4], ['crate', 1.8, -1.9], ['barrel', 2.9, -1.7], ['barrel', -1.8, -4.4]], cov: [[-10.4, -3], [-10.4, 2.6], [-5.6, -1.8], [0, 4], [-.5, 9]] },
  salz: { n: 'Salzlager', x: MX(94), y: -54, w: [.25, .4, .35], g: [-3.2, 2], z: [2.8, -3.4], box: [4.4, .6], pr: [['TENT', -3.6, -2.4], ['WAGON', 1, -4], ['sack', 3.8, -1.4], ['sack', 4.6, -1], ['crate', -1.4, -3.6], ['bones', -5.4, 4]], cov: [[-7, 4], [-7.4, -1.6], [4, 6], [-1, 6.4]] },
  weide: { n: 'Weidenversteck', x: MX(36), y: 71, w: [.8, .2, 0], g: [-3, -2], z: [3, -3], box: [4, -1], pr: [['TENT', -3.4, -2], ['barrel', 2, -2.4], ['sack', -.8, -2.8]], cov: [[5, 3], [-6, 2]] },
  insel: { n: 'Schmugglerinsel', x: MX(43), y: 101, w: [.3, .5, .2], g: [2.6, -2.6], z: [-3.2, -2.8], box: [-4.4, 1.4], pr: [['TENT', -3.6, -2], ['WAGON', 3.8, -1.4], ['crate', -1, -2.6], ['crate', 0, -2.9], ['barrel', 1.4, -2.6]], cov: [[5.6, 3], [-5.5, 4], [0, 5.4]] },
  moor: { n: 'Moorlager', x: MX(19), y: 131, w: [.2, .45, .35], g: [-3.2, -1], z: [3.2, -3], box: [4.2, .8], pr: [['TENT', -3.8, -3], ['TENT', 3.8, -1.4], ['LOG', -4.6, 1.8], ['bones', -2, 3.2], ['barrel', .6, -3]], cov: [[-6.4, 3], [5.6, 3.2], [-1, -5.6]] },
  bucht: { n: 'Flusspiratenbucht', x: MX(98), y: 129, w: [.1, .35, .55], g: [-3.4, .4], z: [2.8, -3.2], box: [4.4, .2], pr: [['TENT', -3.8, -2.6], ['TENT', 4, 2.4], ['FLAG', 1.6, -4], ['WAGON', -1.2, -3.8], ['crate', 2.6, -2.2], ['barrel', 5.2, -1.2]], cov: [[-7, 2], [-7.4, -2.4], [0, 5], [-4, 4.4]] },
  frost: { n: 'Krähennest', x: MX(82), y: -92, w: [.05, .35, .6], g: [-3.2, .8], z: [3.6, -2.8], box: [.4, -4.2], pr: [['TENT', -3.8, -3], ['TENT', 4.6, 1], ['FLAG', 2, -4.4], ['WAGON', -1.6, -4.6], ['crate', 5, -2], ['barrel', -5.4, -1.6]], cov: [[-8.6, 3], [-8, -2.4], [-1, 5.4], [5, 5.4], [-12, 1]] }
};
const NPOS = {}; { const spr = { TENT, WAGON, FLAG, LOG }; let r = rng(71);
  for (const k in NCAMP) { const c = NCAMP[k]; c.x = Math.round(c.x * 2) / 2; const X = c.x * T, Y = c.y * T; NPOS[k] = { x: X, y: Y, bx: X + c.box[0] * T, by: Y + c.box[1] * T }; for (const [s, x, y] of c.pr) { const q = spr[s] || DEC[s], d = { s: q, x: X + x * T, y: Y + y * T }; DECO.push(d); if (s !== 'FLAG' && s !== 'sack' && s !== 'bones') for (let u = d.x - q.width / 2 + 5; u < d.x + q.width / 2 - 4; u += 8) decoSolid[TI(u >> 4, d.y - 4 >> 4)] = 1; }
    for (const [x, y] of c.cov) { const u = Math.floor(c.x + x), v = Math.floor(c.y + y); if (solidT[TI(u, v)]) continue; townSolid[TI(u, v)] = 1; DECO.push({ s: BAGS, x: u * T + 8, y: v * T + 15 }); } if (k !== 'asche') decoSolid[TI(c.x - .1 | 0, Math.floor(c.y - .3))] = 1; }
  /* Palisade um das Fort, offen nach Westen und Süden */
  for (let x = 85; x <= 100; x++) for (let y = -33; y <= -20; y++) { if (x !== 85 && x !== 100 && y !== -33 && y !== -20) continue; if (x === 85 && y > -29 && y < -24 || y === -20 && x > 89 && x < 94) continue; townSolid[TI(x, y)] = 1; DECO.push({ s: PALI, x: x * T + 8, y: y * T + 15 }); }
}
const CROLL = w => { let r = Math.random(); for (let i = 0; i < 3; i++) if ((r -= w[i]) <= 0) return i + 1; return 1; }, ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), rep = (k, n) => new Array(n).fill(k);
const campQuest = () => !S.won && QUESTS[S.q] && QUESTS[S.q].at === 'camp', staub = () => QUESTS[S.q] && QUESTS[S.q].t === 'Staub am Horizont', TIERN = ['leer', 'schwach besetzt', 'besetzt', 'stark besetzt'];
function campCrew(k, t) {
  if (k === 'asche' && campQuest()) { const n = clamp(4 + (S.stat.raids >> 1), 4, 9); return Array.from({ length: n }, (_, i) => i % 4 === 3 && S.stat.raids > 2 ? 'rifle' : i % 3 === 2 ? 'knife' : 'bandit'); }
  if (t === 1) return [...rep('bandit', 2), ...rep('knife', ri(1, 2))]; if (t === 2) return [...rep('bandit', 2), pick(['schild', 'dyna']), ...rep('knife', 2), ...rep('rifle', ri(1, 2)), Math.random() < .5 ? 'gat' : 'moer'];
  return [...rep('bandit', ri(1, 2)), 'schild', 'dyna', ...rep('knife', 2), ...rep('rifle', ri(2, 3)), 'gat', 'moer', 'capt'];
}
const occupy = (k, t) => { S.camps[k] = { t, f: campCrew(k, t), d: S.day, cd: 0, clr: 0, box: 0 }; };
const campNearP = k => !MN && Math.hypot(NPOS[k].x - p.x, NPOS[k].y - p.y) < 430;
/* Jeden Morgen: Banden ziehen ein, bleiben oder ziehen weiter */
function campDay() {
  if (S.pro) return; const neu = !Object.keys(S.camps).length;
  for (const k in NCAMP) { let c = S.camps[k] || (S.camps[k] = { t: 0, f: [], d: 0, cd: 0, clr: 0, box: 0 }); if (!neu && campNearP(k)) continue; const cap = S.day < 5 ? 1 : S.day < 9 ? 2 : 3;
    if (k === 'asche') { if (S.won) { if (!c.box) c.t = 0; continue; } if (campQuest() || S.pro) { occupy(k, S.stat.raids > 3 ? 2 : 1); continue; } }
    if (c.t && !c.clr) { if (Math.random() < .28) c.t = 0; else c.f = campCrew(k, c.t); } else if (S.day >= c.cd && (!c.box || S.day > c.d + 2) && Math.random() < (neu ? .45 : .24)) occupy(k, Math.min(cap, CROLL(NCAMP[k].w))); else if (c.clr && !c.box) c.t = 0; }
  /* irgendwo sitzt immer jemand */
  if (!Object.values(S.camps).some(c => c.t && !c.clr)) { const l = Object.keys(NCAMP).filter(k => k !== 'asche' && !campNearP(k) && !S.camps[k].box); if (l.length) { const k = pick(l); occupy(k, Math.min(S.day < 5 ? 1 : 2, CROLL(NCAMP[k].w))); } }
  if (petHome('owl')) { for (const k in NCAMP) campLook(k); petXp('owl', .8); } if (petHome('luchs') && Math.random() < .2 + petHome('luchs') * .15 && load() < capMax()) { S.inv.fell = (S.inv.fell || 0) + 1; petXp('luchs', 1); setTimeout(() => S && !$('toast').className && toast('Nova hat dir ein Fell vor die Tür gelegt.'), 6500); }
}
const campLook = k => { const c = S.camps[k]; S.nseen[k] = { d: S.day, t: c.t && !c.clr ? c.t : 0 }; };
function campFill() {
  if (!Object.keys(S.camps).length) campDay(); if (campQuest() && (!S.camps.asche.t || S.camps.asche.clr) && !campNearP('asche') && S.camps.asche.d !== S.day) occupy('asche', 1);
  for (const k in NCAMP) if (!S.camps[k]) S.camps[k] = { t: 0, f: [], d: 0, cd: 0, clr: 0, box: 0 }; /* neue Lager in alten Spielständen */
  for (const k in NCAMP) { const c = S.camps[k], have = foes.some(f => f.cp === k && !f.dead); if (have && campNearP(k)) continue; foes = foes.filter(f => f.cp !== k || f.k === 'boss'); if (!c.t || c.clr) continue; const D = NCAMP[k], P0 = NPOS[k];
    for (const q of c.f) { const s = q === 'gat' ? D.g : q === 'moer' ? D.z : null, f = foe(q, P0.x + (s ? s[0] * T : rand(-64, 64)), P0.y + (s ? s[1] * T : rand(8, 46)), { camp: 1, cp: k }); f.hx = f.x; f.hy = f.y; if (s) f.aa = P0.x < MX(60) * T ? 0 : Math.PI; } }
}
function campKill(f) {
  if (!f.cp || f.xtra || f.k === 'boss') return; const c = S.camps[f.cp]; if (!c || c.clr) return; const i = c.f.indexOf(f.k); if (i >= 0) c.f.splice(i, 1); S.cday = S.day; S.thr = Math.max(0, S.thr - 1.2); if (c.f.length) return;
  c.clr = 1; c.box = 1; c.d = S.day; c.cd = S.day + ri(2, 4); S.thr = Math.max(0, S.thr - [0, 20, 30, 45][c.t]); S.stat.camps = (S.stat.camps || 0) + 1; if (f.cp === 'fort') S.fortClr = 1; campLook(f.cp); fame(c.t > 1 ? 1 : .5, `Lager geräumt: ${NCAMP[f.cp].n}`); sfx('win'); let m = 'Die Kiste der Bande gehört jetzt dir. Die Gefahr für deine Farm ist gesunken.';
  if (S.raidDay === S.day && !raid && !staub() && S.thr < 40) { S.raidDay = 0; m = 'Die Reiter, die heute Nacht kommen wollten, haben es sich anders überlegt.'; } bigCard(NCAMP[f.cp].n, 'Lager geräumt'); toast(m); save(true);
}
function campLoot(k) {
  const c = S.camps[k], P0 = NPOS[k], x = P0.bx, y = P0.by + 6, t = c.t, m = 1 + Math.min(60, S.day) * .01; c.box = 0; c.open = S.day; sfx('gift' in SFX ? 'gift' : 'win'); puff(x, y - 8, '#e0b860', 16);
  drop('money', Math.round(rand(...[0, [45, 90], [170, 260], [430, 620]][t]) * m * (perk('elias') ? 1.25 : 1)), x, y); drop('shot', [0, 4, 8, 14][t], x, y); drop('rifle', [0, 3, 8, 14][t], x, y); if (t > 1) drop('tonic', t - 1, x, y); if (Math.random() < [0, .25, .45, .9][t]) setTimeout(() => S && mapPiece('In der Kiste lag ein Stück einer Karte.'), 2400); if (Math.random() < [0, 0, .01, .05][t]) setTimeout(() => S && legFind(pick(LEGM), x, y), 4200); if (t === 3) { drop('gold', 3, x, y); S.runes += 1; say('+1 RUNE', p.x, p.y - 52, '#ffb070'); }
  if (t === 1 ? Math.random() < .18 : true) dropArm(rollArm(armLuck() + [0, 0, 1.2, 3][t]), x + 16, y + 8); if (t === 3) dropArm(rollArm(armLuck() + 1.5), x - 16, y + 10); hud(true); save(true);
}

/* ---------- Gefahr für die Farm: steigt, solange du die Lager in Ruhe lässt ---------- */
function threatDay() {
  if (S.pro) return; const idle = S.day - S.cday; if (idle > 1) S.thr = Math.min(100, S.thr + (4 + Math.min(8, idle) * 2.6) * (S.won ? .6 : 1) * (winter() ? .6 : 1)); else S.thr = Math.max(0, S.thr - 4);
  if (S.raidDay >= S.day || noRide()) return; if (staub()) { S.raidDay = S.day + 1; return; } if (S.q < QUESTS.findIndex(q => q.t === 'Staub am Horizont')) return; if (S.thr >= 30 && S.day - S.lraid > 2 && Math.random() < (S.thr - 18) / 105) S.raidDay = S.day;
}
function raidOver(n) { S.raidDay = 0; S.lraid = S.day; S.thr = Math.max(0, S.thr - n); }
const threatWord = () => S.thr < 25 ? 'gering' : S.thr < 50 ? 'spürbar' : S.thr < 75 ? 'hoch' : 'sehr hoch';
const campInfo = k => { const q = S.nseen[k], a = q ? S.day - q.d : 0; return `${q.t ? TIERN[q.t][0].toUpperCase() + TIERN[q.t].slice(1) : 'Verlassen'}, ${a < 1 ? 'heute gesehen' : a === 1 ? 'gestern gesehen' : `vor ${a} Tagen gesehen`}`; };
function campRows() { const l = Object.keys(NCAMP).filter(k => S.nseen[k]); return l.length ? l.map(k => row(icon(S.nseen[k].t ? 'dyn' : 'wood', 40), NCAMP[k].n, campInfo(k), '')).join('') : '<p class="note">Du kennst noch keines. Sie liegen im Norden hinter den Pässen und im Süden an den Flüssen.</p>'; }
const campNote = () => { const l = Object.keys(NCAMP).filter(k => S.nseen[k] && S.nseen[k].t); return l.length ? 'Rot markierte Lager waren zuletzt besetzt.' : 'Lager erscheinen hier, sobald du sie gesehen hast.'; };

/* ---------- Gatling, Mörser, Grizzly ---------- */
const turn = (a, b, m) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + clamp(d, -m, m); };
const NAI = {
  gat(f, dt, d, a) {
    f.x = f.hx; f.y = f.hy; f.aim = 0; if (f.aa === undefined) f.aa = Math.PI; faceFoe(f, f.aa); f.heat = Math.max(0, (f.heat || 0) - dt / 2.6); if (!f.ag) { f.wind = f.fire = 0; return; } f.aa = turn(f.aa, a, dt * (f.fire > 0 ? .5 : 1.5));
    if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.fire = 2; f.b = 0; } return; }
    if (f.fire > 0) { f.fire -= dt; f.b -= dt; f.heat = Math.min(1, f.heat + dt * .9); while (f.b <= 0) { f.b += .085; const q = f.aa + rand(-.075, .075), v = 215; shots.push({ x: f.x + Math.cos(q) * 22, y: f.y - 15 + Math.sin(q) * 20, vx: Math.cos(q) * v, vy: Math.sin(q) * v, l: 1.25, dmg: FOE.gat.dmg * (1 + S.day * .012), tb: null }); f.n = (f.n || 0) + 1; if (f.n % 2) flash.push({ x: f.x + Math.cos(q) * 24, y: f.y - 15 + Math.sin(q) * 21, l: .04, a: q }); if (f.n % 2) sfx('efire'); } if (f.fire <= 0) f.cd = FOE.gat.cd; return; }
    if (f.cd <= 0 && d < FOE.gat.r && Math.abs(Math.sin((a - f.aa) / 2)) < .2 && los(f.x, f.y - 8, p.x, p.y - 8)) { f.wind = .85; sfx('load'); }
  },
  moer(f, dt, d, a) {
    f.x = f.hx; f.y = f.hy; f.aim = 0; faceFoe(f, a); f.kick = Math.max(0, (f.kick || 0) - dt); if (!f.ag || f.cd > 0 || d < 62 || d > FOE.moer.r) return; f.cd = FOE.moer.cd * rand(.85, 1.2); f.kick = .35; const v = p.moving ? 46 : 0;
    bombs.push({ x0: f.x, y0: f.y - 22, x1: p.x + p.mx * v + rand(-12, 12), y1: p.y + p.my * v * .8 + rand(-9, 9), t: 0, d: 1.45, fuse: 0, h: 150, sh: 1 }); sfx('big'); puff(f.x, f.y - 24, '#cfc6c0', 10);
  },
  grizz(f, dt, d, a) {
    const D = FOE.grizz, go = (b, s) => { step(f, b, s, dt); f.d = 2; const c = Math.cos(b); if (Math.abs(c) > .15) f.fx = Math.sign(c); }, home = Math.hypot(f.hx - f.x, f.hy - f.y);
    if (f.ag && (d > 250 || home > 330)) { f.ag = 0; f.back = 1; f.dash = f.wind = 0; } if (!f.ag) { if (home > 14) { flowHome(f, dt, go); } else { f.back = 0; f.hp = Math.min(f.max, f.hp + dt * 90); f.f = 0; } return; } if (f.back) { f.back = 0; }
    if (!f.seen) { f.seen = 1; bigCard('Der Grizzly', S.geistfl ? 'Er riecht das Fleisch des Weißen' : 'Er will dich hier nicht haben'); sfx('growl'); shake = 6; }
    if (f.dash > 0) { f.dash -= dt; if (!moveEnt(f, Math.cos(f.aa) * 235 * dt, Math.sin(f.aa) * 235 * dt, 'e')) { f.dash = 0; f.stun = 1.3; shake = 6; sfx('boom'); puff(f.x, f.y - 8, '#8a7458', 14); } f.f += dt * 22; if (!f.bit && d < D.r + 3) { f.bit = 1; hurtMe(D.dmg * 1.15, a); } return; }
    if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { if (f.chg) { f.dash = .85; f.bit = 0; f.aa = a; sfx('growl'); } else { shake = 5; sfx('slash'); puff(f.x + Math.cos(f.aa) * 22, f.y + Math.sin(f.aa) * 15, '#8a7458', 10); if (Math.hypot(p.x - f.x - Math.cos(f.aa) * 15, (p.y - f.y - Math.sin(f.aa) * 11) * 1.2) < D.r + 4) hurtMe(D.dmg, a); } } return; }
    if (f.hp < f.max * .45 && !f.rage) { f.rage = 1; toast('Der Grizzly richtet sich auf und brüllt.', true); sfx('growl'); shake = 7; } const cl = los(f.x, f.y - 2, p.x, p.y - 2), sp = D.sp * (f.rage ? 1.25 : 1);
    if (f.cd <= 0 && d < D.r) { f.cd = D.cd * (f.rage ? .7 : 1); f.wind = .48; f.chg = 0; f.aa = a; return; } if (f.cd <= 0 && cl && d > 70 && d < 170 && Math.random() < dt * 1.6) { f.cd = D.cd * 1.4; f.wind = .55; f.chg = 1; f.aa = a; return; } if (d < D.r * .8) return; if (cl || !fPlayer) go(a, sp); else { flowStep(f, fPlayer, sp, dt); f.d = 2; if (Math.abs(p.x - f.x) > 6) f.fx = Math.sign(p.x - f.x); }
  }
};
const flowHome = (f, dt, go) => { const b = f.y > -63 * T && Math.abs(f.x - DEN.x * T) > 12 ? [DEN.x * T, -57 * T] : f.y > -63 * T ? [DEN.x * T, -64 * T] : [f.hx, f.hy]; const x = f.x, y = f.y; go(Math.atan2(b[1] - f.y, b[0] - f.x), 90); if (Math.hypot(f.x - x, f.y - y) < .2 && dist(f, p) > 200) { f.x = f.hx; f.y = f.hy; } };
function bearDown(f) {
  sfx('growl'); puff(f.x, f.y - 10, '#6b4a32', 18); shake = 7; seen('f_grizz'); if (S.geistfl > 0) { S.geistfl--; getPet('bear'); const o = pals.find(o => o.k === 'bear'); o.x = f.x; o.y = f.y; o.fx = f.fx; return; }
  S.bearD = S.day; bigCard('Der Grizzly gibt auf', 'Aber er folgt dir nicht'); toast('Er schleppt sich in die Höhle und ist morgen wieder da. Vielleicht hätte er dir für ein ganz besonderes Fleisch verziehen.'); save(true);
}
function drawNFoe(f) {
  const hurt = f.hurt > 0;
  if (f.k === 'grizz') { if (f.wind > 0) { ctx.strokeStyle = 'rgba(216,64,44,.8)'; ctx.lineWidth = 1; ctx.beginPath(); if (f.chg) { ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(f.aa) * 150, f.y + Math.sin(f.aa) * 150); } else ctx.ellipse(f.x + Math.cos(f.aa) * 15, f.y + Math.sin(f.aa) * 11, FOE.grizz.r + 4, FOE.grizz.r * .8, 0, 0, 7); ctx.stroke(); } drawBeast('grizz', f.x, f.y, f.f * .8, f.fx, { hurt: hurt || f.wind > 0 && Math.sin(time * 40) > 0, z: 1.12 }); if (f.hp < f.max) { P(ctx, OUT, f.x - 26, f.y - 58, 52, 5); P(ctx, '#c23b45', f.x - 25, f.y - 57, 50 * Math.max(0, f.hp) / f.max, 3); } return; }
  if (f.k === 'gat') { const a = f.aa || 0, c = Math.cos(a), s = Math.sin(a), man = () => drawP('gat', f, f.x - c * 11, f.y - s * 7 - 1, hurt), gun = () => { shadow(f.x, f.y + 1, 24, 6); for (const m of [-1, 1]) { const x = f.x - s * m * 9, y = f.y - 7 + c * m * 3; ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 7, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#7a5638'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 7, 0, 0, 7); ctx.stroke(); P(ctx, '#7a5638', x - .5, y - 7, 1, 14); P(ctx, '#7a5638', x - 5, y - .5, 10, 1); } ctx.save(); ctx.translate(hr(f.x), hr(f.y - 15)); ctx.rotate(a); const hot = f.heat || 0, sp = f.fire > 0 || f.wind > 0 ? Math.floor(time * 30) % 2 : 0; P(ctx, OUT, -9, -5, 33, 10); P(ctx, '#8a6a34', -8, -4, 11, 8); P(ctx, '#c8a050', -8, -4, 11, 2); for (let i = 0; i < 3; i++) P(ctx, hot > .3 ? mix('#5a5a62', '#ff6a2a', Math.min(1, hot)) : (i + sp) % 2 ? '#7c7c86' : '#4a4a54', 3, -4 + i * 3, 20, 2); P(ctx, '#3a3a42', 17, -5, 3, 10); ctx.restore(); }; if (s < 0) { gun(); man(); } else { man(); gun(); }
    if (f.wind > 0) { ctx.strokeStyle = `rgba(230,60,40,${.35 + Math.sin(time * 30) * .2})`; ctx.lineWidth = 1; for (const q of [-.1, .1]) { ctx.beginPath(); ctx.moveTo(f.x + c * 24, f.y - 15 + s * 22); ctx.lineTo(f.x + Math.cos(a + q) * 230, f.y - 15 + Math.sin(a + q) * 230); ctx.stroke(); } } if (f.cd > 0 && f.heat > .2 && Math.random() < .3) parts.push({ x: f.x + c * 20, y: f.y - 18 + s * 16, vx: rand(-4, 6), vy: -26, l: .8, c: '#cfc6c0', s: 2 }); }
  else { drawP('moer', f, f.x - 10, f.y - 2, hurt); const k = f.kick > 0 ? 2 : 0; shadow(f.x + 4, f.y + 2, 18, 5); P(ctx, OUT, f.x - 5, f.y - 4, 19, 6); P(ctx, '#5a4030', f.x - 4, f.y - 3, 17, 4); ctx.save(); ctx.translate(f.x + 4, f.y - 4 + k); ctx.rotate(.22 * (f.fx || 1)); P(ctx, OUT, -6, -17, 12, 18); P(ctx, '#3e4048', -5, -16, 10, 16); P(ctx, '#666a74', -5, -16, 3, 16); P(ctx, '#17171a', -5, -17, 10, 2); P(ctx, '#7a5638', -6, -7, 12, 2); ctx.restore(); }
  if (f.hp < f.max) { P(ctx, OUT, f.x - 10, f.y - 44, 20, 4); P(ctx, '#c23b45', f.x - 9, f.y - 43, 18 * Math.max(0, f.hp) / f.max, 2); }
}

/* ---------- Haustiere des Nordens ---------- */
Object.assign(PET, {
  bear: { n: 'Brom', art: 'Grizzly', how: 'Haust in einer Höhle in den Kiefernhöhen im Norden. Er folgt nur dem, der ihn besiegt und dabei das Fleisch des Weißen trägt, des legendären Hirschs aus dem Rabenholz. Ohne das Fleisch bekommst du nichts, und am nächsten Tag ist er wieder da.', go: 'Schlägt schwer zu und wirft Gegner um.', farm: 'Stellt sich Angreifern bei Überfällen in den Weg.' },
  luchs: { n: 'Nova', art: 'Schneeluchs', how: 'Zeigt sich nur nachts auf dem Frostkamm im Nordwesten. Leg in drei verschiedenen Nächten je 2 Wildfleisch hin. Wer rennt, schießt oder rollt, verscheucht sie bis zur nächsten Nacht.', go: 'Springt Gegner aus großer Entfernung an und reißt sie um.', farm: 'Vertreibt Kojoten und legt dir manchmal morgens ein Fell vor die Tür.' },
  owl: { n: 'Salem', art: 'Uhu', how: 'Sitzt nachts verletzt auf einem toten Baum im Westen der Kiefernhöhen. Bring ihm ein Tonikum.', go: 'Du siehst nachts viel weiter, und nahe Gegner stehen auf der Karte.', farm: 'Fliegt jede Nacht die Lager ab. Auf der Karte siehst du morgens, welche besetzt sind.' },
  bison: { n: 'Tonka', art: 'Büffelkalb', how: 'Die Banditen halten es im Rotfels-Fort gefangen. Erobere das besetzte Fort, dann hast du den Schlüssel. Gegen den Hunger braucht es 10 Mais.', go: 'Trägt mehr Waren und schirmt dich ab: Du nimmst weniger Schaden.', farm: 'Düngt deine Felder. Alles wächst schneller.' }
});
Object.assign(PET_AT, { luchs: { x: 28 * T, y: -96 * T }, owl: { x: 11 * T, y: -59 * T }, bison: { x: MX(97) * T, y: -21.6 * T } });
const NPET = {
  luchs: { l: 'Schneeluchs', on: () => isDark() && S.luchsD !== S.day, use() { if ((S.inv.wild || 0) < 2) return toast(`Sie beobachtet deine Hände. Leer. Sie will 2 Wildfleisch, du hast ${S.inv.wild || 0}.`); S.inv.wild -= 2; stars('wild'); S.luchs++; S.luchsD = S.day; sfx('drink'); if (S.luchs >= 3) return getPet('luchs'); toast(['Sie frisst, ohne dich aus den Augen zu lassen, und verschwindet im Schnee. Komm morgen Nacht wieder.', 'Diesmal kommt sie näher. Noch eine Nacht.'][S.luchs - 1]); save(true); } },
  owl: { l: 'Verletzter Uhu', on: () => isDark(), use() { if (S.tonic < 1) return toast('Sein Flügel hängt herab. Ein Tonikum könnte helfen, aber du hast keines dabei.'); S.tonic--; sfx('drink'); getPet('owl'); } },
  bison: { l: 'Käfig', on: () => true, use() { if (foes.some(f => f.cp === 'fort' && !f.dead)) return toast('Das Kalb schnaubt. Solange hier Banditen sind, bekommst du den Käfig nicht auf.'); if (!S.fortClr) return toast('Das Schloss sitzt fest. Den Schlüssel trägt die Bande. Komm wieder, wenn das Fort besetzt ist.'); if ((S.inv.mais || 0) < 10) return toast(`Der Schlüssel passt, aber das Kalb ist zu schwach zum Laufen. Bring ihm Mais: ${S.inv.mais || 0} von 10.`); S.inv.mais -= 10; getPet('bison'); } }
};
const NFGT = { bear: { R: 130, sp: 112, cd: 1.35, dmg: l => 20 + l * 14, st: 1, push: 90 }, luchs: { R: 170, sp: 190, cd: 2, dmg: l => 14 + l * 10, st: 1.3, push: 30 } };
function northPet(o, k, l, w, hx, hy, dt) {
  const D = NFGT[k], c = w ? p : { x: hx, y: hy }; let t = null, d = w ? D.R : 330; for (const f of foes) if (!f.dead && f.k !== 'grizz' && (f.ag || f.raid || k === 'luchs' && f.k === 'coyote')) { const e = Math.hypot(f.x - c.x, f.y - c.y); if (e < d) { d = e; t = f; } } if (!t) return false; if (k === 'luchs' && o.cd > .9) return false;
  petMove(o, t.x - o.fx * 12, t.y + 1, D.sp, dt); if (Math.hypot(o.x - t.x, o.y - t.y) < 19 && o.cd <= 0) { o.cd = D.cd; hurtFoe(t, D.dmg(l), Math.atan2(t.y - o.y, t.x - o.x), D.push); if (!FOE[t.k].leg && t.k !== 'boss') t.stun = Math.max(t.stun || 0, D.st); if (t.fire > 0 || t.wind > 0) t.fire = t.wind = 0; sfx(k === 'bear' ? 'growl' : 'slash'); if (k === 'bear') shake = Math.max(shake, 2); petXp(k, .4); } return true;
}

/* ---------- Landschaft bestücken ---------- */
function northObjs() {
  const r = rng(2025), put = { 0: (a, b, n) => a < .035 + n * .1 ? b < .42 ? 'mesa' : b < .62 ? 'cactus' : b < .74 ? 'dead' : b < .78 ? 'skull' : 'sage' : 0, 1: (a, b, n) => a < .05 + n * .26 ? b < .84 ? 'pine' : b < .92 ? 'rock' : 'dead' : 0, 2: (a, b) => a < .035 ? b < .6 ? 'salt' : b < .8 ? 'dead' : 'skull' : 0, 3: (a, b, n) => a < .02 + n * .16 ? b < .62 ? 'spine' : b < .92 ? 'ice' : 'dead' : 0 };
  for (let y = 2 - NH; y < 0; y++) for (let x = 2; x < W - 2; x++) { const i = TI(x, y), px = x * T + 8, py = y * T + 8, a = r(), b = r(), n = noise(x / 6 + 9, y / 6 + 300); if (solidT[i] || townSolid[i] || decoSolid[i] || road(px, py) < 26 || edge(px, py) < 12) continue; if (y < -54 && y > -73 && inDen(px, py) > -14) continue; let no = 0; for (const k in NFOLK) if (Math.hypot(NFOLK[k].x / T - x - .5, NFOLK[k].y / T - y - .5) < 5) no = 1; for (const k in NCAMP) if (Math.hypot(NCAMP[k].x - x - .5, (NCAMP[k].y - y - .5) * 1.15) < 8.4) no = 1; for (const k in NPET) if (Math.hypot(PET_AT[k].x / T - x - .5, PET_AT[k].y / T - y - .5) < 2.6) no = 1; if (no || x > MX(92) - 9 && x < MX(92) + 11 && y > -35 && y < -18) continue;
    const k = put[biome(px, py)](a, b, n); if (!k || (k === 'pine' || k === 'spine') && (objs[i - 1] || objs[TI(x, y - 1)])) continue; objs[i] = { k, hp: OBJ[k].hp, v: (b * 100 | 0) % 3 }; }
}
const NBIO = ['Rotes Hochland', 'Kiefernhöhen', 'Salzpfanne', 'Frostkamm'], NSUB = { 'Rotes Hochland': 'Nichts als Stein und Wind', 'Kiefernhöhen': 'Hier riecht es nach Harz und Bär', Salzpfanne: 'Kein Wasser, kein Schatten', Frostkamm: 'Der Atem bleibt in der Luft stehen', Nordkamm: 'Dahinter gilt kein Gesetz mehr', Spiegelsee: 'Hier entspringt der Bach', 'Höhle des Grizzlys': 'Knochen vor dem Eingang' };
let nArea = '', nAreaT = 0;
function northArea(tx, ty) {
  let a = ''; for (const k in NCAMP) if (k !== 'asche' && Math.hypot(tx - NCAMP[k].x, ty - NCAMP[k].y) < 10) a = NCAMP[k].n; if (!a) a = inDen(p.x, p.y) > -8 && ty < -57 ? 'Höhle des Grizzlys' : ty > -5 ? 'Nordkamm' : lakeD(p.x, p.y) < 34 ? 'Spiegelsee' : NBIO[biome(p.x, p.y)]; if (a !== nArea) { if (time - nAreaT < 5 && nArea) return nArea; nArea = a; nAreaT = time; } return a;
}
const NPLACE = [['nkamm', 'Nordkamm', 'Der Grat zwischen Tal und Norden. Zwei Pässe führen hinüber.', () => swatch('#87492f', '#583a30', '#c2b9a6'), 'Nordkamm'], ['hoch', 'Rotes Hochland', 'Rote Felsen, Kakteen und die ersten Lager.', () => SPR.mesa[0], 'Rotes Hochland'], ['see', 'Spiegelsee', 'Hier entspringt der Bach, der an deiner Farm vorbeifließt.', () => swatch('#284450', '#434b34', '#8eb0b8'), 'Spiegelsee'], ['kiefer', 'Kiefernhöhen', 'Dichter Wald auf der Höhe.', () => PINES[0], 'Kiefernhöhen'], ['hoehle', 'Höhle des Grizzlys', 'Er teilt sie nicht gern.', () => frame0(BEAST.grizz), 'Höhle des Grizzlys'], ['pfanne', 'Salzpfanne', 'Ein See, der vor langer Zeit gestorben ist.', () => SPR.salt[0], 'Salzpfanne'], ['frost', 'Frostkamm', 'Das Ende der Karte.', () => SPR.spine[0], 'Frostkamm'], ...Object.keys(NCAMP).filter(k => k !== 'asche').map(k => ['l' + k, NCAMP[k].n, 'Ein Lager, das immer wieder andere Banden anzieht.', () => k === 'fort' ? PALI : k === 'saege' ? LOG : k === 'furt' ? WAGON : TENT, NCAMP[k].n])];
PLACE.splice(7, 0, ...NPLACE);
/* ---------- Takt ---------- */
let nT = 0;
function northStep(dt) {
  if (S.pro) return; nT -= dt; const den = Math.hypot(p.x - DEN.x * T, p.y - DEN.y * T);
  if (p.y < -66 * T && !calm && biome(p.x, p.y) === 3 && Math.random() < dt * 26) parts.push({ x: cam.x + rand(-40, VW), y: cam.y + rand(-10, VH * .8), vx: rand(16, 40), vy: rand(14, 26), l: rand(1.2, 2.6), c: '#eef4f6', s: Math.random() < .3 ? 2 : 1, dust: 1 });
  if (!S.pets.luchs && NPET.luchs.on() && (p.sprint || p.roll > 0 || shots.some(s => s.me)) && Math.hypot(PET_AT.luchs.x - p.x, PET_AT.luchs.y - p.y) < 120) { S.luchsD = S.day; puff(PET_AT.luchs.x, PET_AT.luchs.y - 8, '#dfe6e8', 14); toast('Der Luchs ist weg, ehe du blinzelst. Heute Nacht kommt er nicht wieder.'); }
  if (nT > 0) return; nT = .5; for (const k in NCAMP) if (Math.hypot(NPOS[k].x - p.x, NPOS[k].y - p.y) < 210) campLook(k);
  if (!S.pets.bear && S.bearD !== S.day && den < 330 && !foes.some(f => f.k === 'grizz')) { const f = foe('grizz', DEN.x * T, (DEN.y - .6) * T); f.hp = f.max = FOE.grizz.hp * (1 + Math.min(.6, S.day * .01)); f.fx = 1; }
}
function northNear() { for (const k in NCAMP) { const c = S.camps[k]; if (c && c.box && Math.hypot(NPOS[k].bx - p.x, NPOS[k].by - p.y) < 28) return { north: k, x: NPOS[k].bx, y: NPOS[k].by - 24, n: 'Kiste öffnen' }; } return null; }
const northUse = n => campLoot(n.north);
function drawNorth(push, lights, SH, dark01) {
  if (S.pro) return; const cx = cam.x, cy = cam.y, vis = (x, y, r = 90) => x > cx - r && x < cx + VW + r && y > cy - r && y < cy + VH + r;
  for (const k in NCAMP) { const c = S.camps[k], P0 = NPOS[k]; if (!c || !vis(P0.x, P0.y, 190)) continue; const on = c.t && !c.clr;
    if (k !== 'asche') { push(P0.y, () => { shadow(P0.x, P0.y, 20, 6); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; P(ctx, i % 2 ? '#5c5650' : '#76706a', P0.x + Math.cos(a) * 9 - 2, P0.y - 1 + Math.sin(a) * 4 - 1, 5, 3); } P(ctx, on ? '#6b4738' : '#2a2220', P0.x - 6, P0.y - 3, 12, 2); if (!on) return; const f = Math.floor(time * 8) % 3; P(ctx, '#d9572a', P0.x - 4, P0.y - 9 - f, 8, 7 + f); P(ctx, '#f3a53c', P0.x - 2, P0.y - 8 - f % 2, 4, 5); P(ctx, '#fbe08a', P0.x - 1, P0.y - 6, 2, 3); }); }
    if (on) { if (k !== 'asche') lights.push([P0.x, P0.y - 4, 74 + Math.sin(time * 9) * 4]); if (Math.random() < .12) parts.push({ x: P0.x + rand(-3, 3), y: P0.y - 14, vx: rand(2, 10), vy: rand(-46, -34), l: rand(1.6, 2.8), c: 'rgba(120,112,108,.6)', s: 2, dust: 1 }); }
    if (c.t || c.open !== undefined && S.day - c.open < 2) push(P0.by, () => { shadow(P0.bx, P0.by, 24, 5); ctx.drawImage(STASH[c.clr && !c.box ? 1 : 0], P0.bx - 14, P0.by - 21); if (c.box) { ctx.globalAlpha = .5 + Math.sin(time * 4) * .3; P(ctx, '#ffe3a0', P0.bx - 1, P0.by - 30, 2, 5); P(ctx, '#ffe3a0', P0.bx - 3, P0.by - 28, 6, 1.5); ctx.globalAlpha = 1; } }); }
  if (vis(DEN.x * T, -60 * T, 200)) { push(-60 * T + 2, () => ctx.drawImage(DENP, DEN.x * T - 65, -60 * T - 54)); for (const [x, y] of [[27, -66.4], [33.4, -68.4], [28.4, -58.4]]) push(y * T, () => ctx.drawImage(DEC.bones, x * T - 17, y * T - 13)); }
  if (!S.pets.luchs && NPET.luchs.on()) { const a = PET_AT.luchs; if (vis(a.x, a.y)) push(a.y, () => drawPet('luchs', a.x, a.y, 0, p.x < a.x ? -1 : 1, 0, false)); }
  { const a = PET_AT.owl; if (vis(a.x, a.y)) { SH.push([SPR.dead[0], a.x, a.y]); push(a.y, () => { ctx.drawImage(SPR.dead[0], a.x - 20 | 0, a.y - 46 | 0); if (!S.pets.owl && NPET.owl.on()) drawPet('owl', a.x + 2, a.y - 26, 0, p.x < a.x ? -1 : 1, 0, false); }); if (!S.pets.owl && isDark()) lights.push([a.x, a.y - 30, 26]); } }
  { const a = PET_AT.bison; if (vis(a.x, a.y)) push(a.y, () => { if (!S.pets.bison) { shadow(a.x, a.y, 48, 6); drawPet('bison', a.x - 1, a.y - 4, 0, -1, 0, false); } ctx.globalAlpha = S.pets.bison ? .8 : 1; ctx.drawImage(NCAGE, a.x - 27, a.y - 40); ctx.globalAlpha = 1; }); }
}
function northMap(g, lab) {
  const M = (x, y, c, r = 6) => { P(g, OUT, x * 4 - r, y * 4 - r, r * 2, r * 2); P(g, c, x * 4 - r + 1, y * 4 - r + 1, r * 2 - 2, r * 2 - 2); }; lab('ROTES HOCHLAND', 176, -78); lab('KIEFERNHOHEN', 62, -246); lab('SALZPFANNE', 429, -192); lab('FROSTKAMM', 270, -372); lab('SPIEGELSEE', 264, -204); lab('NORDPASS', 108, 6); lab('NORDPASS', MX(93) * 4, 6);
  for (const k in NCAMP) { const q = S.nseen[k], c = NCAMP[k]; if (!q) continue; M(c.x, c.y, q.t ? '#d8261c' : '#6e665e', 5 + q.t); if (k !== 'asche') lab({ senke: 'KOJOTENSENKE', furt: 'ROTE FURT', saege: 'ALTE SAGEMUHLE', fort: 'ROTFELSFORT', salz: 'SALZLAGER', frost: 'KRAHENNEST', weide: 'WEIDENVERSTECK', insel: 'SCHMUGGLERINSEL', moor: 'MOORLAGER', bucht: 'PIRATENBUCHT' }[k], c.x * 4, c.y * 4 + 12); }
  folkMap(M, lab); southMap(M, lab); if (S.seen.o_hoehle && !S.pets.bear) { M(DEN.x, -60, '#8a5a34'); lab('GRIZZLY', DEN.x * 4, -226); }
}
northWarm();
fineWarm();
