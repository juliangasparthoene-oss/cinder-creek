# Cinder Creek

Düsteres Farm- und Aufbauspiel in Pixelgrafik im Wilden Westen, als Programm für Mac und Windows.

**[Herunterladen](../../releases/latest)**

- `Cinder-Creek-Mac.dmg` für Macs mit Apple- und Intel-Chip
- `Cinder-Creek-Windows.exe` für Windows 10 und 11 (64 Bit)

Neue Spielversionen lädt das Programm beim Start von selbst. Ohne Internet läuft die zuletzt geladene Version. Spielstände bleiben bei Updates erhalten.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `app/` | Das Programm (Electron), mit der mitgelieferten Spielversion in `app/spiel` |
| `update/` | Paket der neuesten Spielversion mit Prüfsumme, von hier holen sich Programme ihre Updates |
| `schriften/` | Mitgelieferte Schriften (SIL Open Font License) |
| `tools/paket.py` | Macht aus einem Spielordner eine neue Version |

Neue Spielversion: `python3 tools/paket.py <Spielordner> "<Name>"`, dann committen. Neues Programm: Version in `app/package.json` erhöhen, der Rest läuft von selbst.
