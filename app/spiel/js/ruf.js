'use strict';
/* Ruf: S.ehre von -100 bis 100. S.ruf (-10 bis 10) leitet sich daraus ab und steuert weiter die älteren Gespräche */
const RUFN = ['Gefürchtete Legende', 'Gesetzlos', 'Zwielichtig', 'Unbeschriebenes Blatt', 'Anständig', 'Held der Stadt', 'Legende von Cinder Creek'];
const RUFG = [-70, -40, -15, 15, 40, 70], rufL = () => !S || S.pro ? 0 : (e => e <= -70 ? -3 : e <= -40 ? -2 : e <= -15 ? -1 : e < 15 ? 0 : e < 40 ? 1 : e < 70 ? 2 : 3)(S.ehre || 0);
const rufV = a => a[rufL() + 3];
/* Verkauf, Einkauf, Geld von Banditen, wie früh Lager dich angreifen, Größe der Überfälle, Kopfgeld, Schnaps */
const rufSell = () => rufV([.88, .93, .97, 1, 1.03, 1.07, 1.12]), rufBuy = () => rufV([1.15, 1.08, 1.03, 1, .97, .93, .88]), rufLoot = () => rufV([1.5, 1.3, 1.12, 1, 1, 1, 1]), rufSee = () => rufV([.55, .7, .88, 1, 1, 1, 1]), rufRaid = () => rufV([1, 1, 1, 1, .96, .9, .82]), rufKopf = () => rufV([1, 1, 1, 1, 1, 1.1, 1.2]), rufSchnaps = () => rufV([1.25, 1.15, 1.06, 1, 1, 1, 1]);
const pz = v => Math.round(Math.abs(v - 1) * 100) + ' %';
function rufFx(l) {
  const o = [], a = l + 3; if (l > 0) { o.push(`Die Läden zahlen dir ${[3, 7, 12][l - 1]} % mehr, Juno und Lin verlangen ${[3, 7, 12][l - 1]} % weniger.`, `Überfälle auf deine Farm sind ${[4, 10, 18][l - 1]} % kleiner.`); if (l > 1) o.push(`Amos zahlt ${[10, 20][l - 2]} % mehr für Gesuchte.`, 'Manchmal liegt morgens ein Geschenk vor deiner Tür.'); o.push('Adele vertraut dir das Geleit der Postkutsche an.'); }
  if (l < 0) { const i = -l - 1; o.push(`Die Läden zahlen dir ${[3, 7, 12][i]} % weniger, Juno und Lin verlangen ${[3, 8, 15][i]} % mehr.`, `Banditen tragen ${[12, 30, 50][i]} % mehr Geld bei sich und greifen dich später an.`, `Dein Schnaps bringt ${[6, 15, 25][i]} % mehr.`); if (l < -1) o.push('Auf deinen Kopf ist Geld ausgesetzt. Kopfgeldjäger suchen dich.'); o.push('Dolores hat Arbeit für dich, von der Amos nichts wissen darf.'); }
  return a === 3 ? ['Niemand erwartet etwas von dir. Das hat Vorteile.'] : o;
}
/* n in alten Rufpunkten, einer davon sind drei auf der neuen Skala */
let ehreT = 0, gruss = 0;
function fame(n, why) {
  if (!S || S.pro || !n) return; const o = rufL(), e = S.ehre || 0; S.ehre = clamp(Math.round((e + n * 3) * 10) / 10, -100, 100); S.ruf = Math.round(S.ehre / 10); const l = rufL();
  if (why) { S.kg.log.unshift([S.day, why, n > 0 ? 1 : -1]); S.kg.log.length = Math.min(8, S.kg.log.length); }
  const b = $('ehre'); if (b && S.ehre !== e) { b.className = 'on'; b.innerHTML = `<b>Dein Ruf ${n > 0 ? 'steigt' : 'sinkt'}</b><span class="em"><i style="left:${50 + S.ehre / 2}%"></i></span><small>${RUFN[l + 3]}</small>`; clearTimeout(ehreT); ehreT = setTimeout(() => b.className = '', 4200); }
  if (l !== o) { setTimeout(() => { if (!S || S.pro) return; bigCard(RUFN[l + 3], l > o ? 'So reden sie jetzt über dich' : 'Es spricht sich herum'); sfx(l > o ? 'win' : 'horn'); }, 900);
    if (l > 0 && l > (S.kg.top || 0)) { S.kg.top = l; setTimeout(() => S && !S.pro && rufGift(l), 5200); } if (l === -2 && o > -2) S.kg.hn = S.day + 1; }
}
function rufGift(l) {
  if (l === 1) { S.tonic += 2; toast('Lin schickt dir zwei Tonika. Auf dem Zettel steht: „Weiter so.“'); }
  else if (l === 2) { S.runes += 5; S.money += 150; toast('Die Stadt hat für dich gesammelt: 150 $ und fünf Runen, die niemand behalten wollte.'); }
  else { const it = makeArm('drag', 4, 2); if (S.arms.length < ARMCAP) gainArm(it, 0); else S.money += armSell(it); toast(`Adele überreicht dir ein Ehrengeschenk: ${armName(it)}.`); } save(true); hud(true);
}
function rufTab() {
  const l = rufL(), e = Math.round(S.ehre || 0), nx = l < 3 ? RUFG[l + 3] : 0, pv = l > -3 ? RUFG[l + 2] : 0;
  let h = `<div class="rufk"><h3>${RUFN[l + 3]}</h3><div class="em big"><i style="left:${50 + e / 2}%"></i>${RUFG.map(g => `<u style="left:${50 + g / 2}%"></u>`).join('')}</div><p class="ends"><span>Gesetzlos</span><span>Held</span></p></div><h3>Was das für dich bedeutet</h3><ul class="rfx">${rufFx(l).map(t => `<li>${t}</li>`).join('')}</ul>`;
  h += `<p class="note">${l < 3 ? `Noch ${Math.max(1, nx - e)} Punkte bis „${RUFN[l + 4]}“. ` : ''}${l > -3 ? `${Math.max(1, e - pv)} Punkte in die andere Richtung, und du bist „${RUFN[l + 2]}“.` : ''}</p><h3>Zuletzt</h3>${S.kg.log.length ? S.kg.log.map(q => `<div class="rlog"><i class="${q[2] > 0 ? 'up' : 'no'}">${q[2] > 0 ? '▲' : '▼'}</i> ${q[1]} <small>Tag ${q[0]}</small></div>`).join('') : '<p class="note">Noch hat niemand etwas über dich zu erzählen.</p>'}`;
  return h + '<p class="note">Besser wird dein Ruf durch Festnahmen, geräumte Lager, abgewehrte Überfälle, Geleitschutz und anständige Antworten. Schlechter wird er durch Raub, Schmiergeld und harte Worte.</p>';
}
/* ---------- Gespräche ---------- */
REACT.push(
  [() => rufL() === 3, { sheriff: 'Wenn ich in Rente gehe, liegt der Stern auf deinem Tisch. Keine Widerrede.', smith: 'Du zahlst weniger. Nicht aus Freundschaft. Aus Prinzip. Na gut, aus Freundschaft.', doctor: 'Kinder spielen draußen, sie wären du. Eines musste ich nähen.', station: 'Im Osten fragt man nach dir. Ich sage, du bist größer als in Wirklichkeit.', '*': 'Ich hätte nicht gedacht, dass ich das noch erlebe. Einen Ort, an dem man die Tür offen lässt.' }],
  [() => rufL() === 2, { sheriff: 'Drei Briefe diese Woche, alle voller Lob für dich. Ich hefte sie über die Steckbriefe.', doctor: 'Für dich mache ich es billiger. Sag es nicht weiter, sonst muss ich es bei allen.', store: 'Mein Umsatz steigt, wenn du im Laden stehst. Bleib ruhig noch ein bisschen.', pike: 'Die Leute wollen eine Statue von dir. Ich habe nein gesagt. Wegen der Statik.' }],
  [() => rufL() === -1, { sheriff: 'Ich höre Dinge über dich. Noch höre ich weg.', doctor: 'Ich behandle jeden. Bezahlen musst du trotzdem im Voraus.', store: 'Hände auf die Theke. Nicht persönlich gemeint. Doch, eigentlich schon.' }],
  [() => rufL() === -2, { sheriff: 'Dein Gesicht hängt an meiner Wand. Bezahl die Strafe, bevor ich dich ernst nehmen muss.', smith: 'Aufschlag. Für das Risiko, dich zu kennen.', dolores: 'Du hast einen Namen bekommen da unten. Herzlichen Glückwunsch. Meiner war teurer.', saloon: 'Setz dich nach hinten. Dort sitzen die, nach denen keiner fragt.' }],
  [() => rufL() === -3, { hall: 'Nehmen Sie, was Sie wollen, und gehen Sie. So reden die Leute jetzt mit Ihnen. Ich nicht.', sheriff: 'Eines Tages stehen wir uns auf der Hauptstraße gegenüber. Ich freue mich nicht darauf.', dolores: 'Sogar Krähes alte Leute machen dir Platz. Genieß es. Es wird einsam.', '*': 'Bitte. Ich habe nichts gesehen. Ich habe Sie nie gesehen.' }]
);
const RUFG_UP = ['Da ist ja unser Mensch von der Quill-Farm! Guten Tag!', 'Meine Kinder schlafen wieder durch. Deinetwegen.', 'Dein Geld gilt hier nicht. Also, bei mir. Bei Otis schon.', 'Ich habe gehört, du bringst sie lebendig. Das ist mehr, als sie verdienen.'],
  RUFG_DN = ['Ich habe kein Geld dabei. Wirklich nicht.', 'Nicht vor den Kindern. Bitte.', 'Ist gut, ist gut, ich gehe ja schon.', 'Auf dem Zettel sahst du kleiner aus.'], RUFG_KG = ['Am Brett beim Sheriff hängen neue Steckbriefe.', 'Wer lebend abgeliefert wird, bringt Amos mehr Papierkram und dir mehr Geld.', 'Über die Südstraße fährt wieder eine Postkutsche. Mit einer schweren Kiste.'];
