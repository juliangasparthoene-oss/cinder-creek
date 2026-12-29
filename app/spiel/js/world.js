'use strict';
/* Welt: Boden, Hindernisse, Kollision, Wegsuche */
/* H0: das alte Tal. Darunter liegt die Flusslandschaft */
const W = 160, H0 = 64, H = H0 + 72, PW = W * T, PH = H * T, PH0 = H0 * T;
/* Der Norden liegt bei negativen y. Seine Felder stehen im Raster hinter den alten, so bleiben alle gespeicherten Felder gültig */
const NH = 104, HT = H + NH, PY0 = -NH * T;
const TI = (x, y) => (y < 0 ? y + HT : y) * W + x, tyOf = i => { const y = i / W | 0; return y < H ? y : y - HT; };
const ZONES = [[8, 23, 36, 43], [6, 20, 48, 49], [5, 18, 58, 55]];   // Farmland je Hausstufe: x0,y0,x1,y1
const HOUSE_AT = { x: 16, y: 22 };
const creekX = y => MX(47) * T + Math.sin(y / 90) * 20 + Math.sin(y / 37) * 7;
const roadW = (w, r) => { r.w = w; return r; };   // breitere Straßen
const ROADS = [[[18.5, 27], [20, 32], [30, 35.5], [47, 36]], [[30, 35], [27, 24], [27, 12]], [[27, 19.5], [22, 17.6], [18.5, 16.6]], [[2, 34.8], [9, 34.6], [20, 32.4]]].map(r => r.map(([x, y]) => [MX(x) * T, y * T]));
/* Stadt: drei breite Querstraßen, vier Verbindungen, ein Platz in der Mitte */
{ const R = (w, r) => ROADS.push(roadW(w, r.map(([x, y]) => [x * T, y * T])));
  R(0, [[68.6, 36], [82, 36]]); R(12, [[82, 36], [147, 36]]); R(9, [[81, 47.1], [142, 47.1]]); R(6, [[81, 26], [150, 26]]); R(5, [[81, 26], [80.6, 36], [81, 47.1]]); R(5, [[107.4, 36], [107.4, 26]]); R(0, [[107.4, 26], [111, 18], [112.2, 10]]); R(5, [[120.6, 26], [120.6, 36]]); R(5, [[141, 36], [142, 47.1]]); R(4, [[112.5, 36], [112.5, 47]]); R(24, [[109, 41.6], [116, 41.6]]); R(0, [[147, 36], [153, 34]]);
  R(2, [[81, 47], [82.4, 50], [82.7, 56], [86, 59], [98, 59.4], [114.6, 59.4]]); R(0, [[108.4, 47], [109, 53], [114.6, 59.4]]); }
{ const alt = ROADS.length;
ROADS.push([[27 * T, 12 * T], [27 * T, 1 * T], [26 * T, -6 * T], [31 * T, -15 * T], [42 * T, -22 * T], [53 * T, -22 * T], [62 * T, -28 * T], [78 * T, -31 * T], [84 * T, -27 * T], [92 * T, -26 * T]], [[31 * T, -15 * T], [21 * T, -21 * T], [19 * T, -40 * T], [21 * T, -48 * T], [25 * T, -55 * T], [30 * T, -58 * T]], [[79 * T, 14 * T], [88 * T, 9 * T], [90 * T, 1 * T], [89 * T, -7 * T], [82 * T, -14 * T], [78 * T, -31 * T], [80 * T, -46 * T], [75 * T, -62 * T], [64 * T, -68 * T], [62 * T, -79 * T], [70 * T, -88 * T], [80 * T, -90 * T]], [[80 * T, -46 * T], [90 * T, -53 * T]], [[25 * T, -55 * T], [17 * T, -66 * T], [20 * T, -76 * T], [34 * T, -84 * T], [46 * T, -76 * T], [62 * T, -79 * T]], [[21 * T, -21 * T], [14 * T, -16 * T]], [[26 * T, -6 * T], [42 * T, -10 * T], [56 * T, -9 * T]]);
/* Süden */
ROADS.push([[57 * T, 56 * T], [57 * T, 64 * T], [55.6 * T, 72 * T], [57.6 * T, 80 * T], [57 * T, 90 * T], [56 * T, 100 * T], [54 * T, 108 * T], [54 * T, 118 * T], [56 * T, 126 * T], [50 * T, 131 * T]], [[25 * T, 51 * T], [24.6 * T, 57 * T], [25 * T, 65 * T], [20 * T, 73 * T], [17 * T, 81 * T], [17 * T, 92 * T], [13 * T, 101 * T], [12 * T, 111 * T], [16 * T, 120 * T], [20 * T, 128 * T]], [[98.2 * T, 46.8 * T], [97.8 * T, 56 * T], [98 * T, 65 * T], [95 * T, 74 * T], [94 * T, 82 * T], [94 * T, 93 * T], [88 * T, 98 * T], [85 * T, 104 * T], [84 * T, 116 * T], [90 * T, 124 * T], [97 * T, 128 * T]], [[20 * T, 73 * T], [34 * T, 75 * T], [47 * T, 74 * T], [55.6 * T, 72 * T], [76 * T, 76 * T], [95 * T, 74 * T]], [[16 * T, 120 * T], [30 * T, 118 * T], [42 * T, 122 * T], [54 * T, 118 * T], [66 * T, 122 * T], [76 * T, 119 * T], [84 * T, 116 * T]]);
for (const r of ROADS.slice(alt)) for (const q of r) q[0] = MX(q[0] / T) * T; }
const PORTAL = { x: 18.5 * T, y: 15.6 * T };
const CAMP = { x: MX(78) * T, y: 9.5 * T };
const SPOTS = { farm: { x: 19 * T, y: 30 * T }, camp: CAMP };

