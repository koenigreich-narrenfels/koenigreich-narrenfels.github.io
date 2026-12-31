// Rails the owner lays in the builder. Stored in the world document as schienen: [{ p: [[x, z], ...] }], next to strassen.
// Pure functions, no three.js except `formen` (test: schienen.test.mjs). Everything below is worked out from the points:
//   gleise()       smooth tracks; an end that touches another track or a station leaves it along the same line (joint or switch)
//   uebergaenge()  stretches where a track crosses a road = level crossings
//   formen()       ballast, sleepers, rails and the plates of the crossings
// A station model says where its own track ends: group.userData.bahn = { gleis: [[x, z], [x, z]], platz: [x0, z0, x1, z1] } in its own coordinates.
export const SPUR = 0.168;        // half gauge: the train of the vehicle catalogue (tubetal.zug at 0.5 units = 1.75 m)
export const HOCH = 0.052;        // top of the rail above the ground; kept low, because walkers and cars cross at ground height
export const BREIT = 0.43;        // half width of the ballast
export const ENGSTE = 1.2;        // smallest curve radius
const NAH = 0.35, SCHRITT = 0.1, LAENGSTE = 3.4;   // joint distance, sampling, longest level crossing

const ab = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l, l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const spiegle = (t, c) => { const k = 2 * dot(t, c); return ab([0, 0], [k * c[0] - t[0], k * c[1] - t[1]]); };

// Curve through the points, sampled evenly. t0 / t1 = given directions of travel at the two ends; without them the curve ends as an arc.
export function kurve(p, t0 = null, t1 = null) {
  p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 1e-6); if (p.length < 2) return p.map(q => q.slice());
  const n = p.length, u = p.slice(1).map((q, i) => ab(p[i], q)), t = p.map((_, i) => i && i < n - 1 ? ab([0, 0], [0, 1].map(k => u[i - 1][k] * u[i][2] + u[i][k] * u[i - 1][2])) : null);
  t[0] = t0 ?? (n > 2 ? spiegle(t[1], u[0]) : t1 ? spiegle(t1, u[0]) : u[0]); t[n - 1] = t1 ?? (n > 2 ? spiegle(t[n - 2], u[n - 2]) : t0 ? spiegle(t0, u[0]) : u[0]);
  const fein = [p[0].slice()];
  for (let i = 0; i < n - 1; i++) { const l = u[i][2], m = Math.max(4, Math.ceil(l / 0.05));
    for (let j = 1; j <= m; j++) { const s = j / m, a = 2 * s ** 3 - 3 * s * s + 1, b = s ** 3 - 2 * s * s + s, c = 3 * s * s - 2 * s ** 3, d = s ** 3 - s * s; fein.push([0, 1].map(k => a * p[i][k] + b * l * t[i][k] + c * p[i + 1][k] + d * l * t[i + 1][k])); } }
  const s = [0]; for (let i = 1; i < fein.length; i++) s.push(s[i - 1] + Math.hypot(fein[i][0] - fein[i - 1][0], fein[i][1] - fein[i - 1][1]));
  const l = s.at(-1), m = Math.max(1, Math.round(l / SCHRITT)), out = []; let i = 1;
  for (let j = 0; j <= m; j++) { const q = l * j / m; while (i < s.length - 1 && s[i] < q) i++; const f = (q - s[i - 1]) / (s[i] - s[i - 1] || 1); out.push([0, 1].map(k => fein[i - 1][k] + (fein[i][k] - fein[i - 1][k]) * f)); }
  return out;
}
const naechster = (p, q) => { let b = 1e9, i = -1; p.forEach((a, k) => { const d = Math.hypot(a[0] - q[0], a[1] - q[1]); if (d < b) { b = d; i = k; } }); return [b, i]; };

