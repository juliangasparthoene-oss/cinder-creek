'use strict';
/* Kampfgefühl: Kopfschuss, schnelles Nachladen, Ausweichen, Taumeln, Ausfallschritt, Tritt, neue Gegner. Dazu Heilung auf Zeit und der Lagerschuppen */

/* ---------- Zeit: kurzes Stocken bei Treffern, Zeitlupe nach perfektem Ausweichen ---------- */
const FT = { stop: 0, slow: 0, dg: 0, kick: 0, steal: 0 };
function fightTime(rdt) {
  for (const k of ['dg', 'kick', 'steal']) FT[k] = Math.max(0, FT[k] - rdt); p.focus = Math.max(0, (p.focus || 0) - rdt);
  if (S.mig17 && mode === 'play') boxMigrate();
  if (mode === 'play' && !S.pro && S.hp > 0 && S.hp < S.max && sk('rast') && time - (p.hitAt || -99) > 8) S.hp = Math.min(S.max, S.hp + rdt * .5 * sk('rast'));
  if (touch.on && FT.kick <= 0 && p.roll <= 0) { const L = HL ? HL.foes : foes; if (L.some(f => !f.dead && !f.fade && !f.wild && (f.ag || HL) && dist(f, p) < 19 && (f.wind > 0 || f.k === 'schild' || HL && f.k !== 'boss'))) kick(); }
  if (FT.stop > 0) { FT.stop -= rdt; return .06; } if (FT.slow > 0) { FT.slow -= rdt; return .38; } return 1;
}
function dodged() { if (FT.dg > 0) return; FT.dg = 1.1; FT.slow = .55; p.focus = 2.4; if (mode === 'play') S.eye = Math.min(100, S.eye + 8); say('AUSGEWICHEN', p.x, p.y - 46, '#a8d8e8'); sfx('eye'); }
const hDg = s => { if (p.roll > 0 && !s.dg) { s.dg = 1; dodged(); } return false; };

/* ---------- Treffer ---------- */
function hitMul(f, w, a) {
  let m = 1; w.big = 0; if (w.hd) { m *= 1.75; w.big = 1; if (!(f.hdT > time)) { f.hdT = time + .4; say('KOPFSCHUSS', f.x, f.y - 50, '#ff9a3a'); } }
  if (w.perf) m *= 1.25; if (p.focus > 0) { m *= 1.4; w.big = 1; } if (f.ld > 0 || f.open > 0) m *= 1.2; return m;
}
const HEAVY = f => f.k === 'boss' || f.k === 'capt' || f.k === 'grizz' || f.k === 'gat' || f.k === 'moer' || f.k === 'thorne' || f.k === 'pell' || f.kg || f.mine && FOE[f.k].boss;
function hitFeel(f, d, w) {
  FT.stop = Math.max(FT.stop, f.hp <= 0 ? .055 : w.big ? .045 : .018); if (w.saug && FT.steal <= 0) { FT.steal = .35; healMe(1.5); }
  if (HEAVY(f) || f.wild || f.hp <= 0) return; f.po = (f.po || 0) + d; if (f.po > f.max * .42) { f.po = 0; f.stun = Math.max(f.stun || 0, .4); f.aim = 0; f.wind = 0; f.lg = 0; f.cd = Math.max(f.cd, .5); }
}
function healMe(n, txt) { if (S.hp <= 0 || S.hp >= S.max) return; S.hp = Math.min(S.max, S.hp + n); if (txt) say('+' + Math.round(n), p.x, p.y - 44, '#d86a6a'); }
function lifeSteal() { const n = sk('vamp'); if (n && !S.pro) healMe(S.max * .03 * n, 1); }
function hellHeal(n, quiet) { if (HL.hp >= HL.max || HL.hp <= 0) return; HL.hp = Math.min(HL.max, HL.hp + n); if (!quiet || n >= 2) say('+' + Math.round(n), p.x, p.y - 44, '#d86a6a'); }

