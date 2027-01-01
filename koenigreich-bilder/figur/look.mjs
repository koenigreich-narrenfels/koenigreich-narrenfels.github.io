// The look of a designer resident: word lists, look code (NF-…) and the options for buildFigure (figur.mjs).
// One decoder for the start page (designer), both towns (lowpoly/leben.mjs) and the comment sync (connectors/sync.mjs).
const norm = s => String(s || '').trim().toLowerCase();
// Word lists of the designer. The look code stores the position in a list: only add at the end, never reorder or remove.
export const HAUT = [['hell', '#f6d9bd'], ['mittel', '#e0ac7e'], ['gebräunt', '#b87a4b'], ['dunkel', '#7a4a2c'], ['porzellan', '#fbe9dc'], ['rosig', '#f2bfa6'], ['oliv', '#c79a63'], ['tiefbraun', '#4f2e1c']];
export const HAAR = [['schwarz', '#242026'], ['braun', '#6b3f22'], ['blond', '#e3c15a'], ['rot', '#b4361f'], ['grau', '#9a9a9a'], ['lila', '#7a3fb0'], ['dunkelbraun', '#3f2616'], ['hellbraun', '#9a6a3f'], ['platinblond', '#f1e6bd'], ['kupfer', '#cf6a2c'], ['weiß', '#f2f0ec'], ['pink', '#e8569a'], ['blau', '#2f62c9'], ['türkis', '#26a6a0'], ['grün', '#3f9a48'], ['orange', '#ee8420']];
export const KLEID = [['rot', '#b3262a'], ['blau', '#2d5da8'], ['grün', '#3d8a45'], ['gelb', '#e3b82f'], ['lila', '#6c3fa0'], ['weiß', '#eee8da'], ['schwarz', '#2a2a31'], ['grau', '#868c96'], ['braun', '#75502f'], ['beige', '#c9b083'], ['orange', '#de7424'], ['türkis', '#238f92'], ['rosa', '#e88aa8'], ['weinrot', '#6d1830'], ['dunkelblau', '#1d2d55'], ['hellblau', '#86bbe0']];
export const EIGEN = [['wie üblich', null], ...KLEID];   // null = the figure's own colour
export const AUGF = [['dunkel', null], ['braun', '#7a4a22'], ['blau', '#2f7fd0'], ['grün', '#3a9a4a'], ['grau', '#7d8a96'], ['bernstein', '#d08a1e'], ['violett', '#8a4fc0']];
export const AUGEN = ['rund', 'groß', 'schmal', 'müde', 'grimmig', 'lachend', 'zwinkernd'], BRAUEN = ['normal', 'dünn', 'buschig', 'grimmig', 'erstaunt', 'durchgehend', 'keine'], NASEN = ['normal', 'klein', 'groß', 'breit', 'lang', 'spitz', 'rot'];
export const MUENDER = ['lächelnd', 'grinsend', 'neutral', 'schief', 'staunend', 'traurig', 'zunge', 'rote Lippen'], MERKMALE = ['ohne', 'Sommersprossen', 'Rosenwangen', 'Lachfalten', 'Schönheitsfleck', 'Narbe', 'Kriegsbemalung'];
export const BRILLEN = { tubetal: ['ohne', 'rund', 'eckig', 'Sonnenbrille', 'Monokel', 'Augenklappe'], instad: ['ohne', 'Augenklappe'], tokmond: ['ohne', 'rund', 'eckig', 'Sonnenbrille', 'Augenklappe'] };
export const STILE = ['kurz', 'lang', 'zopf', 'irokese', 'glatze', 'seitenscheitel', 'tolle', 'undercut', 'stachel', 'locken', 'afro', 'topfschnitt', 'halbglatze', 'wellen', 'bob', 'seitenzopf', 'pferdeschwanz', 'dutt', 'flechtkranz', 'dreads'];
export const BAERTE = ['kein', 'kurz', 'voll', 'Stoppeln', 'lang', 'Schnurrbart', 'Zwirbelbart', 'Kinnbart', 'Koteletten', 'Flechtbart'];
export const SCHNITTE = { tubetal: ['Hemd', 'Jacke', 'Weste', 'Latzhose', 'Kapuzenpulli', 'Kleid', 'Robe'], instad: ['Tunika', 'Fellweste', 'Kettenhemd', 'Lederrüstung', 'Kleid', 'Robe'], tokmond: ['Raumanzug', 'Jacke', 'Weste', 'Latzhose', 'Kleid', 'Robe'] };
export const MUSTER = ['einfarbig', 'streifen', 'längs', 'karo', 'punkte', 'zweifarbig', 'narrenkaro'];
export const EXTRAS = { tubetal: ['ohne', 'Schal', 'Halskette', 'Fliege', 'Krawatte', 'Umhang', 'Rucksack'], instad: ['ohne', 'Schal', 'Halskette', 'Umhang'], tokmond: ['ohne', 'Schal', 'Halskette', 'Umhang'] };
export const HUETE = { tubetal: ['ohne', 'Kappe', 'Zylinder', 'Bauhelm', 'Strohhut', 'Cowboyhut', 'Wollmütze', 'Kochmütze', 'Barett', 'Krone', 'Narrenkappe', 'Partyhut', 'Hexenhut', 'Piratenhut', 'Feuerwehrhelm', 'Ritterhelm', 'Fahrradhelm', 'Kopfhörer', 'Schleife', 'Blumenkranz', 'Stirnband'],
  instad: ['ohne', 'Wikingerhelm', 'Fellmütze', 'Eisenhelm', 'Brillenhelm', 'Flügelhelm', 'Geweihhelm', 'Drachenhelm', 'Bärenmütze', 'Lederkappe', 'Kapuze', 'Krone', 'Blumenkranz', 'Stirnband'],
  tokmond: ['ohne', 'Raumhelm', 'Antennenhelm', 'Goldvisier', 'Katzenhelm', 'Satellitenhelm', 'Pilotenhelm', 'Roboterhelm', 'Alienfühler', 'Kopfhörer', 'Wollmütze', 'Kappe', 'Krone', 'Narrenkappe'] };
