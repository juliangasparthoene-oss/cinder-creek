'use strict';
/* Waffensystem: Waffenarten, Seltenheiten, Eigenschaften, zwei Plätze (klein und groß), Schrank und Funde.
   Eine Waffe im Spielstand: { i: Nummer, k: Art, r: Seltenheit, lv: Stufe, t: [Eigenschaften], m: Schuss im Magazin } */
const RARE = [['Gewöhnlich', '#6b6358', '#d8ccb0', 1], ['Ungewöhnlich', '#44702e', '#9fd070', 1.12], ['Selten', '#2b669e', '#7fc0ff', 1.26], ['Episch', '#74399a', '#d08aff', 1.43], ['Legendär', '#935d0c', '#ffc24a', 1.65], ['Verflucht', '#a83418', '#ff9a3a', 1]];
/* sl Platz (s klein, l groß), dmg Schaden, rate Abstand der Schüsse, load Nachladen, one lädt Patrone für Patrone, act Bewegung nach dem Schuss, c Grundpreis */
const ARM = {
  rev: { n: 'Armeerevolver', leg: 'Letztes Wort', cl: 'Revolver', sl: 's', dmg: 13, mag: 6, rate: .26, load: 1, speed: 300, spread: .05, life: .6, kick: 1.5, snd: 'rev', c: 90, d: 'Ehrlich und zuverlässig.' },
  dbl: { n: 'Doppelspanner', leg: 'Klapperschlange', cl: 'Revolver', sl: 's', dmg: 9.5, mag: 6, rate: .15, load: 1.05, speed: 300, spread: .1, life: .5, kick: 1.2, snd: 'rev', c: 160, d: 'Spannt sich selbst. Sehr schnell, dafür ungenau.' },
  schof: { n: 'Schofield', leg: 'Der Richter', cl: 'Revolver', sl: 's', dmg: 17, mag: 6, rate: .3, load: .62, speed: 320, spread: .035, life: .65, kick: 1.8, snd: 'rev', c: 230, d: 'Kipplauf. Kein Revolver ist schneller nachgeladen.' },
  drag: { n: 'Dragoon', leg: 'Krähes Fluch', cl: 'Revolver', sl: 's', dmg: 34, mag: 6, rate: .52, load: 1.5, speed: 340, spread: .03, life: .75, kick: 3, snd: 'big', c: 340, d: 'Zwei Kilo Eisen. Langsam, aber jeder Treffer sitzt.' },
  sawn: { n: 'Abgesägte Flinte', leg: 'Der kurze Prozess', cl: 'Flinte', sl: 's', dmg: 8, mag: 2, fix: 1, rate: .3, load: 1.2, speed: 260, spread: .42, life: .24, pel: 8, kick: 4, ammo: 'shot', snd: 'shot', c: 210, d: 'Passt unter den Mantel. Nur auf kürzeste Distanz.' },
  shot: { n: 'Doppelflinte', leg: 'Zwillingsdonner', cl: 'Flinte', sl: 'l', dmg: 10, mag: 2, fix: 1, rate: .4, load: 1.2, speed: 280, spread: .27, life: .38, pel: 8, kick: 4, ammo: 'shot', snd: 'shot', c: 220, d: 'Zwei Läufe, zwei Argumente.' },
  pump: { n: 'Spencer-Flinte', leg: 'Hofkehraus', cl: 'Flinte', sl: 'l', dmg: 8, mag: 5, rate: .68, load: .34, one: 1, act: 'pump', speed: 280, spread: .24, life: .38, pel: 8, kick: 3.5, ammo: 'shot', snd: 'shot', c: 480, d: 'Vorderschaftrepetierer. Lädt Patrone für Patrone nach.' },
  ten: { n: 'Gänseflinte', leg: 'Tante Agathe', cl: 'Flinte', sl: 'l', dmg: 14, mag: 1, fix: 1, rate: .3, load: 1.05, speed: 320, spread: .2, life: .5, pel: 13, kick: 6, ammo: 'shot', snd: 'shot', c: 430, d: 'Ein Schuss, dreizehn Schrote, viel Rauch.' },
  carb: { n: 'Karabiner', leg: 'Kurier', cl: 'Gewehr', sl: 'l', dmg: 25, mag: 7, rate: .5, load: 1.3, speed: 420, spread: .03, life: .65, kick: 2, ammo: 'rifle', snd: 'rifle', c: 260, d: 'Kurz, leicht und gutmütig. Bremst dich beim Schießen kaum.', light: 1 },
  winch: { n: 'Winchester', leg: 'Die den Westen gewann', cl: 'Gewehr', sl: 'l', dmg: 27, mag: 12, rate: .36, load: .19, one: 1, act: 'lever', speed: 440, spread: .035, life: .7, kick: 2.2, ammo: 'rifle', snd: 'rifle', c: 460, d: 'Unterhebelrepetierer. Schießt schnell, lädt Patrone für Patrone.' },
  bolt: { n: 'Bolt-Action-Gewehr', leg: 'Stille Post', cl: 'Gewehr', sl: 'l', dmg: 70, mag: 5, rate: 1, load: 1.6, act: 'bolt', speed: 520, spread: .006, life: .8, pierce: 1, kick: 3.4, ammo: 'rifle', snd: 'rifle', c: 520, d: 'Kammerverschluss. Langsam, präzise, durchschlägt einen Gegner.' },
  sharps: { n: 'Büffelbüchse', leg: 'Fernweh', cl: 'Gewehr', sl: 'l', dmg: 150, mag: 1, fix: 1, rate: .3, load: 1.35, speed: 620, spread: 0, life: .85, pierce: 3, kick: 6, ammo: 'rifle', snd: 'big', c: 700, d: 'Ein einziger Schuss, der durch vier Männer geht.' },
  knife: { n: 'Bowiemesser', leg: 'Alter Freund', cl: 'Nahkampf', sl: 's', dmg: 24, rate: .28, reach: 25, arc: 1.5, push: 30, c: 70, d: 'Lautlos und schnell. Ahnungslose trifft es dreifach.' },
  toma: { n: 'Tomahawk', leg: 'Donnervogel', cl: 'Nahkampf', sl: 's', dmg: 42, rate: .48, reach: 27, arc: 1.7, push: 70, c: 150, d: 'Schwerer als ein Messer. Unterbricht jeden Angriff.' },
  sabre: { n: 'Kavalleriesäbel', leg: 'Rittmeister', cl: 'Nahkampf', sl: 'l', dmg: 44, rate: .42, reach: 37, arc: 2.3, push: 50, c: 280, d: 'Große Reichweite, trifft alle vor dir.' },
  sledge: { n: 'Vorschlaghammer', leg: 'John Henry', cl: 'Nahkampf', sl: 'l', dmg: 95, rate: .95, reach: 33, arc: 2, push: 220, wind: .17, stun: 1.1, c: 320, d: 'Holt weit aus, schleudert Gegner weg und betäubt sie.' },
  soul: { n: 'Geisterrepetierer', cl: 'Gewehr', sl: 'l', dmg: 34, mag: 14, rate: .2, load: 1.1, act: 'lever', speed: 460, spread: .02, life: .75, pierce: 1, kick: 2, snd: 'soul', rune: 520, d: 'Schnell, durchschlagend, braucht keine Patronen.' },
  hellshot: { n: 'Höllenflinte', cl: 'Flinte', sl: 'l', dmg: 19, mag: 7, rate: .42, load: 1.2, act: 'pump', speed: 300, spread: .3, life: .42, pel: 9, kick: 4, snd: 'hellshot', rune: 850, d: 'Neun glühende Schrote, sieben Schuss, keine Patronen.' }
};
const CLASSES = ['Revolver', 'Flinte', 'Gewehr', 'Nahkampf'], SLOTN = { s: 'kleine Waffe', l: 'große Waffe' };
const TRAIT = {
  abzug: ['Leichter Abzug', '18 % schneller', 'g'], trommel: ['Großes Magazin', '35 % mehr Schuss', 'm'], lade: ['Geölter Verschluss', 'lädt 30 % schneller nach', 'g'], lauf: ['Langer Lauf', '25 % mehr Reichweite, genauer', 'g'], hohl: ['Hohlspitz', '15 % mehr Schaden', 'g'], durch: ['Durchschlag', 'trifft einen Gegner mehr', 'g'],
  schwung: ['Gut ausbalanciert', '18 % schneller', 'n'], klinge: ['Scharf geschliffen', '15 % mehr Schaden', 'n'], griff: ['Langer Griff', '20 % mehr Reichweite', 'n'],
  sauger: ['Blutsauger', 'Treffer heilen dich ein wenig', ''], glueck: ['Glücksbringer', '15 % Chance auf doppelten Schaden', ''], blut: ['Blutlohn', 'jeder Sieg bringt 20 Ausdauer', ''], kopf: ['Kopfgeldjäger', '30 % mehr Geld von Besiegten', '']
};