/* ---------- Gegner ---------- */
const aimers = () => foes.reduce((n, f) => n + (!f.dead && f.aim > 0 && !f.tb ? 1 : 0), 0);
/* Nahkämpfer holen sichtbar aus und stoßen dann vor. Beides lässt sich unterbrechen oder umgehen */
function foeWind(f, D, dt, d, a) {
  if (f.open > 0) f.open -= dt; if (f.k === 'schild') { const q = Math.atan2(Math.sin(a - (f.sa ?? a)), Math.cos(a - (f.sa ?? a))); f.sa = (f.sa ?? a) + clamp(q, -1.9 * dt, 1.9 * dt); }
  if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.lg = .17; f.lh = 0; sfx('swing'); } return true; }
  if (f.lg > 0) { f.lg -= dt; moveEnt(f, Math.cos(f.aa) * 175 * dt, Math.sin(f.aa) * 175 * dt, 'e'); if (!f.lh && d < 14) { f.lh = 1; p.roll > 0 ? dodged() : hurtMe(D.dmg, f.aa); } return f.lg > 0; }
  return false;
}
/* Schützen müssen nachladen. Dann weichen sie zurück und sind verwundbar */
function foeLoad(f, dt, d, a, D) {
  if (f.ld > 0) { f.ld -= dt; if (d < 150) step(f, a + Math.PI, D.sp * .55, dt); return true; }
  if (f.k !== 'boss' && !HEAVY(f) && (f.sh || 0) >= (f.k === 'rifle' ? 3 : 4)) { f.sh = 0; f.ld = isHard() ? 1.3 : 1.8; say('MAGAZIN LEER', f.x, f.y - 48, '#cfc6a8'); sfx('load'); return true; } return false;
}
function shieldStop(f, s) {
  if (f.k !== 'schild' && !f.plate || f.open > 0 || f.stun > 0 || f.lg > 0) return false; const q = Math.atan2(-s.vy, -s.vx) - (f.sa ?? 0); if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > 1.05) return false;
  puff(s.x, s.y, '#e8c878', 4); sfx('clink'); f.ag = 1; f.shp = (f.shp ?? 110) - s.dmg; if (f.shp <= 0) { f.open = 1e9; say(f.plate ? 'PLATTE ZERBROCHEN' : 'SCHILD ZERBROCHEN', f.x, f.y - 48, '#ffc24a'); sfx('break'); puff(f.x, f.y - 14, '#6a4a34', 12); } return true;
}
function kick() {
  if (FT.kick > 0 || p.roll > 0 || p.ride || !['play', 'hell'].includes(mode) || ZG) return; FT.kick = .9; const a = HL ? hAim() : aimAngle(), L = HL ? HL.foes : foes; let n = 0; faceTo(Math.cos(a), Math.sin(a)); sfx('swingb');
  for (let i = 0; i < 5; i++) parts.push({ x: p.x + Math.cos(a) * 12, y: p.y - 4 + Math.sin(a) * 10, vx: Math.cos(a) * rand(20, 60), vy: Math.sin(a) * 30 + rand(-24, 0), l: rand(.2, .45), c: 'rgba(200,180,150,.7)', s: 2 });
  for (const f of L.slice()) { if (f.dead || f.fade) continue; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy); if (d > 27 || d > 10 && !inArc(dx, dy, a, 2)) continue; const b = Math.atan2(dy, dx); n++;
    if (HL) { if (f.k !== 'boss') { f.aim = 0; f.cd = Math.max(f.cd || 0, .7); } hHit(f, 6 + HL.depth, b, f.k === 'boss' ? 0 : 20); continue; }
    if (f.plate) f.open = Math.max(f.open || 0, 2.6); if (!HEAVY(f)) { f.aim = 0; f.wind = 0; f.lg = 0; f.stun = Math.max(f.stun || 0, .7); if (f.k === 'schild') f.open = Math.max(f.open || 0, 2.6); for (let i = 0; i < 6; i++) moveEnt(f, Math.cos(b) * 4, Math.sin(b) * 4, 'e'); }
    hurtFoe(f, 6, b, 0, null); }
  if (n) { shake = Math.max(shake, 3); FT.stop = .04; sfx('thump'); }
}
/* Anzeichen am Gegner: Ausholen, Nachladen, Schild, Dynamit */
function foeExtra(f) {
  const D = FOE[f.k]; if (f.k === 'schild' && !(f.open > 5)) { const o = f.open > 0 || f.stun > 0, q = f.sa ?? 0, x = f.x + Math.cos(q) * 7, y = f.y - (o ? 7 : 14) + Math.sin(q) * 4; ctx.save(); ctx.translate(hr(x), hr(y)); ctx.scale(.45 + .55 * Math.abs(Math.sin(q)) + (Math.abs(Math.cos(q)) > .8 ? .1 : 0), 1); P(ctx, OUT, -8, -10, 16, 21); for (let i = 0; i < 4; i++) P(ctx, i % 2 ? '#6a4a34' : '#7c583e', -7 + i * 3.5, -9, 3, 19); P(ctx, '#8a8c90', -7, -6, 14, 2); P(ctx, '#8a8c90', -7, 5, 14, 2); if ((f.shp ?? 110) < 60) { P(ctx, OUT, -3, -4, 1, 8); P(ctx, OUT, 2, 0, 1, 7); } ctx.restore(); }
  if (f.k === 'dyna' && f.dy < .5) { P(ctx, '#b8322a', f.x + 5 * (f.fx || 1), f.y - 27, 3, 7); P(ctx, '#ffd35a', f.x + 5 * (f.fx || 1) + 1, f.y - 30, 2, 2); }
  if (f.wind > 0) { ctx.strokeStyle = 'rgba(230,90,60,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(f.x, f.y - 2, 13, f.aa - .6, f.aa + .6); ctx.stroke(); P(ctx, '#ff7a4a', f.x - 1, f.y - 46, 3, 5); P(ctx, '#ff7a4a', f.x - 1, f.y - 40, 3, 2); }
  if (f.ld > 0) { P(ctx, OUT, f.x - 7, f.y - 45, 14, 4); P(ctx, '#cfc6a8', f.x - 6, f.y - 44, 12 * (1 - f.ld / 1.8), 2); }
  if (D.gun && f.aim > 0 && f.k !== 'rifle' && !f.tb) { ctx.strokeStyle = 'rgba(220,90,70,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(f.aa) * 14, f.y - 16 + Math.sin(f.aa) * 14); ctx.lineTo(f.x + Math.cos(f.aa) * 80, f.y - 16 + Math.sin(f.aa) * 80); ctx.stroke(); }
  if (f.stun > 0 && !f.wild) for (let i = 0; i < 3; i++) P(ctx, '#ffe29a', f.x + Math.cos(time * 7 + i * 2.1) * 7, f.y - 41 + Math.sin(time * 7 + i * 2.1) * 2, 1.5, 1.5);
}

/* ---------- Schnelles Nachladen: im hellen Feld noch einmal drücken ---------- */
const SNAP = { z: .5, w: .2, s: 0 };
function snapNew() { SNAP.z = rand(.4, .62); SNAP.s = 0; p.perf = 0; }
function snapLoad(one) {
  if (one || SNAP.s || p.load <= 0) return; const t = 1 - p.load / p.loadM; if (t < .12) return; if (t >= SNAP.z && t <= SNAP.z + SNAP.w) { SNAP.s = 1; p.load = .02; p.perf = HL ? hMag(hGun()) : armS(held()).mag; say('SCHNELL GELADEN', p.x, p.y - 48, '#ffe29a'); sfx('lever'); }
  else { SNAP.s = 2; p.load += .3; p.loadM += .3; sfx('miss'); }
}
function snapDraw(y) { if (!HL && held() && ARM[held().k].one) return; if (SNAP.s === 0) P(ctx, 'rgba(255,250,230,.95)', p.x - 10 + 20 * SNAP.z, y - 1, 20 * SNAP.w, 5); else if (SNAP.s === 2) P(ctx, '#c23b45', p.x - 10, y + 4, 20, 1); if (SNAP.s === 0) { const t = 1 - p.load / p.loadM; P(ctx, '#7a1a16', p.x - 10 + 20 * t, y - 2, 1, 7); } }

/* ---------- Ställe: Stücke pro Spieltag. Stufe 1 gibt je Tier genau eins ---------- */
function stallDay(b) { const A = stallAll(b), s = A.reduce((a, x) => a + yieldOf(x), 0) * mood(A); return s * (1 + (b.l - 1) * .5) * seaHerd() * (b.t === 'coop' ? 1 : (isFed(b) ? 1 : .5) * (1 + .15 * sk('leit'))) * (1 + petHome('sala') * .15) * (gift('sala') ? 1.08 : 1); }

/* ---------- Lagerschuppen ---------- */
const sheds = () => S.blds.filter(b => b.t === 'store' && b.hp > 0), boxCap = () => sheds().reduce((a, b) => a + 150 * b.l, 0), boxLoad = () => Object.values(S.box).reduce((a, b) => a + b, 0) + S.marke.reduce((a, m) => a + (m.b || 0), 0), boxFree = () => Math.max(0, boxCap() - boxLoad());
const onFarm = () => !HL && !MN && !ZG && !S.pro && sheds().some(b => Math.hypot(b.x * T - p.x, b.y * T - p.y) < 420), roomFor = () => Math.max(0, capMax() - load()) + (onFarm() ? boxFree() : 0);
function boxPut(g, n, q = 1) { S.box[g] = (S.box[g] || 0) + n; if (q > 1) { const s = S.boxs[g] = S.boxs[g] || [0, 0]; s[q - 2] += n; } }
function homeBox(g, n, q = 1, far) { if (!S.box || !far && !onFarm()) return 0; const m = Math.min(n, boxFree()); if (m > 0) boxPut(g, m, q); return Math.max(0, m); }
function boxIn(g, n) { n = Math.min(n, S.inv[g] || 0, boxFree()); if (n <= 0) return 0; let r = n; for (const q of [1, 2, 3]) { const have = isHunt(g) ? stars(g)[q] : q === 1 ? S.inv[g] : 0, m = Math.min(r, have); if (m > 0) { if (isHunt(g)) starTake(g, q, m); else S.inv[g] -= m; boxPut(g, m, q); r -= m; } } return n; }
function boxOut(g, n) { n = Math.min(n, S.box[g] || 0, Math.max(0, capMax() - load())); if (n <= 0) return 0; const s = S.boxs[g] || [0, 0]; if (isHunt(g)) stars(g); let r = n; for (const q of [3, 2, 1]) { const have = q > 1 ? s[q - 2] : S.box[g], m = Math.min(r, have); if (m > 0) { S.box[g] -= m; S.inv[g] = (S.inv[g] || 0) + m; if (q > 1) { s[q - 2] -= m; (S.star[g] = S.star[g] || [0, 0])[q - 2] += m; } r -= m; } } return n; }
const brIn = (m, n) => { n = Math.min(n, m.c, boxFree()); m.c -= n; m.b = (m.b || 0) + n; }, brOut = (m, n) => { n = Math.min(n, m.b || 0, Math.max(0, capMax() - load())); m.b -= n; m.c += n; };
/* Ältere Spielstände: Was nicht mehr in die Tasche passt, wandert in den Schuppen */
function boxMigrate() { delete S.mig17; if (!sheds().length) return; let u = load() - capMax(); for (const g of Object.keys(S.inv).sort((a, b) => S.inv[b] - S.inv[a])) { if (u <= 0) break; u -= boxIn(g, u); } for (const m of S.marke) if (u > 0) { const c = m.c; brIn(m, u); u -= c - m.c; } save(true); }
let boxN = 1;
function boxRows() {
  const G = Object.keys(GOODS), tile = (g, n, act) => `<button data-act="${act}:${g}" aria-label="${GOODS[g][0]}, ${n} Stück" title="${GOODS[g][0]}">${icon(g, 32)}<em>${n}</em></button>`, br = (m, n, act) => `<button data-act="${act}:${m.i}" title="${esc(m.n)}" aria-label="${esc(m.n)}, ${n} Stück">${icon(brandIcon(m), 32)}<em>${n}</em></button>`;
  const L = G.filter(g => S.inv[g] > 0).map(g => tile(g, S.inv[g], 'boxin')).concat(S.marke.filter(m => m.c > 0).map(m => br(m, m.c, 'brin'))), R = G.filter(g => S.box[g] > 0).map(g => tile(g, S.box[g], 'boxout')).concat(S.marke.filter(m => m.b > 0).map(m => br(m, m.b, 'brout')));
  return `<p class="note">Tippe auf eine Ware, um sie umzulagern. Ernte und Stallwaren landen hier, wenn deine Tasche voll ist.</p><div class="btns">${[1, 10, 999].map(n => btn('boxn:' + n, n > 99 ? 'Alles' : n + ' Stück', true, boxN === n ? 'on' : '')).join('')}${btn('boxall', 'Alles einlagern', L.length > 0 && boxFree() > 0, 'main')}</div><div class="boxg"><div><h3>Tasche ${load()} von ${capMax()}</h3><div class="slots">${L.join('')}${'<i></i>'.repeat(Math.max(0, 12 - L.length))}</div></div><div><h3>Schuppen ${boxLoad()} von ${boxCap()}</h3><div class="slots">${R.join('')}${'<i></i>'.repeat(Math.max(0, 12 - R.length))}</div></div></div>`;
}
const boxDo = fn => v => { const y = $('body').scrollTop; fn(v); sfx('pick'); save(true); hud(true); panel && panel(); $('body').scrollTop = y; }, mk = i => S.marke.find(m => m.i === +i);
Object.assign(ACT, { boxn: boxDo(n => boxN = +n), boxin: boxDo(g => boxIn(g, boxN)), boxout: boxDo(g => { if (!boxOut(g, boxN)) toast('Deine Tasche ist voll.'); }), brin: boxDo(i => brIn(mk(i), boxN)), brout: boxDo(i => brOut(mk(i), boxN)), boxall: boxDo(() => { for (const g in S.inv) if (!(g === S.fk)) boxIn(g, 9999); for (const m of S.marke) brIn(m, 9999); }) });
