'use strict';
const { app, BrowserWindow, protocol, net, ipcMain, Menu, shell, session } = require('electron');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const { Updater } = require('./updater');

const SHELL = 1;                     // steigt nur, wenn das Programm selbst neu heruntergeladen werden muss
const SEITE = 'https://github.com/juliangasparthoene-oss/cinder-creek/releases/latest';
const UPDATE = process.env.CC_UPDATE || 'https://raw.githubusercontent.com/juliangasparthoene-oss/cinder-creek/main/update/version.json';
const PROBE = process.env.CC_PROBE;  // Selbsttest beim Bauen: startet das Spiel, macht ein Bild und beendet sich
if (process.env.CC_DATEN) fs.mkdirSync(process.env.CC_DATEN, { recursive: true });
if (process.env.CC_DATEN) app.setPath('userData', process.env.CC_DATEN);

/* Das Spiel läuft unter einer festen eigenen Adresse. So bleibt der Spielstand bei jedem Update erhalten. */
protocol.registerSchemesAsPrivileged([{ scheme: 'cinder', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'";
let game = null, win = null, up = null;

function serve() {
  protocol.handle('cinder', async req => {
    const u = new URL(req.url), rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.resolve(game.dir, rel);
    if (u.host !== 'spiel' || !f.startsWith(path.resolve(game.dir) + path.sep) || !fs.existsSync(f)) return new Response('Nicht gefunden', { status: 404 });
    const r = await net.fetch(pathToFileURL(f).href), h = new Headers(r.headers); h.set('Cache-Control', 'no-store'); if (rel === 'index.html') h.set('Content-Security-Policy', CSP);
    return new Response(r.body, { status: 200, headers: h });
  });
}
const sizeFile = () => path.join(app.getPath('userData'), 'fenster.json');
const readSize = () => { try { const s = JSON.parse(fs.readFileSync(sizeFile(), 'utf8')); return s.width > 600 && s.height > 400 ? s : {}; } catch { return {}; } };
function saveSize() { try { fs.writeFileSync(sizeFile(), JSON.stringify({ ...win.getNormalBounds(), voll: win.isFullScreen(), max: win.isMaximized() })); } catch { } }

function open(note) {
  const s = readSize(), info = `Version ${game.name}${note ? '. ' + note : ''}`;
  const w = new BrowserWindow({ width: s.width || 1280, height: s.height || 800, x: s.x, y: s.y, minWidth: 760, minHeight: 520, fullscreen: !!s.voll, title: 'Cinder Creek', backgroundColor: '#0d0908', autoHideMenuBar: true, icon: process.platform === 'linux' ? path.join(__dirname, 'icon/icon.png') : undefined,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, additionalArguments: ['--cc-info=' + encodeURIComponent(info)], autoplayPolicy: 'no-user-gesture-required' } });
  if (s.max) w.maximize(); win = w;
  w.on('close', saveSize); w.on('closed', () => { if (win === w) win = null; });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('cinder://spiel/')) e.preventDefault(); });
  return w;
}
/* lädt das Spiel und prüft, ob es wirklich läuft */
async function run(w) {
  await w.loadURL('cinder://spiel/index.html');
  return w.webContents.executeJavaScript("new Promise(r => setTimeout(() => { try { r(typeof start === 'function' && mode === 'title' && !!document.getElementById('newg')); } catch (e) { r(false); } }, 400))").catch(() => false);
}
const limit = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r({ spaet: true }), ms))]);