// ---- look code: town letter + one character per choice, e.g. NF-T0100000... ; goes into the comment and can be loaded again ----
export const FELDER = [['geschl', () => ['männlich', 'weiblich']], ['haut', () => HAUT], ['augen', () => AUGEN], ['augfarbe', () => AUGF], ['brauen', () => BRAUEN], ['nase', () => NASEN], ['mund', () => MUENDER], ['merkmal', () => MERKMALE], ['brille', i => BRILLEN[i]], ['stil', () => STILE], ['haar', () => HAAR], ['bart', () => BAERTE],
  ['schnitt', i => SCHNITTE[i]], ['kleid', () => KLEID], ['muster', () => MUSTER], ['zweit', () => KLEID], ['hose', () => EIGEN], ['schuhe', () => EIGEN], ['extra', i => EXTRAS[i]], ['hut', i => HUETE[i]], ['hutfarbe', () => EIGEN]];
const wort = x => Array.isArray(x) ? x[0] : x, BUCHST = { tubetal: 'T', instad: 'I', tokmond: 'M' };
export const lookCode = o => 'NF-' + BUCHST[o.stadt] + FELDER.map(([k, l]) => Math.max(0, l(o.stadt).findIndex(x => wort(x) === o[k])).toString(36).toUpperCase()).join('') + (o.fell ? 1 : 0) + (o.waffe ? '+AXT' : '');   // +AXT = two axes, set by hand in wunsch-looks.json, not in the designer
export function lookLesen(t) {   // null when the text holds no valid code
  const m = String(t).toUpperCase().match(new RegExp(`NF-([TIM])([0-9A-Z]{${FELDER.length}})([01])(?![0-9A-Z])([+]AXT)?`)); if (!m) return null;
  const stadt = Object.keys(BUCHST).find(i => BUCHST[i] === m[1]), o = { stadt, fell: stadt === 'instad' && m[3] === '1', ...(m[4] && { waffe: 'äxte' }) };
  for (const [n, [k, l]] of FELDER.entries()) { const x = l(stadt)[parseInt(m[2][n], 36)]; if (x === undefined) return null; o[k] = wort(x); }
  if (o.geschl === 'weiblich') o.bart = 'kein'; return o;
}
// The newest valid code of a comment for one town, in its normal form; null = none. Broken codes and codes of another town are skipped.
export function codeAus(text, stadt) {
  const alle = (String(text).match(/NF-[0-9A-Z]+(?:[+]AXT)?/gi) || []).map(lookLesen).filter(o => o?.stadt === stadt);
  return alle.length ? lookCode(alle.at(-1)) : null;
}
const TOOLS = [['hammer', /schmied|schlosser|zimmer|bau|schreiner|tischler|mechanik|handwerk|säge|holz|monteur|techniker|ingenieur|hausmeister|werk/], ['löffel', /koch|bäcker|metzger|brau|wirt|küche|konditor|döner|verkäufer|kellner|met/], ['schwert', /krieger|kommandant|wache|berserker|ritter|soldat|polizei|admiral|jäger|wikinger|kapitän|pirat|sprengmeister/],
  ['spaten', /bauer|landwirt|gärtner|förster|fischer|gerber|imker|mine|berg|holzfäller|schäfer|jagd/], ['buch', /arzt|ärzt|lehrer|forsch|wissen|schreiber|journal|anwalt|händler|kaufmann|bürgermeister|pilot|astronaut|youtuber|streamer/], ['stab', /magier|zauber|schamane|hexe|priester|druide|heiler|alchem/]];
export const toolFor = b => { const t = norm(b); for (const [k, re] of TOOLS) if (re.test(t)) return k; return t ? 'beutel' : 'keins'; };
const hex = s => parseInt(String(s).slice(1), 16);
export const farbe = (l, n) => { const c = l.find(x => x[0] === n)?.[1]; return c ? hex(c) : undefined; };
export function figurOpt(o) { return { stadt: o.stadt, gender: o.geschl, skin: farbe(HAUT, o.haut), hairStyle: o.stil, hairColor: farbe(HAAR, o.haar), beard: o.bart, eyes: o.augen, eyeColor: farbe(AUGF, o.augfarbe), brows: o.brauen, nose: o.nase, mouth: o.mund, mark: o.merkmal, glasses: o.brille,
  cut: o.schnitt, shirt: farbe(KLEID, o.kleid), pattern: o.muster, shirt2: farbe(KLEID, o.zweit), trousers: farbe(EIGEN, o.hose), shoes: farbe(EIGEN, o.schuhe), extra: o.extra, headgear: o.hut, hatColor: farbe(EIGEN, o.hutfarbe), cloak: o.fell, job: String(o.beruf || '').trim(), tool: o.waffe || toolFor(o.beruf) }; }
