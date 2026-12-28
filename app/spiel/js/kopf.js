'use strict';
/* Kopfgeldjagd: Steckbriefe, Fährten, zehn Gesuchte mit eigener Kampfweise, Festnahme, Ablieferung. Dazu die Postkutsche */
const kgNew = () => ({ n: 0, al: 0, de: 0, fr: 0, l: [], d: -9, on: null, cap: null, done: {}, jail: null, co: 0, hn: 0, auf: null, log: [], top: 0, msg: 0 });
Object.assign(PEOPLE, {
  kg_cobb: person({ hat: '#3a2a20', band: '#c23b2c', coat: '#7a4a2a', shirt: '#d8c8a4', pants: '#2c2a30', hair: '#b06a30', scarf: '#a8281c', stache: '#b06a30' }),
  kg_crane: person({ hat: '#17151a', band: '#5a4a6a', coat: '#201c26', shirt: '#4a4456', pants: '#17151a', hair: '#c8c2b8', fem: 1, lk: 1, tail: 1, skin: '#e8cdb0' }),
  kg_hatch: person({ shirt: '#8c3a2a', vest: '#3a2c22', pants: '#4a3a2c', hair: '#2a1c14', beard: '#2a1c14', longbeard: 1, skin: '#c89470' }),
  kg_pruitt: person({ hat: '#6a5a3a', band: '#c8a050', shirt: '#b89a5a', vest: '#5a2a1c', pants: '#3a342c', beard: '#8a8276', skin: '#d0a07c', deco: (R, d) => { if (d !== 1) for (let i = 0; i < 4; i++) R('#c8281c', -9 + i * 5, -20, 3, 6, 1); } }),
  kg_varga: person({ hat: '#4a1a24', band: '#d8c69c', coat: '#5a1e2a', shirt: '#2a2028', pants: '#1c1a20', hair: '#140e10', fem: 1, lk: 1, tail: 1, skin: '#c89a78' }),
  kg_slate: person({ hat: '#121014', band: '#2a262c', coat: '#17151a', shirt: '#e8e2d2', pants: '#17151a', hair: '#8a8680', beard: '#8a8680', deco: (R, d) => { if (d !== 1) { R('#c8a050', -1, -22, 2, 9); R('#c8a050', -4, -19, 8, 2); } } }),
  kg_knox: person({ hat: '#2a4a46', band: '#e0b860', coat: '#2f5a54', shirt: '#e0d0b0', pants: '#33262e', hair: '#8c3a1c', fem: 1, lk: 1, tail: 1 }),
  kg_maddox: person({ hat: '#4a4e54', band: '#1c1c20', coat: '#5a6068', shirt: '#3a3e44', pants: '#2c2c32', beard: '#4a3a2e', skin: '#c08a68' }),
  kg_voigt: person({ hat: '#2a3650', band: '#d8b050', coat: '#2f4264', shirt: '#c8bca0', pants: '#3a4a66', beard: '#c8c4bc', hair: '#c8c4bc', deco: (R, d) => { if (d !== 1) for (const x of [-8, 6]) R('#d8b050', x, -24, 4, 2, 1); } }),
  kg_farrow: person({ hat: '#0e0c0f', band: '#a3130f', coat: '#3a0f10', shirt: '#17120f', pants: '#120f12', hair: '#e0dcd2', beard: '#e0dcd2', scarf: '#a3130f', eye: '#ffb43a' }),
  jaeger: person({ hat: '#5a4a34', band: '#1c1814', coat: '#6a5a42', shirt: '#8a8068', pants: '#3a342c', mask: '#3a4a3a' })
});
/* t: Stufe, r: Gegenden, c: Vorwurf, w: Kampfweise für den Steckbrief */
const WANT = {
  cobb: { n: 'Jasper Cobb', a: 'Schnellhand', t: 1, r: ['hoch', 'aue'], c: 'Zwei Morde beim Kartenspiel', w: 'Zieht blitzschnell und schießt drei Kugeln in einem Atemzug. Weicht Schüssen aus. Danach muss er nachladen.', q: 'Ich zähle bis eins.', s: 'Drei gegen einen, und der eine war ich. Schreib das auf.' },
  hatch: { n: 'Bo Hatcher', a: 'Der Ochse', t: 1, r: ['gras', 'aue'], c: 'Hat eine Bank geöffnet, mit der Schulter', w: 'Rennt dich um. Weich im letzten Moment aus, dann prallt er gegen den nächsten Felsen und ist benommen.', q: 'Aus dem Weg! Oder nein. Bleib da stehen.', s: 'Das Bett ist zu klein. Alles hier ist zu klein.' },
  varga: { n: 'Ilse Varga', a: 'Die Klinge', t: 1, r: ['kiefer', 'sumpf'], c: 'Hat neun Männern die Hutkrempe abgeschnitten, einem zu tief', w: 'Wirft Messer im Fächer und springt vor. Bleib in Bewegung und tritt sie weg.', q: 'Ich habe zwölf Messer. Zähl ruhig mit.', s: 'Sie haben mir elf Messer abgenommen. Sag es Amos nicht.' },
  crane: { n: 'Mabel Crane', a: 'Die Witwe', t: 2, r: ['salz', 'frost'], c: 'Vier Ehemänner, alle auf 200 Schritt', w: 'Trifft auf große Entfernung. Achte auf die rote Linie. Kommst du nah heran, verschwindet sie im Rauch.', q: 'Du stehst schön ruhig. Wie mein Dritter.', s: 'Setz dich weiter weg. So sehe ich dich besser.' },
  pruitt: { n: 'Ned Pruitt', a: 'Pulver-Ned', t: 2, r: ['hoch', 'salz'], c: 'Drei Brücken, ein Rathaus, eine Kirchturmspitze', w: 'Wirft Dynamit in Mustern und legt es dir vor die Füße, wenn du zu nah kommst.', q: 'Hörst du das? Nein? Gleich.', s: 'Wie bitte? Du musst lauter reden. Seit der Kirche höre ich links nichts.' },
  knox: { n: 'Vera Knox', a: 'Die Vielfache', t: 2, r: ['kiefer', 'sumpf'], c: 'Hat dieselbe Mine siebenmal verkauft', w: 'Umgibt sich mit Doppelgängern. Ein Treffer löst einen falschen auf. Nur die Echte blutet.', q: 'Welche von uns suchst du denn, Schatz?', s: 'Du bist sicher, dass du die Richtige hast? Ganz sicher?' },
  maddox: { n: 'Dutch Maddox', a: 'Eisenrücken', t: 3, r: ['gras', 'hoch'], c: 'Hat einen Panzerschrank gestohlen und trägt ihn', w: 'Hinter seiner Stahlplatte prallt alles ab. Geh um ihn herum, tritt zu oder warte, bis er schießt.', q: 'Schieß ruhig. Das macht nur Lärm.', s: 'Ohne die Platte ist mir kalt am Bauch.' },
  slate: { n: 'Amon Slate', a: 'Der Prediger', t: 3, r: ['frost', 'sumpf'], c: 'Brandstiftung, dreimal, jedes Mal sonntags', w: 'Ruft seine Gemeinde. Solange jemand neben ihm steht, trifft ihn kaum etwas. Räum erst die anderen weg.', q: 'Kniet nieder. Ihr alle. Auch du.', s: 'Ich bete für dich. Es ist kein nettes Gebet.' },
  voigt: { n: 'Harlan Voigt', a: 'Der Colonel', t: 3, r: ['salz', 'frost'], c: 'Fahnenflucht, mitsamt der Gatling', w: 'Trägt eine Gatling. Such Deckung, bis die Läufe glühen, dann hast du zwei Sekunden.', q: 'Regiment! Feuer frei! Das Regiment bin ich.', s: 'Name, Rang, und mehr sage ich nicht. Der Kaffee ist übrigens gut.' },
  farrow: { n: 'Nick Farrow', a: 'Der Letzte seiner Art', t: 4, r: ['frost', 'gras'], c: 'Alles, was auf den anderen Zetteln steht', w: 'Er hat den anderen neun beigebracht, was sie können. Rechne mit allem.', q: 'Neun hast du. Von mir haben sie es gelernt.', s: 'Vierzig Jahre hat mich keiner gefangen. Setz dich. Erzähl mir, wie du es gemacht hast.' }
};
const KGK = Object.keys(WANT), KGHP = { cobb: 330, hatch: 480, varga: 330, crane: 380, pruitt: 480, knox: 430, maddox: 520, slate: 620, voigt: 780, farrow: 1150 }, KGDM = { cobb: 9, hatch: 20, varga: 10, crane: 15, pruitt: 10, knox: 11, maddox: 9, slate: 11, voigt: 8, farrow: 12 };
for (const k of KGK) FOE['kg_' + k] = { hp: KGHP[k], sp: { hatch: 50, maddox: 40, voigt: 32, varga: 74, farrow: 62 }[k] || 56, dmg: KGDM[k], r: { hatch: 26, varga: 17 }[k] || 200, cd: 1.5, gun: ['hatch', 'varga', 'pruitt'].includes(k) ? 0 : 1 };
FOE.jaeger = { hp: 74, sp: 54, dmg: 13, r: 165, cd: 1.4, gun: 1 };
FNAME.jaeger = ['Kopfgeldjäger', 'Reitet hinter allen her, auf die Geld ausgesetzt ist. Auch hinter dir.'];
const KREG = {
  hoch: { n: 'Rotes Hochland', b: [8, -33, 100, -9], f: (x, y) => biome(x, y) === 0, m: [88, -20] }, kiefer: { n: 'Kiefernhöhen', b: [8, -70, 88, -39], f: (x, y) => biome(x, y) === 1, m: [30, -50] }, salz: { n: 'Salzpfanne', b: [82, -70, 150, -39], f: (x, y) => biome(x, y) === 2, m: [120, -54] }, frost: { n: 'Frostkamm', b: [14, -99, 150, -76], f: (x, y) => biome(x, y) === 3, m: [80, -88] },
  aue: { n: 'Weidenaue', b: [10, 69, 150, 92], f: (x, y) => biomeS(x, y) === 0, m: [70, 78] }, sumpf: { n: 'Zypressensumpf', b: [6, 99, 62, 131], f: (x, y) => biomeS(x, y) === 1, m: [30, 114] }, gras: { n: 'Goldgrasebene', b: [68, 99, 152, 131], f: (x, y) => biomeS(x, y) === 2, m: [110, 114] }
};
const KVOR = ['Emmett', 'Clyde', 'Bess', 'Hank', 'Lottie', 'Virgil', 'Roy', 'Pearl', 'Abel', 'Mattie'], KNACH = ['Boone', 'Sutter', 'Grimes', 'Tully', 'Harker der Jüngere', 'Pike ohne Verwandtschaft', 'McCray', 'Dunn', 'Loomis', 'Yates'], KALI = { cobb: 'Lernte bei Cobb', hatch: 'Noch so ein Ochse', varga: 'Trägt Vargas Messer', crane: 'Zielt wie die Witwe', pruitt: 'Riecht nach Pulver', knox: 'Ist nie allein', maddox: 'Aus Eisen gemacht', slate: 'Predigt weiter', voigt: 'Drehte die Kurbel', farrow: 'Farrows Erbe' };
const kgName = o => o.nm || WANT[o.id].n, kgPay = (o, al) => Math.round([0, 160, 280, 440, 800][WANT[o.id].t] * (al ? 1.6 : 1) * (1 + Math.min(40, S.day) * .01 + (o.lv || 0) * .15) * rufKopf() * hd(1.25) / 5) * 5;
const kgFree = o => Math.round(kgPay(o, 0) * (rufL() < 0 ? 1.7 : 1.3) / 5) * 5;

