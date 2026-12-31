// node stadtbau/tubetal/verkehr.test.mjs : one hour of traffic without a touch between vehicles or with people; every vehicle stays on its road; the plane uses the runway
import assert from 'node:assert'; import { readFileSync } from 'node:fs';
import { graph, kurve, weg, OHNE } from '../../welt/netz.mjs'; import { ergaenze, LAND, NETZ, sperren } from './strassennetz.mjs'; import { ausweichen, beruehrt, kasten, setze, strecke, verkehr, VERKEHR } from './verkehr.mjs';
import { linie } from './tag22-bus.mjs'; import { STRASSEN } from '../../welt/bauen.mjs'; import { gemalt } from '../../welt/strassenbild.mjs'; import { GROSS, RUNDE } from './streife.mjs'; import { fahrt, plane } from './ausfahrt.mjs'; import { flugplan } from './flugplatz.mjs';
let k = 5; const zufall = () => (k = k * 16807 % 2147483647) / 2147483647;
const roh = JSON.parse(readFileSync(new URL('../tubetal-welt.json', import.meta.url))), dok = ergaenze(structuredClone(roh)), n0 = dok.strassen.length;
// the owner's own things stay exactly as they are, and a second pass adds nothing
assert.deepEqual(dok.strassen.slice(0, roh.strassen.length).filter(s => !s.netz), roh.strassen.filter(s => !s.netz)); assert.deepEqual([dok.haeuser, dok.objekte], [roh.haeuser, roh.objekte]); assert.equal(ergaenze(dok).strassen.length, n0);
const punkte = dok.strassen.filter(s => !['weg', 'bahn', 'rollbahn'].includes(s.art)).flatMap(s => kurve(s.p, 0.1).map(q => [...q, (s.b ?? 1) / 2])), feld = new Map(); for (const q of punkte) { const f = Math.floor(q[0]) + '|' + Math.floor(q[1]); (feld.get(f) ?? feld.set(f, []).get(f)).push(q); }
const ab = (x, z) => { let m = 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of feld.get(Math.floor(x) + i + '|' + (Math.floor(z) + j)) ?? []) m = Math.min(m, Math.hypot(x - q[0], z - q[1]) - q[2]); return m; };   // < 0: on a road
const nodes = graph(dok.strassen), ziele = nodes.filter(n => n.links.length > 1), welt = { strasse: { knoten: () => nodes }, weg: (a, b) => [b], fahrweg: (a, b, zu) => weg(nodes, a, b, zu), ziel: r => ziele[Math.floor(r() * ziele.length)] };
for (const s of NETZ) if (!OHNE.has(s.art)) for (const e of [s.p[0], s.p.at(-1)]) assert(nodes.some(n => Math.hypot(n.x - e[0], n.z - e[1]) < 0.6 && n.links.length > 1), 'loose road end ' + e);
const V = VERKEHR; V.autos.length = 0; const land = dok.strassen.find(s => s.art === 'land').p;
const bus = { a: V.neu({ name: 'bus', lang: 1.73, breit: 0.64, rang: 3 }), weg: strecke(linie(land)), s: 0, v: 1.2, achse: 0.5 }, pol = { a: V.neu({ name: 'pol', lang: 1.28, breit: 0.5, rang: 1 }), weg: strecke(RUNDE), s: 30, v: 0.95, achse: 0.38 }, truck = V.neu({ name: 'truck', lang: 1.74, breit: 0.66, rang: 2 });
bus.a.an = pol.a.an = true; let leute = [], tour = null, touren = 0, warte = 0; V.leute = () => leute;
const geher = Array.from({ length: 100 }, () => { const n = ziele[Math.floor(zufall() * ziele.length)]; return { x: n.x, z: n.z, n, m: n.links[0], u: 0, q: zufall() * 0.5 - 0.25, v: 0.3 + zufall() * 0.4 }; });
const steht = new Map(), dt = 0.05; let nah = 9, eng = -9, maxSteht = 0;
for (let t = 0; t < 3600; t += dt) {
  for (const g of geher) { g.u += g.v * dt; const l = Math.hypot(g.m.x - g.n.x, g.m.z - g.n.z); if (g.u >= l) { g.u = 0; const alt = g.n; g.n = g.m; const w = g.n.links.filter(q => q !== alt); g.m = w[Math.floor(zufall() * w.length)] ?? alt; } const L = Math.hypot(g.m.x - g.n.x, g.m.z - g.n.z), dx = (g.m.x - g.n.x) / L, dz = (g.m.z - g.n.z) / L; g.x = g.n.x + dx * g.u - dz * g.q; g.z = g.n.z + dz * g.u + dx * g.q; }
  V.zeit = t;
  for (const m of [bus, pol]) { m.s += V.schritt(m.a, dt, m.v) * dt; setze(m.a, m.weg, m.s, m.achse); }
  if (tour) { if (tour(dt)) { tour = null; touren++; warte = t + 20; } } else if (t >= warte) { const p = plane({ start: { x: 15.87, z: 17.95 }, vorn: [1, 0], welt, zufall }); assert(p, 'no trip for the fire truck'); tour = fahrt(p, truck); }
  leute = geher.map((g, i) => V.weiche(g, i));   // like the page: the vehicles first, then the people
  for (const [i, a] of V.autos.entries()) { if (!a.an) continue; for (const b of V.autos.slice(i + 1)) assert(!b.an || !beruehrt(a, b), JSON.stringify([a, b].map(q => [q.x, q.z, q.dx, q.dz, q.v, q.quer, q.wartet].map(v => +v.toFixed(2)))) + `${a.name} touches ${b.name} at ${t.toFixed(1)} s, ${a.x.toFixed(1)} ${a.z.toFixed(1)}`);
    for (const p of leute) { const rx = p.x - a.x, rz = p.z - a.z, d = Math.max(Math.abs(rx * a.dx + rz * a.dz) - a.lang / 2, Math.abs(-rx * a.dz + rz * a.dx) - a.breit / 2); nah = Math.min(nah, d); }
    if (a !== truck) for (const [x, z] of kasten(a)) eng = Math.max(eng, ab(x, z)); steht.set(a, a.v < 0.02 ? (steht.get(a) ?? 0) + dt : 0); maxSteht = Math.max(maxSteht, steht.get(a)); }
}
assert(nah > 0.02, `a person is inside a vehicle by ${-nah}`); assert(eng < 0.3, `a vehicle leaves the road by ${eng}`); assert(maxSteht < 45, `a vehicle stood ${maxSteht} s`); assert(touren > 5, 'fire truck trips ' + touren);
{ const g = strecke(GROSS), a = { quer: 0.05, lang: 1.28, breit: 0.5 }; for (let s = 0; s < g.l; s += 0.1) for (const [x, z] of kasten(setze(a, g, s, 0.38))) assert(ab(x, z) < 0.3); }
// a building on a side street closes it, one beside it does not
const neben = NETZ.filter(s => s.art === 'neben'), z = 39.15; assert.equal(sperren(neben, [[15, 17, 38, 40]]).length, 1); assert.equal(sperren(neben, [[14.4, 15.6, 37.4, 38.6]]).length, 0);
assert.equal(sperren([{ p: [[13.5, 39], [20.5, 46]], b: 0.6, art: 'neben' }], [[15, 17, 38, 40]]).length, 0);   // a side street the owner drew himself is never closed
for (const [art, [name, b]] of Object.entries(STRASSEN)) { assert(name && b > 0, art); assert(gemalt({ art }) || art === 'strasse' || art === 'weg', `${art} has no surface`); }   // every road button builds a kind that can be drawn
// plane
const bahn = NETZ.find(s => s.art === 'bahn'), taxi = NETZ.find(s => s.art === 'rollbahn'), f = flugplan({ home: { x: 3.25, z: 27.72 }, vorn: [0, 1], bahn: bahn.p, taxi: taxi.p }); let alt = f.an(0), hoch = 0, ab0 = 0, auf0 = 0;
for (let t = 0; t <= f.dauer; t += 0.05) { const p = f.an(t); assert(Math.hypot(p.x - alt.x, p.y - alt.y, p.z - alt.z) < 0.6, 'jump at ' + t); assert(p.dx * alt.dx + p.dz * alt.dz > 0.9 || p.luft, 'heading jumps at ' + t); hoch = Math.max(hoch, p.y);
  if (!p.luft) { const aufBahn = Math.abs(p.x + 4) < 0.6 && p.z > 20 && p.z < 46, aufTaxi = p.x > -4.6 && p.x < 3.8 && p.z > 27.6 && p.z < 29.9; assert(aufBahn || aufTaxi, `rolls off the runway at ${p.x} ${p.z}`); if (p.v > 2) assert(aufBahn, 'fast beside the runway'); } if (p.luft && !alt.luft) ab0 = p.z; if (!p.luft && alt.luft) auf0 = p.z; alt = p; }
assert(hoch > 5 && Math.hypot(alt.x - 3.25, alt.z - 27.72) < 0.05 && alt.dz > 0.99);
console.log(`verkehr: OK, nearest person ${nah.toFixed(2)}, off road ${eng.toFixed(2)}, longest stop ${maxSteht.toFixed(0)} s, ${touren} fire truck trips, bus round ${bus.weg.l.toFixed(0)}, flight ${f.dauer.toFixed(0)} s, lift-off z ${ab0.toFixed(1)}, touch-down z ${auf0.toFixed(1)}`);
process.exit(0);