/* ---------- Werte ---------- */
const mel = it => !!it && ARM[it.k].cl === 'Nahkampf';
function armS(it, lv = it.lv) {
  const A = ARM[it.k], t = it.t || [], h = x => t.includes(x), M = A.mag || 0;
  return { dmg: A.dmg * RARE[it.r][3] * (1 + (lv - 1) * .35) * (h('hohl') || h('klinge') ? 1.15 : 1), rate: A.rate * (lv > 2 ? .9 : 1) / (h('abzug') || h('schwung') ? 1.18 : 1), mag: A.fix ? M : Math.round((M + (lv > 1 ? Math.ceil(M * .25) : 0)) * (h('trommel') ? 1.35 : 1)), load: (A.load || 0) * (1 - (lv - 1) * .1) * (h('lade') ? .7 : 1), speed: A.speed, spread: (A.spread || 0) * (h('lauf') ? .6 : 1), life: (A.life || 0) * (h('lauf') ? 1.25 : 1), pel: A.pel || 1, pierce: (A.pierce || 0) + (h('durch') ? 1 : 0), reach: (A.reach || 0) * (h('griff') ? 1.2 : 1), arc: A.arc, push: A.push, stun: A.stun, crit: h('glueck') ? .15 : 0, blut: h('blut'), saug: h('sauger'), kopf: h('kopf') };
}
const armName = it => it.h ? 'Henrys Revolver' : it.r === 4 && ARM[it.k].leg ? ARM[it.k].leg : ARM[it.k].n;
const armBy = i => S.arms.find(a => a.i === i), eq = s => S.eq[s] ? armBy(S.eq[s]) : null, held = () => S.tool === 4 ? eq('s') : S.tool === 5 ? eq('l') : null;
function makeArm(k, r = 0, lv = 1, traits) { const M = ARM[k].cl === 'Nahkampf', pool = Object.keys(TRAIT).filter(t => { const g = TRAIT[t][2]; return !g || (M ? g === 'n' : g === 'g' || g === 'm' && !ARM[k].fix); }).sort(() => Math.random() - .5), it = { i: S.aid++, k, r, lv, t: traits || pool.slice(0, [0, 1, 1, 2, 3, 0][r]) }; if (!M) it.m = armS(it).mag; return it; }
function rollR(l) { const w = [Math.max(8, 50 - 7 * l), 30, 13 + 2 * l, 5 + 1.4 * l, .8 + .5 * l]; let x = Math.random() * w.reduce((a, b) => a + b), r = 0; while (r < 4 && x > w[r]) x -= w[r++]; return r; }
const armLuck = () => Math.min(6, S.day / 7 + Math.max(0, tl('smith') - 1));
const buyable = Object.keys(ARM).filter(k => !ARM[k].rune);
function rollArm(l = armLuck(), cls) { const ks = buyable.filter(k => !cls || ARM[k].cl === cls); return makeArm(pick(ks), rollR(l)); }
const armPrice = it => Math.round(ARM[it.k].c * [1, 1.6, 2.6, 4.5, 8][it.r] / 5) * 5, armSell = it => ARM[it.k].rune ? 0 : Math.round(armPrice(it) * (.16 + .1 * (it.lv - 1)));
const armUp = it => it.lv > 3 || ARM[it.k].rune ? 0 : smc(Math.round(Math.max(150, ARM[it.k].c) * [.6, 1.6, 3.2][it.lv - 1] * (1 + .25 * it.r) / 5) * 5);
/* Erze je Stufe */
const upOre = l => [{ kohle: 2, kupfer: 4 }, { kohle: 3, eisen: 5 }, { kohle: 4, silber: 4 }][l - 1], hasInv = c => Object.entries(c).every(([k, v]) => (S.inv[k] || 0) >= v), payInv = c => { for (const k in c) S.inv[k] -= c[k]; }, invHtml = c => `<div class="cost">${Object.entries(c).map(([k, v]) => `<span class="${(S.inv[k] || 0) >= v ? '' : 'no'}">${icon(k, 20)}${v} ${GOODS[k][0]}</span>`).join('')}</div>`;
const ARMCAP = 18;
function gainArm(it, equip) { once('a_' + it.k); S.arms.push(it); const a = ARM[it.k].ammo; if (a) S.ammo[a] += 8; if (equip || !eq(ARM[it.k].sl)) equipArm(it); }
function equipArm(it) { const s = ARM[it.k].sl; S.eq[s] = it.i; p.load = 0; if (S.tool > 3) S.tool = s === 's' ? 4 : 5; }
function dropArm(it, x, y) { drops.push({ k: 'arm', it, x, y, vx: rand(-16, 16), vy: -40, l: 900, z: .35, n: 1 }); }
function stockStep() { if (S.stock && S.stock.d === S.day) return S.stock.it; const n = tl('smith') - 1, l = armLuck(); S.stock = { d: S.day, it: [...CLASSES.map(c => rollArm(l, c)), ...Array.from({ length: Math.max(0, n) }, () => rollArm(l + 1))] }; return S.stock.it; }
/* Alte Spielstände: aus Stufen werden echte Waffen */
function armMigrate(st) {
  if (st.arms) return; const g = st.gun || {}, m = [['rev', 'rev'], ['shot', 'shot'], ['rifle', 'bolt'], ['soul', 'soul'], ['hellshot', 'hellshot']], o = S; st.aid = 1; st.arms = []; st.eq = { s: 0, l: 0 }; S = st;
  for (const [a, k] of m) if (g[a] > 0) { const it = makeArm(k, ARM[k].rune ? 5 : 0, ARM[k].rune ? 1 : g[a]); if (k === 'rev') it.h = 1; st.arms.push(it); st.eq[ARM[k].sl] = it.i; }
  S = o; if (st.tool > 5) st.tool = 5; if (st.tool === 5 && !st.eq.l) st.tool = 4; if (st.arms.length && !st.pro) st.armNew = 1; delete st.gun; delete st.mag;
}

