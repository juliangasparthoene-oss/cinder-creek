'use strict';
/* Lädt neue Spieldateien nach. Jede Version kommt als ein Paket mit Prüfsumme und liegt in einem eigenen Ordner. */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), zlib = require('node:zlib');
const NAME = /^[A-Za-z0-9._-]{1,80}$/, FILE = /^(?!.*\.\.)[A-Za-z0-9_-][A-Za-z0-9._/-]{0,120}$/, MAX = 64 * 1024 * 1024;

const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const versionOf = dir => { const v = readJson(path.join(dir, 'version.json')); return v && Number.isInteger(v.nr) ? v : null; };

class Updater {
  /* bundled: mitgelieferte Version, store: Ordner für geladene Versionen, url: Adresse der version.json, shell: Programmversion */
  constructor({ bundled, store, url, shell, fetch }) { Object.assign(this, { bundled, store, url, shell, fetch }); fs.mkdirSync(store, { recursive: true }); }
  state() { return readJson(path.join(this.store, 'stand.json')) || {}; }
  setState(o) { const f = path.join(this.store, 'stand.json'); fs.writeFileSync(f + '.neu', JSON.stringify({ ...this.state(), ...o })); fs.renameSync(f + '.neu', f); }
  /* neueste brauchbare Version, zur Not die mitgelieferte */
  current() {
    const bad = this.state().defekt || [], own = { dir: this.bundled, ...versionOf(this.bundled) }; let best = own;
    for (const d of fs.readdirSync(this.store, { withFileTypes: true })) {
      if (!d.isDirectory() || !/^v\d+$/.test(d.name)) continue;
      const dir = path.join(this.store, d.name), v = versionOf(dir);
      if (v && v.nr > best.nr && !bad.includes(v.nr) && fs.existsSync(path.join(dir, 'index.html'))) best = { dir, ...v };
    }
    return best;
  }
  markBad(nr) { this.setState({ defekt: [...new Set([...(this.state().defekt || []), nr])].slice(-20) }); }
  /* Ergebnis: { neu } mit der geladenen Version, { aktuell }, oder { programm } wenn das Programm selbst zu alt ist */
  async check(signal) {
    const r = await this.fetch(this.url, { signal, cache: 'no-store' }); if (!r.ok) throw new Error('Antwort ' + r.status);
    const m = await r.json(), cur = this.current();
    if (!Number.isInteger(m.nr) || !NAME.test(m.datei || '') || !/^[0-9a-f]{64}$/.test(m.sha256 || '')) throw new Error('Unlesbare Versionsangabe');
    if (m.nr <= cur.nr || (this.state().defekt || []).includes(m.nr)) return { aktuell: true };
    if (Number(m.programm || 1) > this.shell) return { programm: true };
    const f = await this.fetch(new URL(m.datei, this.url).href, { signal }); if (!f.ok) throw new Error('Antwort ' + f.status);
    const gz = Buffer.from(await f.arrayBuffer());
    if (gz.length > MAX || crypto.createHash('sha256').update(gz).digest('hex') !== m.sha256) throw new Error('Prüfsumme stimmt nicht');
    const files = JSON.parse(zlib.gunzipSync(gz, { maxOutputLength: MAX * 2 }).toString('utf8'));
    const tmp = path.join(this.store, 'laden-' + process.pid), dir = path.join(this.store, 'v' + m.nr);
    fs.rmSync(tmp, { recursive: true, force: true });
    for (const name in files) { if (!FILE.test(name)) throw new Error('Unerlaubter Dateiname'); const p = path.join(tmp, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.from(files[name], 'base64')); }
    const v = versionOf(tmp); if (!v || v.nr !== m.nr || !fs.existsSync(path.join(tmp, 'index.html'))) { fs.rmSync(tmp, { recursive: true, force: true }); throw new Error('Paket ist unvollständig'); }
    fs.rmSync(dir, { recursive: true, force: true }); fs.renameSync(tmp, dir); return { neu: { dir, ...v } };
  }
  /* alte Versionen aufräumen, die vorletzte bleibt als Rückfall liegen */
  clean() {
    const l = fs.readdirSync(this.store).filter(n => /^v\d+$/.test(n)).sort((a, b) => b.slice(1) - a.slice(1));
    for (const n of l.slice(2)) fs.rmSync(path.join(this.store, n), { recursive: true, force: true });
    for (const n of fs.readdirSync(this.store)) if (n.startsWith('laden-')) fs.rmSync(path.join(this.store, n), { recursive: true, force: true });
  }
}
module.exports = { Updater, versionOf };
