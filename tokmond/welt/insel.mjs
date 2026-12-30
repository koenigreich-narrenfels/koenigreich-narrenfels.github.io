// Northumbria in the look of the towns: the same world module a second time, shifted onto the landing beach of models/instad/strand-northumbria.mjs,
// with a small England of the Viking age behind it (welt/england.mjs = the map, welt/england-bauten.mjs = the buildings).
// The beach keeps its fixed places (monastery, shipyard, figures at y = 0); only its tiles, cone trees and foam bars give way to this ground.
//   const insel = baueInsel({ THREE, mergeGeometries, scene, renderer, sun, farben, stufe, strand, x, z, richtung, dok, bauen, gruppen })   x, z = beach origin
//   richtung 1: inland is +x (buildStrand as it is, films); -1: the beach is turned by 180 degrees (live page). Per frame: insel.update(t, nacht)
// The land beyond the beach lies in the mist. insel.oeffnen(true) lifts it (films: then insel.land(k, 1) with k from 0 to 1 fades it in; the owner's builder);
// the owner opens it piece by piece with `nebel` in stadtbau/northumbria-welt.json. A building shows as soon as its place is open.
//   dok       the owner's document, always in the live orientation; bauen = his building list; gruppen = () => [groups of the beach he may move]
import { bauWelt, pruefeDok } from './welt.mjs';
import { N, ZE, SEE, MITTE, STRASSEN, BAUTEN, MASSE, ORTE, nass, hoehe, kueste, baeume } from './england.mjs';
import { nach } from './england-bauten.mjs';
import { kit } from './kit.mjs';

const RAND = 26;   // mist margin of welt.mjs
const ursprung = (x, z, richtung) => richtung > 0 ? [x - (N - SEE), z - (ZE - MITTE)] : [x - SEE, z - MITTE];
export const inselBox = (x, z, richtung = 1) => { const [a, b] = ursprung(x, z, richtung); return [a - RAND, b - RAND, a + N + RAND, b + ZE + RAND]; };   // for bauWelt({ aussparung }) of the town next to it
// film orientation: the whole document turned by 180 degrees round the middle of the island
export const drehDok = d => { const q = o => o.x == null ? o : { ...o, x: N - o.x, z: ZE - o.z }, r = o => o.r == null || o.x == null ? o : { ...o, r: o.r + Math.PI };
  return { ...d, strassen: d.strassen?.map(s => ({ ...s, p: s.p.map(([x, z]) => [N - x, ZE - z]) })) ?? null, objekte: Object.fromEntries(Object.entries(d.objekte).map(([k, o]) => [k, q(o)])), deko: d.deko.map(o => q(r(o))), gerodet: d.gerodet.map(q), nebel: d.nebel.map(q) }; };

export function baueInsel({ strand, x = 0, z = 0, richtung = 1, dok, gruppen, ...o }) {
  const { THREE, mergeGeometries } = o, werft = strand.getObjectByName('werft'), alt = werft.parent.children, stelle = alt.indexOf(werft);
  alt.slice(0, stelle - 1).forEach(m => { m.visible = false; });   // everything before the shipyard is old ground; the last one of it are the stones, they stay
  const s = richtung, um = (a, b) => s > 0 ? [N - a, ZE - b] : [a, b], [ox, oz] = ursprung(x, z, s);
  const box = (a, b, c, d) => { const [p, q] = um(a, b), [r, t] = um(c, d); return [Math.min(p, r), Math.min(q, t), Math.max(p, r), Math.max(q, t)]; };
  // the buildings of England: one group each, built when its place opens for the first time
  const england = new THREE.Group();
  const bauten = BAUTEN.map(b => { const g = new THREE.Group(), [px, pz] = um(b.x, b.z); g.name = b.key; g.userData.weltRadius = Math.max(...(MASSE[b.id] ?? [1])) + 0.3; g.position.set(px, 0, pz); g.rotation.y = b.r + (s > 0 ? Math.PI : 0); g.userData.weltAuf = () => { if (!g.children.length) { const k = kit({ THREE, mergeGeometries, gluehen: o.gluehen }); nach.get(b.id).bau(k); g.add(...k.fertig().children); } }; england.add(g); return g; });
  const klar = [{ box: box(SEE - 22, MITTE - 12, SEE + 3, MITTE + 12), saum: 13 }], offenes = { box: [0, 0, N, ZE], saum: 6, k: 1 };
  const dr = d => s > 0 ? drehDok(pruefeDok(d)) : pruefeDok(d);
  const w = bauWelt({ ...o, um: { x: ox, y: 0.02, z: oz }, ebene: 0, N, ZE, plots: [], dok: dr(dok), bauten: england, fest: [england, ...(gruppen?.() ?? [])],
    hoehe: (a, b) => hoehe(...um(a, b)), nass: (a, b, rx = a, rz = b) => nass(...um(rx, rz)), sandig: (a, b) => { const k = kueste(...um(a, b)); return k < (Math.abs(um(a, b)[1] - MITTE) < 14 && um(a, b)[0] > 60 ? 8 : 2.2); },
    netz: STRASSEN.map(r => ({ ...r, p: r.p.map(([a, b]) => um(a, b)) })), nurPinsel: true, bauland: [box(SEE - 22, MITTE - 12, SEE - 2, MITTE + 12)], klar, strassenArt: 'sand', lampen: false,
    baeume: baeume().map(b => { const [a, c] = um(b.x, b.z); return { ...b, x: a, z: c }; }),
    gruppen: () => [...bauten, ...(gruppen?.() ?? [])] });
  w.ORTE = ORTE.map(([name, a, b]) => { const [px, pz] = um(a, b); return { name, x: px, z: pz }; });
  w.offenesLand = () => klar.includes(offenes) || w.dok.nebel.length > 0;   // is there anything to see beyond the beach?
  w.oeffnen = (an = true) => { const i = klar.indexOf(offenes); if (an === i >= 0) return; if (an) klar.push(offenes); else klar.splice(i, 1); w.neu(); };
  return w;
}