/* ---------- Bilder: siehe gunart.js ---------- */
const armImg = (it, k = 3) => { const q = armURL(it); return `<img src="${q.u}" width="${Math.round(q.w * k)}" height="${Math.round(q.h * k)}" alt="">`; };

/* ph: Fortschritt zwischen zwei Schüssen, 0 bis 1. Hebel, Kammer und Vorderschaft bewegen sich mit */
function drawArm(k, r, x, y, a, kick = 0, ph = 1, loading = 0) {
  const A = ARM[k], s = armSpr(k, r), w = Math.sin(Math.PI * clamp((ph - .22) / .6, 0, 1)); ctx.save(); ctx.translate(hr(x), hr(y)); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); ctx.translate((A && A.sl === 'l' ? 2 : 4) - kick, 0); if (kick) ctx.rotate(-kick * (A && A.sl === 'l' ? .028 : .06)); ctx.rotate(loading ? .5 : A && A.act && ph < 1 ? w * (A.act === 'bolt' ? -.12 : .13) : 0); ctx.drawImage(s, -10, -9);
  /* bewegliche Teile, Maße in halben Punkten der Zeichnung */
  if (A && A.act === 'lever') { const c = r === 0 ? '#a08040' : r > 3 ? ATRIM[r] : AMET[r]; ctx.save(); ctx.translate(3.6, 0); ctx.rotate(-w * 1.2); ctx.strokeStyle = c; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(-1, 0, 1.7, 1.6, 0, 0, 3.14); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-4.5, .4, 2, 1.2, 0, 0, 6.3); ctx.stroke(); ctx.restore(); }
  if (A && A.act === 'bolt') { const o = -w * 4, up = w > .1 ? -1.5 : 0, m = light(AMET[r], .35); if (w > .05) P(ctx, m, 1 + o, -3.5, 5 - o, 1); P(ctx, m, 1 + o, -3 + up, .5, 2); P(ctx, OUT, .5 + o, -1.5 + up, 1.5, 1.5); P(ctx, m, 1 + o, -1.5 + up, 1, 1); }
  if (A && A.act === 'pump') { const o = -w * 4.5, c = k === 'hellshot' ? '#442a26' : AWOOD[r]; P(ctx, OUT, 9.5 + o, -2.5, 7, 2.5); P(ctx, c, 10 + o, -2, 6, 1.5); P(ctx, light(c, .25), 10 + o, -2, 6, .5); }
  ctx.restore();
}
/* Nahkampf: Hieb mit Spur, sonst erhoben getragen */
function drawBlade(spr, x, y, a, reach, arc, col, foe) {
  const on = !foe && p.swing > 0 && p.swM, t = on ? 1 - p.swing / p.swM : 0, e = 1 - (1 - t) ** 3, sd = p.side || 1, fl = Math.cos(a) < 0 ? -1 : 1, off = on ? (-arc / 2 + arc * e) * sd : -.95 * fl;
  if (on) { ctx.save(); ctx.translate(x, y); ctx.scale(1, .86); for (const [w, c, al] of [[7, col || '#e8e2d0', .22], [3, '#fffaf0', .5]]) { ctx.globalAlpha = al * (1 - t * .8); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, reach - 3, a - arc / 2 * sd, a + off, sd < 0); ctx.stroke(); } ctx.restore(); }
  ctx.save(); ctx.translate(hr(x + Math.cos(a) * 4), hr(y + Math.sin(a) * 3)); ctx.rotate(a + off); if (fl < 0) ctx.scale(1, -1); ctx.drawImage(spr, -9, -9); ctx.restore();
}
function drawHeld(it, x, y, a) { if (mel(it)) { const W = armS(it); return drawBlade(armSpr(it.k, it.r), x, y, a, W.reach, W.arc, RARE[it.r][2]); } drawArm(it.k, it.r, x, y, a, recoil(ARM[it.k].kick), p.cd > 0 && p.cdM ? 1 - p.cd / p.cdM : 1, p.load > 0); }

