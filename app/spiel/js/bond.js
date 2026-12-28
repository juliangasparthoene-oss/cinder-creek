'use strict';
/* Verbundenheit mit den Haustieren: fünf Stufen, die nie verloren gehen */
const BOND = [0, 'Zutraulich', 'Kamerad', 'Gefährte', 'Vertrauter', 'Seelenverwandt'];
/* Stufe 1 bis 3 machen das Tier in seinen Aufgaben besser. Ab 2 kommen gemeinsame Wirkungen dazu, Stufe 4 ist je Tier verschieden */
const BONDFX = [0, 'Erledigt die eigene Aufgabe, unterwegs und auf der Farm.', 'Findet unterwegs Kleinigkeiten für dich.', 'Als Begleiter spornt es dich an: Deine Ausdauer kehrt schneller zurück.', '', 'Rettet dich einmal am Tag vor dem Tod und hilft nebenbei auf der Farm.'];
const GIFT = {
  dog: 'Deine Waffen machen 5 % mehr Schaden.', cat: 'Alle Waren bringen 5 % mehr Geld.', raven: 'Banditen lassen 10 % mehr Geld fallen.', mule: 'Platz für 25 weitere Waren.', falcon: 'Der Falkenblick hält ein Viertel länger.', bear: 'Du nimmst 6 % weniger Schaden.', luchs: 'Rennen kostet 15 % weniger Ausdauer.', owl: 'Überfälle sind 10 % kleiner.', bison: 'Deine Felder wachsen 5 % schneller.', jack: 'Du läufst 3 % schneller.', sala: 'Deine Betriebe arbeiten 8 % schneller.', wolf: 'Nachts machen deine Waffen 8 % mehr Schaden.'
};
/* Geschenk ab Stufe 4: wirkt immer, auch wenn das Tier zu Hause ist */
const gift = k => petRaw(k) > 3, bondFx = (k, l) => l === 4 ? 'Dauerhaft, auch von zu Hause aus: ' + GIFT[k] : BONDFX[l];
const bondBar = k => `<span class="bnd" role="img" aria-label="Verbundenheit ${petRaw(k)} von 5">${[1, 2, 3, 4, 5].map(i => `<img class="${i <= petRaw(k) ? '' : 'z'}" src="${uiURL(ICONS.heart)}" alt="">`).join('')}<em>${BOND[petRaw(k)]}</em></span>`;
function bondInfo(k) {
  const q = S.pets[k], l = q.l, a = petNeed(l - 1), b = petNeed(l); let h = '';
  if (l > 1) h += `<p>${[2, 3, 5].filter(i => i <= l).map(i => BONDFX[i]).join(' ')}</p>`; if (l > 3) h += `<p class="gf">Dauerhaft: ${GIFT[k]}</p>`;
  return h + (l < 5 ? `<u class="bond" title="${Math.floor(q.xp)} von ${b}"><i style="width:${clamp((q.xp - a) / (b - a), 0, 1) * 100}%"></i></u><p><small>Als Nächstes „${BOND[l + 1]}“: ${bondFx(k, l + 1)}</small></p>` : '');
}
function bondUp(k, l) { bigCard(`${PET[k].n}: ${BOND[l]}`, `Verbundenheit ${l} von 5`); toast(`${PET[k].n}: ${bondFx(k, l)}`); sfx('win'); if (S.pal === k) puff(p.x, p.y - 10, '#d8506a', 10); hud(true); save(true); }
/* Stufe 5: Rettung einmal am Tag */
function petSave() {
  const k = S.pal; if (S.pro || petRaw(k) < 5 || S.psv === S.day) return false; S.psv = S.day; S.hp = Math.round(S.max * .4); p.inv = 2.6; const o = pals.find(o => o.k === k); if (o) { o.x = p.x + 12; o.y = p.y + 2; o.love = 3; }
  for (const f of foes) if (!f.dead && dist(f, p) < 90 && f.k !== 'boss') { f.stun = Math.max(f.stun || 0, 1.8); moveEnt(f, (f.x - p.x) * .3, (f.y - p.y) * .3, 'e'); } puff(p.x, p.y - 8, '#ffe3a0', 22); shake = 7; bigCard(`${PET[k].n} lässt dich nicht sterben`, 'Heute noch einmal geht das nicht'); sfx('win'); return true;
}
let bondF = 0;
/* läuft in der Welt, in der Mine und im Wald */
function bondStep(dt) {
  const k = S.pal, l = petRaw(k); if (!l) return; if (l < 5) petXp(k, dt / 40);
  if (l > 2 && !p.sprint) S.st = Math.min(100, S.st + dt * 8);
  if (l > 1 && !foes.some(f => f.ag)) { bondF += dt; if (bondF > 150) { bondF = rand(0, 40); const o = pals.find(o => o.k === k); if (!o) return; const r = Math.random(); o.love = 1.6; if (r < .5) drop('money', Math.round(rand(6, 14) + S.day * .5), o.x, o.y); else if (r < .85) drop(MN && !MN.wood ? pick(['kupfer', 'kohle']) : pick(['apfel', 'brombeere', 'minze', 'holunder']), 2, o.x, o.y); else drop(pick(['shot', 'rifle']), 3, o.x, o.y); toast(`${PET[k].n} hat etwas für dich gefunden.`); sfx('pick'); } }
}
/* Stufe 5: Rabe und Maultier erledigen ihre Farmarbeit auch als Begleiter. Alle anderen wirken über petHome */
function bondFarm(k, dt) {
  const q = S.pets[k]; q.t = (q.t || 0) + dt; if (k === 'raven' && q.t > 45) { q.t = 0; const m = Math.round(rand(8, 16) * 3); S.money += m; say('POE +' + m + ' $', p.x, p.y - 46, '#ffe29a'); }
  if (k === 'mule' && q.t > 12) { q.t = 0; const b = S.blds.find(b => BUILD[b.t].make && b.s >= 2 && b.hp > 0); if (b) { const g = BUILD[b.t].make, bx = homeBox(g, b.s, 1, 1), m = bx || Math.min(b.s, capMax() - load()); if (m > 0) { if (!bx) S.inv[g] = (S.inv[g] || 0) + m; b.s -= m; } } }
}
