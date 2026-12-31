// Finds the wished job in a comment, shared by index.html and instad.html. Rules (owner, 2026-12-31):
// a wish beats a statement ("Mein Opa war Bergmann, ich will Astronaut werden" = Astronaut), "kein Polizist" and "statt Koch" do not count,
// neither do names ("ich heiße Müller") and mere mentions ("Ich finde den Koch lustig"); "Hausmeister in der Schule" keeps its place.
// Returns null when unsure: the sync then holds the comment for review instead of guessing.
const NAME = /((?:^|[^\p{L}])(?:ich\s+hei(?:ß|ss)e|mein\s+(?:richtiger\s+|echter\s+)?name\s+ist|nennt?\s+mich|hei(?:ß|ss)e)\s+(?:(?:übrigens|einfach|gerne?|btw)\s+)*)\p{L}+/giu;
const SATZ = /[.,;:!?\n]+|(?<!\p{L})(?:und|oder|aber|sondern|denn|weil|wenn|doch|(?:der|die)(?=\s+sich))(?!\p{L})/giu;
const WUNSCH = /(?<!\p{L})(?:will|wil|möchte?|moechte|würde?|ich wäre?|wäre? ic[hk]|ich werde|werde ich|werden|sein|lieber|am liebsten|gerne?|bitte|pls|please|wünsche?|beruf|job|(?:mache?|macht|ernennt?) mich|(?:kann|könnte|darf|dürfte) (?:ich|man)|für mich)(?!\p{L})/iu;
const ICH = /(?<!\p{L})ich (?:bin|arbeite)(?!\p{L})|(?<!\p{L})bin (?:ich|ein|eine)(?!\p{L})/iu, SELBST = /(?<!\p{L})(?:ich|mich|mir)(?!\p{L})/iu;
const ANDERE = /(?<!\p{L})(?:war|waren|soll|sollte|wird|hat|ist|sind|bist|manni|kotzbrocken|jarl|olaf|brüllbart|felix)(?!\p{L})/iu;
const ERWAEHNT = /(?<!\p{L})(?:war|waren|ist|sind|bist|hat|habt|haben|finde?|findet|mag|liebe|sieht|macht|soll|wo|wer|was|wie|warum|wieso|wann|der|die|das|den|dem|mein|meine|dein|deine|euer|eure)(?!\p{L})/iu;
const UM = /(?<!\p{L})(?:für|gegen|mit|von|vom|wie)\s+(?:(?:der|die|den|dem|das|eine?|einen|einem|einer|alle)\s+)?$/iu;   // "für die Krieger": about them, not a wish
const NEIN = /(?<!\p{L})(?:(?:keine?n?|keiner|nie|niemals|(?:an)?statt|anstelle)(?:\s+(?:mehr|als|einem?|einen|einer|vom|von|guter|normaler))*|nicht(?:\s+(?:mehr|als|eine?|einen|unbedingt|immer|länger|der|den))*)\s+$/iu;
const NEIN_DANACH = /^\s+(?:(?:will|möchte|mag|ich|bin|sein|werden|mehr|lieber|bitte)\s+)*nicht(?!\p{L})/iu;
const ORT = /(?<!\p{L})((?:in|im|bei|beim|an|auf)\s+(?:(?:der|dem|den|einer|einem|einen|meiner|eurer)\s+)?)([\p{L}-]{3,})/giu;
const gross = w => w[0].toUpperCase() + w.slice(1);