/* ---------- Steckbriefe ---------- */
function kgFill() {
  const K = S.kg, up = K.n >= 6 ? 4 : K.n >= 3 ? 3 : K.n >= 1 ? 2 : 1, on = K.on || K.cap, have = o => K.l.some(q => q.id === o); if (on) return;
  if (S.day - K.d >= 4) { K.l = []; K.d = S.day; } let pool = KGK.filter(k => WANT[k].t <= up && !K.done[k] && !have(k) && (k !== 'farrow' || Object.keys(K.done).length >= 9)).sort(() => Math.random() - .5);
  while (K.l.length < 3) { const id = pool.shift(); if (id) { K.l.push({ id, rg: pick(WANT[id].r) }); continue; } const l = KGK.filter(k => k !== 'farrow' && K.done[k] && !have(k)); if (!l.length) break; const q = pick(l); K.l.push({ id: q, nm: pick(KVOR) + ' ' + pick(KNACH), lv: 1 + (K.n / 10 | 0), rg: pick(WANT[q].r) }); }
}
const kgFace = (o, z) => `<img class="wf" src="${uiURL(cut(PEOPLE['kg_' + o.id], 0, 0, 24, 24))}" alt="">`;
function kgPoster(o, i) {
  const W0 = WANT[o.id]; return `<article class="want"><h4>Gesucht</h4><small>tot oder lebendig</small>${kgFace(o)}<b>${kgName(o)}</b><em>${o.nm ? KALI[o.id] : `„${W0.a}“`}</em><p>${o.nm ? 'Tritt in große Fußstapfen und hinterlässt dabei Spuren' : W0.c}.</p><strong>${kgPay(o, 0)} $</strong><p class="al">lebendig ${kgPay(o, 1)} $</p><p class="wo">Zuletzt gesehen: ${KREG[o.rg].n}</p><p class="wo">${W0.w}</p>${i === undefined ? '' : btn('kgon:' + i, 'Fährte aufnehmen', !raid, 'main')}</article>`;
}
function kgStatus() {
  const K = S.kg; if (K.cap) return `<p>${kgName(K.cap)} ist ${K.cap.al ? 'gefesselt und lebt' : 'tot'}. Amos zahlt dir ${kgPay(K.cap, K.cap.al)} $. Bring ${K.cap.al ? 'deinen Fang' : 'die Leiche'} zum Brett vor seinem Büro.</p>`;
  const o = K.on; if (!o) return ''; return `<p>${o.st < 1 ? `Such im markierten Gebiet nach der ersten Spur: ${KREG[o.rg].n}.` : o.st < 3 ? `Folge den Fußspuren. Gefunden: ${o.st} von 3 Hinweisen.` : 'Du weißt, wo das Versteck ist. Folge den letzten Fußspuren.'} Noch ${Math.max(0, o.by - S.day)} ${o.by - S.day === 1 ? 'Tag' : 'Tage'}, dann ist die Fährte kalt.</p>`;
}
function kgRows() {
  kgFill(); const K = S.kg; let h = ''; if (rufL() <= -1) { const c = kgFine(); h += `<div class="repair"><div><b>${rufL() <= -2 ? 'Auch dein Gesicht hängt hier' : 'Dein Name steht auf einer Liste'}</b><p>${rufL() <= -2 ? `Auf dich sind ${c} $ ausgesetzt.` : 'Noch ohne Bild.'} Zahlst du die Strafe, ist dein Name wieder sauber.</p></div>${btn('kgfine', `Strafe zahlen ${c} $`, S.money >= c)}</div>`; }
  if (K.on || K.cap) h += `<div class="wants eins">${kgPoster(K.on || K.cap)}<div><h3>Deine Jagd</h3>${kgStatus()}${K.on ? btn('kgoff', 'Aufgeben') : ''}</div></div>`; else h += `<p class="note">Lebend bringen sie mehr Geld und mehr Ansehen. Du kannst immer nur einer Fährte folgen.</p><div class="wants">${K.l.map(kgPoster).join('')}</div>`;
  return h + `<p class="note">Bisher abgeliefert: ${K.al} lebendig, ${K.de} tot.${K.fr ? ` Laufen gelassen: ${K.fr}.` : ''}</p>`;
}
const kgFine = () => Math.max(60, Math.round(-S.ehre * 13 / 10) * 10);
function openKg() { panel = openKg; openPanel('<div><h2>Steckbriefe</h2><p>Das Brett vor dem Büro des Sheriffs</p></div>', kgRows(), 'paper wide'); }

/* ---------- Fährte ---------- */
let kgD = null, kgPa = null, kgPk = '';
function kgSpot(rg, from, lo, hi, open) {
  const R = KREG[rg], [x0, y0, x1, y1] = R.b, D = kgD; for (let n = 0; n < 900; n++) {
    let x, y; const wide = n > 600; if (from) { const a = rand(0, 6.283), d = rand(lo, hi) * (wide ? 1.3 : 1); x = Math.round(from[0] + Math.cos(a) * d); y = Math.round(from[1] + Math.sin(a) * d * .8); } else { x = ri(x0, x1); y = ri(y0, y1); }
    if (x < 5 || x > W - 6 || y < 6 - NH || y > H - 6 || Math.abs(y - 32) < 34 || !wide && (x < x0 - 6 || x > x1 + 6 || y < y0 - 4 || y > y1 + 4)) continue; const i = TI(x, y), px = x * T + 8, py = y * T + 8; if (D[i] === 65535 || blocked(x, y, 'e') || objs[i] || !from && !R.f(px, py)) continue;
    if (y > 64 && rivD(px, py) < 12 || y < 0 && y > -73 && inDen(px, py) > -30) continue; let ok = 1; for (const k in NCAMP) if (Math.hypot(NCAMP[k].x - x, NCAMP[k].y - y) < 12) ok = 0; for (const k in NFOLK) if (Math.hypot(NFOLK[k].x / T - x, NFOLK[k].y / T - y) < 5) ok = 0; if (!ok) continue;
    if (open) { let c = 0; for (let b = -2; b < 3; b++) for (let a = -3; a < 4; a++) if (blocked(x + a, y + b, 'e')) c++; if (c > (n > 400 ? 9 : 4)) continue; } return [x, y];
  } return null;
}
function kgStart(o) {
  kgD = flow([TI(118, 38)]); let pts = null; for (let n = 0; n < 12 && !pts; n++) { const a = kgSpot(o.rg); if (!a) continue; const l = [a]; for (let i = 0; i < 3; i++) { const q = kgSpot(o.rg, l[l.length - 1], 13, 24, i === 2); if (!q) break; l.push(q); } if (l.length === 4) pts = l; } kgD = null; if (!pts) return false;
  /* der Suchkreis liegt nicht genau auf der Spur */
  const c = [pts[0][0] + rand(-6, 6), pts[0][1] + rand(-5, 5)]; S.kg.on = { ...o, st: 0, pts, c, by: S.day + 5, s: Math.random() * 99 | 0 }; S.kg.l = []; S.kg.d = -9; return true;
}
function kgPath() {
  const o = S.kg.on, k = o.st + '_' + o.pts[0] + o.pts[3]; if (k === kgPk) return kgPa; kgPk = k; kgPa = []; if (o.st < 1) return kgPa; const [x0, y0] = o.pts[o.st - 1], [x1, y1] = o.pts[o.st], D = flow([TI(x1, y1)]); let x = x0, y = y0;
  for (let n = 0; n < 400 && (x !== x1 || y !== y1); n++) { let b = D[TI(x, y)], u = 0, v = 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = D[TI(x + a, y + c)]; if (q === undefined || q >= b || a && c && (blocked(x + a, y, 'e') || blocked(x, y + c, 'e'))) continue; b = q; u = a; v = c; } if (!u && !v) break; x += u; y += v; kgPa.push([x * T + 8, y * T + 8, Math.atan2(v, u)]); } return kgPa;
}
const HIMM = ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'], kgDir = (a, b) => HIMM[(Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 4)) + 8) % 8];
const CLUE = [['Kalte Feuerstelle', ['Die Asche ist noch lauwarm. Bohnen, Kaffee, drei Zigarettenstummel.', 'Jemand hat das Feuer mit dem Stiefel ausgetreten, nicht mit Wasser. Eilig.']], ['Hufspuren', ['Ein Hufeisen fehlt, vorn links. Diese Spur erkennst du überall wieder.', 'Das Pferd lahmt. Weit kommt es nicht mehr.']], ['Stofffetzen', ['Ein Stück Mantel, am Dornbusch hängen geblieben. Noch nicht ausgeblichen.', 'Blut am Stoff, aber nicht viel. Schlechte Laune hat dein Ziel also auch.']], ['Leere Flasche', ['Billiger Whiskey. In den Staub daneben hat jemand seinen Namen geschrieben und wieder verwischt.', 'Die Flasche liegt mit dem Hals in Laufrichtung. So ordentlich sind nur Betrunkene.']]];
function kgClue() {
  const o = S.kg.on, i = o.st, C = CLUE[(o.s + i) % 4], a = o.pts[i], b = o.pts[i + 1], d = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2 / 5) * 5; o.st++; sfx('dig'); puff(a[0] * T + 8, a[1] * T + 6, '#c9a27a', 8); kgBark(C[0], `${C[1][(o.s + i) % 2]} ${o.st < 3 ? 'Die Fußspuren' : 'Die letzten Fußspuren'} führen nach ${kgDir(a, b)}, etwa ${d} Schritt.`);
  if (o.st === 1 && !S.kg.tip) { S.kg.tip = 1; setTimeout(() => S && toast(touch.on ? 'Folge den Fußspuren am Boden. Im Falkenblick leuchten sie.' : 'Folge den Fußspuren am Boden. Im Falkenblick (F) leuchten sie.'), 1200); } hud(true); save(true);
}
function kgBark(n, t) { clearTimeout(talkUse.t); $('bark').innerHTML = `<b>${n}:</b> ${fm(t)}`; $('bark').className = 'on'; talkUse.t = setTimeout(() => $('bark').className = '', 6500); }

