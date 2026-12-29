'use strict';
/* Bilder: Figuren, Pflanzen, Gebäude, Gegenstände */
/* ---------- Figuren: großer Kopf, kleiner Körper, klare Kontur ---------- */
/* Blatt: Reihen vorn, hinten, seitlich nach rechts. Maße in doppelter Auflösung, Ursprung: Mitte und Fußlinie */
const FW = 24, FH = 36, FN = 6;
function fig(o, { w = FW, h = FH, n = FN, foot = 33, k = 1, rows = [0, 1, 2] } = {}) {
  const N = n > 1 ? n * 2 : 1, I = N > 1 && rows.length > 1 ? 7 : 0, draw = function* (z) { const [C, G] = (z ? cvp : cv)(w * (z || 1) * 2 * (N + I), h * 2 * (z || 1) * rows.length), sk = o.skin || '#e0a878', hr = o.hair || '#3a241c', sh = o.shirt, pa = o.pants || '#4a4a5c', bo = o.boots || '#4a2c20', co = o.coat, ha = o.hat, be = '#3a2018', ln = '#1c1218';
  for (const [ri, d] of rows.entries()) { for (let f = 0; f < N + I; f++) {
    const [fr, q] = z ? cvz(w * 2, h * 2) : cv(w * 2, h * 2), st = f < N, bl = f === N + 6, br = st || bl ? 0 : .5 - .5 * Math.cos((f - N) / 6 * 6.283), b1 = Math.round(br * 1.5 * k), b2 = Math.round(br * 2.4 * k), s = st ? Math.sin(f / N * 6.283) : 0, F = foot * 2, by = Math.round(Math.abs(s) * 2 * k), side = d === 2, back = d === 1, X = v => w + Math.round(v * k), Y = v => F + Math.round(v * k) - by, Z = v => Math.max(1, Math.round(v * k));
    /* Rumpf und Kopf haben eigene Maße: schmale Schultern, lange Beine, kleiner Kopf */
    const VS = 1.02, V = v => Y((v + 11) * VS - 17) - b1, K = v => Y(-31.5 + (v + 25) * .86) - b2, U = o.fem ? .84 : .94, HS = .9;
    const R = (col, x, y, a, b, r = 0) => rr(q, col, X(x * U), V(y), Z(a * U), Z(b * VS), r * k), B = (col, x, y, a, b, r = 0, l) => shade(q, col, X(x * U), V(y), Z(a * U), Z(b * VS), r * k, l);
    const RH = (col, x, y, a, b, r = 0) => rr(q, col, X(x * HS), K(y), Z(a * HS), Z(b * HS), r * k * HS), BH = (col, x, y, a, b, r = 0, l) => shade(q, col, X(x * HS), K(y), Z(a * HS), Z(b * HS), r * k * HS, l);
    if (o.long) { RH(OUT, side ? -16 : -15, -44, side ? 14 : 30, 27, 6); RH(hr, side ? -15 : -14, -43, side ? 12 : 28, 25, 6); }
    /* Beine */
    if (o.dress) { for (const [x, l] of [[-7, s], [2, -s]]) rr(q, bo, X(x), F - Z(4 + Math.max(0, l) * 3), Z(6), Z(4), 1); }
    else for (const [x, l, m] of side ? [[-4 - s * 4, Math.max(0, -Math.cos(f / N * 6.283)) * (f && st ? 1 : 0), 1], [-3 + s * 4, Math.max(0, Math.cos(f / N * 6.283)) * (f && st ? 1 : 0), 0]] : [[o.fem ? -8 : -9, Math.max(0, s), 0], [o.fem ? 1 : 2, Math.max(0, -s), 0]]) { const u = Z(l * 4), a = m ? dark(pa, .35) : pa, b = m ? dark(bo, .35) : bo; rr(q, a, X(x), F - Z(18) - by - u, Z(7), Z(12) + by, 1); rr(q, dark(a, .3), X(x) + Z(5), F - Z(18) - by - u, Z(2), Z(12) + by, 0); if (o.chaps && !m) { rr(q, o.chaps, X(x) - 1, F - Z(16) - by - u, Z(8), Z(10) + by, 1); for (let i = 0; i < 4; i++) rr(q, dark(o.chaps, .4), X(x) + (side ? -1 : x < 0 ? -1 : Z(6)), F - Z(15) - by - u + i * Z(2.4), Z(2), 1); } rr(q, b, X(x), F - Z(8) - u, Z(7), Z(8), 1); rr(q, b, X(x), F - Z(3) - u, Z(side ? 10 : 7), Z(3), 1); rr(q, light(b, .25), X(x) + 1, F - Z(8) - u, Z(3), 1); if (ha && o.hatk !== 'tuch') { rr(q, '#ffd050', X(side ? x - 2 : x < 0 ? x - 1 : x + 6), F - Z(4) - u, Z(2), Z(2)); } }
    /* Rumpf */
    if (o.dress) { const D = co || sh; for (let i = 0; i < Z(33); i++) { const t = i / Z(33), a = Math.round((7 + t * t * 5.5) * k), e = i > Z(27) ? Math.round(s * 1.5 * k) : 0; rr(q, dark(D, .34), w - a + e, V(-26) + i, a * 2, 1); rr(q, i < 2 ? light(D, .2) : D, w - a + e, V(-26) + i, a * 1.6, 1); } if (o.trim) { R(o.trim, -2, -24, 4, 18); for (let i = 0; i < 3; i++) R(o.glow || '#fff', -1, -22 + i * 6, 2, 3); } }
    else { if (side) B(sh, -8, -26, 16, 15, 4); else B(sh, -10, -26, 20, 15, 4); if (o.vest) { if (back) B(o.vest, -10, -26, 20, 14, 4); else if (side) B(o.vest, -8, -26, 11, 14, 4); else { R(o.vest, -10, -26, 6, 14, 3); R(dark(o.vest, .3), 4, -26, 6, 14, 3); } } R(be, side ? -8 : -10, -13, side ? 16 : 20, 3); if (!back) { R('#c8901c', side ? 2 : -3, -14, 6, 5, 1); R('#ffd860', side ? 3 : -2, -13, 4, 3); } if (ha && !back) R(dark(be, .1), side ? -4 : 6, -12, 4, 6, 1); }
    if (o.bones && !back) for (let i = 0; i < 3; i++) { R('#efe4c8', -7, -24 + i * 4, 14, 2, 1); } if (o.apron && !back) B(o.apron, side ? 0 : -6, -22, side ? 7 : 12, 17, 2);
    if (co && !o.dress) { const L = o.poncho ? 15 : 24; if (o.poncho) { B(co, side ? -11 : -14, -27, side ? 22 : 28, L, 6); R(o.stripe || light(co), side ? -10 : -13, -19, side ? 20 : 26, 2); R(o.stripe || light(co), side ? -9 : -12, -16, side ? 18 : 24, 1); } else if (back) { B(co, -11, -27, 22, L, 4); R(dark(co, .45), -1, -14, 2, 8); } else if (side) { const e = Math.abs(s) * 3; B(co, -10 - e, -14, 9 + e, 11, 2); B(co, -9, -27, 14, L - 4, 4); } else { B(co, -11, -27, 8, L, 3); R(dark(co, .34), 3, -27, 8, L, 3); R(co, 3, -27, 4, L - 1, 1); R(light(co, .3), -11, -25, 2, 12, 1); } }
    if (o.star && !back) { R('#ffd860', side ? 2 : -8, -23, 5, 5, 1); R('#fff4c0', side ? 3 : -7, -22, 2, 2); }
    /* Arme mit runden Händen */
    const A = o.poncho ? null : co || sh, sw = Math.round(s * 3); if (side) { if (A) B(A, -4 - sw, -24, 7, 9, 3, 1); B(sk, -3 - sw * 1.6, -16, 6, 6, 3, 1); } else for (const [x, e] of [[-15, sw], [9, -sw]]) { if (A) B(A, x, -25, 6, 10 + (e > 0 ? 1 : 0), 3, 1); B(sk, x, -17 + e * .7, 6, 6, 3, 1); }
    if (o.pads) for (const x of side ? [-6] : [-17, 7]) B(o.pads, x, -29, 11, 8, 4, 1); if (o.shawl) { B(o.shawl, side ? -11 : -13, -29, side ? 22 : 26, 9, 5); if (!back) R(dark(o.shawl), -2, -21, 5, 6, 2); }
    /* Kopf */
    if (o.tail && side) { BH(hr, -20 - Math.abs(s) * 2, -44, 8, 22, 4, 1); RH(o.tie || '#7a2430', -16, -44, 5, 4, 1); }
    if (o.bun) BH(hr, side ? -15 : -6, -60, 12, 12, 6, 1); if (o.sack) { BH('#c8a468', -14, -50, 28, 25, 9, 1); if (!back) { const e = side ? 4 : 0; for (const x of [-8, 3]) { RH(ln, x + e, -40, 6, 6, 2); RH(o.glow, x + e + 1, -39, 3, 3, 1); } for (let i = 0; i < 4; i++) RH('#7a5a30', -6 + e + i * 4, -31, 1, 4); RH('#7a5a30', -7 + e, -29, 14, 1); } RH('#8a5a2c', -10, -27, 20, 3, 1); }
    else if (o.skull) { BH(sk, -13, -50, 26, 20, 9, 1); BH(sk, side ? -4 : -9, -33, side ? 16 : 18, 9, 3); if (!back) { const e = side ? 4 : 0; for (const x of [-10, 2]) { RH(ln, x + e, -42, 8, 9, 3); RH(o.glow, x + e + 2, -39, 4, 4, 2);  } RH(ln, -1 + e, -33, 3, 3, 1); for (let i = 0; i < 4; i++) RH(ln, -6 + e + i * 4, -29, 1, 5); } }
    else if (o.hood) { BH(co, -16, -54, 32, 32, 12, 1); if (!back) { const e = side ? 4 : 0; RH('#120a18', -10 + e, -46, 20, 20, 8); for (const x of [-7, 3]) { RH(o.glow, x + e, -39, 4, 6, 1);  } } }
    else {
      BH(back && !(o.lk && o.bald) ? hr : sk, -13, -50, 26, 25, 9, 1);
      if (!back) { const e = side ? 5 : 0;
        if (side && !o.bald) { RH(hr, -13, -48, 9, 17, 5); RH(sk, -6, -38, 4, 6, 2); } else if (!o.bald) { RH(hr, -13, -46, 3, 13, 1); RH(hr, 10, -46, 3, 13, 1); } if (!ha && !o.bald) { BH(hr, -14, -52, 28, 10, 7); RH(hr, -13, -46, side ? 14 : 8, 5, 2); }
        if (o.fem) { const x0 = side ? 1 : -3; RH(mix(sk, '#a8322c', .62), x0 + e, -31, side ? 5 : 6, 2, 1); for (const x of [-8, 4]) { const u = x + e + (side && x > 0 ? -1 : 0); RH(ln, x < 0 ? u - 2 : u + 3, -41, 3, 2); RH(mix(sk, hr, .55), u, -43, 4, 1); } RH(mix(sk, '#d05a48', .3), -11 + e, -34, 4, 2, 1); RH(mix(sk, '#d05a48', .3), 7 + e * .6, -34, 4, 2, 1); } if (o.stub) RH(mix(sk, hr, .35), -9 + e * .8, -30, 18, 5, 4); if (o.beard) { BH(o.beard, -12 + e * .6, -33, side ? 22 : 24, 10, 5); if (o.longbeard) BH(o.beard, -7 + e * .6, -26, 14, 13, 5); RH(dark(o.beard, .45), -3 + e, -30, 6, 2, 1); } if (o.stache) { BH(o.stache, -7 + e, -33, 14, 4, 2); RH(dark(o.stache, .3), -9 + e, -31, 4, 4, 1); RH(dark(o.stache, .3), 5 + e, -31, 4, 4, 1); }
        for (const x of [-8, 4]) { const u = x + e + (side && x > 0 ? -1 : 0); if (bl) { RH(ln, u - 1, -36, 6, 2); continue; } if (o.eye) { RH(ln, u - 1, -40, 6, 7, 1); RH(o.eye, u, -38, 5, 3); } else { RH(ln, u, -40, 4, 6, 1); } if (o.eye || o.stub || o.mask || o.beard) { const l = x < 0; RH(ln, u - 1, -43 + (l ? 0 : 1), 3, 2); RH(ln, u + 2, -43 + (l ? 1 : 0), 3, 2); } }
        if (o.mask) { BH(o.mask, -13, -34, 26, 9, 5); RH(dark(o.mask, .2), -6 + e, -26, 12, 5, 3); }
      } else if (o.mask) { RH(o.mask, -13, -33, 26, 4, 1); RH(dark(o.mask), -3, -31, 6, 7, 2); }
    }
    if (o.lk && back && o.long) { BH(hr, -14, -46, 28, 27, 7, 1); for (let i = 0; i < 3; i++) RH(dark(hr, .28), -8 + i * 7, -36, 2, 15, 1); }
    if (o.scarf) { B(o.scarf, side ? -9 : -10, -28, side ? 19 : 20, 6, 3, 1); if (!back) R(dark(o.scarf, .2), side ? 2 : -4, -23, 7, 5, 2); if (side) { R(o.scarf, -15 - Math.abs(s) * 3, -27 + s, 8, 4, 2); } }
    if (o.braid || o.tail && !side) { const n = o.braid ? 5 : 4, x = back ? -4 : 8; if (back || o.braid) for (let i = 0; i < n; i++) { const u = (side ? -11 : x) - (side ? Math.abs(s) * i * .5 : 0); RH(hr, u + i % 2, -33 + i * 5, 7, 5, 2); RH(light(hr, .16), u + 1 + i % 2, -33 + i * 5, 3, 2, 1); RH(dark(hr, .4), u + i % 2, -29 + i * 5, 7, 1); } if (back || o.braid) RH(o.tie || '#7a2430', (side ? -10 : x + 1), -33 + n * 5, 6, 3, 1); }
    if (o.lk && !back && (o.beard || o.stache)) { const e = side ? 5 : 0; if (o.beard) { BH(o.beard, -12 + e * .6, -34, side ? 22 : 24, o.longbeard ? 20 : 11, 5); RH(sk, -5 + e, -34, 9, 2, 1); RH(dark(o.beard, .45), -3 + e, -30, 6, 2, 1); } else { RH(o.stache, -7 + e, -33, 14, 3, 1); RH(o.stache, -9 + e, -32, 4, 5, 1); RH(o.stache, 5 + e, -32, 4, 5, 1); } }
    /* Hut */
    if (ha) { const e = side ? 1 : 0; if (!back && !o.skull && o.hatk !== 'tuch') { RH(dark(sk, .42), -12 + e, -47, 25, 5); if (o.eye) for (const x of [-8, 4]) RH(o.eye, x + e * 5 + (side && x > 0 ? -1 : 0), -38, 5, 3); } if (o.hatk === 'bowler') { BH(ha, -13 + e, -63, 26, 18, 10, 1); RH(o.band || '#2a1a1c', -13 + e, -52, 26, 4); BH(ha, -18 + e, -49, 36, 4, 2, 1); RH(light(ha, .25), -15 + e, -49, 14, 1); } else if (o.hatk === 'flat') { BH(ha, -12 + e, -60, 24, 14, 2, 1); RH(o.band || '#2a1a1c', -12 + e, -52, 24, 5); BH(ha, -23 + e, -49, 46, 4, 2, 1); RH(light(ha, .25), -20 + e, -49, 20, 1); } else if (o.hatk === 'sombrero') { BH(ha, -10 + e, -65, 20, 19, 7, 1); RH(o.band || '#2a1a1c', -11 + e, -53, 22, 5); BH(ha, -25 + e, -50, 50, 6, 3, 1); RH(o.band || '#2a1a1c', -24 + e, -46, 48, 1); RH(ha, -25 + e, -54, 6, 6, 2); RH(ha, 19 + e, -54, 6, 6, 2); } else if (o.hatk === 'tuch') { BH(ha, -14 + e * .4, -53, 28, 13, 8, 1); RH(dark(ha, .3), -14 + e * .4, -43, 28, 3, 1); for (let i = 0; i < 4; i++) RH(o.band || '#e8dcc0', -9 + i * 6, -49 + i % 2 * 3, 2, 2); if (side || back) BH(ha, back ? -4 : -19, -43, 8, 9, 3, 1); } else { BH(ha, -12 + e, -65, 24, 19, 6, 1); RH(dark(ha, .5), -4 + e, -65, 8, 3, 2); RH(dark(ha, .25), -8 + e, -62, 2, 7, 1); RH(dark(ha, .35), 6 + e, -62, 2, 7, 1); RH(o.band || '#2a1a1c', -12 + e, -53, 24, 4); if (!back) RH('#ffd860', (side ? 5 : 6) + e, -53, 3, 3, 1); const m = w / k < 28 ? 22 : 26; RH(OUT, -m - 3 + e, -56, 8, 8, 3); RH(OUT, m - 5 + e, -56, 8, 8, 3); BH(ha, -m + 1 + e, -50, m * 2 - 2, 6, 3, 1); RH(ha, -m - 2 + e, -55, 6, 7, 3); RH(dark(ha, .2), m - 4 + e, -55, 6, 7, 3); RH(light(ha, .3), -m + e, -54, 3, 3, 1); RH(light(ha, .25), -20 + e, -49, 22, 1); } }
    if (o.horns) { const H = o.horns, D = dark(H, .4), z = ha ? (h > 36 ? -58 : -50) : -50; for (const m of [-1, 1]) for (let i = 0; i < (o.big || 8); i++) { const t = i / 8, x = m * (10 + i * 1.2 - (i > 5 ? (i - 5) * .8 : 0)), a = 6 - i * .55; RH(i < 3 ? D : H, x - a / 2, z - i * 1.9, a, 3, 1); } }
    if (o.antler) for (const m of [-1, 1]) { for (let i = 0; i < 9; i++) RH(o.antler, m * (6 + i * 1.3) - 1, -52 - i * 1.7, 3, 3); RH(o.antler, m * 14 - 3, -58, 7, 2); RH(o.antler, m * 17 - 1, -65, 2, 8); }
    /* große Waffen der Bosse */
    if (o.arm) { const x = 15 + sw * .4, W2 = '#8a5a34', M = '#aeb8c4', y = -s * 2; if (o.arm === 'axe') { B(W2, x, -46 + y, 4, 42, 1, 1); for (const m of [-1, 1]) B(M, m > 0 ? x + 3 : x - 11, -46 + y, 12, 16, 5, 1); R(o.glow, x, -41 + y, 4, 5, 1); } if (o.arm === 'staff') { B(W2, x + 1, -48 + y, 3, 46, 1, 1); B(o.glow, x - 4, -60 + y, 13, 13, 6, 1); R('#fff', x - 1, -57 + y, 4, 4, 2); } if (o.arm === 'shovel') { B(W2, x + 1, -48 + y, 3, 34, 1, 1); B(M, x - 3, -16 + y, 11, 14, 4, 1); } if (o.arm === 'chain') { for (let i = 0; i < 4; i++) R(i % 2 ? '#8a94a0' : '#5c6470', x + i % 2, -20 + i * 3, 4, 3, 1); B('#8a94a0', x - 4, -11, 12, 10, 5, 1); } }
    if (o.deco) o.deco(RH, d, BH); if (z) figFine(o, R, RH, side, back, bl); tone(fr); outline(fr, null, 1); if (z) fine(fr, 1); G.drawImage(fr, f * w * 2 * (z || 1), ri * h * 2 * (z || 1));
    if (z) yield;
  } } return C; };
  /* Gezeichnet wird erst, wenn die Figur gebraucht wird */
  let C = null; return { lz: 1, width: w * (N + I), height: h * rows.length, get hd() { return C || (C = runG(draw())); }, get uhd() { return runG(draw(2)); }, job: () => draw(2), fw: w, fh: h, fn: N, fk: N / n, idl: I, foot };
}
const person = o => fig(o);
const PEOPLE = {
  bed: person({ shirt: '#d8ccae', hair: '#4a2c1c', stub: 1 }),
  martha: person({ dress: 1, shirt: '#5a5478', hair: '#d8d4d0', bun: 1, skin: '#f0c4a0', shawl: '#b06a4a' }),
  adele: person({ dress: 1, shirt: '#8a2c50', hair: '#a8a4a4', bun: 1, skin: '#f0bc94' }),
  otis: person({ hat: '#6a4a2c', hatk: 'bowler', band: '#c8302c', shirt: '#e0d4b0', vest: '#5a7a3c', pants: '#6a5040', hair: '#6a4a34', beard: '#6a4a34', apron: '#c8b484' }),
  juno: person({ scarf: '#e8b030', shirt: '#c04a30', pants: '#3f3a4c', hair: '#2a1a24', bun: 1, skin: '#a06844', apron: '#6a4428' }),
  amos: person({ hat: '#3c3a4c', coat: '#4c5470', shirt: '#b0bccc', pants: '#4a4a5c', beard: '#d0ccc8', star: 1, scarf: '#b02c28', band: '#f0c24a' }),
  flint: person({ hat: '#2c2428', hatk: 'bowler', band: '#d8a43c', shirt: '#f0e4c4', vest: '#a02c34', pants: '#3a3444', hair: '#d0682c', beard: '#d0682c' }),
  lin: person({ hat: '#3a4450', hatk: 'flat', band: '#e8dcc0', shirt: '#f0ecdc', vest: '#3a8a94', pants: '#444a64', hair: '#28243a', skin: '#f0c49c' }),
  ezra: person({ hat: '#2c4478', band: '#f0c24a', coat: '#34508c', shirt: '#e0d4b0', pants: '#2c4478', skin: '#7a4c34' }),
  delphine: person({ dress: 1, shirt: '#3c1a34', hair: '#1c1216', bun: 1, skin: '#b87c58', shawl: '#8a1c24', trim: '#c8a050', deco: (R, d) => { if (d !== 1) { R('#c8a050', d === 2 ? 6 : 8, -53, 3, 3, 1); R('#a8231b', d === 2 ? 2 : -13, -58, 7, 6, 3); } } }),
  hand: person({ hat: '#e0b860', band: '#c8402c', scarf: '#c8302c', chaps: '#8a5a30', shirt: '#5a90a8', vest: '#7a5434', pants: '#6a5038', skin: '#c88858' }),
  bandit: person({ chaps: '#4a3426', hat: '#3a3340', coat: '#6a4c3c', shirt: '#8a745c', pants: '#46405a', mask: '#c8302c' }),
  schild: person({ hat: '#4a3a30', coat: '#4a4440', shirt: '#6a5a48', pants: '#38323a', beard: '#2c2420', mask: '#7a2a24' }), dyna: person({ hat: '#7a5a34', shirt: '#7a3a30', vest: '#2e2a30', pants: '#4a4038', beard: '#7a4a28', mask: '#c89040' }),
  knife: person({ hat: '#7a2c28', hatk: 'tuch', shirt: '#a88a5c', vest: '#5a3c30', pants: '#5a4640', hair: '#2c1c24', mask: '#4a4a68', skin: '#d8a070' }),
  rifle: person({ hat: '#a8743c', hatk: 'sombrero', band: '#c8402c', coat: '#b08c40', poncho: 1, stripe: '#c8402c', shirt: '#5a6250', pants: '#46405a', mask: '#e0a03c' }),
  boss: person({ hat: '#1c1624', band: '#d8281c', coat: '#2c2438', shirt: '#e4dccc', vest: '#9a1c24', pants: '#2c2438', beard: '#e8e4e0', longbeard: 1, skin: '#d8a488' }),
  folk1: person({ dress: 1, shirt: '#4a86a8', hair: '#8a5430', bun: 1 }), folk2: person({ hat: '#a87c4c', band: '#c8402c', scarf: '#3c7a9a', chaps: '#8a5a34', shirt: '#c8b884', vest: '#6a5440', pants: '#54486a', skin: '#b87c50' }),
  folk3: person({ dress: 1, shirt: '#c88c34', hair: '#2c1c28', long: 1, skin: '#a06840' }), folk4: person({ hat: '#a86c34', hatk: 'sombrero', band: '#d8402c', coat: '#c86a34', poncho: 1, stripe: '#f0d060', shirt: '#d0c4a4', pants: '#443e54', beard: '#7a5034' })
};

