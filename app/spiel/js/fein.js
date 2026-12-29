'use strict';
/* Feine Grafik: vierfache Auflösung. Figuren, Tiere, Waffen und alles aus hdSpr werden dafür neu gezeichnet, der Rest wird
   hochgerechnet. Danach bekommt jedes Bild Licht von oben links, Schatten in den Kanten, Maserung und getönte Konturen. */
function cvz(w, h) { const [c, g] = cv(w * 2, h * 2); c.z = g.z = 2; g.scale(2, 2); return [c, g]; }
function rrz(g, col, x, y, w, h, r) { x = Math.round(x * 2); y = Math.round(y * 2); w = Math.round(w * 2); h = Math.round(h * 2); if (w < 1 || h < 1) return; g.fillStyle = col; r = Math.min(r * 2, w >> 1, h >> 1); if (r < 1) return g.fillRect(x / 2, y / 2, w / 2, h / 2); for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j); if (e >= r) { g.fillRect(x / 2, (y + j) / 2, w / 2, (h - 2 * j) / 2); j = h - 1 - e; continue; } const i = Math.round(r - Math.sqrt(r * r - (r - e - .5) ** 2)); g.fillRect((x + i) / 2, (y + j) / 2, (w - i * 2) / 2, .5); } }
function shadeZ(g, col, x, y, w, h, r, line) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (line) rrz(g, OUT, x - .5, y - .5, w + 1, h + 1, r + .5); const a = Math.max(2, w * .16), b = Math.max(2, h * .14);
  rrz(g, dark(col, .4), x, y, w, h, r); rrz(g, dark(col, .22), x, y, w - a * .45, h - b * .45, r); rrz(g, col, x, y, w - a, h - b, r); if (w > 5 && h > 4) { rrz(g, light(col, .1), x + .5, y + .5, (w - a) * .6, (h - b) * .5, r); rrz(g, light(col, .3), x + r * .6 + 1, y + .5, w * .34, Math.max(.5, h * .07), .5); }
}
function ovalZ(g, col, cx, cy, rx, ry) { g.fillStyle = col; const RX = rx * 2, RY = ry * 2, X = Math.round(cx * 2), Y = Math.round(cy * 2); for (let y = -Math.ceil(RY); y <= RY; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (y / (RY + .4)) ** 2)) * RX); if (w > 0) g.fillRect((X - w) / 2, (Y + y) / 2, w, .5); } }
/* kleine Dinge, für die vorher kein Platz war: Falten, Knöpfe, Nähte, Augenlicht */
function figFine(o, R, RH, side, back, bl) {
  const q = 'rgba(12,7,6,.3)', l = 'rgba(255,236,200,.22)'; if (!o.dress) { if (!back && !side) { for (let i = 0; i < 3; i++) R(o.coat || o.vest ? '#c8a860' : q, -.5, -23 + i * 3.4, 1, 1, .5); R(q, -4, -16, 3, .5); R(q, 2, -18, 3, .5); } R(q, side ? -5 : -9, -15, 4, .5); R(l, side ? -6 : -9, -25, 5, .5); } else for (let i = -2; i < 3; i++) R(i % 2 ? l : q, i * 3.4, -12, .5, 13);
  if (o.poncho) for (let i = -3; i < 4; i++) R(q, i * 3.6, -14, .5, 3); if (back || o.skull || o.sack || o.hood || o.bald === 2) return;
  const e = side ? 5 : 0; if (!bl && !o.eye) for (const x of [-8, 4]) RH('#f4ead6', x + e + (side && x > 0 ? -1 : 0) + .5, -38.5, 1.2, 1.2); if (!o.mask) { RH('rgba(60,20,10,.28)', 0 + e, -36, 1.5, 3, .5); RH('rgba(255,230,200,.3)', -1 + e, -37, 1, 3, .5); }
}