// enden = open ends of the station tracks [{ x, z, dx, dz }], dx/dz = direction away from the station
export function gleise(schienen, enden = []) {
  const alle = (schienen ?? []).filter(s => s?.p?.length > 1);
  const weg = s => [[s.p[0], s.p[1]], [s.p.at(-1), s.p.at(-2)]];   // both ends with their inner neighbour
  const richtung = alle.map(s => weg(s).map(([e, innen], k) => {   // direction in which the track leaves this end
    const b = enden.find(a => Math.hypot(a.x - e[0], a.z - e[1]) < NAH); if (b) return [b.dx, b.dz];
    let best = null, gerade = -0.2; const u = ab(e, innen);
    for (const o of alle) weg(o).forEach(([f, i2], m) => { if (o === s && (m === k || s.p.length < 4) || Math.hypot(f[0] - e[0], f[1] - e[1]) > NAH) return; const v = ab(f, i2), g = dot(u, v); if (g < gerade) { gerade = g; best = ab(i2, innen); } });   // the partner that runs on most straight
    return best; }));
  const bau = () => alle.map((s, i) => kurve(s.p, richtung[i][0], richtung[i][1] && [-richtung[i][1][0], -richtung[i][1][1]]));
  const erst = bau();
  alle.forEach((s, i) => weg(s).forEach(([e, innen], k) => { if (richtung[i][k]) return;   // switch: the branch leaves along the main track
    for (const [j, p] of erst.entries()) { if (j === i) continue; const [d, m] = naechster(p, e); if (d > NAH) continue; const t = ab(p[Math.max(0, m - 1)], p[Math.min(p.length - 1, m + 1)]), v = dot(t, ab(e, innen)) < 0 ? -1 : 1; richtung[i][k] = [t[0] * v, t[1] * v]; break; } }));
  return bau().map((p, i) => ({ p, i: schienen.indexOf(alle[i]), l: (p.length - 1) * laenge(p) }));
}
const laenge = p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
export const tangente = (p, i) => ab(p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]);
export function radius(p) {   // tightest curve, measured over half a unit
  let r = 1e9; for (let i = 5; i < p.length - 5; i++) { const a = ab(p[i - 5], p[i]), b = ab(p[i], p[i + 5]), w = Math.acos(Math.min(1, Math.max(-1, dot(a, b)))); if (w > 1e-4) r = Math.min(r, (a[2] + b[2]) / 2 / w); }
  return r;
}

// strassen = [{ s: { b }, p: curve points }]; result: [{ g: track, von, bis (indices into its points), wege: [{ x, z, dx, dz, b }] }]
export function uebergaenge(spuren, strassen) {
  const kasten = strassen.map(({ s, p }) => { const r = (s.b ?? 1) / 2 + 0.05, X = p.map(q => q[0]), Z = p.map(q => q[1]); return [Math.min(...X) - r, Math.min(...Z) - r, Math.max(...X) + r, Math.max(...Z) + r, r]; }), out = [];
  for (const g of spuren) { let z = null;
    g.p.forEach(([x, y], i) => strassen.forEach(({ s, p }, k) => { const c = kasten[k]; if (x < c[0] || x > c[2] || y < c[1] || y > c[3]) return;
      let d = 1e9, t = null; for (let j = 1; j < p.length; j++) { const u = ab(p[j - 1], p[j]), q = Math.min(u[2], Math.max(0, (x - p[j - 1][0]) * u[0] + (y - p[j - 1][1]) * u[1])), e = Math.hypot(p[j - 1][0] + u[0] * q - x, p[j - 1][1] + u[1] * q - y); if (e < d) { d = e; t = u; } }
      if (d > c[4]) return; if (!z || i - z.bis > 4) out.push(z = { g, von: i, bis: i, wege: new Map() }); z.bis = i; const w = z.wege.get(k); if (!w || d < w.d) z.wege.set(k, { d, x, z: y, dx: t[0], dz: t[1], b: s.b ?? 1 }); })); }
  for (const u of out) u.wege = [...u.wege.values()];
  return out;
}

// What is wrong with this layout? besetzt(x, z) names whatever stands there (or returns ''). Empty list = fine.
export function maengel(spuren, zonen, besetzt = () => '') {
  const out = [];
  for (const g of spuren) { if (radius(g.p) < ENGSTE) out.push('Die Kurve ist zu eng für den Zug.');
    const z = zonen.filter(u => u.g === g); if (z.some(u => (u.bis - u.von) * laenge(g.p) > LAENGSTE)) out.push('Schiene und Straße liegen aufeinander. Bitte quer kreuzen.');
    for (let i = 0; i < g.p.length; i += 2) { if (z.some(u => i >= u.von && i <= u.bis)) continue; const t = tangente(g.p, i), was = [0, 0.3, -0.3].map(q => besetzt(g.p[i][0] - t[1] * q, g.p[i][1] + t[0] * q)).find(Boolean); if (was) { out.push(`Da steht etwas im Weg: ${was}.`); break; } } }
  return out;
}