/* ---------- Tiere ---------- */
let COYOTE = (() => { const [c, g] = cv(26 * 2, 18); for (let f = 0; f < 2; f++) { const [k, q] = cv(26, 18), a = '#8d7358', b = '#6a5344', l = '#c4a884'; P(q, a, 6, 6, 12, 5); P(q, b, 6, 6, 12, 2); P(q, l, 8, 10, 9, 1); P(q, a, 16, 3, 5, 5); P(q, l, 20, 5, 3, 2); P(q, OUT, 22, 5); P(q, '#f2c14e', 19, 4); P(q, b, 16, 1, 1, 3); P(q, b, 19, 1, 1, 3); P(q, b, 2, 7, 5, 2); P(q, l, 1, 8, 2, 2); const s = f ? 2 : 0; P(q, b, 7 + s, 11, 2, 4); P(q, a, 9 - s, 11, 2, 4); P(q, b, 14 + s, 11, 2, 4); P(q, a, 16 - s, 11, 2, 4); outline(k); g.drawImage(k, f * 26, 0); } return c; })();
const HEN = (() => { const [c, g] = cv(24, 12); for (let f = 0; f < 2; f++) { const [k, q] = cv(12, 12), h = f * 2; P(q, '#e9dcc3', 2, 5, 6, 4); P(q, '#c9b494', 3, 8, 5, 1); P(q, '#b08d68', 1, 4, 2, 3); P(q, '#e9dcc3', 7, 3 + h, 3, 3); P(q, '#c23b32', 8, 2 + h, 2, 1); P(q, '#d99a3a', 10, 4 + h); P(q, OUT, 8, 4 + h); P(q, '#d99a3a', 4, 9, 1, 2); P(q, '#d99a3a', 6, 9, 1, 2); outline(k); g.drawImage(k, f * 12, 0); } return c; })();
const COW = (() => { const [c, g] = cv(30, 21); P(g, '#7a452f', 4, 6, 18, 8); P(g, '#5b3024', 4, 12, 18, 2); P(g, '#e6d5bb', 8, 6, 5, 5); P(g, '#e6d5bb', 16, 9, 4, 4); P(g, '#7a452f', 21, 4, 6, 6); P(g, '#e6d5bb', 23, 6, 4, 4); P(g, '#c98f7a', 24, 9, 4, 2); P(g, OUT, 24, 6); P(g, '#e8ddc4', 20, 2, 2, 2); P(g, '#e8ddc4', 26, 2, 2, 2); P(g, '#5b3024', 5, 14, 3, 5); P(g, '#7a452f', 9, 14, 2, 5); P(g, '#5b3024', 17, 14, 3, 5); P(g, '#5b3024', 2, 7, 2, 7); P(g, '#d99c8a', 12, 14, 4, 2); return outline(c); })();
const HORSE = (() => { const [c, g] = cv(36, 32); const a = '#6b3d29', b = '#4c2a20', m = '#22161a'; P(g, a, 6, 12, 19, 8); P(g, b, 6, 18, 19, 2); P(g, light(a, .15), 9, 12, 12, 1); P(g, a, 22, 5, 5, 11); P(g, a, 24, 4, 8, 5); P(g, b, 30, 6, 3, 4); P(g, OUT, 27, 5); P(g, a, 24, 2, 2, 2); P(g, m, 20, 4, 3, 10); P(g, m, 3, 12, 3, 11); P(g, '#8c5b35', 12, 10, 7, 4); P(g, '#3a221d', 13, 14, 2, 5); for (const x of [7, 11, 19, 22]) { P(g, x % 2 ? a : b, x, 20, 3, 8); P(g, m, x, 28, 3, 2); } return outline(c); })();