export function findeBeruf(text, JOBS, WORKPLACE) {
  text = text.replace(/([A-Za-zÄÖÜäöüß]+)\s+laden(?!\p{L})/giu, '$1laden').replace(NAME, '$1');   // "Döner laden" = "Dönerladen"
  const bekannt = new Map(JOBS.flatMap(j => [[j.toLowerCase() + 'in', null], [j.toLowerCase(), j]]));
  const grund = w => {   // "zum Druiden", "einen Astronauten"
    const t = w.toLowerCase(); return [t.replace(/n$/, ''), t.replace(/en$/, '')].map(x => x !== t && bekannt.get(x)).find(Boolean);
  };
  const saetze = []; let ab = 0;
  for (const m of text.matchAll(SATZ)) { saetze.push([text.slice(ab, m.index), m[0]]); ab = m.index + m[0].length; }
  saetze.push([text.slice(ab), '']);
  const treffer = [], offen = []; let nein = false, fremd = false;   // offen: clauses without a refused or foreign job, the only ones the fallbacks may read
  for (const [i, [satz, ende]] of saetze.entries()) {
    const wunsch = WUNSCH.test(satz) || /sondern/i.test(saetze[i - 1]?.[1] ?? '');
    const weiter = fremd && /^und$/i.test(saetze[i - 1][1]) && !/(?<!\p{L})(?:will|möchte|bitte|gerne?|lieber)(?!\p{L})/iu.test(satz);   // "Nick sollte ... und Reiter werden"
    fremd = (weiter || ANDERE.test(satz)) && !SELBST.test(satz);
    let gesperrt = fremd, letzter = null;
    for (const m of satz.matchAll(/[\p{L}\p{N}_-]+/gu)) {
      const vor = satz.slice(0, m.index), nach = satz.slice(m.index + m[0].length), t = m[0].toLowerCase();
      const wort = bekannt.has(t) ? gross(m[0]) : /(?<!\p{L})(?:zum|als|einen|nen|den|dem|einem|statt|kein|keinen)\s+$/iu.test(vor) ? grund(m[0]) : null;
      if (!wort) continue;
      const frage = /^\s*(?:kann|könnte|darf|dürfte) ich/i.test(satz);
      letzter = (!frage && NEIN.test(vor)) || NEIN_DANACH.test(nach) || (nein && !vor.trim()) || /(?<!\p{L})lieber(?!\p{L}).*(?<!\p{L})als\s+$/iu.test(vor) && treffer.some(x => x.satz === satz);
      if (letzter) { gesperrt = true; continue; }
      if (fremd || UM.test(vor)) continue;
      const rang = wunsch ? 2 : ICH.test(satz) || !ERWAEHNT.test(satz.replace(ORT, '')) ? 1 : 0;
      if (rang) treffer.push({ wort, rang, satz }); else gesperrt = true;
    }
    nein = !!letzter && /^(?:und|oder)$/i.test(ende);   // "kein Polizist oder Koch"
    if (!gesperrt && !/(?<!\p{L})(?:nicht|keine?n?|nie)(?!\p{L})/iu.test(satz)) offen.push(satz);
  }
  const best = treffer.find(x => x.rang === 2) ?? treffer[0];
  if (best) {
    for (const [, vor, ort] of best.satz.matchAll(ORT)) {   // the place stays unless it says the same as the job ("Koch im Restaurant")
      const dort = WORKPLACE[ort.toLowerCase()], kern = w => w.toLowerCase().replace(/in$/, '');
      if (dort && kern(dort) !== kern(best.wort) && kern(ort) !== kern(best.wort)) return `${best.wort} ${vor.toLowerCase().replace(/\s+/g, ' ')}${gross(ort)}`;
    }
    return best.wort;
  }
  const rest = offen.join(' , '), words = rest.toLowerCase().split(/[^a-z0-9äöüß-]+/).filter(Boolean);
  // a workplace word alone ("Bundeswehr") or with a verb ("will einen Dönerladen haben", "bei denn Döner laden arbeiten")
  if (text.split(/\s+/).filter(Boolean).length <= 3 || /\b(arbeiten|jobben|sein|werden|haben|eröffnen|aufmachen|betreiben|gehen)\b/i.test(rest)) {
    const w = words.find(x => Object.hasOwn(WORKPLACE, x)); if (w) return WORKPLACE[w];
  }
  const m = rest.match(/\b(?:ein|eine|einen|als)\s+([A-ZÄÖÜ][\wäöüß-]{2,})\b.*\b(?:sein|werden|arbeiten)\b/);
  return m ? m[1] : null;
}
// "Hausmeister in der Schule" stands where the work is: the job that names this workplace, null without a place
export const ortBeruf = (beruf, WORKPLACE) => { const m = beruf.match(/\s(?:in|im|bei|beim|an|auf)\s(?:.*\s)?(\S+)$/i); return m ? WORKPLACE[m[1].toLowerCase()] ?? null : null; };
