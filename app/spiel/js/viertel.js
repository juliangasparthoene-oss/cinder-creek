'use strict';
/* Neue Viertel: Läden und Wohnhäuser, in die mit jedem wiederaufgebauten Geschäft Leute ziehen */
const HOMES = [
  { id: 'back', x: 100, y: 24, w: 5, need: 1, n: 'Bäckerei', sign: 'BROT', wall: '#c8a878', trim: '#f0e0bc', signCol: '#7a3a22', awn: '#a0522d', seed: 21, l: ['Zwei Brote sind noch warm. Die Mine hat sie bestellt und nie abgeholt.', 'Ich fange um drei Uhr an. Um diese Zeit ist die Stadt am ehrlichsten.'], z: 'Der Ofen glüht noch. Aus dem Fenster riecht es nach Roggen.' },
  { id: 'bell', x: 83, y: 24, w: 5, need: 1, n: 'Haus der Familie Bell', wohn: 1, f: 'sepia(.25) hue-rotate(-14deg)', l: ['Wir sind mit einem Koffer gekommen. Jetzt haben wir zwei und ein Dach.', 'Die Kinder haben deinem Hund einen Namen gegeben. Er hört nicht darauf.'], z: 'Drinnen liest jemand vor. Du klopfst lieber nicht.' },
  { id: 'post', x: 142, y: 34, w: 5, need: 2, n: 'Poststation', sign: 'POST', wall: '#7c8a94', trim: '#dcd6c2', signCol: '#22384a', awn: '#38546a', seed: 22, l: ['Drei Briefe für Leute, die es nicht mehr gibt. Ich hebe sie trotzdem auf.', 'Aus Silver Ridge fragt jemand, ob man hier wieder leben kann. Was soll ich schreiben?'], z: 'Die Klappe ist zu. Dahinter tickt eine Uhr.' },
  { id: 'okafor', x: 114, y: 24, w: 5, need: 2, n: 'Haus der Okafors', wohn: 1, f: 'hue-rotate(28deg) saturate(.7)', l: ['Mein Mann arbeitet bei Juno am Blasebalg. Abends ist er schwärzer als die Nacht.', 'Im Garten wächst noch nichts. Aber er gehört uns.'], z: 'Hinter dem Vorhang bewegt sich ein Licht.' },
  { id: 'blatt', x: 133, y: 34, w: 6, need: 3, n: 'Cinder Creek Herald', sign: 'HERALD', wall: '#9a8a6a', trim: '#e8dcb8', signCol: '#2c2622', awn: '#4a4038', seed: 23, l: ['Ich drucke nur, was stimmt. Deshalb ist die Zeitung so dünn.', 'Über dich schreibe ich erst, wenn du fertig bist. Oder tot. Je nachdem.'], z: 'Die Druckerpresse steht still. Morgen steht etwas darin.' },
  { id: 'hotel', x: 124, y: 24, w: 8, need: 4, n: 'Hotel Meridian', sign: 'HOTEL MERIDIAN', wall: '#8a5a50', trim: '#ecd8b0', signCol: '#3a2030', awn: '#6a2c3c', arch: 1, seed: 24, l: ['Zimmer vier hat Aussicht auf den Galgen. Es ist unser billigstes.', 'Letzte Woche waren wir zum ersten Mal ausgebucht. Ich habe die Kerzen nachgezählt vor Freude.'], z: 'Der Nachtportier schläft mit dem Schlüsselbund auf der Brust.' },
  { id: 'schule', x: 136, y: 24, w: 6, need: 5, n: 'Schulhaus', sign: 'SCHULE', wall: '#a4482f', trim: '#f0e4c8', signCol: '#26343a', awn: '#5a2a22', tower: 1, seed: 25, l: ['Elf Kinder, vier Bücher. Wir kommen zurecht.', 'Heute haben sie die Stadt gemalt. Auf jedem Bild ist deine Farm zu sehen.'], z: 'Auf der Tafel steht noch das Datum von heute.' },
  { id: 'lind', x: 145, y: 24, w: 5, need: 6, n: 'Haus der Lindqvists', wohn: 1, f: 'hue-rotate(-26deg) brightness(1.08)', l: ['Von hier sieht man abends beide Straßen leuchten. Früher war da nur Dunkel.', 'Wir hatten Angst vor diesem Land. Jetzt haben wir Hühner.'], z: 'Jemand spielt leise auf einer Mundharmonika.' },
  { id: 'moss', x: 144, y: 45, w: 5, need: 3, n: 'Haus der Witwe Moss', wohn: 1, f: 'grayscale(.35) brightness(.96)', l: ['Mein Mann liegt drüben am Westrand. Sonntags erzähle ich ihm, was wieder steht.', 'Setz dich ruhig. Die Bank ist für alle da.'], z: 'Eine Kerze steht im Fenster, wie jede Nacht.' }
];
const homeUp = h => !S || S.pro ? !S : restored() >= h.need;
for (const h of HOMES) {
  if (h.wohn) { const s = fSpr('house', 2), old = fSpr('house', 1), mk = (q, f) => { const [c, g] = cv(q.width, q.height); g.filter = f; g.drawImage(q, 0, 0); return c; }; h.spr = mk(s, h.f); h.old = mk(old, 'grayscale(.75) brightness(.55) contrast(.9)'); }
  else { h.spr = facade(h); h.old = facade({ ...h, ruin: 1 }); }
  for (let y = h.y - 4; y < h.y; y++) for (let x = h.x; x < h.x + h.w; x++) townSolid[TI(x, y)] = 1;
}
const homeDoor = h => ({ x: (h.x + h.w / 2) * T, y: h.y * T + 8 });
/* Gärten hinter und neben den Wohnhäusern */
const GARD = [[81.6, 28.6], [84.4, 28.8], [114.6, 28.8], [117.4, 28.6], [146, 28.7], [149, 28.8], [143.4, 40.6], [146.4, 40.4], [150.2, 45.6]];
function drawViertel(push, lights, SH, dk) {
  for (const h of HOMES) {
    const x = h.x * T, y = h.y * T, m = x + h.w * 8; if (Math.abs(m - cam.x - VW / 2) > VW / 2 + 110 || y < cam.y - 20 || y > cam.y + VH + 110) continue;
    const on = homeUp(h), s = on ? h.spr : h.old; SH.push([s, m, y + 1]);
    push(y - 1, () => { ctx.drawImage(s, m - s.width / 2 | 0, y - s.height + (h.wohn ? 1 : 3)); if (on && dk && !h.wohn) for (const u of [-25, 14]) glow(m + u, y - s.height + 53, 11, 14); if (on && dk && h.wohn) for (const u of [-26, 15]) glow(m + u, y - 21, 11, 11); if (on && h.wohn && Math.random() < .04) parts.push({ x: m + 27, y: y - s.height, vx: rand(-3, 8), vy: -26, l: 1.3, c: 'rgba(190,180,172,.6)', s: 2 }); });
    if (on) lights.push([m - 22, y - 8, 50], [m + 22, y - 8, 50]);
  }
  if (!S.pro) GARD.forEach(([x, y], i) => { const h = HOMES.filter(h => h.wohn)[Math.min(3, i / 2 | 0)]; if (homeUp(h)) push(y * T, () => ctx.drawImage(BED, x * T - 13 | 0, y * T - 14 | 0)); });
}
function doorNear() {
  if (S.pro || MN || raid) return null;
  for (const h of HOMES) { const d = homeDoor(h); if (Math.hypot(d.x - p.x, d.y - p.y) < 22) return { x: d.x, y: d.y - 52, n: h.n, life: () => { const nacht = S.t > 20.5 || S.t < 6; sfx('gate'); toast(!homeUp(h) ? `${h.n}: noch leer. Hier zieht jemand ein, wenn mehr Geschäfte wieder stehen.` : nacht ? h.z : `„${h.l[(S.day + h.x) % h.l.length]}“`); } }; }
  return null;
}
{ const f = lifeNear; lifeNear = () => f() || doorNear(); }
{ const f = conStep; conStep = dt => { const n = S ? restored() : 0; f(dt); if (S && restored() > n) { const l = HOMES.filter(h => h.need === restored()).map(h => h.n); if (l.length) setTimeout(() => S && toast(`Die Stadt wächst. Neu bezogen: ${l.join(' und ')}.`), 6800); } }; }
PLACE.push(['nord', 'Oberstadt', 'Häuser, Schule und Hotel an der Nordstraße. Sie füllt sich mit jedem Geschäft, das wieder steht.', () => HOMES.find(h => h.id === 'schule').spr, 'Oberstadt']);