/* ---------- Pflanzen und Steine ---------- */
const LEAF = ['#33501e', '#4e7426', '#74982e', '#b0c44c'], ROCKR = ['#5a2e28', '#8c4a36', '#b4664a', '#d48c62', '#f0b888'], CACT = ['#1e5038', '#2f7a44', '#4fa050', '#a4d068'];
const treeSpr = v => hdSpr(60, 78, g => { shade(g, '#8a5838', 50, 92, 20, 58, 3); rr(g, '#8a5838', 42, 144, 14, 8, 3); rr(g, '#5c3444', 62, 144, 16, 8, 3); rr(g, '#8a5838', 34, 82, 24, 8, 3); const K = [[[36, 74, 26], [84, 70, 26], [60, 84, 26], [44, 42, 26], [78, 42, 24], [60, 26, 22]], [[34, 66, 28], [86, 76, 24], [62, 82, 24], [66, 44, 32], [48, 28, 20]], [[40, 80, 28], [82, 80, 26], [60, 54, 34], [60, 26, 22]]][v]; for (const [x, y, r] of K) oval(g, LEAF[0], x, y + 3, r + 2, r); for (const [x, y, r] of K) oval(g, LEAF[1], x - 1, y - 1, r, r - 2); for (const [x, y, r] of K) oval(g, LEAF[2], x - r * .22, y - r * .26, r * .7, r * .62); for (const [x, y, r] of K) { rr(g, LEAF[3], x - r * .55, y - r * .62, r * .5, 4, 2); rr(g, LEAF[3], x - r * .7, y - r * .4, 5, 4, 2); } for (const [x, y] of [[50, 66], [74, 58], [62, 36], [38, 88], [88, 86]]) { rr(g, LEAF[0], x, y, 6, 3, 1); rr(g, LEAF[0], x + 4, y + 3, 5, 3, 1); } });
const deadSpr = () => hdSpr(40, 48, g => { const c = '#a07858', L = (x0, y0, x1, y1, w) => { const n = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= n; i++) { const t = i / n, q = Math.max(3, w * (1 - t * .5)), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; rr(g, dark(c, .35), x - q / 2, y, q, 2); rr(g, i > n * .8 ? light(c, .15) : c, x - q / 2, y, q * .6, 2); } }; L(40, 92, 40, 36, 13); L(40, 58, 14, 28, 8); L(14, 30, 12, 10, 5); L(24, 40, 8, 38, 4); L(40, 48, 62, 22, 8); L(62, 24, 64, 6, 5); L(54, 32, 72, 26, 5); L(40, 38, 36, 10, 7); rr(g, dark(c, .35), 30, 88, 22, 5, 2); });
const cactusSpr = (v = 0) => hdSpr(v === 1 ? 30 : 36, v === 1 ? 26 : 54, g => { const col = (x, y, w, h) => { rr(g, CACT[0], x, y, w, h, w / 2); rr(g, CACT[1], x, y, w - 3, h, w / 2 - 1); rr(g, CACT[2], x + 2, y + 3, w * .42, h - 6, 3); for (let i = 1; i < 3; i++) rr(g, CACT[0], x + w * i / 3, y + 6, 1, h - 10); rr(g, CACT[3], x + 3, y + 5, 2, h * .5, 1); }, fl = (x, y) => { for (const [a, b] of [[-4, 0], [4, 0], [0, -3], [0, 3]]) oval(g, '#f0508a', x + a, y + b, 3, 3); oval(g, '#ffd850', x, y, 2, 2); };
  if (v === 1) { /* Feigenkaktus */ const pad = (x, y, a, b) => { oval(g, CACT[0], x, y, a, b); oval(g, CACT[1], x - 1, y - 1, a - 2, b - 2); oval(g, CACT[2], x - a * .25, y - b * .25, a * .5, b * .5); for (let i = 0; i < 5; i++) rr(g, '#fff4c4', x - a * .5 + i * a * .25, y + (i % 2 ? -4 : 4), 1, 2); }; pad(30, 38, 12, 11); pad(16, 24, 10, 11); pad(43, 24, 10, 11); pad(30, 14, 8, 9); fl(14, 13); fl(45, 13); fl(30, 6); return; }
  const m = v === 2; col(m ? 8 : 6, m ? 44 : 30, 13, m ? 24 : 30); rr(g, CACT[1], 12, m ? 60 : 52, 18, 9, 4); col(52, m ? 22 : 38, 13, m ? 32 : 24); rr(g, CACT[0], 42, m ? 46 : 54, 18, 9, 4); col(25, 8, 22, 96); for (let i = 0; i < 9; i++) rr(g, '#fff4c4', 31 + (i % 3) * 5, 18 + i * 9, 2, 3); fl(36, 9); if (!m) { fl(12, 30); } else fl(58, 23); });
