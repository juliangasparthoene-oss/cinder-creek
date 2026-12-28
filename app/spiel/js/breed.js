'use strict';
/* Eigenschaften der Tiere: jedes Tier hat ein bis drei, gibt sie an seine Jungen weiter und kann krank werden.
   Tier im Spielstand: { i, k: Art, q: Rasse, n: Name, g: Alter 0 bis 1, m: Mast, t: [Eigenschaften], s: krank, sd: Tage krank, nb: Paarung gesperrt, el: Eltern } */
/* s Vorzeichen, x Gruppe (nur eine je Gruppe), w Häufigkeit, sp nur diese Arten, f Wirkung */
const ATTR = {
  mager: { n: 'Mager', s: -1, x: 'bau', w: 10, d: 'Gibt weniger Fleisch und Ertrag und ist billig.', f: { prod: .85, meat: .6, price: .72 } },
  kraft: { n: 'Kräftig', s: 1, x: 'bau', w: 8, d: 'Gibt mehr Fleisch und etwas mehr Ertrag.', f: { prod: 1.1, meat: 1.3, price: 1.2 } },
  immun: { n: 'Gutes Immunsystem', s: 1, x: 'imm', w: 8, d: 'Wird fast nie krank und erholt sich schnell.', f: { sick: .15, heal: 2, price: 1.12 } },
  krank: { n: 'Kränklich', s: -1, x: 'imm', w: 9, d: 'Wird mehr als doppelt so oft krank.', f: { sick: 2.4, heal: .7, price: .72 } },
  asex: { n: 'Asexuell', s: 0, x: 'br', w: 6, d: 'Paart sich nicht. Gibt dafür etwas mehr Ertrag.', f: { br: 0, prod: 1.1, meat: 1.1, price: .9 }, sp: 'cow pig sheep' },
  frucht: { n: 'Fruchtbar', s: 1, x: 'br', w: 8, d: 'Bekommt deutlich öfter Nachwuchs.', f: { br: 1.7, price: 1.15 }, sp: 'cow pig sheep' },
  scheu: { n: 'Wählerisch', s: -1, x: 'br', w: 7, d: 'Findet selten einen Partner gut genug.', f: { br: .45, price: .9 }, sp: 'cow pig sheep' },
  satt: { n: 'Genügsam', s: 1, x: 'feed', w: 8, d: 'Braucht nur halb so viel Futter.', f: { feed: .5, price: 1.08 }, sp: 'cow pig sheep' },
  frass: { n: 'Vielfraß', s: -1, x: 'feed', w: 8, d: 'Frisst doppelt so viel, setzt aber schneller an.', f: { feed: 2, fat: 1.3, price: .88 }, sp: 'cow pig sheep' },
  frueh: { n: 'Frühreif', s: 1, x: 'grow', w: 7, d: 'Wird schneller erwachsen und schneller fett.', f: { grow: 1.5, fat: 1.2, price: 1.08 }, sp: 'cow pig sheep' },
  spaet: { n: 'Spätreif', s: -1, x: 'grow', w: 7, d: 'Braucht lange, bis es erwachsen ist.', f: { grow: .62, price: .9 }, sp: 'cow pig sheep' },
  viel: { n: 'Milchreich', s: 1, x: 'prod', w: 9, d: 'Gibt ein Drittel mehr Milch.', f: { prod: 1.35, price: 1.25 }, sp: 'cow' },
  wenig: { n: 'Wenig Milch', s: -1, x: 'prod', w: 8, d: 'Gibt ein Drittel weniger Milch.', f: { prod: .67, price: .75 }, sp: 'cow' },
  dicht: { n: 'Dichte Wolle', s: 1, x: 'prod', w: 9, d: 'Gibt ein Drittel mehr Wolle.', f: { prod: 1.35, price: 1.25 }, sp: 'sheep' },
  duenn: { n: 'Dünne Wolle', s: -1, x: 'prod', w: 8, d: 'Gibt ein Drittel weniger Wolle.', f: { prod: .67, price: .75 }, sp: 'sheep' },
  wurf: { n: 'Großer Wurf', s: 1, x: 'prod', w: 8, d: 'Bekommt zwei Ferkel mehr auf einmal.', f: { litter: 2, price: 1.2 }, sp: 'pig' },
  lege: { n: 'Legefreudig', s: 1, x: 'prod', w: 12, d: 'Legt deutlich mehr Eier.', f: { prod: 1.45 }, sp: 'hen' },
  faul: { n: 'Legefaul', s: -1, x: 'prod', w: 11, d: 'Legt nur halb so viele Eier.', f: { prod: .5 }, sp: 'hen' },
  sanft: { n: 'Sanft', s: 1, x: 'char', w: 7, d: 'Beruhigt den ganzen Stall. Alle geben 6 % mehr.', f: { mood: .06, price: 1.08 } },
  stur: { n: 'Störrisch', s: -1, x: 'char', w: 7, d: 'Bringt Unruhe. Der ganze Stall gibt 6 % weniger.', f: { mood: -.06, price: .85 } },
  schau: { n: 'Schautier', s: 1, x: 'look', w: 4, d: 'So schön, dass jeder mehr dafür bezahlt.', f: { price: 1.55 }, sp: 'cow pig sheep' }
};
const attrOk = (t, k) => !ATTR[t].sp || ATTR[t].sp.includes(k), afx = (a, f) => (a.t || []).reduce((v, t) => ATTR[t] && ATTR[t].f[f] !== undefined ? v * ATTR[t].f[f] : v, 1), asum = (a, f) => (a.t || []).reduce((v, t) => v + (ATTR[t] && ATTR[t].f[f] || 0), 0);
function attrPick(k, have = [], bad = 1) { const K = Object.keys(ATTR).filter(t => attrOk(t, k) && !have.some(h => h === t || ATTR[h].x === ATTR[t].x)), W = K.map(t => ATTR[t].w * (ATTR[t].s < 0 ? bad : 1)); let x = Math.random() * W.reduce((a, b) => a + b, 0), i = 0; while (i < K.length - 1 && x > W[i]) x -= W[i++]; return K[i]; }
function attrRoll(k, bad = 1) { const n = 1 + (Math.random() < .55) + (Math.random() < .2), r = []; for (let i = 0; i < n; i++) r.push(attrPick(k, r, bad)); return r; }
/* Erbe: was beide Eltern haben, kommt meistens durch. „Asexuell“ entsteht nur neu */
function attrHeir(m, f) {
  const z = .08 * sk('zucht'), r = []; for (const t of [...new Set([...m.t, ...f.t])].sort(() => Math.random() - .5)) { if (r.length > 2 || t === 'asex' || r.some(h => ATTR[h].x === ATTR[t].x)) continue; if (Math.random() < (m.t.includes(t) && f.t.includes(t) ? .85 : .5) + z * ATTR[t].s) r.push(t); }
  if (!r.length || r.length < 3 && Math.random() < .18) r.push(attrPick(m.k, r, 1 - z)); return r;
}
/* ---------- Hühner ---------- */
HERD.hen = { n: 'Huhn', pl: 'Hühner', c: 20, br: ['Leghorn', 'Rhodeländer', 'Barnevelder'], g: 'ei', d: 'Legt Eier.', grow: 1, snd: 'pick' };
[['#e8e2d4', '#fffaf0', '#b8ae9c'], ['#7e3a22', '#a4542f', '#3a2018'], ['#4a3a30', '#75583e', '#1c1614']].forEach(([a, l, t], v) => { BEAST['hen' + v] = hdSheet(16, 15, (g, i) => { const s = [0, 2, 0, -2][i], n = i % 2; oval(g, t, 7, 12, 4, 6); oval(g, a, 14, 17, 8, 6); oval(g, l, 13, 15, 5, 3); rr(g, a, 18, 7 + n, 6, 9, 2); oval(g, a, 22, 7 + n, 4, 4); rr(g, '#c0302a', 20, 2 + n, 5, 3, 1); rr(g, '#c0302a', 24, 10 + n, 2, 3); rr(g, '#d8a03a', 25, 7 + n, 4, 2); rr(g, OUT, 22, 6 + n, 2, 2); for (const x of [12 + s, 16 - s]) { rr(g, '#c88a3a', x, 22, 2, 5); rr(g, '#c88a3a', x, 26, 4, 2); } }); });
function hensOf(b) { b.hn = b.hn || []; while (b.hn.length < b.l + 1) { const a = newAnimal('hen', Math.random() * 3 | 0); b.hn.push(a); } return b.hn; }
const stallAll = b => b.t === 'coop' ? hensOf(b) : herdIn(b), isStall = b => b.t === 'coop' || HK.some(k => STALL[k] === b.t), allStalls = () => S.blds.filter(isStall), kindOf = b => b.t === 'coop' ? 'hen' : HK.find(k => STALL[k] === b.t);
const mood = A => clamp(1 + A.reduce((s, a) => s + (a.g >= 1 ? asum(a, 'mood') : 0), 0), .7, 1.3), yieldOf = a => a.g < 1 || a.s ? 0 : (a.k === 'hen' ? 1 : QUAL[a.q][1]) * afx(a, 'prod');
const henRate = b => { const A = hensOf(b); return A.reduce((s, a) => s + yieldOf(a), 0) / A.length * mood(A); };
const feedNeed = A => Math.max(1, Math.ceil(A.reduce((s, a) => s + afx(a, 'feed'), 0)));
/* ---------- Nacht: Krankheit und Nachwuchs ---------- */
const stallOfA = a => stalls(a.k).find(b => herdIn(b).includes(a)), canPair = (a, d = S.day) => { if (a.g < 1 || a.s || a.nb || !afx(a, 'br')) return false; const b = stallOfA(a); return !!b && b.hp > 0 && isFed(b, d); };
const brood = k => (k === 'pig' ? .5 : .34) + .15 * sk('zucht');
function pairs(k, d) { return herdOf(k).filter(a => canPair(a, d)); }
function broodChance(k, d) { const P = pairs(k, d); if (P.length < 2 || freeCap(k) < 1) return 0; return Math.min(.95, brood(k) * P.reduce((s, a) => s + afx(a, 'br'), 0) / P.length); }
const pickW = A => { let x = Math.random() * A.reduce((s, a) => s + afx(a, 'br'), 0); for (const a of A) if ((x -= afx(a, 'br')) <= 0) return a; return A[0]; };
function herdDay() {
  const msg = [], ill = [], well = []; for (const b of allStalls()) { const A = stallAll(b), hen = b.t === 'coop', c = A.some(a => a.s) ? 1.7 : 1, w = hen || isFed(b, S.day - 1) ? .022 : .08; for (const a of A) { if (a.s) { a.sd = (a.sd || 0) + 1; if (Math.random() < .38 * afx(a, 'heal')) { a.s = a.sd = 0; well.push(a.n); } } else if (Math.random() < w * c * afx(a, 'sick')) { a.s = 1; a.sd = 0; ill.push(a.n); } } }
  for (const k of HK) { if (Math.random() >= broodChance(k, S.day - 1)) continue; const P = pairs(k, S.day - 1), m = pickW(P), f = pickW(P.filter(a => a !== m)), q = clamp((Math.random() < .5 ? m.q : f.q) + (Math.random() < .12 + .1 * sk('zucht') ? 1 : 0), 0, 2), n = k === 'pig' ? Math.min(freeCap(k), 1 + (Math.random() * 3 | 0) + asum(m, 'litter')) : 1; let nm = ''; for (let i = 0; i < n; i++) { const a = newAnimal(k, q, 0, attrHeir(m, f)); a.el = m.n + ' und ' + f.n; nm = a.n; S.herd.push(a); } S.stat.births = (S.stat.births || 0) + n; msg.push(n > 1 ? `${m.n} hat ${n} Ferkel bekommen.` : `${m.n} und ${f.n} haben Nachwuchs: ${nm}.`); }
  const L = A => A.length > 2 ? A.length + ' Tiere' : A.join(' und '); if (ill.length) msg.push(`${L(ill)} ${ill.length > 1 ? 'sind' : 'ist'} krank. Behandeln kannst du im Stall.`); else if (well.length) msg.push(`${L(well)} ${well.length > 1 ? 'sind' : 'ist'} wieder gesund.`); if (msg.length) setTimeout(() => S && toast(msg.join(' '), ill.length > 0), 5600);
}
/* ---------- Übersicht ---------- */
const attrTags = a => `<div class="tags">${(a.t || []).map(t => `<span class="${['bad', 'neu', 'good'][ATTR[t].s + 1]}" title="${ATTR[t].d}">${ATTR[t].n}</span>`).join('')}</div>`;
const CUREC = 15, SWAPC = 20, pic = (a, z = 1) => `<span class="bst" style="--z:${a.g < 1 ? .7 : z}">${beastImg(beastOf(a), 'bin')}</span>`;
let anSel = 0;
function animalCard(a) {
  const hen = a.k === 'hen', open = anSel === a.i, st = a.s ? '<em class="no">Krank</em>' : a.g < 1 ? `<em>Jungtier, ${Math.round(a.g * 100)} %</em>` : '<em class="up">Gesund</em>', y = Math.round(yieldOf(a) * 100), info = a.s ? 'Gibt nichts, bis es gesund ist.' : a.g < 1 ? 'Wächst noch.' : a.k === 'pig' ? `Mast ${Math.round(a.m * 100)} %, gibt ${speckOf(a)} Speck.` : `Ertrag ${y} %.`;
  let h = `<article class="${open ? 'on' : ''} ${a.s ? 'ill' : ''}"><button data-act="ansel:${a.i}" class="anh" aria-expanded="${open}">${pic(a)}<span><b>${a.n}</b>${st}<small>${HERD[a.k].br[a.q]}${hen ? '' : ', ' + QUAL[a.q][0]}</small></span></button>${attrTags(a)}<p>${info}</p>`;
  if (open) h += `<ul>${a.t.map(t => `<li><b>${ATTR[t].n}:</b> ${ATTR[t].d}</li>`).join('')}${a.el ? `<li>Eltern: ${a.el}.</li>` : ''}${hen || a.g < 1 ? '' : `<li>${!afx(a, 'br') ? 'Paart sich nicht.' : a.nb ? 'Paarung gesperrt.' : 'Darf sich paaren.'} Verkaufswert heute ${sellPrice(a)} $.</li>`}</ul>`;
  const B = []; if (a.s) B.push(btn('cure:' + a.i, `Behandeln ${CUREC} $`, S.money >= CUREC, 'main')); if (open && !hen && afx(a, 'br') && a.g >= 1) B.push(btn('pair:' + a.i, a.nb ? 'Paarung erlauben' : 'Paarung sperren')); if (a.k === 'pig' && a.g >= 1) B.push(btn('slay:' + a.i, 'Schlachten')); if (open && hen) B.push(btn('henswap:' + a.i, `Gegen ein anderes tauschen ${SWAPC} $`, S.money >= SWAPC));
  return h + (B.length ? `<div class="btns">${B.join('')}</div>` : '') + '</article>';
}
const stallNav = b => { const L = allStalls(); if (L.length < 2) return ''; const c = {}; return `<nav>${L.map(q => { const n = L.filter(z => z.t === q.t).length, i = c[q.t] = (c[q.t] || 0) + 1, ill = stallAll(q).some(a => a.s); return btn('stgo:' + S.blds.indexOf(q), BUILD[q.t].n + (n > 1 ? ' ' + i : '') + (ill ? ' •' : ''), true, q === b ? 'on' : ''); }).join('')}</nav>`; };
function stallRows(b) {
  const k = kindOf(b), hen = k === 'hen', A = stallAll(b), D = HERD[k], cap = hen ? b.l + 1 : stallCap(b), yg = A.filter(a => a.g < 1).length, ill = A.filter(a => a.s).length, fed = hen || isFed(b), corn = S.inv.mais || 0, m = Math.round((mood(A) - 1) * 100); let h = `<h3>Wer hier steht</h3>`;
  if (!A.length) return h + `<p>Der Stall steht leer. ${D.pl} kaufst du bei Cole Harker auf dem Viehmarkt, südlich der Gleise.</p>`;
  const T = [[`${A.length} / ${cap}`, 'Plätze belegt'], [ill || 'keine', 'Krank']]; if (!hen) { T.push([yg, 'Jungtiere']); const c = Math.round(broodChance(k) * 100); T.push([c ? c + ' %' : 'keiner', 'Nachwuchs heute Nacht']); } if (m) T.push([(m > 0 ? '+' : '') + m + ' %', 'Stimmung im Stall']);
  h += `<div class="tally st">${T.map(([a, n]) => `<div><b>${a}</b><span>${n}</span></div>`).join('')}</div>`;
  if (!hen) { const n = feedNeed(A), P = pairs(k).length; h += row(icon('mais', 40), 'Futtertrog', fed ? sk('hirt') ? 'Der Gute Hirte sorgt für volle Tröge.' : 'Heute gefüllt. Satte Tiere geben fast doppelt so viel und bleiben eher gesund.' : 'Leer. Hungrige Tiere geben wenig, werden öfter krank und bekommen keinen Nachwuchs.', fed ? '<span class="up">satt</span>' : btn('feedst', `Füttern, ${n} Mais`, corn >= n, 'main')); if (fed && !broodChance(k)) h += `<p class="note">Kein Nachwuchs möglich: ${freeCap(k) < 1 ? 'Alle Plätze sind belegt.' : P < 2 ? 'Es braucht zwei gesunde, ausgewachsene Tiere, die sich paaren.' : ''}</p>`; }
  return h + `<div class="herd">${A.slice().sort((a, b) => (b.s || 0) - (a.s || 0)).map(animalCard).join('')}</div><p class="note">Tippe ein Tier an, um alles über es zu lesen.${hen ? ' Mit jedem Ausbau kommt ein Huhn dazu.' : ' Verkaufen kannst du es auf dem Viehmarkt.'}</p>`;
}
const herdSum = () => { const L = allStalls(); return L.length ? '<h3>Dein Vieh</h3>' + L.map(b => { const A = stallAll(b), ill = A.filter(a => a.s).length, k = kindOf(b); return row(`<span class="bst">${beastImg(k + (A[0] ? A[0].q : 0), 'bin')}</span>`, `${BUILD[b.t].n} <small>${A.length} ${A.length === 1 ? HERD[k].n : HERD[k].pl}</small>`, `${A.map(a => a.n).join(', ') || 'Steht leer.'}${ill ? ` <span class="no">${ill} krank</span>` : ''}`, MN || HL ? '' : btn('stgo:' + S.blds.indexOf(b), 'Ansehen')); }).join('') : ''; };
const anBy = i => S.herd.find(a => a.i === +i) || S.blds.reduce((r, b) => r || (b.hn || []).find(a => a.i === +i), null);
Object.assign(ACT, {
  stgo: i => { const b = S.blds[+i]; if (!b) return; openBld(b); $('body').scrollTop = 0; }, ansel: i => { anSel = anSel === +i ? 0 : +i; panel(); },
  cure: i => { const a = anBy(i); if (!a || !a.s || S.money < CUREC) return; S.money -= CUREC; a.s = a.sd = 0; sfx('drink'); toast(`${a.n} ist wieder auf den Beinen.`); save(true); panel(); }, pair: i => { const a = anBy(i); if (!a) return; a.nb = a.nb ? 0 : 1; save(true); panel(); },
  henswap: i => { if (S.money < SWAPC) return; const b = S.blds.find(b => (b.hn || []).some(a => a.i === +i)); if (!b) return; S.money -= SWAPC; const j = b.hn.findIndex(a => a.i === +i), a = b.hn[j] = newAnimal('hen', Math.random() * 3 | 0); anSel = a.i; sfx('coin'); toast(`${a.n} ist eingezogen.`); save(true); panel(); }
});
