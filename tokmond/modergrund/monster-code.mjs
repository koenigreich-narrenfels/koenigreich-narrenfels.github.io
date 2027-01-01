// The monster of a hotel guest: word lists and the look code NF-H… . No three.js here, so the comment sync can load it too.
// Used by the designer (koenigreich.html), the hotel page (modergrund.html) and the sync (koenigreich-bilder/figur/look.mjs).
// The code stores the position in a list: only add at the end, never reorder or remove (max 36 entries per list).
export const FARBEN = [['lila', '#7a3fd0'], ['türkis', '#25b5a8'], ['grün', '#4fa83d'], ['giftgrün', '#a4e03a'], ['moos', '#5f7350'], ['blau', '#2f6fe0'], ['himmelblau', '#7cc4f5'], ['nachtblau', '#27306e'],
  ['rot', '#d8342f'], ['orange', '#f0802a'], ['gelb', '#f5c832'], ['rosa', '#f490bd'], ['pink', '#e63f97'], ['weinrot', '#7d1f3c'], ['braun', '#83532f'], ['sand', '#e0c795'], ['weiß', '#f4f1ea'], ['grau', '#8d93a3'], ['schwarz', '#2b2833'], ['gold', '#d9a327']];
export const AUGENFARBEN = [['braun', '#8a5426'], ['blau', '#2f8fe0'], ['grün', '#39a845'], ['bernstein', '#eda01c'], ['rot', '#dc2b2b'], ['violett', '#9448dc'], ['türkis', '#1fb9b0'], ['schwarz', '#1d1a24']];
export const HORNFARBEN = [['elfenbein', '#efe1bd'], ['schwarz', '#2d2833'], ['gold', '#dcaa36'], ['rot', '#c43030'], ['türkis', '#35b8ae'], ['rosa', '#f09ac0'], ['grau', '#9298a4'], ['lila', '#7443b8']];
// [key, heading, list, step]; the order is the order of the characters in the code
export const MONSTER = [
  ['koerper', 'Körper', ['Kugel', 'Birne', 'Bohne', 'Tropfen', 'Geist', 'Schleim', 'Klotz', 'Ei', 'Riese', 'Pilz', 'Kürbis'], 0],
  ['groesse', 'Größe', ['mittel', 'klein', 'groß'], 0],
  ['statur', 'Statur', ['normal', 'schmal', 'rund'], 0],
  ['haut', 'Haut & Fell', ['glatt', 'Flaum', 'Zotteln', 'Schuppen', 'Stacheln', 'Glibber'], 1],
  ['farbe', 'Hauptfarbe', FARBEN, 1],
  ['muster', 'Muster', ['einfarbig', 'Bauch', 'Punkte', 'Streifen', 'Ringel', 'Karo', 'Bandagen', 'Knochen', 'Flicken'], 1],
  ['farbe2', 'Zweite Farbe', FARBEN, 1],
  ['augen', 'Augen', ['zwei', 'eins', 'drei', 'vier', 'fünf', 'Stielaugen', 'drei Stielaugen'], 2],
  ['blick', 'Blick', ['rund', 'müde', 'grimmig', 'verliebt', 'Katze', 'schielend'], 2],
  ['augenfarbe', 'Augenfarbe', AUGENFARBEN, 2],
  ['mund', 'Mund', ['Grinsen', 'Zahnreihe', 'Vampirzähne', 'Riesenmaul', 'Zunge', 'Schnute', 'Unterbiss', 'Staunen'], 2],
  ['extra', 'Im Gesicht', ['ohne', 'Schnurrbart', 'Brille', 'Monokel', 'Sonnenbrille', 'Augenklappe', 'rote Backen', 'Warzen'], 2],
  ['hoerner', 'Hörner', ['ohne', 'Stummel', 'Teufel', 'Widder', 'Einhorn', 'Geweih', 'Antennen'], 3],
  ['hornfarbe', 'Hornfarbe', HORNFARBEN, 3],
  ['ohren', 'Ohren', ['ohne', 'spitz', 'Katze', 'Fledermaus', 'Schlappohren', 'Flossen'], 3],
  ['hut', 'Hut', ['ohne', 'Pagenkappe', 'Zylinder', 'Hexenhut', 'Krone', 'Narrenkappe', 'Kochmütze', 'Schlafmütze', 'Kerze', 'Bauhelm', 'Blumenkranz', 'Raumhelm'], 3],
  ['hutfarbe', 'Hutfarbe', FARBEN, 3],
  ['arme', 'Arme', ['kurz', 'lang', 'vier', 'Tentakel', 'Flossen', 'ohne'], 4],
  ['beine', 'Beine', ['Füße', 'Krallen', 'Hufe', 'Entenfüße', 'Tentakel', 'schwebt'], 4],
  ['schwanz', 'Schwanz', ['ohne', 'Drache', 'Teufel', 'Puschel'], 4],
  ['ruecken', 'Rücken', ['ohne', 'Fledermausflügel', 'Zacken', 'Federflügel', 'Pilze'], 4],
  ['kleid', 'Kleidung', ['ohne', 'Fliege', 'Krawatte', 'Schal', 'Umhang', 'Weste', 'Schürze', 'Pagenjacke', 'Kette'], 5],
  ['kleidfarbe', 'Farbe der Kleidung', FARBEN, 5],
];
export const SCHRITTE = ['Körper', 'Haut', 'Gesicht', 'Kopf', 'Glieder', 'Kleidung'];
const wort = x => Array.isArray(x) ? x[0] : x;
export const farbwert = (liste, name) => (liste.find(x => x[0] === name) ?? liste[0])[1];
export const STANDARD = Object.fromEntries(MONSTER.map(([k, , l]) => [k, wort(l[0])]));
const pruef = s => [...s].reduce((a, c, i) => (a * 7 + parseInt(c, 36) + i) % 36, 5).toString(36).toUpperCase();   // typing mistakes do not turn into another monster

