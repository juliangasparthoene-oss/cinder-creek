'use strict';
/* Bewegung: Zwischenbilder, Atmen, Rückstoß, Rolle, Stürze, Wind und Feuer. Lädt vor allen Bildern */
/* Zwischenbild zu einer Liste mit vier Stufen, i darf gebrochen sein. tri: auf und ab zwischen 0 und 1 */
const lp4 = (a, i) => { const k = Math.floor(i) % 4, u = i % 1; return a[k] + (a[(k + 1) % 4] - a[k]) * u; };
const tri = v => 1 - Math.abs((v % 2 + 2) % 2 - 1);
/* Bild aus einem Blatt, v zählt weiter in Viertelschritten */
const fr4 = (s, v) => { const n = s.fn || 4; return (Math.floor(v * n / 4) % n + n) % n * s.fw; };
/* Bossblätter: gleiche Geschwindigkeit wie früher, doppelt so viele Bilder */
const frB = (s, f) => Math.floor(f.f * .7 * (s.fk || 1)) % s.fn * s.fw;

/* ---------- Menschen ---------- */
/* e.f läuft beim Gehen weiter. Bleibt der Wert stehen, atmet die Figur */
function walking(e) { if (!(e.f > 0)) return false; if (e.f !== e._f) { e._f = e.f; e._ft = time; return true; } return !(time - e._ft > .13); }
const idleF = (x, y) => { const h = Math.abs(x * .137 + y * .071); if ((time + h * 3) % 3.9 < .12) return 6; return Math.floor((time * .4 + h) % 1 * 6); };
/* Höhe, um die Oberkörper und Waffe beim Gehen und Atmen schwanken */
const carry = () => calm ? 0 : p.moving ? -Math.abs(Math.sin(p.walk * 1.7 / 8 * 6.283)) * 1.1 : -(.5 - .5 * Math.cos(time * 2.5)) * .6;
/* Rückstoß: hart nach hinten, weich zurück */
function recoil(k = 1) { if (!p.cdM || p.cd <= 0 || p.load > 0) return 0; const t = p.cdM - p.cd; return t < 0 ? 0 : clamp(2.2 + k * .55, 2.4, 7) * Math.exp(-t * 15); }
function fKick(f) { if (f.aim > 0) f._am = 1; else if (f._am) { f._am = 0; f._kt = time; } const t = time - f._kt; return t >= 0 && t < .4 ? 4.5 * Math.exp(-t * 12) : 0; }