const LAT = (() => { const r = rng(77), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i = (yi & 255) * 256, j = (yi + 1 & 255) * 256, p = xi & 255, q = xi + 1 & 255; return (LAT[i + p] * (1 - a) + LAT[i + q] * a) * (1 - b) + (LAT[j + p] * (1 - a) + LAT[j + q] * a) * b; }
function segD(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); }
/* grobes Wegeraster, damit der Boden schnell berechnet ist */
const RG = 8, RW = PW / RG + 2, RH = (PH - PY0) / RG + 2, roadD = new Float32Array(RW * RH);
for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let d = 999; for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) d = Math.min(d, segD(x * RG, y * RG + PY0, r[i], r[i + 1]) - (r.w || 0)); roadD[y * RW + x] = d; }
function road(x, y) { const u = x / RG, v = (y - PY0) / RG, a = u | 0, b = v | 0, f = u - a, g = v - b, i = b * RW + a; return (roadD[i] * (1 - f) + roadD[i + 1] * f) * (1 - g) + (roadD[i + RW] * (1 - f) + roadD[i + RW + 1] * f) * g; }
/* Felsmassive im Norden: x, y, Halbachsen in Feldern. Im dritten liegt die Höhle des Grizzlys */
const MASSIF = [[41, -14, 5, 3], [69, -20, 7, 4.5], [104, -13, 6, 5], [30, -66.5, 10, 7.5], [8, -34, 6, 4], [62, -40, 6, 4], [104, -41, 5, 5], [90, -72, 9, 5], [9, -86, 7, 5], [50, -88, 9, 5], [100, -92, 7, 5], [58, -61, 4, 3]].map(([x, y, a, b]) => [MX(x), y, x > 38 ? a * 1.4 : a, b]);
const DEN = { x: 30, y: -67.5, rx: 6, ry: 3.6 }, LAKE = { x: 66, y: -51, rx: 17, ry: 6.4 };
const inDen = (x, y) => Math.max((1 - Math.hypot((x / T - DEN.x) / DEN.rx, (y / T - DEN.y) / DEN.ry)) * DEN.ry * T, y > DEN.y * T && y < -56 * T ? 26 - Math.abs(x - DEN.x * T) : -99);
const lakeD = (x, y) => (Math.hypot((x / T - LAKE.x) / LAKE.rx, (y / T - LAKE.y) / LAKE.ry) - 1) * LAKE.ry * T;
const edge = (x, y) => {
  const n = noise(x / 40, y / 40) * 26 + noise(x / 11, y / 11) * 8; let e = Math.min(x - n, PW - x - n, PH - y - n, y - PY0 - 34 - n); if (y > PH0 - 90 && y < PH0 + 120) e = Math.min(e, Math.max(PH0 - y - n, y - PH0 - 34 - n, 62 - Math.abs(x - 25 * T) - n * .6, 62 - Math.abs(x - MX(57) * T) - n * .6, 62 - Math.abs(x - MX(97.6) * T) - n * .6, 52 - Math.abs(x - creekX(y)) - n * .4)); if (y > 120) return e;
  /* Nordkamm mit zwei Pässen und dem Bachdurchbruch */
  e = Math.min(e, Math.max(y - 34 - n, -76 - y - n, 58 - Math.abs(x - 27 * T) - n * .6, 58 - Math.abs(x - MX(90) * T) - n * .6, 52 - Math.abs(x - creekX(y)) - n * .4));
  if (y < -70) { for (const [a, b, c, d] of MASSIF) { const v = y / T - b; if (v < -d - 3 || v > d + 3) continue; e = Math.min(e, (Math.hypot((x / T - a) / c, v / d) - 1) * d * T - n * .7 + 12); } if (y < -54 * T && y > -73 * T) e = Math.max(e, inDen(x, y)); }
  return e;
};
/* Landschaft: 0 rotes Hochland, 1 Kiefernhöhen, 2 Salzpfanne, 3 Frostkamm */
const biome = (x, y) => { const v = y / T + (noise(x / 70 + 9, y / 70 + 300) - .5) * 9; return v > -36 ? 0 : v < -73 ? 3 : x / T + (noise(x / 60, y / 60 + 200) - .5) * 9 < MX(59) ? 1 : 2; };
/* Flüsse im Süden: Stützpunkte in Feldern und halbe Breite in Punkten. Wo ein Weg kreuzt, liegt eine Brücke */
const RIVERS = [[34, [-6, 90], [12, 86.5], [28, 90], [44, 87], [58, 90], [74, 86], [92, 89], [118, 86]], [22, [28, 90], [23.5, 101], [32, 110], [27.5, 122], [31, 142]], [25, [74, 86], [78, 97], [70.5, 107], [76.5, 119], [71, 142]], [16, [32, 110], [44, 113.5], [58, 111], [70.5, 107]], [13, [96, 108], [88, 103], [78, 97]], [15, [-6, 116], [8, 115.5], [20, 124], [27.5, 122]]].map(([w, ...P]) => { P = P.map(([x, y]) => [MX(x), y]); const R = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 7; k++) { const t = k / 7, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); R.push([q(0) * T, q(1) * T]); } } R.push(P[P.length - 1].map(v => v * T)); return { w, R }; });
const RLAKE = { x: MX(97), y: 110, rx: 12.5, ry: 6 }, SW1 = PW / 8 + 2, SH1 = (PH - PH0) / 8 + 2, rivG = new Float32Array(SW1 * SH1);
for (let y = 0; y < SH1; y++) for (let x = 0; x < SW1; x++) { const X = x * 8, Y = y * 8 + PH0; let d = (Math.hypot((X / T - RLAKE.x) / RLAKE.rx, (Y / T - RLAKE.y) / RLAKE.ry) - 1) * RLAKE.ry * T; for (const { w, R } of RIVERS) for (let i = 0; i < R.length - 1; i++) { if (Math.abs(R[i][1] - Y) - w > d + 40) continue; d = Math.min(d, segD(X, Y, R[i], R[i + 1]) - w); } if (Y < 90 * T) d = Math.min(d, Math.abs(X - creekX(Y)) - 19); rivG[y * SW1 + x] = d + (noise(X / 34, Y / 34) - .5) * 12; }
function rivD(x, y) { if (y < PH0) return 99; const u = clamp1(x / 8, SW1 - 1.01), v = clamp1((y - PH0) / 8, SH1 - 1.01), a = u | 0, b = v | 0, f = u - a, g = v - b, i = b * SW1 + a; return (rivG[i] * (1 - f) + rivG[i + 1] * f) * (1 - g) + (rivG[i + SW1] * (1 - f) + rivG[i + SW1 + 1] * f) * g; }
function clamp1(v, m) { return v < 0 ? 0 : v > m ? m : v; }
/* Landschaft im Süden: 0 Weidenaue, 1 Zypressensumpf, 2 Goldgrasebene */
const biomeS = (x, y) => y / T + (noise(x / 80 + 50, y / 80) - .5) * 9 < 97 ? 0 : x / T + (noise(x / 60, y / 60 + 90) - .5) * 12 < MX(48) ? 1 : 2;
const isWater = (x, y) => y >= PH0 ? rivD(x, y) < 0 && road(x, y) >= 15 : y < -34 * T && lakeD(x, y) < 0 || y > -48 * T && Math.abs(x - creekX(y)) < 19;