const rockSpr = ore => hdSpr(30, 24, g => { const B = (x, y, a, b) => { oval(g, ROCKR[0], x, y, a, b); oval(g, ROCKR[1], x - 1, y - 2, a - 2, b - 3); oval(g, ROCKR[2], x - a * .16, y - b * .24, a * .74, b * .62); oval(g, ROCKR[3], x - a * .26, y - b * .4, a * .46, b * .34); rr(g, ROCKR[4], x - a * .5, y - b * .66, a * .4, 2, 1); }; B(18, 32, 15, 12); B(39, 28, 17, 17); rr(g, ROCKR[0], 38, 26, 2, 8); rr(g, ROCKR[0], 40, 33, 6, 2); if (ore) for (const [x, y] of [[20, 22], [32, 10], [42, 20], [30, 32], [12, 32]]) { rr(g, '#1c7a88', x - 1, y - 1, 9, 10, 3); rr(g, '#38d0c8', x, y, 6, 8, 2); rr(g, '#c8fff0', x + 1, y + 1, 2, 4, 1); } });
const sageSpr = () => hdSpr(18, 14, g => { const C = ['#84803a', '#b4ac4e', '#e0d478']; for (const [x, y, r] of [[11, 17, 9], [25, 16, 9], [18, 12, 9]]) { oval(g, C[0], x, y, r, r - 1); oval(g, C[1], x - 1, y - 2, r - 2, r - 3); rr(g, C[2], x - 5, y - 6, 5, 3, 1); } });
const SPR = { tree: [0, 1, 2].map(treeSpr), dead: [deadSpr()], cactus: [0, 1, 2].map(cactusSpr), rock: [rockSpr()], ore: [rockSpr(1)], sage: [sageSpr()] };
const cowSkull = () => hdSpr(30, 20, g => { const b = '#f4e8cc', d = '#c8b48c'; for (const m of [-1, 1]) for (let i = 0; i < 12; i++) { const a = 5 - i * .33; rr(g, i > 8 ? '#8a6a48' : i % 4 === 3 ? d : '#e4d2a8', 30 + m * (7 + i * 1.7) - a / 2, 12 - (i > 5 ? (i - 5) * 1.6 : 0), a, a, 1); } oval(g, d, 30, 15, 10, 8); oval(g, b, 29, 14, 9, 7); rr(g, d, 24, 18, 13, 17, 4); rr(g, b, 24, 18, 10, 15, 4); for (const x of [21, 33]) rr(g, OUT, x, 13, 6, 6, 3); rr(g, OUT, 26, 29, 3, 4, 1); rr(g, OUT, 31, 29, 3, 4, 1); rr(g, d, 29, 6, 1, 6); });
SPR.skull = [cowSkull()];

