// Guests, rooms and houses of Hotel Modergrund from the public town state. Pure data, no three.js.
// A room never moves: rooms are given out by replaying the move-ins and move-outs since the opening, the lowest free room first.
import { EROEFFNUNG } from './eroeffnung.mjs';

export const JE_ETAGE = 6, JE_HAUS = 60, DREIZEHN = 12;   // slot 12 = room 13, never given away
// where the blocks of 60 rooms stand, [column, block on top of block]: first wider, then higher, always built onto the hotel that is there
export const BAUPLAN = [[0, 0]]; for (let k = 1; BAUPLAN.length < 200; k++) { for (let t = 0; t < k; t++) for (const q of [-k, k]) BAUPLAN.push([q, t]); for (let q = 0; q <= k; q++) for (const u of q ? [-q, q] : [0]) BAUPLAN.push([u, k]); }   // [column, storey block]
export const nummer = platz => platz + 1;
export const ort = platz => ({ haus: Math.floor(platz / JE_HAUS), etage: Math.floor(platz % JE_HAUS / JE_ETAGE), spalte: platz % JE_ETAGE });

// state.register: [{ name, seit, bis }], oldest first. Returns Map(name in lower case -> slot) for everyone who lives here now.
export function zimmerPlan(names, register, ab = EROEFFNUNG) {
  const da = new Set(names.map(n => n.toLowerCase())), ereignisse = [];
  register.forEach((r, i) => {
    if (r.bis && r.bis < ab) return;   // left the moon before the hotel opened
    const seit = r.seit && r.seit > ab ? r.seit : ab;
    ereignisse.push([seit, 0, r.seit ?? '', i, r.name]); if (r.bis) ereignisse.push([r.bis, 1, '', i, r.name]);
  });
  ereignisse.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1] || a[2].localeCompare(b[2]) || a[3] - b[3]);
  const plan = new Map(), belegt = new Set([DREIZEHN]);
  const rein = n => { const k = n.toLowerCase(); if (plan.has(k)) return; let p = 0; while (belegt.has(p)) p++; belegt.add(p); plan.set(k, p); };
  for (const [, aus, , , n] of ereignisse) if (aus) { const k = n.toLowerCase(); belegt.delete(plan.get(k)); plan.delete(k); } else rein(n);
  for (const k of [...plan.keys()]) if (!da.has(k)) { belegt.delete(plan.get(k)); plan.delete(k); }
  for (const n of names) rein(n);   // names without a register entry
  return plan;
}

const norm = s => String(s ?? '').trim().toLowerCase();
// fallback by key word when a job is not in raeume.json
const ARTEN = [['eis', /pinguin|eis\b|eisverk|schnee/], ['backstube', /bäck|konditor|patiss/], ['kueche', /koch|köch|döner|pizza|küche|kellner|barkeep|brau|metzger|imbiss|wirt/], ['putzen', /hausmeister|putz|reinig|müll/], ['medizin', /arzt|ärzt|pfleg|sanit|apothek|zahn|therap/], ['wache', /polizei|feuerwehr|wache|soldat|detektiv|security/],
  ['technik', /program|stream|youtub|gamer|e-sport|informat|3d-druck|influenc|computer/], ['wellness', /sauna|wellness|bad|mass|kosmet|nagel/], ['mode', /friseur|mode|schneid|model/], ['musik', /musik|sänger|rapper|dj\b|band/], ['buehne', /schauspiel|tänz|zirkus|clown|comed/], ['sport', /sport|fußball|trainer|box|fitness|renn/], ['schule', /lehr|erzieh|schul|prof/],
  ['labor', /forsch|wissen|chemi|physik|labor/], ['tier', /tier|pferd|hund|katz|zoo|imker/], ['garten', /gärtn|garten|flor|bauer|landwirt/], ['reise', /pilot|astronaut|fahrer|taxi|kapitän|lok|reise/], ['bau', /bau|maurer|architekt|dach|berg|kran/], ['magie', /zauber|magier|hexe|wahrsag/], ['kunst', /künstl|maler|foto|design/], ['buero', /anwalt|richter|bank|makler|büro|journal|autor|manager|chef/], ['laden', /verkäuf|händler|laden|kassier|juwel/], ['werkstatt', /./]];
