// Yard props for the moon town Tokmond (space theme). Sibling of deko-instad.mjs; no imports: everything comes through ctx.
// Units: footprint x,z in -0.18..0.18, height <= 0.7, ground y = 0, visible sides face +x / +z.

const PI = Math.PI, TAU = Math.PI * 2;
const GEO = new WeakMap();   // unit geometries per THREE namespace
const unit = T => {
  if (!GEO.has(T)) GEO.set(T, {
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    tub: new T.CylinderGeometry(0.5, 0.4, 1, 10),
    sph: new T.SphereGeometry(0.5, 10, 7),
    cone: new T.ConeGeometry(0.5, 1, 7),
    cone4: new T.ConeGeometry(0.5, 1, 4),
    dome: new T.SphereGeometry(0.5, 12, 6, 0, TAU, 0, PI / 2),
    tor: new T.TorusGeometry(0.5, 0.09, 5, 14),
  });
  return GEO.get(T);
};
// shorthand adders: k.box(color, x, y, z, sx, sy, sz); positions are mesh centres, sizes are full extents
const kit = ctx => {
  const u = unit(ctx.THREE), mk = g => (c, x, y, z, sx = 1, sy = sx, sz = sx) => ctx.add(g, c, x, y, z, sx, sy, sz);
  return { T: ctx.THREE, u, box: mk(ctx.box), rb: mk(ctx.rbox), cyl: mk(u.cyl), cyl6: mk(u.cyl6), tub: mk(u.tub), sph: mk(u.sph), cone: mk(u.cone), cone4: mk(u.cone4), dome: mk(u.dome), tor: mk(u.tor) };
};
const gk = (g, u, box) => {
  const mk = geo => (c, x, y, z, sx = 1, sy = sx, sz = sx) => g.p(geo, c, x, y, z, sx, sy, sz);
  return { box: mk(box), cyl: mk(u.cyl), sph: mk(u.sph), cone: mk(u.cone), tor: mk(u.tor), dome: mk(u.dome) };
};
const rot = (m, x = 0, y = 0, z = 0) => (m.rotation.set(x, y, z), m);
const frac = v => v - Math.floor(v);
// shared materials per THREE namespace: glowing (emissive) and translucent glass
const MATS = new WeakMap();
const mx = (T, c, em, op) => {
  if (!MATS.has(T)) MATS.set(T, new Map());
  const M = MATS.get(T), key = c + ':' + em + ':' + op;
  if (!M.has(key)) M.set(key, new T.MeshStandardMaterial({ color: c, emissive: em ? c : 0x000000, emissiveIntensity: em, flatShading: true, transparent: op < 1, opacity: op, roughness: em ? 0.5 : 0.25 }));
  return M.get(key);
};
const glow = (T, c, op = 1) => mx(T, c, 0.85, op);
const glass = (T, c = 0xbfeaff, op = 0.35) => mx(T, c, 0, op);
const L = (m, mat) => (m.material = mat, m);
// cylinder between two points
const bar = (k, c, a, b, w) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
  const m = k.cyl(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, len, w);
  m.quaternion.setFromUnitVectors(new k.T.Vector3(0, 1, 0), new k.T.Vector3(dx / len, dy / len, dz / len));
  return m;
};

const WHITE = 0xeef1f7, PASTEL = 0xc9d6ee, MINT = 0xbfe3d4, STEEL = 0x8a90a0, STEEL2 = 0x6c7284, NAVY = 0x2a3050, ORANGE = 0xd07a3a, CYAN = 0x6af0ff, GREEN = 0x4fae5c, ROCK = 0x4a4a58, DUST = 0xa7a2a0, YEL = 0xf2d060;

// 3D-Druck-Laden print cycle, shared by druckstation + holotheke (seconds): order tap 0.3, arm prints 0.9-5.9, trophy pops 5.9-6.7, then hovers;
// the free-running loop is 12 s (trophy shrinks away from 11.2). A film can drive it: globalThis.__druckT = seconds since the loop start (negative = idle).
const DRUCK = { loop: 12, tap: 0.3, start: 0.9, end: 5.9, pop: 0.8, vanish: 11.2 };
const druckU = (t, ph) => { const o = globalThis.__druckT; return typeof o === 'number' ? o : (t + ph) % DRUCK.loop; };
const clamp01 = v => Math.min(1, Math.max(0, v)), sstep = v => (v = clamp01(v), v * v * (3 - 2 * v));
const GOLD = 0xffc928;
// trophy parts bottom-up: [shape, width, height, y0]
const POKAL = [['cyl', 0.09, 0.014, 0], ['cyl', 0.022, 0.05, 0.014], ['tub', 0.075, 0.07, 0.064]], POKAL_H = 0.134;