/* ---------- Gebäude ---------- */
function planks(g, x, y, w, h, col, seed = 1, vert = true, step = 4) {
  const r = rng(seed); P(g, col, x, y, w, h);
  if (vert) for (let i = 0; i < w; i += step) { const t = r(); P(g, t > .6 ? light(col, .1) : t < .3 ? dark(col, .1) : col, x + i, y, Math.min(step, w - i), h); P(g, dark(col, .32), x + i, y, 1, h); if (r() > .8) P(g, dark(col, .3), x + i + 2, y + r() * h, 1, 2); }
  else for (let i = 0; i < h; i += step) { const t = r(); P(g, t > .6 ? light(col, .1) : t < .3 ? dark(col, .1) : col, x, y + i, w, Math.min(step, h - i)); P(g, dark(col, .32), x, y + i + step - 1, w, 1); if (r() > .5) P(g, dark(col, .3), x + r() * w, y + i, 1, step - 1); }
}
function windowSpr(g, x, y, w, h, ruin, frame = '#d9c49a') {
  P(g, ruin ? '#6d5a4c' : frame, x - 1, y - 1, w + 2, h + 2); P(g, ruin ? '#1d141b' : '#3d5c66', x, y, w, h);
  if (ruin) { for (let i = 0; i < 3; i++) P(g, i % 2 ? '#7b6350' : '#8e735c', x - 2, y + 1 + i * Math.floor(h / 3), w + 4, 2); }
  else { P(g, '#6f97a0', x, y, w, 2); P(g, '#a9cbc9', x + 1, y + 2, 2, 3); P(g, frame, x + (w >> 1), y, 1, h); P(g, frame, x, y + (h >> 1), w, 1); }
}
function facade(o) {
  const w = o.w * T, H = 84, [c, g] = cv(w + 4, H), x0 = 2, ruin = o.ruin, wall = ruin ? mix(o.wall, '#7b675c', .72) : o.wall, trim = ruin ? '#7d6857' : o.trim, r = rng(o.w * 91 + (o.seed || 1));
  const ground = H - 6, top = 24;
  planks(g, x0, top, w, ground - top, wall, o.seed || 3);
  /* Scheinfassade */
  const fw = w - 16; planks(g, x0 + 8, 8, fw, 18, wall, 7); P(g, trim, x0 + 6, 6, fw + 4, 3); P(g, dark(trim, .3), x0 + 6, 9, fw + 4, 1); P(g, trim, x0, top - 1, 8, 2); P(g, trim, x0 + w - 8, top - 1, 8, 2);
  if (o.arch) { P(g, trim, x0 + w / 2 - 14, 2, 28, 5); P(g, wall, x0 + w / 2 - 11, 4, 22, 4); }
  if (o.tower) { planks(g, x0 + w / 2 - 9, 0, 18, 10, wall, 5); P(g, ruin ? '#1d141b' : '#3a2a30', x0 + w / 2 - 5, 2, 10, 6); if (!ruin) P(g, '#d9a441', x0 + w / 2 - 2, 3, 4, 4); }
  /* Schild */
  const tw = textW(o.sign), sx = x0 + (w - tw >> 1); P(g, dark(o.signCol, ruin ? .5 : .15), sx - 5, 11, tw + 10, 11); P(g, ruin ? '#8a7360' : light(o.signCol, .35), sx - 5, 11, tw + 10, 1); ptext(g, ruin ? o.sign.replace(/(..)./, '$1 ') : o.sign, sx, 14, ruin ? '#a08a74' : '#f6e7c4');
  /* Westernschmuck: Schädel über dem Schild, gemalte Sterne, Laternen */
  if (!ruin) { const hx = x0 + (w >> 1); if (!o.tower && !o.arch) { for (const m of [-1, 1]) { P(g, '#f0e2bc', hx + (m < 0 ? -7 : 3), 3, 4, 2); P(g, '#f0e2bc', hx + (m < 0 ? -9 : 7), 1, 2, 3); } P(g, '#f0e2bc', hx - 3, 2, 6, 5); P(g, '#f0e2bc', hx - 2, 7, 4, 2); P(g, OUT, hx - 2, 4, 1, 2); P(g, OUT, hx + 1, 4, 1, 2); }
    for (const u of [sx - 11, sx + tw + 8]) if (u > x0 + 9 && u < x0 + w - 13) { P(g, '#f0c850', u + 1, 13, 1, 5); P(g, '#f0c850', u - 1, 15, 5, 1); P(g, '#f0c850', u, 14, 3, 3); } }
  /* Fenster, Tür */
  const mid = x0 + (w >> 1), n = o.w >= 9 ? 3 : o.w >= 6 ? 2 : 1;
  for (let i = 0; i < n; i++) { const off = 16 + i * 20; windowSpr(g, mid - off - 9, 50, 11, 14, ruin, trim); windowSpr(g, mid + off - 2, 50, 11, 14, ruin, trim); }
  P(g, dark(wall, .5), mid - 8, 46, 16, ground - 46);
  if (o.saloon && !ruin) { P(g, '#1f1218', mid - 7, 47, 14, ground - 47); P(g, '#c79046', mid - 7, 48, 14, 6); for (const s of [-7, 1]) { P(g, '#8d3a2b', mid + s, 56, 6, 13); for (let i = 0; i < 4; i++) P(g, '#6a2920', mid + s, 58 + i * 3, 6, 1); } }
  else { P(g, ruin ? '#241820' : o.door || '#5a3527', mid - 6, 48, 12, ground - 48); if (!ruin) { P(g, light(o.door || '#5a3527', .2), mid - 4, 50, 8, 10); P(g, '#48666b', mid - 3, 51, 6, 8); P(g, '#e0b75e', mid + 4, 64, 1, 2); } else { P(g, '#8e735c', mid - 9, 56, 18, 3); P(g, '#7b6350', mid - 9, 65, 18, 3); } }
  /* Vordach */
  const awn = ruin ? '#6a5148' : o.awn; for (let i = 0; i < w; i += 6) { const drop = ruin && r() > .72 ? 4 : 0; if (ruin && r() > .86) continue; P(g, i / 6 % 2 && o.stripe && !ruin ? '#e6d6b2' : awn, x0 + i, 38 + drop, Math.min(6, w - i), 7); P(g, dark(awn, .3), x0 + i, 44 + drop, Math.min(6, w - i), 1); P(g, light(awn, .18), x0 + i, 38 + drop, Math.min(6, w - i), 1); }
  g.fillStyle = 'rgba(30,14,30,.35)'; g.fillRect(x0, 45, w, 4);
  for (const px of [x0, x0 + w - 3, mid - 15, mid + 13]) { P(g, trim, px, 45, 3, ground - 42); P(g, dark(trim, .35), px + 2, 45, 1, ground - 42); }
  planks(g, x0 - 2, ground - 2, w + 4, 8, ruin ? '#6d5548' : '#8a6547', 11, true, 5); P(g, light('#8a6547', ruin ? 0 : .25), x0 - 2, ground - 2, w + 4, 1);
  if (ruin) { for (let i = 0; i < o.w * 1.6; i++) { const a = x0 + 4 + r() * (w - 14), b = 26 + r() * 40, hh = 4 + r() * 9; P(g, '#1d141b', a, b, 3, hh); P(g, '#1d141b', a + 3, b + 2, 2, hh - 3); } P(g, '#7b6350', x0 + 6, ground - 6, 16, 2); P(g, '#8e735c', x0 + w - 24, ground - 4, 14, 2); }
  else { for (const s of [x0 + 4, x0 + w - 10]) { P(g, '#6f3f2d', s, ground - 9, 7, 8); P(g, '#c1a36a', s, ground - 7, 7, 1); P(g, '#4a2a24', s, ground - 3, 7, 1); } }
  if (!ruin) { const k0 = [o.signCol, '#efe2c4', o.awn]; for (let i = 3; i < w - 8; i += 8) { const k = k0[(i / 8 | 0) % 3]; P(g, light(k, .12), x0 + i, 27, 7, 2); P(g, k, x0 + i + 1, 29, 5, 2); P(g, k, x0 + i + 2, 31, 3, 1); P(g, k, x0 + i + 3, 32, 1, 1); } P(g, '#e0c890', x0 + 2, 26, w - 4, 1);
    /* Steckbrief und Laterne neben der Tür */
    P(g, '#ecd9a4', mid + 17, 52, 6, 9); P(g, '#8a2c20', mid + 18, 53, 4, 1); P(g, '#4a3428', mid + 19, 55, 2, 2); P(g, '#4a3428', mid + 18, 58, 4, 1);
    P(g, '#2a2422', x0 + 8, 45, 1, 3); P(g, '#2a2422', x0 + 6, 48, 5, 6); P(g, '#ffd05a', x0 + 7, 49, 3, 4); P(g, '#fff2b0', x0 + 7, 49, 1, 2); }
  if (o.lv > 1) { for (const s of [mid - 12, mid + 10]) { P(g, '#2a2422', s, 49, 2, 2); P(g, '#ffd773', s, 51, 2, 3); } }
  if (o.lv > 2) { P(g, '#d9a441', sx - 6, 10, tw + 12, 1); P(g, '#d9a441', sx - 6, 22, tw + 12, 1); P(g, '#d9a441', sx - 6, 10, 1, 13); P(g, '#d9a441', sx + tw + 5, 10, 1, 13); }
  return outline(c);
}
const TOWN = {
  hall: { name: 'Rathaus', sign: 'RATHAUS', w: 6, x: 84, y: 34, wall: '#c2a27c', trim: '#ead9b5', signCol: '#5b2b3c', awn: '#6b2f45', tower: 1, seed: 2 },
  store: { name: 'Gemischtwaren', sign: 'LADEN', w: 6, x: 96, y: 34, wall: '#7f8f6b', trim: '#e5d6ae', signCol: '#3f5138', awn: '#4d6a4a', stripe: 1, seed: 3 },
  smith: { name: 'Schmiede', sign: 'SCHMIEDE', w: 6, x: 112, y: 34, wall: '#8a5542', trim: '#c9ad86', signCol: '#3a2a2e', awn: '#4a3a3c', seed: 4 },
  sheriff: { name: 'Sheriff', sign: 'SHERIFF', w: 6, x: 124, y: 34, wall: '#6f8791', trim: '#dcd4bc', signCol: '#26343f', awn: '#3b5260', seed: 5 },
  saloon: { name: 'Saloon', sign: 'SALOON', w: 7, x: 90, y: 45, wall: '#b06a3f', trim: '#f0dcae', signCol: '#7a2430', awn: '#8a2d33', saloon: 1, arch: 1, seed: 6 },
  doctor: { name: 'Arzt', sign: 'ARZT', w: 5, x: 103, y: 45, wall: '#d5cdb6', trim: '#4f7d80', signCol: '#2f6468', awn: '#3f7d80', seed: 7 },
  station: { name: 'Bahnhof', sign: 'BAHNHOF', w: 9, x: 118, y: 45, wall: '#a5473a', trim: '#ecdcb4', signCol: '#22304a', awn: '#2f4264', seed: 8 },
  casino: { name: 'Casino', sign: 'ZUR LETZTEN KARTE', w: 8, x: 89, y: 24, wall: '#5e4038', trim: '#c8a050', signCol: '#4a1016', awn: '#7a1c1c', stripe: 0, saloon: 1, seed: 12 }
};
for (const k in TOWN) { const t = TOWN[k]; t.id = k; t.spr = facade(t); t.old = facade({ ...t, ruin: 1 }); }