export function raumFuer(beruf, raeume = []) {
  const b = norm(beruf); if (!b) return { raum: 'Gästezimmer', art: 'schlafen' };
  const r = raeume.find(x => norm(x.beruf) === b || (x.berufe ?? []).some(y => norm(y) === b)) ?? raeume.find(x => (x.berufe ?? []).some(y => norm(y).length > 4 && b.includes(norm(y))));
  return r ? { raum: r.raum, art: r.art, datei: r.datei } : { raum: 'Hobbyraum', art: ARTEN.find(([, re]) => re.test(b))[0] };
}

export function gaesteAus(s, raeume) {
  const plan = zimmerPlan(s.names ?? [], s.register ?? []), low = l => new Map((l ?? []).map(([n, ...r]) => [n.toLowerCase(), r]));
  const jobs = low(s.jobs), alias = low(s.alias), looks = low(s.looks), seit = new Map((s.register ?? []).filter(r => !r.bis).map(r => [r.name.toLowerCase(), r.seit]));
  return (s.names ?? []).map(name => { const k = name.toLowerCase(), platz = plan.get(k), beruf = jobs.get(k)?.[0] ?? null; return { name, zeig: alias.get(k)?.[0] ?? name, platz, nr: nummer(platz), ...ort(platz), beruf, ...raumFuer(beruf, raeume), code: looks.get(k)?.[0] ?? null, seit: seit.get(k) ?? null }; }).sort((a, b) => a.platz - b.platz);
}

export const STUFEN = [[0, 'Haupthaus'], [60, 'Hotel mit Flügeln'], [180, 'Großes Hotel'], [1000, 'Riesenhotel'], [5000, 'Hotelschloss'], [10000, 'Hotelgebirge']];
export const stufe = n => STUFEN.findLast(([ab]) => n >= ab)[1];
export const naechsteStufe = n => STUFEN.find(([ab]) => n < ab) ?? null;

// made-up guests for preview and tests
export function probeStand(n = 18) {
  const A = ['Grusel', 'Moder', 'Zottel', 'Schlabber', 'Knirsch', 'Wackel', 'Flatter', 'Glibber', 'Knurr', 'Schleich', 'Pfützen', 'Kicher', 'Nebel', 'Sumpf', 'Kürbis', 'Rassel'], B = ['gerd', 'lotte', 'fritz', 'berta', 'otto', 'emma', 'knut', 'hilde', 'max', 'trude', 'paul', 'ida', 'kalle', 'rosa', 'willi', 'elsa', 'anton'];
  const names = Array.from({ length: n }, (_, i) => A[i % 16] + B[i % 17] + (i >= 272 ? Math.floor(i / 272) : '')), beruf = ['Koch', 'Hausmeister', 'Pinguin', 'Bäcker', 'Arzt', 'Musiker', 'Feuerwehrmann', 'Gärtner', 'Lehrer', 'Streamer', 'Friseur', 'Zauberer'];
  const jobs = names.filter((_, i) => i % 3 !== 1).map((x, i) => [x, beruf[i % 12], EROEFFNUNG]);
  return { stand: new Date().toISOString(), tag: 1, kasse: 7300 + Math.max(0, n - 18) * 100, glueck: 62, skala: 100, names, jobs, alias: [], looks: [], register: names.map(name => ({ name, seit: EROEFFNUNG, bis: null })), probe: true,
    kommentare: [{ name: names[0], text: 'Ich will Koch werden! Aber bitte ohne Zimmer 13.', likes: 3 }, { name: names[1] ?? 'gast', text: 'TENTAKEL!!!', likes: 8 }],
    abstimmung: { aktuell: { art: 'frage', title: 'Was steckt hinter Zimmer 13? TENTAKEL oder TANTE', wie: 'Schreib dein Wort unter das neueste Video.', top: [{ name: 'TENTAKEL', text: 'Es winkt und trinkt Tee', likes: 8 }, { name: 'TANTE', text: 'Direktor Moders Tante Trude', likes: 5 }] }, chronik: [] } };
}
