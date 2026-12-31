// Traffic of Tubetal: one list of everything that drives. People step aside for every vehicle, vehicles stop for whoever is still in front of them,
// oncoming ones pass on the right, at crossings the lower rank waits. Pure functions, no three.js (test: verkehr.test.mjs).
//   auto = { x, z, dx, dz, lang, breit, rang, an, v, quer }   dx, dz = direction of travel; quer = present shift to the right; rang: higher goes first
export const MENSCH = 0.29, SPUR = 0.05;
// a walker near a vehicle moves sideways out of its way, softly from about one length ahead or behind
// seite: 1 / -1 = the side this person stands on already and keeps, so nobody is moved through the vehicle
export function ausweichen(s, a, seite = 0) {
  const rx = s.x - a.x, rz = s.z - a.z, laengs = Math.abs(rx * a.dx + rz * a.dz), quer = -rx * a.dz + rz * a.dx, weit = a.breit / 2 + MENSCH, ende = a.lang / 2 + 1.05;
  if (laengs > ende || (seite ? seite * quer : Math.abs(quer)) > weit) return s;
  const u = Math.min(1, (ende - laengs) / 0.8), f = u * u * (3 - 2 * u), ziel = (seite || (quer > 0.1 ? 1 : -1)) * weit, w = (ziel - quer) * f;
  return { ...s, x: s.x - a.dz * w, z: s.z + a.dx * w };
}
const eck = (x, z, dx, dz, v, h, b) => [[v, b], [v, -b], [h, -b], [h, b]].map(([l, q]) => [x + dx * l - dz * q, z + dz * l + dx * q]);   // from l = h to l = v along the direction, b to each side
function schneidet(p, q) {   // two convex shapes, separating axis
  for (const s of [p, q]) for (let i = 0; i < s.length; i++) { const a = s[i], b = s[(i + 1) % s.length], nx = a[1] - b[1], nz = b[0] - a[0]; let p0 = 1e9, p1 = -1e9, q0 = 1e9, q1 = -1e9;
    for (const [x, z] of p) { const d = x * nx + z * nz; p0 = Math.min(p0, d); p1 = Math.max(p1, d); } for (const [x, z] of q) { const d = x * nx + z * nz; q0 = Math.min(q0, d); q1 = Math.max(q1, d); } if (p1 <= q0 || q1 <= p0) return false; }
  return true;
}
export const kasten = (a, plus = 0) => eck(a.x, a.z, a.dx, a.dz, a.lang / 2 + plus, -a.lang / 2 - plus, a.breit / 2 + plus);
export const beruehrt = (a, b) => schneidet(kasten(a), kasten(b));
const voraus = (a, von, bis) => { const l = []; for (let d = von; d <= bis + 1e-6; d += 0.25) l.push(kasten({ ...a, ...(a.vor?.(d) ?? { x: a.x + a.dx * d, z: a.z + a.dz * d }) }, 0.04)); return l; };   // where the vehicle will stand after d more units
export function verkehr() {
  const autos = [], weg = new Map(), trifft = (l, k) => l.some(p => k.some(q => schneidet(p, q)));
  return { autos, leute: () => [], neu: a => { autos.push(Object.assign(a, { an: false, v: 0, quer: SPUR, x: 0, z: 0, dx: 0, dz: 1, wartet: 0, wegen: null, laesst: null })); return a; },
    zeit: 0,
    platz(s, p = s) {   // where this person has to stand; between two vehicles: the nearest side that is clear of all of them
      let r = s; for (let i = 0; i < 2; i++) for (const a of autos) if (a.an) r = ausweichen(r, a, -(p.x - a.x) * a.dz + (p.z - a.z) * a.dx > 0 ? 1 : -1); if (r === s) return s;
      const drin = q => autos.some(a => { const x = q.x - a.x, z = q.z - a.z; return a.an && Math.abs(x * a.dx + z * a.dz) < a.lang / 2 + 0.1 && Math.abs(-x * a.dz + z * a.dx) < a.breit / 2 + 0.1; }); if (!drin(r)) return r;
      let best = r, bd = 1e9; for (const a of autos) { if (!a.an || Math.hypot(s.x - a.x, s.z - a.z) > 3) continue; const l = (p.x - a.x) * a.dx + (p.z - a.z) * a.dz; for (const w of [-1, 1]) for (const e of [0, 0.35]) { const b = w * (a.breit / 2 + MENSCH + e), q = { ...s, x: a.x + a.dx * l - a.dz * b, z: a.z + a.dz * l + a.dx * b }, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd && !drin(q)) { bd = d; best = q; } } } return best; },
    // with a name the step aside is remembered and never faster than 1.8 units a second, so nobody jumps
    weiche(s, name) {
      if (name == null) return this.platz(s); const m = weg.get(name) ?? { x: 0, z: 0, t: this.zeit }, z = this.platz(s, { x: s.x + m.x, z: s.z + m.z }), dt = this.zeit - m.t, dx = z.x - s.x - m.x, dz = z.z - s.z - m.z, d = Math.hypot(dx, dz), k = d < 1e-6 ? 0 : dt > 1 ? 1 : Math.min(1, 1.8 * dt / d);
      m.x += dx * k; m.z += dz * k; m.t = this.zeit;
      for (let i = 0; i < 3; i++) for (const a of autos) {   // last word: nobody ends up inside a vehicle, the shortest way out counts
        if (!a.an) continue; const rx = s.x + m.x - a.x, rz = s.z + m.z - a.z, l = rx * a.dx + rz * a.dz, q = -rx * a.dz + rz * a.dx, el = a.lang / 2 + 0.13 - Math.abs(l), eq = a.breit / 2 + 0.13 - Math.abs(q); if (el <= 0 || eq <= 0) continue;
        const wl = el < eq ? Math.sign(l || 1) * el : 0, wq = el < eq ? 0 : Math.sign(q || 1) * eq; m.x += a.dx * wl - a.dz * wq; m.z += a.dz * wl + a.dx * wq; }
       weg.set(name, m); return Math.abs(m.x) + Math.abs(m.z) < 1e-4 ? s : { ...s, x: s.x + m.x, z: s.z + m.z }; },
    // who or what stops this vehicle? null = free; leute = [{ x, z }] where they really stand
    halt(a, leute = this.leute()) {
      for (const p of leute) { const rx = p.x - a.x, rz = p.z - a.z, l = rx * a.dx + rz * a.dz; if (l > 0 && l < a.lang / 2 + 0.45 && Math.abs(-rx * a.dz + rz * a.dx) < a.breit / 2 + 0.1) return p; }
      const nah = voraus(a, 0.25, 0.5 + a.v * 0.4); let weit = null;
      for (const b of autos) { if (b === (a.ich ?? a) || !b.an || Math.hypot(a.x - b.x, a.z - b.z) > 7) continue; if (trifft(nah, [kasten(b)])) return b;
        if (b.rang > a.rang && b.v > 0.05 && trifft(weit ??= voraus(a, 0.25, 1.75), voraus(b, 0, 0.5 + b.v * 2))) return b; }   // crossing: the higher rank goes first
      return null; },
    // speed for the next step of dt seconds (below 0: it backs up to let a higher rank through) and the shift to the right
    schritt(a, dt, vmax, leute) {
      let q = a.basis ?? SPUR; for (const b of autos) { if (b === a || !b.an || a.dx * b.dx + a.dz * b.dz > -0.3) continue; const rx = b.x - a.x, rz = b.z - a.z, l = rx * a.dx + rz * a.dz; if (l > -(a.lang + b.lang) / 2 - 0.2 && l < 7 && Math.abs(-rx * a.dz + rz * a.dx) < 1.6) q = (a.breit + b.breit) / 4 + 0.05; }
      a.quer += Math.max(-0.2 * dt, Math.min(0.3 * dt, q - a.quer));
      const h = this.halt(a, leute); a.wegen = h; a.wartet = h ? a.wartet + dt : 0;
if (h?.lang && a.wartet > 2.5 && a.rang < h.rang && h.v < 0.05) { a.laesst = h; a.seit = this.zeit; }
      if (a.laesst) {   // makes room for the higher rank: back until its way is clear, then wait until it has gone by
        const b = a.laesst, wegB = voraus(b, 0, 3.2); if (!b.an || this.zeit - a.seit > 15 || !trifft(voraus(a, 0, 1.75), wegB)) a.laesst = null;
        else { a.v = 0; const r = a.vor?.(-0.35) ?? { x: a.x - a.dx * 0.35, z: a.z - a.dz * 0.35 }; return trifft([kasten(a, 0.06)], wegB) && !trifft([kasten({ ...a, ...r })], autos.filter(q => q !== a && q.an && q !== b).map(q => kasten(q))) ? -0.5 : 0; } }
      a.v = Math.max(0, a.v + Math.max(-6 * dt, Math.min(1.2 * dt, (h ? 0 : vmax) - a.v))); return a.v; } };
}
// Centre line with round corners through any points: { l, an(s) -> [x, z, dx, dz] }; ring = closed
export function strecke(e, r = 0.9, ring = true) {
  const p = [], n = e.length, d2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), zu = (a, b, w) => { const d = d2(a, b); return [a[0] + (b[0] - a[0]) / d * w, a[1] + (b[1] - a[1]) / d * w]; };
  e.forEach((q, i) => { if (!ring && (!i || i === n - 1)) return p.push(q); const v = e[(i + n - 1) % n], w = e[(i + 1) % n], k = Math.min(q[2] ?? r, d2(v, q) / 2, d2(q, w) / 2), a = zu(q, v, k), b = zu(q, w, k);
    for (let j = 0; j <= 12; j++) { const u = j / 12, g = 1 - u; p.push([g * g * a[0] + 2 * u * g * q[0] + u * u * b[0], g * g * a[1] + 2 * u * g * q[1] + u * u * b[1]]); } });
  if (ring) p.push(p[0]); const t = p.filter((q, i) => !i || d2(q, p[i - 1]) > 1e-6), s = [0]; for (let i = 1; i < t.length; i++) s.push(s[i - 1] + d2(t[i - 1], t[i])); const l = s.at(-1);
  return { l, an(q) { q = ring ? ((q % l) + l) % l : Math.min(l, Math.max(0, q)); let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; s[m] <= q ? a = m : b = m; } const d = s[b] - s[a], u = (q - s[a]) / d, dx = (t[b][0] - t[a][0]) / d, dz = (t[b][1] - t[a][1]) / d; return [t[a][0] + dx * d * u, t[a][1] + dz * d * u, dx, dz]; } };
}
// puts a vehicle on its line: both axles stay on it, shifted to the right by a.quer
export function setze(a, weg, s, achse) {
  const h = weg.an(s - achse), f = weg.an(s + achse), q = a.quer, hx = h[0] - h[3] * q, hz = h[1] + h[2] * q, fx = f[0] - f[3] * q, fz = f[1] + f[2] * q, d = Math.hypot(fx - hx, fz - hz) || 1;
  a.vor = u => { const o = { quer: a.quer }; setze(o, weg, s + u, achse); return { x: o.x, z: o.z, dx: o.dx, dz: o.dz }; };
  a.x = (hx + fx) / 2; a.z = (hz + fz) / 2; a.dx = (fx - hx) / d; a.dz = (fz - hz) / d; return a;
}
// The one traffic of the page; the page sets VERKEHR.leute = () => [{ x, z }] (everybody who is on foot right now)
export const VERKEHR = verkehr();