/* ---------- Kampf ---------- */
const kgShot = (f, a, v = 185, dm = 1, l = 1.5) => { const q = v * hd(1.15); shots.push({ x: f.x + Math.cos(a) * 11, y: f.y - 16 + Math.sin(a) * 11, vx: Math.cos(a) * q, vy: Math.sin(a) * q, l, dmg: FOE[f.k].dmg * dm * (f.fake ? .4 : 1) * (1 + S.day * .01), tb: null }); };
const kgBang = (f, a, s = 'efire') => { flash.push({ x: f.x + Math.cos(a) * 15, y: f.y - 16 + Math.sin(a) * 15, l: .06, a }); sfx(s); }, kgLos = f => los(f.x, f.y - 8, p.x, p.y - 8);
/* Abstand halten und kreisen */
function kgMv(f, dt, d, a, lo, hi, sp) { if (!kgLos(f)) { if (fPlayer) flowStep(f, fPlayer, sp, dt); return false; } if (!f.fl) f.fl = Math.random() < .5 ? 1 : -1; if (Math.random() < dt * .35) f.fl *= -1; if (!step(f, d < lo ? a + Math.PI - f.fl * .5 : d > hi ? a + f.fl * .4 : a + f.fl * 1.55, sp, dt)) f.fl *= -1; faceFoe(f, a); return true; }
function kgSmoke(f, lo, hi) { puff(f.x, f.y - 10, '#cfc6c0', 26); for (let i = 0; i < 40; i++) { const a = rand(0, 6.283), r = rand(lo, hi), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * .8; if (blocked(x >> 4, Math.floor(y / T), 'e') || !los(p.x, p.y - 8, x, y - 8) || Math.hypot(x - f.hx, y - f.hy) > 300) continue; f.x = x; f.y = y; break; } puff(f.x, f.y - 10, '#cfc6c0', 18); sfx('swing'); }
const kgTnt = (f, x, y, d = .75, fuse = .7) => bombs.push({ x0: f.x, y0: f.y - 16, x1: x, y1: y, t: 0, d, fuse });
const kgPals = () => foes.filter(q => q.kgx && !q.dead);
function kgCall(f, n) { for (let i = 0; i < n; i++) { const q = foe(i % 3 === 2 ? 'rifle' : i % 2 ? 'knife' : 'bandit', f.x + rand(-46, 46), f.y + rand(-20, 34), { ag: 1, kgx: 1 }); puff(q.x, q.y - 6, '#cfc6c0', 8); } }
const KGA = {
  cobb(f, dt, d, a) {
    if (hardDodge(f, FOE[f.k], d, a, dt)) return; if (f.bu > 0) { f.bt -= dt; if (f.bt <= 0) { f.bt = .1; f.bu--; const q = turn(f.aa, a, .12) + rand(-.04, .04); f.aa = q; kgShot(f, q, 235); kgBang(f, q); if (!f.bu && ++f.sh >= 2) { f.sh = 0; f.ld = 1.7; say('MAGAZIN LEER', f.x, f.y - 48, '#cfc6a8'); sfx('load'); } } return; }
    if (f.aim > 0) { f.aim -= dt; if (f.aim > .16) f.aa = a; if (f.aim <= 0) { f.bu = 3; f.bt = 0; } return; } kgMv(f, dt, d, a, 70, 130, 56); if (f.cd <= 0 && d < 190 && kgLos(f)) { f.cd = rand(1.1, 1.7); f.aim = .5; f.aa = a; f.sh = f.sh || 0; }
  },
  hatch(f, dt, d, a) {
    if (f.dash > 0) { f.dash -= dt; f.f += dt * 20; const ok = moveEnt(f, Math.cos(f.aa) * 245 * dt, Math.sin(f.aa) * 245 * dt, 'e'); if (Math.random() < .5) puff(f.x, f.y, '#c9a27a', 2); if (!ok) { f.dash = 0; f.stun = 2.1; shake = 7; sfx('boom'); say('BENOMMEN', f.x, f.y - 48, '#ffc24a'); puff(f.x, f.y - 8, '#8a7458', 16); return; } if (!f.hit && d < 20) { f.hit = 1; if (p.roll > 0) dodged(); else { hurtMe(FOE[f.k].dmg * 1.2, f.aa); moveEnt(p, Math.cos(f.aa) * 26, Math.sin(f.aa) * 26, 'p'); } } if (f.dash <= 0) f.cd = 1; return; }
    if (f.pr > 0) { f.pr -= dt; if (f.pr > .22) f.aa = a; faceFoe(f, f.aa); if (f.pr <= 0) { f.dash = 1.05; f.hit = 0; sfx('growl'); } return; } if (foeWind(f, FOE[f.k], dt, d, a)) return;
    if (d < 27) { if (f.cd <= 0) { f.cd = 1.3; f.wind = .42; f.aa = a; faceFoe(f, a); } return; } if (f.cd <= 0 && d < 230 && kgLos(f)) { f.cd = 2; f.pr = .8; f.aa = a; return; } if (kgLos(f)) step(f, a, 60, dt); else if (fPlayer) flowStep(f, fPlayer, 60, dt);
  },
  varga(f, dt, d, a) {
    if (foeWind(f, FOE[f.k], dt, d, a)) return; if (f.aim > 0) { f.aim -= dt; f.aa = a; if (f.aim <= 0) { for (const q of [-.42, -.21, 0, .21, .42]) kgShot(f, f.aa + q, 200, .85, 1.1); sfx('swing'); f.cd = rand(.7, 1.1); f.nx = (f.nx || 0) + 1; } return; }
    kgMv(f, dt, d, a, 46, 96, 82); if (f.cd > 0) return; if ((f.nx || 0) % 3 === 2 && d < 100 && kgLos(f)) { f.nx++; f.wind = .3; f.aa = a; f.lgx = 1; f.cd = .9; } else if (d < 190 && kgLos(f)) f.aim = .42; else if (d < 24) { f.wind = .3; f.aa = a; f.cd = 1; }
  },
  crane(f, dt, d, a) {
    f.sm = (f.sm || 0) - dt; if (d < 74 && f.sm <= 0) { f.sm = 5.5; f.aim = 0; kgSmoke(f, 140, 200); f.cd = .5; return; }
    if (f.aim > 0) { f.aim -= dt; if (f.aim > .26) f.aa = turn(f.aa, a, dt * 3); if (f.aim <= 0) { kgShot(f, f.aa, 430, 2.1, 1.1); kgBang(f, f.aa, 'big'); shake = Math.max(shake, 3); if (++f.sh >= 3) { f.sh = 0; f.ld = 1.8; say('MAGAZIN LEER', f.x, f.y - 48, '#cfc6a8'); } } return; }
    kgMv(f, dt, d, a, 135, 200, 60); if (f.cd <= 0 && d < 270 && kgLos(f)) { f.cd = rand(.9, 1.4); f.aim = 1.05; f.aa = a; f.sh = f.sh || 0; }
  },
  pruitt(f, dt, d, a) {
    f.mi = (f.mi || 0) - dt; if (d < 48 && f.mi <= 0) { f.mi = 3.2; kgTnt(f, f.x, f.y, .1, .95); say('LAUF', f.x, f.y - 48, '#ffb04a'); f.run = 1.3; } if (f.run > 0) { f.run -= dt; if (!step(f, a + Math.PI, 104, dt)) f.run = 0; return; }
    if (f.aim > 0) { f.aim -= dt; faceFoe(f, a); if (f.aim <= 0) { f.pt = ((f.pt || 0) + 1) % 3; sfx('miss'); if (f.pt === 0) for (let i = 0; i < 5; i++) kgTnt(f, p.x + Math.cos(i * 1.257) * 52, p.y + Math.sin(i * 1.257) * 38, .8, .75); else if (f.pt === 1) for (const i of [-1, 0, 1]) kgTnt(f, p.x + Math.cos(a + 1.57) * i * 44, p.y + Math.sin(a + 1.57) * i * 34, .7, .6); else for (let i = 0; i < 3; i++) kgTnt(f, p.x + p.mx * (20 + i * 34) + rand(-6, 6), p.y + p.my * (20 + i * 28) + rand(-6, 6), .6 + i * .25, .5); } return; }
    kgMv(f, dt, d, a, 90, 155, 58); if (f.cd <= 0 && d < 210 && bombs.length < 4) { f.cd = rand(2.2, 2.9); f.aim = .55; }
  },
  knox(f, dt, d, a) {
    if (!f.fake) { f.sm = (f.sm === undefined ? .3 : f.sm) - dt; if (f.sm <= 0) { f.sm = 9.5; for (const q of foes) if (q.fake) q.dead = 1; const hp = f.hp, L = [f]; kgSmoke(f, 80, 140); for (let i = 0; i < 3; i++) { const q = { ...f, fake: 1, kg: 1, nm: '', cd: rand(.6, 1.8), aim: 0, fl: i % 2 ? 1 : -1 }; foes.push(q); kgSmoke(q, 70, 150); L.push(q); } f.hp = hp; say('WELCHE IST ES?', f.x, f.y - 52, '#e0b860'); } }
    if (f.aim > 0) { f.aim -= dt; if (f.aim <= 0) { for (const q of f.fake ? [0] : [-.12, .12]) kgShot(f, f.aa + q, 190); kgBang(f, f.aa); } return; } kgMv(f, dt, d, a, 80, 140, 60); if (f.cd <= 0 && d < 200 && kgLos(f)) { f.cd = rand(1.5, 2.3); f.aim = .5; f.aa = a; }
  },
  maddox(f, dt, d, a) {
    f.plate = 1; f.sa = turn(f.sa ?? a, a, dt * (f.open > 0 ? .4 : 1.5)); if (f.open > 0 && f.open < 50) f.open -= dt; if (f.shp === undefined) f.shp = 460;
    if (f.aim > 0) { f.aim -= dt; if (f.aim <= 0) { for (let i = 0; i < 7; i++) kgShot(f, f.sa + rand(-.32, .32), rand(170, 235), .8, .8); kgBang(f, f.sa, 'big'); shake = Math.max(shake, 3); f.open = Math.max(f.open || 0, 1.5); } return; }
    if (d > 74) { if (kgLos(f)) step(f, a, f.open > 0 ? 30 : 46, dt); else if (fPlayer) flowStep(f, fPlayer, 46, dt); } faceFoe(f, f.sa); f.aa = f.sa; if (f.cd <= 0 && d < 135 && kgLos(f)) { f.cd = rand(2.1, 2.8); f.aim = .6; }
  },
  slate(f, dt, d, a) {
    f.cl = (f.cl === undefined ? .8 : f.cl) - dt; const n = kgPals().length; if (f.cl <= 0 && n < 2) { f.cl = 11; kgCall(f, 3); say('ERHEBT EUCH', f.x, f.y - 50, '#e0b860'); sfx('horn'); } f.gd = n > 0;
    if (f.aim > 0) { f.aim -= dt; if (f.aim <= 0) { for (let i = -3; i <= 3; i++) kgShot(f, f.aa + i * .2, 120, 1, 2.2); kgBang(f, f.aa); } return; } kgMv(f, dt, d, a, 110, 170, 48); if (f.cd <= 0 && d < 220 && kgLos(f)) { f.cd = rand(2, 2.7); f.aim = .6; f.aa = a; }
  },
  voigt(f, dt, d, a) {
    if (f.aa === undefined) f.aa = a; f.heat = Math.max(0, (f.heat || 0) - dt / 2.4); f.aa = turn(f.aa, a, dt * (f.fire > 0 ? .72 : 3)); faceFoe(f, f.aa);
    if (f.pr > 0) { f.pr -= dt; if (f.pr <= 0) { f.fire = 2.6; f.b = 0; } return; }
    if (f.fire > 0) { f.fire -= dt; f.b -= dt; f.heat = 1; step(f, a, 16, dt); faceFoe(f, f.aa); while (f.b <= 0) { f.b += .08; f.n = (f.n || 0) + 1; const q = f.aa + rand(-.08, .08); kgShot(f, q, 215, .8, 1.3); if (f.n % 2) kgBang(f, q); } if (f.fire <= 0) { f.ld = 1.8; f.cd = 1.2; say('LAUF GLÜHT'.replace('Ü', 'U'), f.x, f.y - 48, '#ff9a3a'); } return; }
    kgMv(f, dt, d, a, 80, 150, 34); if (f.cd <= 0 && d < 230 && kgLos(f)) { f.pr = .85; sfx('load'); }
  },
  farrow(f, dt, d, a) {
    const ph = f.hp > f.max * .7 ? 0 : f.hp > f.max * .45 ? 1 : 2; if (ph !== (f.ph || 0)) { f.ph = ph; f.aim = f.bu = f.wind = f.pr = f.dash = 0; kgSmoke(f, 110, 170); shake = 6; toast(['', 'Farrow greift in seinen Mantel. Dynamit.', 'Farrow lässt die Waffen fallen und zieht zwei Messer.'][ph], true); if (ph === 1) kgCall(f, 2); }
    f.mix = (f.mix || 0) + dt; if (ph === 0) return f.mix % 14 < 9 || f.bu > 0 ? KGA.cobb(f, dt, d, a) : KGA.crane(f, dt, d, a); if (ph === 1) return KGA.pruitt(f, dt, d, a); f.mi = (f.mi || 0) - dt; if (f.mi <= -4) { f.mi = 0; kgSmoke(f, 50, 90); } KGA.varga(f, dt * 1.2, d, a);
  }
};
function kgAI(f, dt, d, a) {
  if (f.kn > 0) { f.kn -= dt; f.kneel = 1; f.d = 0; f.f = 0; f.aim = 0; if (f.kn <= 0) { f.kneel = 0; f.hp = f.max * .34; f.kns = 1; say('NICHT MIT MIR', f.x, f.y - 48, '#ff8a5a'); kgSmoke(f, 90, 140); toast(`${f.nm} ist wieder auf den Beinen.`, true); } return; }
  const home = Math.hypot(f.hx - f.x, f.hy - f.y); if (!f.ag) { if (d < 128 && kgLos(f)) f.ag = 1; if (home > 24 || f.st % 7 < 1) step(f, Math.atan2(f.hy - f.y, f.hx - f.x) + Math.sin(f.st) * .8, 22, dt); f.hp = Math.min(f.max, f.hp + dt * 40); if (!f.ag) return; }
  if (!f.seen && !f.fake) { f.seen = 1; const o = f.o; bigCard(f.nm, o.nm ? KALI[o.id] : `„${WANT[o.id].a}“`); kgBark(f.nm, o.nm ? 'Schon wieder jemand mit einem Zettel in der Hand.' : WANT[o.id].q); sfx('horn'); for (const q of foes) if (q.kgx) q.ag = 1; if (!bossRef) bossRef = f; }
  if (d > 430 || home > 400) { f.ag = 0; f.aim = f.fire = f.pr = f.dash = f.bu = 0; if (home > 200) { f.x = f.hx; f.y = f.hy; } return; }
  if (f.ld > 0) { f.ld -= dt; if (d < 140) { step(f, a + Math.PI, 30, dt); faceFoe(f, a); } return; } KGA[f.o.id](f, dt, d, a);
}
for (const k of KGK) NAI['kg_' + k] = kgAI;
/* vor dem Tod: Doppelgänger, Schutz der Gemeinde, Aufgeben. Liefert true, wenn der Treffer damit erledigt ist */
function kgYield(f, d, w) {
  if (f.fake) { f.dead = 1; puff(f.x, f.y - 12, '#cfc6c0', 22); say('FALSCH', f.x, f.y - 48, '#cfc6c0'); return true; } if (f.gd && !(f.kn > 0)) f.hp += d * .72;
  if (f.kn > 0) { if (f.ky > time || !w) { f.hp = f.khp; return true; } f.hp = 0; return false; }
  if (f.hp <= f.max * (f.kns ? .14 : .2)) { f.hp = f.khp = f.max * .08; f.kn = 11; f.ky = time + 1.1; f.aim = f.fire = f.pr = f.dash = f.bu = f.wind = f.lg = f.stun = 0; f.ld = 0; f.open = 0; f.kneel = 1; f.d = 0; shots = shots.filter(s => s.me); for (const q of foes) if (q.fake) q.dead = 1; mouse.down = false; touch.act = false; sfx('win'); say('ICH GEBE AUF', f.x, f.y - 48, '#ffe29a'); toast(`${f.nm} gibt auf. ${touch.on ? 'Geh hin und tippe auf „Nutzen“' : 'Geh hin und drücke E'}, um zu fesseln, oder schieß noch einmal.`); return true; }
  return false;
}
function kgEnd(f) { if (bossRef === f) bossRef = null; for (const q of foes) if (q.kgx || q.fake) { q.ag = 1; if (q.fake) q.dead = 1; } S.eye = Math.min(100, S.eye + 30); once('q_' + f.o.id); }
function kgDown(f) { kgEnd(f); const o = f.o; S.kg.on = null; S.kg.cap = { ...o, al: 0, gr: 1, x: f.x, y: f.y, t: 0 }; sfx('die'); shake = 6; stain(f.x, f.y, 7); S.stat.kills++; bigCard(o.nm || WANT[o.id].n, 'Tot'); toast(`Lade die Leiche auf und bring sie zu Amos. ${S.horse ? 'Auf dem Pferd geht es schneller.' : ''}`); hud(true); save(true); }
function kgLaw(f) { corpses.push({ k: f.k, x: f.x, y: f.y, fx: 1, t: 14 }); drop('money', Math.round(rand(8, 18)), f.x, f.y); sfx('die'); }
let kgF = null;
function kgCaught() {
  const f = kgF, o = f && f.o; if (!f || f.dead || !(f.kn > 0)) return; panel = kgCaught; panel.must = 1;
  openPanel(`${portrait(f.k)}<div><h2>${f.nm}</h2><p>Auf den Knien, die Hände oben</p></div>`, `<blockquote class="say">„${rufL() < 0 ? 'Du bist doch selbst keiner von den Guten. Wir können das regeln.' : 'Hör zu. Ich habe Geld. Niemand muss davon wissen.'}“</blockquote><div class="ans">${btn('kgtie', `Fesseln und zu Amos bringen<small>Lebendig ${kgPay(o, 1)} $, und dein Ruf steigt.</small>`, true, 'main')}${btn('kglet', `Laufen lassen, gegen ${kgFree(o)} $<small>Sofort auf die Hand. Dein Ruf sinkt deutlich.</small>`)}</div>`, 'paper talk');
}

