// Flights from the airfield: taxi, take-off to the south, once round the town, landing from the south, back into the hangar. No three.js (test: verkehr.test.mjs).
import { strecke } from './verkehr.mjs';
const catmull = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
// home = parked middle { x, z }, nose to +z of `vorn`; bahn = [[x, z] north, [x, z] south]; taxi = points of the taxiway from the hangar to the runway
export function flugplan({ home, vorn, bahn, taxi, y0 = 0.11, weit = [48, 62] }) {
  const N = bahn[0][1] < bahn.at(-1)[1] ? bahn[0] : bahn.at(-1), S = N === bahn[0] ? bahn.at(-1) : bahn[0], bx = N[0], tz = taxi.at(-1)[1], F = [], DT = 0.05;
  const rein = (x, y, z, dx, dy, dz, v) => F.push([x, y, z, dx, dy, dz, v]);
  const rolle = (weg, v0, v1, rueck = 1) => { let s = 0, v = 0; while (s < weg.l - 1e-3) { v = Math.min(v0, v + DT * 1.2, Math.max(v1, Math.sqrt(2 * 0.8 * (weg.l - s)) + 0.03)); s = Math.min(weg.l, s + v * DT); const [x, z, dx, dz] = weg.an(s); rein(x, y0, z, dx * rueck, 0, dz * rueck, v); } };
  const dreh = (x, z, a, b) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)), n = Math.ceil(Math.abs(d) / (0.9 * DT)); for (let i = 1; i <= n; i++) { const w = a + d * i / n; rein(x, y0, z, Math.sin(w), 0, Math.cos(w), 0); } }, h = Math.atan2(vorn[0], vorn[1]);
  // out: along the taxiway, up to the north end, round on the turning pad
  const vor = [home.x + vorn[0] * 1.6, home.z + vorn[1] * 1.6], mitte = taxi.slice(3, -1);
  rolle(strecke([[home.x, home.z], vor, ...mitte, [bx, tz], [bx, N[1] + 1.4]], 0.7, false), 1.3, 0.05); dreh(bx, N[1] + 1.4, Math.PI, 0);
  // in the air: y is held at the ground until the lift-off point and from the touch-down point on
  const ab = N[1] + 1.4, hoch = ab + 14, auf = S[1] - 3, L = bx - 7, [X, Z] = weit;
  const P = [[bx, y0, ab], [bx, y0, ab + 7], [bx, y0, hoch], [bx, 0.9, hoch + 4], [bx, 2.8, hoch + 10], [bx + 3, 4.6, Z - 4], [bx + 14, 5.8, Z + 3], [24, 6.4, Z + 5], [X - 6, 6.6, Z - 1], [X, 6.6, Z - 14], [X, 6.6, 34], [X - 2, 6.6, 16], [X - 14, 6.8, 5], [24, 6.8, 2], [6, 6.8, 3], [L + 2, 6.8, 12], [L - 1, 6.8, 26], [L - 1, 6.4, 46], [L, 5.6, Z + 1], [L + 3.4, 4.8, Z + 7.5], [bx + 0.2, 3.9, Z + 5], [bx, 2.6, Z - 3], [bx, 1.1, auf + 5.5], [bx, y0, auf], [bx, y0, auf - 7], [bx, y0, tz + 1.2]];
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const g = k => P[Math.min(P.length - 1, Math.max(0, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let j = 0; j < 24; j++) { const t = j / 24, boden = b[1] === y0 && c[1] === y0; Q.push([catmull(a[0], b[0], c[0], d[0], t), boden ? y0 : Math.max(y0, catmull(a[1], b[1], c[1], d[1], t)), catmull(a[2], b[2], c[2], d[2], t)]); } } Q.push(P.at(-1));
  const s = [0]; for (let i = 1; i < Q.length; i++) s.push(s[i - 1] + Math.hypot(...[0, 1, 2].map(k => Q[i][k] - Q[i - 1][k]))); const l = s.at(-1), run = hoch - ab, aus = auf - tz - 1.2;
  let q = 0, i = 1; while (q < l - 1e-3) { const v = Math.min(9, Math.sqrt(2 * 1.3 * q) + 0.05, Math.sqrt(1 + 2 * 1.0 * (l - q))); q = Math.min(l, q + v * DT); while (i < s.length - 1 && s[i] < q) i++;
    const u = (q - s[i - 1]) / (s[i] - s[i - 1] || 1), a = Q[i - 1], b = Q[i], k = Math.min(Q.length - 1, i + 6), c = Q[Math.max(0, i - 7)], d = Math.hypot(Q[k][0] - c[0], Q[k][1] - c[1], Q[k][2] - c[2]) || 1, tief = q < run || q > l - aus;
    rein(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, (Q[k][0] - c[0]) / d, tief ? 0 : (Q[k][1] - c[1]) / d, (Q[k][2] - c[2]) / d, v); }
  // in: taxiway, turn in front of the hangar, pushed back
  rolle(strecke([[bx, tz + 1.2], [bx, tz], ...mitte.slice().reverse(), vor], 0.7, false), 1.3, 0.05); { const e = F.at(-1); dreh(e[0], e[2], Math.atan2(e[3], e[5]), h); } rolle(strecke([vor, [(vor[0] + home.x) / 2, (vor[1] + home.z) / 2], [home.x, home.z]], 0.3, false), 0.6, 0.05, -1);
  return { dauer: (F.length - 1) * DT, an(t) { const f = Math.min(F.length - 1, Math.max(0, t / DT)), i = Math.floor(f), a = F[i], b = F[Math.min(F.length - 1, i + 1)], u = f - i, c = F[Math.max(0, i - 12)], d = F[Math.min(F.length - 1, i + 12)], w = a.map((v, k) => v + (b[k] - v) * u);
    return { x: w[0], y: w[1], z: w[2], dx: w[3], dy: w[4], dz: w[5], v: w[6], luft: w[1] > y0 + 0.02, kurve: w[1] > y0 + 0.4 ? Math.max(-0.7, Math.min(0.7, (c[5] * d[3] - c[3] * d[5]) * 1.6)) : 0 }; } };
}
