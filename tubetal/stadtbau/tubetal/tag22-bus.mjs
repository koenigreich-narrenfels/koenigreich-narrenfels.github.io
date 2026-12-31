// The bus of EsraVardar-f3z (owner 30.12.: "Gib ihm einen Bus mit den er durch Tubetal fährt"). It drives a closed loop on the town's
// existing roads. The page asks weiche() for every walker: people step aside for the bus, the driver is not shown a second time on foot.
const FAHRER = 'EsraVardar-f3z', RADIUS = 0.9, V = 1.2, ACHSE = 0.5, NASE = 0.85;   // 6 m long at 0.5 units = 1.75 m: a longer one would cut the corners of the 1-unit streets
export const SPUR = 0.05;
export const ECKEN = [[13.5, 27.5], [20.5, 27.5], [20.5, 20.5], [27.5, 20.5], [27.5, 13.5], [41.5, 13.5], [41.5, 41.5], [13.5, 41.5], [13.5, 62.5], [41.5, 62.5], [41.5, 48.5], [13.5, 48.5]];
export function strecke(ecken = ECKEN, r = RADIUS) {   // closed centre line with round corners: { l, an(s) -> [x, z, dx, dz] }
  const p = [], n = ecken.length, zu = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) / d * r, a[1] + (b[1] - a[1]) / d * r]; };
  ecken.forEach((e, i) => { const a = zu(e, ecken[(i + n - 1) % n]), b = zu(e, ecken[(i + 1) % n]);
    for (let k = 0; k <= 12; k++) { const u = k / 12, v = 1 - u; p.push([v * v * a[0] + 2 * u * v * e[0] + u * u * b[0], v * v * a[1] + 2 * u * v * e[1] + u * u * b[1]]); } });
  p.push(p[0]); const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const l = s.at(-1);
  return { l, an(q) { q = ((q % l) + l) % l; let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; s[m] <= q ? a = m : b = m; }
    const d = s[b] - s[a], u = (q - s[a]) / d, dx = (p[b][0] - p[a][0]) / d, dz = (p[b][1] - p[a][1]) / d;
    return [p[a][0] + dx * d * u, p[a][1] + dz * d * u, dx, dz]; } };
}
// a walker near the bus moves sideways to at least 0.55 from its middle, softly from 1.9 ahead or behind
export function ausweichen(s, bus) {
  const rx = s.x - bus.x, rz = s.z - bus.z, laengs = Math.abs(rx * bus.dx + rz * bus.dz), quer = -rx * bus.dz + rz * bus.dx;
  if (laengs > 1.9 || Math.abs(quer) > 0.55) return s;
  const u = Math.min(1, (1.9 - laengs) / 0.8), f = u * u * (3 - 2 * u), ziel = quer > 0.1 ? 0.55 : -0.55, w = (ziel - quer) * f;
  return { ...s, x: s.x - bus.dz * w, z: s.z + bus.dx * w };
}
export function add({ THREE, gruppe, nameLabel, glow, mayor, manni, namen }) {
  const bus = new THREE.Group(), wagen = new THREE.Group(), weg = strecke(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); gruppe.add(bus); wagen.scale.set(1.43, 1.6, 1.73); bus.add(wagen);
  const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; wagen.add(o); return o; };
  const bx = (sx, sy, sz, mat, x, y, z) => m(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z), gelb = M(0xf5b81f), rot = M(0xd9402e), glas = new THREE.MeshStandardMaterial({ color: 0x9fd8ef, roughness: 0.2, transparent: true, opacity: 0.45 }), dunkel = M(0x26262c);
  bx(0.4, 0.2, 0.96, gelb, 0, 0.18, 0); bx(0.41, 0.035, 0.97, rot, 0, 0.2, 0);                 // body, stripe
  for (const x of [-0.19, 0.19]) for (const z of [-0.46, -0.16, 0.14, 0.46]) bx(0.02, 0.2, 0.025, gelb, x, 0.38, z);   // window posts
  bx(0.37, 0.19, 0.92, glas, 0, 0.375, 0).castShadow = false; bx(0.42, 0.05, 0.98, gelb, 0, 0.495, 0); bx(0.3, 0.03, 0.8, rot, 0, 0.53, 0);
  for (const z of [-0.3, -0.05]) for (const x of [-0.09, 0.09]) bx(0.12, 0.14, 0.05, rot, x, 0.33, z);   // seats
  const raeder = []; for (const x of [-0.19, 0.19]) for (const z of [-ACHSE, ACHSE]) { const o = m(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14), dunkel, x, 0.08, z); o.rotation.z = Math.PI / 2; raeder.push(o); m(new THREE.BoxGeometry(0.055, 0.05, 0.05), M(0xd8d8de), x, 0.08, z); }
  for (const x of [-0.13, 0.13]) { m(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), glow(0xfff2c0), x, 0.17, 0.485).rotation.x = Math.PI / 2; m(new THREE.BoxGeometry(0.05, 0.03, 0.02), glow(0xff3a2a), x, 0.17, -0.485); }
  bx(0.2, 0.05, 0.015, glow(0xffb648), 0, 0.495, 0.492);                                       // destination sign
  const haut = M(0xf2c49b); m(new THREE.SphereGeometry(0.062, 14, 10), haut, -0.08, 0.42, 0.26); m(new THREE.CapsuleGeometry(0.055, 0.06, 4, 8), M(0x2f5f9e), -0.08, 0.31, 0.25);   // the driver with a cap
  m(new THREE.CylinderGeometry(0.064, 0.066, 0.03, 14), M(0x1f3557), -0.08, 0.465, 0.26); bx(0.08, 0.012, 0.05, M(0x1f3557), -0.08, 0.455, 0.32);
  for (const x of [-0.13, -0.03]) bx(0.022, 0.022, 0.11, haut, x, 0.345, 0.32); const lenk = m(new THREE.TorusGeometry(0.05, 0.009, 6, 16), dunkel, -0.08, 0.35, 0.375); lenk.rotation.x = -0.5;
  const schild = nameLabel(`${FAHRER} · Busfahrer`); schild.position.set(0, 1.25, 0); bus.add(schild);
  let s = 0, v = V, halt = 0; const b = { x: 0, z: 0, dx: 0, dz: 1, an: false };
  window.__bus = { ort: b, strecke: weg, weiche: (st, name) => !b.an ? st : name === FAHRER ? null : ausweichen(st, b) };
  return { update(t, dt) {
    b.an = namen().includes(FAHRER); bus.visible = b.an; if (!b.an) return;
    const blockiert = [mayor, manni].some(g => { if (!g?.visible) return false; const rx = g.position.x - b.x, rz = g.position.z - b.z, l = rx * b.dx + rz * b.dz; return l > 0 && l < NASE + 0.8 && Math.abs(-rx * b.dz + rz * b.dx) < 0.5; });
    halt = blockiert ? halt + dt : 0; const soll = blockiert && halt < 20 ? 0 : V;            // waits for the mayor and Manni; shortcut: after 20 s it drives on, give them weiche() if they ever park on the road
    v += Math.max(-3 * dt, Math.min(1.2 * dt, soll - v)); s += v * dt;
    const h = weg.an(s - ACHSE), f = weg.an(s + ACHSE), hx = h[0] - h[3] * SPUR, hz = h[1] + h[2] * SPUR, fx = f[0] - f[3] * SPUR, fz = f[1] + f[2] * SPUR, d = Math.hypot(fx - hx, fz - hz);
    b.x = (hx + fx) / 2; b.z = (hz + fz) / 2; b.dx = (fx - hx) / d; b.dz = (fz - hz) / d;
    bus.position.set(b.x, 0.064 + 0.004 * Math.sin(t * 17) * v, b.z); bus.rotation.y = Math.atan2(b.dx, b.dz);
    for (const r of raeder) r.rotation.x += v * dt / 0.13;
  } };
}