/* ---------- Held ---------- */
let leanV = 0, rollEnd = -9;
function heroPose() { const L = calm || !p.moving || p.roll > 0 ? 0 : (p.sprint ? .15 : .05) * (p.dir === 2 ? 1 : p.mx || 0) * (p.dir === 2 ? 1 : .8); leanV += (L - leanV) * .16; const t = (time - rollEnd) / .16, sq = t >= 0 && t < 1 ? Math.sin((1 - t) * 3.14) * .16 : 0; return { d: p.dir, f: p.moving ? p.walk : 0, fx: p.fx, lean: leanV, sq }; }
/* Rolle: Schwung holen, überschlagen, mit Nachbildern */
function heroRoll() {
  const u = clamp(1 - p.roll / .26, 0, 1), e = u * u * (3 - 2 * u), m = p.rx < 0 || !p.rx && p.fx < 0 ? -1 : 1, hop = Math.sin(u * 3.14) * 5; rollEnd = time; shadow(p.x, p.y, 13 - hop * .5);
  for (const [b, a] of calm ? [[0, 1]] : [[15, .16], [8, .32], [0, 1]]) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(hr(p.x - p.rx * b), hr(p.y - 13 - hop - p.ry * b)); ctx.rotate((e - b * .012) * 6.283 * m); ctx.scale(.96, .78); ctx.drawImage(HERO, 0, p.dir * HERO.fh, HERO.fw, HERO.fh, -14, -20, HERO.fw, HERO.fh); ctx.restore(); }
}
/* 0 bis 1 mit kleinem Aufprall */
const tumble = t => t >= 1 ? 1 : t < .72 ? (t / .72) ** 2 : 1 - Math.sin((t - .72) / .28 * 3.14) * .09;
function heroFall() { if (!p.fT || p.fT > time) p.fT = time; const q = tumble((time - p.fT) / .55); shadow(p.x, p.y, 14 + q * 12, 5); ctx.save(); ctx.translate(hr(p.x), hr(p.y - 17 * (1 - q))); ctx.rotate(q * Math.PI / 2); ctx.drawImage(HERO, 0, 0, HERO.fw, HERO.fh, -14, -20, HERO.fw, HERO.fh); ctx.restore(); }
/* Getroffen oder unverwundbar: weiches Pulsieren statt Flackern */
const ghostA = () => p.inv > .05 && p.roll <= 0 ? calm ? .7 : .62 + Math.sin(time * 26) * .3 : 1;
/* Essen und Trinken: Hand zum Mund, Bissen für Bissen */
function drawBite() {
  if (!(p.eatT > 0) || p.roll > 0) return; const u = 1 - p.eatT / .55, ic = ICONS[p.eatK] || ICONS.tonic, dr = p.eatK === 'tonic' || p.eatK === 'milch' || p.eatK === 'whiskey', s = dr ? 13 : 13 * (1 - Math.floor(u * 3) * .24), y = p.y - 14 - Math.min(1, u * 3) * 10 - (p.ride ? 14 : 0), x = p.x + p.fx * (p.dir === 2 ? 8 : 3);
  ctx.save(); ctx.translate(hr(x), hr(y)); if (dr) ctx.rotate(-p.fx * Math.min(1, u * 2.4) * 1.1); ctx.drawImage(ic, -s / 2, -s / 2, s, s); ctx.restore(); if (!dr && Math.random() < .3) parts.push({ x, y: y + 2, vx: rand(-14, 14), vy: rand(-10, 0), l: .35, c: '#d8b888', s: 1 });
}
/* Werkzeug: ausholen, durchziehen, leichte Spur */
function drawTool() {
  if (isGun() || !(p.swing > 0) || !owned(toolId())) return; const t = clamp(1 - p.swing / .22, 0, 1), e = 1 - (1 - t) ** 3, id = toolId(), ic = ICONS[id === 'seed' ? S.seed : id], v = [[0, 10], [0, -14], [p.fx * 12, -4]][p.dir], x = p.x + v[0], y = p.y - 13 + v[1]; ctx.save(); ctx.translate(hr(x), hr(y)); if (p.fx < 0) ctx.scale(-1, 1);
  if (id === 'can') ctx.rotate(Math.sin(t * 3.14) * .55); else if (id === 'seed') ctx.translate(e * 4, -Math.sin(t * 3.14) * 5); else { if (!calm) { ctx.globalAlpha = .34 * (1 - t); ctx.strokeStyle = '#f4e6c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-3, 3, 13, -2.3, -2.3 + e * 2.5); ctx.stroke(); ctx.globalAlpha = 1; } ctx.rotate(-1.35 + e * 2.35); }
  ctx.drawImage(ic, -7, -11, 16, 16); ctx.restore();
}

/* ---------- Stürze ---------- */
const age = q => { if (q.a0 === undefined) q.a0 = q.t; return q.a0 - q.t; };
/* Leiche eines Menschen: kippt aus dem Stand zur Seite */
function drawLay(s, x, y, fx, t) { const q = tumble(t / .45); ctx.translate(hr(x), hr(y - 15 * (1 - q))); ctx.rotate(fx * q * Math.PI / 2); ctx.drawImage(s, 0, 0, s.fw || FW, s.fh || FH, -14, -17, s.fw || FW, s.fh || FH); }
/* Gegner in Mine und Unterwelt: stürzen und verglühen */
let fallen = [];
function fallAdd(f, D) { if (f.fade || fallen.length > 24) return; const big = f.k === 'boss' ? BSPR[f.spr] : D && D.big ? BSPR[D.big] : null; fallen.push({ x: f.x, y: f.y - (f.z || 0), fx: f.fx < 0 ? -1 : 1, t: 0, s: big || (D && D.cr ? CRIT[D.cr] : f.k === 'hound' ? HOUND : f.k === 'skull' ? FSKULL : PEOPLE[D && D.spr || f.k]), man: !big && !(D && D.cr) && f.k !== 'hound' && f.k !== 'skull', T: big ? 1.3 : .75 }); }
function drawFallen(push, dt) {
  for (const q of fallen) q.t += dt; fallen = fallen.filter(q => q.t < q.T && q.s);
  for (const q of fallen) push(q.y - 3, () => { const u = q.t / q.T, a = clamp((1 - u) * 2.4, 0, 1), s = q.s; ctx.save(); ctx.globalAlpha = a; if (q.man) drawLay(s, q.x, q.y, q.fx, q.t); else { const w = s.fw || 26, h = s.fh || 18, k = 1 - tumble(Math.min(1, u * 1.5)) * .72; ctx.translate(hr(q.x), hr(q.y)); ctx.scale(q.fx * (1 + (1 - k) * .25), k); ctx.drawImage(s, 0, 0, w, h, -w / 2, -(s.foot || h - 2), w, h); } ctx.restore(); });
}

/* ---------- Teilchen, Wind, Feuer ---------- */
function dPart(q) {
  const a = clamp(q.l * 4.5, 0, 1); ctx.globalAlpha = a; if (q.tr) { haloAt('#ffd890', q.x1, q.y1, 7, .7); ctx.lineCap = 'round'; for (const [c, w] of [['rgba(255,190,90,.35)', 2.4], ['#ffe9a8', .8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x1, q.y1); ctx.stroke(); } ctx.lineCap = 'butt'; ctx.globalAlpha = 1; return; }
  if (q.l0 === undefined) q.l0 = Math.max(q.l, .01); const u = 1 - clamp(q.l / q.l0, 0, 1), k0 = partKind(q.c), k = k0 === 2 && q.l0 > 1.15 && !HL && q.vy > -12 && !q.dust ? 4 : k0, s = q.dust ? q.s : Math.max(.5, q.s * (.5 + a * .5));
  if (HQ < 3) P(ctx, q.c, q.x, q.y, s, s);
  else if (k === 2) { /* Funke: heller Kern mit Schein, zieht einen kurzen Schweif */ haloAt(q.c, q.x, q.y, s * 2.6 + 1.5, .8); ctx.strokeStyle = light(q.c[0] === '#' && q.c.length > 4 ? q.c : '#ffd890', .45); ctx.lineWidth = Math.max(.5, s * .5); ctx.beginPath(); ctx.moveTo(q.x - (q.vx || 0) * .022, q.y - (q.vy || 0) * .022); ctx.lineTo(q.x + .25, q.y); ctx.stroke(); }
  else if (q.dust || k === 3 && s > 1.2) { /* Staub und Rauch: weiche Wolke, die wächst und sich auflöst */ const R = s * (1.5 + u * 2.6); ctx.globalAlpha = a * (1 - u * .55) * .6; ctx.drawImage(puffSpr(q.c), q.x - R, q.y - R, R * 2, R * 2); }
  else if (k === 4) { /* Blatt im Wind: dreht und taumelt */ const w = time * 3 + q.l0 * 40, R = s * 1.1 + .5; ctx.fillStyle = q.c; ctx.beginPath(); ctx.ellipse(q.x, q.y, R * 1.35, Math.max(.3, R * .7 * Math.abs(Math.sin(w))), w * .5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,.3)'; ctx.fillRect(q.x - .5, q.y - .25, 1, .25); }
  else if (k === 1) { const R = s * .6; ctx.fillStyle = q.c; ctx.beginPath(); ctx.ellipse(q.x, q.y, R * (1 + Math.min(1.4, Math.abs(q.vx || 0) * .012)), R, Math.atan2(q.vy || 0, q.vx || 1), 0, 7); ctx.fill(); }
  else { P(ctx, q.c, q.x, q.y, s, s); P(ctx, 'rgba(255,240,210,.25)', q.x, q.y, s, Math.max(.25, s * .3)); }
  ctx.globalAlpha = 1;
}
const wind = x => calm ? 0 : (Math.sin(time * .9 + x * .03) * .013 + Math.sin(time * 2.3 + x * .11) * .006) * (1 + rainK * 1.8);
/* Pflanze, am Fuß verankert. k: wie biegsam sie ist */
function sway(s, x, yb, k = 1, add = 0) { ctx.save(); ctx.translate(hr(x), yb); ctx.transform(1, 0, wind(x) * k + add, 1, 0, 0); ctx.drawImage(s, -(s.width >> 1), -s.height); ctx.restore(); }
/* Flamme aus Zungen, die einzeln züngeln */
function flame(x, y, w, h, C = ['#c8401c', '#f08a30', '#ffdc80']) {
  const t = calm ? 0 : time; haloAt(C[1], x, y - h * .4, h * 1.5 + w * .6, .3 + .05 * Math.sin(t * 13 + x)); C.forEach((c, i) => { const k = 1 - i * .3; ctx.fillStyle = c; ctx.globalAlpha *= i ? 1 : .85; for (let n = -1; n < 2; n++) { const H = h * k * (n ? .66 : 1.08) * (.8 + .2 * Math.sin(t * 11 + n * 2.1 + x + i)), W = w * k * .27, X = x + n * w * .27 * k, a = Math.sin(t * 8 + n * 1.7 + x) * w * .16, b = Math.sin(t * 9.5 + n + x * 2) * w * .12; ctx.beginPath(); ctx.moveTo(X, y); ctx.bezierCurveTo(X - W * 1.5, y - H * .1, X - W * 1.1 + b, y - H * .5, X + a, y - H); ctx.bezierCurveTo(X + W * .7 + b, y - H * .6, X + W * 1.6, y - H * .15, X, y); ctx.fill(); } if (!i) ctx.globalAlpha /= .85; });
  if (HQ > 2 && !calm) for (let n = 0; n < 3; n++) { const u = (t * (.55 + n * .13) + n * .37 + x * .013) % 1; haloAt('#ffb04a', x + Math.sin(t * 3 + n * 2 + u * 5) * w * .4, y - h * (.5 + u * 1.5), 1.6, 1 - u); }
}
