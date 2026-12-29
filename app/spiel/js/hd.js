'use strict';
/* Grundlagen der Grafik. Alles wird per Code gezeichnet, es gibt keine Bilddateien.
   Jedes Bild hat eine logische Größe (1 Punkt = 1 Spieleinheit) und in .hd eine Fassung mit doppelter Auflösung.
   Entweder ist .hd von Hand gezeichnet (hdSpr, fig) oder hdOf rechnet es aus dem kleinen Bild hoch.
   Auf dem Bildschirm erscheint die vierfache Fassung aus fein.js (uh), im Sparmodus die doppelte. */
let HQ = 4;
/* Lange Zeichnungen laufen in Schritten, damit das Bild dabei nicht stockt */
const runG = it => { let r; do r = it.next(); while (!r.done); return r.value; };
const T = 16, OUT = '#110c0b';
/* Karte v21: alles östlich der Farm liegt weiter auseinander. Alte Spalte rein, neue Spalte raus */
const MX = x => x < 43 ? x : 63 + (x - 43) * 97 / 69;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; }
function cvp(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.raw = 1; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function P(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; if (g.hdc) { const q = g.hdc; g.fillRect(Math.floor(x * q) / q, Math.floor(y * q) / q, w, h); } else g.fillRect(x | 0, y | 0, w, h); }
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return toHex(p.map((v, i) => v + (q[i] - v) * t)); };
const dark = (c, t = .25) => mix(c, '#17100f', t), light = (c, t = .25) => mix(c, '#ecd9b4', t);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);

/* durchgehend dunkle Kontur */
function outline(c, col, rounds = 1) {
  if (c.z) rounds *= c.z;
  const g = c.getContext('2d'), w = c.width, h = c.height, k = hex(col || OUT);
  for (let n = 0; n < rounds; n++) { const d = g.getImageData(0, 0, w, h), a = d.data, src = a.slice(), op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (op(x, y) || !(op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) continue; const i = (y * w + x) * 4; a[i] = k[0]; a[i + 1] = k[1]; a[i + 2] = k[2]; a[i + 3] = 255; }
    g.putImageData(d, 0, 0); } return c;
}
/* runde Form in klaren Farbstufen, Licht von links oben */
function blob(g, cx, cy, rx, ry, ramp, seed = 1, rough = .25) {
  const r = rng(seed), n = []; for (let i = 0; i < 12; i++) n.push(r() - .5);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, d = u * u + v * v, a = (Math.atan2(v, u) / 6.2832 + 1) * 12, e = n[(a | 0) % 12] * (1 - a % 1) + n[((a | 0) + 1) % 12] * (a % 1);
    if (d > 1 + e * rough * .9) continue; const l = .54 - u * .3 - v * .46; P(g, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))], x, y);
  }
}

/* ---------- Doppelte Auflösung ---------- */
/* Kanten glätten (Scale2x), arbeitet auf 32-Bit-Punkten */
function scale2(src, w, h) {
  const o = new Uint32Array(w * h * 4), W2 = w * 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = src[i], b = y ? src[i - w] : e, d = x ? src[i - 1] : e, f = x < w - 1 ? src[i + 1] : e, k = y < h - 1 ? src[i + w] : e, j = y * 2 * W2 + x * 2;
    if (b !== k && d !== f) { o[j] = d === b ? d : e; o[j + 1] = b === f ? f : e; o[j + W2] = d === k ? d : e; o[j + W2 + 1] = k === f ? f : e; } else o[j] = o[j + 1] = o[j + W2] = o[j + W2 + 1] = e; }
  return o;
}
/* Farbstimmung: kräftig und warm wie auf einem Westernplakat */
const toned = (sat, mul, hot) => { const M = new Map(); return q => { let o = M.get(q); if (o !== undefined) return o; const a = q >>> 24; let r = q & 255, g = q >> 8 & 255, b = q >> 16 & 255; const l = r * .32 + g * .55 + b * .13, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = mx > 205 && mx - mn > 115, s = h ? .94 : sat, k = h ? hot : mul, c = v => Math.max(0, Math.min(255, v)); if (l > 22) { r = c((l + (r - l) * s) * k * 1.02); g = c((l + (g - l) * s) * k * .985); b = c((l + (b - l) * s) * k * .93); } o = (a << 24 | b << 16 | g << 8 | r) >>> 0; if (M.size < 60000) M.set(q, o); return o; }; };
/* kräftigere Bodenfarben */
const pop = (c, s = 1.28, m = 1.1) => { const [r, g, b] = hex(c), l = r * .32 + g * .55 + b * .13; return toHex([(l + (r - l) * s) * m * 1.03, (l + (g - l) * s) * m, (l + (b - l) * s) * m * .96]); };
const vivid = toned(1.04, .95, 1), grim = toned(.98, .95, 1.02);
function tone(c) { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = new Uint32Array(d.data.buffer); for (let i = 0; i < a.length; i++) if (a[i] >>> 24) a[i] = grim(a[i]); g.putImageData(d, 0, 0); return c; }
function up2(s, viv) { const w = s.width, h = s.height, d = new Uint32Array(s.getContext('2d').getImageData(0, 0, w, h).data.buffer); if (viv) for (let i = 0; i < d.length; i++) if (d[i] >>> 24) d[i] = vivid(d[i]); const [c, g] = cvp(w * 2, h * 2); g.putImageData(new ImageData(new Uint8ClampedArray(scale2(d, w, h).buffer), w * 2, h * 2), 0, 0); return c; }
function hdOf(s) { return s.raw ? s : s.hd || (s.hd = up2(s, 1)); }
/* vierfache Fassung für Menüs, als Bildadresse */
const uiURL = s => (s.raw ? s : uh(s, 1)).toDataURL();
const cut = (s, x, y, w, h) => { const q = hdOf(s), [c, g] = cv(w, h), [k, z] = cv(w * 2, h * 2); z.drawImage(q, x * 2, y * 2, w * 2, h * 2, 0, 0, w * 2, h * 2); g.drawImage(k, 0, 0, w, h); c.hd = k; return c; };

