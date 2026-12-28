'use strict';
/* Fähigkeiten: drei Pfade. Schaf für die Felder, Hirte für Bauten und Vieh, Wolf für Kampf und Kondition */
const PATHS = { schaf: { n: 'Schaf', s: 'Felder, Ernte und Handel', c: '#c8b888' }, hirte: { n: 'Hirte', s: 'Bauten, Ställe und Zucht', c: '#8a9a58' }, wolf: { n: 'Wolf', s: 'Kampf und Kondition', c: '#b03a2c' } };
const TIER = [0, 2, 5, 8, 11];
/* Pfad, Reihe, Stufen, Name, Wirkung je Stufe */
const SKILL = {
  gruen: ['schaf', 0, 3, 'Grüner Daumen', n => `Alles wächst ${n * 10} % schneller.`], wasser: ['schaf', 0, 2, 'Tiefe Wurzeln', n => `Der Boden bleibt ${n * 40} % länger feucht.`],
  ernte: ['schaf', 1, 3, 'Volle Körbe', n => `${n * 15} % Chance auf ein Stück mehr je Pflanze.`], last: ['schaf', 1, 2, 'Breite Schultern', n => `Platz für ${n * 30} weitere Waren.`],
  saat: ['schaf', 2, 2, 'Sparsame Hand', n => `${n * 25} % der Saat behältst du beim Säen.`], kraut: ['schaf', 2, 1, 'Hausmannskost', () => 'Essen heilt um die Hälfte mehr.'],
  preis: ['schaf', 3, 2, 'Marktgespür', n => `Feldfrüchte bringen ${n * 8} % mehr Geld.`], dank: ['schaf', 4, 1, 'Erntedank', () => 'Jede zwölfte Pflanze trägt sechsfach.'],
  hand: ['hirte', 0, 3, 'Geübte Hände', n => `Bauen und Ausbauen auf der Farm kostet ${n * 8} % weniger.`], pfosten: ['hirte', 0, 2, 'Feste Pfosten', n => `Gebäude und Zäune halten ${n * 30} % mehr aus.`],
  zucht: ['hirte', 1, 3, 'Gute Zucht', n => `${n * 15} % mehr Chance auf Nachwuchs, öfter in besserer Qualität.`], leit: ['hirte', 1, 2, 'Leittier', n => `Die Herde gibt ${n * 15} % mehr und setzt schneller an.`],
  handel: ['hirte', 2, 2, 'Viehhändler', n => `Tiere kaufst du ${n * 8} % billiger und verkaufst sie ${n * 8} % teurer.`], platz: ['hirte', 2, 1, 'Größere Ställe', () => 'Zwei Tiere mehr in jedem Stall.'],
  turm: ['hirte', 3, 2, 'Wachsame Türme', n => `Wachtürme machen ${n * 30} % mehr Schaden.`], rast: ['hirte', 3, 3, 'Zähe Natur', n => `Ohne Treffer seit acht Sekunden heilst du ${(n * .5).toString().replace('.', ',')} Leben je Sekunde.`], hirt: ['hirte', 4, 1, 'Der gute Hirte', () => 'Deine Tiere sind immer satt, und Gebäude reparieren sich über Nacht.'],
  zahn: ['wolf', 0, 3, 'Reißzähne', n => `${n * 5} % mehr Waffenschaden, auch in der Unterwelt.`], lauf: ['wolf', 0, 2, 'Langer Atem', n => `Rennen kostet ${n * 25} % weniger Ausdauer.`],
  pelz: ['wolf', 1, 3, 'Dickes Fell', n => `${n * 12} Leben mehr.`], lade: ['wolf', 1, 2, 'Schnelle Finger', n => `Du lädst ${n * 14} % schneller nach.`],
  jagd: ['wolf', 2, 2, 'Witterung', n => `Wild bemerkt dich ${n * 15} % später, gibt öfter ein Fell mehr, und du findest mehr prächtige Tiere.`], sprung: ['wolf', 2, 1, 'Sprungkraft', () => 'Die Ausweichrolle ist ein Drittel schneller bereit.'],
  blut: ['wolf', 3, 2, 'Blutdurst', n => `Jeder besiegte Gegner bringt dir ${n * 10} Ausdauer.`], vamp: ['wolf', 3, 3, 'Vampirismus', n => `Jeder Sieg heilt dich um ${n * 3} % deiner Lebenskraft.`], alpha: ['wolf', 4, 1, 'Alphatier', () => 'Unter 40 % Leben: 30 % mehr Schaden, 25 % weniger Verletzungen.']
};
const sk = k => S && S.sk && S.sk.t[k] || 0, pathSum = w => Object.keys(SKILL).reduce((a, k) => a + (SKILL[k][0] === w ? sk(k) : 0), 0), skSpent = () => Object.keys(PATHS).reduce((a, w) => a + pathSum(w), 0);
/* Erfahrung ergibt sich aus allem, was du getan hast. So zählen auch ältere Spielstände voll */
const xpAll = () => { const t = S.stat; return Math.floor(t.harvest * 1.5 + t.kills * 8 + t.raids * 40 + t.orders * 35 + (t.mobs || 0) * 5 + (t.rocks || 0) * .5 + (t.hxp || 0) + t.sold * .035 + S.q * 25 + S.mine.best * 8 + S.hell.best * 15 + (t.births || 0) * 14 + S.blds.reduce((a, b) => a + (BUILD[b.t].max > 1 ? 12 * b.l : 0), 0) + Object.keys(TOWN_COST).reduce((a, k) => a + tl(k) * 20, 0) + Object.keys(S.troph).length * 60); };
const lvNeed = l => 40 * l + 9 * l * l; const skLv = () => S.sk.l, skPts = () => S.sk.l - skSpent();
const hpBonus = () => sk('pelz') * 12 + (S.troph.einaug === 2 ? 25 : 0) + (S.mkost ? 20 : 0);
function skStep(silent) { const x = S.sk.x = Math.max(S.sk.x || 0, xpAll()); let up = 0; while (x >= lvNeed(S.sk.l + 1) && S.sk.l < 80) { S.sk.l++; up++; } if (!up) return; if (silent) return up; bigCard('Stufe ' + S.sk.l, up > 1 ? up + ' Fähigkeitspunkte' : 'Ein Fähigkeitspunkt'); sfx('win'); hud(true); }
const skOpen = k => { const [w, t, m] = SKILL[k]; return sk(k) < m && pathSum(w) >= TIER[t]; };
const dmgMul = () => legDmg() * (1 + .05 * sk('zahn')) * (sk('alpha') && S.hp < S.max * .4 ? 1.3 : 1) * (trophy('asche') ? 1.08 : 1) * (furOn('wolf') ? isDark() ? 1.2 : 1.1 : 1) * (gift('dog') ? 1.05 : 1) * (gift('wolf') && isDark() ? 1.08 : 1) * (buff('kraft') ? 1.2 : 1) * (inHome('smith') ? 1.06 : 1), armMul = () => legArm() * (gift('bear') ? .94 : 1) * (buff('zaeh') ? .8 : 1) * (sk('alpha') && S.hp < S.max * .4 ? .75 : 1) * (trophy('eisen') ? .9 : 1) * (furOn('baer') ? .82 : 1) * (1 - .05 * petWith('bison'));
const bCost = c => { const m = 1 - .08 * sk('hand'), r = {}; for (const k in c) r[k] = Math.max(1, Math.round(c[k] * m)); return r; };
/* Wappen der Pfade und Zeichen der Fähigkeiten */
const EMBL = { schaf: () => cut(BEAST.sheep1, 13, 0, 21, 21), wolf: () => cut(BEAST.wolf, 21, 0, 21, 21), hirte: () => { const c = hdSpr(22, 22, g => { for (let i = 0; i < 28; i++) shade(g, '#8a6a44', 16 + i * .15, 14 + i, 5, 3, 1); for (let a = 0; a < 15; a++) { const t = 3.3 + a * .26; rr(g, '#a88254', 25 + Math.cos(t) * 8, 12 + Math.sin(t) * 8, 5, 5, 2); } oval(g, '#c8a050', 32, 32, 6, 5); rr(g, '#c8a050', 27, 34, 11, 4, 1); rr(g, '#5a3a1c', 31, 38, 3, 3, 1); }); return c; } };
const SICON = { gruen: 'mais', wasser: 'can', ernte: 'store_', last: 'beutel', saat: 'bohnen', kraut: 'speck', preis: 'coin', dank: 'baumwolle', hand: 'wood', pfosten: 'axe', zucht: 'ei', leit: 'milch', handel: 'coin', platz: 'plan', turm: 'rifle', hirt: 'wolle', zahn: 'rev', lauf: 'fell', pelz: 'heart', lade: 'shot', jagd: 'hirsch', sprung: 'feder', blut: 'wild', vamp: 'heart', rast: 'tonic', alpha: 'wolf' };
let skSel = 'gruen';
function skillTab() {
  skStep(1); const l = S.sk.l, a = l ? lvNeed(l) : 0, b = lvNeed(l + 1), pt = skPts(), D = SKILL[skSel], n = sk(skSel), op = skOpen(skSel);
  let h = `<div class="sklv"><div><b>Stufe ${l}</b><span>${pt ? pt === 1 ? '1 Punkt frei' : pt + ' Punkte frei' : 'Kein Punkt frei'}</span></div><div class="meter"><i style="width:${clamp((S.sk.x - a) / (b - a), 0, 1) * 100}%"></i></div><p>Noch ${Math.max(0, b - S.sk.x)} Erfahrung. Du bekommst sie für Ernte, Handel, Kämpfe, Jagd, Bergbau und Zucht.</p></div>`;
  h += `<div class="skdet"><span class="ski">${icon(SICON[skSel], 48)}</span><div><b>${D[3]}</b> <small>${PATHS[D[0]].n}, ${n} von ${D[2]}</small><p>${n ? 'Jetzt: ' + D[4](n) : D[4](1)}${n && n < D[2] ? '<br>Danach: ' + D[4](n + 1) : ''}</p></div>${n >= D[2] ? '<span class="up">voll</span>' : pathSum(D[0]) < TIER[D[1]] ? `<span class="no">braucht ${TIER[D[1]]} Punkte im Pfad ${PATHS[D[0]].n}</span>` : btn('sklearn', 'Lernen', op && pt > 0, 'main')}</div>`;
  h += `<div class="sktree">${Object.entries(PATHS).map(([w, P0]) => { const s = pathSum(w); return `<section style="--c:${P0.c}"><header><img src="${uiURL(EMBL[w]())}" alt=""><div><h3>${P0.n}</h3><p>${P0.s}</p></div><em>${s}</em></header>${TIER.map((t, i) => `<div class="skrow ${s >= t ? '' : 'lk'}">${i ? `<u>${s >= t ? '' : t}</u>` : ''}${Object.keys(SKILL).filter(k => SKILL[k][0] === w && SKILL[k][1] === i).map(k => `<button data-act="sksel:${k}" class="${k === skSel ? 'on' : ''} ${sk(k) ? 'has' : ''} ${sk(k) >= SKILL[k][2] ? 'full' : ''}" aria-label="${SKILL[k][3]}">${icon(SICON[k], 34)}<b>${SKILL[k][3]}</b><span>${'<i class="f"></i>'.repeat(sk(k))}${'<i></i>'.repeat(SKILL[k][2] - sk(k))}</span></button>`).join('')}</div>`).join('')}</section>`; }).join('')}</div>`;
  const c = 100 + skSpent() * 25; return h + `<p class="note">Untere Reihen öffnen sich mit Punkten im selben Pfad. ${skSpent() ? btn('skreset', `Alle Punkte neu verteilen, ${c} $`, S.money >= c) : ''}</p>`;
}
function openSkills() { bagTab = 'skill'; openBag(); }
Object.assign(ACT, {
  sksel: k => { skSel = k; panel(); }, skills: () => (mode === 'play' || mode === 'room') && !S.pro && openSkills(),
  sklearn: () => { const k = skSel; if (!skOpen(k) || skPts() < 1) return; S.sk.t[k] = sk(k) + 1; if (k === 'pelz') { S.max += 12; S.hp += 12; } if (k === 'pfosten') for (const b of [S.house, ...S.blds]) if (b.hp > 0) b.hp = Math.min(maxHp(b), b.hp * 1.25); sfx('win'); save(true); panel(); },
  skreset: () => { const c = 100 + skSpent() * 25; if (S.money < c || !skSpent()) return; S.money -= c; S.max -= sk('pelz') * 12; S.hp = Math.min(S.hp, S.max); S.sk.t = {}; for (const b of [S.house, ...S.blds]) b.hp = Math.min(b.hp, maxHp(b)); sfx('coin'); save(true); panel(); }
});
/* ---------- Übergang älterer Spielstände und Hinweise ---------- */
function countryStart() { for (const k of ['hunt', 'hxp', 'births', 'mobs', 'rocks']) S.stat[k] = S.stat[k] || 0; if (!S.cv) { S.cv = 1; const sh = S.blds.filter(b => b.t === 'cowshed'); if (sh.length) { S.plan.cowshed = 1; for (const b of sh) for (let i = 0; i < 2 * b.l; i++) S.herd.push(newAnimal('cow', i % 3 === 2 ? 1 : 0)); S.cowGift = 1; } const up = skStep(1); if (up) S.skGift = up; } bookStart(); }
let hintT = 0; function countryStep(dt) {
  hintT += dt; if (hintT < 1) return; hintT = 0; skStep(); bookScan(); if (raid || S.q < 2 || $('toast').className) return; const H = S.hint;
  if (S.askHard) { if (mode === 'play' && !foes.some(f => f.ag)) { openHard(); delete S.askHard; } return; }
  if (S.askLook) { if (mode === 'play' && !foes.some(f => f.ag) && !raid) { delete S.askLook; S.v20 = 1; save(true); if (!S.look) openLook(); } return; }
  if (S.v20) { S.v20 = 0; return toast(`Neu: Farmverwaltung. ${touch.on ? 'Tippe auf „Farm“' : 'Drück L'} für Aussehen, Umstellen und Personal. Sieben neue Leute warten im Land auf Arbeit.`, true); }
  if (S.v22) { toast('Neu: Vor dem Büro des Sheriffs hängen Steckbriefe. Was du tust, verändert jetzt deinen Ruf. Du findest ihn in der Tasche.', true); S.v22 = 0; } else if (S.v21) { toast('Neu: Stadt und Farm haben viel mehr Platz. Nördlich der Hauptstraße liegt jetzt die Oberstadt. Deine Gebäude stehen, wo sie waren.', true); S.v21 = 0; }
  if (S.v18 && !S.v17) { toast('Neu: Im Süden der Stadt beginnt eine große Flusslandschaft. Und manchmal steht jemand aus dem Dorf auf deinem Hof.', true); S.v18 = 0; }
  else if (S.v17) { toast(`Neu: Essen heilt etwa doppelt so viel, der Lagerschuppen hat ein eigenes Lager, und der Kampf ist schneller. ${touch.on ? 'Tippe beim Nachladen im hellen Feld noch einmal auf „Laden“.' : 'V tritt zu. Drück beim Nachladen im hellen Feld noch einmal R.'}`, true); S.v17 = 0; }
  else if (S.v15) { toast(`Neu: Wunden heilen nur noch durch Essen oder Tonikum. ${touch.on ? 'Verletzt erscheint über den Balken ein Knopf dafür.' : 'G isst etwas aus der Tasche, Q trinkt ein Tonikum.'}`, true); S.v15 = 0; }
  else if (S.v16) { toast(`Neu: ein Kalender mit Festen, Geburtstagen und Wetter. ${touch.on ? 'Tippe oben rechts auf das Datum' : 'Öffne ihn mit C'}. Jede Jahreszeit verändert jetzt Ernte, Wild und Land.`, true); S.v16 = 0; }
  else if (S.v14) { toast(`Neu: Pferde bei Cole, Jahreszeiten, Angeln, Verkäufer für deinen Schnaps, der Goldzug am Bahnhof und ein Leben zu zweit. Die Lichteffekte stellst du im Menü ein.${S.won ? ' Vor dem Rathaus wartet ein Fremder mit Koffer.' : ''}`); delete S.v14; delete S.v13; delete S.v12; }
  else if (S.v13) { toast('Neu: Fünf Stufen der Verbundenheit mit deinen Tieren, eigene Schnapsmarken aus gesammelten Früchten, vier Leute im Norden und mehr Begegnungen unterwegs.'); delete S.v13; delete S.v12; }
  else if (S.v12) { toast('Neu: Zwei Pässe führen jetzt nach Norden, einer am Steinbruch und einer hinter dem Lager der Aschebande.'); delete S.v12; }
  else if (S.v9) { toast('Neu: Deine Tiere haben Eigenschaften, Jagdbeute hat Sterne, und in der Tasche findest du deine Entdeckungen.'); delete S.v9; }
  else if (S.skGift) { toast(`Neu: Fähigkeiten. Für alles, was du schon geschafft hast, bekommst du ${skPts()} Punkte. ${touch.on ? 'Tasche, Fähigkeiten' : 'Taste K'}.`); delete S.skGift; H.sk = 1; }
  else if (S.cowGift) { toast('Neu: In deinem Kuhstall stehen jetzt echte Kühe. Nachschub gibt es auf dem Viehmarkt.'); delete S.cowGift; }
  else if (!H.sk && skPts() > 0) { H.sk = 1; toast(`Du hast einen Fähigkeitspunkt. ${touch.on ? 'Du findest ihn in der Tasche unter „Fähigkeiten“' : 'Drücke K'}: Schaf, Hirte oder Wolf.`); }
  else if (!H.cas && S.q >= 5) { H.cas = 1; if (!S.town.casino) toast('Neu: Nördlich des Ladens will Delphine Moreau ein Casino eröffnen. Wendell Pike baut es für dich.'); }
  else if (!H.wood && S.q >= 3) { H.wood = 1; toast('Westlich deiner Farm beginnt das Rabenholz. Dort kannst du jagen.'); }
  else if (!H.vieh && S.q >= 6) { H.vieh = 1; toast('Südlich der Gleise ist Viehmarkt. Cole Harker verkauft Kühe, Schweine, Schafe und Baupläne für Ställe.'); }
}