/* ---------- Maserung: gekachelte Muster, 128 ist neutral ---------- */
const DN = 1024, DM = DN - 1, GRAIN = new Uint8Array(DN * DN), SOFTN = new Uint8Array(DN * DN), GRASS = new Uint8Array(DN * DN).fill(128), SAND = new Uint8Array(DN * DN).fill(128);
{
  const r = rng(9), dot = (M, x, y, v) => { M[(y & DM) * DN + (x & DM)] = Math.max(0, Math.min(255, v)); }; for (let i = 0; i < DN * DN; i++) GRAIN[i] = r() * 255;
  /* weiches Rauschen in drei Größen, an den Rändern nahtlos */
  const F = new Float32Array(DN * DN); for (const [n, a] of [[32, .5], [96, .3], [256, .2]]) { const s = DN / n, L = Float32Array.from({ length: n * n }, r); for (let y = 0; y < DN; y++) { const v = y / s, b = v | 0, t = v - b, q = t * t * (3 - 2 * t), b0 = b * n, b1 = (b + 1) % n * n; for (let x = 0; x < DN; x++) { const u = x / s, c = u | 0, m = u - c, p = m * m * (3 - 2 * m), d = (c + 1) % n; F[y * DN + x] += a * ((L[b0 + c] * (1 - p) + L[b0 + d] * p) * (1 - q) + (L[b1 + c] * (1 - p) + L[b1 + d] * p) * q); } } } for (let i = 0; i < F.length; i++) SOFTN[i] = F[i] * 255;
  /* Halme: dunkler Fuß, helle Spitze */
  for (let i = 0; i < 21000; i++) { const x = r() * DN | 0, y = r() * DN | 0, h = 4 + r() * 7 | 0, b = (r() - .5) * .7, k = r() * 34 - 8; for (let j = 0; j < h; j++) { const u = x + Math.round(b * j), t = j / h; dot(GRASS, u, y - j, 96 + t * 74 + k); if (t < .5) dot(GRASS, u + 1, y - j, 92 + t * 30); } }
  /* Kiesel mit Licht und Schatten, feine Risse */
  for (let i = 0; i < 5200; i++) { const x = r() * DN | 0, y = r() * DN | 0, a = 1 + r() * r() * 3.4, b = a * .7; for (let v = -b - 1; v <= b + 1; v++) for (let u = -a - 1; u <= a + 1; u++) { const d = u * u / (a * a) + v * v / (b * b); if (d <= 1) dot(SAND, x + u | 0, y + v | 0, 140 - (u + v * 1.4) / a * 26); else if (d < 2.2 && u + v > 0) dot(SAND, x + u | 0, y + v | 0, 98); } }
  for (let i = 0; i < 420; i++) { let x = r() * DN, y = r() * DN, a = r() * 6.28; for (let j = 0; j < 14 + r() * 26; j++) { dot(SAND, x | 0, y | 0, 92); dot(SAND, x | 0, (y | 0) + 1, 146); x += Math.cos(a); y += Math.sin(a) * .7; a += (r() - .5) * .7; } }
}
/* Nachbearbeitung eines Bildes in vierfacher Auflösung. kind: 1 Figur, 2 Tier */
function fine(c, kind) {
  const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), a = im.data, n = w * h, M = new Uint8Array(n), q = kind === 1 ? .2 : .5;
  /* 0 leer, 1 Kontur, 2 Fläche */
  for (let i = 0; i < n; i++) { const j = i * 4; if (a[j + 3] > 60) M[i] = a[j] + a[j + 1] + a[j + 2] < 48 ? 1 : 2; }
  const s = new Uint8ClampedArray(a), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : M[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, m = M[i]; if (!m) continue; const j = i * 4;
    if (m === 1) { /* Kontur innen in der Farbe der Fläche, außen bleibt sie dunkel */
      const k = at(x + 1, y) === 2 ? j + 4 : at(x, y + 1) === 2 ? j + w * 4 : at(x - 1, y) === 2 ? j - 4 : at(x, y - 1) === 2 ? j - w * 4 : -1; if (k >= 0) { a[j] = s[k] * .34 + 6; a[j + 1] = s[k + 1] * .32 + 4; a[j + 2] = s[k + 2] * .34 + 5; } continue;
    }
    let v = 1; if (at(x, y - 1) < 2) v += .2; else if (at(x, y - 2) < 2) v += .11; else if (at(x, y - 3) < 2) v += .05; if (at(x - 1, y) < 2) v += .07; if (at(x, y + 1) < 2) v -= .22; else if (at(x, y + 2) < 2) v -= .13; else if (at(x, y + 3) < 2) v -= .06; if (at(x + 1, y) < 2) v -= .13; else if (at(x + 2, y) < 2) v -= .06;
    /* harte Farbstufen bekommen einen Übergang */
    const L = s[j] * 3 + s[j + 1] * 6 + s[j + 2]; if (y > 1 && y < h - 2 && x > 1 && x < w - 2) for (const k of [j - 4, j + 4, j - w * 4, j + w * 4]) { const d = s[k] * 3 + s[k + 1] * 6 + s[k + 2] - L; if (d && d < 420 && d > -420 && s[k + 3] > 60) { a[j] += (s[k] - s[j]) * .13; a[j + 1] += (s[k + 1] - s[j + 1]) * .13; a[j + 2] += (s[k + 2] - s[j + 2]) * .13; } }
    const o = (y & DM) * DN + (x & DM); v += ((SOFTN[o] - 128) * .0011 + (GRAIN[kind === 2 ? ((y >> 1) & DM) * DN + (x & DM) : o] - 128) * (kind === 2 ? .00075 : .00042)) * q + .05 - y / h * (kind ? 0 : .11);
    a[j] *= v; a[j + 1] *= v; a[j + 2] *= v;
  }
  g.putImageData(im, 0, 0); return c;
}
/* vierfache Fassung. Je Bild am Schirm ist nur ein kleines Zeitbudget frei, bis dahin steht die doppelte Fassung da */
let uhMs = 0; function uh(s, now) {
  if (s.raw) return s; if (s._u) return s._u; if (!now && uhMs > 5) return hdOf(s); const t = performance.now(); let u; if (!now && s.job) { const it = s._j || (s._j = s.job()); let r; do r = it.next(); while (!r.done && performance.now() - t + uhMs < 5); if (!r.done) { uhMs += performance.now() - t; return hdOf(s); } u = r.value; s._j = null; } else u = s.lz ? s.uhd : s.mk ? s.mk() : fine(up2(hdOf(s))); if (!u.raw) { const [c, g] = cvp(u.width, u.height); g.drawImage(u, 0, 0); u = c; } u.q = 4; s._u = u; uhMs += performance.now() - t; return u;
}
/* Boden in Kacheln von 128 Einheiten, aus der doppelten Fassung gerechnet und mit Halmen, Kieseln und Rissen versehen */
const TU = 128; let TLIVE = [], [TB, tb] = cv(TU * 2 + 4, TU * 2 + 4);
function tile(q, tx, ty) {
  const N = TU * 2 + 4, W4 = TU * 4; tb.clearRect(0, 0, N, N); tb.drawImage(q, tx * TU * 2 - 2, ty * TU * 2 - 2, N, N, 0, 0, N, N); /* Ränder der Bodenbilder fortsetzen, sonst entsteht dort eine dunkle Naht */ if (!tx || !ty || (tx + 1) * TU * 2 + 2 > q.width || (ty + 1) * TU * 2 + 2 > q.height) { tb.globalCompositeOperation = 'destination-over'; for (const [u, v] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) tb.drawImage(q, tx * TU * 2 - 2 + u, ty * TU * 2 - 2 + v, N, N, 0, 0, N, N); tb.globalCompositeOperation = 'source-over'; } const S2 = scale2(new Uint32Array(tb.getImageData(0, 0, N, N).data.buffer), N, N), M = N * 2, [c, g] = cvp(W4, W4), im = g.createImageData(W4, W4), a = im.data, b = new Uint8Array(S2.buffer), ox = tx * W4, oy = ty * W4;
  for (let y = 0; y < W4; y++) for (let x = 0; x < W4; x++) {
    const i = ((y + 4) * M + x + 4) * 4, j = (y * W4 + x) * 4, A = b[i + 3]; if (!A) continue; const u = i - 8, v = i + 8, k = i - M * 8, l = i + M * 8; let r = b[i] * .4 + (b[u] + b[v] + b[k] + b[l]) * .15, e = b[i + 1] * .4 + (b[u + 1] + b[v + 1] + b[k + 1] + b[l + 1]) * .15, f = b[i + 2] * .4 + (b[u + 2] + b[v + 2] + b[k + 2] + b[l + 2]) * .15;
    const o = ((y + oy) & DM) * DN + ((x + ox) & DM), lum = r + e + f, soft = SOFTN[o] - 128, gr = GRAIN[o] - 128; let d; if (f > r + 6 && lum < 330 || f > r + 34 && lum < 500) d = soft * .0011; else if (lum > 560) d = soft * .0008 + gr * .0002; else if (e > r * .94) d = (GRASS[o] - 128) * .005 + soft * .0016; else d = (SAND[o] - 128) * .0032 + soft * .0013 + gr * .0002;
    /* leichte Kante an Höhenstufen */ const p = i - M * 4 - 4; d += Math.max(-.1, Math.min(.1, (lum - b[p] - b[p + 1] - b[p + 2]) * .0011)); d += 1; a[j] = r * d; a[j + 1] = e * d; a[j + 2] = f * d; a[j + 3] = A;
  }
  g.putImageData(im, 0, 0); return c;
}
let tileMs = 0; function tiles(g, di, q, X, Y) {
  const t = g.getTransform(), k = t.a, x0 = -t.e / k - X, y0 = -t.f / k - Y, w = q.gen ? q.width * 2 : q.width / 2, h = q.gen ? q.height * 2 : q.height / 2, x1 = Math.min(w, x0 + VW), y1 = Math.min(h, y0 + VH), M = q.tl || (q.tl = new Map());
  for (let ty = Math.max(0, Math.floor(y0 / TU)); ty * TU < y1; ty++) for (let tx = Math.max(0, Math.floor(x0 / TU)); tx * TU < x1; tx++) {
    const id = ty * 1000 + tx; let c = M.get(id); if (!c && tileMs < 9) { const s = performance.now(); c = (q.gen || tile)(q, tx, ty); M.set(id, c); TLIVE.push([q, id, c]); tileMs += performance.now() - s; }
    if (c) { c.at = time; di.call(g, c, X + tx * TU, Y + ty * TU, TU, TU); } else if (q.gen) { const sw = Math.min(TU / 2, q.width - tx * TU / 2), sh = Math.min(TU / 2, q.height - ty * TU / 2); di.call(g, q, tx * TU / 2, ty * TU / 2, sw, sh, X + tx * TU, Y + ty * TU, sw * 2, sh * 2); } else { const sw = Math.min(TU * 2, q.width - tx * TU * 2), sh = Math.min(TU * 2, q.height - ty * TU * 2); di.call(g, q, tx * TU * 2, ty * TU * 2, sw, sh, X + tx * TU, Y + ty * TU, sw / 2, sh / 2); }
  }
  if (TLIVE.length > 150) { TLIVE.sort((a, b) => b[2].at - a[2].at); for (const [o, id] of TLIVE.splice(110)) o.tl.delete(id); }
}
/* weicher Fleck für Schatten und Rauch */
const SHBLOB = (() => { const [c, g] = cvp(64, 64), r = g.createRadialGradient(32, 32, 3, 32, 32, 32); r.addColorStop(0, 'rgba(10,6,5,.62)'); r.addColorStop(.45, 'rgba(10,6,5,.5)'); r.addColorStop(.78, 'rgba(10,6,5,.17)'); r.addColorStop(1, 'rgba(10,6,5,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
const PUFFS = new Map(); function puffSpr(col, glow) {
  const id = col + (glow ? 1 : 0); let c = PUFFS.get(id); if (c) return c; let g; [c, g] = cvp(32, 32); const [p, z] = cv(1, 1); z.fillStyle = col; z.fillRect(0, 0, 1, 1); const d = z.getImageData(0, 0, 1, 1).data, k = `${d[0]},${d[1]},${d[2]}`, A = d[3] / 255, r = g.createRadialGradient(16, 16, 0, 16, 16, 16); for (const [t, a] of glow ? [[0, 1], [.18, .8], [.4, .28], [1, 0]] : [[0, .85], [.4, .62], [.75, .2], [1, 0]]) r.addColorStop(t, `rgba(${k},${a * A})`); g.fillStyle = r; g.fillRect(0, 0, 32, 32); if (PUFFS.size > 160) PUFFS.clear(); PUFFS.set(id, c); return c;
}
const PCOL = new Map(), partKind = c => { let k = PCOL.get(c); if (k === undefined) { const m = c.match(/[\d.]+/g), [r, g, b] = c[0] === '#' ? c.length > 4 ? hex(c) : [255, 255, 255] : m.map(Number); k = r > 205 && r - b > 85 && g > 60 ? 2 : r > 90 && g < r * .45 ? 1 : r - b < 95 && r > 105 ? 3 : 0; PCOL.set(c, k); } return k; };
const haloAt = (c, x, y, r, a = 1) => { const o = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o * a; ctx.drawImage(puffSpr(c, 1), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = o; ctx.globalCompositeOperation = 'source-over'; };
/* im Leerlauf vorzeichnen, was gleich gebraucht wird */
function fineWarm() { if (HQ < 4) return; const L = [...Object.values(SPR).flat(), ...['bandit', 'knife', 'rifle', 'schild', 'dyna', 'folk1', 'folk2', 'folk3', 'folk4'].map(k => PEOPLE[k])]; let i = 0; const f = () => { while (i < L.length && (!L[i] || L[i]._u || L[i].raw)) i++; if (i >= L.length || HQ < 4) return; const o = uhMs; uhMs = 0; uh(L[i]); uhMs = o; setTimeout(f, mode === 'title' ? 8 : 60); }; setTimeout(f, 700); }
