'use strict';
/* Szenen, Prolog, Marthas Stube, Wetter und Stimmung */

/* ---------- Untertitel-Szenen: Zeilen [Name, Text] oder Funktionen ---------- */
let sc = null, cardQ = null, inRoom = false, sceneAt = 0;
function scene(lines, cb) { sc = { l: lines, i: -1, cb, back: inRoom ? 'room' : 'play' }; mode = 'scene'; mouse.down = false; touch.act = false; touch.dx = touch.dy = 0; for (const k in keys) keys[k] = false; document.body.classList.add('cine'); sceneNext(); }
function sceneNext() {
  if (!sc) return; if (time - sceneAt < .25 && sc.i >= 0) return; sceneAt = time; sc.i++; const q = sc.l[sc.i];
  if (q === undefined) { const cb = sc.cb, b = sc.back; sc = null; $('sub').className = ''; document.body.classList.remove('cine'); mode = b; hud(true); if (cb) cb(); return; }
  if (typeof q === 'function') { q(); sceneAt = -9; return sceneNext(); }
  if (q[0] === 'wait') { sc.wait = q[1]; $('sub').className = ''; return; }
  $('sub').innerHTML = `<b>${q[0]}</b><p>${fm(q[1])}</p><small>Weiter</small>`; $('sub').className = q[0] ? 'on' : 'on tell';
}
function sceneStep(dt) { time += dt; fx(dt); ambience(dt); if (sc && sc.wait > 0) { sc.wait -= dt; if (sc.wait <= 0) { sceneAt = -9; sceneNext(); } } for (const f of foes) if (f.k !== 'boss' || !f.kneel) f.f = 0; }
/* ---------- Schwarze Texttafeln ---------- */
function cards(list, cb) { cardQ = { l: list, i: -1, cb, t: 0 }; mode = 'cards'; document.body.classList.add('cine'); $('black').className = 'on'; cardNext(); }
function cardNext() { const q = cardQ; if (!q) return; q.i++; q.t = 0; const c = q.l[q.i]; if (!c) { cardQ = null; document.body.classList.remove('cine'); $('black').className = ''; return q.cb(); } $('blackt').innerHTML = `${c[1] ? `<h2>${c[1]}</h2>` : ''}<p>${c[0]}</p>`; const e = $('blackt'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
function cardStep(dt) { time += dt; if (cardQ) { cardQ.t += dt; if (cardQ.t > 6.5) cardNext(); } }
let titleT = 0; function bigCard(t, s) { $('card').innerHTML = `<h2>${t}</h2><p>${s || ''}</p>`; $('card').className = 'on'; clearTimeout(titleT); titleT = setTimeout(() => $('card').className = '', 3600); }

/* ---------- Prolog ---------- */
let pro = null;
function startPrologue() {
  const s = newState(); Object.assign(s, { pro: 1, own: { hoe: 0, can: 0, axe: 0 }, aid: 9, arms: [{ i: 1, k: 'schof', r: 4, lv: 3, t: ['abzug', 'trommel'], m: 11 }, { i: 2, k: 'winch', r: 4, lv: 3, t: ['lade', 'durch'], m: 15 }], eq: { s: 1, l: 2 }, ammo: { shot: 60, rifle: 48 }, hp: 200, max: 200, tonic: 3, t: 18.7, x: 109.8 * T, y: 21.6 * T, tool: 4, eye: 100, money: 0 });
  pro = { ph: 0, t: 0 }; audio(); $('title').className = ''; $('hud').className = 'on';
  cards([['Im Territorium, Herbst 1887'], ['Du hast davon gelebt, Gesetzlose zu jagen. Es war ein gutes Leben, solange sie langsamer waren als du.'], ['Auf deiner Liste steht noch ein Name.', 'Silas Krähe']], () => {
    start(s); p.dir = 1; const K = ['bandit', 'knife', 'bandit', 'rifle', 'bandit', 'knife']; K.forEach((k, i) => foe(k, CAMP.x + (i - 2.5) * 24, CAMP.y + 14 + i % 3 * 16, { camp: 1 })); pro.k0 = S.stat.kills; hud(true); fade(); bigCard('Prolog', 'Das Lager der Aschebande');
    scene([['Du', 'Sechs Mann am Feuer. Und irgendwo dahinter Krähe.'], ['Du', 'Bringen wir es zu Ende.']], () => toast(touch.on ? 'Links laufen, Aktion schießt. Waffen unten wechseln.' : 'WASD laufen, Maus zielen und schießen, 5 und 6 Waffen, Leertaste Ausweichrolle, F Falkenblick.'));
  });
}
function proStep(dt) {
  if (!pro || mode !== 'play') return; pro.t += dt;
  if (pro.ph === 0 && !foes.some(f => !f.dead)) { pro.ph = 1; const b = foe('boss', FIRE.x + 4, FIRE.y - 34, { camp: 1 }); b.hp = b.max = 5200; bossRef = b; S.hp = Math.max(S.hp, 140);
    scene([['Silas Krähe', 'Sechs Mann. Ich hatte sie gerade erst bezahlt.'], ['Du', 'Auf dem Zettel steht: tot oder lebendig.'], ['Silas Krähe', 'Dann hast du ihn nicht zu Ende gelesen. Da steht nicht, wer von uns beiden.']], () => { pro.ph = 2; pro.t = 0; b.ag = 1; }); }
  else if (pro.ph === 2 && bossRef && (bossRef.hp <= bossRef.max * .3 + 1 || pro.t > 100)) proLose(true);
}
function proLose(good) {
  if (!pro || pro.ph > 2) return; pro.ph = 3; shots = []; bombs = []; foes = foes.filter(f => f.k === 'boss'); if (!bossRef) { bossRef = foe('boss', p.x + 10, p.y - 60, { camp: 1 }); bossRef.hp = bossRef.max; } const b = bossRef; b.aim = 0; b.ag = 0; p.load = 0; p.roll = 0; { const d = dist(b, p) || 1; if (d > 90) { b.x = p.x + (b.x - p.x) / d * 80; b.y = p.y + (b.y - p.y) / d * 80; } } for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) for (const q of [p, b]) { const i = TI((q.x >> 4) + x, (q.y >> 4) + y); if (objs[i]) objs[i] = null; } S.eyeOn = 0; faceFoe(b, Math.atan2(p.y - b.y, p.x - b.x)); S.eyeOn = 0; S.hp = Math.max(1, S.hp);
  const shotIn = () => { sfx('rifle'); shake = 9; p.down = 1; p.hurt = .3; S.hp = 1; puff(p.x, p.y - 12, '#6b1512', 16); stain(p.x, p.y, 9); };
  const end = [['wait', 1.4], ['Silas Krähe', 'Du bist allein gekommen. Ich bin nie allein.'], ['Silas Krähe', 'Lasst den Revolver, das Pferd und die Stiefel nicht liegen. Den Rest holen die Geier.'], () => sfx('lose')];
  scene(good ? [() => { b.kneel = 1; }, ['Silas Krähe', 'Gut. Verdammt gut. Seit Jahren hat mich niemand so weit gebracht.'], ['Du', 'Waffe runter, Krähe. Es ist vorbei.'], ['Silas Krähe', 'Ja. Das ist es.'], shotIn, ...end] : [() => { p.down = 1; shake = 6; S.hp = 1; stain(p.x, p.y, 9); }, ['wait', 1.2], ['Silas Krähe', 'Alle reden von deiner schnellen Hand. Ich habe sie mir schneller vorgestellt.'], ...end],
    () => cards([['Kälte. Räder auf Stein. Jemand summt ein altes Lied.'], ['Du hättest dort draußen sterben sollen.', 'Vier Tage später']], beginRoom));
}
function beginRoom() { pro = null; bossRef = null; const s = newState(); Object.assign(s, { stage: 'room', own: { hoe: 0, can: 0, axe: 0 }, arms: [], eq: { s: 0, l: 0 }, money: 10, seeds: {}, tonic: 0, hp: 40, x: SPOTS.martha.x, y: SPOTS.martha.y + 8, eye: 40 }); S = null; begin(s); }

/* ---------- Marthas Stube ---------- */
const RM = { w: 256, h: 150 }; let roomC = null; const rp = { x: 0, y: 0 }; const mar = { x: 150, y: 74, d: 0, f: 0, fx: 1 };
const ROOM_SOLID = [[0, 0, 256, 50], [16, 50, 48, 46], [196, 48, 44, 26], [108, 96, 50, 20], [70, 48, 26, 10], [0, 0, 12, 150], [244, 0, 12, 150]];
const ROOM_IT = [['rev', 124, 97, 'Revolver'], ['axe', 176, 54, 'Axt'], ['hoe', 186, 54, 'Hacke'], ['beutel', 144, 98, 'Maissaat']];
function roomArt() {
  const [c, g] = cv(RM.w, RM.h), r = rng(8); planks(g, 0, 0, 256, 50, '#5a4435', 4, true, 9); P(g, '#2c201b', 0, 0, 256, 3); P(g, '#3c2c23', 0, 46, 256, 4); P(g, '#7a5f49', 0, 45, 256, 1);
  for (let y = 50; y < 150; y += 8) { P(g, y % 16 ? '#6b4f3b' : '#745742', 0, y, 256, 8); P(g, '#3f2d23', 0, y + 7, 256, 1); for (let i = 0; i < 4; i++) P(g, '#3f2d23', r() * 256, y, 1, 7); for (let i = 0; i < 8; i++) P(g, '#5d4433', r() * 250, y + 2 + r() * 4, 6 + r() * 14, 1); }
  /* Teppich */ P(g, '#4a1c1a', 88, 82, 92, 46); P(g, '#6b2a22', 90, 84, 88, 42); for (let x = 94; x < 176; x += 10) { P(g, '#b08d5a', x, 87, 5, 1); P(g, '#b08d5a', x, 121, 5, 1); P(g, '#2f3a40', x + 2, 103, 5, 3); }
  /* Fenster */ for (const x of [104, 214]) { P(g, '#2c201b', x - 2, 10, 28, 26); P(g, '#d8b47a', x, 12, 24, 22); P(g, '#f0d8a0', x, 12, 24, 8); P(g, '#a86a44', x, 28, 24, 6); P(g, '#3c2c23', x + 11, 12, 2, 22); P(g, '#3c2c23', x, 22, 24, 2); P(g, '#8f8064', x - 5, 7, 6, 30); P(g, '#a5967a', x - 5, 7, 2, 30); P(g, '#8f8064', x + 23, 7, 6, 30); }
  /* Bett */ P(g, '#2f211a', 16, 40, 48, 58); P(g, '#4b3527', 16, 38, 48, 14); P(g, '#6b4d38', 16, 38, 48, 2); P(g, '#c9bda2', 20, 50, 40, 14); P(g, '#e0d6bd', 22, 51, 34, 9); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) P(g, ['#5a3a30', '#7a5a42', '#3f4a50', '#8c744f'][(x + y * 2) % 4], 20 + x * 8, 64 + y * 6, 8, 6); P(g, '#4b3527', 16, 93, 48, 5);
  /* Truhe, Bild, Kreuz */ P(g, '#3c2a20', 70, 42, 26, 16); P(g, '#6b4a34', 70, 42, 26, 6); P(g, '#a8853a', 81, 47, 4, 4); P(g, '#2c201b', 74, 12, 16, 20); P(g, '#b9a37c', 76, 14, 12, 16); P(g, '#4a3a30', 80, 17, 4, 5); P(g, '#4a3a30', 78, 22, 8, 7); P(g, '#2c201b', 38, 12, 3, 18); P(g, '#2c201b', 33, 17, 13, 3);
  /* Regal */ P(g, '#3c2a20', 142, 16, 44, 3); P(g, '#3c2a20', 142, 30, 44, 3); for (let i = 0; i < 8; i++) { const k = ['#6b7a5a', '#8c4a34', '#a88a4c', '#5a6a70'][i % 4]; P(g, k, 144 + i * 5, 9 + i % 2, 4, 7 - i % 2); P(g, light(k, .3), 144 + i * 5, 9 + i % 2, 1, 5); P(g, k, 145 + i * 5, 24, 3, 6); }
  /* Ofen */ P(g, '#1f1c1f', 200, 34, 36, 38); P(g, '#3a363a', 200, 34, 36, 4); P(g, '#2b282c', 202, 40, 32, 26); P(g, '#e0762c', 208, 48, 20, 10); P(g, '#ffc463', 212, 51, 12, 6); P(g, '#1f1c1f', 214, 0, 8, 34); P(g, '#3a363a', 214, 0, 2, 34); P(g, '#5a5a5e', 204, 26, 13, 9); P(g, '#7a7a7e', 204, 26, 13, 2);
  /* Tisch */ P(g, 'rgba(20,10,8,.35)', 106, 114, 56, 6); P(g, '#4b3527', 110, 108, 4, 12); P(g, '#4b3527', 152, 108, 4, 12); P(g, '#7a5a42', 106, 94, 54, 16); P(g, '#94704f', 106, 94, 54, 2); P(g, '#4b3527', 106, 108, 54, 3); P(g, '#d9c9a3', 152, 97, 4, 5); P(g, '#ffcf73', 153, 93, 2, 4);
  /* Tür */ P(g, '#2c201b', 112, 138, 34, 12); P(g, '#c79a63', 115, 142, 28, 8); return c;
}
function enterRoom(wake) { inRoom = true; mode = 'room'; roomC = roomC || roomArt(); rp.x = wake ? 76 : 129; rp.y = wake ? 84 : 134; p.dir = wake ? 2 : 1; p.fx = 1; hud(true); fade(); if (wake) { p.bed = 1; mar.x = 82; mar.y = 80; mar.d = 2; mar.fx = -1;
  scene([['wait', 1.6], ['Alte Frau', 'Langsam. Wenn du dich so schnell aufsetzt, reißt die Naht.'], ['Du', 'Wo bin ich?'], ['Alte Frau', 'In meinem Bett. Mein Name ist Martha Quill. Ich habe dich oben am Weg gefunden. Die Geier waren schon da.'], ['Du', 'Krähe. Er hatte einen Schützen in den Felsen.'], ['Martha', 'Er hat immer einen Schützen in den Felsen. So hat er auch meinen Henry erwischt, und danach die halbe Stadt.'], () => { p.bed = 0; mar.x = 211; mar.y = 90; mar.d = 0; }, ['Martha', 'Du kannst jetzt losreiten und noch einmal sterben. Oder du wirst erst wieder jemand, vor dem er Angst hat.'], ['Martha', 'Henrys Land liegt drüben hinter der Brücke. Niemand hat es angerührt, seit er tot ist. Nimm es.'], ['Martha', 'Auf dem Tisch liegt sein Revolver und ein Beutel Mais. Axt und Hacke lehnen an der Wand. Es ist nicht viel, aber es ist ehrlich.']], () => { toast('Nimm Henrys Sachen an dich.'); save(true); }); } else { mar.x = 211; mar.y = 90; mar.d = 0; } }