const solidT = new Uint8Array(W * HT), BRIDGE = [[34, 37], [-24, -21]], onBridge = y => BRIDGE.some(b => y >= b[0] && y <= b[1]);   // 1 = Fels, 2 = Wasser
for (let y = -NH; y < H; y++) for (let x = 0; x < W; x++) {
  const px = x * T + 8, py = y * T + 8;
  if (edge(px, py) < 4) solidT[TI(x, y)] = 1;
  else if (isWater(px, py) && !onBridge(y)) solidT[TI(x, y)] = 2;
}
/* Der Boden liegt gleich in doppelter Auflösung vor */
const [GROUND, GG] = cvp(PW * 2, PH0 * 2); hdCtx(GG);
function buildGround() {
  const PH = PH0, N = PW * PH, id = new Uint8Array(N), out = new Uint32Array(N), px = c => { const a = hex(c); return (255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0; };
  /* 0 Sand, 1 Gras, 2 Aue, 3 Weg, 4 Ufer, 5 Wasser, 6 Fels oben, 7 Felswand; je Gelände drei Töne und ein Rand */
  const C = [['#a87750', '#b28259', '#bb8d64', '#885a3c'], ['#7e7e3a', '#898842', '#95944e', '#63632c'], ['#647e36', '#708b3e', '#7f994a', '#4c6229'], ['#c89a66', '#d0a572', '#d8b080', '#a27848'], ['#a0744a', '#a0744a', '#ac8256', '#745032'], ['#22566a', '#2c6c80', '#4590a0', '#163e4e'], ['#a4563a', '#b06242', '#bc704e', '#7c3c28'], ['#75352a', '#8e4532', '#a8563c', '#4e221e']].map(a => a.map(px));
  for (let y = 0; y < PH; y++) { const cx = creekX(y);
    for (let x = 0; x < PW; x++) {
      const n = noise(x / 46, y / 46), m = noise(x / 15 + 40, y / 15), i = y * PW + x, cd = Math.abs(x - cx) + (m - .5) * 8, e = edge(x, y), r = road(x, y) + (m - .5) * 9; let k = 0, v = n * .6 + m * .4;
      const zx = Math.max(0, 5 * T - x, x - 58 * T), zy = Math.max(0, 18 * T - y, y - 55 * T), z = Math.hypot(zx, zy);
      if (Math.max(1 - z / 90, 1 - (cd - 20) / 46) + (n - .5) * .9 > .42) k = 1; if (cd < 36 + n * 14) k = 2; if (r < 16) { k = 3; if (Math.abs(r - 7) < 1.6) v = .1; } if (cd < 26) k = 4; if (cd < 21) { k = 5; v = cd > 17 ? .9 : cd > 10 ? .5 : .1; }
      if (e < 12) { if (y < 110 && e > -14 && (y > 30 || edge(x, y + 22) > 8) && x > 40 && x < PW - 40) { k = 7; v = ((y + (n * 14 | 0)) % 11 < 2 || (x + (m * 9 | 0)) % 17 < 1) ? .1 : e < -6 ? .9 : .5; } else k = e > 7 ? 7 : 6; }
      id[i] = k; out[i] = C[k][v < .42 ? 0 : v < .6 ? 1 : 2];
    } }
  /* saubere Kante überall, wo sich das Gelände ändert */
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x, k = id[i]; if (id[i - 1] < k || id[i + 1] < k || id[i - PW] < k || id[i + PW] < k) out[i] = C[k][3]; }
  GG.putImageData(new ImageData(new Uint8ClampedArray(scale2(out, PW, PH).buffer), PW * 2, PH * 2), 0, 0);
  const r = rng(5), H1 = (c, x, y, w, h) => P(GG, c, x, y, w, h);
  for (let i = 0; i < 2100; i++) { const x = r() * PW | 0, y = r() * PH | 0, q = r(); if (solidT[TI(x >> 4, y >> 4)] || road(x, y) < 22) continue; const k = id[y * PW + x]; if (k > 2) continue;
    if (q < .55) { const c = ['#94602f', '#757428', '#4c6a28'][k], l = ['#e6b878', '#ccc464', '#9cb850'][k]; H1(c, x, y - 3, 1, 5); H1(c, x - 2, y - 1, 1, 3); H1(c, x + 2, y - 2, 1, 4); H1(l, x, y - 3, .5, 3); H1(l, x + 2, y - 2, .5, 2); }
    else if (q < .8) { H1('#7c4c34', x, y, 4, 2.5); H1('#d09c70', x + .5, y - .5, 3, 2); H1('#a8744e', x + 1, y + 1, 2.5, .5); }
    else if (k && i % 3 === 0) { const c = ['#d8483a', '#f0e4c0', '#eab83c'][i % 9 / 3 | 0]; H1('#4a5430', x + .5, y + 1, 1, 3); H1(c, x - 1, y - .5, 4, 1.5); H1(c, x, y - 1.5, 2, 3.5); } }
  /* Risse im Sand */
  for (let i = 0; i < 90; i++) { let x = r() * PW, y = r() * PH; if (id[(y | 0) * PW + (x | 0)]) continue; let a = r() * 6.28; for (let k = 0; k < 14; k++) { const u = (y | 0) * PW + (x | 0); if (id[u]) break; H1('#96603a', x, y, 1.5, 1); x += Math.cos(a) * 1.3; y += Math.sin(a) * .8; a += (r() - .5) * .9; } }
  /* Brücke */
  const bx = creekX(36 * T) - 32 | 0; P(GG, 'rgba(20,14,30,.4)', bx, 38 * T, 64, 5); planks(GG, bx, 34 * T, 64, 64, '#6e543c', 4, true, 5); for (const y of [34 * T, 38 * T - 4]) { P(GG, '#3f2e26', bx - 2, y - 2, 68, 5); P(GG, '#7c6048', bx - 2, y - 2, 68, 1); }
  /* Schienen */
  const ry = 50 * T; for (let x = 79 * T; x < PW - 24; x += 7) P(GG, x % 3 ? '#5f4335' : '#6f5040', x, ry - 2, 4, 17); for (const y of [ry + 1, ry + 10]) { P(GG, '#4a4650', 79 * T, y, PW - 24 - 79 * T, 2); P(GG, '#8a8480', 79 * T, y, PW - 24 - 79 * T, 1); }
  /* Asche im Lager */
  for (let i = 0; i < 160; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 90; P(GG, r() < .5 ? '#5a4436' : '#48362e', CAMP.x + Math.cos(a) * q, CAMP.y + 10 + Math.sin(a) * q * .5, 2, 1); }
}

