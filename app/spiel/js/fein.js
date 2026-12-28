'use strict';
/* Feine Grafik: vierfache Auflösung. Figuren, Tiere, Waffen und alles aus hdSpr werden dafür neu gezeichnet, der Rest wird
   hochgerechnet. Danach bekommt jedes Bild Licht von oben links, Schatten in den Kanten, Maserung und getönte Konturen. */
function cvz(w, h) { const [c, g] = cv(w * 2, h * 2); c.z = g.z = 2; g.scale(2, 2); return [c, g]; }
function rrz(g, col, x, y, w, h, r) { x = Math.round(x * 2); y = Math.round(y * 2); w = Math.round(w * 2); h = Math.round(h * 2); if (w < 1 || h < 1) return; g.fillStyle = col; r = Math.min(r * 2, w >> 1, h >> 1); if (r < 1) return g.fillRect(x / 2, y / 2, w / 2, h / 2); for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j); if (e >= r) { g.fillRect(x / 2, (y + j) / 2, w / 2, (h - 2 * j) / 2); j = h - 1 - e; continue; } const i = Math.round(r - Math.sqrt(r * r - (r - e - .5) ** 2)); g.fillRect((x + i) / 2, (y + j) / 2, (w - i * 2) / 2, .5); } }
function shadeZ(g, col, x, y, w, h, r, line) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (line) rrz(g, dark(col, .8), x - .5, y - .5, w + 1, h + 1, r + .5); const a = Math.max(2, w * .16), b = Math.max(2, h * .14);
  rrz(g, dark(col, .4), x, y, w, h, r); rrz(g, dark(col, .22), x, y, w - a * .45, h - b * .45, r); rrz(g, col, x, y, w - a, h - b, r); if (w > 5 && h > 4) { /* matt: weicher Verlauf statt Glanzstreifen */ rrz(g, dark(col, .1), x + w * .45, y + .5, w * .36, h - b - .5, r * .6); rrz(g, dark(col, .16), x + .5, y + h * .62, w - a - .5, h * .26, r * .6); rrz(g, light(col, .07), x + .5, y + .5, (w - a) * .34, (h - b) * .5, r); }
}
function ovalZ(g, col, cx, cy, rx, ry) { g.fillStyle = col; const RX = rx * 2, RY = ry * 2, X = Math.round(cx * 2), Y = Math.round(cy * 2); for (let y = -Math.ceil(RY); y <= RY; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (y / (RY + .4)) ** 2)) * RX); if (w > 0) g.fillRect((X - w) / 2, (Y + y) / 2, w, .5); } }
/* kleine Dinge, für die vorher kein Platz war: Falten, Knöpfe, Nähte, Augenlicht */
function figFine(o, R, RH, side, back, bl) {
  const q = 'rgba(12,7,6,.3)', l = 'rgba(255,236,200,.22)'; if (!o.dress) { if (!back && !side) { for (let i = 0; i < 3; i++) R(o.coat || o.vest ? '#c8a860' : q, -.5, -23 + i * 3.4, 1, 1, .5); R(q, -4, -16, 3, .5); R(q, 2, -18, 3, .5); } R(q, side ? -5 : -9, -15, 4, .5); R(l, side ? -6 : -9, -25, 5, .5); } else for (let i = -2; i < 3; i++) R(i % 2 ? l : q, i * 3.4, -12, .5, 13);
  if (o.poncho) for (let i = -3; i < 4; i++) R(q, i * 3.6, -14, .5, 3); if (back || o.skull || o.sack || o.hood || o.bald === 2) return;
  const e = side ? 5 : 0; if (!o.fem && !o.dress && !o.bald) { RH('rgba(16,10,8,.34)', -12 + e, -33, 24, 3, 1); RH('rgba(16,10,8,.4)', -9 + e, -41, 7, 2); RH('rgba(16,10,8,.4)', 3 + e, -41, 7, 2); } if (!o.mask) { RH('rgba(60,20,10,.28)', 0 + e, -36, 1.5, 3, .5); RH('rgba(255,230,200,.3)', -1 + e, -37, 1, 3, .5); }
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
  const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), a = im.data, n = w * h, M = new Uint8Array(n), q = kind === 1 ? .5 : 1;
  /* 0 leer, 1 Kontur, 2 Fläche */
  for (let i = 0; i < n; i++) { const j = i * 4; if (a[j + 3] > 60) M[i] = a[j] + a[j + 1] + a[j + 2] < 48 ? 1 : 2; }
  const up = kind === 3; if (up) { /* hochgerechnete Bilder haben vier Punkte breite Konturen, zwei davon fallen weg */ for (let k = 0; k < 2; k++) { const Q = M.slice(), e = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : Q[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (Q[i] === 1 && !(e(x - 1, y) && e(x + 1, y) && e(x, y - 1) && e(x, y + 1))) { M[i] = 0; a[i * 4 + 3] = 0; } } } kind = 0; }
  const old = up && w > 150 && h > 150, s = new Uint8ClampedArray(a), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : M[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, m = M[i]; if (!m) continue; const j = i * 4;
    if (m === 1) { /* Kontur innen in der Farbe der Fläche, außen bleibt sie dunkel */
      const k = at(x + 1, y) === 2 ? j + 4 : at(x, y + 1) === 2 ? j + w * 4 : at(x - 1, y) === 2 ? j - 4 : at(x, y - 1) === 2 ? j - w * 4 : -1; if (k >= 0) { a[j] = s[k] * .34 + 6; a[j + 1] = s[k + 1] * .32 + 4; a[j + 2] = s[k + 2] * .34 + 5; } continue;
    }
    let v = 1; if (at(x, y - 1) < 2) v += .2; else if (at(x, y - 2) < 2) v += .11; else if (at(x, y - 3) < 2) v += .05; if (at(x - 1, y) < 2) v += .07; if (at(x, y + 1) < 2) v -= .22; else if (at(x, y + 2) < 2) v -= .13; else if (at(x, y + 3) < 2) v -= .06; if (at(x + 1, y) < 2) v -= .13; else if (at(x + 2, y) < 2) v -= .06;
    /* harte Farbstufen bekommen einen Übergang */
    const L = s[j] * 3 + s[j + 1] * 6 + s[j + 2]; if (y > 1 && y < h - 2 && x > 1 && x < w - 2) for (const k of [j - 4, j + 4, j - w * 4, j + w * 4]) { const d = s[k] * 3 + s[k + 1] * 6 + s[k + 2] - L; if (d && d < 420 && d > -420 && s[k + 3] > 60) { a[j] += (s[k] - s[j]) * .13; a[j + 1] += (s[k + 1] - s[j + 1]) * .13; a[j + 2] += (s[k + 2] - s[j + 2]) * .13; } }
    const o = (y & DM) * DN + (x & DM); v += ((SOFTN[o] - 128) * .0011 + (GRAIN[kind === 2 ? ((y >> 1) & DM) * DN + (x & DM) : o] - 128) * (kind === 2 ? .00075 : .00042)) * q + .05 - y / h * (kind ? 0 : .11);
    if (old) { /* Verwittert: Regenspuren von oben, Flecken, Schmutz am Boden */ const st = (SOFTN[((y >> 4) + 40 & DM) * DN + ((x * 1.7 | 0) & DM)] - 128) * .7, fl = SOFTN[((y + 300) & DM) * DN + ((x + 90) & DM)] - 128, bo = Math.max(0, (y / h - .8) * 5); v *= 1 - Math.max(0, st) * .0045 - Math.max(0, fl - 8) * .0045 - bo * .3; const gr = (a[j] * .32 + a[j + 1] * .55 + a[j + 2] * .13), q0 = Math.min(.42, Math.max(0, st) * .009 + bo * .2); a[j] += (gr * 1.06 - a[j]) * q0; a[j + 1] += (gr * .98 - a[j + 1]) * q0; a[j + 2] += (gr * .88 - a[j + 2]) * q0; }
    a[j] *= v; a[j + 1] *= v; a[j + 2] *= v;
  }
  g.putImageData(im, 0, 0); return c;
}
/* vierfache Fassung. Je Bild am Schirm ist nur ein kleines Zeitbudget frei, bis dahin steht die doppelte Fassung da */
let uhMs = 0; function uh(s, now) {
  if (s.raw) return s; if (s._u) return s._u; if (!now && uhMs > 5) return hdOf(s); const t = performance.now(); let u; if (!now && s.job) { const it = s._j || (s._j = s.job()); let r; do r = it.next(); while (!r.done && performance.now() - t + uhMs < 5); if (!r.done) { uhMs += performance.now() - t; return hdOf(s); } u = r.value; s._j = null; } else u = s.lz ? s.uhd : s.mk ? s.mk() : fine(up2(hdOf(s)), 3); if (!u.raw) { const [c, g] = cvp(u.width, u.height); g.drawImage(u, 0, 0); u = c; } u.q = 4; s._u = u; uhMs += performance.now() - t; return u;
}
/* Boden in Kacheln von 128 Einheiten, aus der doppelten Fassung gerechnet und mit Halmen, Kieseln und Rissen versehen */
const TU = 128; let TLIVE = [], [TB, tb] = cv(TU * 2 + 4, TU * 2 + 4);
function tile(q, tx, ty) {
  const N = TU * 2 + 4, W4 = TU * 4; tb.clearRect(0, 0, N, N); tb.drawImage(q, tx * TU * 2 - 2, ty * TU * 2 - 2, N, N, 0, 0, N, N); /* Ränder der Bodenbilder fortsetzen, sonst entsteht dort eine dunkle Naht */ if (!tx || !ty || (tx + 1) * TU * 2 + 2 > q.width || (ty + 1) * TU * 2 + 2 > q.height) { tb.globalCompositeOperation = 'destination-over'; for (const [u, v] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) tb.drawImage(q, tx * TU * 2 - 2 + u, ty * TU * 2 - 2 + v, N, N, 0, 0, N, N); tb.globalCompositeOperation = 'source-over'; } const S2 = scale2(new Uint32Array(tb.getImageData(0, 0, N, N).data.buffer), N, N), M = N * 2, [c, g] = cvp(W4, W4), im = g.createImageData(W4, W4), a = im.data, b = new Uint8Array(S2.buffer), ox = tx * W4, oy = ty * W4;
  for (let y = 0; y < W4; y++) for (let x = 0; x < W4; x++) {
    const i = ((y + 4) * M + x + 4) * 4, j = (y * W4 + x) * 4, A = b[i + 3]; if (!A) continue; const u = i - 8, v = i + 8, k = i - M * 8, l = i + M * 8; let r = b[i] * .4 + (b[u] + b[v] + b[k] + b[l]) * .15, e = b[i + 1] * .4 + (b[u + 1] + b[v + 1] + b[k + 1] + b[l + 1]) * .15, f = b[i + 2] * .4 + (b[u + 2] + b[v + 2] + b[k + 2] + b[l + 2]) * .15;
    const o = ((y + oy) & DM) * DN + ((x + ox) & DM), lum = r + e + f, soft = SOFTN[o] - 128, gr = GRAIN[o] - 128; let d; if (f > r + 6 && lum < 330) d = soft * .0011; else if (lum > 560) d = soft * .0008 + gr * .0002; else if (e > r * .94) d = (GRASS[o] - 128) * .0062 + soft * .0016; else d = (SAND[o] - 128) * .0042 + soft * .0019 + gr * .00042;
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

/* ---------- Rauhe Natur: krumme Stämme, löchrige Kronen, kantiger Fels ---------- */
function wildTree(g, v) {
  const r = rng(60 + v * 7), K = [], limb = (x, y, a, n, w, d) => { let X = x, Y = y; const S = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .42; X += Math.cos(a) * 4; Y += Math.sin(a) * 4; S.push([X, Y, w * (1 - i / n * .62)]); }
    for (const [o, c, f] of [[0, '#1d1613', 1.25], [0, '#40332a', 1], [-.24, '#5e4c3c', .42]]) { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 1; i < S.length; i++) { g.lineWidth = Math.max(.8, S[i][2] * f); g.beginPath(); g.moveTo(S[i - 1][0] + o * S[i][2], S[i - 1][1]); g.lineTo(S[i][0] + o * S[i][2], S[i][1]); g.stroke(); } }
    if (d) for (let i = 0; i < 2 + (d > 1 ? 1 : 0); i++) limb(X, Y, a + (i - (d > 1 ? 1 : .5)) * (.75 + r() * .35), n * (.5 + r() * .25) | 0, w * .55, d - 1); else K.push([X, Y, 10]); }, fit = q => { const m = q[2] * 1.25 + 3; q[0] = Math.max(m, Math.min(120 - m, q[0])); q[1] = Math.max(q[2] + 3, q[1]); return q; };
  for (const [x, w] of [[46, 5], [70, 5], [56, 4]]) { g.strokeStyle = '#1d1613'; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(59, 140); g.quadraticCurveTo(x, 148, x - (59 - x) * .5, 151); g.stroke(); }
  limb(59, 149, -1.57 + (v - 1) * .1, 17, 11, 2); for (let i = 0; i < 40; i++) { g.fillStyle = r() < .5 ? 'rgba(14,9,8,.5)' : 'rgba(140,116,90,.2)'; g.fillRect(54 + r() * 9, 96 + r() * 50, .8, 2 + r() * 6); }
  /* Laub in Büscheln, dazwischen bleibt Luft */
  for (const [x, y, q] of [[34, 62, 20], [86, 58, 20], [60, 42, 24], [44, 34, 17], [78, 34, 17], [60, 22, 15], [24, 76, 13], [96, 74, 12]]) K.push([x + (r() - .5) * 13, y + (r() - .5) * 11, q * (.8 + r() * .3)]); const L = [];
  for (const [kx, ky, kr] of K.map(fit)) { const n = kr * kr * .62 | 0; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * kr * (.82 + Math.sin(a * 3 + kx) * .2), x = kx + Math.cos(a) * d * 1.12, y = ky + Math.sin(a) * d * .8, l = .46 - Math.cos(a) * d / kr * .2 - Math.sin(a) * d / kr * .4 - (y - 60) * .0022 + (r() - .5) * .34; L.push([l, x, y, r() * 3.14, 1.5 + r() * 1.9]); } }
  L.sort((a, b) => a[0] - b[0]); for (const [l, x, y, a, z] of L) { g.fillStyle = LEAF[l < .22 ? 0 : l < .5 ? 1 : l < .8 ? 2 : 3]; g.beginPath(); g.ellipse(x, y, z, z * .5, a, 0, 7); g.fill(); }
}
function crag(g, x, y, a, b, sd, C = ['#352e2c', '#4b433e', '#645950', '#857767']) {
  const r = rng(sd * 13), n = 9, p = []; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + (r() - .5) * .3, q = .84 + r() * .26; p.push([x + Math.cos(t) * a * q, y + Math.sin(t) * b * q]); } const poly = (L, c) => { g.fillStyle = c; g.beginPath(); L.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); }, m = [x - a * .12, y - b * .22], m2 = [x + a * .22, y + b * .12];
  poly(p, '#2c2726'); for (let i = 0; i < n; i++) { const u = p[i], w = p[(i + 1) % n], cx = (u[0] + w[0]) / 2 - x, cy = (u[1] + w[1]) / 2 - y, l = .42 - cx / a * .26 - cy / b * .36 + (r() - .5) * .16; poly([u, w, i % 2 ? m : m2], C[Math.max(0, Math.min(3, l * 4 | 0))]); }
  g.strokeStyle = 'rgba(16,11,10,.7)'; g.lineWidth = .8; for (let i = 0; i < 3; i++) { let X = x + (r() - .6) * a, Y = y - b * .5 + r() * b * .5; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 4; j++) g.lineTo(X += (r() - .35) * 5, Y += r() * 4); g.stroke(); }
}

/* Laub aus einzelnen Blättern statt glatter Kugeln. L: Mitte und Halbmesser, C: vier Farben von dunkel nach hell */
function leafy(g, L, C, sd = 1, z0 = 1.3) {
  const r = rng(sd * 17 + 3), A = []; for (const [x, y, a, b] of L) { ctxOval(g, C[0], x, y, a * .8, b * .8); const n = a * b * .8 | 0; for (let i = 0; i < n; i++) { const t = r() * 6.283, d = Math.sqrt(r()) * (.94 + r() * .16), u = Math.cos(t) * d, v = Math.sin(t) * d; A.push([.46 - u * .2 - v * .38 + (r() - .5) * .36, x + u * a, y + v * b, r() * 3.14, z0 + r() * 1.5]); } }
  A.sort((a, b) => a[0] - b[0]); for (const [l, x, y, a, z] of A) { g.fillStyle = C[l < .24 ? 0 : l < .52 ? 1 : l < .8 ? 2 : 3]; g.beginPath(); g.ellipse(x, y, z, z * .52, a, 0, 7); g.fill(); }
}
function ctxOval(g, c, x, y, a, b) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
const ramp4 = c => [dark(c, .66), dark(c, .38), c, light(c, .2)];