/* ---------- Beute mitnehmen und abliefern ---------- */
const BRETT = { x: 122.6 * T, y: 35.4 * T }; let kgTr = [], kgAmb = 0, kgH = 0;
const kgSlow = () => S && S.kg && S.kg.cap && !S.kg.cap.gr && !MN && !S.pro ? p.ride ? .93 : S.kg.cap.al ? .9 : .78 : 1;
const nearLaw = () => Math.min(Math.hypot(BRETT.x - p.x, BRETT.y - p.y), Math.hypot(SPOTS.sheriff.x - p.x, SPOTS.sheriff.y - p.y)) < 40;
function kgPayOut() {
  const c = S.kg.cap, K = S.kg, m = kgPay(c, c.al), t = WANT[c.id].t; K.cap = null; S.money += m; K.n++; c.al ? K.al++ : K.de++; if (!c.nm) K.done[c.id] = c.al ? 2 : 1; if (c.al) K.jail = { id: c.id, nm: kgName(c), d: S.day }; trust('sheriff', c.al ? 5 : 3); fame((c.al ? 2 : 1) + (t > 2 ? 1 : 0), `${kgName(c)} ${c.al ? 'lebendig' : 'tot'} abgeliefert`);
  bigCard(`${m} $ Kopfgeld`, `${kgName(c)}, ${c.al ? 'hinter Gittern' : 'beim Bestatter'}`); sfx('win'); const it = rollArm(armLuck() + [0, .5, 1.5, 3, 5][t]); dropArm(it, p.x + 14, p.y + 14); if (t > 1) { S.runes += t; }
  toast(`Amos legt dir ${c.al ? 'wortlos noch' : 'zögernd'} eine beschlagnahmte Waffe dazu.${t > 1 ? ` In den Taschen fanden sich ${t} Runen.` : ''}`); if (c.id === 'farrow' && !c.nm) setTimeout(() => S && toast('Amos nimmt den Hut ab. „Zehn von zehn. Ich habe vierzig Jahre auf leere Nägel an dieser Wand gewartet.“'), 6500);
  if (K.n === 1) setTimeout(() => S && toast('Am Brett hängen ab jetzt auch gefährlichere Gesuchte.'), 6500); hud(true); save(true);
}
function kgLose(why) { const c = S.kg.cap; if (!c) return; S.kg.cap = null; S.kg.d = -9; kgAmb = 0; if (why) toast(why, true); hud(true); }
{ const f = die; die = function () { if (S && !S.pro && S.kg.cap) { S.kg.lost = kgName(S.kg.cap); kgLose(); } f(); }; }
function kgDay() {
  const K = S.kg; if (K.lost) K.msg = K.lost, K.lost = 0; if (K.on && S.day > K.on.by) { const n = kgName(K.on); K.on = null; K.d = -9; foes = foes.filter(f => !f.kg && !f.kgx); setTimeout(() => S && toast(`Die Fährte von ${n} ist kalt.`), 6500); } if (K.auf && S.day > K.auf.by) K.auf = null;
  if (rufL() >= 2 && Math.random() < .3) { const r = Math.random(); let s; if (r < .4) { S.tonic++; s = 'ein Tonikum'; } else if (r < .7) { S.ammo.rifle += 10; S.ammo.shot += 6; s = 'eine Schachtel Munition'; } else { const m = 20 + S.day; S.money += m; s = `ein Umschlag mit ${m} $`; } setTimeout(() => S && toast(`Vor deiner Tür liegt ${s}. Auf dem Zettel steht nur „Danke“.`), 7000); }
}

