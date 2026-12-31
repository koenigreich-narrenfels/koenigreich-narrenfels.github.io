// Free road network: roads are polylines (curves), not tiles. Pure functions, no three.js (test: netz.test.mjs).
// strasse = { p: [[x, z], ...], b: width, art: 'strasse' | 'weg' }   'weg' = dirt lane, scenery only: nobody walks a daily route on it.

// Old tile grid -> polylines from crossing to crossing, 90 degree bends become arcs.
export function ausKacheln(istStrasse, x0, z0, x1, z1, b = 1) {
  const k = (x, z) => x + '|' + z, da = new Map();
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (istStrasse(x, z)) da.set(k(x, z), [x, z]);
  const nb = ([x, z]) => [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(q => da.has(k(...q)));
  const ende = q => nb(q).length !== 2, out = [], weg = new Set(), kante = (a, c) => [k(...a), k(...c)].sort().join('>');
  const lauf = (a, c) => {
    const pts = [a]; let v = a, w = c;
    for (;;) {
      weg.add(kante(v, w)); pts.push(w); if (ende(w)) break;
      const n = nb(w).find(q => k(...q) !== k(...v)); if (!n || weg.has(kante(w, n))) break; v = w; w = n;
    }
    out.push({ p: runden(ecken(pts.map(([x, z]) => [x + 0.5, z + 0.5])), 1.2), b, art: 'strasse' });
  };
  for (const q of da.values()) if (ende(q)) for (const n of nb(q)) if (!weg.has(kante(q, n))) lauf(q, n);
  for (const q of da.values()) for (const n of nb(q)) if (!weg.has(kante(q, n))) lauf(q, n);   // closed rings without a crossing
  return out;
}
const ecken = p => p.filter((q, i) => !i || i === p.length - 1 || (q[0] - p[i - 1][0]) * (p[i + 1][1] - q[1]) !== (q[1] - p[i - 1][1]) * (p[i + 1][0] - q[0]));
function runden(p, r) {
  const out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], u = einheit(b, a), v = einheit(b, c), d = Math.min(r, u[2] / 2, v[2] / 2);
    const s = [b[0] + u[0] * d, b[1] + u[1] * d], e = [b[0] + v[0] * d, b[1] + v[1] * d];
    for (let t = 0; t <= 4; t++) { const f = t / 4, g = 1 - f; out.push([g * g * s[0] + 2 * g * f * b[0] + f * f * e[0], g * g * s[1] + 2 * g * f * b[1] + f * f * e[1]]); }
  }
  out.push(p.at(-1)); return out;
}
const einheit = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l, l]; };

// A smooth curve through the points (Catmull-Rom), sampled about every `schritt` tiles. Two points stay a straight line.
export function kurve(p, schritt = 0.25) {
  if (p.length < 2) return p.slice();
  const out = [], g = i => p[Math.min(p.length - 1, Math.max(0, i))];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / schritt));
    for (let j = 0; j < n; j++) { const t = j / n;
      out.push([0, 1].map(k => p.length === 2 ? b[k] + (c[k] - b[k]) * t : 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  }
  out.push(p.at(-1)); return out;
}

// kinds that are no part of the graph: dirt lanes, side streets between the houses (too narrow for bus and fire truck), runway and taxiway
export const OHNE = new Set(['weg', 'neben', 'bahn', 'rollbahn']);
// Walking graph: nodes about one tile apart; roads that meet or cross are linked. links.length >= 3 marks a crossing.
export function graph(strassen) {
  const nodes = [], feld = new Map(), nah = (x, z, r) => {
    let best = null, bd = r; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const n of feld.get(Math.floor(x) + i + '|' + (Math.floor(z) + j)) ?? []) { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = n; } }
    return best; };
  const link = (a, b) => { if (a !== b && !a.links.includes(b)) { a.links.push(b); b.links.push(a); } };
  for (const s of strassen) {
    if (OHNE.has(s.art)) continue;
    const fein = kurve(s.p, 1); let v = null;
    for (const [x, z] of fein) {
      let n = nah(x, z, 0.55);
      if (!n) { n = { x, z, links: [] }; nodes.push(n); const k = Math.floor(x) + '|' + Math.floor(z); if (!feld.has(k)) feld.set(k, []); feld.get(k).push(n); }
      if (v) link(v, n); v = n;
    }
  }
  return nodes;
}

// Shortest way over the graph (breadth first: the nodes are evenly spaced).
// zu(node) = true closes a node, so a round trip can come back on other streets
export function weg(nodes, von, nach, zu = null) {
  const nahe = q => nodes.reduce((a, b) => Math.hypot(a.x - q.x, a.z - q.z) <= Math.hypot(b.x - q.x, b.z - q.z) ? a : b);
  if (!nodes.length) return [nach];
  const a = nahe(von), e = nahe(nach), vor = new Map([[a, null]]);
  for (const [n] of vor) { if (n === e) break; for (const m of n.links) if (!vor.has(m) && (m === e || !zu?.(m))) vor.set(m, n); }
  if (!vor.has(e)) return [];
  const out = []; for (let n = e; n; n = vor.get(n)) out.unshift({ x: n.x, z: n.z });
  return out;
}