const roomItems = () => ROOM_IT.filter(([k]) => !(S.got || {})[k]);
function roomNear() { if (IN) return inNear(); let b = null, d = 24; for (const [k, x, y, n] of roomItems()) { const e = Math.hypot(x - rp.x, Math.max(0, Math.abs(y - rp.y) - 14)); if (e < d) { d = e; b = { it: k, x, y: y - 8, n }; } } if (!b && Math.hypot(mar.x - rp.x, mar.y - rp.y) < 26) b = { mar: 1, x: mar.x, y: mar.y - 38, n: 'Martha' }; if (!b && rp.y > 126 && Math.abs(rp.x - 129) < 20) b = { door: 1, x: 129, y: 122, n: 'Hinaus' }; return b; }
function roomUse() {
  if (IN) return inUse();
  const n = roomNear(); if (!n) return;
  if (n.it) { S.got = S.got || {}; S.got[n.it] = 1; sfx(n.it === 'rev' ? 'load' : 'pick'); if (n.it === 'rev') { const it = makeArm('rev'); it.h = 1; gainArm(it); bigCard('Henrys Revolver', 'Stufe 1. Alt, aber gepflegt.'); } else if (n.it === 'beutel') { S.seeds.mais = 8; toast('Du hast 8 Maissamen bekommen.'); } else { S.own[n.it] = 1; toast(`Du hast eine ${n.n} bekommen.`); } hud(true); if (!roomItems().length) toast('Das ist alles. Die Tür ist unten.'); }
  else if (n.door) { if (roomItems().length) return toast('Nimm erst Henrys Sachen mit.'); if (S.stage === 'room') scene([['Martha', 'In der Stadt findest du am Rathaus Adele Voss und ihren Baumeister Wendell Pike. Die beiden haben noch nicht aufgegeben.'], ['Du', 'Warum tust du das alles für mich?'], ['Martha', 'Weil du der Erste bist, der auf ihn geschossen hat und noch atmet.']], leaveRoom); else leaveRoom(); }
  else if (S.stage !== 'room' && !roomItems().length) openTalk('martha');
  else { const T1 = roomItems().length ? ['Nimm die Sachen ruhig. Henry braucht sie nicht mehr.'] : S.won ? ['Es ist still geworden. Ich habe heute Nacht zum ersten Mal durchgeschlafen.'] : ['Mais braucht Wasser, sonst nichts. Bei Menschen ist es komplizierter.', 'Sie kommen nachts. Bau einen Zaun, und stell dich nicht davor.', 'Otis zahlt schlecht, wenn alle dasselbe bringen. Bring ihm etwas anderes.', 'Krähe schießt im Fächer. Rollen, nicht rennen.', 'Henry sagte immer: Ein Turm sieht mehr als zwei Augen.']; const eat = S.stew !== S.day && S.stage !== 'room'; scene([['Martha', T1[(S.day + (S.talk = (S.talk || 0) + 1)) % T1.length]], ...(eat ? [['Martha', 'Und jetzt setz dich und iss. Du bist nur noch Haut und Staub.'], () => { S.stew = S.day; S.hp = S.max; S.eye = 100; sfx('drink'); toast('Marthas Eintopf hat dich vollständig geheilt.'); }] : [])]); }
}
function leaveRoom() { const first = S.stage === 'room'; S.stage = ''; inRoom = false; mode = 'play'; p.x = SPOTS.martha.x; p.y = SPOTS.martha.y + 10; p.dir = 0; if (first) { S.hp = Math.max(S.hp, 70); S.t = 7; } snapCam(); fade(); hud(true); save(true); if (first) setTimeout(() => bigCard('Cinder Creek', 'Kapitel 1: Brachland'), 500); }
function roomStep(dt) {
  if (IN) return inStep(dt);
  time += dt; fx(dt); let mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + touch.dx, my = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + touch.dy; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  const hit = (x, y) => y > 140 || (y > 137 && Math.abs(x - 129) > 13) || ROOM_SOLID.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b && y < b + h + 2) || Math.hypot(x - mar.x, y - mar.y) < 9; const sp = 62 * dt; if (mx && !hit(rp.x + mx * sp, rp.y)) rp.x += mx * sp; if (my && !hit(rp.x, rp.y + my * sp)) rp.y += my * sp;
  p.moving = l > .1; if (p.moving) { p.walk += dt * 9; faceTo(mx, my); steps(dt, 'wood'); } else p.walk = 0;
}
function drawRoom() {
  if (IN) return drawInside();
  ctx.setTransform(1, 0, 0, 1, 0, 0); P(ctx, '#0d0908', 0, 0, VW, VH); const ox = Math.round(VW >= RM.w ? (VW - RM.w) / 2 : clamp(VW / 2 - rp.x, VW - RM.w, 0)), oy = Math.round((VH - RM.h) / 2 - (VH > 260 ? 20 : 0)); ctx.translate(ox, oy); mouse.wx = mouse.x / SC - ox; mouse.wy = mouse.y / SC - oy; ctx.drawImage(roomC, 0, 0);
  const fl = calm ? 0 : Math.sin(time * 11) * 1.5; P(ctx, '#ffc463', 211, 51 - fl, 14, 5 + fl);
  const it = roomItems(), glow1 = .5 + Math.sin(time * 3) * .5, item = ([k, x, y]) => { ctx.globalAlpha = .25 + glow1 * .3; P(ctx, '#ffe3a0', x - 7, y - 8, 14, 14); ctx.globalAlpha = 1; ctx.drawImage(ICONS[k], x - 8, y - 9, 16, 16); };
  const L = [[mar.y, () => drawP('martha', { d: mar.d, f: 0, fx: mar.fx }, mar.x, mar.y)]]; if (!p.bed) L.push([rp.y, () => drawP('hero', { d: p.dir, f: p.moving ? p.walk : 0, fx: p.fx }, rp.x, rp.y)]); else { ctx.save(); ctx.beginPath(); ctx.rect(16, 44, 48, 22); ctx.clip(); ctx.drawImage(PEOPLE.bed, 0, 6, FW, 15, 28, 50, FW, 15); ctx.restore(); }
  for (const q of it) L.push([q[0] === 'rev' || q[0] === 'beutel' ? 112 : 50, () => item(q)]); L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
  if (rp.y > 60) { ctx.save(); ctx.beginPath(); ctx.rect(106, 94, 54, 26); ctx.clip(); if (rp.y < 100) { ctx.drawImage(roomC, 106, 94, 54, 26, 106, 94, 54, 26); for (const q of it) if (q[2] > 90) item(q); } ctx.restore(); }
  /* Licht durch die Fenster und vom Ofen */
  ctx.globalAlpha = .1; ctx.fillStyle = '#ffd994'; for (const x of [104, 214]) { ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x + 24, 34); ctx.lineTo(x + 2, 140); ctx.lineTo(x - 46, 140); ctx.fill(); } ctx.globalAlpha = 1;
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = '#9a8a94'; lg.fillRect(0, 0, VW, VH); lg.globalCompositeOperation = 'lighter'; for (const [x, y, r] of [[218, 58, 110 + fl * 2], [154, 98, 76], [100, 70, 110], [60, 80, 60]]) lg.drawImage(LIGHT[0], x + ox - r, y + oy - r, r * 2, r * 2); lightMap(-ox, -oy);
  if (!calm) for (let i = 0; i < 14; i++) P(ctx, 'rgba(255,230,170,.35)', 70 + (i * 37 + time * 3 * (1 + i % 3)) % 100, 40 + (i * 23 + time * 4) % 90, 1, 1);
  const n = mode === 'room' && roomNear(); if (n) label(n.n, n.x, n.y); grade();
}
function label(n, x, y) { const s = (touch.on ? '' : 'E  ') + n.toUpperCase().replace(/Ä/g, 'A').replace(/Ü/g, 'U').replace(/Ö/g, 'O'), w = textW(s) + 8; P(ctx, '#0d0908', x - w / 2, y, w, 11); if (!touch.on) P(ctx, '#a5201a', x - w / 2, y, 9, 11); ptext(ctx, s, x - w / 2 + 3, y + 3, '#efe6d2'); }