function roof(g, x, y, w, h, col, seed) { for (let i = 0; i < h; i++) { const inset = Math.round((h - i) * .35); P(g, i % 4 === 3 ? dark(col, .35) : i < h / 2 ? light(col, .08) : col, x + inset, y + i, w - inset * 2, 1); if (i % 4 !== 3) { const r = rng(seed + (i >> 2)); for (let k = 0; k < w / 16; k++) { const px = x + inset + 2 + r() * (w - inset * 2 - 4); P(g, dark(col, .25), px, y + i, 1, 1); } } } P(g, dark(col, .5), x, y + h - 1, w, 1); }
function farmSpr(t, l) {
  const D = BUILD[t] || HOUSE, w = D.w * T, h = D.h * T + D.up, [c, g] = cv(w + 2, h), x = 1, gy = h - 2;
  if (t === 'house') {
    const wall = ['#9a6b48', '#b5835a', '#d2b78c'][l - 1], rf = ['#6a4a40', '#7a3b35', '#35555c'][l - 1];
    if (l > 1) { P(g, '#7b5b50', x + w - 18, 0, 8, 22); P(g, '#9a786a', x + w - 18, 0, 3, 22); P(g, '#4b3436', x + w - 19, 0, 10, 2); }
    planks(g, x + 4, 30, w - 8, gy - 30, wall, 5, false, 5); roof(g, x, 6, w, 28, rf, 4); const m = x + (w >> 1);
    if (l > 2) { planks(g, m - 9, 10, 18, 14, wall, 2); windowSpr(g, m - 4, 13, 8, 8, 0); P(g, dark(rf, .3), m - 11, 8, 22, 3); }
    P(g, '#4a2c22', m - 6, gy - 22, 12, 22); P(g, '#6d4430', m - 5, gy - 21, 10, 21); P(g, '#e0b75e', m + 3, gy - 11, 1, 2); windowSpr(g, m - 26, gy - 20, 11, 11, 0); windowSpr(g, m + 15, gy - 20, 11, 11, 0);
    P(g, light(wall, .3), x + 3, 34, 2, gy - 34); P(g, dark(wall, .4), x + w - 5, 34, 2, gy - 34); planks(g, m - 10, gy - 2, 20, 4, '#8a6547', 3); P(g, '#f0e2bc', m - 2, gy - 28, 4, 4); P(g, '#f0e2bc', m - 6, gy - 28, 4, 1); P(g, '#f0e2bc', m + 2, gy - 28, 4, 1); P(g, '#f0e2bc', m - 7, gy - 30, 1, 2); P(g, '#f0e2bc', m + 6, gy - 30, 1, 2); P(g, OUT, m - 1, gy - 27, 1, 1); P(g, OUT, m + 1, gy - 27, 1, 1);
  } else if (t === 'coop') {
    planks(g, x + 3, 16, w - 6, gy - 16, ['#a37450', '#b5835a', '#c99a66'][l - 1], 5); roof(g, x, 2, w, 18, ['#7a5a46', '#7d4038', '#8c332f'][l - 1], 6); P(g, '#20141a', x + 8, gy - 12, 9, 12); P(g, '#d8c08c', x + 8, gy - 2, 9, 2); windowSpr(g, x + w - 18, 24, 9, 7, 0); P(g, '#8a6547', x + 6, gy - 13, 13, 1);
  } else if (t === 'cowshed') {
    planks(g, x + 3, 24, w - 6, gy - 24, ['#7d3b30', '#8c3a2e', '#a13c2f'][l - 1], 5); roof(g, x, 2, w, 26, ['#5f4a44', '#4b4a52', '#3a4650'][l - 1], 6); const m = x + (w >> 1); P(g, '#e4d3ae', m - 13, gy - 25, 26, 25); P(g, '#6b2f28', m - 11, gy - 23, 22, 23); for (let i = 0; i < 22; i++) { P(g, '#e4d3ae', m - 11 + i, gy - 23 + i, 2, 1); P(g, '#e4d3ae', m + 10 - i, gy - 23 + i, 2, 1); } P(g, '#20141a', m - 5, 13, 10, 9); P(g, '#d9b65f', m - 4, 18, 8, 4);
  } else if (t === 'store') {
    planks(g, x + 3, 22, w - 6, gy - 22, ['#8a6a4b', '#9a7850', '#ad8b5c'][l - 1], 9); roof(g, x, 2, w, 24, '#5a4038', 8); const m = x + (w >> 1); P(g, '#3f2923', m - 11, gy - 20, 22, 20); planks(g, m - 10, gy - 19, 20, 19, '#6d4b36', 4); P(g, '#c0a06a', m - 1, gy - 19, 2, 19); for (const s of [6, w - 15]) { P(g, '#c9ad78', x + s, gy - 9, 10, 9); P(g, '#a4864f', x + s, gy - 4, 10, 1); P(g, '#8a6d3c', x + s + 4, gy - 11, 3, 2); }
  } else if (t === 'well') {
    blob(g, 17, gy - 8, 13, 8, ROCKR, 5, .3); P(g, '#173a42', 9, gy - 13, 16, 5); P(g, '#3f8f94', 10, gy - 12, 8, 1); P(g, '#6b4735', 5, 8, 3, gy - 16); P(g, '#6b4735', 26, 8, 3, gy - 16); roof(g, 2, 2, 30, 10, '#7a3b35', 2); P(g, '#c9b48c', 16, 12, 1, 9); P(g, '#8a8f96', 14, 20, 5, 4);
  } else if (t === 'mill') {
    for (let i = 0; i < gy - 18; i++) { const s = 3 + i * .17; P(g, '#8a6547', 17 - s, 18 + i, 2, 1); P(g, '#5f4335', 16 + s, 18 + i, 2, 1); } for (let i = 0; i < 5; i++) { const yy = 24 + i * 10, s = 3 + (yy - 18) * .17; P(g, '#75543f', 17 - s, yy, s * 2, 2); } P(g, '#4b6a70', 6, gy - 7, 22, 7); P(g, '#6fa3a6', 7, gy - 6, 20, 2); P(g, '#8f979c', 14, 12, 7, 6);
  } else if (t === 'still') {
    planks(g, x + 2, 18, w - 4, gy - 18, '#7a5a48', 5); roof(g, x, 4, w, 18, '#3f3a42', 6); P(g, '#1f1419', x + 6, gy - 17, 26, 17); blob(g, x + 15, gy - 7, 7, 7, ['#6d3320', '#9a4b28', '#c56d34', '#e79a55'], 3, .1); P(g, '#c56d34', x + 13, gy - 17, 4, 5); P(g, '#c56d34', x + 17, gy - 16, 10, 1); P(g, '#c56d34', x + 26, gy - 16, 1, 8); for (const s of [35, 41]) { P(g, '#7d4c30', x + s - (s > 40 ? 1 : 0), gy - 9, 6, 9); P(g, '#c1a36a', x + s - (s > 40 ? 1 : 0), gy - 7, 6, 1); } if (l > 1) { P(g, '#5a4a48', x + w - 10, 0, 5, 14); }
  } else if (t === 'tower') {
    for (const s of [4, 26]) { P(g, '#6b4735', s, 26, 4, gy - 26); P(g, '#8f6348', s, 26, 1, gy - 26); } for (let i = 0; i < 22; i++) { P(g, '#5f4335', 6 + i, 34 + i, 2, 2); P(g, '#7b5743', 27 - i, 34 + i, 2, 2); } planks(g, 1, 17, 32, 11, ['#8a6547', '#96704d', '#6f7b80'][l - 1], 5); P(g, '#c9ad86', 1, 16, 32, 2); P(g, '#5f4335', 3, 6, 2, 11); P(g, '#5f4335', 29, 6, 2, 11); roof(g, 0, 0, 34, 9, ['#6a4a40', '#7a3b35', '#35555c'][l - 1], 6);
  } else if (t === 'lamp') { P(g, '#4b3436', 8, 8, 2, gy - 8); P(g, '#4b3436', 5, gy - 1, 8, 2); P(g, '#2c2026', 5, 1, 8, 9); P(g, '#f7cf72', 6, 3, 6, 5); P(g, '#fff0b8', 8, 4, 2, 3); }
  else if (FARMART[t]) FARMART[t](g, x, w, gy, l);
  return outline(c);
}

/* Zaun: 16 Varianten nach Nachbarn (N=1,O=2,S=4,W=8) */
const FENCE = Array.from({ length: 16 }, (_, m) => { const [c, g] = cv(16, 24), a = '#8f6b4e', b = '#6b4c3a'; if (m & 1) { P(g, b, 7, 4, 2, 10); } if (m & 2) { P(g, a, 9, 9, 7, 2); P(g, b, 9, 11, 7, 1); P(g, a, 9, 15, 7, 2); P(g, b, 9, 17, 7, 1); } if (m & 8) { P(g, a, 0, 9, 7, 2); P(g, b, 0, 11, 7, 1); P(g, a, 0, 15, 7, 2); P(g, b, 0, 17, 7, 1); } if (m & 4) P(g, b, 7, 18, 2, 6); P(g, b, 5, 6, 5, 15); P(g, light(a, .15), 5, 6, 2, 15); P(g, a, 7, 6, 2, 15); P(g, light(a, .4), 5, 5, 5, 2); return c; });
const GATE = (() => { const [c, g] = cv(16, 24); P(g, '#5b4032', 0, 4, 3, 18); P(g, '#5b4032', 13, 4, 3, 18); for (let i = 0; i < 3; i++) P(g, '#b08a5c', 3, 8 + i * 5, 10, 2); for (let i = 0; i < 10; i++) P(g, '#8a6547', 3 + i, 18 - i); P(g, '#2f8f86', 0, 4, 3, 2); P(g, '#2f8f86', 13, 4, 3, 2); return outline(c); })();

