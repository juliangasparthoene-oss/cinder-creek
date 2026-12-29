'use strict';
/* Protagonist und Tiere */
/* 3 Reihen (vorn, hinten, rechts) mal 8 Schritte, je 28x40, Füße bei y=37 */
const HOPT = { hat: '#a8642c', band: '#4a2418', coat: '#c07a38', shirt: '#f4e8cc', vest: '#3c64a0', pants: '#3c64a0', chaps: '#8a5228', boots: '#5a3422', hair: '#4a2a1c', skin: '#f0bc8c', scarf: '#e03428', stub: 1 };
const makeHero = (X = {}) => fig({ ...HOPT, ...X }, { w: 28, h: 40, n: 8, foot: 37 });
let HERO = makeHero(); PEOPLE.hero = HERO;
PEOPLE.pike = person({ hat: '#a8a494', shirt: '#f0dca4', vest: '#b06c34', pants: '#54506a', apron: '#d0924c', beard: '#c87c3c', skin: '#e8b084' });

/* Tiere: Blatt mit 4 Schritten nach rechts */
const PETS = (() => {
  const mk = (w, h, f) => { const [c, g] = cv(w * 8, h); c.fw = w; c.fh = h; c.fn = 8; for (let n = 0; n < 8; n++) { const i = n / 2, [k, q] = cv(w, h); f((col, x, y, a = 1, b = 1) => { if (a > 0 && b > 0) P(q, col, x, y, a, b); }, i, Math.sin(i / 4 * 6.283), q); outline(k); g.drawImage(k, n * w, 0); } return c; };
  const leg = (p, x, y, h, s, a, b) => { p(a, x, y, 3, h >> 1); p(b, x + s, y + (h >> 1), 2, h - (h >> 1)); };
  return {
    dog: mk(32, 24, (p, i, s) => { const a = '#8a5a36', b = '#5f3b24', l = '#c79a68', w = '#e8dcc4'; leg(p, 9, 14, 7, -s * 2, b, b); leg(p, 20, 14, 7, s * 2, b, b); p(a, 7, 9, 16, 5); p(l, 9, 14, 11, 1); p(b, 7, 8, 13, 2); p(a, 19, 8, 5, 7); p(w, 21, 12, 3, 3); leg(p, 7, 14, 7, s * 2, a, a); leg(p, 18, 14, 7, -s * 2, a, a); p(a, 21, 3, 6, 6); p(b, 20, 2, 3, 6); p(l, 26, 6, 4, 3); p('#1c1416', 29, 5, 2, 2); p('#1c1416', 25, 5); p('#b3261e', 20, 9, 5, 1); p('#e0b85a', 23, 10); p(a, 4, 6 - (tri(i)), 3, 3); p(b, 3, 3 - (tri(i)), 2, 4); }),
    cat: mk(24, 20, (p, i, s) => { const a = '#4a4750', b = '#2f2d36', w = '#ece4d4'; p(b, 6 - s, 13, 2, 5); p(b, 14 + s, 13, 2, 5); p(a, 5, 9, 11, 5); p(b, 5, 9, 11, 1); p(b, 8, 9, 1, 4); p(b, 11, 9, 1, 4); p(a, 5 + s, 13, 2, 4); p(a, 13 - s, 13, 2, 4); p(w, 5 + s, 17, 2, 1); p(w, 13 - s, 17, 2, 1); p(a, 14, 5, 6, 6); p(a, 14, 3, 2, 2); p(a, 18, 3, 2, 2); p(w, 17, 9, 3, 2); p('#d9c04a', 18, 7); p('#1c1416', 20, 8); p(w, 14, 11, 2, 2); p(a, 3, 4 + (tri(i)), 2, 7); p(b, 2, 2 + (tri(i)), 2, 3); }),
    raven: mk(24, 20, (p, i) => { const a = '#2a2a38', b = '#181822', l = '#4c5068', u = lp4([-5, -1, 3, -1], i); p(b, 3, 11, 5, 2); p(a, 7, 9, 10, 5); p(l, 9, 9, 6, 1); p(a, 15, 7, 5, 5); p('#1c1416', 19, 9, 4, 2); p('#e8dcc4', 18, 8); if (u < 0) { p(a, 8, 9 + u, 6, -u); p(l, 8, 9 + u, 6, 1); p(b, 5, 8 + u, 5, 3); } else { p(b, 7, 11, 7, 2 + u); p(l, 8, 11, 5, 1); } }),
    falcon: mk(30, 24, (p, i) => { const a = '#8a6a48', b = '#533c2a', l = '#e2d2b0', u = lp4([-7, -2, 4, -2], i); p(b, 3, 13, 6, 3); p(l, 8, 12, 12, 4); p(a, 8, 11, 12, 2); p(b, 10, 15); p(b, 13, 15); p(b, 16, 15); p(a, 19, 9, 5, 5); p(l, 21, 12, 3, 2); p('#e0a83a', 24, 11, 2, 2); p('#1c1416', 25, 13); p('#1c1416', 22, 10); if (u < 0) { for (let k = 0; k < -u; k++) p(k > 3 ? b : a, 9 - (k >> 1), 11 - k, 8, 1); p(l, 7, 11 + u, 6, 1); } else { p(a, 8, 13, 9, 2 + u); p(b, 6, 14 + u, 8, 2); } }),
    mule: mk(42, 36, (p, i, s) => { const a = '#776a60', b = '#4f453f', l = '#c9bba6', m = '#2b2422'; leg(p, 13, 21, 12, -s * 2, b, b); leg(p, 27, 21, 12, s * 2, b, b); p(a, 9, 12, 21, 9); p(b, 9, 19, 21, 2); p(l, 13, 21, 12, 1); leg(p, 10, 21, 12, s * 2, a, a); leg(p, 25, 21, 12, -s * 2, a, a); for (const [x, o] of [[10, s * 2], [25, -s * 2]]) p(m, x + o, 31, 3, 2); for (let k = 0; k < 7; k++) p(a, 26 + (k >> 1), 13 - k, 6, 2); p(m, 24, 7, 3, 7); p(a, 28, 4, 7, 6); p(a, 33, 6, 5, 5); p(l, 35, 7, 4, 4); p('#1c1416', 32, 6); p('#1c1416', 37, 8); p(a, 27, -1 + 1, 2, 5); p(a, 30, 0, 2, 5); p('#c79a8a', 30, 1, 1, 3); p('#a5342a', 14, 10, 10, 3); p('#d2a85a', 14, 12, 10, 1); p('#8a6238', 13, 13, 5, 7); p('#5d3f24', 13, 13, 5, 2); p('#8a6238', 20, 13, 5, 7); p('#5d3f24', 20, 13, 5, 2); p('#e0b85a', 15, 15); p('#e0b85a', 22, 15); p(m, 7, 13, 2, 9); })
  };
})();