export function monsterCode(o) {
  const s = MONSTER.map(([k, , l]) => Math.max(0, l.findIndex(x => wort(x) === o[k])).toString(36)).join('').toUpperCase();
  return `NF-H${s}${pruef(s)}`;
}
// text with a code -> monster, or null when there is none or it is broken
export function monsterLesen(text) {
  const m = String(text ?? '').toUpperCase().match(new RegExp(`NF-H([0-9A-Z]{${MONSTER.length}})([0-9A-Z])(?![0-9A-Z])`)); if (!m || pruef(m[1]) !== m[2]) return null;
  const o = {};
  for (const [n, [k, , l]] of MONSTER.entries()) { const x = l[parseInt(m[1][n], 36)]; if (x === undefined) return null; o[k] = wort(x); }
  return o;
}
// newest valid monster code of a comment in its normal form, null = none
export const monsterCodeAus = text => { const a = (String(text ?? '').match(/NF-H[0-9A-Z]+/gi) ?? []).map(monsterLesen).filter(Boolean); return a.length ? monsterCode(a.at(-1)) : null; };

const streu = (s, n) => { let h = 2166136261 ^ n; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const SELTEN = { groesse: .5, statur: .5, extra: .6, hoerner: .35, ohren: .4, hut: .6, schwanz: .5, ruecken: .6, kleid: .5, augen: .4, beine: .3 };   // chance of the plain first entry
// a random monster; the same name always gets the same one (guests without an own design)
export function zufallsMonster(name = String(Math.random())) {
  const o = {};
  MONSTER.forEach(([k, , l], i) => { const r = streu(name, i * 2 + 1); o[k] = wort(streu(name, i * 2 + 2) < (SELTEN[k] ?? 0) ? l[0] : l[Math.floor(r * l.length)]); });
  if (o.farbe2 === o.farbe) o.farbe2 = o.farbe === 'weiß' ? 'lila' : 'weiß';
  return o;
}
export const monsterVon = (name, code) => monsterLesen(code) ?? zufallsMonster(name.toLowerCase());