const rufGossip = f => { const l = rufL(), i = f.i || 0; if (l >= 2 && i % 3 === 0) return RUFG_UP[(i / 3 | 0) % 4]; if (l <= -2 && i % 3 !== 2) return RUFG_DN[i % 4]; if (i % 4 === 1 && !S.pro && S.q > 4) return RUFG_KG[(S.day + i) % 3]; return ''; };
/* Leute auf der Straße grüßen oder machen einen Bogen um dich */
function rufFolks(dt) {
  const l = rufL(); if (!l || MN) return; for (const f of folks) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d > 64) continue;
    if (l <= -2 && d > 20 && f.sp < 60) { f.tx = clamp(f.x + (f.x < p.x ? -110 : 110), 83 * T, 146 * T); f.sp0 = f.sp0 || f.sp; f.sp = 74; f.fl = 2.5; }
    if (l >= 2 && d < 46 && f.gr !== S.day && time - gruss > 5) { gruss = time; f.gr = S.day; say(pick(['GUTEN TAG', 'HOWDY', 'DANKE DIR', 'GOTT SEI DANK']), f.x, f.y - 42, '#e9dcb0'); f.w = 1.6; f.tx = null; f.d = 0; f.f = 0; } }
  for (const f of folks) if (f.fl > 0) { f.fl -= dt; if (f.fl <= 0) f.sp = f.sp0; }
}