/* ---------- Acker und Saat ---------- */
const SOIL = [0, 1].map(w => { const [c, g] = cv(16, 16), a = w ? '#4d2f2b' : '#7b4a34', b = w ? '#3b2325' : '#633a2c', l = w ? '#5f3d36' : '#935d41'; P(g, a, 0, 0, 16, 16); for (let y = 1; y < 16; y += 5) { P(g, b, 0, y + 2, 16, 2); P(g, l, 0, y, 16, 1); } const r = rng(4); for (let i = 0; i < 8; i++) P(g, b, r() * 16, r() * 16); return c; });
function cropSpr(k, s) {
  const [c, g] = cv(18, 28), G = ['#4a6434', '#6c8440', '#a0ac58'], b = 24;
  if (s === 0) { P(g, G[1], 5, b - 3, 1, 3); P(g, G[2], 4, b - 4, 1, 2); P(g, G[2], 6, b - 4, 1, 2); P(g, G[1], 12, b - 2, 1, 3); P(g, G[2], 11, b - 3); P(g, G[2], 13, b - 3); return outline(c, '#23502a'); }
  if (k === 'mais') { const h = [0, 9, 16, 20][s]; for (const x of [4, 9, 14]) { P(g, G[1], x, b - h, 1, h); for (let i = 3; i < h; i += 4) { P(g, G[2], x - 2, b - i, 2, 2); P(g, G[1], x + 1, b - i - 1, 2, 1); } if (s === 3) { P(g, '#e9bd45', x + 1, b - 13, 2, 5); P(g, '#f8e08a', x + 1, b - 13, 1, 3); P(g, '#c9a261', x, b - h - 2, 1, 3); } } }
  if (k === 'bohnen') { const h = [0, 5, 9, 11][s]; P(g, '#8a6547', 8, b - h - 4, 1, h + 4); blob(g, 9, b - h / 2, 3 + s * 1.5, h / 2 + 1, G, 3, .7); if (s === 3) for (const [x, y] of [[5, 6], [8, 9], [12, 5], [11, 10], [7, 3]]) P(g, '#b8343a', x, b - y, 1, 4); }
  if (k === 'baumwolle') { const h = [0, 5, 9, 11][s]; P(g, '#6b4a38', 8, b - h, 1, h); blob(g, 9, b - h / 2 - 1, 3 + s * 1.5, h / 2 + 1, ['#4a5a35', '#667540', '#8a9350'], 6, .8); if (s === 3) for (const [x, y] of [[4, 6], [8, 11], [12, 7], [8, 5], [13, 3]]) { P(g, '#f4efe2', x, b - y, 3, 3); P(g, '#cfc6b8', x + 1, b - y + 2, 2, 1); } }
  if (k === 'tabak') { const h = [0, 6, 12, 16][s], R = s === 3 ? ['#6a6a30', '#8f8438', '#b9a24c'] : G; P(g, R[0], 8, b - h, 2, h); for (let i = 0; i < s + 2; i++) { const y = b - 2 - i * 3, w = 7 - i; P(g, R[i % 2 ? 1 : 2], 8 - w, y - 1, w, 2); P(g, R[0], 8 - w, y + 1, w - 1, 1); P(g, R[1], 10, y - 2, w, 2); P(g, R[0], 10, y, w - 1, 1); } if (s === 3) { P(g, '#dba0ae', 7, b - h - 2, 4, 2); } }
  return outline(c, '#23502a');
}

/* ---------- Lager der Banditen, Deko ---------- */
const TENT = (() => { const [c, g] = cv(44, 34); for (let i = 0; i < 28; i++) { const w = 4 + i * 1.3; P(g, i % 6 === 5 ? '#a08a68' : '#c4ac82', 21 - w / 2, 3 + i, w / 2, 1); P(g, i % 6 === 5 ? '#79664f' : '#94805f', 21, 3 + i, w / 2, 1); } for (let i = 0; i < 18; i++) P(g, '#241820', 21 - i * .32, 13 + i, 1 + i * .64, 1); P(g, '#5f4335', 20, 0, 2, 5); return outline(c); })();
const FLAG = (() => { const [c, g] = cv(22, 40); P(g, '#5f4335', 3, 2, 2, 36); P(g, '#231820', 5, 3, 14, 10); P(g, '#231820', 5, 13, 9, 2); P(g, '#d5cdc2', 9, 5, 5, 4); P(g, '#231820', 10, 6); P(g, '#231820', 12, 6); P(g, '#d5cdc2', 10, 9, 3, 2); return outline(c); })();
const WAGON = (() => { const [c, g] = cv(44, 34); planks(g, 4, 14, 34, 9, '#7a5a48', 5, false, 4); blob(g, 21, 10, 18, 11, ['#a59678', '#c9b994', '#e4d6b4', '#f2e8cc'], 3, .1); P(g, '#7a5a48', 4, 14, 34, 2); for (const x of [10, 32]) { for (let a = 0; a < 40; a++) { const t = a / 40 * 6.283; P(g, '#4a2f28', x + Math.cos(t) * 6.5, 25 + Math.sin(t) * 6.5, 2, 2); } P(g, '#8a6547', x - 5, 25, 12, 1); P(g, '#8a6547', x, 20, 1, 12); } return outline(c); })();
const TRAIN = (() => { const [c, g] = cv(96, 44), k = '#26242e', r = '#8a2d33'; P(g, k, 26, 14, 46, 15); P(g, '#3d3b49', 26, 14, 46, 3); P(g, '#c79a3e', 38, 14, 2, 15); P(g, '#c79a3e', 54, 14, 2, 15); P(g, r, 4, 6, 24, 24); P(g, '#5f1f27', 4, 27, 24, 3); P(g, '#c79a3e', 2, 4, 28, 3); P(g, '#f0c468', 9, 11, 13, 9); P(g, k, 62, 2, 7, 13); P(g, '#c79a3e', 60, 1, 11, 3); P(g, '#c79a3e', 46, 9, 6, 6); P(g, '#f7e6a4', 71, 15, 5, 6); for (let i = 0; i < 8; i++) P(g, r, 74 + i, 28 + i, 10 - i, 1); for (const [x, s] of [[10, 9], [34, 8], [52, 8], [68, 6]]) { blob(g, x + 3, 34, s, s, ['#4b1a20', r, '#a5433d'], 2, 0); blob(g, x + 3, 34, s / 3, s / 3, ['#c79a3e'], 2, 0); } P(g, '#b9b5aa', 10, 35, 56, 2); return outline(c); })();

/* Steppenläufer: ein Ball aus dürren Zweigen */
const WEED = hdSpr(18, 18, g => { const r = rng(7); oval(g, '#8a6432', 18, 18, 14, 14); for (let i = 0; i < 46; i++) { const a = r() * 6.283, b = a + 1.2 + r() * 2, q = 6 + r() * 8; g.strokeStyle = ['#5a3c1c', '#c89a54', '#e8c47c', '#a87a3c'][i % 4]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14); g.quadraticCurveTo(18 + Math.cos((a + b) / 2) * q, 18 + Math.sin((a + b) / 2) * q, 18 + Math.cos(b) * 14, 18 + Math.sin(b) * 14); g.stroke(); } });
const DEC = (() => { const M = (w, h, f) => { const [c, g] = cv(w, h); f((col, x, y, a, b) => P(g, col, x, y, a, b), g); return outline(c); }; const W1 = '#5b4334', W2 = '#7a5c45', W3 = '#957457'; return {
  pole: M(26, 74, p => { p(W1, 12, 4, 3, 68); p(W2, 12, 4, 1, 68); p(W1, 3, 9, 20, 2); p(W2, 3, 9, 20, 1); p(W1, 5, 16, 16, 2); for (const x of [3, 8, 17, 22]) p('#8fa39c', x, 6, 1, 3); }),
  hitch: M(34, 18, p => { p(W1, 3, 5, 3, 12); p(W1, 28, 5, 3, 12); p(W2, 1, 6, 32, 2); p(W1, 1, 8, 32, 1); }),
  trough: M(34, 16, p => { p(W1, 2, 5, 30, 9); p(W2, 2, 5, 30, 1); p('#2f5057', 4, 6, 26, 3); p('#6d8f90', 7, 6, 8, 1); p(W3, 2, 10, 30, 1); }),
  barrel: M(16, 20, p => { p(W1, 3, 3, 10, 15); p(W2, 4, 3, 4, 15); p(W3, 5, 3, 1, 15); p('#33302f', 3, 6, 10, 1); p('#33302f', 3, 13, 10, 1); p('#2a1c18', 4, 2, 8, 2); }),
  crate: M(20, 18, p => { p(W2, 2, 3, 15, 13); p(W1, 2, 3, 15, 1); p(W1, 2, 15, 15, 1); for (let i = 0; i < 12; i++) p(W1, 3 + i, 4 + i, 2, 1); p(W3, 2, 4, 1, 11); }),
  grave: M(16, 22, p => { p(W1, 7, 3, 3, 17); p(W2, 7, 3, 1, 17); p(W1, 3, 7, 11, 3); p(W2, 3, 7, 11, 1); p('#6b5140', 2, 19, 12, 2); }),
  stone: M(16, 18, p => { p('#7d7770', 3, 4, 10, 13); p('#99938a', 4, 2, 8, 3); p('#99938a', 3, 4, 2, 12); p('#4f4a46', 6, 7, 5, 1); p('#4f4a46', 6, 9, 4, 1); }),
  wheel: M(22, 22, p => { for (let a = 0; a < 44; a++) { const t = a / 44 * 6.283; p(W1, 10 + Math.cos(t) * 8, 10 + Math.sin(t) * 8, 2, 2); } p(W2, 3, 10, 16, 1); p(W2, 10, 3, 1, 16); p(W1, 9, 9, 3, 3); }),
  board: M(34, 38, p => { p(W1, 4, 8, 3, 28); p(W1, 27, 8, 3, 28); p(W2, 2, 5, 30, 20); p(W1, 2, 24, 30, 2); p(W1, 1, 3, 32, 3); p('#d2c09a', 6, 8, 11, 14); p('#5a2a22', 7, 9, 9, 1); p('#2a2022', 9, 12, 5, 5); p('#2a2022', 8, 12, 7, 1); p('#5a4a3c', 8, 19, 7, 1); p('#c2ae86', 20, 8, 8, 8); p('#5a4a3c', 21, 10, 6, 1); p('#5a4a3c', 21, 12, 5, 1); p('#c2ae86', 20, 18, 9, 5); }),
  sack: M(18, 14, (p, g) => { blob(g, 6, 9, 5, 4, ['#6b5a40', '#8b7754', '#a89268'], 3, .3); blob(g, 12, 8, 5, 5, ['#6b5a40', '#8b7754', '#a89268'], 6, .3); }),
  bones: M(34, 16, p => { const b = '#c9bda2', e = '#998c74'; p(b, 3, 5, 6, 4); p(e, 5, 6, 1, 1); p(b, 1, 3, 2, 2); p(b, 9, 7, 18, 1); for (let i = 0; i < 5; i++) { p(b, 11 + i * 3, 4, 1, 8 - i); p(e, 12 + i * 3, 10 - i, 1, 2); } p(b, 28, 9, 4, 1); })
}; })();