/* ---------- Postkutsche: an jedem zweiten Tag auf der Südstraße ---------- */
const KUTW = [[20, 73], [34, 75], [47, 74], [55.6, 72], [76, 76], [95, 74]].map(([x, y]) => [MX(x) * T, y * T]), KUTL = KUTW.reduce((s, q, i) => i ? s + Math.hypot(q[0] - KUTW[i - 1][0], q[1] - KUTW[i - 1][1]) : 0, 0);
const KUTP = person({ hat: '#4a3a2a', band: '#8a7a5a', coat: '#6a5236', shirt: '#c8b890', pants: '#3a342c', beard: '#a8a094' }); PEOPLE.kutscher = KUTP; let kut = null;
const kutAt = s => { for (let i = 1; i < KUTW.length; i++) { const a = KUTW[i - 1], b = KUTW[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === KUTW.length - 1) { const k = Math.min(1, s / l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } s -= l; } };
const kutDay = () => S.q > 4 && S.kg.co !== S.day && (!!S.kg.auf || S.day % 2 === 0 && S.t > 8 && S.t < 20);
function kutStep(dt) {
  if (!kut) { if (kutDay()) { const l = S.day % 4 < 2; kut = { s: l ? 0 : KUTL, dir: l ? 1 : -1, f: 0, m: '', t: 0 }; [kut.x, kut.y] = kutAt(kut.s); } return; } const k = kut, d = Math.hypot(k.x - p.x, k.y - p.y);
  if (!k.m && !kutDay() && d > 500) { kut = null; return; } if (k.m === 'rob') { if (!k.open && !foes.some(f => f.kut && !f.dead)) { k.open = 1; toast('Die Wachen sind erledigt. Die Kiste steht offen auf dem Bock.'); sfx('win'); } if (k.done || d > 700) { k.lv = (k.lv || 0) + dt; if (k.lv > 1.5) k.go = 1; } if (!k.go) { k.mv = 0; return; } }
  if (k.m === 'def') { if (d > 620) { S.kg.co = S.day; kut = null; toast('Die Kutsche ist ohne dich weitergefahren.', true); return; } k.w -= dt; if (k.n < 2 && k.w <= 0) { k.n++; k.w = 15; const n = 3 + Math.min(3, S.day / 12 | 0); for (let i = 0; i < n; i++) { const a = rand(0, 6.283); foe(['bandit', 'knife', 'rifle'][i % 3], k.x + Math.cos(a) * 170, k.y + Math.sin(a) * 110, { ag: 1, kut: 1 }); } toast('Hinterhalt! Schütze die Kutsche!', true); sfx('horn'); } if (foes.some(f => f.kut && !f.dead)) { k.mv = 0; return; } if (d > 170) { k.mv = 0; return; } }
  else if (!k.m && (d < 60 || mode === 'panel')) { k.mv = 0; return; }
  k.mv = 1; k.s += k.dir * dt * (k.go ? 92 : 44); k.f += dt * (k.go ? 9 : 5); if (k.s < 0 || k.s > KUTL) { k.s = clamp(k.s, 0, KUTL); if (k.m === 'def') return kutArr(); if (k.go) { kut = null; return; } k.dir *= -1; } [k.x, k.y] = kutAt(k.s);
}
function kutArr() { const m = Math.round((130 + S.day * 6) * (S.kg.auf && S.kg.auf.t === 'def' ? 1.6 : 1) / 5) * 5; S.kg.co = S.day; S.kg.auf = S.kg.auf && S.kg.auf.t === 'def' ? null : S.kg.auf; S.money += m; trust('station', 5); trust('hall', 3); fame(2, 'Die Postkutsche sicher begleitet'); bigCard('Die Post ist durch', `${m} $ für dein Geleit`); sfx('win'); kut = null; hud(true); save(true); }
function kutLoot() { const k = kut, m = Math.round((260 + S.day * 9) * (S.kg.auf && S.kg.auf.t === 'rob' ? 1.5 : 1) / 5) * 5; k.done = 1; S.kg.co = S.day; S.kg.auf = S.kg.auf && S.kg.auf.t === 'rob' ? null : S.kg.auf; S.money += m; drop('silber', 3, k.x, k.y + 10); if (Math.random() < .4) mapPiece('Zwischen den Briefen lag ein Stück einer Karte.'); trust('station', -8); trust('sheriff', -8); trust('dolores', 6); fame(-5, 'Die Postkutsche ausgeraubt'); bigCard(`${m} $ aus der Geldkiste`, 'Jemand hat dein Gesicht gesehen'); sfx('coin'); hud(true); save(true); }
function openKut() { panel = openKut; const l = rufL(); openPanel(`${portrait('kutscher')}<div><h2>Hiram Post</h2><p>Kutscher, Südstraße</p></div>`, `<blockquote class="say">„${l <= -2 ? 'Oh nein. Dich kenne ich. Vom Brett.' : l >= 2 ? 'Gott sei Dank, du bist es! Heute habe ich ein schlechtes Gefühl.' : 'Brr! Mach die Straße frei, die Post wartet nicht. Oder willst du mit?'}“</blockquote><div class="ans">${btn('kutdef', `Geleitschutz anbieten<small>${l <= -2 ? 'Dir vertraut Hiram die Post nicht an.' : 'Begleite die Kutsche ans Ende der Straße. Bringt Geld und Ansehen.'}</small>`, l > -2, 'main')}${btn('kutrob', '„Hände hoch, das ist ein Überfall!“<small>Vier Wachen, eine Geldkiste. Dein Ruf leidet sehr.</small>')}${btn('close', 'Gute Fahrt.')}</div>`, 'paper talk'); }

/* ---------- Takt ---------- */
/* Gegen starke Waffen halten Gesuchte mehr aus, sonst wäre der Kampf nach drei Sekunden vorbei */
const kgMight = () => clamp(Math.max(...['s', 'l'].map(k => eq(k) ? armS(eq(k)).dmg * dmgMul() : 0)) / 50, 1, 2.4);
function kgStep(dt) {
  if (S.pro) return; const K = S.kg; if (bossRef && bossRef.kg && !foes.includes(bossRef)) bossRef = null; if (MN) return; rufFolks(dt); kutStep(dt);
  if (K.msg) { kgH += dt; if (kgH > 6.5) { kgH = 0; toast(`${K.msg} ist entkommen, während du am Boden lagst.`, true); K.msg = 0; } }
  const o = K.on; if (o && !raid) { const [x, y] = o.pts[3], X = x * T + 8, Y = y * T + 8, d = Math.hypot(X - p.x, Y - p.y); if (d < 340 && !foes.some(f => f.kg)) { const W0 = WANT[o.id], f = foe('kg_' + o.id, X + 14, Y + 4, { kg: 1, o, nm: kgName(o) }); f.hp = f.max = f.max * (1 + (o.lv || 0) * .25) * kgMight(); if (!foes.some(q => q.kgx)) for (let i = 0; i < W0.t - 1; i++) { const q = foe(['bandit', 'knife', 'rifle'][i], X + rand(-50, 50), Y + rand(14, 44), { kgx: 1 }); q.hx = q.x; q.hy = q.y; } } }
  const c = K.cap; if (c && !c.gr) {
    if (!kgTr.length || Math.hypot(kgTr[0][0] - p.x, kgTr[0][1] - p.y) > 80) kgTr = [[p.x, p.y]]; if (Math.hypot(kgTr[0][0] - p.x, kgTr[0][1] - p.y) > 4) { kgTr.unshift([p.x, p.y]); kgTr.length = Math.min(kgTr.length, 8); }
    if (p.x < 78 * T || p.y > 54 * T || p.y < 20 * T) c.t = (c.t || 0) + dt; if (c.t > 14 && !c.am && !raid && !foes.some(f => f.ag)) { c.am = 1; if (Math.random() < .3 + WANT[c.id].t * .13) { let n = 0; for (let i = 0; i < 2 + WANT[c.id].t; i++) { const s = encSpot(130, 200); if (s) { foe(['bandit', 'knife', 'rifle'][i % 3], s[0], s[1], { ag: 1 }); n++; } } if (n) { toast(c.al ? `Freunde von ${kgName(c)} wollen dir deinen Fang abnehmen!` : 'Jemand will die Leiche zurück!', true); sfx('horn'); } } }
  }
  if (rufL() <= -2 && S.day >= K.hn && !raid && !foes.some(f => f.ag) && (p.x < 78 * T || p.y < 16 * T || p.y > 56 * T)) { K.hn = S.day + 2 + ri(0, 2); let n = 0; for (let i = 0; i < (rufL() < -2 ? 4 : 3); i++) { const s = encSpot(140, 210); if (s) { foe('jaeger', s[0], s[1], { ag: 1, law: 1 }); n++; } } if (n) { toast('Kopfgeldjäger! Dein Bild hängt am Brett, und sie wollen das Geld.', true); sfx('horn'); } else K.hn = S.day; }
}
/* ---------- Benutzen ---------- */
function kgNear() {
  if (S.pro || MN || raid || ZG) return null; const K = S.kg, c = K.cap, D = (x, y) => Math.hypot(x - p.x, y - p.y);
  const f = foes.find(f => f.kg && f.kn > 0 && !f.dead && D(f.x, f.y) < 30); if (f) return { x: f.x, y: f.y - 44, n: 'Fesseln', life: () => { kgF = f; kgCaught(); } };
  if (c && c.gr && D(c.x, c.y) < 28) return { x: c.x, y: c.y - 24, n: 'Leiche aufladen', life: () => { c.gr = 0; kgTr = []; sfx('pick'); hud(true); save(true); } };
  if (c && !c.gr && nearLaw()) return { x: p.x, y: p.y - 58, n: 'Bei Amos abliefern', life: kgPayOut };
  const o = K.on; if (o && o.st < 3) { const [x, y] = o.pts[o.st]; if (D(x * T + 8, y * T + 8) < 28) return { x: x * T + 8, y: y * T - 14, n: 'Spur untersuchen', life: kgClue }; }
  if (kut) { if (kut.m === 'rob' && kut.open && !kut.done && D(kut.x, kut.y) < 46) return { x: kut.x, y: kut.y - 50, n: 'Geldkiste nehmen', life: kutLoot }; if (!kut.m && S.kg.co !== S.day && D(kut.x, kut.y) < 56) return { x: kut.x, y: kut.y - 56, n: 'Postkutsche', life: openKut }; }
  if (S.q > 3 && D(BRETT.x, BRETT.y) < 24) return { x: BRETT.x, y: BRETT.y - 42, n: 'Steckbriefe', life: openKg }; return null;
}
{ const f = lifeNear; lifeNear = () => kgNear() || f(); }
Object.assign(ACT, {
  kg: () => openKg(), kgon: i => { const o = S.kg.l[+i]; if (!o || S.kg.on || S.kg.cap) return; if (!kgStart(o)) return toast('Amos schüttelt den Kopf. „Von dem fehlt gerade jede Spur.“'); sfx('gift' in SFX ? 'gift' : 'pick'); save(true); closePanel(); bigCard(kgName(o), `Zuletzt gesehen: ${KREG[o.rg].n}`); toast(`Das Suchgebiet ist auf deiner Karte markiert${touch.on ? '' : ' (M)'}. Du hast fünf Tage.`); },
  kgoff: () => { S.kg.on = null; S.kg.d = -9; if (bossRef && bossRef.kg) bossRef = null; foes = foes.filter(f => !f.kg && !f.kgx); save(true); panel(); }, kgfine: () => { const c = kgFine(); if (S.money < c) return; S.money -= c; S.ehre = -10; S.ruf = -1; S.kg.log.unshift([S.day, 'Strafe bezahlt', 1]); S.kg.log.length = Math.min(8, S.kg.log.length); sfx('coin'); toast('Amos nimmt deinen Zettel ab, faltet ihn und steckt ihn ein. „Für später.“'); save(true); panel(); },
  kgtie: () => { const f = kgF; if (!f || f.dead || !(f.kn > 0)) return closePanel(); f.dead = 1; kgEnd(f); S.kg.on = null; S.kg.cap = { ...f.o, al: 1, t: 0 }; kgTr = []; closePanel(); sfx('load'); toast(`${f.nm} ist gefesselt. Bring deinen Fang zum Brett vor dem Büro des Sheriffs.${S.horse ? ' Auf dem Pferd geht es schneller.' : ''}`); save(true); },
  kglet: () => { const f = kgF; if (!f || f.dead || !(f.kn > 0)) return closePanel(); const o = f.o, m = kgFree(o); f.dead = 1; kgEnd(f); for (const q of foes) if (q.kgx) q.dead = 1; puff(f.x, f.y - 8, '#cfc6c0', 16); S.kg.on = null; S.kg.d = -9; S.kg.fr++; S.money += m; fame(-3, `${f.nm} gegen Geld laufen lassen`); closePanel(); sfx('coin'); toast(`${m} $ auf die Hand. „Du hast was gut bei mir“, und weg ist dein Fang.`); save(true); },
  kutdef: () => { const k = kut; if (!k) return closePanel(); k.m = 'def'; k.n = 0; k.w = 7; k.dir = k.s < KUTL / 2 ? 1 : -1; closePanel(); toast('Bleib in der Nähe der Kutsche. Ohne dich hält sie an.'); }, kutrob: () => { const k = kut; if (!k) return closePanel(); k.m = 'rob'; k.open = 0; closePanel(); for (let i = 0; i < 4; i++) foe(i === 3 ? 'rifle' : 'wache', k.x + (i % 2 ? 40 : -40) + rand(-10, 10), k.y + (i < 2 ? 22 : -14), { ag: 1, law: 1, kut: 1 }); toast('Die Wachen springen ab!', true); sfx('horn'); },
  kgauf: t => { S.kg.auf = { t, by: S.day + 4 }; tk.line = t === 'def' ? 'Hiram fährt die Südstraße entlang, zwischen Westen und Osten. Auf Ihrer Karte ist er nicht zu übersehen. Danke.' : 'Südstraße. Alter Kutscher, vier Wachen, eine Kiste. Meinen Anteil hole ich mir selbst. Du behältst mehr als sonst.'; tkGo(); hud(true); }
});
TKX.push((k, c) => {
  if (k === 'sheriff') c.unshift(['kg', S.kg.cap ? 'Ich habe da jemanden für dich.' : 'Wen suchst du gerade?', 'Steckbriefe ansehen.', S.kg.cap ? 'main' : '']);
  if (k === 'hall' && rufL() >= 1 && !S.kg.auf && S.kg.co !== S.day) c.push(['kgauf:def', 'Braucht die Stadt Hilfe?', 'Geleitschutz für die Postkutsche, 60 % mehr Lohn.']);
  if (k === 'dolores' && rufL() <= -1 && !S.kg.auf && S.kg.co !== S.day) c.push(['kgauf:rob', 'Hast du Arbeit für jemanden wie mich?', 'Die Postkutsche, 50 % mehr Beute. Nichts für Helden.']);
});
/* ---------- Anzeige ---------- */
const kgKey = () => { const K = S.kg; return K && [K.on && K.on.st + '.' + K.on.by + K.on.id, K.cap && K.cap.gr + K.cap.id, K.auf && K.auf.t, kut && kut.m + (kut.open || 0) + (kut.done || 0), rufL()].join('_'); };
function kgHud() {
  if (S.pro || MN || raid || ZG || inRoom) return ''; const K = S.kg; let h = ''; if (K.cap) h = `<b>${kgName(K.cap)}</b><p>${K.cap.gr ? 'Lade die Leiche auf.' : `Bring ${K.cap.al ? 'deinen Fang' : 'die Leiche'} zum Brett vor dem Büro des Sheriffs.`}</p><i>${kgPay(K.cap, K.cap.al)} $</i>`;
  else if (K.on) h = `<b>Gesucht: ${kgName(K.on)}</b><p>${K.on.st < 1 ? `Finde die erste Spur: ${KREG[K.on.rg].n}.` : K.on.st < 3 ? 'Folge den Fußspuren.' : 'Folge den Spuren zum Versteck.'}</p><i>${K.on.st} / 3 Hinweise, bis Tag ${K.on.by}</i>`;
  if (kut && kut.m && !kut.done) h += `<b>Postkutsche</b><p>${kut.m === 'def' ? 'Bleib bei der Kutsche und schütze sie.' : kut.open ? 'Nimm die Geldkiste.' : 'Schalte die Wachen aus.'}</p>`; else if (K.auf && K.co !== S.day) h += `<b>${K.auf.t === 'def' ? 'Geleitschutz' : 'Dolores’ Tipp'}</b><p>Finde die Postkutsche auf der Südstraße.</p>`; return h ? `<div class="kgh">${h}</div>` : '';
}
/* Ziel für Pfeil und kleine Karte */
const kgGoal = () => { if (S.pro || MN || raid) return null; const K = S.kg; if (kut && (kut.m || K.auf)) return [kut.x, kut.y]; if (K.cap) return K.cap.gr ? [K.cap.x, K.cap.y] : [BRETT.x, BRETT.y]; if (K.on && K.on.st < 1) return [K.on.c[0] * T, K.on.c[1] * T]; return null; };
function kgArrow(cx, cy) { const g = kgGoal(); if (!g || mode !== 'play') return; const sx = g[0] - cx, sy = g[1] - cy; if (sx > 0 && sy > 0 && sx < VW && sy < VH) return; const a = Math.atan2(sy - VH / 2, sx - VW / 2), r = Math.min((VW / 2 - 30) / Math.abs(Math.cos(a) || .01), (VH / 2 - 48) / Math.abs(Math.sin(a) || .01)); ctx.save(); ctx.translate(cx + VW / 2 + Math.cos(a) * r | 0, cy + VH / 2 + Math.sin(a) * r | 0); ctx.rotate(a); for (const [c, k] of [['rgba(10,7,6,.8)', 1.35], ['#b08a3c', 1]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(6 * k, 0); ctx.lineTo(-3 * k, -3.4 * k); ctx.lineTo(-1.2 * k, 0); ctx.lineTo(-3 * k, 3.4 * k); ctx.fill(); } ctx.restore(); }
function kgMap(M, lab) {
  const K = S.kg, g = $('map').getContext('2d'); if (K.on) { const o = K.on, ring = (x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([5, 3]); g.beginPath(); g.arc(x * 4, y * 4, r * 4, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = .16; g.fillStyle = c; g.fill(); g.globalAlpha = 1; }; if (o.st < 1) { ring(o.c[0], o.c[1], 11, '#e0b040'); lab('ERSTE SPUR', o.c[0] * 4, o.c[1] * 4 - 56); } else { for (let i = 0; i < o.st; i++) M(o.pts[i][0], o.pts[i][1], '#e0b040', 3); g.fillStyle = '#ffe29a'; kgPath().forEach(([x, y], i) => i % 2 && g.fillRect(x / 4 - 1, y / 4 - 1, 2, 2)); } }
  M(BRETT.x / T, BRETT.y / T, '#e0b040', 4); if (kut && !kut.go) { M(kut.x / T, kut.y / T, '#f0e4c4', 5); lab('POSTKUTSCHE', kut.x / 4, kut.y / 4 - 14); }
}
const BRETTS = hdSpr(46, 44, g => { shade(g, '#4a3424', 8, 20, 6, 66, 1); shade(g, '#4a3424', 78, 20, 6, 66, 1); shade(g, '#6a4c34', 2, 8, 88, 50, 2); shade(g, '#4a3424', 0, 2, 92, 8, 2); for (const [x, y, w] of [[8, 16, 21], [35, 14, 22], [63, 17, 20]]) { shade(g, '#ddcfa6', x, y, w, 34, 0); rr(g, '#3a2a1e', x + 3, y + 3, w - 6, 3); oval(g, '#b8906c', x + w / 2, y + 15, 5, 6); rr(g, '#2a1c16', x + w / 2 - 7, y + 8, 14, 3, 1); rr(g, '#8c2418', x + 3, y + 25, w - 6, 4); rr(g, '#8a7a5c', x + 1 + w / 2, y + 1, 2, 2); } });
const kgBody = (x, y, fx) => { ctx.save(); drawLay(PEOPLE['kg_' + S.kg.cap.id], x, y, fx, 9); ctx.restore(); };
function drawKg(push, lights, SH) {
  if (S.pro) return; const K = S.kg, vis = (x, y, r = 60) => x > cam.x - r && x < cam.x + VW + r && y > cam.y - r && y < cam.y + VH + r + 30;
  if (S.q > 3 && vis(BRETT.x, BRETT.y)) { SH.push([BRETTS, BRETT.x, BRETT.y]); push(BRETT.y, () => { ctx.drawImage(BRETTS, BRETT.x - 23, BRETT.y - 43); if (!K.on && !K.cap && K.sd !== S.day || K.cap && !K.cap.gr) mark(BRETT.x, BRETT.y - 54, '#e0b040'); }); lights.push([BRETT.x, BRETT.y - 20, 40]); }
  const o = K.on; if (o) {
    const E = S.eyeOn; push(-1e9, () => { kgPath().forEach(([x, y, a], i) => { if (!vis(x, y, 10)) return; const c = Math.cos(a), s = Math.sin(a); for (const q of [0, 1]) { const m = q ? 1 : -1, u = x + c * (q * 8 - 4) - s * m * 2.4, v = y + s * (q * 8 - 4) + c * m * 2; if (E) { ctx.globalAlpha = .6 + .4 * Math.sin(time * 5 - i * .6); P(ctx, '#ffd86a', u - 2, v - 1.5, 4, 3); ctx.globalAlpha = 1; } else { ctx.globalAlpha = .5; P(ctx, '#e8cf98', u - 2.5, v - 1.2, 5, 3.6); ctx.globalAlpha = .95; P(ctx, '#1c0f0a', u - 2, v - 1.5, 4, 3); P(ctx, '#1c0f0a', u - 1.2 - c * 3.4, v - 1 - s * 2.8, 2.4, 2); ctx.globalAlpha = 1; } } }); });
    if (o.st < 3) { const [x, y] = o.pts[o.st], X = x * T + 8, Y = y * T + 8; if (vis(X, Y)) push(Y, () => { kgClueArt((o.s + o.st) % 4, X, Y); if (E || Math.hypot(X - p.x, Y - p.y) < 150) mark(X, Y - 26, '#e0b040'); }); }
    const [x, y] = o.pts[3], X = x * T + 8, Y = y * T + 8; if (vis(X, Y, 120)) { push(Y - 20, () => ctx.drawImage(TENT, X - 44 - TENT.width / 2 | 0, Y - 18 - TENT.height | 0)); push(Y, () => { shadow(X, Y, 18, 5); P(ctx, OUT, X - 7, Y - 3, 14, 4); P(ctx, '#6b4738', X - 6, Y - 2, 12, 2); flame(X, Y - 2, 9, 11); }); lights.push([X, Y - 4, 70 + Math.sin(time * 9) * 4]); } }
  for (const f of foes) if (f.kg && f.kn > 0) push(f.y + 1, () => { mark(f.x, f.y - 42, '#ffe29a'); P(ctx, OUT, f.x - 11, f.y + 4, 22, 4); P(ctx, '#e0b040', f.x - 10, f.y + 5, 20 * f.kn / 11, 2); });
  const c = K.cap; if (c) { const P0 = 'kg_' + c.id; if (c.gr) push(c.y - 4, () => { ctx.save(); drawLay(PEOPLE[P0], c.x, c.y, 1, 9); ctx.restore(); mark(c.x, c.y - 24, '#ffe29a'); });
    else if (c.al && !p.ride && kgTr.length) { const q = kgTr[Math.min(kgTr.length - 1, 6)], X = kgTr.length < 3 ? p.x - 18 * (p.fx || 1) : q[0], Y = kgTr.length < 3 ? p.y : q[1]; push(Y - .1, () => { ctx.strokeStyle = '#a88a5a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X, Y - 13); ctx.quadraticCurveTo((X + p.x) / 2, Math.max(Y, p.y) - 4, p.x, p.y - 13); ctx.stroke(); const a = Math.atan2(p.y - Y, p.x - X), co = Math.cos(a); drawP(P0, { d: Math.abs(co) > .5 ? 2 : Math.sin(a) > 0 ? 0 : 1, fx: co < 0 ? -1 : 1, f: p.moving ? p.walk : 0 }, X, Y); P(ctx, OUT, X - 6, Y - 15, 12, 4); P(ctx, '#c8a868', X - 5, Y - 14, 10, 2); }); } }
  if (kut && vis(kut.x, kut.y, 130)) { const k = kut, X = k.x, Y = k.y, m = k.dir, f = k.mv ? k.f : 0; push(Y, () => { shadow(X - m * 12, Y + 1, 60, 7); for (const q of [-5, 5]) horseDraw(q < 0 ? 'rappe' : 'fuchs', 1, X + m * 40, Y + q, f, m); ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X + m * 8, Y - 12); ctx.lineTo(X + m * 34, Y - 17); ctx.stroke(); kutDraw(X - m * 14, Y + 2, m, f); }); lights.push([X + m * 8, Y - 24, 56]); }
}
const KUTS = hdSpr(56, 50, g => { shade(g, '#6a2418', 14, 22, 78, 44, 6); shade(g, '#4a1812', 14, 50, 78, 18, 5); shade(g, '#2a1a14', 10, 16, 86, 9, 3); for (const x of [22, 62]) { shade(g, '#241a16', x, 28, 20, 18, 2); rr(g, '#c8a050', x, 47, 20, 2); } shade(g, '#7a3022', 45, 26, 14, 38, 2); rr(g, '#c8a050', 55, 44, 2, 4); shade(g, '#5a4030', 24, 4, 34, 13, 2); shade(g, '#6a5240', 60, 7, 22, 10, 2); rr(g, '#d8b050', 30, 58, 44, 2); shade(g, '#4a3424', 92, 36, 16, 6, 1); });
function kutDraw(x, y, m, f) { ctx.save(); ctx.translate(hr(x), hr(y)); if (m < 0) ctx.scale(-1, 1); const b = f ? Math.sin(f * 2) * .7 : 0; if (!(kut.go && kut.done && 0)) { const s = PEOPLE.kutscher, h = hdOf(s); ctx.drawImage(s, 0, 2 * s.fh, s.fw, 24, 20 - s.fw / 2, -52 + b, s.fw, 24); } ctx.drawImage(KUTS, -28, -50 + b); for (const u of [-14, 16]) { const r = u < 0 ? 10 : 8.5; for (const [c, w] of [[OUT, 4], ['#8a6038', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(u, -r, r - 1, 0, 7); ctx.stroke(); } ctx.strokeStyle = '#8a6038'; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const a = f * .9 + i * .785; ctx.beginPath(); ctx.moveTo(u - Math.cos(a) * r * .9, -r - Math.sin(a) * r * .9); ctx.lineTo(u + Math.cos(a) * r * .9, -r + Math.sin(a) * r * .9); ctx.stroke(); } } ctx.restore(); }
function kgClueArt(k, x, y) {
  shadow(x, y, 16, 4); if (k === 0) { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; P(ctx, i % 2 ? '#5c5650' : '#76706a', x + Math.cos(a) * 8 - 2, y - 1 + Math.sin(a) * 4 - 1, 5, 3); } P(ctx, '#1c1614', x - 5, y - 3, 10, 3); P(ctx, '#8a8078', x - 2, y - 3, 3, 1); if (Math.random() < .06) parts.push({ x, y: y - 4, vx: rand(-2, 5), vy: -16, l: 1.4, c: 'rgba(170,160,152,.5)', s: 2, dust: 1 }); }
  else if (k === 1) { for (const [a, b] of [[-7, -2], [3, 2], [9, -4]]) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x + a, y + b, 3, .6, 5.6); ctx.stroke(); } ctx.strokeStyle = '#a8a4a0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x - 1, y - 6, 3.4, 2.2, 7.2); ctx.stroke(); }
  else if (k === 2) { P(ctx, OUT, x - 1, y - 15, 2, 15); P(ctx, '#5a4030', x - .5, y - 15, 1, 15); P(ctx, OUT, x - 7, y - 10, 7, 1.5); P(ctx, OUT, x + 1, y - 13, 6, 1.5); const q = Math.sin(time * 3); P(ctx, '#7a1c16', x + 2, y - 14, 8, 4); P(ctx, '#a8281c', x + 2, y - 14, 7 + q, 2); P(ctx, '#7a1c16', x + 8, y - 12 + q, 4, 4); }
  else { P(ctx, OUT, x - 7, y - 5, 13, 6); P(ctx, '#4a6a44', x - 6, y - 4, 9, 4); P(ctx, '#8aa87a', x - 5, y - 4, 6, 1); P(ctx, '#4a6a44', x + 3, y - 3, 4, 2); P(ctx, '#d8c69c', x - 3, y - 4, 3, 4); }
}
/* Leiche über der Schulter, Fang quer auf dem Pferd */
{ const f = drawHero; drawHero = function () { const c = S && !S.pro && S.kg && S.kg.cap; if (!c || c.gr || MN || HL || ZG || inRoom || mode === 'dead') return f(); if (p.ride) { const fx = S.horse.fx || 1; f(); kgBody(p.x - fx * 17, p.y - 27 + (p.moving ? Math.abs(Math.sin(S.horse.f * 1.57)) * -1.6 : 0), -fx); return; } if (c.al) return f(); if (p.dir === 1) { f(); kgBody(p.x + 2, p.y - 24, 1); } else { kgBody(p.x - 2 * p.fx, p.y - 25, -p.fx); f(); } }; }
/* Anzeichen der Gesuchten */
{ const f = foeExtra; foeExtra = function (e) {
  f(e); if (!e.kg) return; const L = (c, w, r, a = e.aa) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * 12, e.y - 14 + Math.sin(a) * 12); ctx.lineTo(e.x + Math.cos(a) * r, e.y - 14 + Math.sin(a) * r); ctx.stroke(); };
  if ((e.o.id === 'crane' || e.o.id === 'farrow' && !e.ph && e.mix % 14 >= 9) && e.aim > 0) L(e.aim < .26 ? 'rgba(255,240,200,.9)' : 'rgba(230,60,50,.65)', e.aim < .26 ? 1.6 : 1, 330); if (e.o.id === 'hatch' && e.pr > 0) { ctx.globalAlpha = .35; L('#e0442c', 13, 210); ctx.globalAlpha = 1; }
  if (e.o.id === 'voigt') { const a = e.aa || 0; ctx.save(); ctx.translate(hr(e.x + Math.cos(a) * 9), hr(e.y - 13 + Math.sin(a) * 7)); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); P(ctx, OUT, -7, -4, 27, 9); P(ctx, '#8a6a34', -6, -3, 9, 7); for (let i = 0; i < 3; i++) P(ctx, e.heat > .4 ? '#d86a3a' : i % 2 ? '#7a7e84' : '#a8acb0', 3, -3 + i * 2.2, 16, 1.6); ctx.restore(); if (e.pr > 0) L('rgba(230,120,60,.5)', 1.4, 180); }
  if (e.plate && e.shp > 0) { const o = e.open > 0 || e.stun > 0, q = e.sa || 0, x = e.x + Math.cos(q) * 8, y = e.y - (o ? 6 : 14) + Math.sin(q) * 5; ctx.save(); ctx.translate(hr(x), hr(y)); ctx.scale(.45 + .55 * Math.abs(Math.sin(q)) + (Math.abs(Math.cos(q)) > .8 ? .1 : 0), 1); P(ctx, OUT, -10, -13, 20, 27); P(ctx, '#6a7078', -9, -12, 18, 25); P(ctx, '#9aa0a8', -9, -12, 18, 3); P(ctx, '#4a4e54', -9, 9, 18, 4); for (const [u, v] of [[-7, -8], [5, -8], [-7, 6], [5, 6]]) P(ctx, '#c8ccd0', u, v, 2, 2); if (e.shp < 230) { P(ctx, OUT, -4, -6, 1.5, 11); P(ctx, OUT, 1, -2, 1.5, 9); } ctx.restore(); }
  if (e.gd) { ctx.strokeStyle = `rgba(224,184,96,${.45 + Math.sin(time * 5) * .2})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(e.x, e.y - 15, 14, 22, 0, 0, 7); ctx.stroke(); }
}; }
/* Zelle im Büro und Entdeckungen */
{ const f = enterShop; enterShop = function (k) { f(k); const j = S.kg.jail; if (k === 'sheriff' && IN && j) { const g = IN.g[0]; g.k = 'kg_' + j.id; g.cell = 1; g.n = j.nm; g.say = [WANT[j.id].s, 'Lebendig ist besser bezahlt, was? Dachte ich mir.', 'Die Bohnen sind kalt. Das ist Folter.']; g.i = 0; } }; }
{ const f = book; book = function () { const n = !BOOKC, C = f(); if (n) C.splice(6, 0, { k: 'want', n: 'Gesuchte', tip: 'Am Brett vor dem Büro des Sheriffs hängen Steckbriefe. Wen du gestellt hast, der steht hier.', items: KGK.map(k => ({ id: 'q_' + k, n: WANT[k].n, sub: `„${WANT[k].a}“`, d: WANT[k].c + '. ' + WANT[k].w, img: () => manPic('kg_' + k), x: () => ({ 1: 'Tot abgeliefert.', 2: 'Lebendig abgeliefert.' })[S.kg.done[k]] || 'Gestellt, aber nie abgeliefert.' })) }); return C; }; }