// One mesh for everything. hoehe(x, z) = ground.
export function formen(THREE, spuren, zonen, hoehe) {
  const pos = [], col = [], idx = [], C = new THREE.Color(), n = () => pos.length / 3;
  const zieh = (p, von, bis, profil, farbe) => { if (bis <= von) return; C.set(farbe); const reihe = [];   // pulls a cross-section [[sideways, up], ...] along the points; hard edges across, smooth along
    for (let i = von; i <= bis; i++) { const t = tangente(p, i), y = hoehe(p[i][0], p[i][1]); reihe.push(profil.map(([q, h]) => [p[i][0] - t[1] * q, y + h, p[i][1] + t[0] * q])); }
    for (let k = 0; k + 1 < profil.length; k++) { const a = n(); for (const r of reihe) for (const v of [r[k], r[k + 1]]) { pos.push(...v); col.push(C.r, C.g, C.b); } for (let i = 0; i + 1 < reihe.length; i++) { const b = a + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    for (const [r, um] of [[reihe[0], 1], [reihe.at(-1), 0]]) { const a = n(); for (const v of r) { pos.push(...v); col.push(C.r, C.g, C.b); } for (let k = 1; k + 1 < r.length; k++) idx.push(a, a + (um ? k + 1 : k), a + (um ? k : k + 1)); } };
  const kasten = ([x, y, z], [tx, tz], w, h, l, farbe) => { C.set(farbe); const e = (a, b, c) => [x + tx * a * w / 2 - tz * c * l / 2, y + b * h, z + tz * a * w / 2 + tx * c * l / 2];   // w along the track, l across
    for (const f of [[[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]]]) { const a = n(); for (const v of f) { pos.push(...e(...v)); col.push(C.r, C.g, C.b); } idx.push(a, a + 1, a + 2, a, a + 2, a + 3); } };
  const schiene = q => [[q - 0.014, 0.02], [q - 0.014, HOCH], [q + 0.014, HOCH], [q + 0.014, 0.02]], platte = q => q < 0 ? [[-0.6, -0.02], [-0.36, HOCH - 0.005], [-0.188, HOCH - 0.005], [-0.188, -0.02]] : [[0.188, -0.02], [0.188, HOCH - 0.005], [0.36, HOCH - 0.005], [0.6, -0.02]];
  spuren.forEach((g, nr) => { const p = g.p, e = p.length - 1, z = zonen.filter(u => u.g === g).sort((a, b) => a.von - b.von);
    for (const q of [-SPUR, SPUR]) zieh(p, 0, e, schiene(q), 0x8e96a1);
    let a = 0; for (const u of [...z, { von: e, bis: e }]) { zieh(p, a, u.von, [[-BREIT, -0.03], [-0.34, 0.018], [0.34, 0.018], [BREIT, -0.03]], 0xa79d8f); a = u.bis; }
    for (const u of z) { const von = Math.max(0, u.von - 1), bis = Math.min(e, u.bis + 1); for (const f of [platte(-1), platte(1), [[-0.146, -0.02], [-0.146, HOCH - 0.005], [0.146, HOCH - 0.005], [0.146, -0.02]]]) zieh(p, von, bis, f, 0xb9b2a6); }
    const l = laenge(p) * e, m = Math.max(1, Math.round(l / 0.185)); for (let k = 0; k < m; k++) { const w = (k + 0.5) / m * e, i = Math.min(e - 1, Math.floor(w)), [x, y] = [0, 1].map(c => p[i][c] + (p[i + 1][c] - p[i][c]) * (w - i)); if (z.some(u => i >= u.von - 1 && i <= u.bis + 1) || spuren.some((o, j) => j < nr && naechster(o.p, p[i])[0] < 0.22)) continue; kasten([x, hoehe(x, y), y], tangente(p, i), 0.08, 0.034, 0.56, 0x7d5638); } });
  // St Andrew's crosses: on the right-hand side of the road, one for each direction
  const kreuze = []; for (const u of zonen) for (const w of u.wege) { const t = tangente(u.g.p, Math.round((u.von + u.bis) / 2)), quer = Math.abs(w.dx * t[1] - w.dz * t[0]) || 1, vor = (0.62 + Math.sqrt(1 - Math.min(1, quer) ** 2) * w.b / 2) / Math.max(0.5, quer);
    for (const s of [-1, 1]) { const x = w.x - s * w.dx * vor - s * w.dz * (w.b / 2 + 0.14), z = w.z - s * w.dz * vor + s * w.dx * (w.b / 2 + 0.14); if (!kreuze.some(k => Math.hypot(k.x - x, k.z - z) < 0.5) && !spuren.some(g => naechster(g.p, [x, z])[0] < BREIT)) kreuze.push({ x, z, r: Math.atan2(-s * w.dx, -s * w.dz) }); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return { geo, kreuze };
}
