// Northumbria in the look of the towns: the same world module a second time, shifted onto the landing beach of models/instad/strand-northumbria.mjs.
// The beach keeps its fixed places (monastery, shipyard, figures at y = 0); only its tiles, cone trees and foam bars give way to this ground.
//   const insel = baueInsel({ THREE, mergeGeometries, scene, renderer, sun, farben, stufe, strand, x, z, richtung })   x, z = beach origin
//   richtung 1: inland is +x (buildStrand as it is, films); -1: the beach is turned by 180 degrees (live page). Per frame: insel.update(t, nacht)
import { bauWelt, LEER } from './welt.mjs';

const G = 64, SEE = 48, MITTE = 32;   // size of the piece of world; column of the shoreline; row of the monastery door
const kueste = z => Math.sin(z * 0.31) * 0.9 + Math.sin(z * 0.83 + 1) * 0.4 + Math.max(0, Math.abs(z) - 20) * 0.9;   // same coast as buildStrand
export const inselBox = (x, z, richtung = 1) => { const a = x - (richtung > 0 ? G - SEE : SEE), b = z - MITTE; return [a - 26, b - 26, a + G + 26, b + G + 26]; };   // for bauWelt({ aussparung }) of the town next to it; 26 = the mist margin of welt.mjs
export function baueInsel({ strand, x = 0, z = 0, richtung = 1, ...o }) {
  const werft = strand.getObjectByName('werft'), alt = werft.parent.children, stelle = alt.indexOf(werft);
  alt.slice(0, stelle - 1).forEach(m => { m.visible = false; });   // everything before the shipyard is old ground; the last one of it are the stones, they stay
  const s = richtung, kx = p => s > 0 ? G - SEE + p : SEE - p, kz = q => MITTE + s * q, inl = vx => s > 0 ? vx - (G - SEE) : SEE - vx, ent = vz => s * (vz - MITTE);
  const punkt = ([p, q]) => [kx(p), kz(q)], box = (p0, q0, p1, q1) => { const a = punkt([p0, q0]), b = punkt([p1, q1]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };
  const huegel = (vx, vz) => { const p = inl(vx), q = ent(vz), rand = Math.max(0, p - 23, Math.abs(q) - 13); return rand ? Math.min(3.2, rand * 0.16 * (0.75 + 0.5 * Math.sin(vx * 0.37 + 2) * Math.cos(vz * 0.29))) * Math.min(1, Math.max(0, (p - kueste(q) - 6) / 6)) : 0; };
  let k = 7; const r = () => (k = k * 16807 % 2147483647) / 2147483647, baeume = [];
  for (let i = 0; i < 420; i++) { const p = 7 + r() * 38, q = -30 + r() * 60; if (p < 24.5 && Math.abs(q) < 14 || p < 10 + kueste(q) || r() < 0.35) continue; baeume.push({ x: kx(p), z: kz(q), s: 0.9 + r() * 0.8, nadel: r() < 0.72 }); }
  return bauWelt({ ...o, um: { x: x - kx(0), y: 0.02, z: z - MITTE }, ebene: 0, N: G, ZE: G, plots: [], dok: LEER(), hoehe: huegel,
    nass: (a, b, rx = a, rz = b) => inl(rx) < kueste(ent(rz)), sandig: (vx, vz) => inl(vx) < 8 + kueste(ent(vz)) * 0.6,
    netz: [{ p: [[1.5, 0.3], [5, -0.5], [9, 0.4], [14.6, 0]].map(punkt), b: 0.9, art: 'weg' }, { p: [[4.8, -0.4], [5.6, 2.5], [4.8, 5.4]].map(punkt), b: 0.7, art: 'weg' }],
    bauland: [box(2, -12, 22, 12)], klar: [{ box: box(-3, -12, 22, 12), saum: 13 }], strassenArt: 'sand', lampen: false, baeume });
}
