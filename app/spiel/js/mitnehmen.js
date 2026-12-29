'use strict';
/* Spielstand mitnehmen: als Code oder Datei aus dem Browser heraus und in das Programm hinein. Im Programm dazu Vollbild und Beenden */
const APP = window.cinderApp || null, CODE = 'CC1:';
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
async function packSave(st) {
  const j = JSON.stringify(st, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), r = new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'));
  return CODE + b64(new Uint8Array(await new Response(r).arrayBuffer()));
}
async function unpackSave(t) {
  t = String(t).replace(/\s+/g, ''); if (t.startsWith('{')) return parse(t); if (!t.startsWith(CODE)) return null;
  try { const u = Uint8Array.from(atob(t.slice(CODE.length)), c => c.charCodeAt(0)), r = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')); return parse(await new Response(r).text()); } catch (e) { return null; }
}
/* gehört der eingelesene Stand wirklich zu diesem Spiel? */
const saveOk = s => !!s && s.v === 1 && s.day >= 1 && !!s.house && Array.isArray(s.blds) && !!s.plots && typeof s.plots === 'object';
let mnBack = null, mnCode = '', mnNew = null, mnMsg = '';
function mnShow() {
  const cur = mode === 'title' ? saved : S, area = 'width:100%;height:84px;font:13px monospace;resize:none;user-select:text;-webkit-user-select:text;background:rgba(0,0,0,.35);color:inherit;border:1px solid #8a7146;padding:8px';
  let h = cur ? `<h3>Diesen Spielstand mitnehmen</h3><p>Tag ${cur.day}, ${fmt(cur.money)} $. Kopiere den Code und füge ihn auf dem anderen Gerät unter „Spielstand übertragen“ ein.</p><textarea id="mnout" readonly style="${area}" aria-label="Code deines Spielstands">${mnCode || 'Der Code wird erstellt.'}</textarea><div class="btns">${btn('mncopy', 'Code kopieren', !!mnCode, 'main')}${btn('mnfile', 'Als Datei sichern', !!mnCode)}</div>` : '<p>Hier gibt es noch keinen Spielstand zum Mitnehmen.</p>';
  h += `<h3 style="margin-top:18px">Spielstand einlesen</h3>`;
  if (mnNew) h += `<p>Gefunden: Tag ${mnNew.day}, ${fmt(mnNew.money)} $.${cur ? ` Er ersetzt deinen jetzigen Stand von Tag ${cur.day}. Das lässt sich nicht rückgängig machen.` : ''}</p><div class="btns">${btn('mnuse', cur ? 'Ersetzen und spielen' : 'Damit spielen', true, 'main')}${btn('mnno', 'Doch nicht')}</div>`;
  else h += `<p>Füge den Code hier ein oder wähle eine gesicherte Datei.</p><textarea id="mnin" style="${area}" aria-label="Code einfügen" spellcheck="false"></textarea><div class="btns">${btn('mnread', 'Code prüfen', true, 'main')}${btn('mnpick', 'Datei wählen')}</div>`;
  $('panel').className = 'night'; $('panel').innerHTML = `<header><div><h2>Spielstand übertragen</h2></div><button data-act="mnclose" class="x">Zurück</button></header><div id="body">${mnMsg ? `<p class="note">${mnMsg}</p>` : ''}${h}</div>`; $('modal').className = 'on';
}
function openMove() {
  mnMsg = ''; mnNew = null; mnCode = ''; const cur = mode === 'title' ? saved : S; if (mode !== 'title') { save(true); panel = mnShow; mode = 'panel'; } else $('title').className = '';
  mnShow(); if (cur) packSave(cur).then(c => { mnCode = c; if ($('mnout')) { const v = $('mnin') ? $('mnin').value : ''; mnShow(); if (v && $('mnin')) $('mnin').value = v; } }).catch(() => { mnMsg = 'Der Code ließ sich in diesem Browser nicht erstellen.'; mnShow(); });
}
async function mnTake(t) { const s = await unpackSave(t); mnNew = saveOk(s) ? s : null; mnMsg = mnNew ? '' : 'Das ist kein vollständiger Spielstand von Cinder Creek. Kopiere den ganzen Code, er beginnt mit CC1.'; mnShow(); }
Object.assign(ACT, {
  move: openMove, mnclose: () => { if (mode === 'title') { $('modal').className = ''; showTitle(); } else closePanel(); }, mnno: () => { mnNew = null; mnShow(); },
  mncopy: async () => { let ok = false; try { await navigator.clipboard.writeText(mnCode); ok = true; } catch (e) { const t = $('mnout'); if (!t) return; t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch (e) { } } mnMsg = ok ? 'Der Code ist kopiert.' : 'Kopieren hat nicht geklappt. Markiere den Code und kopiere ihn mit der Tastatur.'; mnShow(); if (!ok) $('mnout').select(); },
  mnfile: () => { const a = document.createElement('a'), s = mode === 'title' ? saved : S; a.href = URL.createObjectURL(new Blob([mnCode], { type: 'text/plain' })); a.download = `cinder-creek-tag-${s.day}.txt`; document.body.append(a); a.click(); a.remove(); mnMsg = 'Falls kein Download erscheint, nimm den Code.'; mnShow(); },
  mnread: () => mnTake($('mnin').value), mnpick: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,.json,text/plain'; f.onchange = () => f.files[0] && f.files[0].text().then(mnTake); f.click(); },
  mnuse: () => { const s = mnNew; if (!s) return; mnNew = null; s.ts = Date.now(); saved = s; S = null; $('modal').className = ''; panel = null; begin(s); if (S) save(true); },
  vollbild: () => APP && APP.fullscreen(), beenden: () => { if (S && !S.pro && mode !== 'title') save(true); APP && APP.quit(); }
});
/* Im Textfeld darf das Spiel keine Tasten abfangen */
for (const n of ['keydown', 'keyup', 'keypress']) addEventListener(n, e => { if (e.target && e.target.tagName === 'TEXTAREA') e.stopImmediatePropagation(); }, true);
{ const f = openMenu; openMenu = () => { f(); panel = openMenu; const b = document.querySelector('#body .btns'); if (!b) return; let h = S.pro || HL || MN ? '' : btn('move', 'Spielstand übertragen'); if (APP) h += btn('vollbild', 'Vollbild an oder aus') + btn('beenden', 'Speichern und Spiel beenden'); b.insertAdjacentHTML('beforeend', h); }; }
{ const m = document.querySelector('#title .m'), a = document.querySelector('claude-share'), h = '<button data-act="move">Spielstand übertragen</button>' + (APP ? '<button data-act="vollbild">Vollbild</button><button data-act="beenden">Beenden</button>' : ''); if (a) a.insertAdjacentHTML('beforebegin', h); else m.insertAdjacentHTML('beforeend', h); if (APP) { a && a.remove(); const v = document.createElement('p'); v.id = 'appv'; v.style.cssText = 'font-size:15px;margin:14px 0 0;opacity:.8'; v.textContent = APP.info; m.after(v); } }
