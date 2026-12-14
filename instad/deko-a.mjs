// Yard props, part A (BERUFE-SPEC.md, section "deko.mjs"). No imports: everything comes through ctx.
// Units: footprint x,z in -0.18..0.18, height <= 0.7, ground y = 0, visible sides face +x / +z.

const PI = Math.PI, TAU = Math.PI * 2;
const GEO = new WeakMap();   // unit geometries per THREE namespace, shared by all props
const unit = T => {
  if (!GEO.has(T)) GEO.set(T, {
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    tub: new T.CylinderGeometry(0.5, 0.4, 1, 10),       // bucket / pot, wider at the top
    sph: new T.SphereGeometry(0.5, 10, 7),
    cone: new T.ConeGeometry(0.5, 1, 8),
    cone4: new T.ConeGeometry(0.5, 1, 4),
    dome: new T.SphereGeometry(0.5, 12, 6, 0, TAU, 0, PI / 2),
    slice: [0, 1, 2, 3, 4, 5, 6, 7].map(i => new T.ConeGeometry(0.5, 1, 2, 1, false, i * PI / 4, PI / 4)),
  });
  return GEO.get(T);
};
// shorthand adders: k.box(color, x, y, z, sx, sy, sz); positions are mesh centres
const kit = ctx => {
  const u = unit(ctx.THREE), mk = g => (c, x, y, z, sx = 1, sy = sx, sz = sx) => ctx.add(g, c, x, y, z, sx, sy, sz);
  return { T: ctx.THREE, u, box: mk(ctx.box), rb: mk(ctx.rbox), cyl: mk(u.cyl), cyl6: mk(u.cyl6), tub: mk(u.tub), sph: mk(u.sph), cone: mk(u.cone), cone4: mk(u.cone4), dome: mk(u.dome) };
};
// adders for a live group
const gk = (g, u, box) => {
  const mk = geo => (c, x, y, z, sx = 1, sy = sx, sz = sx) => g.p(geo, c, x, y, z, sx, sy, sz);
  return { box: mk(box), cyl: mk(u.cyl), sph: mk(u.sph), cone: mk(u.cone), cone4: mk(u.cone4) };
};
const glow = (T, c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, flatShading: true });
const frac = v => v - Math.floor(v);

const WOOD = 0xb7834c, DARKWOOD = 0x7a4f2c, LIGHTWOOD = 0xdcb27a, GREY = 0x8d8f96, DARK = 0x2e2b2b, SOIL = 0x6b4426, LEAF = 0x4f9a3c;

// flickering flame cones in a live group at (x, y, z); s = overall size
const flames = (ctx, k, x, y, z, s) => {
  const g = ctx.live((o, t) => {
    t += ctx.ph;
    o.children.forEach((m, i) => {
      const f = 1 + 0.22 * Math.sin(t * (11 + i * 3.1) + i * 2) + 0.12 * Math.sin(t * (23 + i * 5) + i);
      m.scale.set(m.userData.w * (1.05 - 0.1 * f), m.userData.h * f, m.userData.w * (1.05 - 0.1 * f));
      m.position.y = m.userData.h * f / 2;
      m.rotation.z = 0.12 * Math.sin(t * 7 + i * 1.7);
    });
  });
  g.position.set(x, y, z);
  const q = gk(g, k.u, ctx.box);
  [[0xe8431f, 1.0, 1.0, 0, 0], [0xf7931e, 0.75, 0.8, 0.25, 0.15], [0xffd23f, 0.5, 0.55, -0.15, 0.2]].forEach(([c, w, h, dx, dz]) => {
    const m = q.cone(glow(k.T, c), dx * s, 0, dz * s, w * s, h * s * 1.6, w * s);
    m.userData = { w: w * s, h: h * s * 1.6 };
  });
  return g;
};

