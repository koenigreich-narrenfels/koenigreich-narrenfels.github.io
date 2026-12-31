// node lowpoly/berufe.test.mjs : 500 jobs per town, every keyword once, old keywords unchanged, comments through the page's own findJob/workKind
import assert from 'node:assert'; import { readFileSync } from 'node:fs';
import { findeBeruf, ortBeruf } from './beruf-erkennen.mjs'; import { DEKO } from '../deko.mjs'; import { DEKO_INSTAD } from '../deko-instad.mjs';
const lies = f => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\r/g, ''), alt = JSON.parse(lies('berufe-bestand.json'));   // word -> building before the 500 jobs (2026-12-31)
const STAEDTE = {
  tubetal: { html: '../index.html', json: '../berufe.json', formen: ['haus', 'laden', 'halle', 'kiosk', 'turm', 'glas', 'scheune', 'pavillon'], deko: DEKO },
  instad: { html: '../instad.html', json: '../berufe-instad.json', formen: ['langhaus', 'halle', 'turm', 'stabkirche', 'rundhaus', 'bootsschuppen', 'grubenhaus', 'marktstand'], deko: { ...DEKO, ...DEKO_INSTAD } } };
const id = k => !k ? null : k.kind === 'stil' ? k.id : 'code:' + k.kind + (k.sign ? ':' + k.sign : '');
function seite(html, BERUFE) {   // runs the real lines of the town page, no copy of them
  const teil = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert(i >= 0 && j > i, `page code not found: ${a}`); return html.slice(i, j + b.length); };
  return new Function('BERUFE', 'findeBeruf', 'ortBeruf', [teil('const berufNorm', '\n'), teil('const BERUF_STIL', '\n'), teil('const SHOPS', ']];'), html.includes('const VIKING_JOBS') ? teil('const VIKING_JOBS', ']];') : '',
    teil('function workKind', '\n}\n'), teil('const JOBS =', "'];"), teil('JOBS.push(', '\n'), teil('const WORKPLACE', '};'), teil('const findJob', '\n'), 'return { workKind, findJob, berufNorm };'].join('\n'))(BERUFE, findeBeruf, ortBeruf);
}
// comment -> job (first name in "gruppen"), null = no job wish. FEHLER: known wrong hits, they come from findJob itself (first job word wins, workplace words first)
const KOMMENTARE = {
  tubetal: [['Ich möchte gerne Feuerwehrmann werden!', 'Feuerwehrmann'], ['kann ich bitte Pilotin sein? 🙏', 'Pilot'], ['Tierärztin bitte', 'Tierarzt'], ['ich wär gern lokführer', 'Lokführer'],
    ['ich möchte als Krankenschwester arbeiten', 'Krankenpfleger'], ['Beruf: Programierer', 'Softwareentwickler'], ['Ich bin Lisa und will Meerjungfrau sein', 'Meerjungfrau'], ['DJ!!!', 'DJ'],
    ['Ich würde gerne in der Bäckerei arbeiten', 'Bäcker'], ['Zugführer pls', 'Lokführer'], ['ich will Kfz Mechatroniker sein', 'Kfz-Mechatroniker'], ['ich will nen Dönerladen aufmachen', 'Dönerverkäufer'],
    ['Cooles Video, weiter so!', null], ['Windrad!', null], ['Kuhstrom 😂😂', null], ['Manni ist der Beste ❤️', null], ['Hab abonniert, bekomme ich ein Haus?', null], ['Die Schule in der Stadt sieht toll aus', null], ['Grüße aus Berlin', null]],
  instad: [['Ich will Krieger werden!', 'Krieger'], ['ich wäre gerne Bogenschützin', 'Bogenschütze'], ['Methbrauer bitte', 'Metbrauer'], ['Ich möchte Programmierer werden', 'Runenmeister'], ['kann ich Influencer sein?', 'Geschichtenerzähler'],
    ['Ich will Busfahrer werden', 'Fuhrmann'], ['Käsemacher🧀', 'Käser'], ['bitte Schmiedin', 'Schmied'], ['Polizist', 'Wachmann'], ['Seherin bitte 🔮', 'Seher'],
    ['Olaf ist der Beste', null], ['Imkerei!', null], ['Taverne', null], ['Der Jarl ist so peinlich 😂', null], ['Felix ist süß 🐉', null], ['Ich finde die Wikinger super', null], ['Angriff auf England!!', null]] };
// Owner, 2026-12-31: comment -> exact text of the job, both towns
const OWNER = [['Mein Opa war Bergmann, ich will Astronaut werden', 'Astronaut'], ['Kein Polizist, lieber Pirat', 'Pirat'], ['ich heiße Müller und will Koch werden', 'Koch'], ['Ich finde den Koch lustig', null],
  ['Hausmeister in der Schule', 'Hausmeister in der Schule'], ['Ich will Hausmeister in der Schule sein', 'Hausmeister in der Schule'], ['Mach mich zum Druiden', 'Druide'],
  ['Ich will nicht mehr Polizist sein, sondern Pirat', 'Pirat'], ['Ich will kein Koch sein', null], ['Polizist will ich nicht sein', null], ['Kein Polizist oder Koch, bitte Schmied', 'Schmied'], ['Statt Koch lieber Schmied', 'Schmied'],
  ['Ich will lieber Pirat als Polizist sein', 'Pirat'], ['Ich bin Koch, will aber Pilot werden', 'Pilot'], ['Ich bin Koch', 'Koch'], ['Koch', 'Koch'], ['Kann ich nicht Koch werden?', 'Koch'], ['Mein Name ist Schmied und ich möchte Lehrer sein', 'Lehrer'],
  ['Mein Opa war Bergmann und ich will was anderes werden', null], ['Mein Vater ist Koch', null], ['Der Koch ist lustig', null], ['Wo ist der Schmied hin?', null], ['Olaf soll Koch werden', null], ['Ich will bei der Polizei arbeiten', 'Polizist'],
  ['Ich will nicht bei der Polizei arbeiten', null], ['Koch im Restaurant', 'Koch'], ['Ich will einen Astronauten spielen bitte', 'Astronaut'],
  ['Kann man noch Schmied und Lehrer werden??', 'Schmied'], ['Nick sollte den Drachen zähmen und Schmied werden', null], ['Ich würde ihn gerne für die Lehrer zähmen', null], ['Druide der sich auf Koch spezialisiert hat', 'Druide'], ['Ein Haus für mich den Lehrer!', 'Lehrer'], ['ein drache als lehrer wäre die perfekte verteidigung!', null], ['Beeil dich und werde der erste Lehrer', null], ['Ich wäre gern Lehrer', 'Lehrer']];