const OBJ = { tree: { hp: 5, wood: 6 }, dead: { hp: 3, wood: 4 }, cactus: { hp: 2, wood: 1 }, rock: { hp: 4, stone: 5 }, ore: { hp: 6, stone: 3, erz: 2 }, sage: { hp: 1, wood: 0 }, skull: { hp: 1 }, pine: { hp: 5, wood: 7 }, spine: { hp: 5, wood: 7 }, mesa: { hp: 5, stone: 6 }, ice: { hp: 4, stone: 5 }, salt: { hp: 3, stone: 3 } };
Object.assign(OBJ, { willow: { hp: 5, wood: 7 }, cyp: { hp: 6, wood: 8 }, reed: { hp: 1 } }); const SOFT = new Set(['reed', 'sage', 'skull', 'dead', 'cactus']);
const objs = new Array(W * HT).fill(null);
const townSolid = new Uint8Array(W * HT);
for (const k in TOWN) { const t = TOWN[k]; for (let y = t.y - 4; y < t.y; y++) for (let x = t.x; x < t.x + t.w; x++) townSolid[TI(x, y)] = 1; t.npc = { x: (t.x + t.w / 2) * T + 24, y: t.y * T + 9 }; SPOTS[k] = { x: (t.x + t.w / 2) * T, y: t.y * T + 8 }; }
const MARTHA = { x: 74, y: 30, w: 5, h: 4 }; for (let y = 30; y < 34; y++) for (let x = 74; x < 79; x++) townSolid[TI(x, y)] = 1; SPOTS.martha = { x: 76.5 * T, y: 34 * T + 8 };
for (let y = 54; y < 58; y++) for (let x = 111; x < 118; x++) townSolid[TI(x, y)] = 1; for (let y = 52; y < 57; y++) for (let x = 85; x < 100; x++) townSolid[TI(x, y)] = 1; for (const [x, y] of [[2, 32], [3, 32], [4, 32], [2, 36], [2, 37], [4, 37]]) townSolid[TI(x, y)] = 1; SPOTS.mine = { x: 114.5 * T, y: 58 * T + 12 };
const CAN_AT = { x: 22.3 * T, y: 26.6 * T };
const D_ = DEC; const POLES = []; for (let x = 84.6; x < 157; x += 8) POLES.push([D_.pole, x, 49.2]);
/* Feste Dinge in Tal und Stadt. Alles vor den Straßen steht dicht an einer Wand, damit die Wege frei bleiben */
const DECO = [...POLES, [D_.hitch, 102.8, 34.2], [D_.hitch, 88.4, 45.6], [D_.trough, 110.4, 34], [D_.barrel, 95.4, 34], [D_.crate, 119, 34], [D_.barrel, 123.3, 34], [D_.crate, 101.8, 45], [D_.sack, 128, 45], [D_.crate, 129.2, 44.8], [D_.barrel, 116.8, 45.1], [D_.board, 131.4, 33.9],
  [D_.grave, 84, 40.6], [D_.stone, 86, 40.8], [D_.grave, 84.2, 43], [D_.grave, 86.2, 43.2], [D_.stone, 88, 42.4], [D_.grave, 82.4, 41.8], [D_.grave, 82.6, 44], [D_.wheel, 73, 33.6], [D_.barrel, 79.6, 33.9], [D_.sack, 79.9, 32.4], [WAGON, 80.4, 31], [D_.grave, 72.6, 31], [HORSE, 100.8, 45.2], [HORSE, 131.8, 34.6], [GALLOW, 153, 43.6],
  [D_.bones, 84, 17.6], [D_.bones, 134, 15], [D_.bones, 154, 21], [D_.bones, 40, 57], [D_.crate, 107, 8.6], [D_.barrel, 108.3, 8.3], [D_.sack, 120, 9], [D_.crate, 115, 13], [D_.wheel, 104.6, 12], [D_.wheel, 14.6, 26.2], [D_.barrel, 15.4, 26.3], [TENT, 104, 9], [TENT, 116.4, 7.4], [TENT, 119, 11.5], [WAGON, 106.4, 13], [FLAG, 112.2, 6.4],
  [D_.barrel, 99, 24], [D_.crate, 131.8, 24.1], [D_.trough, 122.6, 24.1], [D_.hitch, 134.4, 24.2], [WAGON, 113.6, 21.6]].map(([s, x, y]) => ({ s, x: x * T, y: y * T }));
{ const S0 = DECO.length, TROCK = hdSpr(30, 22, g => { shade(g, '#8a5a34', 4, 20, 52, 18, 3); rr(g, '#5a3820', 4, 26, 52, 2); for (const x of [10, 46]) rr(g, '#3a3634', x, 20, 3, 18); oval(g, '#c89048', 16, 16, 9, 7); oval(g, '#e8b868', 14, 14, 6, 4); oval(g, '#c89048', 36, 15, 11, 8); oval(g, '#e8b868', 33, 13, 7, 4); }), PFAHL = hdSpr(24, 40, g => { shade(g, '#8a5a34', 20, 10, 8, 66, 1); for (const [y, m, c] of [[12, 1, '#e8c878'], [28, -1, '#d8a860'], [44, 1, '#e8c878']]) { shade(g, c, m > 0 ? 8 : 2, y, 36, 12, 1); rr(g, c, m > 0 ? 42 : 0, y + 3, 4, 6, 2); rr(g, '#5a3420', 14, y + 5, 20, 2); } });
  for (const [s, x, y] of [[SPR.cactus[0], 80, 38.6], [SPR.cactus[1], 95.2, 38.9], [SPR.cactus[2], 106, 39.4], [SPR.cactus[0], 121.8, 39], [SPR.cactus[1], 133, 38.9], [SPR.cactus[2], 146, 39.4], [SPR.skull[0], 100.4, 39.2], [SPR.skull[0], 128.6, 42.6], [D_.wheel, 105.6, 34], [D_.wheel, 118.4, 34], [D_.wheel, 97.6, 45], [TROCK, 122, 33.9], [TROCK, 104, 26 - 1.9], [PFAHL, 83, 38.7], [PFAHL, 119, 39.2], [SPR.cactus[1], 90, 40.6], [SPR.cactus[0], 151, 40.6], [SPR.skull[0], 150, 38.8], [D_.barrel, 109.8, 45], [HORSE, 89.8, 34.5], [D_.trough, 135.6, 45]]) DECO.push({ s, x: x * T, y: y * T, frei: 1 }); }
