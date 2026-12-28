'use strict';
/* Spielwerte: hier lässt sich die Balance ändern. Zeiten in Sekunden, Preise in Dollar. */
const DAY_SEC = 240;              // ein Spieltag dauert vier Minuten
const CROPS = {
  mais: { n: 'Mais', seed: 3, t: 90, p: 5 },
  bohnen: { n: 'Bohnen', seed: 7, t: 140, p: 10 },
  baumwolle: { n: 'Baumwolle', seed: 13, t: 200, p: 19, need: 'store' },
  tabak: { n: 'Tabak', seed: 26, t: 300, p: 36, need: 'station' },
  /* Saisonpflanzen: Saat gibt es nur in ihrer Jahreszeit (0 Herbst, 1 Winter, 2 Frühling, 3 Sommer) */
  erdbeere: { n: 'Erdbeeren', seed: 10, t: 150, p: 14, se: 2 },
  chili: { n: 'Chili', seed: 14, t: 180, p: 19, se: 3 },
  kuerbis: { n: 'Kürbis', seed: 20, t: 240, p: 29, se: 0 },
  kohl: { n: 'Winterkohl', seed: 8, t: 150, p: 11, se: 1 }
};
const GOODS = { mais: ['Mais', 5], bohnen: ['Bohnen', 10], baumwolle: ['Baumwolle', 19], tabak: ['Tabak', 36], erdbeere: ['Erdbeeren', 14], chili: ['Chili', 19], kuerbis: ['Kürbis', 29], kohl: ['Winterkohl', 11], ei: ['Eier', 11], milch: ['Milch', 28], whiskey: ['Whiskey', 40], fell: ['Felle', 18], kohle: ['Kohle', 5], kupfer: ['Kupfererz', 11], eisen: ['Eisenerz', 19], erz: ['Türkiserz', 32], silber: ['Silbererz', 46], gold: ['Golderz', 92], wolle: ['Wolle', 22], speck: ['Speck', 26], wild: ['Wildfleisch', 14], feder: ['Federn', 9], hirsch: ['Hirschleder', 34], wolf: ['Wolfspelz', 50], puma: ['Pumafell', 80], baer: ['Bärenfell', 115], geweih: ['Geweih', 42] };
const HUNTED = ['wild', 'feder', 'fell', 'hirsch', 'wolf', 'puma', 'baer', 'geweih'], HERDG = { wolle: 'sheep', speck: 'pig', milch: 'cow' }, FARMART = {};
const MINED = ['kohle', 'kupfer', 'eisen', 'erz', 'silber', 'gold'];
const HOUSE = { n: 'Farmhaus', w: 5, h: 4, up: 14, hp: 900 };
const HOUSE_UP = [null, { money: 220, wood: 30, stone: 10 }, { money: 800, wood: 60, stone: 45 }];
const BUILD = {
  fence: { n: 'Zaun', w: 1, h: 1, up: 8, hp: 60, c: { wood: 2 }, d: 'Hält Banditen und Kojoten auf, bis sie ihn einreißen.', max: 1 },
  gate: { n: 'Tor', w: 1, h: 1, up: 8, hp: 80, c: { wood: 5 }, d: 'Du kannst hindurch, Angreifer nicht.', max: 1 },
  lamp: { n: 'Laterne', w: 1, h: 1, up: 14, hp: 40, c: { money: 8, wood: 3 }, d: 'Licht für die Nacht.', max: 1 },
  well: { n: 'Brunnen', w: 2, h: 2, up: 10, hp: 200, c: { money: 40, stone: 12 }, d: 'Füllt die Gießkanne direkt am Feld.', max: 1 },
  coop: { n: 'Hühnerstall', w: 3, h: 2, up: 12, hp: 140, c: { money: 80, wood: 14 }, d: 'Jedes Huhn legt ein Ei am Tag.', max: 3, make: 'ei', t: 11, cap: 10 },
  store: { n: 'Lagerschuppen', w: 3, h: 3, up: 8, hp: 220, c: { money: 90, wood: 20 }, d: 'Hier lagerst du ein, was nicht in die Tasche passt. 150 Waren je Stufe.', max: 3 },
  mill: { n: 'Windrad', w: 2, h: 2, up: 36, hp: 160, c: { money: 160, wood: 16, stone: 8 }, d: 'Bewässert Felder im Umkreis von selbst.', max: 3 },
  tower: { n: 'Wachturm', w: 2, h: 2, up: 34, hp: 260, c: { money: 180, wood: 22, stone: 10 }, d: 'Ein Schütze feuert auf jeden Angreifer.', max: 3 },
  cowshed: { n: 'Kuhstall', w: 4, h: 3, up: 14, hp: 260, c: { money: 260, wood: 28, stone: 10 }, d: 'Platz für drei Kühe. Jede gibt am Tag eine Milch.', max: 3, make: 'milch', t: 19, cap: 10, plan: 1 },
  sty: { n: 'Schweinestall', w: 4, h: 2, up: 12, hp: 200, c: { money: 120, wood: 20 }, d: 'Platz für drei Schweine zur Mast.', max: 3, plan: 1 },
  fold: { n: 'Schafstall', w: 4, h: 2, up: 14, hp: 200, c: { money: 160, wood: 24 }, d: 'Platz für drei Schafe. Jedes gibt am Tag eine Wolle.', max: 3, make: 'wolle', t: 20, cap: 10, plan: 1 },
  lodge: { n: 'Trophäenhütte', w: 4, h: 3, up: 12, hp: 260, c: { money: 200, wood: 40, stone: 12 }, d: 'Hier hängst du legendäre Tiere auf. Jede Trophäe hilft dir dauerhaft.', max: 1 },
  still: { n: 'Brennerei', w: 3, h: 2, up: 12, hp: 200, c: { money: 320, wood: 20, stone: 20 }, d: 'Brennt aus 3 Mais einen Whiskey. Mit Früchten verfeinerst du ihn zu eigenen Marken.', max: 3, make: 'whiskey', t: 9, cap: 15 }
};
const TOWN_COST = { smith: { money: 120, wood: 20 }, sheriff: { money: 240, wood: 30, stone: 10 }, store: { money: 300, wood: 25, stone: 10 }, saloon: { money: 450, wood: 40, stone: 20 }, doctor: { money: 600, wood: 30, stone: 30 }, station: { money: 1200, wood: 60, stone: 50 }, casino: { money: 700, wood: 50, stone: 25 } };
const TOWN_GAIN = { smith: 'Waffen und bessere Werkzeuge', sheriff: 'Kopfgelder und kleinere Überfälle', store: 'Bessere Preise und Baumwollsaat', saloon: 'Farmhilfen und mehr Geld für Whiskey', doctor: 'Heilung, Tonikum und mehr Leben', station: 'Exportaufträge und Tabaksaat', casino: 'Blackjack und ein Spielautomat' };
const WHO = {
  hall: { k: 'adele', n: 'Adele Voss', job: 'Bürgermeisterin' }, store: { k: 'otis', n: 'Otis Brandt', job: 'Händler' }, smith: { k: 'juno', n: 'Juno Hale', job: 'Schmiedin' }, sheriff: { k: 'amos', n: 'Amos Reed', job: 'Sheriff' }, saloon: { k: 'flint', n: 'Barnaby Flint', job: 'Wirt' }, doctor: { k: 'lin', n: 'Lin Carver', job: 'Arztpraxis' }, casino: { k: 'delphine', n: 'Delphine Moreau', job: 'Casinobesitzerin' }, station: { k: 'ezra', n: 'Ezra Cole', job: 'Bahnhofsvorsteher' }
};
const SAY = {
  hall: ['Früher hielten hier zwei Züge am Tag. Dann kam die Aschebande.', 'Jedes Dach, das du flickst, holt eine Familie zurück.', 'Die Leute grüßen wieder auf der Straße. Das ist dein Verdienst.', 'Silas Krähe hat zugesehen, wie wir aufstehen. Er wird nicht mehr lange zusehen.'],
  store: ['Ich kaufe, was der Boden hergibt. Wer den Markt flutet, drückt den Preis.', 'Schau auf die Pfeile, bevor du verkaufst. Morgen sieht alles anders aus.'],
  smith: ['Gib mir Feuer und Eisen, dann gebe ich dir eine Chance da draußen.', 'Ein sauberer Lauf rettet mehr Leben als ein Gebet.'],
  sheriff: ['Ein Stern, sechs Patronen und niemand, der hinter mir steht. Bis jetzt.', 'Ihr Lager liegt nördlich der Stadt. Geh nicht mit leerer Trommel.'],
  saloon: ['Setz dich. Der Staub geht runter, die Geschichten bleiben.', 'Hier sitzen gute Leute ohne Arbeit. Du hast Arbeit ohne Leute.'],
  doctor: ['Blei raus, Naht rein. Versuch, seltener zu kommen.', 'Ein Tonikum in der Tasche ist besser als eine Trage.'],
  station: ['Die Schienen liegen noch. Es fehlt nur ein Grund zum Anhalten.', 'Die Städte im Osten zahlen gut, wenn die Ladung stimmt.']
};
const RUINED = { store: 'Das Dach leckt und die Regale sind halb leer. Ich handle trotzdem mit dir.', smith: 'Die Esse ist kalt, seit sie mir das Dach zerschossen haben. Rede mit Wendell, dann schmiede ich wieder.', sheriff: 'Keine Tür, keine Zelle, kein Respekt. So kann ich niemanden schützen.', saloon: 'Die Flaschen haben sie mitgenommen, die Bühne verheizt. Ich will wieder aufmachen.', doctor: 'Ich nähe Wunden auf einem Küchentisch. Diese Stadt braucht eine Praxis.', station: 'Kein Zug hält vor einer Ruine. Bau mir den Bahnsteig auf, und der Osten kauft bei dir.' };
/* Hauptgeschichte. goal liefert [aktuell, Ziel] */
const QUESTS = [
  { t: 'Brachland', d: 'Marthas altes Land liegt westlich hinter der Brücke. Geh zum Farmhaus und nimm die Gießkanne mit.', goal: s => [s.own.can ? 1 : 0, 1], at: 'farm', r: { money: 15 } },
  { t: 'Die ersten Reihen', d: 'Hacke Boden auf deiner Farm und säe 6 Mais.', goal: s => [s.stat.sow, 6], at: 'farm', r: { money: 15 } },
  { t: 'Wasser und Geduld', d: 'Gieße die Saat und ernte 6 Mais. Reife Pflanzen erntest du im Vorbeilaufen.', goal: s => [s.stat.harvest, 6], at: 'farm', r: { wood: 10 } },
  { t: 'Cinder Creek', d: 'Folge der Straße nach Osten und sprich im Rathaus mit Adele Voss.', goal: s => [s.stat.met ? 1 : 0, 1], at: 'hall', r: { money: 20 } },
  { t: 'Der erste Handel', d: 'Verkaufe bei Otis am Laden Waren für 60 $.', goal: s => [Math.floor(s.stat.sold), 60], at: 'store', r: { wood: 10 } },
  { t: 'Kaltes Feuer', d: 'Beauftrage Wendell Pike am Rathaus mit dem Wiederaufbau der Schmiede. Holz bekommst du mit der Axt.', goal: s => [s.town.smith ? 1 : 0, 1], at: 'pike', r: { money: 40, shot: 0 } },
  { t: 'Ein Hof entsteht', d: 'Öffne mit B das Baumenü und baue einen Hühnerstall auf deiner Farm.', goal: s => [s.blds.some(b => b.t === 'coop') ? 1 : 0, 1], at: 'farm', r: { wood: 15, stone: 10 } },
  { t: 'Staub am Horizont', d: 'Die Aschebande kommt nachts. Überstehe einen Überfall auf deine Farm.', goal: s => [s.stat.raids, 1], at: 'farm', r: { money: 80 } },
  { t: 'Der Stern', d: 'Lass Wendell Pike das Büro des Sheriffs wieder aufbauen.', goal: s => [s.town.sheriff ? 1 : 0, 1], at: 'pike', r: { money: 60 } },
  { t: 'Unter Tage', d: 'Südlich der Gleise liegt die alte Quill-Mine. Schlag mit der Spitzhacke Felsen auf und hol 6 Kupfererz.', goal: s => [s.mine.cu || 0, 6], at: 'mine', r: { money: 120 } },
  { t: 'Gegenschlag', d: 'Schalte 8 Banditen aus. Ihr Lager liegt nördlich der Stadt.', goal: s => [Math.max(0, s.stat.kills - (s.q0 || 0)), 8], at: 'camp', r: { money: 150 } },
  { t: 'Licht in den Fenstern', d: 'Lass Wendell Pike den Laden und den Saloon wieder aufbauen.', goal: s => [(s.town.store ? 1 : 0) + (s.town.saloon ? 1 : 0), 2], at: 'pike', r: { money: 150 } },
  { t: 'Saubere Hände', d: 'Lass Wendell Pike die Arztpraxis für Lin Carver aufbauen.', goal: s => [s.town.doctor ? 1 : 0, 1], at: 'pike', r: { money: 200 } },
  { t: 'Der Zug hält wieder', d: 'Lass den Bahnhof aufbauen und erfülle bei Ezra einen Exportauftrag.', goal: s => [(s.town.station ? 1 : 0) + (s.stat.orders ? 1 : 0), 2], at: 'station', r: { money: 300 } },
  { t: 'Silas Krähe', d: 'Er hat dich einmal liegen lassen. Geh zurück in sein Lager und bring es zu Ende.', goal: s => [s.won ? 1 : 0, 1], at: 'camp', r: { money: 1000 } }
];

