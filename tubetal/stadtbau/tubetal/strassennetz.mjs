// Extra roads of Tubetal (owner 2026-12-31: "Zusätzliche Straßen bauen ... Nebenstraße, Hauptstraße, Landstraße. Auch zwischen den Häusern", runway for PaulleKaiser).
// They join the owner's own network once: every road here carries netz: 1, and a document that already holds one of them is left alone, so the owner can move or delete them in the builder.
import { kurve } from '../../welt/netz.mjs';
const quer = (z, b, felder = [13.5, 20.5, 27.5, 34.5]) => felder.map(x => ({ p: [[x, z], [x + 7, z]], b, art: 'neben' })), laengs = (x, b, felder) => felder.map(z => ({ p: [[x, z], [x, z + 7]], b, art: 'neben' }));
export const LAND = [[13.5, 48.5], [10, 48.6], [6, 48.2], [2.4, 46.4], [0.1, 43.2], [-0.6, 39.5], [-0.2, 35.6], [1.4, 32.8], [3.6, 31.3], [5.4, 30.9], [9, 30.9], [10.4, 30.2], [11.2, 28.6], [12.2, 27.7], [13.5, 27.5]];
export const NETZ = [
  { p: [[13.5, 27.5], [41.5, 27.5]], b: 1, art: 'haupt' }, { p: [[41.5, 13.5], [41.5, 41.5]], b: 1, art: 'haupt' },
  ...quer(39.15, 0.6), ...quer(53.215, 0.54), ...quer(60.2, 0.56), ...laengs(38.97, 0.6, [13.5, 27.5, 34.5]), ...laengs(37, 0.6, [34.5]), ...laengs(29.93, 0.6, [55.5]), ...quer(15.95, 0.6, [34.5]), ...quer(25.07, 0.6, [34.5]), { p: [[38.97, 32], [41.5, 32]], b: 0.6, art: 'neben' },   // the last one starts behind the Pappnasen gate
 
  { p: LAND, b: 1.1, art: 'land' },
  { p: [[-4, 20], [-4, 46]], b: 1.7, art: 'bahn' }, { p: [[3.25, 28.75], [3.25, 29], [2.95, 29.3], [2.6, 29.4], [-4, 29.4]], b: 0.8, art: 'rollbahn' },
].map(s => ({ ...s, netz: 1 }));
export function ergaenze(dok) {
  if (!dok.strassen || dok.strassen.some(s => s.netz)) return dok;
  dok.strassen.push(...structuredClone(NETZ)); for (let z = 18; z <= 50; z += 2) dok.gerodet.push({ x: -4, z, r: 2.6 }); dok.gerodet.push({ x: 0, z: 29.4, r: 2.2 }, { x: 2.6, z: 29.6, r: 1.8 }, ...kurve(LAND, 1.5).map(([x, z]) => ({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, r: 1.7 })));
  return dok;
}
// Side streets that a building reaches into (measured on the real model, below 0.75): they are closed as long as it stands there
export function sperren(strassen, haeuser) {
  return strassen.filter(s => s.netz && s.art === 'neben' && haeuser.some(([x0, x1, z0, z1]) => { const [[ax, az], [bx, bz]] = [s.p[0], s.p.at(-1)], h = s.b / 2 - 0.03; return x0 < Math.max(ax, bx) + (ax === bx ? h : -0.6) && x1 > Math.min(ax, bx) - (ax === bx ? h : -0.6) && z0 < Math.max(az, bz) + (az === bz ? h : -0.6) && z1 > Math.min(az, bz) - (az === bz ? h : -0.6); }));
}
const masse = new WeakMap();
export function hausmasse(THREE, haus) {
  if (masse.has(haus)) return masse.get(haus); const v = new THREE.Vector3(), b = [1e9, -1e9, 1e9, -1e9]; haus.updateWorldMatrix(true, true);
  haus.traverse(m => { if (!m.isMesh || !m.visible) return; for (let o = m; o && o !== haus; o = o.parent) if (o === haus.userData.plane || o === haus.userData.truck) return;
    const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.y > 0.12 && v.y < 0.75) { b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.z); b[3] = Math.max(b[3], v.z); } } });
  masse.set(haus, b); return b;
}
// Is this spot on one of the extra roads? The page takes its own bushes, stones and flowers away there
export const aufNetz = (strassen, x, z, rand = 0.25) => strassen.some(s => s.netz && kurve(s.p, 0.4).some(([a, b]) => Math.hypot(a - x, b - z) < (s.b ?? 1) / 2 + rand));
