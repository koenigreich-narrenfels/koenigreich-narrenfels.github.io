// One trip of the fire truck: out of the garage round the houses to the road, a round trip over the road network, backwards into the garage. No three.js.
import { setze, strecke, VERKEHR } from './verkehr.mjs';
const laenge = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0), paar = q => [q.x, q.z];
// start = middle of the parked truck, vorn = [dx, dz] of its cab; welt = the free world (weg, fahrweg, strasse.knoten); eng(node) = a building reaches into the road there
export function plane({ start, vorn, welt, zufall = Math.random, eng = () => false }) {
  const tor = { x: start.x + vorn[0] * 1.2, z: start.z + vorn[1] * 1.2 }, knoten = welt.strasse.knoten(), nah = knoten.filter(n => !eng(n)).sort((a, b) => Math.hypot(a.x - tor.x, a.z - tor.z) - Math.hypot(b.x - tor.x, b.z - tor.z)).slice(0, 14);
  let hof = null, ein = null; for (const k of nah) { const w = welt.weg(tor, k).map(paar), l = w.length ? laenge([paar(tor), ...w]) : 1e9; if (!hof || l < hof.l) { hof = { l, w }; ein = k; } } if (!ein || hof.l > 60) return null;
  const aus = [[start.x - vorn[0] * 0.45, start.z - vorn[1] * 0.45], paar(tor), ...hof.w.filter(q => Math.hypot(q[0] - tor.x, q[1] - tor.z) > 0.3 && Math.hypot(q[0] - ein.x, q[1] - ein.z) > 0.3), [ein.x, ein.z]];
  let runde = null; for (let i = 0; i < 40 && !runde; i++) { const z = welt.ziel(zufall); if (!z || eng(z) || Math.hypot(z.x - ein.x, z.z - ein.z) < 6) continue; const hin = welt.fahrweg(ein, z, eng), sperre = new Set(hin.slice(1, -1).map(q => q.x + '|' + q.z)), her = welt.fahrweg(z, ein, n => eng(n) || sperre.has(n.x + '|' + n.z)); if (hin.length > 3 && her.length > 3) runde = [...hin, ...her.slice(1)].map(paar); }   // home on other streets, so it never has to turn round on the spot
  if (!runde) return null;
  return [{ weg: strecke([...aus.slice(0, -1), ...runde], 0.8, false) }, { weg: strecke(aus.reverse(), 0.5, false), zurueck: true }];
}
const dreh = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function fahrt(legs, auto, achse = 0.45) {
  let i = 0, s = achse, bereit = true; Object.assign(auto, { an: true, v: 0, quer: 0 }); setze(auto, legs[0].weg, s, achse);
  return dt => {   // true = parked again
    const { weg, zurueck } = legs[i], v = zurueck ? (VERKEHR.halt({ ...auto, ich: auto, dx: -auto.dx, dz: -auto.dz, v: 0.5, vor: null }) ? 0 : 0.7) : VERKEHR.schritt(auto, dt, 1.6);
    if (zurueck) { auto.v = v; auto.quer = 0; } const ds = bereit ? v * dt : 0, n = { ...auto }; setze(n, weg, s + ds, achse); if (zurueck) { n.dx = -n.dx; n.dz = -n.dz; }
    if (!bereit) {   // backing in: it swings round into line first, slowly
      const a = Math.atan2(auto.dx, auto.dz), d = dreh(a, Math.atan2(n.dx, n.dz)), k = Math.min(1, 0.6 * dt / Math.max(1e-6, Math.abs(d), Math.hypot(n.x - auto.x, n.z - auto.z))), w = a + d * k;
      auto.v = 0; auto.x += (n.x - auto.x) * k; auto.z += (n.z - auto.z) * k; auto.dx = Math.sin(w); auto.dz = Math.cos(w); bereit = k === 1; return false; }
    s += ds; Object.assign(auto, { x: n.x, z: n.z, dx: n.dx, dz: n.dz, vor: zurueck ? null : n.vor });
    if (s >= weg.l - achse - 0.001) { if (++i >= legs.length) { auto.an = false; auto.v = 0; return true; } s = achse; bereit = false; }
    return false; };
}