/* Texte für die Satteltasche */
const INFO = { rune: 'Glühen noch, wenn man sie ins Wasser legt. Du bekommst sie für jede bezwungene Tiefe hinter dem Höllentor. Chaska am Ostende der Stadt tauscht sie gegen Kleidung, Tiere, Waffen und mehr.', mais: 'Goldgelbe Kolben. Barnabys Brennerei und jede Küche im Territorium brauchen ihn.', bohnen: 'Machen satt und halten lange. Zur Not isst man sie roh.', baumwolle: 'Weiße Kapseln, raue Hände. Der Osten zahlt gut dafür.', tabak: 'Von der Sonne getrocknet. Teuer, langsam und begehrt.', ei: 'Frisch aus dem Stall. Eine schnelle Mahlzeit.', milch: 'Noch warm. Bringt dich wieder auf die Beine.', whiskey: 'Eigener Brand. Schärft den Blick, bis er ihn trübt.', fell: 'Kleines Fell von Hase, Fuchs oder Kojote. Ruth Falk näht daraus eine Weste.', wild: 'Frisches Wildbret. Macht satt und bringt dich auf die Beine.', feder: 'Truthahnfedern, zum Füttern von Kleidung.', hirsch: 'Weich und zäh. Gutes Leder für einen Mantel.', wolf: 'Dichtes graues Fell. Riecht noch nach Regen.', puma: 'Selten und begehrt. Ein Schuss, ein Fell.', baer: 'Schwer genug, um zwei Männer zu wärmen.', geweih: 'Hängt in jedem besseren Haus zwischen hier und Boston.', wolle: 'Roh geschoren. Der Osten spinnt Garn daraus.', speck: 'Geräuchert und gesalzen. Hält jeden Winter und heilt gut.', erz: 'Türkisfarbene Adern im Gestein. Selten genug, um Ärger zu machen.', kohle: 'Ohne sie bleibt jede Esse kalt. Juno braucht sie für alles.', kupfer: 'Rötliches Erz aus den oberen Stollen. Für die erste Verbesserung von Werkzeug und Waffen.', eisen: 'Liegt ab Ebene 11. Für Werkzeug und Waffen auf Stufe 3.', silber: 'Liegt ab Ebene 21. Für Waffen auf Stufe 4, und jeder Händler nimmt es.', gold: 'Dafür sind hier schon ganze Städte gestorben.', wood: 'Bauholz für Zäune, Ställe und die Stadt.', stone: 'Behauene Brocken aus dem Steinbruch oder der Mine.', tonic: 'Bitter und stark. Heilt sofort.', shot: 'Schrot für alle Flinten.', rifle: 'Lange Patronen für alle Gewehre.' };
const EAT = { ei: [28, 'Essen'], milch: [45, 'Trinken'], bohnen: [30, 'Essen'], mais: [18, 'Essen'], whiskey: [0, 'Trinken'], wild: [45, 'Essen'], speck: [70, 'Essen'] };