/* ---------- Benutzen ---------- */
/* Verzögerte Treffer und das Repetieren, läuft oben und in der Unterwelt */
function armTick(dt) { if (p.mt > 0) { p.mt -= dt; if (p.mt <= 0 && p.mfn) { const f = p.mfn; p.mfn = null; f(); } } if (p.cyc && p.cd < p.cdM * .66) { sfx('cyc_' + p.cyc); p.cyc = null; shell(); } }
function shell() { const a = p.sa || 0; parts.push({ x: p.x, y: p.y - 17 - (p.ride ? 10 : 0), vx: -Math.sin(a) * 26 + rand(-12, 12), vy: -55, l: .55, c: '#d0a44a', s: 1 }); }
function swing(W, a, fn) { p.cd = p.cdM = W.rate; p.swing = p.swM = Math.min(.24, W.rate * .7) + (W.wind || 0); p.side = -(p.side || 1); faceTo(Math.cos(a), Math.sin(a)); p.mt = .05 + (W.wind || 0); p.mfn = fn; sfx(W.stun ? 'swingb' : 'swing'); }
const inArc = (dx, dy, a, arc) => { const q = Math.atan2(dy, dx) - a; return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < arc / 2; };
function shoot() {
  const it = held(); if (!it) return warn(S.tool === 5 ? 'Dein Platz für große Waffen ist leer.' : 'Du bist unbewaffnet.'); const A = ARM[it.k], W = armS(it), a = aimAngle();
  if (mel(it)) { W.wind = A.wind; swing(W, a, () => { let n = 0; for (const s of shots) if (!s.me) { const dx = s.x - p.x, dy = s.y - p.y + 15; if (Math.hypot(dx, dy) < W.reach + 8 && inArc(dx, dy, a, W.arc + .4)) { s.l = 0; puff(s.x, s.y, '#fff0c0', 4); sfx('clink'); } } for (const f of foes.slice()) { if (f.dead) continue; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy); if (d > W.reach + 5 || d > 9 && !inArc(dx, dy, a, W.arc + .3)) continue; const sneak = !f.ag && f.k !== 'boss'; n++; if (f.k !== 'boss') { f.aim = 0; f.cd = Math.max(f.cd, .45); if (W.stun) f.stun = W.stun; } hurtFoe(f, W.dmg * (sneak ? 3 : 1), Math.atan2(dy, dx), W.push * 1.6, W); if (sneak) say('AHNUNGSLOS', f.x, f.y - 48, '#ffc24a'); } if (n) { shake = Math.max(shake, W.stun ? 5 : 2); sfx('slash'); } }); for (let i = 0; i < 3; i++) moveEnt(p, Math.cos(a) * 3, Math.sin(a) * 3, 'p'); return; }
  if (p.load > 0) { if (!(A.one && it.m > 0)) return; p.load = 0; } W.perf = p.perf > 0 ? (p.perf--, 1) : 0; if (it.m <= 0) return reload();
  it.m--; p.cd = p.cdM = W.rate; p.sa = a; faceTo(Math.cos(a), Math.sin(a)); if (A.act) p.cyc = A.act; else if (!A.fix) shell();
  p.sn = (p.sn || 0) + 1; for (let i = 0; i < W.pel; i++) { const b = a + rand(-1, 1) * W.spread, v = W.speed * rand(.92, 1.05); shots.push({ x: p.x + Math.cos(a) * 11, y: p.y - 16 - (p.ride ? 10 : 0) + Math.sin(a) * 11, vx: Math.cos(b) * v, vy: Math.sin(b) * v, l: W.life, dmg: W.dmg, me: 1, pierce: W.pierce, hit: [], w: W }); }
  const L = A.sl === 'l' ? 26 : 17; shake = Math.max(shake, A.kick); flash.push({ x: p.x + Math.cos(a) * L, y: p.y - 16 - (p.ride ? 10 : 0) + Math.sin(a) * L, l: .06, a }); sfx(A.snd); for (let i = 0; i < 3 + A.kick; i++) parts.push({ x: p.x + Math.cos(a) * L, y: p.y - 16 - (p.ride ? 10 : 0) + Math.sin(a) * L, vx: Math.cos(a) * rand(6, 30), vy: rand(-22, -4) - 20, l: rand(.4, .9), c: 'rgba(200,190,175,.6)', s: 2 });
  moveEnt(p, -Math.cos(a) * A.kick * .25, -Math.sin(a) * A.kick * .25, 'p'); for (const f of foes) if (f.camp && dist(f, p) < 190) f.ag = 1;
}
function reload() { const it = held(); if (!it || mel(it)) return; if (p.load > 0) return snapLoad(ARM[it.k].one); const A = ARM[it.k], W = armS(it); if (it.m >= W.mag) return; if (A.ammo && S.ammo[A.ammo] <= 0) return warn('Keine Munition mehr. Juno Hale verkauft Nachschub.'); p.load = p.loadM = W.load * (1 - .14 * sk('lade')); p.loadI = it.i; snapNew(); sfx(A.one ? 'shellin' : 'load'); }
function finishLoad() { const it = armBy(p.loadI); if (!it) return; const A = ARM[it.k], W = armS(it), need = A.one ? 1 : W.mag - it.m, n = A.ammo ? Math.min(need, S.ammo[A.ammo]) : need; if (A.ammo) S.ammo[A.ammo] -= n; it.m += n; if (A.one && it.m < W.mag && held() === it) { if (!A.ammo || S.ammo[A.ammo] > 0) { p.load = p.loadM = W.load * (1 - .14 * sk('lade')); sfx('shellin'); } } else if (A.one) sfx('cyc_' + A.act); }