/* ---------- Farbstimmung ---------- */
let VIG = null;
function vignette() { const [c, g] = cvp(VW * 2, VH * 2); c.whole = 1; c.lw = VW; c.lh = VH; const m = g.createRadialGradient(VW, VH, Math.min(VW, VH) * 0.869, VW, VH, Math.hypot(VW, VH) * 1.06); m.addColorStop(0, 'rgba(10,5,4,0)'); m.addColorStop(1, 'rgba(9.3,5,4.35,0.59)'); g.fillStyle = m; g.fillRect(0, 0, VW * 2, VH * 2); return c; }
function grade() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const eye = S && S.eyeOn; if (eye) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.75)'; ctx.fillRect(0, 0, VW, VH); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = 'rgba(220,120,40,.4)'; ctx.fillRect(0, 0, VW, VH); ctx.globalCompositeOperation = 'source-over'; }
  if (eye) { for (const f of foes) { const x = f.x - cam.x, y = f.y - 16 - cam.y; P(ctx, '#d8261c', x - 4, y, 9, 1); P(ctx, '#d8261c', x, y - 4, 1, 9); } }
  if (!VIG || VIG.lw !== VW || VIG.lh !== VH) VIG = vignette(); ctx.drawImage(VIG, 0, 0);
}
/* lange Schatten je nach Sonnenstand */
const SIL = new Map(); function sil(s) { let c = SIL.get(s); if (!c) { let g; const q = hdOf(s);[c, g] = cvp(q.width, q.height); g.drawImage(q, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c0f12'; g.fillRect(0, 0, c.width, c.height); SIL.set(s, c); } return c; }
let sunK = 0, sunA = 0; function sun() { const t = S.t; if (t > 5.8 && t < 19.6) { sunK = clamp((t - 12.6) / 4.64, -1.64, 1.64); sunA = 0.309 * Math.min(1, (t - 5.8) / 1.2, (19.6 - t) / 1.2); } else { sunK = .6; sunA = .13; } }
function cast(s, x, y, sx = 0, sy = 0, sw = s.width, sh = s.height, fx = 1) { ctx.save(); ctx.globalAlpha = sunA; ctx.transform(fx, 0, -sunK, -(0.348 + Math.abs(sunK) * 0.111), x | 0, y | 0); ctx.drawImage(sil(s), sx, sy, sw, sh, -sw / 2 | 0, -sh, sw, sh); ctx.restore(); }

/* ---------- Spuren, Wetter, Tiere, Klang ---------- */
let stains = [], prints = [], corpses = [], bombs = [], weeds = [], birds = [], rainK = 0, boltT = 0, stepT = 0, ambT = 0, windN = null, rainG = null, area1 = '', barkT = 0, barkK = '';
function stain(x, y, r) { stains.push({ x, y, r, t: 40, s: Math.random() * 99 | 0 }); if (stains.length > 60) stains.shift(); }
function steps(dt, kind) { stepT -= dt * (p.sprint ? 1.5 : 1); if (stepT > 0) return; stepT = .31; if (AC && !muted) nz(kind === 'wood' ? 420 : 900, 1, kind === 'wood' ? .16 : .07, .05); if (kind !== 'wood') { prints.push({ x: p.x + (prints.length % 2 ? 2 : -2), y: p.y, t: 9 }); if (prints.length > 50) prints.shift(); } }
function ambience(dt) {
  for (const a of [stains, prints, corpses]) for (const q of a) q.t -= dt; stains = stains.filter(q => q.t > 0); prints = prints.filter(q => q.t > 0); corpses = corpses.filter(q => q.t > 0);
  if (!calm) { if (weeds.length < 2 && Math.random() < dt * .12) weeds.push({ x: cam.x - 20, y: cam.y + rand(40, VH), v: rand(34, 60), t: 0 }); for (const w of weeds) { w.x += w.v * dt; w.t += dt; } weeds = weeds.filter(w => w.x < cam.x + VW + 60 && w.t < 30);
    if (!isDark() && birds.length < 1 && Math.random() < dt * .06) for (let i = 0; i < 3; i++) birds.push({ a: i * 2.1, x: p.x + rand(-60, 60), y: p.y + rand(-50, 20), r: 40 + i * 14, t: 0 }); for (const b of birds) { b.a += dt * .5; b.t += dt; b.x += dt * 7; } birds = birds.filter(b => b.t < 28);
    if (Math.random() < dt * 3 && !(S.rain > 0)) parts.push({ x: cam.x - 4, y: cam.y + rand(0, VH), vx: rand(50, 110), vy: rand(-32, -26), l: rand(2, 5), c: 'rgba(214,184,140,.5)', s: 1, dust: 1 }); }
  if (S.rain > 0) { S.rain -= dt; rainK = Math.min(1, rainK + dt * .3); for (const i in S.plots) S.plots[i].w = WET; if (!winter() && Math.random() < dt * .05) { boltT = .35; if (AC && !muted) setTimeout(() => AC && nz(240, .5, .7, 1.4, 'lowpass', 60), 500); } } else rainK = Math.max(0, rainK - dt * .3); boltT = Math.max(0, boltT - dt);
  if (rainG && AC) rainG.gain.setTargetAtTime(muted || inRoom ? 0 : (winter() ? 0 : rainK * .16), AC.currentTime, .4);
  if (AC && !muted) { if (!windN) { const mk = (f, q) => { const s = AC.createBufferSource(); s.buffer = noiseB; s.loop = true; const b = AC.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const g = AC.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(master); s.start(); return [g, b]; }; windN = mk(420, 1.4); rainG = mk(2600, .4)[0]; } windN[0].gain.setTargetAtTime(inRoom ? .01 : .035 + Math.sin(time * .37) * .02 + Math.sin(time * .11) * .015, AC.currentTime, .5); windN[1].frequency.setTargetAtTime(380 + Math.sin(time * .23) * 140, AC.currentTime, .8);
    ambT -= dt; if (ambT <= 0) { ambT = isDark() ? rand(.5, 1.4) : rand(4, 11); if (isDark()) { if (Math.random() < .04) { tn(420, 720, .05, .5, 'sine'); tn(720, 430, .05, 1.1, 'sine', .5); } else for (let i = 0; i < 3; i++) tn(4300, 4200, .011, .035, 'sine', i * .06); } else if (birds.length) tn(1300, 820, .025, .35, 'sawtooth'); } }
}
function atmosphere(dt) {
  if (S.pro) return; calStep(dt);
  if (!S.hellHint && S.q >= 4 && !raid && S.t > 8 && S.t < 18) { S.hellHint = 1; toast('Nördlich deines Farmhauses ist ein steinernes Tor aufgetaucht. Es glüht.', true); sfx('horn'); }
  const tx = p.x / T, ty = p.y / T, a = ty < 0 ? northArea(tx, ty) : ty > 63.5 ? southArea(tx, ty) : Math.hypot(p.x - PORTAL.x, p.y - PORTAL.y) < 75 ? 'Das Höllentor' : tx < 64 && ty < 17 ? 'Steinbruch' : tx < 7.5 && ty > 30 && ty < 39 ? 'Rand des Rabenholzes' : tx < 64 ? 'Quill-Farm' : Math.hypot(p.x - CAMP.x, p.y - CAMP.y) < 170 ? 'Lager der Aschebande' : tx > 104 && ty > 53 ? 'Quill-Mine' : tx > 79 && ty > 51 ? 'Viehmarkt' : tx > 88 && tx < 98 && ty > 20 && ty < 26.4 ? 'Casino' : tx > 79 && ty > 18 && ty < 29.4 ? 'Oberstadt' : tx > 79 && ty > 18 ? 'Cinder Creek' : ''; if (a && a !== area1) { if (area1 || S.stage !== '') if (!raid && $('card').className !== 'on') bigCard(a, NSUB[a] ? NSUB[a] : a === 'Cinder Creek' ? rank()[1] : a === 'Oberstadt' ? 'Schule, Hotel und Wohnhäuser' : a === 'Casino' ? S.town.casino ? 'Zur letzten Karte' : 'Hier soll gebaut werden' : a === 'Quill-Farm' ? 'Dein Land' : a === 'Das Höllentor' ? 'Es war gestern noch nicht hier' : a === 'Viehmarkt' ? 'Kühe, Schweine, Schafe' : a === 'Rand des Rabenholzes' ? 'Dahinter beginnt die Jagd' : a === 'Steinbruch' ? 'Hier liegt guter Stein' : a === 'Quill-Mine' ? 'Seit dem Einsturz verlassen' : 'Betreten auf eigene Gefahr'); area1 = a; }
  barkT -= dt; if (barkT <= 0) { barkT = .5; let hitK = ''; for (const k in TOWN) if (!canEnter(k) && Math.hypot(TOWN[k].npc.x - p.x, TOWN[k].npc.y - p.y) < 74) hitK = k; if (hitK && hitK !== barkK && !raid) { const B = { hall: ['Die Straße gehört wieder uns. Fast.', 'Sieh dich um. Das war einmal eine Stadt.'], store: ['Frische Ware? Lass sehen.', 'Pass auf die dritte Stufe auf.'], smith: ['Riechst du das? Eisen und Regen.', 'Zeig mir mal deinen Hahn. Der klemmt.'], sheriff: ['Augen nach Norden, Kopf unten.', 'Ich habe seit Dienstag nicht geschlafen.'], saloon: ['Komm rein, stirb nicht vor der Tür.', 'Heute nur Wasser. Gestern auch.'], doctor: ['Du humpelst. Lüg mich nicht an.', 'Wieder Staub in der Lunge?'], station: ['Hörst du die Schienen? Ich auch nicht.', 'Der Osten wartet nicht ewig.'], casino: S.town.casino ? ['Komm rein. Der Tisch ist noch warm.', 'Du siehst nach Glück aus. Oder nach Fieber.'] : ['Stell dir hier Lampen vor. Viele Lampen.', 'Hast du Wendell schon gefragt?'] }[hitK]; $('bark').innerHTML = `<b>${WHO[hitK].n}:</b> ${fm(pick(B))}`; $('bark').className = 'on'; setTimeout(() => $('bark').className = '', 4200); barkT = 14; } barkK = hitK; }
  if (isKr() && bossRef && !S.met2 && dist(p, bossRef) < 150) { S.met2 = 1; const b = bossRef; scene([['Silas Krähe', 'Ich habe dich im Dreck liegen lassen.'], ['Du', 'Du hättest nachsehen sollen.'], ['Silas Krähe', 'Diesmal sehe ich nach.']], () => b.ag = 1); }
}
/* Dynamit */
function throwDyn(f) { const a = Math.atan2(p.y - f.y, p.x - f.x), d = Math.min(150, dist(f, p)); bombs.push({ x0: f.x, y0: f.y - 16, x1: p.x + rand(-14, 14), y1: p.y + rand(-10, 10), t: 0, d: .7, fuse: .75 }); sfx('miss'); }
function bombStep(dt) { for (const b of bombs) { b.t += dt; const k = Math.min(1, b.t / b.d); b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k - Math.sin(k * Math.PI) * (b.h || 34); if (b.t > b.d + b.fuse) { b.dead = 1; shake = 9; sfx('boom'); stain(b.x1, b.y1, -16); for (let i = 0; i < 34; i++) parts.push({ x: b.x1, y: b.y1 - 4, vx: rand(-110, 110), vy: rand(-130, 30), l: rand(.3, .9), c: pick(['#ffd06a', '#e0762c', '#5a4a42', '#3a302c', '#b99a78']), s: 1 + Math.random() * 2 | 0 }); flash.push({ x: b.x1, y: b.y1 - 6, l: .12, a: 0 }); const d = Math.hypot(p.x - b.x1, p.y - b.y1); if (d < 40) hurtMe(34 * (1 - d / 60), Math.atan2(p.y - b.y1, p.x - b.x1)); for (const f of foes) if (f.k !== 'boss' && Math.hypot(f.x - b.x1, f.y - b.y1) < 36) hurtFoe(f, 40, 0, 0); } } bombs = bombs.filter(b => !b.dead); }
