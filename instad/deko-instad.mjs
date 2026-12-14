// Yard props for the Viking village Instad (BERUFE-SPEC.md, section "deko.mjs"). No imports: everything comes through ctx.
// Units: footprint x,z in -0.18..0.18, height <= 0.7, ground y = 0, visible sides face +x / +z.

const PI = Math.PI, TAU = Math.PI * 2;
const GEO = new WeakMap();   // unit geometries per THREE namespace
const unit = T => {
  if (!GEO.has(T)) GEO.set(T, {
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    tub: new T.CylinderGeometry(0.5, 0.4, 1, 8),
    sph: new T.SphereGeometry(0.5, 8, 6),
    cone: new T.ConeGeometry(0.5, 1, 7),
    cone4: new T.ConeGeometry(0.5, 1, 4),
    dome: new T.SphereGeometry(0.5, 10, 5, 0, TAU, 0, PI / 2),
    tor: new T.TorusGeometry(0.5, 0.09, 5, 12),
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
  return { box: mk(box), cyl: mk(u.cyl), sph: mk(u.sph), cone: mk(u.cone), tor: mk(u.tor) };
};
const rot = (m, x = 0, y = 0, z = 0) => (m.rotation.set(x, y, z), m);
const frac = v => v - Math.floor(v);
const glow = (T, c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, flatShading: true });

const WOOD = 0x8a5a36, WOOD2 = 0x6e4a2e, DARK = 0x3a2a1e, STONE = 0x8f8c86, IRON = 0x5a5f66, RED = 0xb3262a, GOLD = 0xe0b040, CREAM = 0xf2ede0, FUR = 0x9a7b5a, STRAW = 0xd4b45a, ROPE = 0xb89b68;

export const DEKO_INSTAD = {
  runenstein(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.03, 0, 0.32, 0.06, 0.26);
    rot(k.box(STONE, 0, 0.26, 0, 0.16, 0.42, 0.07), 0, 0, 0.05);
    k.cone4(STONE, 0.005, 0.5, 0, 0.14, 0.12, 0.06);
    [0.38, 0.28, 0.18].forEach((y, i) => {
      k.box(ctx.accent, 0, y, 0.037, 0.08, 0.014, 0.008);
      k.box(ctx.accent, i % 2 ? -0.025 : 0.025, y - 0.025, 0.037, 0.014, 0.05, 0.008);
    });
    k.sph(0x5f8a46, 0.1, 0.04, 0.08, 0.08, 0.05, 0.08);
  },

  schildstaender(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.015, 0, 0.34, 0.03, 0.12);
    [-0.14, 0.14].forEach(x => k.box(WOOD, x, 0.25, 0, 0.035, 0.46, 0.035));
    k.box(WOOD, 0, 0.45, 0, 0.32, 0.03, 0.035);
    k.cyl(ctx.accent, 0, 0.25, 0.03, 0.26, 0.03, 0.26).rotation.x = PI / 2;
    k.cyl(CREAM, 0, 0.25, 0.048, 0.18, 0.012, 0.18).rotation.x = PI / 2;
    k.cyl(RED, 0, 0.25, 0.056, 0.1, 0.012, 0.1).rotation.x = PI / 2;
    k.sph(GOLD, 0, 0.25, 0.062, 0.05, 0.05, 0.03);
    k.cyl(IRON, 0.01, 0.25, 0.03, 0.27, 0.02, 0.27).rotation.x = PI / 2;
  },

  speerbuendel(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.03, 0, 0.26, 0.06, 0.14);
    [[-0.07, 0.04, 0.08], [0.0, -0.03, 0.03], [0.07, 0.03, -0.07]].forEach(([x, lx, lz], i) => {
      const h = 0.58 - i * 0.04;
      rot(k.cyl(WOOD, x, 0.06 + h / 2, 0, 0.018, h, 0.018), lz, 0, -lx);
      const d = h / 2 + 0.045;
      rot(k.cone(IRON, x + lx * d, 0.06 + h / 2 + d, lz * d, 0.04, 0.09, 0.04), lz, 0, -lx);
    });
    k.box(ctx.accent, 0, 0.22, 0, 0.1, 0.025, 0.07);
    k.box(DARK, 0.1, 0.07, 0.07, 0.05, 0.03, 0.05);
  },

  waffenstaender(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.015, 0, 0.34, 0.03, 0.14);
    [-0.13, 0.13].forEach(x => k.box(WOOD, x, 0.22, 0, 0.035, 0.4, 0.035));
    k.box(WOOD, 0, 0.38, 0.02, 0.3, 0.03, 0.03);
    k.box(WOOD, 0, 0.2, 0.02, 0.3, 0.03, 0.03);
    // axe
    k.box(WOOD2, -0.07, 0.3, 0.05, 0.02, 0.3, 0.02);
    k.box(IRON, -0.095, 0.4, 0.05, 0.06, 0.08, 0.015);
    // sword
    k.box(IRON, 0.05, 0.3, 0.05, 0.025, 0.4, 0.01);
    k.box(GOLD, 0.05, 0.12, 0.05, 0.07, 0.02, 0.02);
    k.box(ctx.accent, 0.05, 0.08, 0.05, 0.022, 0.06, 0.022);
    k.sph(GOLD, 0.05, 0.045, 0.05, 0.03);
  },

  fischgestell(ctx) {
    const k = kit(ctx);
    [-1, 1].forEach(s => {
      rot(k.box(WOOD, s * 0.1, 0.268, 0.0, 0.03, 0.54, 0.03), 0, 0, -s * 0.22);   // AUDIT: legs were 0.017 below the ground, raised
      rot(k.box(WOOD, s * 0.1, 0.268, 0.1, 0.03, 0.54, 0.03), 0, 0, -s * 0.22);
    });
    k.box(WOOD2, 0, 0.5, 0, 0.1, 0.03, 0.03);
    k.box(WOOD2, 0, 0.5, 0.1, 0.1, 0.03, 0.03);
    [[-0.03, 0.0], [0.03, 0.0], [-0.03, 0.1], [0.03, 0.1], [0, 0.05]].forEach(([x, z], i) => {
      const f = i === 4 ? ctx.accent : 0xa9b4b8;
      k.rb(f, x, 0.4, z, 0.025, 0.14, 0.03);
      k.cone4(f, x, 0.31, z, 0.04, 0.05, 0.015);
    });
    k.box(WOOD2, 0.14, 0.04, 0.12, 0.08, 0.08, 0.06);
  },

  fischernetz(ctx) {
    const k = kit(ctx);
    [-0.14, 0.14].forEach(x => k.box(WOOD, x, 0.3, -0.06, 0.03, 0.6, 0.03));
    k.box(WOOD, 0, 0.58, -0.06, 0.3, 0.025, 0.025);
    rot(k.box(0xa8956a, 0, 0.3, 0.02, 0.28, 0.5, 0.01), 0.3, 0, 0);
    [0.18, 0.3, 0.42].forEach(y => rot(k.box(ROPE, 0, y, 0.025 + (0.58 - y) * 0.0, 0.29, 0.012, 0.012), 0.3, 0, 0));
    [-0.1, 0, 0.1].forEach(x => rot(k.box(ROPE, x, 0.3, 0.025, 0.012, 0.5, 0.012), 0.3, 0, 0));
    [-0.1, 0, 0.1].forEach((x, i) => k.sph(i === 1 ? ctx.accent : RED, x, 0.54, 0.03, 0.04));
    k.sph(IRON, 0.1, 0.02, 0.13, 0.04);   // AUDIT: net weight hovered 0.04 above the ground
  },

  anker(ctx) {
    const k = kit(ctx);
    k.box(IRON, 0, 0.32, 0, 0.035, 0.56, 0.035);
    k.box(WOOD2, 0, 0.5, 0, 0.2, 0.03, 0.03);
    k.tor(IRON, 0, 0.6, 0, 0.1, 0.1, 0.1);
    [-1, 1].forEach(s => {
      rot(k.box(IRON, s * 0.075, 0.1, 0, 0.1, 0.03, 0.03), 0, 0, s * 0.5);
      rot(k.cone4(IRON, s * 0.14, 0.15, 0, 0.06, 0.08, 0.03), 0, 0, -s * 0.5);
    });
    k.box(IRON, 0, 0.04, 0, 0.08, 0.04, 0.04);
    k.cyl(ROPE, 0.13, 0.025, 0.1, 0.1, 0.05, 0.1);   // AUDIT: rope coil hovered 0.015 above the ground
    k.box(ctx.accent, 0, 0.42, 0.02, 0.05, 0.05, 0.02);
  },

  webstuhl(ctx) {
    const k = kit(ctx);
    [-0.14, 0.14].forEach(x => { k.box(WOOD, x, 0.3, 0, 0.035, 0.6, 0.05); k.box(WOOD2, x, 0.015, 0, 0.04, 0.03, 0.2); });
    k.box(WOOD, 0, 0.58, 0, 0.32, 0.035, 0.04);
    k.box(WOOD, 0, 0.12, 0, 0.32, 0.03, 0.04);
    for (let i = 0; i < 7; i++) k.box(CREAM, -0.105 + i * 0.035, 0.36, 0.0, 0.008, 0.44, 0.008);
    k.box(ctx.accent, 0, 0.17, 0.005, 0.24, 0.06, 0.012);
    k.box(RED, 0, 0.24, 0.005, 0.24, 0.025, 0.012);
    const g = ctx.live((o, t) => { t += ctx.ph; o.position.x = Math.sin(t * 1.6) * 0.08; });   // AUDIT: 0.1 pushed the shuttle through the frame posts
    g.position.set(0, 0.3, 0.016);   // AUDIT: shuttle floated 0.018 in front of the warp, now weaves through it
    g.p(ctx.box, WOOD2, 0, 0, 0, 0.07, 0.022, 0.025);
  },

  spinnrad(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.03, 0, 0.34, 0.04, 0.1);
    [-0.1, 0.06].forEach(x => rot(k.box(WOOD, x, 0.16, 0, 0.03, 0.26, 0.03), 0, 0, x < 0 ? -0.2 : 0.1));
    k.box(WOOD, 0.1, 0.18, 0, 0.03, 0.3, 0.04);
    k.cyl(WOOD, 0.12, 0.36, 0, 0.02, 0.1, 0.02).rotation.z = PI / 2;
    k.cone(CREAM, 0.14, 0.38, 0, 0.05, 0.1, 0.05).rotation.z = -PI / 2;
    const g = ctx.live((o, t) => { o.rotation.z = -(t + ctx.ph) * 2.2; });
    g.position.set(-0.04, 0.3, 0.045);
    const q = gk(g, k.u, ctx.box);
    q.tor(WOOD, 0, 0, 0, 0.3, 0.3, 0.5);
    for (let i = 0; i < 4; i++) { const m = q.box(WOOD2, 0, 0, 0, 0.28, 0.012, 0.012); m.rotation.z = i * PI / 4; }
    q.sph(ctx.accent, 0, 0, 0.01, 0.045);
  },

  kessel(ctx) {
    const k = kit(ctx);
    [0, 1, 2].forEach(i => {
      const a = i * TAU / 3 + 0.4;
      rot(k.cyl(WOOD2, Math.cos(a) * 0.1, 0.3, Math.sin(a) * 0.1, 0.025, 0.6, 0.025), Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    });
    k.cone(0x3a3a3a, 0, 0.03, 0, 0.14, 0.05, 0.14);
    k.cone(0xe8431f, 0, 0.06, 0, 0.1, 0.1, 0.1);
    k.tub(IRON, 0, 0.25, 0, 0.26, 0.2, 0.26);
    k.tor(DARK, 0, 0.35, 0, 0.27, 0.27, 0.27).rotation.x = PI / 2;
    k.cyl(ctx.accent, 0, 0.345, 0, 0.21, 0.02, 0.21);
    k.box(DARK, 0, 0.45, 0, 0.012, 0.22, 0.012);   // AUDIT: ladle stick hovered 0.05 above the kettle, now dips into it
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.children.forEach((m, i) => {
        const b = frac(t * 0.5 + i / 3);
        m.position.set(Math.sin(t * 3 + i * 2) * 0.03, 0.01 + b * 0.16, Math.cos(t * 2 + i) * 0.03);
        m.scale.setScalar(0.04 * (1 - b * 0.5) + 0.01);
      });
    });
    g.position.set(0, 0.36, 0);
    const q = gk(g, k.u, ctx.box);
    for (let i = 0; i < 3; i++) q.sph(i ? CREAM : 0xdfe9ee, 0, 0, 0, 0.04);
  },

  kraeutertisch(ctx) {
    const k = kit(ctx);
    k.box(WOOD, 0, 0.25, 0, 0.34, 0.025, 0.2);
    [[-0.14, -0.07], [0.14, -0.07], [-0.14, 0.07], [0.14, 0.07]].forEach(([x, z]) => k.box(WOOD2, x, 0.12, z, 0.03, 0.24, 0.03));
    k.box(WOOD2, 0, 0.55, -0.08, 0.34, 0.02, 0.02);
    [-1, 1].forEach(s => k.box(WOOD2, s * 0.16, 0.275, -0.08, 0.025, 0.55, 0.025));   // AUDIT: the drying rail had no posts and floated
    [-0.12, -0.04, 0.04, 0.12].forEach((x, i) => {
      k.cone([0x5a8f3c, 0x7ea04a, ctx.accent, 0x4f9a3c][i], x, 0.46, -0.08, 0.06, 0.14, 0.06).rotation.z = PI;
      k.box(ROPE, x, 0.535, -0.08, 0.01, 0.03, 0.01);   // AUDIT: top no longer coplanar with the rail top
    });
    k.tub(CREAM, -0.08, 0.3, 0.02, 0.07, 0.07, 0.07);
    k.tub(0xb9794a, 0.0, 0.3, 0.05, 0.07, 0.07, 0.07);
    k.sph(0x6a9a3a, 0.09, 0.285, 0.02, 0.07, 0.04, 0.07);
    k.cyl(GOLD, 0.12, 0.29, 0.07, 0.04, 0.04, 0.04);
  },

  totempfahl(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.02, 0, 0.26, 0.04, 0.26);
    k.cyl6(WOOD2, 0, 0.17, 0, 0.14, 0.26, 0.14);
    k.cyl6(WOOD, 0, 0.42, 0, 0.13, 0.26, 0.13);
    k.cyl6(WOOD2, 0, 0.6, 0, 0.12, 0.14, 0.12);
    [[0.12, RED], [0.32, ctx.accent], [0.52, GOLD]].forEach(([y, c]) => {
      k.box(c, 0, y, 0.07, 0.1, 0.04, 0.03);
      k.box(CREAM, -0.025, y - 0.035, 0.075, 0.025, 0.025, 0.02);
      k.box(CREAM, 0.025, y - 0.035, 0.075, 0.025, 0.025, 0.02);
      k.box(DARK, 0, y + 0.03, 0.078, 0.07, 0.012, 0.012);
    });
    k.box(RED, 0, 0.45, 0.075, 0.03, 0.05, 0.03);
    [-1, 1].forEach(s => rot(k.box(WOOD, s * 0.1, 0.6, 0, 0.1, 0.03, 0.02), 0, 0, s * 0.3));
    k.cone4(GOLD, 0, 0.7, 0, 0.1, 0.1, 0.1).scale.y = 0.0 + 0.1;
  },

  schaedelpfahl(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.025, 0, 0.24, 0.05, 0.24);
    k.box(DARK, 0, 0.33, 0, 0.04, 0.6, 0.04);
    k.box(DARK, 0, 0.5, 0, 0.3, 0.035, 0.035);
    [[-0.12, 0.44], [0.12, 0.44], [0, 0.6]].forEach(([x, y]) => {
      k.sph(CREAM, x, y, 0.03, 0.09, 0.09, 0.08);
      k.box(CREAM, x, y - 0.055, 0.035, 0.05, 0.03, 0.05);
      k.box(DARK, x - 0.02, y + 0.005, 0.07, 0.025, 0.025, 0.012);
      k.box(DARK, x + 0.02, y + 0.005, 0.07, 0.025, 0.025, 0.012);
    });
    k.box(ctx.accent, 0, 0.2, 0.025, 0.07, 0.1, 0.01);
  },

  garbe(ctx) {
    const k = kit(ctx);
    [[-0.07, -0.04, 0.55, 0.1], [0.07, 0.04, 0.5, 0.0], [0.0, 0.1, 0.58, -0.1]].forEach(([x, z, h, tilt], i) => {
      rot(k.cone(i === 1 ? 0xe4c566 : STRAW, x, h / 2, z, 0.17, h, 0.17), 0, 0, tilt * 0.4);
      k.cyl(ROPE, x, h * 0.4, z, 0.1, 0.02, 0.1);
    });
    k.box(ctx.accent, 0.07, 0.2, 0.09, 0.025, 0.04, 0.012);
    k.sph(GOLD, 0.0, 0.5, 0.1, 0.02);
  },

  handmuehle(ctx) {
    const k = kit(ctx);
    k.cyl(WOOD2, 0, 0.04, 0, 0.3, 0.08, 0.3);
    k.cyl(STONE, 0, 0.12, 0, 0.26, 0.07, 0.26);
    k.cyl(0x7b7872, 0, 0.18, 0, 0.24, 0.06, 0.24);
    k.cyl(DARK, 0, 0.215, 0, 0.05, 0.02, 0.05);
    k.box(WOOD, 0.1, 0.24, 0.0, 0.02, 0.12, 0.02);
    k.box(WOOD, 0.04, 0.2, 0.0, 0.14, 0.02, 0.02);
    k.cone(CREAM, 0.0, 0.07, 0.17, 0.12, 0.06, 0.08);
    k.cyl(ctx.accent, 0.0, 0.035, 0.151, 0.14, 0.03, 0.02);
  },

  toepferscheibe(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.14, 0, 0.3, 0.025, 0.28);
    [[-0.12, -0.11], [0.12, -0.11], [-0.12, 0.11], [0.12, 0.11]].forEach(([x, z]) => k.box(WOOD, x, 0.07, z, 0.03, 0.14, 0.03));
    k.cyl(WOOD, 0, 0.19, 0, 0.04, 0.08, 0.04);
    k.cyl(STONE, 0, 0.235, 0, 0.17, 0.02, 0.17);
    k.sph(0xc0714a, 0, 0.29, 0, 0.1, 0.11, 0.1);
    k.cyl(DARK, 0, 0.335, 0, 0.05, 0.01, 0.05);
    k.tub(ctx.accent, 0.12, 0.05, 0.14, 0.07, 0.08, 0.07);
    k.tub(0xc0714a, -0.1, 0.04, 0.14, 0.06, 0.06, 0.06);
    k.box(CREAM, 0.1, 0.16, 0.08, 0.06, 0.012, 0.04);
  },

  fellgestell(ctx) {
    const k = kit(ctx);
    [-0.14, 0.14].forEach(x => { k.box(WOOD, x, 0.27, 0, 0.035, 0.54, 0.035); k.box(WOOD2, x, 0.015, 0, 0.04, 0.03, 0.16); });
    k.box(WOOD, 0, 0.5, 0, 0.3, 0.03, 0.03);
    k.box(WOOD, 0, 0.1, 0, 0.3, 0.03, 0.03);
    k.box(FUR, 0, 0.3, 0.012, 0.22, 0.36, 0.015);
    k.box(0x7b5e40, 0.05, 0.38, 0.022, 0.08, 0.1, 0.01);
    k.box(CREAM, -0.05, 0.22, 0.022, 0.08, 0.08, 0.01);
    [0.12, 0.3, 0.46].forEach(y => { k.box(ROPE, -0.115, y, 0.025, 0.02, 0.012, 0.012); k.box(ROPE, 0.115, y, 0.025, 0.02, 0.012, 0.012); });
    k.box(ctx.accent, 0, 0.5, 0.025, 0.06, 0.04, 0.012);
  },

  gerbbottich(ctx) {
    const k = kit(ctx);
    k.tub(WOOD, 0, 0.14, 0, 0.3, 0.28, 0.3);
    k.cyl(0x6a4a22, 0, 0.275, 0, 0.26, 0.012, 0.26);
    [0.06, 0.22].forEach(y => k.cyl(IRON, 0, y, 0, 0.3, 0.018, 0.3));
    rot(k.box(WOOD2, 0.04, 0.42, 0.04, 0.025, 0.4, 0.025), 0.3, 0, -0.25);
    k.box(FUR, 0.13, 0.22, 0.12, 0.1, 0.18, 0.025).rotation.z = 0.2;
    k.box(ctx.accent, 0.1, 0.1, 0.152, 0.07, 0.04, 0.01);
    k.box(0x7b5e40, -0.14, 0.04, 0.12, 0.1, 0.05, 0.08);
  },

  bienenkorb(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.03, 0, 0.3, 0.04, 0.3);
    [0.3, 0.22, 0.14].forEach((w, i) => k.dome(i === 1 ? 0xc9a24a : STRAW, 0, 0.05 + i * 0.07, 0, w, 0.2 + w * 0.5, w));
    [0.13, 0.22, 0.31].forEach((y, i) => k.cyl(i === 1 ? ctx.accent : ROPE, 0, y, 0, 0.29 - i * 0.07, 0.012, 0.29 - i * 0.07));
    k.cone(STRAW, 0, 0.34, 0, 0.05, 0.06, 0.05);
    k.box(DARK, 0, 0.1, 0.14, 0.05, 0.035, 0.02);
    k.sph(GOLD, 0.06, 0.12, 0.15, 0.02);
  },

  huehnerstall(ctx) {
    const k = kit(ctx);
    [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.0], [0.1, 0.0]].forEach(([x, z]) => k.box(WOOD2, x, 0.05, z, 0.025, 0.1, 0.025));
    k.box(WOOD, 0, 0.19, -0.05, 0.26, 0.18, 0.2);
    k.box(DARK, 0.05, 0.17, 0.052, 0.07, 0.09, 0.012);
    rot(k.box(ctx.accent, 0, 0.32, -0.05, 0.3, 0.025, 0.26), 0.0, 0, 0.0).scale.set(0.3, 0.025, 0.26);
    k.cone4(ctx.accent, 0, 0.34, -0.05, 0.32, 0.1, 0.32).rotation.y = PI / 4;
    rot(k.box(WOOD, 0.05, 0.04, 0.1, 0.07, 0.01, 0.16), -0.4, 0, 0);
    k.sph(CREAM, 0.1, 0.07, 0.15, 0.09, 0.07, 0.07);
    k.sph(RED, 0.115, 0.115, 0.155, 0.025);
    k.cone4(GOLD, 0.15, 0.08, 0.16, 0.02, 0.025, 0.02).rotation.z = -PI / 2;
    k.sph(0xb06a3a, -0.12, 0.04, 0.12, 0.07, 0.06, 0.06);
  },

  ziege(ctx) {
    const k = kit(ctx);
    const g = ctx.live((o, t) => { o.position.y = Math.abs(Math.sin((t + ctx.ph) * 2)) * 0.012; o.rotation.z = Math.sin((t + ctx.ph) * 2) * 0.02; });
    const q0 = gk(g, k.u, ctx.box), f = 0.85;   // goat is modelled at 1:1, shrunk and shifted to fit the slot
    const q = {};
    ['box', 'cone'].forEach(n => { q[n] = (c, x, y, z, a, b = a, d = a) => q0[n](c, x * f - 0.04, y * f, z * f, a * f, b * f, d * f); });
    q.box(CREAM, 0, 0.22, 0, 0.26, 0.13, 0.1);
    [[-0.1, -0.035], [-0.1, 0.035], [0.1, -0.035], [0.1, 0.035]].forEach(([x, z]) => q.box(0x6a5a4a, x, 0.08, z, 0.025, 0.16, 0.025));
    rot(q.box(CREAM, 0.15, 0.3, 0, 0.07, 0.15, 0.06), 0, 0, -0.5);
    q.box(CREAM, 0.2, 0.37, 0, 0.1, 0.07, 0.06);
    q.box(DARK, 0.255, 0.355, 0, 0.03, 0.03, 0.04);
    q.box(CREAM, 0.215, 0.32, 0, 0.02, 0.05, 0.015);
    [-0.02, 0.02].forEach(z => rot(q.cone(ctx.accent, 0.17, 0.43, z * 1.6, 0.02, 0.07, 0.02), 0.0, 0, 0.5));
    q.box(DARK, 0.21, 0.385, 0.032, 0.015, 0.015, 0.01);
    q.cone(CREAM, -0.14, 0.25, 0, 0.03, 0.06, 0.03).rotation.z = PI / 2 + 0.3;
    k.sph(0x5f8a46, 0.12, 0.015, 0.13, 0.08, 0.03, 0.08);
  },

  rabe(ctx) {
    const k = kit(ctx);
    k.cyl6(WOOD2, 0, 0.17, 0, 0.05, 0.34, 0.05);
    k.box(WOOD, 0, 0.35, 0, 0.14, 0.03, 0.14);
    k.box(DARK, 0, 0.44, 0, 0.1, 0.16, 0.18);   // AUDIT: the raven body floated 0.055 above its perch, lowered onto it
    rot(k.box(0x23262e, -0.07, 0.42, 0, 0.1, 0.05, 0.1), 0, 0, 0.4);
    k.cone4(ctx.accent, 0, 0.375, 0.0, 0.03, 0.04, 0.03);
    const g = ctx.live((o, t) => { o.rotation.y = Math.sin((t + ctx.ph) * 0.9) * 0.9; });
    g.position.set(0.04, 0.54, 0);
    const q = gk(g, k.u, ctx.box);
    q.sph(0x23262e, 0, 0, 0, 0.09, 0.09, 0.08);
    q.cone(DARK, 0.07, -0.005, 0, 0.04, 0.08, 0.03).rotation.z = -PI / 2;
    q.sph(CREAM, 0.03, 0.015, 0.035, 0.02);
    q.sph(GOLD, 0.075, 0.005, 0.012, 0.012);
  },

  wolfszwinger(ctx) {
    const k = kit(ctx);
    [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16], [0, 0.16], [0.16, 0], [-0.16, 0], [0, -0.16]].forEach(([x, z]) => {
      k.cone4(WOOD2, x, 0.3, z, 0.04, 0.12, 0.04);
      k.box(WOOD, x, 0.17, z, 0.035, 0.34, 0.035);
    });
    [0.14, 0.26].forEach(y => { k.box(WOOD2, 0, y, 0.16, 0.32, 0.02, 0.02); k.box(WOOD2, 0.16, y, 0, 0.02, 0.02, 0.32); });
    k.box(0x6a8a46, 0, 0.005, 0, 0.3, 0.01, 0.3);
    k.sph(0x7d8087, -0.01, 0.07, 0.0, 0.2, 0.12, 0.1);
    k.sph(0x7d8087, 0.1, 0.09, 0.03, 0.09, 0.08, 0.08);
    k.cone4(0x7d8087, 0.16, 0.08, 0.03, 0.05, 0.06, 0.05).rotation.z = -PI / 2;
    [0.1, 0.12].forEach(x => k.cone4(DARK, x, 0.14, 0.0, 0.025, 0.04, 0.02));
    k.box(ctx.accent, 0.1, 0.07, 0.075, 0.07, 0.015, 0.01);
    k.sph(CREAM, -0.08, 0.02, 0.08, 0.04, 0.025, 0.03);
  },

  trommel(ctx) {
    const k = kit(ctx);
    k.cyl(WOOD, 0, 0.14, 0, 0.26, 0.24, 0.26);
    k.cyl(CREAM, 0, 0.262, 0, 0.27, 0.014, 0.27);
    k.cyl(CREAM, 0, 0.018, 0, 0.27, 0.014, 0.27);
    [0.04, 0.24].forEach(y => k.cyl(ctx.accent, 0, y, 0, 0.268, 0.02, 0.268));
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3 + 0.3;
      rot(k.box(ROPE, Math.cos(a) * 0.131, 0.14, Math.sin(a) * 0.131, 0.014, 0.22, 0.012), 0, -a, 0.0);
    }
    rot(k.cyl(WOOD2, 0.0, 0.3, 0.06, 0.016, 0.16, 0.016), 0, 0, 0.8);
    rot(k.cyl(WOOD2, 0.07, 0.3, -0.03, 0.016, 0.16, 0.016), 0, 0, -0.5);
    k.sph(RED, 0.06, 0.34, 0.06, 0.03);
  },

  lyra(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.015, 0, 0.18, 0.03, 0.12);
    k.rb(WOOD, 0, 0.14, 0, 0.17, 0.2, 0.06);
    k.cyl(DARK, 0, 0.14, 0.032, 0.07, 0.01, 0.07).rotation.x = PI / 2;
    [-0.075, 0.075].forEach(x => k.box(WOOD, x, 0.38, 0, 0.025, 0.36, 0.03));
    k.box(WOOD2, 0, 0.55, 0, 0.18, 0.03, 0.035);
    k.box(GOLD, 0, 0.255, 0.01, 0.17, 0.016, 0.03);
    for (let i = 0; i < 5; i++) k.box(i === 2 ? ctx.accent : CREAM, -0.05 + i * 0.025, 0.4, 0.02, 0.004, 0.28, 0.004);
    k.sph(GOLD, -0.075, 0.56, 0.02, 0.03);
    k.sph(GOLD, 0.075, 0.56, 0.02, 0.03);
  },

  hornstaender(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.015, 0, 0.3, 0.03, 0.14);
    k.box(WOOD, 0, 0.17, 0, 0.04, 0.3, 0.04);
    k.box(WOOD, 0, 0.3, 0, 0.26, 0.03, 0.04);
    [-1, 1].forEach(s => {
      rot(k.cone(CREAM, s * 0.1, 0.4, 0.0, 0.07, 0.2, 0.07), 0, 0, -s * 0.5);
      k.cyl(GOLD, s * 0.055, 0.32, 0, 0.075, 0.025, 0.075).rotation.z = s * 0.5;
      k.sph(DARK, s * 0.155, 0.48, 0, 0.025);
    });
    k.box(ctx.accent, 0, 0.3, 0.025, 0.08, 0.04, 0.012);
    k.tub(WOOD, 0.1, 0.06, 0.1, 0.07, 0.1, 0.07);
  },

  metfass(ctx) {
    const k = kit(ctx);
    k.tub(WOOD, 0, 0.17, 0, 0.3, 0.34, 0.3).scale.set(0.3, 0.34, 0.3);
    [[0.06, 0.266], [0.17, 0.284], [0.28, 0.302]].forEach(([y, d]) => k.cyl(IRON, 0, y, 0, d, 0.02, d));   // AUDIT: hoops followed the taper (bottom hoop floated 0.03 outside the staves)
    k.cyl(ctx.accent, 0, 0.225, 0, 0.292, 0.025, 0.292);
    k.cyl(WOOD2, 0, 0.345, 0, 0.26, 0.015, 0.26);
    k.box(IRON, 0.0, 0.12, 0.155, 0.03, 0.03, 0.05);
    k.sph(GOLD, 0.0, 0.1, 0.18, 0.025);
    k.tub(CREAM, 0.14, 0.04, 0.12, 0.06, 0.08, 0.06);
    k.tub(GOLD, 0.1, 0.04, 0.16, 0.05, 0.08, 0.05);
    k.box(WOOD2, -0.14, 0.02, 0.1, 0.07, 0.04, 0.07);
  },

  brotofen(ctx) {
    const k = kit(ctx);
    k.box(STONE, 0, 0.04, 0, 0.34, 0.08, 0.3);
    k.dome(0xa9a49c, 0, 0.08, 0, 0.32, 0.46, 0.28);
    k.box(DARK, 0.0, 0.17, 0.13, 0.12, 0.1, 0.05);
    k.box(0xe8431f, 0, 0.145, 0.158, 0.08, 0.04, 0.012).material = glow(k.T, 0xe8431f);
    k.box(STONE, 0, 0.23, 0.14, 0.16, 0.025, 0.06);
    k.cyl(STONE, -0.08, 0.33, -0.06, 0.07, 0.18, 0.07);   // AUDIT: chimney started 0.036 above the dome surface
    k.cyl(DARK, -0.08, 0.425, -0.06, 0.05, 0.015, 0.05);
    k.rb(0xc88a3e, 0.12, 0.095, 0.15, 0.06, 0.035, 0.04);
    k.rb(0xc88a3e, 0.14, 0.095, 0.1, 0.05, 0.035, 0.04);
    k.box(ctx.accent, 0.0, 0.265, 0.14, 0.03, 0.03, 0.03);
  },

  schleifstein(ctx) {
    const k = kit(ctx);
    [-1, 1].forEach(s => rot(k.box(WOOD, s * 0.1, 0.17, 0, 0.03, 0.34, 0.03), 0, 0, -s * 0.15));
    k.box(WOOD2, 0, 0.015, 0, 0.3, 0.03, 0.2);
    k.box(WOOD2, 0, 0.015, 0.1, 0.3, 0.03, 0.03);
    k.cyl(STONE, 0, 0.28, 0, 0.24, 0.06, 0.24).rotation.z = PI / 2;
    k.box(IRON, 0.0, 0.28, 0.0, 0.26, 0.025, 0.025);   // AUDIT: axle now reaches the crank
    k.box(WOOD, 0.12, 0.28, 0.05, 0.015, 0.015, 0.11);   // AUDIT: crank arm and grip were 0.09 apart, now connected
    k.box(WOOD, 0.12, 0.28, 0.105, 0.02, 0.06, 0.02);
    k.tub(DARK, 0, 0.1, 0.11, 0.1, 0.06, 0.1);
    k.cyl(0x6aa0c0, 0, 0.13, 0.11, 0.08, 0.005, 0.08);
    rot(k.box(IRON, 0.05, 0.2, 0.12, 0.07, 0.014, 0.02), 0, 0, 0.5);
    k.box(ctx.accent, 0, 0.04, 0.04, 0.04, 0.02, 0.02);   // AUDIT: plate hung in mid-air, now rests on the base
  },

  hackklotz(ctx) {
    const k = kit(ctx);
    k.cyl6(WOOD, 0, 0.12, 0, 0.2, 0.24, 0.2);
    k.cyl6(0xc8a066, 0, 0.245, 0, 0.19, 0.01, 0.19);
    rot(k.box(WOOD2, 0.02, 0.4, 0, 0.025, 0.3, 0.025), 0, 0, -0.3);
    rot(k.box(IRON, -0.03, 0.27, 0, 0.07, 0.1, 0.02), 0, 0, -0.3);
    k.box(ctx.accent, 0.075, 0.51, 0, 0.03, 0.04, 0.03);
    k.cyl6(0xa87a46, 0.13, 0.05, 0.12, 0.08, 0.1, 0.08);
    k.cyl6(0xa87a46, 0.14, 0.12, 0.1, 0.07, 0.07, 0.07).rotation.x = PI / 2;
    k.box(WOOD2, -0.12, 0.012, 0.12, 0.08, 0.024, 0.03);
    k.box(CREAM, -0.14, 0.01, 0.05, 0.04, 0.02, 0.03);
  },

  pfeilziel(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.012, 0, 0.3, 0.025, 0.1);
    rot(k.box(WOOD, -0.1, 0.17, 0, 0.03, 0.34, 0.03), 0, 0, 0.2);
    rot(k.box(WOOD, 0.1, 0.17, 0, 0.03, 0.34, 0.03), 0, 0, -0.2);
    [[0.34, STRAW], [0.28, CREAM], [0.2, RED], [0.12, ctx.accent], [0.05, GOLD]].forEach(([d, c], i) => {
      k.cyl(c, 0, 0.4, 0.03 + i * 0.006, d, 0.025, d).rotation.x = PI / 2;
    });
    rot(k.cyl(DARK, 0.07, 0.43, 0.07, 0.01, 0.14, 0.01), PI / 2, 0, 0);
    rot(k.cyl(DARK, -0.09, 0.34, 0.07, 0.01, 0.14, 0.01), PI / 2, 0, 0);
    k.box(CREAM, 0.07, 0.43, 0.14, 0.03, 0.03, 0.01);
    k.box(CREAM, -0.09, 0.34, 0.14, 0.03, 0.03, 0.01);
  },

  truhe(ctx) {
    const k = kit(ctx);
    k.box(WOOD, 0, 0.09, 0, 0.32, 0.18, 0.2);
    k.rb(WOOD2, 0, 0.215, 0, 0.32, 0.08, 0.2).scale.set(0.33, 0.12, 0.21);   // AUDIT: lid was exactly as wide as the body (coplanar side faces), now a lip
    [-0.1, 0.1].forEach(x => k.box(IRON, x, 0.14, 0.003, 0.03, 0.26, 0.212));
    k.box(ctx.accent, 0, 0.1, 0.0, 0.325, 0.03, 0.206);
    k.box(GOLD, 0, 0.17, 0.104, 0.05, 0.06, 0.012);
    k.box(DARK, 0, 0.165, 0.112, 0.012, 0.025, 0.006);
    k.sph(GOLD, 0.08, 0.29, 0.07, 0.04);
    k.sph(RED, 0.115, 0.28, 0.05, 0.03);
    k.box(GOLD, 0.12, 0.0075, 0.13, 0.05, 0.015, 0.04);   // AUDIT: coin floated 0.0125
  },

  salzpfanne(ctx) {
    const k = kit(ctx);
    k.box(STONE, 0, 0.03, 0, 0.34, 0.06, 0.26);
    k.box(DARK, 0, 0.075, 0, 0.3, 0.03, 0.22);
    k.box(0xcfe0e6, 0, 0.095, 0, 0.26, 0.012, 0.18);
    k.cone(CREAM, -0.05, 0.14, -0.02, 0.12, 0.08, 0.1);
    k.cone(0xf8f5ec, 0.06, 0.13, 0.03, 0.1, 0.06, 0.09);
    k.cone(CREAM, -0.02, 0.12, 0.06, 0.07, 0.04, 0.06);
    rot(k.box(WOOD, 0.1, 0.2, 0.1, 0.02, 0.3, 0.02), 0, 0, -0.9).position.set(0.07, 0.2, 0.12);
    k.box(IRON, 0.175, 0.05, 0.12, 0.02, 0.025, 0.1).rotation.y = 0.0;   // AUDIT: side face was coplanar with the stone base (x=0.17)
    k.cyl(WOOD, 0.14, 0.08, 0.14, 0.07, 0.08, 0.07);
    k.box(ctx.accent, 0.14, 0.13, 0.14, 0.05, 0.02, 0.05);
  },

  bernsteintisch(ctx) {
    const k = kit(ctx);
    k.box(WOOD, 0, 0.25, 0, 0.34, 0.025, 0.22);
    [[-0.14, -0.08], [0.14, -0.08], [-0.14, 0.08], [0.14, 0.08]].forEach(([x, z]) => k.box(WOOD2, x, 0.12, z, 0.03, 0.24, 0.03));
    k.box(RED, 0, 0.265, 0, 0.3, 0.012, 0.18);
    const am = [0xe8a030, 0xf0b840, 0xd98a1e];
    [[-0.1, -0.03, 0.06], [-0.03, 0.05, 0.05], [0.04, -0.04, 0.07], [0.1, 0.04, 0.05], [0.0, 0.0, 0.04]].forEach(([x, z, s], i) =>
      k.sph(i === 4 ? ctx.accent : am[i % 3], x, 0.28 + s * 0.3, z, s, s * 0.8, s));
    k.box(WOOD2, 0.0, 0.2, 0.08, 0.28, 0.012, 0.012);   // AUDIT: stretcher stopped 0.025 short of the legs
    k.tub(0xb7742a, 0.12, 0.33, -0.05, 0.07, 0.07, 0.07);
    k.sph(0xe8a030, 0.12, 0.37, -0.05, 0.05);
    k.box(CREAM, -0.12, 0.275, 0.07, 0.06, 0.012, 0.05);
  },

  laterne(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.025, 0, 0.18, 0.05, 0.18);
    k.box(WOOD, 0, 0.3, 0, 0.04, 0.55, 0.04);
    k.box(WOOD, 0.06, 0.55, 0, 0.14, 0.03, 0.03);
    rot(k.box(WOOD2, 0.03, 0.5, 0, 0.1, 0.02, 0.02), 0, 0, 0.6);
    k.box(IRON, 0.11, 0.52, 0, 0.012, 0.04, 0.012);
    k.box(IRON, 0.11, 0.4, 0, 0.1, 0.02, 0.1);
    k.cone4(ctx.accent, 0.11, 0.5, 0, 0.12, 0.06, 0.12).rotation.y = PI / 4;
    [[-0.04, -0.04], [0.04, -0.04], [-0.04, 0.04], [0.04, 0.04]].forEach(([x, z]) => k.box(IRON, 0.11 + x, 0.44, z, 0.012, 0.1, 0.012));
    const flame = glow(k.T, 0xffc040);
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      const f = 1 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 29 + 1);
      o.scale.set(1.0 - 0.1 * (f - 1), f, 1.0 - 0.1 * (f - 1));
    });
    g.position.set(0.11, 0.44, 0);
    g.p(k.u.cone, flame, 0, 0, 0, 0.05, 0.09, 0.05);
  },

  steinkreis(ctx) {
    const k = kit(ctx);
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7, h = 0.28 + (i % 3) * 0.08;
      rot(k.box(i % 2 ? STONE : 0x7a7873, Math.cos(a) * 0.14, h / 2, Math.sin(a) * 0.14, 0.07, h, 0.05), 0, -a + PI / 2, 0.05 * (i % 3 - 1));
    }
    k.cyl6(0x6f6c66, 0, 0.03, 0, 0.1, 0.06, 0.1);
    k.cone(0xe8431f, 0, 0.1, 0, 0.05, 0.08, 0.05).material = glow(k.T, 0xe8431f);
    k.box(ctx.accent, 0.168, 0.2, 0.0, 0.01, 0.08, 0.03);   // AUDIT: rune plate sat completely inside the stone, now on its face
    k.box(0x5f8a46, 0, 0.004, 0, 0.34, 0.008, 0.34).scale.set(0.34, 0.008, 0.34);
  },

  ruderboot(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.1, 0, 0.3, 0.03, 0.12);
    [-1, 1].forEach(s => k.box(WOOD2, s * 0.09, 0.045, 0, 0.05, 0.09, 0.09));   // AUDIT: the whole boat hovered 0.085 above the ground, now on two cradle blocks
    [-1, 1].forEach(s => {
      rot(k.box(WOOD, 0, 0.17, s * 0.075, 0.3, 0.1, 0.02), s * 0.3, 0, 0);
      k.box(ctx.accent, 0, 0.21, s * 0.082, 0.3, 0.022, 0.022);
    });
    [-1, 1].forEach(s => {
      rot(k.box(WOOD, s * 0.15, 0.23, 0, 0.05, 0.2, 0.025), 0, 0, -s * 0.5);
      k.sph(GOLD, s * 0.18, 0.32, 0, 0.03);
    });
    k.box(WOOD2, -0.05, 0.16, 0, 0.03, 0.02, 0.14);
    k.box(WOOD2, 0.06, 0.16, 0, 0.03, 0.02, 0.14);
    rot(k.cyl(WOOD, 0.0, 0.29, 0.13, 0.015, 0.3, 0.015), 0.0, 0, PI / 2 - 0.25);
    k.box(WOOD, 0.1, 0.16, 0.12, 0.08, 0.012, 0.025).rotation.z = 0.0;
    k.cyl(ROPE, -0.1, 0.17, 0, 0.06, 0.03, 0.06);
  },

  segeltuch(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.025, 0, 0.2, 0.05, 0.2);
    k.cyl6(WOOD, 0, 0.35, 0, 0.035, 0.66, 0.035);
    k.box(WOOD, 0, 0.55, 0.0, 0.3, 0.025, 0.025);
    k.box(CREAM, 0, 0.4, 0.02, 0.28, 0.27, 0.012);
    [-0.07, 0.07].forEach(x => k.box(RED, x, 0.4, 0.028, 0.045, 0.27, 0.01));
    k.box(ctx.accent, 0, 0.4, 0.03, 0.045, 0.27, 0.01);
    k.box(ROPE, 0, 0.26, 0.03, 0.28, 0.012, 0.012);
    k.cyl(CREAM, 0.1, 0.04, 0.12, 0.07, 0.2, 0.07).rotation.z = PI / 2;
    k.sph(GOLD, 0, 0.675, 0, 0.035);
  },

  wegweiser(ctx) {
    const k = kit(ctx);
    k.cone(STONE, 0, 0.03, 0, 0.2, 0.06, 0.2);
    k.box(WOOD2, 0, 0.32, 0, 0.045, 0.6, 0.045);
    [[0.5, 0.06, WOOD, 0.0], [0.38, -0.05, ctx.accent, PI], [0.26, 0.04, WOOD, 0.0]].forEach(([y, dx, c, flip], i) => {
      const s = flip ? -1 : 1;
      k.box(c, dx, y, 0.03, 0.2, 0.065, 0.015);
      k.cone4(c, dx + s * 0.12, y, 0.03, 0.065, 0.07, 0.015).rotation.z = -s * PI / 2;
      k.box(CREAM, dx - s * 0.02, y, 0.04, 0.09, 0.012, 0.006);
      k.box(DARK, dx, y - 0.025, 0.04, 0.12 - i * 0.02, 0.006, 0.006);
    });
    k.sph(GOLD, 0, 0.64, 0, 0.035);
  },

  seilrolle(ctx) {
    const k = kit(ctx);
    k.box(WOOD2, 0, 0.015, 0, 0.34, 0.03, 0.26);
    [-0.13, 0.13].forEach(x => k.box(WOOD, x, 0.17, 0, 0.03, 0.3, 0.16));
    k.cyl(WOOD, 0, 0.2, 0, 0.026, 0.3, 0.026).rotation.z = PI / 2;
    k.cyl(ROPE, 0, 0.2, 0, 0.17, 0.2, 0.17).rotation.z = PI / 2;
    [-0.075, -0.025, 0.025, 0.075].forEach((x, i) => k.cyl(i % 2 ? 0xa88a58 : ROPE, x, 0.2, 0, 0.2, 0.05, 0.2).rotation.z = PI / 2);
    k.box(ctx.accent, 0, 0.2, 0.1, 0.12, 0.025, 0.012);
    k.cyl(ROPE, 0.0, 0.03, 0.13, 0.08, 0.04, 0.08);
    rot(k.box(ROPE, 0.0, 0.04, 0.17, 0.012, 0.012, 0.1), 0, 0.4, 0);
  },
};