async function boot() {
  up = new Updater({ bundled: path.join(__dirname, 'spiel'), store: path.join(app.getPath('userData'), 'spiele'), url: UPDATE, shell: SHELL, fetch: (u, o) => net.fetch(u, o) });
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(p === 'clipboard-sanitized-write' || p === 'fullscreen'));
  game = up.current(); serve();
  /* Beim Start kurz auf ein Update warten. Dauert es länger, lädt es im Hintergrund für den nächsten Start. */
  const warte = new BrowserWindow({ width: 360, height: 140, frame: false, resizable: false, backgroundColor: '#0d0908', show: false, title: 'Cinder Creek' }); warte.loadFile('laden.html'); const zeig = setTimeout(() => !warte.isDestroyed() && warte.show(), 700);
  const erg = await limit(up.check(AbortSignal.timeout(60000)).catch(e => ({ fehler: String(e && e.message || e) })), 6000);
  clearTimeout(zeig); if (erg.neu) game = erg.neu; console.log('Update:', JSON.stringify(erg));
  let w = open(erg.programm ? 'Es gibt ein neues Programm zum Herunterladen, siehe Menü Hilfe' : erg.neu ? 'Gerade aktualisiert' : ''); if (!warte.isDestroyed()) warte.destroy();
  let ok = await run(w);
  if (!ok && game.dir !== up.bundled) { up.markBad(game.nr); game = up.current(); const alt = w; w = open('Das letzte Update lief nicht, deshalb läuft die Version davor'); alt.destroy(); ok = await run(w); }
  up.clean(); if (PROBE) await probe(w, ok, erg);
}
async function probe(w, ok, erg) {
  await new Promise(r => setTimeout(r, 1500));
  const info = await w.webContents.executeJavaScript("(async()=>{const vor=localStorage.getItem('cinder-creek-1');const o={vor:vor?JSON.parse(vor).day:null,info:document.getElementById('appv').textContent,rye:(await document.fonts.load('20px Rye')).length,zilla:(await document.fonts.load('600 20px \"Zilla Slab\"')).length};beginRoom();S.stage='';inRoom=false;mode='play';S.day=7;p.x=19*T;p.y=31*T;snapCam();await new Promise(r=>setTimeout(r,2500));save(true);o.mode=mode;o.fx=typeof fxBad==='undefined'?null:!fxBad;o.tag=S.day;o.nach=JSON.parse(localStorage.getItem('cinder-creek-1')).day;return o})()").catch(e => ({ fehler: String(e) }));
  const img = await w.webContents.capturePage(); fs.writeFileSync(PROBE, img.toPNG());
  console.log('PROBE', JSON.stringify({ ok, spiel: game.nr, update: erg.neu ? 'neu' : Object.keys(erg)[0], electron: process.versions.electron, arch: process.arch, ...info }));
  await session.defaultSession.flushStorageData(); await new Promise(r => setTimeout(r, 500)); app.exit(ok && info.nach === 7 ? 0 : 1);
}
function menu() {
  const mac = process.platform === 'darwin', voll = { label: 'Vollbild', accelerator: mac ? 'Ctrl+Cmd+F' : 'F11', click: () => win && win.setFullScreen(!win.isFullScreen()) };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ label: 'Cinder Creek', submenu: [{ role: 'about', label: 'Über Cinder Creek' }, { type: 'separator' }, { role: 'hide', label: 'Ausblenden' }, { type: 'separator' }, { role: 'quit', label: 'Cinder Creek beenden' }] }] : []),
    { label: 'Bearbeiten', submenu: [{ role: 'cut', label: 'Ausschneiden' }, { role: 'copy', label: 'Kopieren' }, { role: 'paste', label: 'Einfügen' }, { role: 'selectAll', label: 'Alles auswählen' }] },
    { label: 'Fenster', submenu: [voll, { role: 'minimize', label: 'Minimieren' }, ...(mac ? [] : [{ role: 'quit', label: 'Beenden' }])] },
    { label: 'Hilfe', submenu: [{ label: 'Neues Programm herunterladen', click: () => shell.openExternal(SEITE) }, { label: 'Ordner mit Spieldaten öffnen', click: () => shell.openPath(app.getPath('userData')) }] }
  ]));
}
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  ipcMain.on('vollbild', () => win && win.setFullScreen(!win.isFullScreen())); ipcMain.on('beenden', () => app.quit());
  app.on('window-all-closed', () => { if (win === null && game && up) app.quit(); });
  app.whenReady().then(() => { menu(); return boot(); }).catch(e => { console.error(e); app.exit(1); });
}