/* ---------- Anzeige ---------- */
const rar = r => `<span class="rar" style="background:${RARE[r][1]}">${RARE[r][0]}</span>`;
function armBars(it, cmp) {
  const W = armS(it), C = cmp && cmp !== it ? armS(cmp) : null, M = mel(it), sp = (w, i) => ARM[i.k].fix ? w.mag / (w.mag * w.rate + w.load) : 1 / w.rate, f = (w, m, i) => [w.dmg * w.pel, sp(w, i), m ? w.reach : w.speed * w.life, m ? w.push : w.mag], v = f(W, M, it), c = C ? f(C, mel(cmp), cmp) : null, MX = [260, 7, M ? 60 : 420, M ? 220 : 16], N = ['Schaden', 'Tempo', 'Reichweite', M ? 'Wucht' : 'Magazin'], T = [Math.round(W.dmg) + (W.pel > 1 ? ' x ' + W.pel : ''), v[1].toFixed(1).replace('.', ',') + ' / s', Math.round(v[2] / 16) + ' Felder', M ? '' : W.mag];
  const same = !cmp || mel(cmp) === M; return `<div class="ws">${v.map((x, i) => { const g = q => clamp(i ? q / MX[i] : Math.sqrt(q / MX[0]), .03, 1) * 100, k = c && (i < 2 || same) ? c[i] : null; return `<span>${N[i]}</span><u><i style="width:${g(x)}%"></i>${k !== null ? `<b style="left:${g(k)}%"></b>` : ''}</u><em class="${k === null ? '' : x > k * 1.02 ? 'up' : x < k * .98 ? 'no' : ''}">${T[i]}</em>`; }).join('')}</div>`;
}
const armCard = (it, right = '', cmp) => `<div class="gun"><span class="wp" style="border-color:${RARE[it.r][1]}">${armImg(it, ARM[it.k].sl === 's' ? 3.5 : 2.75)}</span><div><b>${armName(it)}</b> ${rar(it.r)}<p>${it.h || it.r === 4 && ARM[it.k].leg ? ARM[it.k].n + ', ' : ''}${ARM[it.k].cl === 'Nahkampf' ? 'Nahkampf' : ARM[it.k].cl}, ${SLOTN[ARM[it.k].sl]}${it.lv > 1 ? ', Stufe ' + it.lv : ''}. ${ARM[it.k].d}</p>${armBars(it, cmp)}${(it.t || []).map(t => `<p class="tr"><b>${TRAIT[t][0]}</b>, ${TRAIT[t][1]}</p>`).join('')}</div>${right ? `<div class="act">${right}</div>` : ''}</div>`;
let armTab = 's';
function armList(smith) {
  return `<nav>${[['s', 'Kleine Waffen'], ['l', 'Große Waffen']].map(([k, n]) => btn('armtab:' + k, n, true, armTab === k ? 'on' : '')).join('')}</nav>` + (S.arms.filter(a => ARM[a.k].sl === armTab).sort((a, b) => (S.eq[armTab] === b.i) - (S.eq[armTab] === a.i) || b.r - a.r).map(it => { const on = S.eq[armTab] === it.i, c = armUp(it); return armCard(it, (on ? '<span class="up">trägst du</span>' : btn('armeq:' + it.i, 'Ausrüsten', true, smith ? '' : 'main')) + (smith && c ? invHtml(upOre(it.lv)) + btn('armup:' + it.i, `Stufe ${it.lv + 1}, ${c} $`, S.money >= c && hasInv(upOre(it.lv)), 'main') : '') + (!on && armSell(it) && !it.h ? btn('armsell:' + it.i, `Verkaufen ${armSell(it)} $`) : ''), on ? null : eq(armTab)); }).join('') || `<p class="note">Du besitzt noch keine ${SLOTN[armTab]}.</p>`);
}
function openArms() { panel = openArms; openPanel(`<div><h2>Waffenschrank</h2><p>${S.arms.length} von ${ARMCAP} Waffen</p></div>`, '<p class="note">Du trägst immer eine kleine und eine große Waffe. Der Rest bleibt hier. Der Strich im Balken zeigt die Waffe, die du gerade trägst.</p>' + armList()); }
let smTab = 'shop';
function shopSmith() {
  let h = `<nav>${[['shop', 'Angebot heute'], ['own', 'Deine Waffen'], ['ammo', 'Munition'], ['tool', 'Werkzeug']].map(([k, n]) => btn('smtab:' + k, n, true, smTab === k ? 'on' : '')).join('')}</nav>`;
  if (smTab === 'shop') { const full = S.arms.length >= ARMCAP; h += `<p class="note">${full ? 'Dein Waffenschrank ist voll. Verkaufe zuerst eine Waffe.' : 'Juno legt jeden Morgen neue Ware aus. Je weiter die Schmiede ausgebaut ist, desto seltener die Stücke.'}</p>` + (stockStep().map(it => { const c = smc(armPrice(it)); return armCard(it, btn('armbuy:' + it.i, `Kaufen ${c} $`, S.money >= c && !full, 'main'), eq(ARM[it.k].sl)); }).join('') || '<p class="note">Für heute ist alles verkauft.</p>'); }
  if (smTab === 'own' || smTab === 'tool') h += '<p class="note">Für bessere Stücke braucht Juno Erz und Kohle aus der Mine südlich der Gleise.</p>'; if (smTab === 'own') h += armList(1);
  if (smTab === 'ammo') h += [['shot', 'Schrot', 'Für alle Flinten', 12, 24], ['rifle', 'Gewehrpatronen', 'Für alle Gewehre', 10, 35]].map(([k, n, d, a, c]) => row(icon(k, 40), `${n} <small>${S.ammo[k]} vorhanden</small>`, d, btn(`ammo:${k}:${a}:${smc(c)}`, `${a} für ${smc(c)} $`, S.money >= smc(c)) + btn(`ammo:${k}:${a * 4}:${smc(c) * 4 - 8}`, `${a * 4} für ${smc(c) * 4 - 8} $`, S.money >= smc(c) * 4 - 8, 'main'))).join('') + '<p class="note">Revolver brauchen keine gekauften Patronen.</p>';
  if (smTab === 'tool') { const TT = { hoe: ['Hacke und Saat', ['ein Feld', 'drei Felder', 'neun Felder', '25 Felder, mit Runen']], can: ['Gießkanne', ['ein Feld, 20 Wasser', 'drei Felder, 40 Wasser', 'neun Felder, 80 Wasser', '25 Felder, 200 Wasser, mit Runen']], axe: ['Axt und Spitzhacke', ['einfach, bricht Kohle und Kupfer', 'doppelt so schnell, bricht Eisen und Türkis', 'dreimal so schnell, bricht Silber und Gold', 'fast alles mit einem Schlag, mit Runen']] }; for (const k in TT) { const l = S.lv[k], c = l < 3 && smc([0, 110, 420][l]); h += row(icon(k, 40), `${TT[k][0]} <small>Stufe ${l}</small>`, c ? `Jetzt: ${TT[k][1][l - 1]}. Danach: ${TT[k][1][l]}` : TT[k][1][l - 1], c ? invHtml(upOre(l)) + btn('tool:' + k, `Verbessern ${c} $`, S.money >= c && hasInv(upOre(l)), 'main') : '<span class="up">Meisterstück</span>'); } }
  return h + `<div class="sum">Geld: ${S.money} $</div>`;
}
let found = null; function openFound(o) {
  found = o; panel = () => openFound(o); const it = o.it, c = eq(ARM[it.k].sl), full = S.arms.length >= ARMCAP; openPanel(`<div><h2>Waffe gefunden</h2><p>${full ? 'Dein Waffenschrank ist voll' : 'Was du nicht trägst, kommt in den Waffenschrank im Farmhaus'}</p></div>`, armCard(it, '', c) + (c ? `<h3>Du trägst gerade</h3>${armCard(c)}` : '') + `<div class="btns">${btn('fnd:eq', 'Ausrüsten', !full, 'main')}${btn('fnd:box', 'In den Schrank', !full)}${btn('fnd:sell', `Zu Geld machen, ${armSell(it)} $`)}</div>`, 'night');
}