const ALLTAG = 'der die das ein eine ich du wir ihr sie und oder nicht auch noch mal bitte danke hallo super toll haus stadt video film teil folge kanal abo like leute mann frau kind junge freund kumpel bruder schwester mama papa oma opa könig chef boss hund katze kuh ziege schaf pferd drache wikinger jarl olaf felix manni kotzbrocken narrenfels tubetal instad auto bus boot schiff baum feuer wasser geld gold brot käse bier met party burg schloss turm markt laden kirche tempel mühle taverne imkerei werft windrad kuhstrom modell sticker flieger leiter drucker fernseher computer termin kamin berlin wien essen lena lisa anna max paul tim tom leon emma mia ben jonas lukas finn marie sophie kevin robin martin kathrin'.split(' ');
for (const [stadt, S] of Object.entries(STAEDTE)) {
  const B = JSON.parse(lies(S.json)), html = lies(S.html), { workKind, findJob, berufNorm } = seite(html, B), haus = w => id(workKind(w));
  const altHaus = new Map(Object.entries(alt[stadt]).flatMap(([h, ws]) => ws.map(w => [w, h]))), altNorm = new Map([...altHaus].map(([w, h]) => [berufNorm(w), h])), gruppen = Object.entries(B.gruppen).map(([n, ws]) => [n, ...ws]);
  assert(gruppen.length >= 500, `${stadt}: ${gruppen.length} jobs`);
  const besitzer = new Map();   // keyword (as the page compares it) -> job
  for (const g of gruppen) for (const w of g) for (const k of new Set([w.toLowerCase(), berufNorm(w)])) { assert([undefined, g[0]].includes(besitzer.get(k)), `${stadt}: "${w}" points to ${besitzer.get(k)} and ${g[0]}`); besitzer.set(k, g[0]); }
  const job = w => w && (besitzer.get(w.toLowerCase()) ?? besitzer.get(berufNorm(w)));
  for (const w of Object.keys(B.berufe)) assert(besitzer.has(w.toLowerCase()), `${stadt}: "${w}" belongs to no job`);
  for (const [w, h] of altHaus) assert.equal(haus(w), h, `${stadt}: old keyword ${w}`);
  for (const g of gruppen) for (const w of g) {
    const h = haus(w); if (B.berufe[w] === 'code:wohnhaus') { assert.equal(h, null, `${stadt}: ${w} needs a normal house`); }   // no building yet
    else assert(h && (h === haus(g[0]) || h === altNorm.get(berufNorm(w))), `${stadt}: ${w} stands at ${h}, ${g[0]} at ${haus(g[0])}`);
    if (/\s/.test(w)) continue;   // the page reads single words, two-word jobs only count when the owner sets them
    assert.equal(job(findJob(`Ich möchte ${w} werden!`)), g[0], `${stadt}: ${w} not recognised`);
    assert.equal(findJob(`xq${w}qx`), null, `${stadt}: ${w} matches inside a word`);
  }
  for (const w of ALLTAG) assert.equal(findJob(w), null, `${stadt}: everyday word ${w}`);
  const ziele = new Set(Object.values(B.berufe)); for (const s of Object.keys(B.stile)) assert(ziele.has(s), `${stadt}: style ${s} unused`);
  for (const z of ziele) { if (z === 'code:wohnhaus') continue; const k = z.startsWith('code:') ? z.split(':')[1] : null; assert(k ? html.includes(`wk.kind === '${k}'`) || html.includes(`'${k}']`) || k === 'stil' : B.stile[z], `${stadt}: no building ${z}`); }
  for (const [n, s] of Object.entries(B.stile)) { assert(S.formen.includes(s.form), `${stadt}: ${n} form ${s.form}`); assert(s.schild.length <= 16 && s.deko.length >= 1 && s.deko.length <= 4, `${stadt}: ${n}`); for (const d of s.deko) assert(S.deko[d], `${stadt}: ${n} prop ${d}`); }
  for (const [text, soll] of KOMMENTARE[stadt]) assert.equal(job(findJob(text)), soll, `${stadt}: ${text}`);
  for (const [text, soll] of OWNER) assert.equal(findJob(text), soll, `${stadt}: ${text}`);
  assert.equal(haus('Hausmeister in der Schule'), haus('Lehrer'), `${stadt}: caretaker stands at the school`);
  const vorher = gruppen.filter(g => g.some(w => altHaus.has(w))).length;
  console.log(`${stadt}: ${gruppen.length} jobs (${vorher} before), ${gruppen.flat().length} keywords, ${altHaus.size} old keywords unchanged ok`);
}