const GALLOW = hdSpr(64, 84, g => { const w = '#5c4230', d = '#3a2a20', b = (x, y, a, c) => { rr(g, d, x, y, a, c); rr(g, w, x, y, a - 3, c - 2); rr(g, light(w, .2), x, y, 2, c - 2); }; b(20, 8, 9, 130); b(20, 8, 80, 8); for (let i = 0; i < 26; i++) rr(g, w, 28 + i, 40 - i, 5, 4); b(8, 132, 112, 10); for (const x of [12, 58, 106]) b(x, 140, 8, 22); for (let i = 0; i < 4; i++) b(8 + i * 28, 126, 26, 6); rr(g, '#a89468', 88, 14, 3, 34); rr(g, '#a89468', 83, 46, 13, 3, 1); rr(g, '#a89468', 82, 48, 3, 16, 1); rr(g, '#a89468', 94, 48, 3, 16, 1); rr(g, '#a89468', 84, 63, 11, 3, 1); });
const CROW = [0, 1].map(i => hdSpr(14, 12, g => { rr(g, '#1c1a20', 6, 9, 14, 8, 4); rr(g, '#2c2a32', 7, 9, 8, 3, 1); rr(g, '#1c1a20', 1, 12, 7, 4, 1); if (i) { rr(g, '#1c1a20', 17, 12, 6, 6, 3); rr(g, '#6a5a3a', 21, 17, 3, 3); } else { rr(g, '#1c1a20', 16, 4, 7, 7, 3); rr(g, '#6a5a3a', 22, 7, 4, 2); rr(g, '#c8b890', 20, 6, 1, 1); } rr(g, '#4a3e30', 11, 17, 1, 4); rr(g, '#4a3e30', 15, 17, 1, 4); }));

/* ---------- Symbole für die Oberfläche ---------- */
const ICONS = {};
{
  const I = (n, f, s = 18) => { const [c, g] = cv(s, s); f((col, x, y, w, h) => P(g, col, x, y, w, h), g); ICONS[n] = outline(c); };
  const handle = (p, c = '#8a6547') => { for (let i = 0; i < 11; i++) p(c, 3 + i, 14 - i, 2, 2); };
  I('hoe', p => { handle(p); p('#aab1b4', 9, 2, 6, 2); p('#7b858a', 9, 4, 2, 3); });
  I('axe', p => { handle(p); p('#aab1b4', 11, 2, 4, 7); p('#dfe5e2', 14, 2, 1, 7); p('#7b858a', 9, 3, 3, 3); });
  I('can', p => { p('#5e8a94', 4, 7, 8, 8); p('#86b2b8', 4, 7, 2, 8); p('#3f6670', 5, 13, 7, 2); p('#5e8a94', 12, 9, 2, 2); p('#5e8a94', 13, 7, 2, 2); p('#86b2b8', 14, 5, 3, 2); p('#3f6670', 5, 3, 6, 1); p('#3f6670', 5, 3, 1, 4); p('#3f6670', 10, 3, 1, 4); });
  I('rev', p => { p('#8e979c', 2, 5, 13, 3); p('#c6cdcc', 2, 5, 13, 1); p('#5c656c', 7, 5, 5, 5); p('#5c656c', 9, 10, 2, 2); p('#7a4a2e', 12, 7, 3, 8); p('#9a6440', 12, 7, 1, 8); });
  I('shot', p => { for (const [x, y] of [[3, 4], [9, 6]]) { p('#a5281c', x, y, 5, 7); p('#d0503a', x, y, 1, 7); p('#7a1a14', x, y, 5, 1); p('#c79a3e', x, y + 7, 5, 3); p('#f0cf6a', x, y + 7, 1, 3); } });
  I('rifle', p => { for (const [x, y] of [[3, 4], [7, 2], [11, 4]]) { p('#8a6a5a', x + 1, y, 1, 1); p('#b0826a', x, y + 1, 3, 3); p('#c79a3e', x, y + 4, 3, 8); p('#f0cf6a', x, y + 4, 1, 8); p('#8a6424', x, y + 11, 3, 1); } });
  I('mais', p => { p('#e9bd45', 6, 3, 6, 11); p('#f8e08a', 7, 3, 2, 9); p('#c18f2e', 11, 5, 1, 8); p('#567a3a', 4, 8, 3, 7); p('#7d9a48', 11, 9, 3, 6); });
  I('bohnen', (p, g) => { blob(g, 6, 7, 4, 3, ['#6f1f28', '#a03038', '#c9565a'], 2, .1); blob(g, 11, 11, 4, 3, ['#6f1f28', '#a03038', '#c9565a'], 4, .1); });
  I('baumwolle', (p, g) => { p('#6b4a38', 8, 11, 2, 5); blob(g, 6, 8, 4, 4, ['#cfc6b8', '#ece5d6', '#fffaf0'], 2, .2); blob(g, 11, 8, 4, 4, ['#cfc6b8', '#ece5d6', '#fffaf0'], 4, .2); });
  I('tabak', (p, g) => { blob(g, 9, 8, 6, 6, ['#6a5a2a', '#8f7a38', '#b9a24c'], 5, .4); p('#6a5a2a', 8, 5, 1, 11); });
  I('ei', (p, g) => { blob(g, 9, 9, 5, 6, ['#c9ad8a', '#e6d2b2', '#f8ecd4'], 2, .1); });
  I('milch', p => { p('#aab1b4', 5, 5, 8, 11); p('#dfe5e2', 5, 5, 2, 11); p('#7b858a', 11, 6, 2, 10); p('#8e979c', 6, 2, 6, 3); p('#f4efe2', 7, 3, 4, 1); });
  I('whiskey', p => { p('#b0652a', 5, 7, 8, 9); p('#e09a4a', 5, 7, 2, 9); p('#e9dcc3', 6, 10, 6, 3); p('#b0652a', 7, 3, 4, 4); p('#5a3527', 7, 1, 4, 2); });
  I('fell', (p, g) => { blob(g, 9, 9, 6, 6, ['#6a5344', '#8d7358', '#b59a78'], 5, .6); p('#8d7358', 2, 3, 3, 3); p('#8d7358', 13, 3, 3, 3); p('#6a5344', 2, 13, 3, 3); p('#6a5344', 13, 13, 3, 3); });
  I('erz', (p, g) => { blob(g, 9, 9, 6, 6, ROCKR, 5, .4); for (const [x, y] of [[6, 7], [10, 6], [9, 11]]) { p('#3fa99c', x, y, 3, 2); p('#a5e6d4', x, y, 1, 1); } });
  I('wood', p => { for (const [x, y] of [[2, 9], [8, 9], [5, 4]]) { p('#8a5f42', x, y, 7, 6); p('#d2a973', x + 1, y + 1, 4, 4); p('#a47a4e', x + 2, y + 2, 2, 2); } });
  I('stone', (p, g) => { blob(g, 9, 10, 7, 5, ['#6b6a72', '#8d8c92', '#aeacae', '#cfccc8'], 5, .3); });
  I('coin', (p, g) => { blob(g, 9, 9, 6, 6, ['#a8742a', '#d9a441', '#f0cf6a', '#fff0b0'], 5, .1); p('#a8742a', 8, 6, 2, 6); });
  I('heart', p => { p('#c23b45', 3, 5, 5, 5); p('#c23b45', 10, 5, 5, 5); p('#c23b45', 4, 7, 10, 5); p('#c23b45', 6, 12, 6, 2); p('#9b2737', 8, 14, 2, 1); p('#f08a86', 4, 6, 2, 2); });
  I('tonic', p => { p('#2f8f86', 5, 7, 8, 9); p('#6fd0bf', 5, 7, 2, 9); p('#e9dcc3', 7, 10, 4, 4); p('#c23b45', 8, 11, 2, 2); p('#2f8f86', 7, 4, 4, 3); p('#8a5f42', 7, 2, 4, 2); });
  I('fence', (p, g) => g.drawImage(FENCE[10], 1, -3)); I('gate', (p, g) => g.drawImage(GATE, 1, -3));
}
{ const [c, g] = cv(18, 18); blob(g, 9, 11, 6, 6, ['#6b4c30', '#8a6640', '#a88254', '#c4a06e'], 3, .2); P(g, '#5a2a1c', 5, 5, 8, 2); P(g, '#a88254', 6, 2, 6, 3); P(g, '#d9b04a', 8, 10, 2, 3); ICONS.beutel = outline(c); }
{ const [c, g] = cv(18, 18); P(g, '#7a4a2e', 6, 5, 4, 11); P(g, '#7a4a2e', 7, 2, 1, 4); P(g, '#a5201a', 6, 5, 4, 10); P(g, '#c8433a', 6, 5, 1, 10); P(g, '#d9c49a', 6, 9, 4, 1); P(g, '#ffd06a', 7, 1, 2, 2); ICONS.dyn = outline(c); }
const iconURL = {};
const icon = (n, s = 32) => { const u = iconURL[n] || (iconURL[n] = uiURL(ICONS[n])); return `<img class="ic" src="${u}" width="${s}" height="${s}" alt="">`; };
function portrait(k) { const key = 'p_' + k; if (!iconURL[key]) { iconURL[key] = uiURL(cut(PEOPLE[k], 0, 0, 24, 24)); } return `<img class="face" src="${iconURL[key]}" alt="">`; }
