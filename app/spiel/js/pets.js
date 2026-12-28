'use strict';
/* Haustiere: jedes wird anders freigeschaltet und hat unterwegs und auf der Farm eine eigene Aufgabe */
const PET = {
  dog: { n: 'Bo', art: 'Hund', how: 'Streunt am Friedhof von Cinder Creek. Gib ihm dreimal etwas zu fressen: Eier, Milch oder Bohnen.', go: 'Greift Gegner in deiner Nähe an.', farm: 'Verteidigt die Farm bei Überfällen.' },
  cat: { n: 'Minka', art: 'Katze', how: 'Lebt im Saloon. Barnaby gibt sie ab, sobald der Saloon wieder steht.', go: 'Bringt Glück: Gegner lassen mehr Geld fallen.', farm: 'Hält Mäuse vom Feld fern und bringt dir Extra-Ernte.' },
  raven: { n: 'Poe', art: 'Rabe', how: 'Nistet im Steinbruch im Nordwesten. Er tauscht Vertrauen gegen 3 Türkiserz aus der Mine.', go: 'Holt dir herumliegende Beute aus großer Entfernung.', farm: 'Fliegt aus und bringt Münzen oder Türkiserz mit.' },
  mule: { n: 'Josie', art: 'Maultier', how: 'Steht bei Ezra am Bahnhof zum Verkauf, sobald du einen Exportauftrag erfüllt hast.', go: 'Trägt mehr Waren für dich.', farm: 'Sammelt Eier, Milch und Whiskey von selbst ein.' },
  falcon: { n: 'Sierra', art: 'Falke', how: 'Sitzt in einem Käfig im Lager der Aschebande. Besiege alle Banditen dort und öffne ihn.', go: 'Zeigt alle Gegner auf der Karte und stößt auf sie herab.', farm: 'Greift Angreifer bei Überfällen aus der Luft an.' }
};
const PET_AT = { dog: { x: 82.4 * T, y: 38.9 * T }, raven: { x: 24.5 * T, y: 10 * T }, falcon: { x: 121 * T, y: 15.2 * T } };
const PET_FOOD = ['ei', 'milch', 'bohnen', 'mais'];
let pals = [];
/* petRaw: Verbundenheit 1 bis 5, geht nie verloren. petL: wie stark das Tier dadurch in seinen Aufgaben ist */
const petRaw = k => S.pets[k] ? S.pets[k].l : 0, petL = k => [0, 1, 2, 3, 3.5, 4][petRaw(k)], petWith = k => S.pal === k ? petL(k) : 0, inHof = k => S.hof.includes(k), petHome = k => inHof(k) || S.pal === k && petRaw(k) > 4 ? petL(k) : 0, petNeed = l => [0, 12, 36, 80, 150][l] || 0;
function makePals() { const old = pals; pals = Object.keys(S.pets).filter(k => k === S.pal || inHof(k)).map(k => old.find(o => o.k === k) || { k, x: (S.house.x + 2 + Math.random() * 5) * T, y: (S.house.y + 6 + Math.random() * 3) * T, f: 0, fx: 1, z: 0, cd: 1, tx: null, w: 0, love: 0 }); }
function petXp(k, n) { const q = S.pets[k]; if (!q || q.l > 4) return; q.xp += n; if (q.xp >= petNeed(q.l)) { q.l++; const o = pals.find(o => o.k === k); if (o) o.love = 3; bondUp(k, q.l); } }
function getPet(k) { S.pets[k] = { l: 1, xp: 0, fed: 0, pat: 0, t: 0 }; if (S.pal && S.pal !== k && S.hof.length < 2) S.hof.push(S.pal); S.pal = k; makePals(); const o = pals.find(o => o.k === k); o.x = p.x + 14; o.y = p.y + 4; o.love = 3; bigCard(`${PET[k].n} gehört zu dir`, PET[k].go); toast(`${PET[k].art} freigeschaltet. In der Tasche (TAB) unter „Tiere“ bestimmst du, wer dich begleitet.`); sfx('win'); hud(true); save(true); }
function petNear() {
  if (S.pro || MN) return null; for (const k in PET_AT) if (!S.pets[k] && !(NPET[k] && !NPET[k].on()) && Math.hypot(PET_AT[k].x - p.x, PET_AT[k].y - p.y) < 26) return { pet: k, x: PET_AT[k].x, y: PET_AT[k].y - 34, n: NPET[k] ? NPET[k].l : k === 'dog' ? 'Füttern' : k === 'raven' ? 'Rabennest' : 'Käfig' };
  for (const o of pals) if (o.k !== S.pal && Math.hypot(o.x - p.x, o.y - p.y) < 18) return { pat: o, x: o.x, y: o.y - 34 - o.z, n: PET[o.k].n }; return null;
}
function petUse(n) {
  if (n.pat) { const q = S.pets[n.pat.k]; n.pat.love = 1.6; sfx(n.pat.k === 'cat' ? 'purr' : 'pick'); if (q.pat !== S.day) { q.pat = S.day; petXp(n.pat.k, 2); } return; }
  const k = n.pet; if (NPET[k]) return NPET[k].use();
  if (k === 'dog') { const g = PET_FOOD.slice(0, 3).find(g => S.inv[g] > 0); if (!g) return toast('Der Hund knurrt leise. Er hat Hunger: Eier, Milch oder Bohnen würde er nehmen.'); S.inv[g]--; S.dogFed = (S.dogFed || 0) + 1; sfx('drink'); if (S.dogFed >= 3) return getPet('dog'); toast(['Er schnappt sich das Futter und weicht zurück.', 'Er frisst neben dir und lässt dich nicht aus den Augen. Noch einmal.'][S.dogFed - 1]); }
  if (k === 'raven') { if ((S.inv.erz || 0) < 3) return toast(`Der Rabe mustert dich. Er mag Glänzendes: ${S.inv.erz || 0} von 3 Türkiserz.`); S.inv.erz -= 3; getPet('raven'); }
  if (k === 'falcon') { if (foes.some(f => f.cp === 'asche' && !f.dead)) return toast('Der Käfig ist verriegelt, und das Lager ist noch bewacht. Schalte erst alle Banditen aus.'); getPet('falcon'); }
}
function feedPet(k) { const q = S.pets[k], g = PET_FOOD.find(g => S.inv[g] > 0); if (!g || q.fed === S.day) return; S.inv[g]--; q.fed = S.day; petXp(k, 6); const o = pals.find(o => o.k === k); if (o) o.love = 2; sfx('drink'); }
function petMove(o, x, y, sp, dt) { const a = Math.atan2(y - o.y, x - o.x), d = Math.hypot(x - o.x, y - o.y); if (d < 3) return true; const m = Math.min(d, sp * dt); o.x += Math.cos(a) * m; o.y += Math.sin(a) * m; o.f += dt * sp / 9; if (Math.abs(x - o.x) > 2) o.fx = Math.sign(x - o.x); o.mv = .15; return false; }
function petStep(dt) {
  for (const o of pals) {
    if (MN && o.k !== S.pal) continue; const kk = o.k, k = PET[kk].as || kk, l = petL(kk), w = S.pal === kk, fly = k === 'raven' || k === 'falcon' || k === 'owl'; o.cd -= dt; o.love = Math.max(0, o.love - dt); o.mv = Math.max(0, (o.mv || 0) - dt); if (fly) o.f += dt * 7;
    const hx = (S.house.x + 3) * T, hy = (S.house.y + 6) * T; if (w && Math.hypot(o.x - p.x, o.y - p.y) > 330) { o.x = p.x - 16; o.y = p.y; }
    /* Kämpfer */
    if (k === 'bear' || k === 'luchs') { if (northPet(o, k, l, w, hx, hy, dt)) continue; }
    if (k === 'dog' || k === 'falcon') { const R = w ? (k === 'dog' ? 125 : 180) : 330, c = w ? p : { x: hx, y: hy }; let t = null, d = R; for (const f of foes) if (!f.dead && (f.ag || f.raid || k === 'dog' && f.k === 'coyote')) { const e = Math.hypot(f.x - c.x, f.y - c.y); if (e < d) { d = e; t = f; } }
      if (t && (k === 'dog' || o.cd <= 0)) { o.z = Math.max(0, o.z - dt * 60); petMove(o, t.x - o.fx * 8, t.y + 1, k === 'dog' ? 128 : 210, dt); if (Math.hypot(o.x - t.x, o.y - t.y) < 15 && o.cd <= 0) { o.cd = k === 'dog' ? .8 : 4.2 - l * .5; hurtFoe(t, (k === 'dog' ? 6 + l * 5 : 14 + l * 12) * (PET[kk].mul || 1), Math.atan2(t.y - o.y, t.x - o.x), 40); t.cd = Math.max(t.cd, k === 'dog' ? .5 : 1.4); if (k === 'falcon') t.aim = 0; sfx(k === 'dog' ? 'bark' : 'screech'); petXp(kk, .4); } continue; } }
    if (w) {
      if (k === 'raven') { let t = null, d = 170 + l * 60; for (const q of drops) if (q.l > 0 && q.z <= 0) { const e = dist(q, p); if (e < d && e > 40) { d = e; t = q; } } if (t) { o.z = Math.max(4, o.z - dt * 40); petMove(o, t.x, t.y, 170 + l * 30, dt); if (Math.hypot(o.x - t.x, o.y - t.y) < 10) { t.l = 0; take(t); petXp(kk, .5); } continue; } }
      const s = p.dir === 2 ? [-p.fx * 22, 3] : p.dir === 0 ? [20, -5] : [20, 7], d = Math.hypot(p.x + s[0] - o.x, p.y + s[1] - o.y); if (fly) o.z += (24 - o.z) * Math.min(1, dt * 3); if (d > (p.moving ? 9 : 24)) petMove(o, p.x + s[0], p.y + s[1], clamp(d * 3, 40, 190), dt); else if (!p.moving && Math.abs(p.x - o.x) > 6) o.fx = Math.sign(p.x - o.x); if (!fly) o.z = 0;
      if (petRaw(kk) > 4) bondFarm(kk, dt);
    } else {
      const q = S.pets[kk]; if (!q) continue; if (k === 'raven' && !raid) { q.t = (q.t || 0) + dt; if (q.t > 100 - l * 18) { q.t = 0; if (Math.random() < .12 && load() < capMax()) { S.inv.erz = (S.inv.erz || 0) + 1; toast('Poe hat ein Türkiserz gefunden.'); } else { const m = Math.round(rand(8, 16) * Math.min(3, l)); S.money += m; toast(`Poe hat ${m} $ mitgebracht.`); } petXp(kk, .6); } }
      if (k === 'mule') { q.t = (q.t || 0) + dt; if (o.job && o.job.s > 0 && o.job.hp > 0) { const D = BUILD[o.job.t]; if (petMove(o, (o.job.x + D.w / 2) * T, (o.job.y + D.h) * T + 12, 46 + l * 14, dt)) { const bx = homeBox(D.make, o.job.s, 1, 1), m = bx || Math.min(o.job.s, capMax() - load()); if (m > 0) { if (!bx) S.inv[D.make] = (S.inv[D.make] || 0) + m; o.job.s -= m; say('+' + m + ' ' + GOODS[D.make][0].toUpperCase(), o.x, o.y - 34, '#ffe29a'); petXp(kk, .5); } o.job = null; q.t = 0; } continue; } o.job = null; if (q.t > 14 - l * 3 && (boxFree() > 0 || load() < capMax())) o.job = S.blds.find(b => BUILD[b.t].make && b.s >= 2 && b.hp > 0) || null; }
      if (fly) o.z += (((o.w > 0) ? 0 : 22) - o.z) * Math.min(1, dt * 2);
      if (o.tx === null) { o.w -= dt; if (o.w <= 0) { const pl = k === 'cat' ? Object.keys(S.plots) : []; if (pl.length) { const i = pick(pl); o.tx = i % W * T + 8; o.ty = (i / W | 0) * T + 12; } else { o.tx = hx + rand(-50, 80); o.ty = hy + rand(-8, 50); } } } else if (petMove(o, o.tx, o.ty, 34, dt)) { o.tx = null; o.w = rand(2, 7); }
    }
  }
}
function drawPet(k, x, y, f, fx, z = 0, mv = true, love = 0) {
  const s = PETS[k], fr = mv ? fr4(s, f) : 0; shadow(x, y, s.fw * .5, 3); ctx.save(); ctx.translate(hr(x), hr(y - z)); if (fx < 0) ctx.scale(-1, 1); if (mv && !calm) ctx.transform(1, Math.sin(f * 1.57) * .04, 0, 1, 0, 0); ctx.drawImage(s, fr, 0, s.fw, s.fh, -s.fw / 2 | 0, -s.fh + 2, s.fw, s.fh); ctx.restore();
  if (love > 0) { const hy = y - z - s.fh - 6 - (2 - Math.min(2, love)) * 4; ctx.globalAlpha = Math.min(1, love); ctx.drawImage(ICONS.heart, x - 6 | 0, hy | 0, 12, 12); ctx.globalAlpha = 1; }
}
function drawPets(push) {
  if (S.pro) return; for (const o of pals) if (!MN || o.k === S.pal) push(o.y + (o.z > 8 ? 20 : 0), () => drawPet(o.k, o.x, o.y, o.f, o.fx, o.z, o.mv > 0 || o.z > 3, o.love)); if (MN) return;
  if (!S.pets.dog) push(PET_AT.dog.y, () => drawPet('dog', PET_AT.dog.x, PET_AT.dog.y, 0, p.x < PET_AT.dog.x ? -1 : 1, 0, false));
  if (!S.pets.raven) { const a = PET_AT.raven; push(a.y, () => { ctx.drawImage(SPR.dead[0], a.x - 20 | 0, a.y - 46 | 0); P(ctx, '#3b2a20', a.x - 7, a.y - 25, 14, 4); P(ctx, '#7a5c45', a.x - 7, a.y - 25, 14, 1); drawPet('raven', a.x, a.y - 24, 0, p.x < a.x ? -1 : 1, 0, false); }); }
  if (!S.pets.falcon) { const a = PET_AT.falcon; push(a.y, () => { shadow(a.x, a.y, 30, 5); P(ctx, '#3b2a20', a.x - 15, a.y - 4, 30, 5); drawPet('falcon', a.x, a.y - 5, 0, -1, 0, false); for (let i = 0; i < 8; i++) P(ctx, '#2a2422', a.x - 15 + i * 4, a.y - 27, 1, 24); P(ctx, '#4b3a2c', a.x - 15, a.y - 29, 30, 3); }); }
}
function petTab() {
  const face = (k, on) => { const s = PETS[k]; return `<span class="pet ${on ? '' : 'shut'}"><img src="${uiURL(cut(s, 0, 0, s.fw, s.fh))}" alt=""></span>`; };
  return `<div class="sum"><span>Auf der Farm: ${S.hof.length} von 2</span></div>` + '<p class="note">Ein Tier begleitet dich, bis zu zwei arbeiten auf der Farm. Die übrigen ruhen im Lager und behalten ihre Verbundenheit. Eure Verbundenheit wächst in fünf Stufen: durch Füttern, Streicheln, gemeinsame Wege und ihre Aufgaben. Sie geht nie verloren.</p>' + Object.keys(PET).map(k => { const q = S.pets[k], D = PET[k], w = S.pal === k; if (!q) return `<div class="row lockd">${face(k)}<div><b>${D.art}</b><p>${D.how}</p></div></div>`; const food = PET_FOOD.some(g => S.inv[g] > 0), fed = q.fed === S.day, l = q.l;
    return `<div class="row">${face(k, 1)}<div><b>${D.n}</b> <small>${D.art}</small>${bondBar(k)}<p><strong>${w ? 'Begleitet dich.' : inHof(k) ? 'Auf der Farm.' : 'Im Lager.'}</strong> ${w ? D.go : inHof(k) ? D.farm : 'Unterwegs: ' + D.go + ' Auf der Farm: ' + D.farm}</p>${bondInfo(k)}</div><div class="act">${btn('pfeed:' + k, fed ? 'Satt' : food ? 'Füttern' : 'Kein Futter', food && !fed && l < 5)}${w ? '' : btn('ppal:' + k, 'Mitnehmen', true, 'main')}${inHof(k) ? '' : btn('phof:' + k, 'Auf die Farm', S.hof.length < 2)}${w || inHof(k) ? btn('plag:' + k, 'Ins Lager') : ''}</div></div>`; }).join('');
}