const PROPS = {
  mondrover(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(WHITE, 0, 0.1, 0, 0.26, 0.06, 0.15);
    k.box(PASTEL, -0.03, 0.15, 0, 0.12, 0.05, 0.12);
    k.box(0x9fdcf0, 0.032, 0.155, 0, 0.012, 0.035, 0.09);
    k.box(ctx.accent, 0, 0.11, 0.076, 0.26, 0.02, 0.004);
    k.box(NAVY, 0, 0.07, 0, 0.2, 0.025, 0.2);
    [-0.09, 0, 0.09].forEach(x => [-1, 1].forEach(s => {
      rot(k.cyl(NAVY, x, 0.045, s * 0.09, 0.09, 0.035, 0.09), PI / 2, 0, 0);
      rot(k.cyl(STEEL, x, 0.045, s * 0.11, 0.04, 0.008, 0.04), PI / 2, 0, 0);
    }));
    k.dome(STEEL, 0.09, 0.135, 0, 0.07, 0.03, 0.07);
    const g = ctx.live((o, t) => { t += ctx.ph; o.rotation.z = Math.sin(t * 3) * 0.2; o.rotation.x = Math.cos(t * 2.3) * 0.12; });
    g.position.set(-0.1, 0.13, -0.04);
    const q = gk(g, k.u, ctx.box);
    q.box(STEEL2, 0, 0.1, 0, 0.008, 0.2, 0.008);
    q.sph(glow(T, CYAN), 0, 0.205, 0, 0.032);
  },

  schuessel(ctx) {
    const k = kit(ctx);
    k.box(STEEL, 0, 0.02, 0, 0.26, 0.04, 0.2);
    k.cyl(WHITE, 0, 0.17, 0, 0.06, 0.26, 0.06);
    k.box(ctx.accent, 0.1, 0.05, 0.06, 0.05, 0.05, 0.05);
    k.box(NAVY, -0.1, 0.07, 0.05, 0.05, 0.06, 0.05);
    const g = ctx.live((o, t) => { o.rotation.y = (t + ctx.ph) * 0.4; });
    g.position.set(0, 0.34, 0);
    const q = gk(g, k.u, ctx.box);
    q.sph(STEEL2, 0, 0, 0, 0.08);
    rot(q.dome(WHITE, 0.02, 0.06, 0, 0.24, 0.1, 0.24), 0, 0, PI - 0.6);
    rot(q.cyl(STEEL2, 0.05, 0.03, 0, 0.01, 0.1, 0.01), 0, 0, -0.9);
    q.sph(ctx.accent, 0.08, 0.06, 0, 0.03);
  },

  sauerstoff(ctx) {
    const k = kit(ctx);
    k.box(STEEL2, 0, 0.015, 0, 0.34, 0.03, 0.12);
    [-0.09, 0, 0.09].forEach((x, i) => {
      k.cyl(ORANGE, x, 0.23, 0.0, 0.08, 0.38, 0.08);
      k.dome(ORANGE, x, 0.42, 0.0, 0.08, 0.06, 0.08);
      k.cyl(i === 1 ? ctx.accent : WHITE, x, 0.32, 0.0, 0.084, 0.04, 0.084);
      k.box(NAVY, x, 0.46, 0, 0.03, 0.03, 0.03);
    });
    [0.14, 0.32].forEach(y => k.box(STEEL, 0, y, 0.045, 0.32, 0.02, 0.012));
    [-0.15, 0.15].forEach(x => k.box(STEEL, x, 0.22, 0.0, 0.016, 0.4, 0.016));
  },

  treibstoff(ctx) {
    const k = kit(ctx);
    [-0.09, 0.09].forEach(x => { k.box(STEEL2, x, 0.04, 0, 0.04, 0.08, 0.14); });
    rot(k.cyl(WHITE, 0, 0.17, 0, 0.17, 0.3, 0.17), 0, 0, PI / 2);
    [-1, 1].forEach(s => rot(k.dome(WHITE, s * 0.15, 0.17, 0, 0.17, 0.05, 0.17), 0, 0, -s * PI / 2));
    k.cyl(ctx.accent, 0.04, 0.17, 0, 0.176, 0.04, 0.176).rotation.z = PI / 2;
    k.cyl(STEEL, 0.1, 0.285, 0.0, 0.05, 0.05, 0.05);
    bar(k, STEEL, [0.1, 0.3, 0], [0.1, 0.4, 0], 0.03);
    bar(k, STEEL, [0.1, 0.4, 0], [0.1, 0.4, 0.12], 0.03);
    bar(k, STEEL, [0.1, 0.4, 0.12], [0.1, 0.05, 0.12], 0.03);
    k.cyl(ORANGE, 0.1, 0.22, 0.12, 0.07, 0.03, 0.07).rotation.z = PI / 2;
    k.box(NAVY, 0.1, 0.02, 0.12, 0.08, 0.03, 0.06);
  },

  frachtkiste(ctx) {
    const k = kit(ctx);
    k.box(STEEL, 0, 0.12, 0, 0.32, 0.24, 0.24);
    k.box(ctx.accent, 0, 0.12, 0.121, 0.32, 0.05, 0.004);
    k.box(ctx.accent, 0.161, 0.12, 0, 0.004, 0.05, 0.24);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => k.box(NAVY, sx * 0.155, 0.125, sz * 0.115, 0.024, 0.25, 0.024));
    k.box(NAVY, 0, 0.245, 0, 0.3, 0.012, 0.22);
    k.box(WHITE, -0.1, 0.17, 0.123, 0.07, 0.04, 0.004);
    k.box(STEEL2, 0.08, 0.09, 0.123, 0.08, 0.012, 0.01);
  },

  kistenstapel(ctx) {
    const k = kit(ctx);
    k.box(STEEL, 0, 0.09, 0, 0.3, 0.18, 0.22);
    k.box(NAVY, 0, 0.012, 0, 0.3, 0.024, 0.22);
    rot(k.box(PASTEL, -0.01, 0.26, 0, 0.22, 0.16, 0.18), 0, 0.25, 0);
    rot(k.box(ORANGE, 0.02, 0.4, 0.0, 0.15, 0.12, 0.14), 0, -0.2, 0);
    k.box(ctx.accent, 0, 0.09, 0.111, 0.3, 0.04, 0.004);
    k.box(NAVY, 0.151, 0.09, 0, 0.004, 0.04, 0.22);
    k.box(WHITE, 0.07, 0.4, 0.075, 0.05, 0.03, 0.006);
  },

  solarpanel(ctx) {
    const k = kit(ctx);
    k.box(STEEL2, 0, 0.015, 0, 0.18, 0.03, 0.14);
    k.cyl(STEEL, 0, 0.2, -0.02, 0.035, 0.36, 0.035);
    rot(k.box(0x2a4a8a, 0, 0.4, 0.0, 0.34, 0.012, 0.24), 0.6, 0, 0);
    rot(k.box(WHITE, 0, 0.4, 0.0, 0.352, 0.01, 0.252), 0.6, 0, 0).position.y -= 0.002;
    for (let i = 1; i < 4; i++) rot(k.box(0x8fb4e8, -0.17 + i * 0.085, 0.403, 0.0, 0.006, 0.006, 0.23), 0.6, 0, 0);
    [-0.04, 0.04].forEach(z => rot(k.box(0x8fb4e8, 0, 0.404 + z * 0.0, z * 0.82, 0.33, 0.006, 0.006), 0.6, 0, 0).position.set(0, 0.4 + 0.0068 + z * 0.56, z * 0.83));
    k.box(ctx.accent, 0.1, 0.05, 0.08, 0.05, 0.05, 0.05);
  },

  landebake(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(STEEL2, 0, 0.02, 0, 0.2, 0.04, 0.2);
    k.cyl(WHITE, 0, 0.22, 0, 0.05, 0.4, 0.05);
    k.cyl(ctx.accent, 0, 0.12, 0, 0.056, 0.05, 0.056);
    k.cyl(ctx.accent, 0, 0.3, 0, 0.056, 0.05, 0.056);
    k.cyl(NAVY, 0, 0.43, 0, 0.09, 0.03, 0.09);
    k.dome(glass(T, 0xffe0c0, 0.5), 0, 0.445, 0, 0.1, 0.08, 0.1);
    [[0.11, 0.04], [-0.1, 0.07], [0.04, -0.1]].forEach(([x, z]) => k.sph(YEL, x, 0.02, z, 0.025, 0.015, 0.025));
    const g = ctx.live((o, t) => { o.visible = frac((t + ctx.ph) * 0.9) < 0.5; });
    g.position.set(0, 0.46, 0);
    const q = gk(g, k.u, ctx.box);
    q.sph(glow(T, 0xff5a3a), 0, 0, 0, 0.065);
    q.cone(glow(T, 0xff9a60, 0.5), 0, 0.045, 0, 0.05, 0.1, 0.05);
  },

  antenne(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.025, 0, 0.12, 0.05, 0.12);
    k.cyl(STEEL, 0, 0.33, 0, 0.018, 0.56, 0.018);
    [0.2, 0.34, 0.46].forEach((y, i) => { k.box(STEEL, 0, y, 0, 0.2 - i * 0.05, 0.01, 0.01); k.box(STEEL, 0, y + 0.02, 0, 0.01, 0.01, 0.2 - i * 0.05).position.y = y; });
    k.box(ctx.accent, 0, 0.1, 0.0, 0.04, 0.05, 0.04);
    L(k.sph(CYAN, 0, 0.64, 0, 0.07), glow(T, CYAN));
    k.box(NAVY, 0.06, 0.05, 0.05, 0.05, 0.06, 0.05);
  },

  roboterarm(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(NAVY, 0, 0.03, 0, 0.26, 0.06, 0.26);
    k.cyl(STEEL, 0, 0.07, 0, 0.18, 0.03, 0.18);
    k.box(ctx.accent, 0.1, 0.08, 0.08, 0.04, 0.04, 0.04);
    const g = ctx.live((o, t) => { o.rotation.y = Math.sin((t + ctx.ph) * 0.9) * 0.8; });
    g.position.set(0, 0.085, 0);
    const q = gk(g, k.u, ctx.box);
    q.box(WHITE, 0, 0.07, 0, 0.07, 0.14, 0.07);
    q.sph(ORANGE, 0, 0.16, 0, 0.09);
    rot(q.box(WHITE, 0.03, 0.26, 0, 0.05, 0.18, 0.05), 0, 0, -0.35);
    q.sph(ORANGE, 0.062, 0.34, 0, 0.065);
    rot(q.box(PASTEL, 0.1, 0.375, 0, 0.045, 0.1, 0.045), 0, 0, -1.0);
    q.box(STEEL, 0.15, 0.4, 0, 0.03, 0.02, 0.06);
    [-0.022, 0.022].forEach(z => q.box(STEEL2, 0.15, 0.37, z, 0.012, 0.05, 0.012));
    L(q.sph(CYAN, 0.075, 0.355, 0.03, 0.02), glow(T, CYAN));
  },

  werkbank(ctx) {
    const k = kit(ctx);
    k.box(STEEL, 0, 0.26, 0, 0.35, 0.03, 0.2);
    [[-0.15, -0.08], [0.15, -0.08], [-0.15, 0.08], [0.15, 0.08]].forEach(([x, z]) => k.box(NAVY, x, 0.12, z, 0.03, 0.24, 0.03));
    k.box(STEEL2, 0, 0.09, 0, 0.3, 0.02, 0.16);
    k.box(ctx.accent, 0.1, 0.12, 0.02, 0.08, 0.05, 0.08);
    k.box(WHITE, -0.08, 0.12, 0.0, 0.1, 0.05, 0.08);
    // hammer, wrench, small vise
    k.box(STEEL2, -0.07, 0.285, 0.05, 0.1, 0.014, 0.014);
    k.box(NAVY, -0.115, 0.3, 0.05, 0.03, 0.04, 0.03);
    rot(k.box(STEEL, 0.03, 0.278, 0.05, 0.1, 0.012, 0.02), 0, 0.5, 0);
    k.box(NAVY, 0.13, 0.31, -0.03, 0.05, 0.06, 0.07);
    k.box(ORANGE, 0.13, 0.35, -0.03, 0.03, 0.02, 0.07);
    k.box(STEEL2, -0.1, 0.58, -0.09, 0.2, 0.28, 0.01);
    k.box(STEEL, -0.1, 0.5, -0.08, 0.02, 0.1, 0.02);
    k.box(YEL, -0.04, 0.5, -0.08, 0.02, 0.09, 0.02);
  },

  teleskop(ctx) {
    const k = kit(ctx), T = k.T;
    const top = [0, 0.34, 0];
    [0, 1, 2].forEach(i => { const a = i * TAU / 3 + 0.5; bar(k, STEEL, top, [Math.cos(a) * 0.14, 0.01, Math.sin(a) * 0.14], 0.022); });
    k.cyl(NAVY, 0, 0.35, 0, 0.07, 0.04, 0.07);
    k.sph(STEEL2, 0, 0.38, 0, 0.06);
    rot(k.cyl(WHITE, 0.03, 0.45, 0, 0.09, 0.26, 0.09), 0, 0, -0.8);
    rot(k.cyl(ctx.accent, 0.116, 0.534, 0, 0.1, 0.04, 0.1), 0, 0, -0.8);
    rot(k.cyl(NAVY, -0.05, 0.37, 0, 0.05, 0.1, 0.05), 0, 0, -0.8);
    L(rot(k.cyl(CYAN, 0.123, 0.541, 0, 0.07, 0.01, 0.07), 0, 0, -0.8), glow(T, CYAN, 0.8));
    k.box(STEEL2, -0.035, 0.34, 0.0, 0.03, 0.03, 0.03);
  },

  kristall(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl6(ROCK, 0, 0.03, 0, 0.3, 0.06, 0.28);
    k.cone(0x3a3a48, 0.08, 0.06, 0.1, 0.1, 0.08, 0.1);
    const cs = glow(T, CYAN), cs2 = glow(T, ctx.accent);
    [[0, 0, 0.46, 0.1, 0, 0, cs], [0.09, 0.06, 0.3, 0.075, 0.2, 0.1, cs], [-0.09, 0.04, 0.34, 0.075, -0.15, 0.2, cs],
      [0.02, -0.09, 0.28, 0.065, 0.05, -0.25, cs2], [0.11, -0.04, 0.2, 0.055, 0.3, -0.1, cs], [-0.05, 0.12, 0.2, 0.055, -0.1, 0.3, cs]].forEach(([x, z, h, w, tz, tx, m]) => {
      const b = h * 0.6;
      rot(k.cyl6(m, x, 0.05 + b / 2, z, w, b, w), tx * 0.5, 0, -tz * 0.5);
      rot(k.cone(m, x + tz * 0.5 * (b + h * 0.2) * 0.45 * 0 + tz * 0.04, 0.05 + b + h * 0.2, z + tx * 0.04, w, h * 0.4, w), tx * 0.5, 0, -tz * 0.5);
    });
  },

  meteorit(ctx) {
    const k = kit(ctx), T = k.T;
    const hot = glow(T, 0xff8a30);
    k.sph(ROCK, 0, 0.1, 0, 0.28, 0.2, 0.24);
    k.sph(0x3a3a48, -0.06, 0.2, -0.02, 0.17, 0.14, 0.15);
    k.sph(0x55556a, 0.1, 0.07, 0.1, 0.12, 0.1, 0.11);
    k.sph(0x3a3a48, -0.1, 0.05, 0.1, 0.1, 0.08, 0.09);
    [[0.0, 0.13, 0.12, 0.09, 0.4], [0.05, 0.08, 0.125, 0.07, -0.6], [-0.05, 0.1, 0.123, 0.06, 1.1]].forEach(([x, y, z, w, a]) => L(rot(k.box(0, x, y, z, w, 0.012, 0.014), 0, 0, a), hot));
    L(rot(k.box(0, 0.14, 0.1, 0.03, 0.014, 0.07, 0.014), 0, -0.4, 0.5), hot);
    L(rot(k.box(0, -0.05, 0.255, -0.04, 0.012, 0.07, 0.014), 0.9, 0.3, 0.7), hot);
    k.tor(0x2a2a30, 0, 0.03, 0, 0.3, 0.3, 0.3).rotation.x = PI / 2;
    k.sph(ctx.accent, 0.13, 0.025, 0.14, 0.04, 0.02, 0.04);
  },

  flagge(ctx) {
    const k = kit(ctx);
    k.cyl(STEEL2, -0.1, 0.02, 0, 0.14, 0.04, 0.14);
    k.cyl(WHITE, -0.12, 0.33, 0, 0.022, 0.62, 0.022);
    k.sph(YEL, -0.12, 0.65, 0, 0.04);
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.children.forEach((m, i) => { m.position.z = Math.sin(t * 4 - i * 1.1) * 0.012 * (i + 1); m.rotation.y = Math.cos(t * 4 - i * 1.1) * 0.12; });
    });
    g.position.set(-0.12, 0.54, 0);
    const q = gk(g, k.u, ctx.box);
    for (let i = 0; i < 4; i++) q.box(i === 0 ? WHITE : ctx.accent, 0.04 + i * 0.06, 0, 0, 0.062, 0.15, 0.008);
  },

  raumanzug(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.015, 0, 0.26, 0.03, 0.22);
    k.cyl(STEEL, 0, 0.2, -0.07, 0.025, 0.36, 0.025);
    [-0.04, 0.04].forEach(x => { k.box(WHITE, x, 0.18, 0, 0.065, 0.28, 0.07); k.box(ORANGE, x, 0.055, 0.005, 0.07, 0.05, 0.09); });
    k.box(WHITE, 0, 0.4, 0, 0.17, 0.22, 0.1);
    k.box(PASTEL, 0, 0.3, 0.0, 0.17, 0.04, 0.105);
    [-1, 1].forEach(s => { rot(k.box(WHITE, s * 0.115, 0.38, 0, 0.055, 0.2, 0.06), 0, 0, s * 0.15); k.sph(ORANGE, s * 0.12, 0.275, 0, 0.06); });
    k.box(STEEL, 0, 0.4, -0.08, 0.12, 0.18, 0.06);
    k.box(ctx.accent, 0.03, 0.43, 0.052, 0.06, 0.04, 0.006);
    L(k.box(CYAN, -0.03, 0.4, 0.052, 0.025, 0.025, 0.006), glow(T, CYAN));
    k.sph(WHITE, 0, 0.54, 0, 0.1);
    k.sph(glass(T, 0x9fdcf0, 0.55), 0.0, 0.55, 0.01, 0.13);
    k.sph(NAVY, 0, 0.545, 0.0, 0.05);
  },

  helmregal(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(WHITE, 0, 0.3, -0.07, 0.34, 0.6, 0.02);
    [0.02, 0.28, 0.54].forEach(y => k.box(STEEL, 0, y, 0.0, 0.34, 0.025, 0.15));
    [-0.17, 0.17].forEach(x => k.box(NAVY, x, 0.3, 0, 0.02, 0.6, 0.15));
    const helm = (x, y) => {
      k.sph(WHITE, x, y + 0.05, 0.0, 0.1, 0.1, 0.1);
      k.sph(glass(T, 0x6ac8e8, 0.7), x + 0.0, y + 0.052, 0.025, 0.09, 0.07, 0.08);
      k.box(ctx.accent, x, y + 0.004, 0.0, 0.04, 0.01, 0.1);
    };
    helm(-0.07, 0.295); helm(0.07, 0.295); helm(0, 0.035);
    k.box(ORANGE, -0.09, 0.07, 0.0, 0.06, 0.06, 0.06);
    k.box(STEEL2, 0.09, 0.065, 0.0, 0.07, 0.05, 0.06);
    k.sph(YEL, 0.0, 0.575, 0.0, 0.04);
  },

  pflanzbeet(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(WHITE, 0, 0.06, 0, 0.34, 0.12, 0.2);   // base reaches the ground (was floating 0.02)
    k.box(STEEL, 0, 0.125, 0, 0.35, 0.012, 0.21);
    k.box(0x2a6a60, 0, 0.12, 0, 0.3, 0.012, 0.16);
    k.box(ctx.accent, 0, 0.06, 0.101, 0.3, 0.025, 0.004);
    [[-0.11, -0.04], [-0.04, 0.04], [0.04, -0.04], [0.11, 0.04], [0, 0.0], [-0.1, 0.05]].forEach(([x, z], i) => {
      k.cone(i % 2 ? 0x6fcf6a : GREEN, x, 0.2, z, 0.07, 0.14, 0.07);
      k.sph(i % 3 === 0 ? 0xe0506a : 0x3f9a4f, x + 0.02, 0.15, z + 0.02, 0.04);
    });
    [-0.16, 0.16].forEach(x => k.box(STEEL2, x, 0.3, -0.07, 0.016, 0.36, 0.016));
    L(k.box(0, 0, 0.44, -0.07, 0.34, 0.025, 0.03), glow(T, 0xd070ff));
    k.box(NAVY, 0, 0.46, -0.07, 0.34, 0.012, 0.04);
  },

  wassertank(ctx) {
    const k = kit(ctx), T = k.T;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.box(STEEL2, sx * 0.07, 0.05, sz * 0.07, 0.025, 0.1, 0.025));
    k.cyl(WHITE, 0, 0.27, 0, 0.22, 0.3, 0.22);
    k.dome(WHITE, 0, 0.42, 0, 0.22, 0.1, 0.22);
    k.cyl(ctx.accent, 0, 0.27, 0, 0.226, 0.05, 0.226);
    k.cyl(STEEL, 0, 0.52, 0, 0.035, 0.04, 0.035);
    k.tor(STEEL, 0, 0.24, 0.112, 0.1, 0.1, 0.1);
    k.cyl(NAVY, 0, 0.24, 0.1, 0.085, 0.015, 0.085).rotation.x = PI / 2;
    L(k.box(0, 0, 0.255, 0.11, 0.04, 0.014, 0.01), glow(T, CYAN));
    rot(k.box(YEL, 0.01, 0.245, 0.112, 0.008, 0.045, 0.006), 0, 0, -0.7);
    bar(k, STEEL, [0.11, 0.12, 0], [0.16, 0.12, 0], 0.03);
    k.sph(ORANGE, 0.16, 0.12, 0.0, 0.05);
  },

  generator(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(NAVY, 0, 0.03, 0, 0.32, 0.04, 0.22);
    k.box(STEEL, 0, 0.16, 0, 0.3, 0.2, 0.2);
    k.box(PASTEL, 0, 0.27, 0, 0.3, 0.02, 0.2);
    k.box(ORANGE, 0.0, 0.28, 0.0, 0.14, 0.02, 0.1);
    k.cyl(STEEL2, -0.1, 0.34, -0.04, 0.04, 0.12, 0.04);
    k.cyl(NAVY, -0.1, 0.405, -0.04, 0.05, 0.02, 0.05);
    k.tor(NAVY, -0.03, 0.16, 0.103, 0.17, 0.17, 0.3).rotation.x = 0;
    k.box(ctx.accent, 0.095, 0.08, 0.103, 0.1, 0.03, 0.006);
    L(k.sph(0, 0.115, 0.22, 0.103, 0.025, 0.025, 0.01), glow(T, CYAN));
    L(k.sph(0, 0.115, 0.19, 0.103, 0.025, 0.025, 0.01), glow(T, 0xff5a3a));
    const g = ctx.live((o, t) => { o.rotation.z = (t + ctx.ph) * 9; });
    g.position.set(-0.03, 0.16, 0.11);
    const q = gk(g, k.u, ctx.box);
    for (let i = 0; i < 4; i++) { const m = q.box(i ? WHITE : ctx.accent, 0, 0, 0, 0.15, 0.03, 0.006); m.rotation.z = i * PI / 4 + 0.3; }
    q.cyl(STEEL2, 0, 0, 0.004, 0.03, 0.012, 0.03).rotation.x = PI / 2;
  },

  laserbohrer(ctx) {
    const k = kit(ctx), T = k.T;
    const top = [0, 0.42, 0];
    [0, 1, 2].forEach(i => { const a = i * TAU / 3 + 0.3; bar(k, STEEL2, top, [Math.cos(a) * 0.15, 0.01, Math.sin(a) * 0.15], 0.02); });
    k.cyl(NAVY, 0, 0.42, 0, 0.08, 0.03, 0.08);
    k.box(WHITE, 0, 0.3, 0, 0.07, 0.2, 0.07);
    k.box(ctx.accent, 0, 0.3, 0.037, 0.07, 0.03, 0.004);
    k.box(ORANGE, 0, 0.5, 0, 0.1, 0.1, 0.1);
    L(k.cyl(0, 0, 0.14, 0, 0.012, 0.28, 0.012), glow(T, CYAN, 0.9));
    k.cone(STEEL, 0, 0.18, 0, 0.04, 0.05, 0.04).rotation.x = PI;
    k.cyl(0x2a2a30, 0, 0.003, 0, 0.1, 0.006, 0.1);
    L(k.sph(0, 0, 0.01, 0, 0.04, 0.01, 0.04), glow(T, CYAN, 0.9));
    k.box(STEEL, 0.13, 0.04, 0.08, 0.05, 0.05, 0.05);
  },

  sonde(ctx) {
    const k = kit(ctx), T = k.T;
    const top = [0, 0.15, 0];
    [0, 1, 2].forEach(i => { const a = i * TAU / 3 + 0.5; bar(k, STEEL, top, [Math.cos(a) * 0.14, 0.02, Math.sin(a) * 0.14], 0.016); k.cyl(NAVY, Math.cos(a) * 0.14, 0.01, Math.sin(a) * 0.14, 0.05, 0.02, 0.05); });
    k.sph(WHITE, 0, 0.23, 0, 0.17, 0.15, 0.17);
    k.cyl(ctx.accent, 0, 0.23, 0, 0.172, 0.03, 0.172);
    rot(k.dome(STEEL, 0.0, 0.33, 0.0, 0.12, 0.05, 0.12), 0.0, 0, 0.5);
    k.box(STEEL2, 0, 0.35, -0.02, 0.01, 0.1, 0.01);
    k.sph(YEL, 0, 0.405, -0.02, 0.025);
    L(k.sph(0, 0.09, 0.22, 0.075, 0.04), glow(T, CYAN));
    k.box(NAVY, -0.1, 0.24, 0, 0.04, 0.08, 0.08);
    k.box(0x2a4a8a, -0.14, 0.24, 0, 0.02, 0.12, 0.1);
  },

  mini_rakete(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.015, 0, 0.32, 0.03, 0.32);
    k.cyl(NAVY, 0, 0.04, 0, 0.14, 0.02, 0.14);
    k.cyl(WHITE, 0, 0.23, 0, 0.1, 0.36, 0.1);
    k.cone(ctx.accent, 0, 0.47, 0, 0.1, 0.12, 0.1);
    k.cyl(ORANGE, 0, 0.14, 0, 0.104, 0.04, 0.104);
    L(k.sph(0, 0.0, 0.31, 0.047, 0.045), glow(T, CYAN));
    [0, 1, 2, 3].forEach(i => { const a = i * PI / 2 + PI / 4; rot(k.box(ctx.accent, Math.cos(a) * 0.075, 0.1, Math.sin(a) * 0.075, 0.07, 0.12, 0.012), 0, -a, 0); });
    k.cone(STEEL2, 0, 0.065, 0, 0.07, 0.05, 0.07).rotation.x = PI;
    k.box(WHITE, 0.13, 0.07, 0.13, 0.03, 0.08, 0.03);
  },

  holoschild(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(STEEL2, 0, 0.02, 0, 0.14, 0.04, 0.14);
    k.cyl(WHITE, 0, 0.17, 0, 0.04, 0.26, 0.04);
    k.box(NAVY, 0, 0.32, 0, 0.1, 0.05, 0.1);
    k.cyl(ctx.accent, 0, 0.24, 0, 0.05, 0.03, 0.05);
    L(k.box(0, 0, 0.345, 0.0, 0.07, 0.006, 0.07), glow(T, CYAN, 0.9));
    const g = ctx.live((o, t) => { o.position.y = 0.5 + Math.sin((t + ctx.ph) * 2) * 0.014; o.rotation.y = Math.sin((t + ctx.ph) * 0.8) * 0.12; });
    g.position.set(0, 0.5, 0);
    const q = gk(g, k.u, ctx.box);
    q.box(glow(T, CYAN, 0.35), 0, 0, 0, 0.3, 0.2, 0.008);
    [[0.14, 0.085], [-0.14, 0.085], [0.14, -0.085], [-0.14, -0.085]].forEach(([x, y]) => q.box(glow(T, CYAN, 0.9), x, y, 0, 0.02, 0.02, 0.01));
    q.box(glow(T, CYAN, 0.9), -0.02, 0.04, 0.005, 0.2, 0.014, 0.004);
    q.box(glow(T, CYAN, 0.9), -0.05, 0.0, 0.005, 0.14, 0.014, 0.004);
    q.box(glow(T, ctx.accent), 0.03, -0.045, 0.005, 0.12, 0.02, 0.004);
  },

  ufo_wrack(ctx) {
    const k = kit(ctx), T = k.T;
    k.sph(DUST, 0.0, 0.05, 0, 0.34, 0.1, 0.32);
    k.sph(0x8c8886, -0.1, 0.04, 0.1, 0.14, 0.07, 0.12);
    rot(k.cyl(STEEL, 0, 0.15, 0, 0.3, 0.06, 0.3), 0.22, 0, 0.3);
    rot(k.cyl(STEEL2, 0, 0.175, 0, 0.32, 0.016, 0.32), 0.22, 0, 0.3);
    rot(k.dome(glass(T, 0x9fdcf0, 0.55), 0.01, 0.2, 0.0, 0.16, 0.12, 0.16), 0.22, 0, 0.3);
    const eu = new T.Euler(0.22, 0, 0.3);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, v = new T.Vector3(Math.cos(a) * 0.145, 0.03, Math.sin(a) * 0.145).applyEuler(eu);
      L(k.sph(0, v.x, 0.15 + v.y, v.z, 0.022), glow(T, i % 2 ? ctx.accent : CYAN));
    }
    k.box(ROCK, 0.12, 0.14, 0.06, 0.02, 0.12, 0.02);
    k.sph(0x7a7a80, 0.12, 0.03, 0.14, 0.07, 0.05, 0.06);
  },

  alien_pflanze(ctx) {
    const k = kit(ctx), T = k.T;
    k.sph(0x6a5f78, 0, 0.03, 0, 0.2, 0.06, 0.18);
    k.sph(0x55506a, 0.1, 0.03, 0.07, 0.08, 0.05, 0.07);
    const g = ctx.live((o, t) => { t += ctx.ph; o.rotation.z = Math.sin(t * 1.3) * 0.09; o.rotation.x = Math.cos(t * 1.1) * 0.06; });
    g.position.set(0, 0.04, 0);
    const q = gk(g, k.u, ctx.box);
    q.cyl(0x3a9a8a, 0, 0.14, 0, 0.03, 0.28, 0.03);
    rot(q.cyl(0x3a9a8a, 0.04, 0.3, 0, 0.026, 0.12, 0.026), 0, 0, -0.5);
    q.sph(glow(T, 0xa060e0), 0.0, 0.33, 0, 0.12, 0.14, 0.12);
    q.sph(glow(T, 0x30d0b8), 0.075, 0.38, 0, 0.07);
    q.sph(glow(T, ctx.accent), -0.05, 0.4, 0.03, 0.04);
    rot(q.cone(0x30b8a0, -0.07, 0.1, 0.0, 0.05, 0.16, 0.05), 0, 0, 0.9);
    rot(q.cone(0x8a50c0, 0.07, 0.09, 0.03, 0.05, 0.14, 0.05), 0, 0, -0.9);
    rot(q.cone(0x30b8a0, 0.0, 0.1, 0.07, 0.05, 0.14, 0.05), -0.9, 0, 0);
    q.sph(0xf0e0ff, 0.0, 0.4, 0.0, 0.03);
  },

  krater_klein(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(0x6d6a6e, 0, 0.004, 0, 0.34, 0.008, 0.34);
    k.cyl(0x3a3a44, 0, 0.012, 0, 0.2, 0.01, 0.2);
    k.tor(DUST, 0, 0.045, 0, 0.3, 0.3, 0.45).rotation.x = PI / 2;
    [[0.15, 0.02], [-0.12, 0.1], [0.05, -0.15], [-0.14, -0.08], [0.1, 0.13]].forEach(([x, z], i) => k.sph(i % 2 ? 0x8a8688 : 0x6a6670, x, 0.03, z, 0.06, 0.05, 0.05));
    k.cone(0x55556a, 0.0, 0.1, 0.0, 0.06, 0.1, 0.06);
    L(k.cone(0, 0.0, 0.03, 0.0, 0.05, 0.06, 0.05), glow(T, ctx.accent));
  },

  leuchtpfosten(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(STEEL2, 0, 0.02, 0, 0.14, 0.04, 0.14);
    k.cyl(WHITE, 0, 0.22, 0, 0.09, 0.36, 0.09);
    k.cyl(ctx.accent, 0, 0.16, 0, 0.096, 0.05, 0.096);
    k.cyl(NAVY, 0, 0.405, 0, 0.1, 0.03, 0.1);
    L(k.dome(0, 0, 0.42, 0, 0.09, 0.1, 0.09), glow(T, CYAN, 0.9));
    L(k.cyl(0, 0, 0.3, 0.046, 0.04, 0.016, 0.004), glow(T, CYAN));
    k.tor(STEEL, 0, 0.405, 0, 0.12, 0.12, 0.3).rotation.x = PI / 2;
  },

  terminal(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(NAVY, 0, 0.1, -0.02, 0.32, 0.2, 0.2);
    rot(k.box(STEEL, 0, 0.215, 0.07, 0.3, 0.02, 0.1), -0.25, 0, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) rot(k.box(i === 3 && j === 1 ? ctx.accent : WHITE, -0.11 + i * 0.07, 0.228 - j * 0.01, 0.045 + j * 0.03, 0.05, 0.01, 0.02), -0.25, 0, 0);
    k.box(WHITE, 0, 0.36, -0.07, 0.3, 0.2, 0.05);
    rot(k.box(NAVY, 0, 0.36, -0.04, 0.3, 0.2, 0.02), 0, 0, 0);
    L(k.box(0, 0, 0.36, -0.027, 0.26, 0.16, 0.006), glow(T, CYAN, 0.9));
    [0.42, 0.38, 0.34, 0.3].forEach((y, i) => k.box(NAVY, -0.03 - (i % 2) * 0.03, y, -0.022, 0.14 - i * 0.015, 0.014, 0.004));
    k.box(ctx.accent, 0.1, 0.4, -0.022, 0.04, 0.04, 0.004);
    k.box(STEEL2, 0, 0.5, -0.07, 0.05, 0.1, 0.03);
    k.box(YEL, 0.13, 0.2, 0.1, 0.02, 0.02, 0.02);
  },

  kran(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.03, 0, 0.3, 0.06, 0.24);
    k.cyl(NAVY, -0.06, 0.1, 0, 0.14, 0.08, 0.14);
    k.box(ORANGE, -0.06, 0.34, 0, 0.06, 0.52, 0.06);
    [-1, 1].forEach(s => bar(k, ORANGE, [-0.06 + s * 0.02, 0.14, 0], [-0.06 + s * 0.02, 0.6, 0], 0.012));
    k.box(WHITE, -0.06, 0.62, 0, 0.1, 0.06, 0.1);
    bar(k, ORANGE, [-0.06, 0.62, 0], [0.16, 0.5, 0], 0.03);
    bar(k, ctx.accent, [-0.06, 0.62, 0], [-0.14, 0.58, 0], 0.03);
    k.box(STEEL, -0.15, 0.5, 0, 0.05, 0.1, 0.08);
    bar(k, NAVY, [0.14, 0.51, 0], [0.14, 0.24, 0], 0.008);
    k.box(YEL, 0.14, 0.22, 0, 0.04, 0.04, 0.04);
    k.box(WHITE, -0.1, 0.17, 0.06, 0.05, 0.06, 0.01);
    k.box(0x9fdcf0, 0.016, 0.64, 0.05, 0.01, 0.03, 0.04);
    L(k.sph(0, -0.06, 0.68, 0, 0.02), glow(T, 0xff5a3a));
  },

  schweissgeraet(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(NAVY, -0.03, 0.12, 0, 0.2, 0.14, 0.14);
    k.box(ORANGE, -0.03, 0.2, 0, 0.2, 0.025, 0.14);
    k.box(ctx.accent, 0.071, 0.12, 0, 0.004, 0.06, 0.1);
    k.cyl(YEL, 0.05, 0.12, 0.0, 0.025, 0.02, 0.025).rotation.z = PI / 2;
    [-1, 1].forEach(s => { rot(k.cyl(STEEL2, -0.04, 0.05, s * 0.09, 0.1, 0.03, 0.1), PI / 2, 0, 0); });
    k.box(STEEL, -0.12, 0.05, 0, 0.03, 0.03, 0.14);
    bar(k, STEEL2, [-0.14, 0.12, 0], [-0.17, 0.3, 0], 0.018);
    k.cyl(WHITE, -0.07, 0.32, -0.04, 0.07, 0.24, 0.07);
    k.dome(WHITE, -0.07, 0.44, -0.04, 0.07, 0.04, 0.07);
    k.cyl(ctx.accent, -0.07, 0.34, -0.04, 0.074, 0.03, 0.074);
    // hose + torch
    bar(k, 0x20242e, [0.05, 0.14, 0.05], [0.12, 0.08, 0.09], 0.014);
    bar(k, 0x20242e, [0.12, 0.08, 0.09], [0.13, 0.2, 0.1], 0.014);
    bar(k, STEEL2, [0.13, 0.2, 0.1], [0.09, 0.12, 0.12], 0.018);
    k.cone(STEEL, 0.085, 0.1, 0.13, 0.025, 0.04, 0.025).rotation.z = 0.5;
    k.box(STEEL2, 0.09, 0.01, 0.12, 0.1, 0.02, 0.08);
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      const f = 0.5 + 0.5 * Math.abs(Math.sin(t * 31) * Math.cos(t * 17));
      o.scale.setScalar(0.5 + 0.7 * f);
      o.visible = Math.sin(t * 23) > -0.6;
    });
    g.position.set(0.08, 0.04, 0.14);
    const q = gk(g, k.u, ctx.box);
    q.sph(glow(T, 0xffd060), 0, 0, 0, 0.05);
    q.sph(glow(T, 0xff7a30, 0.6), 0, 0, 0, 0.09, 0.06, 0.09);
  },

  ladegeraet(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.015, 0, 0.3, 0.03, 0.26);
    k.box(WHITE, -0.07, 0.25, -0.02, 0.1, 0.44, 0.1);
    k.box(NAVY, -0.07, 0.48, -0.02, 0.12, 0.04, 0.12);
    L(k.box(0, -0.07, 0.36, 0.034, 0.07, 0.12, 0.008), glow(T, CYAN, 0.9));
    k.box(ctx.accent, -0.07, 0.24, 0.031, 0.07, 0.03, 0.006);
    L(k.box(0, -0.07, 0.2, 0.031, 0.05, 0.01, 0.006), glow(T, 0x60ff90));
    k.cyl(NAVY, 0.0, 0.2, 0.03, 0.04, 0.03, 0.04).rotation.x = PI / 2;
    // cable to a plug lying on the ground
    const pts = [[0.0, 0.2, 0.04], [0.04, 0.12, 0.08], [0.08, 0.05, 0.12], [0.12, 0.025, 0.1]];
    for (let i = 0; i < 3; i++) bar(k, 0x1e2230, pts[i], pts[i + 1], 0.016);
    k.box(YEL, 0.13, 0.03, 0.1, 0.05, 0.04, 0.03);
    k.box(STEEL, 0.165, 0.03, 0.1, 0.02, 0.015, 0.015);
    k.box(ctx.accent, -0.07, 0.505, -0.02, 0.05, 0.012, 0.05);
  },

  bank(ctx) {
    const k = kit(ctx);
    [-0.14, 0.14].forEach(x => { k.box(NAVY, x, 0.12, 0, 0.03, 0.24, 0.2); k.box(NAVY, x, 0.3, -0.1, 0.03, 0.22, 0.02); });
    [-0.06, 0.0, 0.06].forEach((z, i) => k.box(i === 1 ? ctx.accent : STEEL, 0, 0.245, z + 0.02, 0.34, 0.02, 0.05));
    [0.3, 0.37].forEach(y => k.box(STEEL, 0, y, -0.1, 0.34, 0.05, 0.015));
    k.box(STEEL2, 0, 0.1, 0.0, 0.3, 0.014, 0.03);
    k.box(WHITE, -0.1, 0.275, 0.03, 0.06, 0.03, 0.05);
  },

  sternkarte(ctx) {
    const k = kit(ctx), T = k.T;
    [-0.14, 0.14].forEach(x => k.box(STEEL2, x, 0.25, -0.02, 0.025, 0.5, 0.025));
    k.box(STEEL, 0, 0.02, -0.02, 0.34, 0.04, 0.1);
    k.box(NAVY, 0, 0.42, 0, 0.32, 0.24, 0.02);
    k.box(ctx.accent, 0, 0.545, 0.0, 0.34, 0.016, 0.03);
    k.box(ctx.accent, 0, 0.295, 0.0, 0.34, 0.016, 0.03);
    const st = [[-0.1, 0.48, 0.02], [-0.03, 0.43, 0.015], [0.04, 0.5, 0.025], [0.1, 0.44, 0.015], [-0.07, 0.36, 0.012], [0.0, 0.37, 0.02], [0.08, 0.35, 0.012], [0.12, 0.51, 0.012], [-0.13, 0.41, 0.012]];
    st.forEach(([x, y, s], i) => L(k.sph(0, x, y, 0.012, s, s, s * 0.5), glow(T, i % 3 === 0 ? YEL : i % 3 === 1 ? CYAN : 0xffffff)));
    for (let i = 0; i < 4; i++) {
      const a = st[i], b = st[i + 1];
      const m = k.box(0x7a88b8, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.012, Math.hypot(a[0] - b[0], a[1] - b[1]), 0.004, 0.004);
      m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
  },

  kuehlkapsel(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(STEEL2, 0, 0.03, 0, 0.26, 0.06, 0.22);
    k.box(WHITE, 0, 0.33, -0.04, 0.2, 0.5, 0.12);
    k.box(WHITE, 0, 0.58, 0.0, 0.22, 0.04, 0.2);
    k.box(WHITE, 0, 0.1, 0.0, 0.22, 0.08, 0.2);
    [-1, 1].forEach(s => k.box(NAVY, s * 0.105, 0.34, 0.03, 0.02, 0.46, 0.14));
    L(k.box(0, 0, 0.34, 0.0, 0.18, 0.44, 0.1), glow(T, CYAN, 0.55));
    k.box(PASTEL, 0, 0.45, 0.0, 0.07, 0.08, 0.05);
    k.sph(PASTEL, 0, 0.45, 0.0, 0.07);
    k.box(PASTEL, 0, 0.34, 0.0, 0.09, 0.2, 0.05);
    L(k.box(0, 0, 0.34, 0.085, 0.18, 0.44, 0.01), glass(T, 0xbfeaff, 0.38));
    k.box(ctx.accent, 0, 0.1, 0.101, 0.1, 0.03, 0.006);
    L(k.box(0, 0.07, 0.1, 0.103, 0.03, 0.02, 0.006), glow(T, 0x60ff90));
  },

  essensautomat(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(NAVY, 0, 0.3, 0, 0.28, 0.6, 0.2);
    k.box(ctx.accent, 0, 0.64, 0.0, 0.28, 0.07, 0.2);
    L(k.box(0, -0.03, 0.34, 0.1, 0.18, 0.4, 0.01), glow(T, 0xdff8ff, 0.95));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) k.box([ORANGE, GREEN, 0xe0506a, YEL, CYAN][(r * 3 + c) % 5], -0.1 + c * 0.065, 0.46 - r * 0.09, 0.108, 0.04, 0.05, 0.012);
    for (let r = 0; r < 4; r++) k.box(STEEL, -0.03, 0.43 - r * 0.09, 0.106, 0.2, 0.006, 0.01);
    k.box(STEEL2, 0.11, 0.38, 0.101, 0.05, 0.28, 0.006);
    k.box(YEL, 0.11, 0.45, 0.106, 0.025, 0.025, 0.008);
    L(k.box(0, 0.11, 0.38, 0.106, 0.025, 0.015, 0.008), glow(T, CYAN));
    k.box(0x14161e, 0.0, 0.1, 0.101, 0.18, 0.1, 0.008);
    k.box(WHITE, 0.0, 0.64, 0.103, 0.18, 0.03, 0.006);
  },

  fass_kosmo(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(STEEL, 0, 0.17, 0, 0.2, 0.34, 0.2);
    [0.04, 0.3].forEach(y => k.cyl(NAVY, 0, y, 0, 0.212, 0.03, 0.212));
    k.cyl(PASTEL, 0, 0.345, 0, 0.19, 0.02, 0.19);
    k.cyl(ORANGE, 0, 0.17, 0, 0.206, 0.07, 0.206);
    k.box(ctx.accent, 0.0, 0.17, 0.104, 0.06, 0.05, 0.006);
    L(rot(k.tor(0, 0, 0.23, 0, 0.215, 0.215, 0.5), PI / 2, 0, 0), glow(T, CYAN));
    k.cyl(STEEL2, 0.0, 0.37, 0.0, 0.04, 0.03, 0.04);
    k.cyl(NAVY, 0.1, 0.1, 0.07, 0.03, 0.03, 0.03).rotation.z = PI / 2;
    k.box(WHITE, -0.06, 0.1, 0.098, 0.05, 0.06, 0.006);
  },

  labortisch(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(WHITE, 0, 0.3, 0, 0.35, 0.03, 0.2);
    [[-0.15, -0.08], [0.15, -0.08], [-0.15, 0.08], [0.15, 0.08]].forEach(([x, z]) => k.box(STEEL, x, 0.14, z, 0.025, 0.28, 0.025));
    k.box(NAVY, 0, 0.1, 0, 0.3, 0.02, 0.16);
    k.box(ctx.accent, 0, 0.3, 0.101, 0.35, 0.02, 0.004);
    // beaker, flask
    L(k.cyl(0, -0.12, 0.37, 0.04, 0.07, 0.11, 0.07), glass(T, 0xbfeaff, 0.4));
    L(k.cyl(0, -0.12, 0.35, 0.04, 0.06, 0.06, 0.06), glow(T, 0x60e0a0, 0.9));
    L(k.cone(0, -0.03, 0.37, 0.06, 0.09, 0.11, 0.09), glass(T, 0xbfeaff, 0.4));
    L(k.cone(0, -0.03, 0.355, 0.06, 0.06, 0.06, 0.06), glow(T, 0xd070ff, 0.9));
    L(k.cyl(0, -0.03, 0.44, 0.06, 0.025, 0.05, 0.025), glass(T));
    // microscope
    k.box(NAVY, 0.1, 0.325, 0.0, 0.1, 0.02, 0.08);
    k.box(WHITE, 0.07, 0.4, -0.01, 0.03, 0.14, 0.03);
    rot(k.box(WHITE, 0.1, 0.42, 0.0, 0.03, 0.12, 0.03), 0, 0, -0.5);
    k.cyl(STEEL2, 0.125, 0.37, 0.0, 0.025, 0.05, 0.025);
    k.box(ORANGE, 0.1, 0.34, 0.0, 0.035, 0.012, 0.045);
  },

  reagenzglaeser(ctx) {
    const k = kit(ctx), T = k.T;
    k.box(NAVY, 0, 0.1, 0.0, 0.32, 0.016, 0.1);
    k.box(NAVY, 0, 0.24, 0.0, 0.32, 0.016, 0.1);
    [-0.15, 0.15].forEach(x => k.box(STEEL2, x, 0.14, 0.0, 0.016, 0.28, 0.1));
    const cols = [0x60e0a0, 0xd070ff, CYAN, ctx.accent, 0xff7a6a, YEL];
    cols.forEach((c, i) => {
      const x = -0.11 + i * 0.044, y = 0.14, hh = 0.17;
      L(k.cyl(0, x, y + 0.01, 0.0, 0.036, hh, 0.036), glass(T, 0xdff4ff, 0.35));
      L(k.cyl(0, x, y - 0.015, 0.0, 0.03, hh * 0.55, 0.03), glow(T, c, 0.9));
      L(k.sph(0, x, y - 0.0165 - hh * 0.275, 0.0, 0.032), glass(T, 0xdff4ff, 0.35));
      k.cyl(WHITE, x, y + 0.01 + hh / 2 + 0.01, 0.0, 0.03, 0.02, 0.03);
    });
    [-0.09, 0.0, 0.09].forEach((x, i) => {
      L(k.cyl(0, x, 0.29, 0.0, 0.03, 0.08, 0.03), glass(T, 0xdff4ff, 0.35));
      L(k.cyl(0, x, 0.28, 0.0, 0.024, 0.04, 0.024), glow(T, cols[(i + 3) % 6], 0.9));
    });
    k.box(ctx.accent, 0, 0.012, 0.03, 0.32, 0.024, 0.06);
  },

  drohne(ctx) {
    const k = kit(ctx), T = k.T;
    k.cyl(STEEL2, 0, 0.012, 0, 0.18, 0.024, 0.18);
    L(rot(k.tor(0, 0, 0.04, 0, 0.17, 0.17, 0.4), PI / 2, 0, 0), glow(T, CYAN, 0.8));
    const base = 0.34;
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.position.y = base + Math.sin(t * 2) * 0.03;
      o.rotation.z = Math.sin(t * 1.3) * 0.05;
      o.children.forEach(m => { if (m.userData.rotor) m.rotation.y = t * 40; });
    });
    g.position.set(0, base, 0);
    const q = gk(g, k.u, ctx.box);
    q.sph(WHITE, 0, 0, 0, 0.14, 0.07, 0.14);
    q.box(ctx.accent, 0, 0.01, 0, 0.1, 0.02, 0.1);
    q.sph(NAVY, 0.07, -0.015, 0.0, 0.05);
    L(q.sph(0, 0.095, -0.015, 0.0, 0.025), glow(T, CYAN));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
      const a = q.box(NAVY, sx * 0.055, 0.0, sz * 0.055, 0.12, 0.012, 0.016);
      a.rotation.y = Math.atan2(-sz, sx) + (sx * sz > 0 ? 0 : 0);
      q.cyl(STEEL2, sx * 0.1, 0.012, sz * 0.1, 0.014, 0.03, 0.014);
      const r = q.box(0xcfd4e0, sx * 0.1, 0.03, sz * 0.1, 0.1, 0.004, 0.014); r.userData.rotor = true;
      L(q.sph(0, sx * 0.1, -0.02, sz * 0.1, 0.014), glow(T, sx > 0 ? CYAN : 0xff5a3a));
    });
  },

  // 3D printer in a glass cabinet: a SCARA robot arm (2-link IK) prints a golden trophy layer by layer, which then pops up and hovers (cycle: DRUCK)
  druckstation(ctx0) {
    const S = 1.3, ctx = { ...ctx0, add: (g, c, x, y, z, sx = 1, sy = sx, sz = sx) => ctx0.add(g, c, x * S, y * S, z * S, sx * S, sy * S, sz * S) };   // a bit bigger than the 0.36 grid: it is the star of the shop
    const k = kit(ctx), T = k.T, mt = c => typeof c === 'number' ? ctx.mat(c) : c;
    k.box(STEEL2, 0, 0.03, 0, 0.34, 0.06, 0.3);
    k.box(ctx.accent, 0, 0.03, 0.151, 0.34, 0.022, 0.004);
    k.box(WHITE, 0, 0.066, 0, 0.2, 0.012, 0.2);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.cyl(NAVY, sx * 0.16, 0.255, sz * 0.13, 0.015, 0.39, 0.015));
    [-0.147, 0.147].forEach(z => k.box(NAVY, 0, 0.455, z, 0.34, 0.016, 0.014));   // open roof frame (the arm stays visible from above) + glass pane
    [-0.163, 0.163].forEach(x => k.box(NAVY, x, 0.455, 0, 0.014, 0.016, 0.3));
    k.box(glass(T, 0xbfeaff, 0.14), 0, 0.457, 0, 0.32, 0.004, 0.28);
    L(k.box(0, 0, 0.455, 0.151, 0.2, 0.008, 0.004), glow(T, CYAN));
    k.box(glass(T, 0xbfeaff, 0.2), 0, 0.255, -0.13, 0.32, 0.38, 0.005);     // glass: back and both sides, front stays open for the camera
    k.box(glass(T, 0xbfeaff, 0.2), -0.16, 0.255, 0, 0.005, 0.38, 0.26);
    k.box(glass(T, 0xbfeaff, 0.2), 0.16, 0.255, 0, 0.005, 0.38, 0.26);
    k.cyl(STEEL, -0.12, 0.27, -0.1, 0.03, 0.4, 0.03);                       // arm column, shoulder at y 0.44
    const L1 = 0.13, L2 = 0.12, B = [-0.12, -0.1], YS = 0.43, REST = [0.1, 0.04], BED = 0.072;
    const arm = ctx.live((o, t) => {
      const u = druckU(t, ctx.ph), p = clamp01((u - DRUCK.start) / (DRUCK.end - DRUCK.start));
      const e = sstep((u - DRUCK.start + 0.5) / 0.7) * (1 - sstep((u - DRUCK.end) / 0.6)), w = (u - DRUCK.start) * 5;
      const r = 0.04 * (1 - p * 0.3), tx = REST[0] + (Math.cos(w) * r - REST[0]) * e, tz = REST[1] + (Math.sin(w) * r - REST[1]) * e;
      const dx = tx - B[0], dz = tz - B[1], D = Math.min(L1 + L2 - 0.005, Math.hypot(dx, dz)), phi = Math.atan2(dz, dx);
      const g = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))), a1 = phi + g;
      const ex = B[0] + Math.cos(a1) * L1, ez = B[1] + Math.sin(a1) * L1, a2 = Math.atan2(tz - ez, tx - ex);
      o.rotation.y = -a1; el.rotation.y = -(a2 - a1);
      const tipY = BED + POKAL_H * p * e + 0.02 + (1 - e) * 0.09, len = YS - tipY;   // nozzle follows the growing trophy
      quill.scale.y = len; quill.position.y = -len / 2 - 0.012; nz.position.y = -len - 0.012;
      nz.material = e > 0.5 ? glow(T, 0xfff0a0) : glow(T, CYAN);
    });
    arm.position.set(B[0] * S, YS * S, B[1] * S); arm.scale.setScalar(S);
    const mm = (par, geo, c, x, y, z, sx, sy, sz) => { const m = new T.Mesh(geo, mt(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
    const el = new T.Group(); el.position.set(L1, 0, 0); arm.add(el);
    mm(arm, k.u.sph, ORANGE, 0, 0, 0, 0.05, 0.05, 0.05); mm(arm, ctx.box, WHITE, L1 / 2, 0, 0, L1, 0.03, 0.032);
    mm(el, k.u.sph, ORANGE, 0, 0, 0, 0.042, 0.042, 0.042); mm(el, ctx.box, WHITE, L2 / 2, 0, 0, L2, 0.026, 0.028);
    const hd = new T.Group(); hd.position.set(L2, 0, 0); el.add(hd);
    mm(hd, ctx.box, STEEL2, 0, -0.01, 0, 0.04, 0.02, 0.04);
    const quill = mm(hd, k.u.cyl, STEEL, 0, -0.03, 0, 0.012, 1, 0.012), nz = mm(hd, k.u.cone, glow(T, CYAN), 0, -0.05, 0, 0.022, 0.022, 0.022); nz.rotation.x = PI;
    // trophy: grows layer by layer on the bed, pops up, hovers; glints after the pop
    const tr = ctx.live((o, t) => {
      o.visible = !globalThis.__druckBall;   // Tag-7 film: the printer prints balls, not the trophy
      const u = druckU(t, ctx.ph), p = clamp01((u - DRUCK.start) / (DRUCK.end - DRUCK.start)), h = POKAL_H * p, kp = clamp01((u - DRUCK.end) / DRUCK.pop);
      const out = u > DRUCK.vanish && typeof globalThis.__druckT !== 'number' ? 1 - sstep((u - DRUCK.vanish) / 0.6) : 1;
      const pop = 1 + 0.4 * Math.sin(PI * kp) * (u > DRUCK.end ? 1 : 0), lift = u > DRUCK.end ? 0.05 * sstep(kp * 2) + Math.sin(t * 2.4) * 0.006 * kp : 0;
      o.position.y = (BED + lift) * S; o.rotation.y = u > DRUCK.end ? (u - DRUCK.end) * 1.6 : 0; o.scale.setScalar(Math.max(0.001, pop * out) * S);
      parts.forEach(([m, [, , ph0, y0]]) => { const f = clamp01((h - y0) / ph0); m.visible = f > 0.001; m.scale.y = Math.max(0.0001, ph0 * f); m.position.y = y0 + ph0 * f / 2; });
      handles.forEach(m => { m.visible = p >= 1; });
      glints.forEach((m, i) => { const a = u - DRUCK.end - i * 0.15, on = a > 0 && a < 1.6; m.visible = on && u < DRUCK.vanish; if (on) { const s = Math.sin(PI * a / 1.6); m.scale.set(0.02 * s, 0.02 * s, 0.02 * s); m.rotation.set(a * 3, a * 4, 0); } });
    });
    tr.position.set(0, BED * S, 0);
    const gold = mx(T, GOLD, 0.4, 1);
    const parts = POKAL.map(sp => [mm(tr, sp[0] === 'cyl' ? k.u.cyl : k.u.tub, gold, 0, 0, 0, sp[1], 0.001, sp[1]), sp]);
    const handles = [-1, 1].map(sx => { const m = mm(tr, k.u.tor, gold, sx * 0.04, 0.1, 0, 0.05, 0.05, 0.05); m.rotation.y = 0; return m; });
    const glints = [[-0.06, 0.16, 0.03], [0.06, 0.19, -0.02], [0.02, 0.22, 0.05], [-0.03, 0.12, -0.06]].map(([x, y, z], i) => mm(tr, ctx.box, glow(T, i % 2 ? 0xffffff : CYAN), x, y, z, 0.001, 0.001, 0.001));
  },

  // holo order counter: counter with projector, floating menu panel (trophy icon, lines, order button); the button flashes at the order tap (cycle: DRUCK)
  holotheke(ctx0) {
    const S = 1.3, ctx = { ...ctx0, add: (g, c, x, y, z, sx = 1, sy = sx, sz = sx) => ctx0.add(g, c, x * S, y * S, z * S, sx * S, sy * S, sz * S) };
    const k = kit(ctx), T = k.T;
    k.box(WHITE, 0, 0.07, 0, 0.3, 0.14, 0.12);
    k.box(NAVY, 0, 0.15, 0, 0.32, 0.02, 0.14);
    L(k.box(0, 0, 0.075, 0.061, 0.26, 0.014, 0.004), glow(T, CYAN));
    k.box(ctx.accent, 0, 0.12, 0.061, 0.26, 0.012, 0.004);
    k.cyl(STEEL2, 0, 0.17, 0, 0.09, 0.012, 0.09);
    L(k.cyl(0, 0, 0.178, 0, 0.06, 0.004, 0.06), glow(T, CYAN));
    rot(k.cone(glow(T, CYAN, 0.18), 0, 0.235, 0, 0.1, 0.11, 0.1), PI, 0, 0);   // beam: apex on the projector
    const pn = ctx.live((o, t) => { o.position.y = (0.33 + Math.sin((t + ctx.ph) * 2) * 0.008) * S; });
    pn.position.set(0, 0.33 * S, 0); pn.scale.setScalar(S);
    const q = gk(pn, k.u, ctx.box);
    q.box(glow(T, CYAN, 0.3), 0, 0, 0, 0.26, 0.17, 0.006);
    [[0.12, 0.08], [-0.12, 0.08], [0.12, -0.08], [-0.12, -0.08]].forEach(([x, y]) => q.box(glow(T, CYAN, 0.9), x, y, 0, 0.018, 0.018, 0.008));
    q.box(glow(T, CYAN, 0.9), 0.03, 0.045, 0.005, 0.12, 0.012, 0.004); q.box(glow(T, CYAN, 0.9), 0.015, 0.015, 0.005, 0.09, 0.012, 0.004);
    q.cyl(mx(T, GOLD, 0.6, 1), -0.07, 0.03, 0.006, 0.04, 0.025, 0.04); q.box(mx(T, GOLD, 0.6, 1), -0.07, 0.01, 0.006, 0.03, 0.02, 0.006);   // trophy icon
    const bm = glow(T, ORANGE), bh = glow(T, 0xffffff), btn = q.box(bm, 0.07, -0.055, 0.005, 0.08, 0.028, 0.004), ring = q.box(glow(T, 0xffffff, 0.35), 0.07, -0.055, 0.004, 0.08, 0.028, 0.003);
    ctx.live((o, t) => {   // order tap: button flashes and a ring spreads
      const u = druckU(t, ctx.ph) - DRUCK.tap, a = clamp01(u / 0.6), on = u > 0 && u < 0.9, sq = 1 - 0.18 * Math.sin(PI * clamp01(u / 0.3));
      btn.material = on ? bh : bm; btn.scale.set(0.08 * sq, 0.028 * sq, 0.004);
      ring.visible = on; ring.scale.set(0.08 + 0.1 * a, 0.028 + 0.06 * a, 0.003);
    });
  },
};

// Every prop gets a flat steel footing plate (12 triangles, merged into an existing colour bucket, so no extra draw calls).
// The plate is sized from the static parts the prop adds; props that float, lie flat on the ground or are meant to sit in the dirt skip it.
const NO_PLATE = new Set(['druckstation', 'holotheke', 'krater_klein', 'kristall', 'meteorit', 'ufo_wrack', 'alien_pflanze', 'drohne', 'pflanzbeet', 'flagge', 'laserbohrer']);
const withFooting = (name, fn) => NO_PLATE.has(name) ? fn : ctx => {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const add = (geo, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => {
    const m = ctx.add(geo, c, x, y, z, sx, sy, sz);
    lo[0] = Math.min(lo[0], x - sx / 2); hi[0] = Math.max(hi[0], x + sx / 2); lo[1] = Math.min(lo[1], y - sy / 2); lo[2] = Math.min(lo[2], z - sz / 2); hi[2] = Math.max(hi[2], z + sz / 2); hi[1] = Math.max(hi[1], y + sy / 2);
    return m;
  };
  fn({ ...ctx, add });
  if (hi[0] < lo[0] || lo[1] > 0.03 || lo[1] < -0.005) return;   // nothing static, floating, or sunk on purpose
  const x0 = Math.max(-0.18, lo[0] - 0.02), x1 = Math.min(0.18, hi[0] + 0.02), z0 = Math.max(-0.18, lo[2] - 0.02), z1 = Math.min(0.18, hi[2] + 0.02);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.max(0.12, x1 - x0), d = Math.max(0.12, z1 - z0);
  ctx.add(ctx.box, STEEL2, cx, 0.004, cz, w, 0.008, d);   // footing plate: top at y 0.008, below every part that starts at y 0
};
export const DEKO_TOKMOND = Object.fromEntries(Object.entries(PROPS).map(([n, fn]) => [n, withFooting(n, fn)]));