/* ---------- Umzug alter Spielstände auf die weitere Karte ---------- */
function weitMigrate(st) {
  if (st.weit) return; st.weit = 1; if (st.day === 1 && !st.q && !Object.keys(st.plots || {}).length && !(st.blds || []).length) return;
  const f = i => { i = +i; return Math.floor(i / 112) * W + Math.floor(MX(i % 112)); };
  for (const k of ['plots', 'gone', 'path']) if (st[k]) { const o = {}; for (const i in st[k]) o[f(i)] = st[k][i]; st[k] = o; }
  const px = o => { if (o && typeof o.x === 'number') o.x = MX(o.x / T) * T; };
  px(st); px(st.horse); px(st.gast); st.wun = null; if (st.schatz) st.schatz = { neu: st.schatz.g || 1 };
  st.umzug = 1; st.v21 = st.day > 1 ? 1 : 0;
}
/* nächstes freies Feld, das von der Farm aus erreichbar ist */
function freeAt(x, y) {
  const D = flow([TI(20, 31)]), tx = Math.floor(x / T), ty = Math.floor(y / T); let b = null, m = 1e9;
  for (let r = 0; r < 26 && !b; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const u = tx + i, v = ty + j; if (u < 1 || u >= W - 1 || v < 1 - NH || v >= H - 1 || D[TI(u, v)] === 65535 || blocked(u, v, 'p')) continue; const d = Math.hypot(i, j); if (d < m) { m = d; b = [u * T + 8, v * T + 8]; } }
  return b;
}
function weitFinish() {
  if (!S.umzug) return; delete S.umzug;
  const z = [[8, 23, 30, 41], [6, 20, 37, 45], [5, 18, 42, 51]][S.house.l - 1]; for (let y = z[1]; y < z[3]; y++) for (let x = z[0]; x < z[2]; x++) { const i = TI(x, y); if (objs[i]) { objs[i] = null; S.gone[i] = 1e6; } }
  for (const o of [p, S.horse, S.gast]) if (o && typeof o.x === 'number') { const q = freeAt(o.x, o.y); if (q && (blocked(o.x >> 4, Math.floor(o.y / T), 'p') || o !== S.horse)) { o.x = q[0]; o.y = q[1]; } }
  S.x = p.x; S.y = p.y; if (S.schatz && S.schatz.neu) { const g = S.schatz.neu; S.schatz = null; newHunt(g); }
}