const FIRE = { x: MX(78) * T, y: 10 * T };
const decoSolid = new Uint8Array(W * HT);
for (const d of DECO) if (!d.frei) for (let x = d.x - d.s.width / 2 + 5; x < d.x + d.s.width / 2 - 4; x += 8) if (d.s !== FLAG && d.s !== D_.sack && d.s !== D_.bones) decoSolid[TI(x >> 4, d.y - 4 >> 4)] = 1;
decoSolid[TI(MX(78) | 0, 9)] = 1;
function genObjs() {
  objs.fill(null); const r = rng(2024);
  for (let y = 2; y < H0 - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = TI(x, y), px = x * T + 8, py = y * T + 8, a = r(), b = r(), n = noise(x / 6 + 9, y / 6);
    if (solidT[i] || townSolid[i] || decoSolid[i] || road(px, py) < 30 || edge(px, py) < 14) continue; if (Math.hypot(px - 24.5 * T, py - 10 * T) < 26 || Math.hypot(px - PORTAL.x, py - PORTAL.y - 8) < 74) continue;
    if (x > 71 && x < 82 && y > 27 && y < 39) continue; if (x > 79 && y > 18 && y < 53) continue; if (Math.hypot(px - CAMP.x, (py - CAMP.y) * 1.2) < 130) continue; if (x >= 14 && x <= 22 && y >= 20 && y <= 29) continue;
    if (y > 47 && y < 53 && x > 77 || x > 107 && x < 122 && y > 52 || x > 79 && x < 104 && y > 50 || x < 8 && y > 31 && y < 39) continue;
    const z = ZONES[0], farm = x >= z[0] && x < z[2] && y >= z[1] && y < z[3]; const creek = Math.abs(px - creekX(py));
    let k = null;
    if (farm) { if (a < .035) k = b < .45 ? 'sage' : b < .75 ? 'dead' : 'rock'; }
    else if (y < 17 && x < 60 && a < .17) k = b < .78 ? 'rock' : 'dead';
    else if (creek < 90 && a < .16) k = b < .8 ? 'tree' : 'sage';
    else if (x < 66 && a < .02 + n * .11) k = b < .34 ? 'tree' : b < .58 ? 'cactus' : b < .7 ? 'dead' : b < .82 ? 'rock' : b < .85 ? 'skull' : 'sage';
    else if (a < .02 + n * .12) k = b < .38 ? 'cactus' : b < .48 ? 'dead' : b < .68 ? 'rock' : b < .74 ? 'skull' : 'sage';
    if (k) { if ((k === 'tree' || k === 'cactus' && x < 66) && (objs[i - 1] || objs[i - W])) continue; objs[i] = { k, hp: OBJ[k].hp, v: (b * 100 | 0) % 3 }; }
  }
  northObjs(); southObjs();
}
/* Farmgebäude auf dem Raster */
const bAt = new Array(W * HT).fill(null);
function mapBuildings() { bAt.fill(null); for (const b of [S.house, ...S.blds]) { const D = BUILD[b.t] || HOUSE; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) bAt[TI(b.x + x, b.y + y)] = b; } }
function blocked(tx, ty, who) {
  if (tx < 1 || ty < (MN ? 1 : 1 - NH) || tx >= W - 1 || ty >= (MN ? HT : H) - 1) return true; const i = TI(tx, ty); if (MN) return !MN.m[i] || !!objs[i];
  if (solidT[i] && !(solidT[i] === 2 && winter()) || townSolid[i] || decoSolid[i]) return true; const o = objs[i]; if (o && o.k !== 'sage' && o.k !== 'skull' && o.k !== 'reed') return true;
  const b = bAt[i]; if (b && !(b.t === 'gate' && who === 'p') && !(b.t === 'lamp' && who === 'e')) return true; return false;
}
function moveEnt(e, dx, dy, who) {
  const r = 5, hit = (x, y) => blocked(x - r >> 4, y - 3 >> 4, who) || blocked(x + r >> 4, y - 3 >> 4, who) || blocked(x - r >> 4, y + 2 >> 4, who) || blocked(x + r >> 4, y + 2 >> 4, who);
  let m = false; if (hit(e.x, e.y)) { e.x += dx; e.y += dy; return true; }
  if (dx && !hit(e.x + dx, e.y)) { e.x += dx; m = true; } if (dy && !hit(e.x, e.y + dy)) { e.y += dy; m = true; }
  /* an Ecken vorbeirutschen */
  if (!m && dx && !dy) for (const s of [-1, 1]) if (!hit(e.x + dx, e.y + s * 7) && !hit(e.x, e.y + s)) { e.y += s * Math.abs(dx); return true; }
  if (!m && dy && !dx) for (const s of [-1, 1]) if (!hit(e.x + s * 7, e.y + dy) && !hit(e.x + s, e.y)) { e.x += s * Math.abs(dy); return true; }
  return m;
}
/* Entfernungskarte zu Zielen; Zäune kosten extra */
function flow(targets, max = 1e9) {
  const top = MN ? 1 : 1 - NH, D = new Uint16Array(W * HT).fill(65535), Q = [[]]; for (const i of targets) { D[i] = 0; Q[0].push(i); }
  for (let c = 0; c < Q.length && c < max; c++) for (const i of Q[c] || []) {
    if (D[i] !== c) continue; const x = i % W, y = MN ? i / W | 0 : tyOf(i);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u < 1 || v < top || u >= W - 1 || v >= (MN ? HT : H) - 1) continue; const j = TI(u, v); let k = 1; if (blocked(u, v, 'e')) { const q = bAt[j]; if (q && (q.t === 'fence' || q.t === 'gate')) k = 9; else continue; } if (c + k < D[j]) { D[j] = c + k; (Q[c + k] || (Q[c + k] = [])).push(j); } }
  }
  return D;
}
function los(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (shotStop(x >> 4, y >> 4)) return false; } return true; }
function shotStop(tx, ty) { if (tx < 0 || ty < (MN ? 0 : -NH) || tx >= W || ty >= (MN ? HT : H)) return true; const i = TI(tx, ty); if (MN) { const o = objs[i]; if (o && o.k === 'mtnt') setTimeout(() => MN && objs[i] === o && mineBlast(i), 0); return !MN.m[i] && !(MN.wt && MN.wt[i]) || !!o; } if (solidT[i] === 1 || townSolid[i]) return true; const o = objs[i]; return !!(o && !SOFT.has(o.k)); }
