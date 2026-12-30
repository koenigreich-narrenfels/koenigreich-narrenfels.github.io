// Walkable ground of a free world as a navigation mesh (Recast Navigation, vendor/recast, WASM inlined). No three.js (test: navi.test.mjs).
// welt.mjs loads this file on demand and hands over one kind of ground per cell; paths then lead round houses, water and walls.
import { init, RecastBuildContext, VerticesArray, TrianglesArray, TriangleAreasArray, NavMesh, NavMeshQuery, NavMeshCreateParams, QueryFilter, allocHeightfield, freeHeightfield, createHeightfield, rasterizeTriangles,
  allocCompactHeightfield, freeCompactHeightfield, buildCompactHeightfield, erodeWalkableArea, buildDistanceField, buildRegions, allocContourSet, freeContourSet, buildContours, allocPolyMesh, freePolyMesh, buildPolyMesh, createNavMeshData } from '../vendor/recast/recast.mjs';

export const ZU = 0, WIESE = 1, WEG = 2, STRASSE = 3;   // kinds of ground; the higher one wins
export const ZELLE = 0.25;
let bereit = null; export const laden = () => bereit ??= init();

// feld: Uint8Array(b * h), row by row, cell (i, j) covers x0 + i * ZELLE ... `hart`: same size, 1 = inside a house, never a short cut. Returns { weg(von, nach, { tier }), ende() } or null when nothing is walkable.
export function baueNavi(feld, b, h, x0, z0, hart) {
  const n = feld.reduce((s, a) => s + (a > 0), 0); if (!n) return null;
  // one small triangle in the middle of every open cell: the raster takes over exactly this cell, blocked ones stay empty
  const v = new Float32Array(n * 9), t = new Int32Array(n * 3), a = new Uint8Array(n), c = ZELLE, d = c * 0.2; let k = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) { const f = feld[j * b + i]; if (!f) continue; const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c;
    v.set([x - d, 0, z - d, x - d, 0, z + d, x + d, 0, z - d], k * 9); t.set([k * 3, k * 3 + 1, k * 3 + 2], k * 3); a[k++] = f; }
  // triangles stay unmerged (3): merging them took 650 of 700 ms and the ways are as good
  const cx = new RecastBuildContext(), V = new VerticesArray(), T = new TrianglesArray(), A = new TriangleAreasArray(); V.copy(v); T.copy(t); A.copy(a);
  const bmin = [x0, -1, z0], bmax = [x0 + b * c, 2, z0 + h * c], CH = 0.1, hf = allocHeightfield(), chf = allocCompactHeightfield(), cs = allocContourSet(), pm = allocPolyMesh(); let mesh = null;
  try {
    const ok = createHeightfield(cx, hf, b, h, bmin, bmax, c, CH) && rasterizeTriangles(cx, V, n * 3, T, A, n, hf, 1) && buildCompactHeightfield(cx, 8, 2, hf, chf) && erodeWalkableArea(cx, 1, chf)
      && buildDistanceField(cx, chf) && buildRegions(cx, chf, 0, 4, 0) && buildContours(cx, chf, 0.8, 40, cs) && buildPolyMesh(cx, cs, 3, pm);
    if (!ok || !pm.npolys()) return null;
    for (let i = 0; i < pm.npolys(); i++) pm.setFlags(i, pm.areas(i) === WIESE ? 1 : 2);
    const p = new NavMeshCreateParams(); p.setPolyMeshCreateParams(pm); p.setWalkableHeight(0.8); p.setWalkableRadius(c); p.setWalkableClimb(0.2); p.setCellSize(c); p.setCellHeight(CH); p.setBuildBvTree(true);
    const r = createNavMeshData(p); if (!r.success) return null; mesh = new NavMesh(); mesh.initSolo(r.navMeshData);
  } finally { freeHeightfield(hf); freeCompactHeightfield(chf); freeContourSet(cs); freePolyMesh(pm); for (const q of [V, T, A]) q.destroy?.(); }
  const frage = new NavMeshQuery(mesh, { maxNodes: 8192 }), filter = tier => { const f = new QueryFilter(); f.includeFlags = tier ? 1 : 3; f.excludeFlags = 0; f.setAreaCost(WIESE, tier ? 1 : 4); f.setAreaCost(WEG, 1.3); f.setAreaCost(STRASSE, 1); return f; };
  const mensch = filter(false), tierF = filter(true);
  const frei = k => { const i = k % b, j = (k - i) / b; if (i < 1 || j < 1 || i > b - 2 || j > h - 2) return false; for (const y of [-b, 0, b]) for (let x = -1; x < 2; x++) if (!feld[k + y + x]) return false; return true; };
  const zelle = q => Math.floor((q.z - z0) / c) * b + Math.floor((q.x - x0) / c), preis = k => hart?.[k] ? 40 : feld[k] ? 1 : 3;
  // A door lies beside the mesh: the cheapest way over the cells to the first open ground, round the corner of the house and not through it.
  function tuer(q, weit = 4) {
    const s = zelle(q), R = Math.round(weit / c); if (!(s >= 0 && s < feld.length) || frei(s)) return [q];
    const kosten = new Map([[s, 0]]), her = new Map(), fertig = new Set(), si = s % b, sj = (s - si) / b; let z = -1;
    for (;;) { let k = -1, g = Infinity; for (const [n, w] of kosten) if (w < g && !fertig.has(n)) { g = w; k = n; } if (k < 0) return [q]; if (frei(k)) { z = k; break; } fertig.add(k); const i = k % b, j = (k - i) / b;
      for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const I = i + x, J = j + y, n = J * b + I; if (!x && !y || I < 0 || J < 0 || I >= b || J >= h || Math.abs(I - si) > R || Math.abs(J - sj) > R) continue; const w = g + preis(n) * Math.hypot(x, y); if (w < (kosten.get(n) ?? Infinity)) { kosten.set(n, w); her.set(n, k); } } }
    const l = []; for (let k = z; k !== s && k != null; k = her.get(k)) l.unshift({ x: x0 + (k % b + 0.5) * c, z: z0 + (Math.floor(k / b) + 0.5) * c });
    // pull the string tight, but never through a house
    const sicht = (p, r) => { const n = Math.ceil(Math.hypot(r.x - p.x, r.z - p.z) / 0.06); for (let i = 1; i <= n; i++) if (hart?.[zelle({ x: p.x + (r.x - p.x) * i / n, z: p.z + (r.z - p.z) * i / n })]) return false; return true; };
    const out = [q]; for (let i = 0; i < l.length;) { let j = l.length - 1; while (j > i && !sicht(out.at(-1), l[j])) j--; out.push(l[j]); i = j + 1; } return out; }
  return {
    // points from `von` to `nach`, both included; [] when there is no way (a partial way counts as none)
    weg(von, nach, { tier = false, fang = 1.5 } = {}) {
      const auf = tuer(von), zu = tuer(nach).reverse(); von = auf.at(-1); nach = zu[0];
      const r = frage.computePath({ x: von.x, y: 0, z: von.z }, { x: nach.x, y: 0, z: nach.z }, { filter: tier ? tierF : mensch, halfExtents: { x: fang, y: 2, z: fang }, maxPathPolys: 2048, maxStraightPathPoints: 2048 });
      const l = r.success ? r.path : [], e = l.at(-1); if (!e || Math.hypot(e.x - nach.x, e.z - nach.z) > fang * 1.5) return [];
      const out = [{ x: auf[0].x, z: auf[0].z }]; for (const q of [...auf, ...l, ...zu]) if (Math.hypot(q.x - out.at(-1).x, q.z - out.at(-1).z) > 0.01) out.push({ x: q.x, z: q.z });
      return out; },
    ende() { frage.destroy(); mesh.destroy(); },
  };
}