export const DEKO_A = {
  bienenstock(ctx) {
    const k = kit(ctx);
    [[-0.08, -0.07], [0.08, -0.07], [-0.08, 0.07], [0.08, 0.07]].forEach(([x, z]) => k.box(DARKWOOD, x, 0.05, z, 0.025, 0.1, 0.025));
    k.box(DARKWOOD, 0, 0.105, 0, 0.24, 0.02, 0.2);
    k.rb(0xf6d36b, 0, 0.165, 0, 0.21, 0.1, 0.18);
    k.rb(0xf2b134, 0, 0.265, 0, 0.21, 0.1, 0.18);
    k.rb(0xf6d36b, 0, 0.355, 0, 0.21, 0.08, 0.18);
    k.rb(0xfaf6ec, 0, 0.415, 0, 0.25, 0.04, 0.22);
    k.box(DARK, 0, 0.135, 0.092, 0.09, 0.018, 0.01);          // entrance slot
    k.box(LIGHTWOOD, 0, 0.122, 0.11, 0.11, 0.008, 0.04);       // landing board
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.children.forEach((m, i) => {
        const b = i >> 1, a = t * (1.6 + b * 0.25) + b * TAU / 4, r = 0.12 + 0.025 * Math.sin(t * 2 + b);
        const y = 0.47 + 0.05 * Math.sin(t * 3.3 + b * 1.9) + (b % 2) * 0.05;
        if (i % 2 === 0) { m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.y = -a; }
        else { m.position.set(Math.cos(a) * r, y + 0.022, Math.sin(a) * r); m.rotation.y = -a; m.scale.y = 0.004 + 0.008 * (Math.sin(t * 40 + b) > 0); }
      });
    });
    const q = gk(g, k.u, ctx.box);
    for (let b = 0; b < 4; b++) { q.sph(0xffc21a, 0, 0, 0, 0.045, 0.035, 0.035); q.sph(0xffffff, 0, 0, 0, 0.03, 0.01, 0.055); }
    // stripes ride on the bodies: a black band around each bee
    g.children.filter((m, i) => i % 2 === 0).forEach(m => { const s = new ctx.THREE.Mesh(k.u.cyl, ctx.mat(DARK)); s.scale.set(1.06, 0.28, 1.06); s.rotation.z = PI / 2; m.add(s); });
  },

  blumenkuebel(ctx) {
    const k = kit(ctx);
    k.rb(0xc8643c, 0, 0.075, 0, 0.3, 0.15, 0.22);
    k.box(0xa84f2d, 0, 0.148, 0, 0.32, 0.025, 0.24);
    k.box(SOIL, 0, 0.152, 0, 0.27, 0.02, 0.19);
    k.sph(LEAF, -0.07, 0.19, -0.03, 0.12, 0.08, 0.1);
    k.sph(0x5fae47, 0.07, 0.19, 0.02, 0.12, 0.08, 0.1);
    const fl = [[-0.1, -0.05, 0.3, 0xe8413c], [-0.04, 0.04, 0.26, 0xffd23f], [0.02, -0.05, 0.33, 0xe86fb0], [0.08, 0.03, 0.27, 0x8b5cf6], [0.11, -0.06, 0.31, 0xffffff], [-0.12, 0.06, 0.24, 0xf7931e]];
    fl.forEach(([x, z, h, c]) => {
      k.box(0x3d8a35, x, (0.16 + h) / 2, z, 0.012, h - 0.16, 0.012);
      k.sph(c, x, h, z, 0.07, 0.05, 0.07);
      k.sph(0xffe27a, x, h + 0.022, z, 0.025);
    });
  },

  obstkiste(ctx) {
    const k = kit(ctx);
    const crate = (x, y, z, fruit) => {
      k.box(WOOD, x, y + 0.045, z, 0.16, 0.09, 0.14);
      [0.02, 0.065].forEach(dy => k.box(LIGHTWOOD, x, y + dy, z + 0.071, 0.162, 0.022, 0.004));
      [0.02, 0.065].forEach(dy => k.box(LIGHTWOOD, x + 0.081, y + dy, z, 0.004, 0.022, 0.142));
      [[-0.04, -0.035], [0.04, -0.035], [-0.04, 0.035], [0.04, 0.035]].forEach(([dx, dz]) => k.sph(fruit, x + dx, y + 0.095, z + dz, 0.065));
      k.box(0x3d8a35, x - 0.04, y + 0.133, z + 0.035, 0.008, 0.02, 0.008);
    };
    crate(-0.08, 0, 0.07, 0xd93a2b);
    crate(0.08, 0, -0.07, 0xf7931e);
    crate(0.0, 0.09, 0.0, 0x8cc63f);
    k.sph(0xd93a2b, 0.12, 0.03, 0.1, 0.065);   // one apple fell off
  },

  gemuesebeet(ctx) {
    const k = kit(ctx);
    k.box(WOOD, 0, 0.06, 0.15, 0.34, 0.12, 0.025);
    k.box(WOOD, 0, 0.06, -0.15, 0.34, 0.12, 0.025);
    k.box(WOOD, 0.158, 0.06, 0, 0.025, 0.12, 0.28);
    k.box(WOOD, -0.158, 0.06, 0, 0.025, 0.12, 0.28);
    [[0.158, 0.15], [-0.158, 0.15], [0.158, -0.15], [-0.158, -0.15]].forEach(([x, z]) => k.box(DARKWOOD, x, 0.065, z, 0.035, 0.13, 0.035));
    k.box(SOIL, 0, 0.1, 0, 0.3, 0.02, 0.28);
    [-0.09, 0, 0.09].forEach((x, i) => {
      k.sph(0x7cbf4a, x, 0.145, -0.06, 0.1, 0.08, 0.1);
      k.sph(0xb4dd7a, x, 0.155, -0.06, 0.06, 0.06, 0.06);
    });
    [-0.1, -0.035, 0.035, 0.1].forEach(x => {
      k.cone(0xf2772a, x, 0.115, 0.07, 0.035, 0.05, 0.035).rotation.x = PI;
      k.cone(0x3f9a32, x - 0.01, 0.16, 0.07, 0.025, 0.08, 0.02).rotation.z = 0.3;
      k.cone(0x4fb03c, x + 0.01, 0.16, 0.07, 0.025, 0.08, 0.02).rotation.z = -0.3;
    });
  },

  holzstapel(ctx) {
    const k = kit(ctx);
    k.box(DARKWOOD, 0, 0.01, 0, 0.34, 0.02, 0.3);
    const r = 0.042, rows = [[-0.126, -0.042, 0.042, 0.126], [-0.084, 0, 0.084], [-0.042, 0.042]];
    rows.forEach((xs, row) => xs.forEach(x => {
      const y = 0.02 + r + row * r * 1.7;
      k.cyl(0x8a5a33, x, y, -0.01, r * 2, 0.28, r * 2).rotation.x = PI / 2;
      k.cyl(0xe3c08a, x, y, 0.131, r * 1.7, 0.006, r * 1.7).rotation.x = PI / 2;
    }));
    k.cyl(0x8a5a33, 0.0, 0.25, 0.04, 0.06, 0.26, 0.06).rotation.z = PI / 2 - 0.15;   // one loose log on top
  },

  werkbank(ctx) {
    const k = kit(ctx);
    [[-0.14, -0.06], [0.14, -0.06], [-0.14, 0.07], [0.14, 0.07]].forEach(([x, z]) => k.box(DARKWOOD, x, 0.14, z, 0.03, 0.28, 0.03));
    k.box(WOOD, 0, 0.3, 0.005, 0.34, 0.04, 0.17);
    k.box(DARKWOOD, 0, 0.08, 0.005, 0.3, 0.02, 0.14);
    k.box(0x6f8fb0, -0.08, 0.115, 0.01, 0.1, 0.05, 0.08);                           // toolbox on the shelf
    k.box(0x9c6b3f, 0, 0.47, -0.075, 0.34, 0.3, 0.02);                                // pegboard
    k.box(0x8d8f96, -0.06, 0.48, -0.06, 0.15, 0.065, 0.006);                          // saw blade
    k.cone4(0x8d8f96, 0.015, 0.48, -0.06, 0.06, 0.065, 0.008).rotation.z = -PI / 2;   // pointed end
    k.box(0xc0392b, -0.15, 0.49, -0.058, 0.04, 0.06, 0.012);                          // saw handle
    k.box(0x3c6fb4, 0.08, 0.5, -0.06, 0.02, 0.15, 0.008);                            // wrench
    k.box(0x3c6fb4, 0.08, 0.57, -0.06, 0.045, 0.025, 0.008);
    k.box(0xe2b13c, 0.13, 0.48, -0.06, 0.02, 0.12, 0.01);                            // screwdriver
    k.box(0x8d8f96, 0.13, 0.4, -0.06, 0.006, 0.05, 0.006);
    k.box(0x6b4a2e, 0.06, 0.33, 0.04, 0.14, 0.018, 0.022).rotation.y = 0.4;        // hammer on the bench
    k.box(0x555a61, 0.12, 0.335, 0.015, 0.035, 0.03, 0.06).rotation.y = 0.4;
    k.box(0x4a4f57, -0.1, 0.345, 0.06, 0.06, 0.05, 0.05);                            // vice
    k.box(LIGHTWOOD, -0.03, 0.327, 0.03, 0.08, 0.015, 0.05);                         // plank
  },

  amboss(ctx) {
    const k = kit(ctx);
    k.cyl(0x8a5a33, 0.02, 0.08, 0, 0.21, 0.16, 0.21);
    k.cyl(0xdcb27a, 0.02, 0.161, 0, 0.19, 0.004, 0.19);
    k.box(0x3f4248, 0.02, 0.185, 0, 0.12, 0.05, 0.09);
    k.box(0x3f4248, 0.02, 0.225, 0, 0.07, 0.04, 0.055);
    k.box(0x4a4e55, 0.01, 0.265, 0, 0.16, 0.04, 0.08);
    k.cone(0x4a4e55, 0.12, 0.265, 0, 0.05, 0.07, 0.05).rotation.z = -PI / 2;   // horn to +x
    k.box(DARKWOOD, -0.155, 0.17, 0, 0.04, 0.34, 0.05);                         // post of the trip hammer
    k.box(DARKWOOD, -0.15, 0.01, 0, 0.06, 0.02, 0.1);
    const hit = t => {            // 0 = resting on the anvil, rises slowly, drops fast
      const s = frac(t * 0.9);
      return s < 0.7 ? 0.75 * Math.sin((s / 0.7) * PI / 2) : s < 0.8 ? 0.75 * (1 - (s - 0.7) / 0.1) : 0;
    };
    const g = ctx.live((o, t) => { o.rotation.z = hit(t + ctx.ph); });
    g.position.set(-0.155, 0.335, 0);
    const q = gk(g, k.u, ctx.box);
    q.box(0x9c6b3f, 0.075, 0, 0, 0.17, 0.018, 0.018);
    q.box(0x2e3035, 0.155, -0.012, 0, 0.055, 0.06, 0.06);
    q.cyl(0x555a61, 0, 0, 0, 0.03, 0.06, 0.03).rotation.x = PI / 2;   // axle
    const sp = ctx.live((o, t) => {
      const s = frac((t + ctx.ph) * 0.9), on = s >= 0.79 && s < 0.92, e = Math.min(1, Math.max(0, (s - 0.79) / 0.13));
      o.visible = on;
      o.children.forEach((m, i) => { const a = i * 1.3 + 0.4; m.position.set(Math.cos(a) * 0.09 * e, 0.03 + 0.06 * e - 0.05 * e * e, Math.sin(a) * 0.07 * e); });
    });
    sp.position.set(0.01, 0.29, 0);
    const qs = gk(sp, k.u, ctx.box), spark = glow(k.T, 0xffd23f);
    for (let i = 0; i < 5; i++) qs.box(spark, 0, 0, 0, 0.018);
  },

  fass(ctx) {
    const k = kit(ctx);
    const barrel = (x, z, h, r) => {
      k.cyl(0xa0673a, x, h / 2, z, r * 2, h, r * 2);
      k.cyl(0xa0673a, x, h / 2, z, r * 2.15, h * 0.55, r * 2.15);   // belly
      [0.12, 0.5, 0.88].forEach(f => k.cyl(0x4a4e55, x, h * f, z, r * 2.2 * (f === 0.5 ? 1.03 : 0.97), 0.014, r * 2.2 * (f === 0.5 ? 1.03 : 0.97)));
      k.cyl(0xd9a96a, x, h + 0.002, z, r * 1.8, 0.006, r * 1.8);
    };
    barrel(-0.075, 0.07, 0.26, 0.085);
    barrel(0.085, -0.075, 0.21, 0.075);
    k.box(0x4a4e55, 0.085, 0.218, -0.075, 0.02, 0.012, 0.06);   // bung on the lid
    k.box(0xb8860b, -0.075, 0.07, 0.165, 0.018, 0.018, 0.03);   // brass tap on the big barrel
  },

  farbeimer(ctx) {
    const k = kit(ctx);
    const splash = (c, x, z, s) => { k.cyl(c, x, 0.004, z, s, 0.006, s * 0.8); k.cyl(c, x + s * 0.45, 0.004, z + s * 0.25, s * 0.35, 0.006, s * 0.35); k.cyl(c, x - s * 0.3, 0.004, z + s * 0.45, s * 0.22, 0.006, s * 0.22); };
    splash(0x3c8ce0, 0.07, 0.09, 0.12);
    splash(0xe8413c, -0.1, 0.12, 0.08);
    const bucket = (x, z, c, h) => {
      k.tub(0xe9ecef, x, h / 2, z, 0.12, h, 0.12);
      k.cyl(c, x, h * 0.55, z, 0.118, h * 0.3, 0.118);   // label band
      k.cyl(c, x, h + 0.003, z, 0.1, 0.006, 0.1);         // paint surface
      k.box(c, x + 0.03, h - 0.02, z + 0.045, 0.02, 0.04, 0.01);   // drip
    };
    bucket(-0.08, -0.06, 0x3c8ce0, 0.14);
    bucket(0.08, -0.05, 0xf2c01e, 0.12);
    bucket(-0.01, 0.06, 0xe8413c, 0.11);
    const h = k.box(0x9c6b3f, 0.0, 0.135, 0.06, 0.14, 0.014, 0.014); h.rotation.z = 0.25;   // brush across the red bucket
    const br = k.box(0xd9d2c3, 0.08, 0.155, 0.06, 0.04, 0.03, 0.05); br.rotation.z = 0.25;
    k.box(0xe8413c, 0.105, 0.15, 0.06, 0.02, 0.022, 0.05).rotation.z = 0.25;
  },

  leiter(ctx) {
    const k = kit(ctx);
    // trestle (sawhorse) on the -x side, beam along z
    k.box(WOOD, -0.09, 0.31, 0, 0.05, 0.03, 0.3);
    [[-0.12, 1], [0.12, 1], [-0.12, -1], [0.12, -1]].forEach(([z, s]) => { const l = k.box(DARKWOOD, -0.085 + s * 0.035, 0.15, z, 0.025, 0.31, 0.025); l.rotation.z = s * 0.26; });
    // ladder: foot at (0.155, 0) leaning onto the beam at (-0.085, 0.33)
    const fx = 0.155, tx = -0.065, ty = 0.33, len = 0.46, a = Math.atan2(fx - tx, ty), dx = -Math.sin(a), dy = Math.cos(a);
    [-0.065, 0.065].forEach(z => { const r = k.box(0xe2b13c, fx + dx * len / 2, 0.006 + dy * len / 2, z, 0.022, len, 0.022); r.rotation.z = a; });
    for (let i = 1; i <= 5; i++) { const d = i * 0.075; k.box(0xf0c75a, fx + dx * d, dy * d, 0, 0.018, 0.014, 0.13).rotation.z = a; }
    k.box(0x3c8ce0, -0.09, 0.36, 0.08, 0.06, 0.07, 0.06);   // paint pot on the trestle
  },

  schubkarre(ctx) {
    const k = kit(ctx);
    k.rb(0xd8463c, 0, 0.17, 0, 0.24, 0.09, 0.18);
    k.box(0xb83a31, 0, 0.215, 0, 0.255, 0.012, 0.195);
    k.sph(SOIL, -0.005, 0.22, 0, 0.21, 0.09, 0.15);
    k.sph(0x5a381f, 0.03, 0.245, 0.02, 0.08, 0.05, 0.07);
    k.cyl(DARK, 0.115, 0.06, 0, 0.12, 0.035, 0.12).rotation.x = PI / 2;
    k.cyl(0xd9d9d9, 0.115, 0.06, 0, 0.045, 0.045, 0.045).rotation.x = PI / 2;
    [-0.06, 0.06].forEach(z => {
      k.box(0x55585e, 0.075, 0.1, z, 0.1, 0.014, 0.014).rotation.z = 0.7;            // fork to the wheel
      k.box(0x55585e, -0.075, 0.06, z, 0.014, 0.12, 0.014);                          // leg
      const hd = k.box(0x55585e, -0.12, 0.17, z, 0.1, 0.016, 0.016); hd.rotation.z = -0.15;
      k.box(0x2e2b2b, -0.155, 0.176, z, 0.035, 0.024, 0.024);                         // grip
    });
  },

  rasenmaeher(ctx) {
    const k = kit(ctx);
    // mowed stripe along the diagonal the mower drives on
    const st = k.box(0x9ed66e, 0, 0.003, 0, 0.34, 0.004, 0.12); st.rotation.y = PI / 4;
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      const s = 0.05 + 0.045 * Math.sin(t * 0.55);          // slow back and forth along the diagonal
      o.position.set(s * Math.SQRT1_2, 0.003 * Math.abs(Math.sin(t * 30)), -s * Math.SQRT1_2);
    });
    g.rotation.y = PI / 4;     // local +x = (+x, -z), its side faces the viewer
    const q = gk(g, k.u, ctx.box);
    q.box(0xd8463c, 0, 0.055, 0, 0.13, 0.05, 0.12);
    q.box(0xb83a31, 0, 0.085, 0, 0.11, 0.015, 0.1);
    q.cyl(DARK, -0.005, 0.11, 0, 0.06, 0.04, 0.06);
    q.cyl(0xf2c01e, -0.005, 0.135, 0, 0.03, 0.012, 0.03);
    q.box(0x3a3d42, -0.08, 0.07, 0, 0.04, 0.06, 0.1);                       // grass bag
    [[0.045, 0.065], [-0.045, 0.065], [0.045, -0.065], [-0.045, -0.065]].forEach(([x, z]) => q.cyl(DARK, x, 0.025, z, 0.05, 0.02, 0.05).rotation.x = PI / 2);
    const a = 0.85, L = 0.2;
    [-0.035, 0.035].forEach(z => { const r = q.box(0x55585e, -0.05 - Math.sin(a) * L / 2, 0.075 + Math.cos(a) * L / 2, z, 0.014, L, 0.014); r.rotation.z = a; });
    q.box(0x2e2b2b, -0.05 - Math.sin(a) * L, 0.075 + Math.cos(a) * L, 0, 0.02, 0.02, 0.09);
  },

  grill(ctx) {
    const k = kit(ctx);
    [0, 1, 2].forEach(i => { const a = i * TAU / 3 + 0.4, l = k.box(0x55585e, Math.cos(a) * 0.06, 0.135, Math.sin(a) * 0.06, 0.018, 0.26, 0.018); l.rotation.set(-Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35); });
    k.cyl(0x55585e, 0, 0.06, 0, 0.17, 0.012, 0.17);                           // ash rack
    k.sph(0x2b2b2b, 0, 0.3, 0, 0.24, 0.2, 0.24);
    k.cyl(0xc9ccd2, 0, 0.3, 0, 0.245, 0.016, 0.245);                         // lid seam
    k.box(0xc9ccd2, 0.09, 0.34, 0.09, 0.05, 0.012, 0.012).rotation.y = -PI / 4; // lid handle
    k.cyl(0xc9ccd2, 0, 0.405, 0, 0.04, 0.012, 0.04);                          // vent
    const smoke = 0xe6e6e6;
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.children.forEach((m, i) => {
        const s = frac(t * 0.35 + i / 4);
        m.position.set(0.02 * Math.sin(t * 1.3 + i * 2) + s * 0.04, 0.42 + s * 0.24, -0.01 + s * 0.02 * Math.cos(i));
        const r = (0.04 + s * 0.06) * Math.sin(Math.min(1, s * 1.2) * PI);
        m.scale.setScalar(Math.max(0.001, r));
      });
    });
    const q = gk(g, k.u, ctx.box);
    for (let i = 0; i < 4; i++) q.sph(smoke, 0, 0.42, 0, 0.05);
  },

  kaffeetisch(ctx) {
    const k = kit(ctx);
    k.cyl(0x3a3d42, 0.03, 0.006, 0.03, 0.12, 0.012, 0.12);
    k.cyl(0x3a3d42, 0.03, 0.13, 0.03, 0.022, 0.24, 0.022);
    k.cyl(0xf4f1ea, 0.03, 0.255, 0.03, 0.2, 0.02, 0.2);
    const chair = (x, z, bx, bz) => {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(0x2f7d5b, x + a * 0.032, 0.07, z + b * 0.032, 0.012, 0.14, 0.012));
      k.box(0x3f9a6e, x, 0.145, z, 0.08, 0.015, 0.08);
      k.box(0x3f9a6e, x + bx * 0.04, 0.22, z + bz * 0.04, bx ? 0.012 : 0.08, 0.13, bz ? 0.012 : 0.08);
    };
    chair(-0.115, 0.03, -1, 0);
    chair(0.03, -0.115, 0, -1);
    [[-0.01, 0.07, 0xffffff], [0.08, 0.0, 0xf2b134]].forEach(([x, z, c]) => {
      k.cyl(0xffffff, x, 0.268, z, 0.05, 0.006, 0.05);
      k.cyl(c, x, 0.29, z, 0.035, 0.04, 0.035);
      k.cyl(0x6b3e22, x, 0.31, z, 0.028, 0.002, 0.028);
    });
    k.cone(0xf6c6d8, 0.05, 0.28, 0.08, 0.05, 0.03, 0.05).rotation.z = PI / 2;   // slice of cake
  },

  sonnenschirm(ctx) {
    const k = kit(ctx), u = k.u;
    k.cyl(0x55585e, 0, 0.02, 0, 0.12, 0.04, 0.12);
    k.cyl(0xf4f1ea, 0, 0.3, 0, 0.018, 0.56, 0.018);
    u.slice.forEach((g, i) => ctx.add(g, i % 2 ? 0xffffff : 0xe8413c, 0, 0.54, 0, 0.36, 0.13, 0.36));
    u.slice.forEach((g, i) => ctx.add(g, i % 2 ? 0xe8413c : 0xffffff, 0, 0.47, 0, 0.36, 0.006, 0.36).rotation.x = PI);   // underside
    k.sph(0xf4f1ea, 0, 0.615, 0, 0.03);
    // a little sun lounger in the shade
    k.box(0x2f7d5b, 0.08, 0.05, 0.08, 0.16, 0.015, 0.07).rotation.y = -PI / 4;
    k.box(0x3c8ce0, 0.075, 0.062, 0.075, 0.14, 0.012, 0.06).rotation.y = -PI / 4;
  },

  eiswagen(ctx) {
    const k = kit(ctx);
    k.rb(0xbfe9e0, 0, 0.17, 0, 0.24, 0.16, 0.15);
    k.box(0xf6a9c7, 0, 0.255, 0, 0.25, 0.02, 0.16);
    [-0.07, 0, 0.07].forEach((x, i) => { k.cyl(0xd9dde3, x, 0.27, -0.01, 0.06, 0.02, 0.06); k.sph([0xf6a9c7, 0xfff2c2, 0x8b5a3c][i], x, 0.285, -0.01, 0.05, 0.03, 0.05); });
    [-1, 1].forEach(s => k.cyl(0x3c8ce0, 0.06 * s, 0.05, 0.08, 0.1, 0.02, 0.1).rotation.x = PI / 2);
    [-1, 1].forEach(s => k.cyl(0x3c8ce0, 0.06 * s, 0.05, -0.08, 0.1, 0.02, 0.1).rotation.x = PI / 2);
    k.box(0x55585e, -0.15, 0.22, 0, 0.06, 0.014, 0.12);              // push bar
    // striped canopy on two poles
    [[-0.1, -0.06], [0.1, -0.06]].forEach(([x, z]) => k.box(0xf4f1ea, x, 0.36, z, 0.012, 0.2, 0.012));
    [-0.105, -0.035, 0.035, 0.105].forEach((x, i) => k.box(i % 2 ? 0xffffff : 0xf6a9c7, x, 0.465, -0.01, 0.07, 0.018, 0.18));
    // cone sign on top
    k.cone(0xd9a066, 0, 0.53, -0.01, 0.07, 0.11, 0.07).rotation.x = PI;
    k.sph(0xf6a9c7, 0, 0.6, -0.01, 0.085);
    k.sph(0xe8413c, 0, 0.652, -0.01, 0.025);
    const s = ctx.sign('EIS', '#ffffff', '#e8417f', 0.13, 0.06, 90);
    ctx.add(s.geometry, s.material, 0, 0.17, 0.077);
  },

  pizzaofen(ctx) {
    const k = kit(ctx);
    k.rb(0x9a9a96, 0, 0.07, 0, 0.32, 0.14, 0.3);
    k.box(0xb0aea6, 0, 0.145, 0.0, 0.33, 0.015, 0.31);
    k.dome(0xd98f5a, 0, 0.15, -0.01, 0.28, 0.3, 0.27);
    k.box(DARK, 0, 0.19, 0.115, 0.1, 0.08, 0.02);                           // mouth
    k.cyl(DARK, 0, 0.23, 0.115, 0.1, 0.02, 0.06).rotation.x = PI / 2;
    k.box(0xb35a32, 0, 0.27, 0.125, 0.14, 0.025, 0.03);                     // brick arch
    [-1, 1].forEach(s => k.box(0xb35a32, s * 0.06, 0.2, 0.125, 0.025, 0.1, 0.03));
    k.cyl(0x7d7b75, -0.05, 0.33, -0.06, 0.05, 0.18, 0.05);                  // chimney
    k.box(0x9c6b3f, 0.12, 0.155, 0.12, 0.05, 0.01, 0.11).rotation.y = 0.3;  // peel
    flames(ctx, k, 0, 0.155, 0.115, 0.075);
    const em = ctx.live((o, t) => { o.scale.setScalar(1 + 0.15 * Math.sin((t + ctx.ph) * 9)); });
    em.position.set(0, 0.156, 0.11);
    gk(em, k.u, ctx.box).cyl(glow(k.T, 0xff6a1f), 0, 0, 0, 0.08, 0.006, 0.03);
  },

  tortenstaender(ctx) {
    const k = kit(ctx);
    k.rb(0xffffff, 0, 0.12, 0, 0.26, 0.24, 0.26);
    k.box(0xf6a9c7, 0, 0.2, 0, 0.27, 0.08, 0.27);                            // tablecloth band
    k.cyl(0xd9dde3, 0, 0.26, 0, 0.06, 0.04, 0.06);
    k.cyl(0xe9ecef, 0, 0.285, 0, 0.22, 0.012, 0.22);
    k.cyl(0xf6a9c7, 0, 0.32, 0, 0.17, 0.06, 0.17);
    k.cyl(0xfff2c2, 0, 0.375, 0, 0.125, 0.05, 0.125);
    k.cyl(0xf6a9c7, 0, 0.42, 0, 0.08, 0.04, 0.08);
    k.cyl(0xffffff, 0, 0.35, 0, 0.175, 0.012, 0.175);                        // cream rings
    k.cyl(0xffffff, 0, 0.4, 0, 0.13, 0.01, 0.13);
    k.sph(0xd92b3a, 0, 0.455, 0, 0.035);
    [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * TAU / 6; k.sph(0xd92b3a, Math.cos(a) * 0.05, 0.408, Math.sin(a) * 0.05, 0.02); });
    const glass = new k.T.MeshStandardMaterial({ color: 0xd8f1ff, transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false });
    ctx.add(k.u.cyl, glass, 0, 0.36, 0, 0.21, 0.15, 0.21);
    ctx.add(k.u.dome, glass, 0, 0.435, 0, 0.21, 0.14, 0.21);
    k.sph(0xd9dde3, 0, 0.51, 0, 0.03);
  },

  hundehuette(ctx) {
    const k = kit(ctx);
    const hx = -0.05, hz = -0.06;
    k.rb(0xc0703c, hx, 0.09, hz, 0.2, 0.18, 0.2);
    k.box(DARKWOOD, hx, 0.005, hz, 0.22, 0.01, 0.22);
    [-1, 1].forEach(s => { const r = k.box(0xd8463c, hx + s * 0.06, 0.225, hz, 0.15, 0.02, 0.23); r.rotation.z = -s * 0.68; });
    k.box(0xb83a31, hx, 0.285, hz, 0.03, 0.03, 0.235);
    k.box(DARK, hx, 0.06, hz + 0.101, 0.08, 0.1, 0.01);                       // door
    k.cyl(DARK, hx, 0.11, hz + 0.101, 0.08, 0.01, 0.08).rotation.x = PI / 2;
    k.box(0xf2c01e, hx, 0.15, hz + 0.102, 0.07, 0.022, 0.006);                // name plate
    k.cyl(0xc9ccd2, 0.12, 0.01, -0.12, 0.08, 0.02, 0.08);                     // bowl
    k.cyl(0x8b5a3c, 0.12, 0.022, -0.12, 0.06, 0.006, 0.06);
    // dog sitting in front, facing +z
    const dx = 0.1, dz = 0.045, fur = 0xd9a066;
    k.rb(fur, dx, 0.06, dz - 0.01, 0.085, 0.1, 0.1);
    k.rb(fur, dx, 0.1, dz + 0.03, 0.075, 0.09, 0.06);
    k.box(0xf4e6cf, dx, 0.09, dz + 0.062, 0.04, 0.05, 0.01);                   // chest
    [-1, 1].forEach(s => k.box(fur, dx + s * 0.022, 0.025, dz + 0.055, 0.025, 0.05, 0.03));
    k.sph(fur, dx, 0.18, dz + 0.04, 0.09);
    k.rb(0xf4e6cf, dx, 0.165, dz + 0.09, 0.045, 0.035, 0.04);
    k.sph(DARK, dx, 0.175, dz + 0.11, 0.018);
    k.box(0xf29a8e, dx, 0.152, dz + 0.105, 0.014, 0.01, 0.022);               // tongue
    k.cyl(0xd8463c, dx, 0.137, dz + 0.035, 0.075, 0.012, 0.075);             // collar
    [-1, 1].forEach(s => { k.sph(DARK, dx + s * 0.022, 0.2, dz + 0.082, 0.014); k.box(0x8b5a3c, dx + s * 0.045, 0.18, dz + 0.035, 0.02, 0.07, 0.04).rotation.z = s * 0.25; });
    const g = ctx.live((o, t) => { o.rotation.y = 0.6 * Math.sin((t + ctx.ph) * 12); });
    g.position.set(dx, 0.05, dz - 0.06);
    const tail = gk(g, k.u, ctx.box).box(fur, 0, 0.03, -0.02, 0.018, 0.018, 0.07);
    tail.rotation.x = 0.8;
  },

  kratzbaum(ctx) {
    const k = kit(ctx);
    const rope = 0xd9c29a, plush = 0x9b8fb8;
    k.rb(plush, 0, 0.015, 0, 0.32, 0.03, 0.32);
    k.rb(plush, 0.07, 0.07, 0.07, 0.14, 0.12, 0.14);                          // cave
    k.cyl(DARK, 0.07, 0.07, 0.141, 0.07, 0.004, 0.07).rotation.x = PI / 2;
    k.cyl(rope, -0.08, 0.26, -0.08, 0.05, 0.5, 0.05);
    k.cyl(rope, 0.07, 0.2, 0.07, 0.045, 0.16, 0.045);
    k.cyl(rope, 0.08, 0.16, -0.08, 0.04, 0.3, 0.04);
    k.rb(plush, 0.06, 0.29, 0.03, 0.2, 0.025, 0.2);
    k.rb(plush, -0.06, 0.51, -0.06, 0.2, 0.025, 0.2);
    // dangling toy
    k.box(0xf4f1ea, 0.15, 0.24, 0.1, 0.004, 0.08, 0.004);
    k.sph(0xe8413c, 0.15, 0.195, 0.1, 0.035);
    // cat lying on the top platform, facing +z
    const c = 0xf09a3e, cx = -0.05, cz = -0.05, y = 0.525;
    k.sph(c, cx, y + 0.04, cz, 0.1, 0.08, 0.15);
    k.sph(c, cx, y + 0.09, cz + 0.07, 0.085);
    [-1, 1].forEach(s => k.cone(c, cx + s * 0.025, y + 0.135, cz + 0.07, 0.03, 0.04, 0.03));
    k.sph(0xfff2e0, cx, y + 0.08, cz + 0.11, 0.04, 0.03, 0.02);
    [-1, 1].forEach(s => k.box(DARK, cx + s * 0.018, y + 0.1, cz + 0.11, 0.012, 0.012, 0.006));
    k.sph(0xf4c08a, cx + 0.035, y + 0.065, cz - 0.03, 0.05, 0.05, 0.06);       // stripe patch
    const tl = k.box(c, cx + 0.07, y + 0.0, cz - 0.04, 0.02, 0.13, 0.02); tl.rotation.x = 0.2;   // tail hanging down
  },

  aquarium(ctx) {
    const k = kit(ctx);
    k.rb(0x5a3d2a, 0, 0.1, 0, 0.34, 0.2, 0.2);
    k.box(0x7a5440, 0.08, 0.1, 0.101, 0.13, 0.15, 0.004);                    // cabinet doors
    k.box(0x7a5440, -0.08, 0.1, 0.101, 0.13, 0.15, 0.004);
    k.box(0xf2c01e, 0.02, 0.1, 0.104, 0.01, 0.03, 0.006);
    k.box(DARK, 0, 0.205, 0, 0.33, 0.012, 0.19);                              // bottom rim
    k.box(0xe7d3a1, 0, 0.218, 0, 0.3, 0.012, 0.16);                           // sand
    [-1, 1].forEach(s => { k.box(DARK, 0, 0.39, s * 0.088, 0.33, 0.014, 0.014); k.box(DARK, s * 0.158, 0.39, 0, 0.014, 0.014, 0.19); });   // top rim
    [[-0.16, -0.09], [0.16, -0.09], [-0.16, 0.09], [0.16, 0.09]].forEach(([x, z]) => k.box(DARK, x, 0.3, z, 0.012, 0.18, 0.012));
    [[-0.12, -0.05, 0.12], [-0.08, -0.06, 0.08], [0.12, -0.05, 0.1]].forEach(([x, z, h]) => k.cone(0x3fae5a, x, 0.224 + h / 2, z, 0.03, h, 0.03));
    k.sph(0xa7a29a, 0.05, 0.235, -0.05, 0.06, 0.04, 0.05);
    const water = new k.T.MeshStandardMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
    ctx.add(ctx.box, water, 0, 0.3, 0, 0.31, 0.17, 0.17);
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      for (let i = 0; i < 3; i++) {
        const a = t * (0.7 + i * 0.17) + i * 2.1, x = 0.085 * Math.sin(a), dir = Math.cos(a) >= 0 ? 0 : PI;
        const y = 0.265 + i * 0.045 + 0.01 * Math.sin(t * 2 + i), z = 0.01 + i * 0.02;
        const body = o.children[i * 2], tail = o.children[i * 2 + 1];
        body.position.set(x, y, z); body.rotation.y = dir;
        tail.position.set(x - (dir ? -1 : 1) * 0.05, y, z); tail.rotation.set(0, dir, -PI / 2);
        tail.scale.z = 0.03 * (1 + 0.3 * Math.sin(t * 9 + i));
      }
      for (let i = 0; i < 3; i++) { const s = frac(t * 0.4 + i / 3); o.children[6 + i].position.set(0.1, 0.24 + s * 0.14, -0.04 + i * 0.01); }
    });
    const q = gk(g, k.u, ctx.box);
    [0xff7a1a, 0xffd23f, 0x3c8ce0].forEach(c => { q.sph(c, 0, 0, 0, 0.075, 0.05, 0.03); q.cone(c, 0, 0, 0, 0.045, 0.04, 0.03); });
    for (let i = 0; i < 3; i++) q.sph(0xffffff, 0, 0, 0, 0.012);
  },

  vogelhaus(ctx) {
    const k = kit(ctx);
    const px = -0.07, pz = -0.07;
    k.box(0x7d5a3c, px, 0.2, pz, 0.025, 0.4, 0.025);
    k.box(DARKWOOD, px, 0.005, pz, 0.08, 0.01, 0.08);
    k.box(WOOD, px, 0.405, pz, 0.17, 0.015, 0.17);
    k.rb(0x6fb0d8, px, 0.465, pz, 0.12, 0.11, 0.11);
    [-1, 1].forEach(s => { const r = k.box(0xd8463c, px + s * 0.045, 0.545, pz, 0.1, 0.016, 0.15); r.rotation.z = -s * 0.75; });
    k.cyl(DARK, px, 0.47, pz + 0.056, 0.04, 0.008, 0.04).rotation.x = PI / 2;
    k.box(DARKWOOD, px, 0.435, pz + 0.07, 0.008, 0.008, 0.04);                 // perch
    // seeds on the ground
    [[0.06, 0.1], [0.1, 0.05], [0.13, 0.12], [0.03, 0.14], [0.08, 0.15], [0.15, 0.08]].forEach(([x, z]) => k.box(0xe2b13c, x, 0.006, z, 0.012, 0.012, 0.012));
    // robin hopping and pecking around (0.09, 0.1)
    const g = ctx.live((o, t) => {
      const s = frac((t + ctx.ph) * 0.35), hop = (a, b, f) => { const e = (f - a) / (b - a); return [e, 0.04 * Math.sin(e * PI)]; };
      let x = 0, y = 0, peck = 0, yaw = 0;
      if (s < 0.12) { const [e, h] = hop(0, 0.12, s); x = 0.05 * e; y = h; yaw = 0.6; }
      else if (s < 0.5) { x = 0.05; peck = Math.max(0, Math.sin((s - 0.12) / 0.38 * PI * 3)) * 0.7; yaw = 0.6; }
      else if (s < 0.62) { const [e, h] = hop(0.5, 0.62, s); x = 0.05 * (1 - e); y = h; yaw = -0.6; }
      else { peck = Math.max(0, Math.sin((s - 0.62) / 0.38 * PI * 2)) * 0.7; yaw = -0.6; }
      o.position.set(0.03 + x, y, 0.03 - x * 0.5); o.rotation.set(0, yaw, 0);
      o.children[0].rotation.x = peck;
    });
    const body = new k.T.Group(); g.add(body);
    body.p = (geo, c, x, y, z, sx, sy, sz) => { const m = new k.T.Mesh(geo, typeof c === 'number' ? ctx.mat(c) : c); m.scale.set(sx, sy, sz); m.position.set(x, y, z); body.add(m); return m; };
    const q = gk(body, k.u, ctx.box);
    q.sph(0x3c8ce0, 0, 0.06, -0.005, 0.08, 0.07, 0.1);
    q.sph(0xffd23f, 0, 0.055, 0.02, 0.065, 0.055, 0.06);
    q.sph(0x3c8ce0, 0, 0.105, 0.045, 0.06);
    q.sph(0xffffff, 0, 0.1, 0.06, 0.045, 0.03, 0.03);
    q.cone(0xf28c28, 0, 0.1, 0.085, 0.018, 0.03, 0.018).rotation.x = PI / 2;
    [-1, 1].forEach(s => q.box(DARK, s * 0.022, 0.112, 0.065, 0.01, 0.01, 0.008));
    q.box(0x2a5f9e, 0, 0.075, -0.065, 0.04, 0.012, 0.05).rotation.x = -0.4;
    [-1, 1].forEach(s => gk(g, k.u, ctx.box).box(0xf28c28, s * 0.015, 0.012, 0, 0.007, 0.025, 0.007));
  },

  angeleimer(ctx) {
    const k = kit(ctx);
    // forked stick holding the rod
    k.box(0x7d5a3c, -0.02, 0.1, -0.13, 0.016, 0.2, 0.016);
    [-1, 1].forEach(s => k.box(0x7d5a3c, -0.02 + s * 0.01, 0.21, -0.13, 0.012, 0.04, 0.012).rotation.z = -s * 0.5);
    // rod: butt on the ground at +x, resting in the fork, tip over -x
    const bx = 0.15, ex = -0.02, ey = 0.21, a = Math.atan2(bx - ex, ey), L = 0.48, dx = -Math.sin(a), dy = Math.cos(a);
    k.box(0x3a3d42, bx + dx * L / 2, 0.008 + dy * L / 2, -0.13, 0.014, L, 0.014).rotation.z = a;
    k.box(0x2b2b2b, bx + dx * 0.05, 0.012 + dy * 0.05, -0.13, 0.024, 0.1, 0.024).rotation.z = a;   // grip
    k.cyl(0xc9ccd2, bx + dx * 0.13 + 0.015, dy * 0.13, -0.12, 0.04, 0.02, 0.04).rotation.x = PI / 2;   // reel
    const tx = bx + dx * L, ty = dy * L;
    k.box(0xf4f1ea, tx, ty - 0.1, -0.13, 0.003, 0.2, 0.003);                    // line
    k.sph(0xe8413c, tx, ty - 0.2, -0.13, 0.03);                                  // float
    k.sph(0xffffff, tx, ty - 0.18, -0.13, 0.022);
    // bucket with fish
    const x = 0.05, z = 0.07;
    k.tub(0x6f8fb0, x, 0.065, z, 0.15, 0.13, 0.15);
    k.cyl(0x5ec8ff, x, 0.133, z, 0.135, 0.006, 0.135);
    const f = k.sph(0x9fc3d6, x + 0.02, 0.15, z + 0.01, 0.12, 0.045, 0.04); f.rotation.z = 0.7;
    k.cone(0x9fc3d6, x + 0.075, 0.2, z + 0.01, 0.05, 0.04, 0.012).rotation.z = 0.7 + PI;    // tail up
    k.sph(DARK, x - 0.012, 0.13, z + 0.03, 0.01);
    const f2 = k.sph(0xf2a03c, x - 0.03, 0.14, z - 0.03, 0.1, 0.04, 0.035); f2.rotation.z = -0.8;
    k.cone(0xf2a03c, x - 0.07, 0.185, z - 0.03, 0.045, 0.035, 0.012).rotation.z = -0.8 + PI;
    // fish lying on the ground
    k.sph(0x9fc3d6, -0.09, 0.015, 0.1, 0.1, 0.03, 0.04);
    k.cone(0x9fc3d6, -0.15, 0.015, 0.1, 0.04, 0.035, 0.012).rotation.z = PI / 2;
  },

  lagerfeuer(ctx) {
    const k = kit(ctx);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; k.sph(i % 2 ? 0x8d8f96 : 0x9fa1a6, Math.cos(a) * 0.13, 0.025, Math.sin(a) * 0.13, 0.08, 0.055, 0.07).rotation.y = a; }
    k.cyl(0x3a2a20, 0, 0.004, 0, 0.2, 0.006, 0.2);
    [0, 1, 2, 3].forEach(i => {   // log tipi
      const a = i * TAU / 4 + 0.4, l = k.cyl(0x7a4f2c, Math.cos(a) * 0.04, 0.085, Math.sin(a) * 0.04, 0.03, 0.17, 0.03);
      l.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
    });
    k.cyl(0x7a4f2c, -0.12, 0.03, 0.17, 0.05, 0.1, 0.05).rotation.z = PI / 2;   // a log to sit on
    flames(ctx, k, 0, 0.01, 0, 0.11);
    const g = ctx.live((o, t) => {
      t += ctx.ph;
      o.children.forEach((m, i) => { const s = frac(t * 0.5 + i / 4); m.position.set(0.03 * Math.sin(t * 2 + i * 1.7), 0.2 + s * 0.38, 0.03 * Math.cos(t * 1.6 + i)); m.scale.setScalar(0.02 * (1 - s) + 0.001); });
    });
    const q = gk(g, k.u, ctx.box), spark = glow(k.T, 0xffb02e);
    for (let i = 0; i < 4; i++) q.box(spark, 0, 0, 0, 0.02);
  },

  feuerwerk(ctx) {   // pyrotechnician: a crate of rockets, now and then one shoots up and bursts into coloured sparks
    const k = kit(ctx);
    k.rb(0xc0392b, 0, 0.05, 0, 0.26, 0.1, 0.2); k.box(0xf2c12e, 0, 0.05, 0.101, 0.2, 0.03, 0.005);
    [[-0.08, -0.05], [0, -0.05], [0.08, -0.05], [-0.04, 0.04], [0.04, 0.04]].forEach(([x, z], i) => {
      k.cyl([0x3d7dff, 0xe8402f, 0x3aa04a, 0xf2c12e, 0x9b59b6][i], x, 0.16, z, 0.03, 0.12, 0.03); k.cone(0xf4efe2, x, 0.24, z, 0.035, 0.05, 0.035);
      k.box(LIGHTWOOD, x + 0.02, 0.16, z, 0.006, 0.2, 0.006);
    });
    const cols = [0xff4a4a, 0xffd23f, 0x4ad0ff, 0x9bff4a, 0xff7ae0, 0xffffff];
    const g = ctx.live((o, t) => {
      const c = frac((t + ctx.ph) / 7), [rk, ...sp] = o.children;
      rk.visible = c < 0.18; rk.position.set(0, 0.25 + c / 0.18 * 0.5, 0);
      const b = (c - 0.18) / 0.2, on = b >= 0 && b < 1;
      sp.forEach((m, i) => { const a = i * TAU / sp.length; m.visible = on; m.position.set(Math.cos(a) * 0.22 * b, 0.75 + Math.sin(a) * 0.22 * b - 0.08 * b * b, 0); m.scale.setScalar(0.03 * (1 - b) + 0.004); });
    });
    const q = gk(g, k.u, ctx.box); q.sph(glow(k.T, 0xffe08a), 0, 0, 0, 0.03);
    for (let i = 0; i < 10; i++) q.sph(glow(k.T, cols[i % cols.length]), 0, 0, 0, 0.03);
  },

  burger(ctx) {   // burger shop: a hamburger that slowly turns (as "dachdeko" it stands scaled up on the roof)
    const k = kit(ctx);
    const g = ctx.live((o, t) => { o.rotation.y = (t + ctx.ph) * 0.4; o.position.y = 0.01 * Math.sin((t + ctx.ph) * 1.5); });
    const q = gk(g, k.u, ctx.box);
    q.cyl(0xd9913f, 0, 0.03, 0, 0.32, 0.06, 0.32);                      // bottom bun
    q.cyl(0x5a3420, 0, 0.085, 0, 0.34, 0.05, 0.34);                     // patty
    q.box(0xffc928, 0, 0.116, 0, 0.27, 0.012, 0.27).rotation.y = PI / 4; // cheese slice, corners stick out
    q.cyl(0x6cc24a, 0, 0.129, 0, 0.36, 0.018, 0.36);                    // lettuce
    q.cyl(0xe8402f, 0, 0.146, 0, 0.3, 0.018, 0.3);                      // tomato
    g.p(k.u.dome, 0xe0a04a, 0, 0.155, 0, 0.33, 0.32, 0.33);             // top bun
    for (let i = 0; i < 7; i++) {                                        // sesame seeds on the bun
      const a = i * TAU / 7, r = i % 2 ? 0.1 : 0.06, y = 0.155 + 0.16 * Math.sqrt(1 - (r / 0.165) ** 2);
      q.sph(0xfff4d6, Math.cos(a) * r, y, Math.sin(a) * r, 0.022, 0.012, 0.016);
    }
  },
};