/* Zeichenhilfen in der hohen Auflösung */
function rr(g, col, x, y, w, h, r = 0) { if (g.z) return rrz(g, col, x, y, w, h, r); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 1 || h < 1) return; g.fillStyle = col; r = Math.min(r, w >> 1, h >> 1); for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j), i = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - .5) ** 2)) : 0; g.fillRect(x + i, y + j, w - i * 2, 1); } }
function shade(g, col, x, y, w, h, r = 0, line) { if (g.z) return shadeZ(g, col, x, y, w, h, r, line); if (line) rr(g, OUT, x - 1, y - 1, w + 2, h + 2, r + 1); rr(g, dark(col, .34), x, y, w, h, r); rr(g, col, x, y, w - Math.max(2, w * .16), h - Math.max(2, h * .14), r); if (w > 7) rr(g, light(col, .3), x + r * .6 + 1, y + 1, w * .34, Math.max(1, h * .1), 1); }
function oval(g, col, cx, cy, rx, ry) { if (g.z) return ovalZ(g, col, cx, cy, rx, ry); g.fillStyle = col; for (let y = -ry | 0; y <= ry; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (y / (ry + .3)) ** 2)) * rx); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
function hdSpr(w, h, f, line = 1, raw) { const [c, g] = cv(w, h), [k, q] = cv(w * 2, h * 2); f(q); if (!raw) tone(k); if (line) outline(k, null, line); g.imageSmoothingEnabled = true; g.drawImage(k, 0, 0, w, h); c.hd = k; c.mk = () => { const [K, G] = cvz(w * 2, h * 2); f(G); if (!raw) tone(K); if (line) outline(K, null, line * 1.5); return fine(K); }; return c; }

/* ---------- 3x5 Schrift ---------- */
const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '111101101101111', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '+': '000010111010000', '-': '000000111000000', '$': '011110010011110', '!': '11101', '.': '00001', '/': '001001010100100', ' ': '0000000000' };
function textW(s) { let w = 0; for (const c of s) w += (FONT[c] || FONT[' ']).length / 5 + 1; return w - 1; }
const TXT = new Map(); function ptext(g, s, x, y, col) {
  if (g.hdc) { const id = col + s; let c = TXT.get(id); if (!c) { if (TXT.size > 400) TXT.clear(); let z;[c, z] = cv(Math.max(1, textW(s) + 1), 6); ptext(z, s, 0, 0, col); const [k, u] = cvp(c.width * 2, 12); u.drawImage(c, 0, 0, k.width, 12); c.hd = k; TXT.set(id, c); } g.drawImage(c, hr(x), hr(y)); return; }
  g.fillStyle = col; x |= 0; y |= 0;
  for (const c of s) { const f = FONT[c] || FONT[' '], w = f.length / 5; for (let i = 0; i < f.length; i++) if (f[i] === '1') g.fillRect(x + i % w, y + (i / w | 0), 1, 1); x += w + 1; }
}


/* Zeichenfläche mit doppelter Auflösung: gezeichnet wird weiter in Spieleinheiten */
const di0 = g => g.drawImage;
function hdCtx(g, scr) {
  const st = g.setTransform, di = g.drawImage; g.di = di0(g); g.hdc = scr ? HQ : 2; g.imageSmoothingEnabled = false;
  g.setTransform = (a, b, c, d, e, f) => { const k = g.hdc; st.call(g, a * k, b * k, c * k, d * k, e * k, f * k); };
  g.drawImage = (s, ...a) => { const q = scr && HQ > 2 ? uh(s) : hdOf(s), k = q.q || 2, n = a.length; if (n === 2) { if (scr && HQ > 2 && q.raw && q.width > 1100 && !q.whole) return tiles(g, di, q, a[0], a[1]); di.call(g, q, a[0], a[1], q.width / k, q.height / k); } else if (n === 4) di.call(g, q, ...a); else di.call(g, q, a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4], a[5], a[6], a[7]); };
  g.setTransform(1, 0, 0, 1, 0, 0); return g;
}
const hr = v => Math.round(v * HQ) / HQ;
