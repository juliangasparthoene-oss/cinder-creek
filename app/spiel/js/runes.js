'use strict';
/* Runenhandel: Chaska und sein Tipi am Ostende der Stadt, Portal an der Oberfläche */
WHO.chaska = { k: 'chaska', n: 'Chaska', job: 'Händler und Runenkundiger' };
const TIPI_AT = { x: 153.4 * T, y: 32.4 * T }, CHASKA = { x: 150.8 * T, y: 33 * T }; SPOTS.tipi = CHASKA; SPOTS.portal = PORTAL;
for (let x = 100; x < 104; x++) for (let y = 35; y < 37; y++) townSolid[TI(x, y)] = 1;
for (const s of [-2, -1, 0, 1]) for (let y = 2; y < 4; y++) townSolid[TI((PORTAL.x >> 4) + s, (PORTAL.y >> 4) - y + 1)] = 1;
/* Werkzeuge gegen Runen */
const RTOOL = { can: ['Runenkanne', 'Gießt fünf mal fünf Felder und fasst 200 Wasser.', 300], axe: ['Runenaxt', 'Fällt und bricht fast alles mit einem Schlag, zweieinhalbfacher Ertrag.', 380], hoe: ['Runenhacke', 'Hackt, sät und erntet fünf mal fünf Felder auf einmal.', 460] };
Object.assign(PET, {
  jack: { n: 'Flick', art: 'Wolpertinger', rune: 340, how: 'Chaska weiß, wo einer lebt. Er verlangt 340 Runen.', go: 'Macht dich schneller, oben und in der Unterwelt.', farm: 'Unter seinen Pfoten wächst alles schneller.' },
  sala: { n: 'Glut', art: 'Feuersalamander', as: 'dog', mul: 1.3, rune: 600, how: 'Schläft in Chaskas Feuerstelle. Er verlangt 600 Runen.', go: 'Beißt und setzt in der Unterwelt Gegner in Brand.', farm: 'Wärmt Ställe und Brennerei, sie arbeiten schneller.' },
  wolf: { n: 'Nox', art: 'Geisterwolf', as: 'dog', mul: 2, rune: 950, how: 'Streift nachts um das Tipi. Chaska verlangt 950 Runen.', go: 'Kämpft doppelt so stark wie ein Hund.', farm: 'Verteidigt die Farm bei Überfällen.' }
});
const CSAY = ['Die Zeichen auf den Runen sind nicht von meinem Volk. Sie sind älter als jedes Volk. Ich habe nur gelernt, sie zu lesen.', 'Dein Tor hat gestern Nacht gebrummt. Ich habe zurückgebrummt.', 'Otis nimmt Dollar. Ich nehme, was man nicht drucken kann.', 'Wer dort unten rennt, stirbt müde. Roll dich, dann schieß.', 'Adele fragt, wann ich ein richtiges Haus baue. Ich frage sie, wann ihres nicht mehr zieht.', 'Je tiefer du gehst, desto besser erinnern sie sich an dich.'];
let rtab = 'tipi';
function openTipi() {
  if (!S.tipiMet) { S.tipiMet = 1; save(true); } panel = openTipi; const R = (img, t, d, cost, act, own) => row(img, t, d, own ? own : runeTag(cost) + btn(act, 'Kaufen', S.runes >= cost, 'main')), im = c => `<span class="thumb"><img src="${c}" alt=""></span>`; let h = `<nav>${[['tipi', 'Tipi'], ['wear', 'Kleidung'], ['skin', 'Farm-Stile'], ['pet', 'Tiere'], ['gun', 'Waffen'], ['tool', 'Werkzeug']].map(([a, n]) => btn('rtab:' + a, n, true, rtab === a ? 'on' : '')).join('')}</nav>`;
  if (rtab === 'tipi') h += `<p class="note">Was du hier ausbaust, gilt für jeden Abstieg in die Unterwelt.</p>` + Object.entries(TIPI).map(([k, D]) => { const l = tip(k), c = D.c[l], d = Array.isArray(D.d) ? D.d[Math.min(l, D.d.length - 1)] : D.d; return R(icon(D.i, 40), `${k === 'slot' && l ? (l > 1 ? 'Waffenplätze' : 'Zweiter Platz für kleine Waffen') : D.n} <small>${l} von ${D.c.length}</small>`, d, c, 'tipi:' + k, c ? '' : '<span class="up">voll ausgebaut</span>'); }).join('');
  if (rtab === 'wear') h += Object.entries(WEAR).filter(([, D]) => !D.fur).map(([k, D]) => { const s = heroSpr(k); const own = !k || S.own2['w_' + k]; return R(`<span class="thumb tall"><img src="${uiURL(cut(s, 0, 0, 28, 40))}" alt=""></span>`, D.n, D.d, D.c, `rbuy:w:${k}`, own ? (S.wear === k ? '<span class="up">angezogen</span>' : btn('wear:' + k, 'Anziehen')) : ''); }).join('');
  if (rtab === 'skin') h += '<p class="note">Ein Stil gilt für das Farmhaus und alle großen Farmgebäude.</p>' + Object.entries(FSKIN).map(([k, D]) => { const o = S.skin; S.skin = k; const u = uiURL(bSpr('house', 2)); S.skin = o; const own = !k || S.own2['s_' + k]; return R(im(u), D.n, D.d, D.c, `rbuy:s:${k}`, own ? (S.skin === k ? '<span class="up">ausgewählt</span>' : btn('skin:' + k, 'Auswählen')) : ''); }).join('');
  if (rtab === 'pet') h += ['jack', 'sala', 'wolf'].map(k => R(petImg(k), `${PET[k].n}, ${PET[k].art}`, `Unterwegs: ${PET[k].go} Auf der Farm: ${PET[k].farm}`, PET[k].rune, 'rpet:' + k, S.pets[k] ? '<span class="up">gehört zu dir</span>' : '')).join('');
  if (rtab === 'gun') h += '<p class="note">Diese Waffen führst du über der Erde. Beide sind große Waffen. In die Unterwelt lässt das Tor nur den einfachen Revolver.</p>' + ['soul', 'hellshot'].map(k => { const own = S.arms.find(a => a.k === k), it = own || { k, r: 5, lv: 1, t: [] }; return armCard(it, own ? '<span class="up">gehört dir</span>' : runeTag(ARM[k].rune) + btn('rgun:' + k, 'Kaufen', S.runes >= ARM[k].rune, 'main'), own ? null : eq('l')); }).join('');
  if (rtab === 'tool') h += '<p class="note">Chaska ritzt Runen in Werkzeug, das Juno schon auf Stufe 3 gebracht hat.</p>' + Object.entries(RTOOL).map(([k, [n, d, c]]) => R(icon('r_' + k, 44), n, d, c, 'rtool:' + k, S.lv[k] > 3 ? '<span class="up">gehört dir</span>' : S.lv[k] < 3 ? `${runeTag(c)}<span class="no">braucht Stufe 3</span>` : '')).join('');
  openPanel(talkHead('chaska'), `${talkNav('chaska', 'shop')}${h}<div class="sum"><span class="cost">${icon('rune', 26)}${S.runes} Runen</span></div>`);
}
const spend = n => { if (S.runes < n) return false; S.runes -= n; sfx('win'); return true; };
Object.assign(ACT, {
  rtab: a => { rtab = a; panel(); $('body').scrollTop = 0; }, tipi: k => { const c = TIPI[k].c[tip(k)]; if (c && spend(c)) { const o = tipiLv(); S.tipi[k] = tip(k) + 1; if (tipiLv() > o) toast('Chaskas Tipi ist gewachsen.'); save(true); } panel(); },
  rbuy: (t, k) => { const D = t === 'w' ? WEAR[k] : FSKIN[k]; if (spend(D.c)) { S.own2[t + '_' + k] = 1; if (t === 'w') { S.wear = k; wear(); } else S.skin = k; save(true); } panel(); }, wear: (k = '') => { S.wear = k; wear(); save(); panel(); }, skin: (k = '') => { S.skin = k; save(); panel(); },
  rpet: k => { if (!S.pets[k] && spend(PET[k].rune)) { closePanel(); getPet(k); } }, rgun: k => { if (!S.arms.some(a => a.k === k) && spend(ARM[k].rune)) { gainArm(makeArm(k, 5), 1); toast(`Du trägst jetzt: ${ARM[k].n}. Deine alte große Waffe liegt im Waffenschrank.`); save(true); } panel(); }, rtool: k => { if (S.lv[k] === 3 && spend(RTOOL[k][2])) { S.lv[k] = 4; if (k === 'can') S.water = waterMax(); save(true); } panel(); },
  hgo: d => hellStart(+d), hup: () => hellExit(), hnext: () => { const d = HL.depth + 1; closePanel(); HL.want = 1; enterLevel(d); HL.drops.push({ k: 'heart', x: p.x + 26, y: p.y + 6, z: 0 }, { k: 'heart', x: p.x + 40, y: p.y + 2, z: 0 }); }, hboon: k => { if (!HL || !HL.pick || !HL.pick.includes(k)) return; HL.boons[k] = boon(k) + 1; if (k === 'iron') HL.ar += 15; HL.pick = null; HL.want--; sfx('win'); closePanel(); }
});
/* Portal, Tipi und Chaska an der Oberfläche */
function runeNear() { if (S.pro) return null; if (Math.hypot(PORTAL.x - p.x, PORTAL.y + 6 - p.y) < 32) return { portal: 1, x: PORTAL.x, y: PORTAL.y - 92, n: 'Hollentor' }; if (Math.hypot(CHASKA.x - p.x, CHASKA.y - p.y) < 32) return { tipi: 1, x: CHASKA.x, y: CHASKA.y - 40, n: 'Chaska' }; return null; }
function runeUse(n) {
  if (n.tipi) return npcOpen('chaska'); if (S.hellMet) return openPortal(); S.hellMet = 1;
  scene([['Du', 'Der Bogen war gestern noch nicht hier. Und er ist warm.'], ['Stimme', 'Tritt näher, Kopfgeldjäger. Hier unten warten alle, die du geschickt hast.'], ['Du', 'Dann haben sie ja Übung im Verlieren.']], openPortal);
}
function drawRunes(push, lights, SH) {
  if (S.pro) return; push(PORTAL.y, () => drawGateway(PORTAL.x, PORTAL.y)); lights.push([PORTAL.x, PORTAL.y - 26, 110]); const s = TIPIS[tipiLv() - 1]; SH.push([s, TIPI_AT.x, TIPI_AT.y]); push(TIPI_AT.y, () => ctx.drawImage(s, TIPI_AT.x - 42 | 0, TIPI_AT.y - 85 | 0)); lights.push([TIPI_AT.x, TIPI_AT.y - 12, 72]);
  if (tipiLv() > 1) for (const [x, y] of tipiLv() > 2 ? [[104.8, 37.4], [98, 35.4], [105.4, 35.6]] : [[104.8, 37.4]]) { push(y * T, () => { shadow(x * T, y * T, 14, 4); ctx.drawImage(TOTEMR, x * T - 10 | 0, y * T - 28 | 0); }); lights.push([x * T, y * T - 14, 40]); }
  push(CHASKA.y, () => drawP('chaska', { d: 0, f: 0, fx: 1 }, CHASKA.x, CHASKA.y)); SH.push([PEOPLE.chaska, CHASKA.x, CHASKA.y, 0, 0, 1]);
  if (S.skin === 'ghost') for (const b of [S.house, ...S.blds]) { const D = BUILD[b.t] || HOUSE; if (D.w > 1) lights.push([(b.x + D.w / 2) * T, (b.y + D.h / 2) * T, 26 + D.w * 14, 1]); }
}
