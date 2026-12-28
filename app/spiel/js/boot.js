'use strict';
/* Start, sobald alle Teile geladen sind */
buildGround(); resize(); loadLocal(); showTitle(); requestAnimationFrame(loop); loadCloud();
{ const h = window.claude && window.claude.hot; if (h) { try { h.snapshot && h.snapshot(() => S && !S.pro && mode !== 'title' ? (save(true), { run: JSON.stringify(S) }) : {}); h.ready && h.ready(d => { const s = d && d.run && parse(d.run); if (s) { saved = s; begin(s); } }); } catch (e) { } } }
