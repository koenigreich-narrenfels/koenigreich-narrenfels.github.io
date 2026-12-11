// Yard props, half B (BERUFE-SPEC.md, section "deko.mjs"). No imports: THREE and helpers come in via ctx.
// Local frame: origin = slot centre on the ground, camera looks from +x +z, footprint |x|,|z| <= 0.18, height <= 0.7.

const TAU = Math.PI * 2, Q = Math.PI / 4, HP = Math.PI / 2;

// Extra unit geometries, built once per THREE namespace.
let G = null;
function geo(T) {
  if (!G || G.T !== T) G = {
    T,
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    hex: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    sph: new T.SphereGeometry(0.5, 10, 7),
    cone: new T.ConeGeometry(0.5, 1, 10),
    dish: new T.CylinderGeometry(0.5, 0.2, 1, 12),          // frustum, wide end up
    ring: new T.TorusGeometry(0.5, 0.1, 6, 16),             // in the xy plane
    half: new T.TorusGeometry(0.5, 0.04, 5, 12, Math.PI),   // half ring, upper half
    smile: new T.TorusGeometry(0.5, 0.14, 5, 10, Math.PI),
    net: new T.CylinderGeometry(0.5, 0.32, 1, 8, 2, true),
    up: new T.Vector3(0, 1, 0),
  };
  return G;
}

// A mesh inside a live group (or any group).
function mk(ctx, parent, geom, c, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new ctx.THREE.Mesh(geom, typeof c === 'number' ? ctx.mat(c) : c);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m;
}
function grp(ctx, parent, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new ctx.THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); parent.add(g); return g;
}
// A thin box from point a to point b (Vector3s). parent null = static via ctx.add.
function beam(ctx, parent, a, b, th, c) {
  const T = ctx.THREE, d = new T.Vector3().subVectors(b, a), len = d.length(), m = a.clone().add(b).multiplyScalar(0.5);
  const o = parent ? mk(ctx, parent, ctx.box, c, m.x, m.y, m.z, th, len, th) : ctx.add(ctx.box, c, m.x, m.y, m.z, th, len, th);
  o.quaternion.setFromUnitVectors(geo(T).up, d.normalize()); return o;
}
// A static placement frame: offset + rotation (Euler 'YXZ': yaw, then tilt). Parts added through it stay static (ctx.add).
function frame(ctx, x, y, z, ry = 0, rx = 0, rz = 0, parentQ = null, parentPt = null) {
  const T = ctx.THREE, q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  const o = parentPt ? parentPt(x, y, z) : new T.Vector3(x, y, z);
  if (parentQ) q.premultiply(parentQ);
  const f = {
    q,
    pt: (a, b, c) => new T.Vector3(a, b, c).applyQuaternion(q).add(o),
    add(geom, col, a, b, c, sx = 1, sy = 1, sz = 1, lrx = 0, lry = 0, lrz = 0) {
      const p = f.pt(a, b, c), m = ctx.add(geom, col, p.x, p.y, p.z, sx, sy, sz);
      m.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(lrx, lry, lrz))); return m;
    },
    beam: (a, b, th, col) => beam(ctx, null, f.pt(...a), f.pt(...b), th, col),
    sub: (a, b, c, rx2 = 0, ry2 = 0, rz2 = 0) => frame(ctx, a, b, c, ry2, rx2, rz2, q, f.pt),
  };
  return f;
}
const frac = v => ((v % 1) + 1) % 1;
const tripod = (ctx, top, r, th, col) => {
  const V = (x, y, z) => new ctx.THREE.Vector3(x, y, z);
  for (let k = 0; k < 3; k++) { const a = Q + Math.PI + k * TAU / 3; beam(ctx, null, V(0, top, 0), V(Math.cos(a) * r, 0, Math.sin(a) * r), th, col); }
};

const STEEL = 0x9aa2ab, DARK = 0x2b2b33, IRON = 0x3a3f47, WHITE = 0xf4f1ea, RED = 0xd8433b, WOOD = 0x8a5a36, GOLD = 0xe0b040;

export const DEKO_B = {
  // dish on a post, slowly turning
  satellitenschuessel(ctx) {
    const { THREE: T, box } = ctx, g = geo(T);
    ctx.add(box, 0x8d949c, 0, 0.02, 0, 0.18, 0.04, 0.18);
    ctx.add(g.cyl, 0x6b737c, 0, 0.17, 0, 0.04, 0.28, 0.04);
    const head = ctx.live((h, t) => { h.rotation.y = Q + 0.7 * Math.sin((t + ctx.ph) * 0.35); });
    head.position.y = 0.31;
    const tilt = grp(ctx, head, 0, 0, 0, 0.5);
    mk(ctx, tilt, g.sph, 0x6b737c, 0, 0, 0, 0.06, 0.06, 0.06);
    mk(ctx, tilt, g.dish, 0xf6f6f2, 0, 0.05, 0, 0.28, 0.06, 0.28);
    mk(ctx, tilt, g.cyl, 0xd5dbe2, 0, 0.081, 0, 0.22, 0.004, 0.22);
    mk(ctx, tilt, g.cyl, 0x8d949c, 0, 0.15, 0, 0.014, 0.14, 0.014);
    mk(ctx, tilt, g.sph, ctx.accent, 0, 0.22, 0, 0.045, 0.045, 0.045);
  },

  // lattice radio mast with a blinking red light on top
  funkmast(ctx) {
    const { THREE: T, box } = ctx, g = geo(T), V = (x, y, z) => new T.Vector3(x, y, z);
    ctx.add(box, 0x9aa1a8, 0, 0.02, 0, 0.24, 0.04, 0.24);
    const H = 0.6, w = y => 0.09 - 0.065 * y / H, lv = [0.04, 0.18, 0.32, 0.46, 0.6];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) beam(ctx, null, V(sx * w(0.04), 0.04, sz * w(0.04)), V(sx * w(H), H, sz * w(H)), 0.02, RED);
    lv.slice(1).forEach((y, i) => {
      const c = i % 2 ? RED : WHITE, d = w(y);
      ctx.add(box, c, 0, y, d, 2 * d, 0.016, 0.016); ctx.add(box, c, 0, y, -d, 2 * d, 0.016, 0.016);
      ctx.add(box, c, d, y, 0, 0.016, 0.016, 2 * d); ctx.add(box, c, -d, y, 0, 0.016, 0.016, 2 * d);
      const y0 = lv[i], a = w(y0), s = i % 2 ? -1 : 1;   // zig-zag braces on the two visible faces
      beam(ctx, null, V(-s * a, y0, a), V(s * d, y, d), 0.01, WHITE);
      beam(ctx, null, V(a, y0, -s * a), V(d, y, s * d), 0.01, WHITE);
    });
    ctx.add(g.cyl, WHITE, 0, 0.625, 0, 0.012, 0.05, 0.012);
    const lamp = new T.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2a1a, flatShading: true });
    ctx.live((o, t) => {
      const on = Math.sin((t + ctx.ph) * 3.5) > 0.2;
      lamp.color.setHex(on ? 0xff4636 : 0x8a2a24); lamp.emissiveIntensity = on ? 1.6 : 0;
    }).p(g.sph, lamp, 0, 0.665, 0, 0.04, 0.04, 0.04);
  },

  // tilted solar panel on a stand
  solarpanel(ctx) {
    const { box } = ctx, tilt = 0.4, B = frame(ctx, 0, 0, 0, Q);
    for (const x of [-0.1, 0.1]) {
      B.add(box, IRON, x, 0.012, 0, 0.03, 0.024, 0.2);
      for (const z of [0.07, -0.07]) B.add(box, STEEL, x, (0.2 - z * Math.tan(tilt)) / 2, z, 0.018, 0.2 - z * Math.tan(tilt), 0.018);
    }
    const P = B.sub(0, 0.2, 0, tilt);
    P.add(box, 0xcfd8e0, 0, 0, 0, 0.28, 0.016, 0.23);
    P.add(box, 0x23427a, 0, 0.004, 0, 0.26, 0.016, 0.21);
    for (const z of [-0.035, 0.035]) P.add(box, 0xa9c4e6, 0, 0.013, z, 0.26, 0.004, 0.007);
    for (const x of [-0.043, 0.043]) P.add(box, 0xa9c4e6, x, 0.013, 0, 0.007, 0.004, 0.21);
    P.add(box, 0x5b86c9, -0.087, 0.0125, -0.07, 0.07, 0.003, 0.05);   // sky glint
  },

  // dance pole on a round stage, a dancer spinning round it (climbs, leans out, slides down)
  tanzstange(ctx) {
    const { THREE: T, box } = ctx, g = geo(T), SKIN = 0xf0c8a0, TOP = ctx.accent, PANTS = 0x2b2b55;
    ctx.add(g.cyl, DARK, 0, 0.02, 0, 0.32, 0.04, 0.32);                          // stage
    ctx.add(g.ring, ctx.accent, 0, 0.042, 0, 0.3, 0.3, 0.3).rotation.x = HP;      // light ring on the edge
    ctx.add(g.cyl, 0xdfe4ea, 0, 0.35, 0, 0.016, 0.62, 0.016);                     // chrome pole
    ctx.add(g.cyl, STEEL, 0, 0.665, 0, 0.05, 0.02, 0.05);                         // ceiling clamp
    const spin = ctx.live((o, t) => {
      const s = t + ctx.ph, k = (Math.sin(s * 0.7) + 1) / 2;                      // k: 0 = on the stage, 1 = high up
      o.rotation.y = s * 2.2;
      o.position.y = 0.04 + k * 0.24;
      o.children[0].rotation.z = -0.15 - 0.45 * k + 0.08 * Math.sin(s * 4.4);     // leans out more the higher she is
    });
    const body = grp(ctx, spin, 0, 0, 0);
    mk(ctx, body, box, 0x6a6a78, 0.012, 0.215, 0, 0.012, 0.02, 0.03);             // hand on the pole
    mk(ctx, body, box, SKIN, 0.03, 0.19, 0, 0.05, 0.016, 0.016).rotation.z = 0.6; // arm
    mk(ctx, body, box, PANTS, 0.06, 0.04, 0.012, 0.022, 0.09, 0.022);             // legs
    mk(ctx, body, box, PANTS, 0.06, 0.04, -0.012, 0.022, 0.09, 0.022);
    mk(ctx, body, box, TOP, 0.06, 0.125, 0, 0.03, 0.08, 0.05);                   // torso
    mk(ctx, body, g.sph, SKIN, 0.06, 0.19, 0, 0.045, 0.045, 0.045);             // head
    mk(ctx, body, box, SKIN, 0.075, 0.13, 0, 0.05, 0.014, 0.014).rotation.z = -0.9;   // free arm stretched out
  },

  // small wind turbine, rotor spinning
  windrad(ctx) {
    const { THREE: T, box, rbox } = ctx, g = geo(T);
    ctx.add(box, 0x9aa1a8, 0, 0.015, 0, 0.13, 0.03, 0.13);
    ctx.add(g.cyl, WHITE, 0, 0.14, 0, 0.05, 0.25, 0.05);
    ctx.add(g.cyl, RED, 0, 0.27, 0, 0.044, 0.03, 0.044);
    ctx.add(g.cyl, WHITE, 0, 0.385, 0, 0.036, 0.2, 0.036);
    frame(ctx, 0, 0.49, 0, Q).add(rbox, WHITE, 0, 0, -0.015, 0.07, 0.06, 0.13);
    const rot = ctx.live((o, t) => { o.rotation.set(0, Q, -(t + ctx.ph) * 2.6); });
    rot.position.set(0.05 * Math.sin(Q), 0.49, 0.05 * Math.cos(Q));
    mk(ctx, rot, g.cone, ctx.accent, 0, 0, 0.015, 0.06, 0.05, 0.06).rotation.x = HP;
    for (let k = 0; k < 3; k++) {
      const b = grp(ctx, rot, 0, 0, 0, 0, 0, k * TAU / 3);
      mk(ctx, b, box, 0xffffff, 0, 0.09, 0, 0.038, 0.15, 0.012);
      mk(ctx, b, box, RED, 0, 0.163, 0, 0.034, 0.03, 0.013);
    }
  },

  // industrial robot arm on a base, swivelling and bending
  roboterarm(ctx) {
    const { THREE: T, box, rbox } = ctx, g = geo(T), r = {}, OR = 0xf28c28;
    ctx.add(box, IRON, 0, 0.02, 0, 0.26, 0.04, 0.26);
    for (const [x, z] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1]]) ctx.add(box, 0xf2c230, x, 0.041, z, 0.05, 0.003, 0.05);
    ctx.add(g.cyl, OR, 0, 0.06, 0, 0.17, 0.04, 0.17);
    const base = ctx.live((b, t) => {
      if (!r.f2) return;
      const s = t + ctx.ph;
      b.rotation.y = Q + 0.9 * Math.sin(s * 0.6);
      r.sh.rotation.z = -0.15 - 0.1 * Math.sin(s * 1.1);
      r.el.rotation.z = -1.0 - 0.2 * Math.sin(s * 1.1 + 1.2);
      r.wr.rotation.z = 0.9 + 0.3 * Math.sin(s * 1.1);
      const o = 0.014 + 0.01 * Math.sin(s * 2.2); r.f1.position.x = o; r.f2.position.x = -o;
    });
    base.position.y = 0.08;
    mk(ctx, base, g.cyl, OR, 0, 0.035, 0, 0.11, 0.07, 0.11);
    r.sh = grp(ctx, base, 0, 0.08, 0);
    mk(ctx, r.sh, g.sph, IRON, 0, 0, 0, 0.075, 0.075, 0.075);
    mk(ctx, r.sh, rbox, OR, 0, 0.075, 0, 0.055, 0.15, 0.055);
    r.el = grp(ctx, r.sh, 0, 0.15, 0);
    mk(ctx, r.el, g.sph, IRON, 0, 0, 0, 0.06, 0.06, 0.06);
    mk(ctx, r.el, rbox, OR, 0, 0.05, 0, 0.042, 0.1, 0.042);
    r.wr = grp(ctx, r.el, 0, 0.1, 0);
    mk(ctx, r.wr, g.cyl, IRON, 0, 0.01, 0, 0.05, 0.025, 0.05);
    r.f1 = mk(ctx, r.wr, box, STEEL, 0.014, 0.045, 0, 0.01, 0.05, 0.028);
    r.f2 = mk(ctx, r.wr, box, STEEL, -0.014, 0.045, 0, 0.01, 0.05, 0.028);
  },

  // telescope on a tripod, slowly panning
  teleskop(ctx) {
    const { THREE: T } = ctx, g = geo(T), r = {};
    tripod(ctx, 0.31, 0.14, 0.02, WOOD);
    ctx.add(g.cyl, IRON, 0, 0.32, 0, 0.05, 0.03, 0.05);
    const head = ctx.live((h, t) => {
      if (!r.tl) return;
      const s = t + ctx.ph; h.rotation.y = Q + 0.6 * Math.sin(s * 0.25); r.tl.rotation.x = -0.55 - 0.12 * Math.sin(s * 0.4);
    });
    head.position.y = 0.34;
    r.tl = grp(ctx, head, 0, 0, 0);
    mk(ctx, r.tl, g.cyl, 0x2f4a8a, 0, 0, 0.025, 0.07, 0.3, 0.07).rotation.x = HP;
    mk(ctx, r.tl, g.cyl, GOLD, 0, 0, 0.165, 0.085, 0.035, 0.085).rotation.x = HP;
    mk(ctx, r.tl, g.cyl, 0x9fdcf5, 0, 0, 0.184, 0.065, 0.004, 0.065).rotation.x = HP;
    mk(ctx, r.tl, g.cyl, GOLD, 0, 0, -0.065, 0.075, 0.02, 0.075).rotation.x = HP;
    mk(ctx, r.tl, g.cyl, IRON, 0, 0, -0.145, 0.03, 0.05, 0.03).rotation.x = HP;
    mk(ctx, r.tl, g.cyl, 0x2f4a8a, 0, 0.05, 0.0, 0.022, 0.09, 0.022).rotation.x = HP;  // finder scope
    mk(ctx, r.tl, g.sph, IRON, 0, 0, 0, 0.05, 0.05, 0.05);
  },

  // music stand with a guitar leaning on it
  notenstaender(ctx) {
    const { THREE: T, box } = ctx, g = geo(T), S = frame(ctx, -0.07, 0, 0.045, Q);
    S.add(g.cyl, DARK, 0, 0.21, 0, 0.016, 0.42, 0.016);
    for (let k = 0; k < 3; k++) { const a = HP + k * TAU / 3; S.beam([0, 0.09, 0], [Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09], 0.012, DARK); }
    const D = S.sub(0, 0.44, 0.01, -0.35);
    D.add(box, DARK, 0, 0, 0, 0.21, 0.15, 0.012);
    D.add(box, DARK, 0, -0.075, 0.02, 0.21, 0.015, 0.035);
    D.add(box, 0xfdfbf3, 0, 0.005, 0.009, 0.18, 0.13, 0.004);
    for (const y of [-0.025, 0.005, 0.035]) D.add(box, 0xb8bcc4, 0, y, 0.012, 0.16, 0.003, 0.002);
    for (const [x, y] of [[-0.05, -0.02], [0, 0.0], [0.05, -0.03]]) {
      D.add(g.sph, DARK, x, y, 0.013, 0.026, 0.02, 0.008);
      D.add(box, DARK, x + 0.011, y + 0.026, 0.013, 0.004, 0.05, 0.004);
    }
    // guitar, leaning back against the stand
    const F = frame(ctx, 0.085, 0.005, -0.06, Q - 0.2, -0.12, 0.14), BODY = 0xe0892e;
    F.add(g.sph, BODY, 0, 0.08, 0, 0.16, 0.15, 0.05);
    F.add(g.sph, BODY, 0, 0.18, 0, 0.125, 0.12, 0.045);
    F.add(g.cyl, 0x4a2a14, 0, 0.14, 0.022, 0.045, 0.006, 0.045, HP);
    F.add(box, 0x4a2a14, 0, 0.055, 0.025, 0.055, 0.012, 0.006);
    F.add(box, 0x6b3f1f, 0, 0.32, 0.005, 0.028, 0.2, 0.018);
    F.add(box, DARK, 0, 0.445, 0.005, 0.045, 0.06, 0.02);
    F.add(box, 0xe8e8e8, 0, 0.27, 0.016, 0.012, 0.36, 0.002);
  },

  // two speaker boxes pulsing to a beat, with notes floating up
  lautsprecher(ctx) {
    const { THREE: T, box, rbox } = ctx, g = geo(T);
    const beat = t => Math.exp(-frac((t + ctx.ph) * 2) * 7);
    [[-0.08, 0.08, 0.26, 0], [0.085, -0.085, 0.21, 0.5]].forEach(([cx, cz, h, off]) => {
      const F = frame(ctx, cx, 0, cz, Q);
      F.add(rbox, DARK, 0, h / 2, 0, 0.13, h, 0.11);
      F.add(box, ctx.accent, 0, h + 0.002, 0, 0.11, 0.006, 0.09);
      F.add(g.cyl, 0x50545c, 0, 0.085, 0.055, 0.105, 0.008, 0.105, HP);
      F.add(g.cyl, STEEL, 0, h - 0.045, 0.056, 0.035, 0.01, 0.035, HP);
      const p = F.pt(0, 0.085, 0.06);
      const w = ctx.live((o, t) => { const s = 1 + 0.22 * beat(t); o.scale.set(s, s, 1 + 1.5 * (s - 1)); });
      w.position.copy(p); w.rotation.y = Q;
      mk(ctx, w, g.cone, 0x6b6f78, 0, 0, 0.004, 0.085, 0.02, 0.085).rotation.x = HP;
      mk(ctx, w, g.sph, DARK, 0, 0, 0.012, 0.03, 0.03, 0.02);
      // a note rising and fading above the box
      const nm = new T.MeshStandardMaterial({ color: 0x6a3fd0, transparent: true, flatShading: true });
      const n = ctx.live((o, t) => {
        const u = frac((t + ctx.ph) * 0.45 + off);
        o.position.set(cx + 0.03 * Math.sin(u * 6), h + 0.06 + 0.2 * u, cz); nm.opacity = Math.sin(Math.PI * u);
      });
      n.rotation.y = Q;
      mk(ctx, n, g.sph, nm, 0, 0, 0, 0.045, 0.034, 0.02);
      mk(ctx, n, box, nm, 0.019, 0.035, 0, 0.008, 0.07, 0.008);
      mk(ctx, n, box, nm, 0.032, 0.062, 0, 0.026, 0.012, 0.008);
    });
  },

  // easel with a colourful painting
  staffelei(ctx) {
    const { box } = ctx, g = geo(ctx.THREE), E = frame(ctx, 0, 0, -0.02, Q), WD = 0xb07a45;
    E.beam([-0.11, 0, 0.06], [-0.025, 0.6, -0.01], 0.022, WD);
    E.beam([0.11, 0, 0.06], [0.025, 0.6, -0.01], 0.022, WD);
    E.beam([0, 0, -0.14], [0, 0.56, -0.02], 0.02, WD);
    E.add(box, WD, 0, 0.2, 0.06, 0.27, 0.02, 0.045);
    const C = E.sub(0, 0.335, 0.04, -0.12);
    C.add(box, 0xfdfbf3, 0, 0, 0, 0.29, 0.24, 0.016);
    C.add(box, 0x8fd0f0, 0, 0.03, 0.009, 0.26, 0.15, 0.004);
    C.add(box, 0x6cc04a, 0, -0.072, 0.009, 0.26, 0.065, 0.004);
    C.add(g.sph, 0x4fa83a, -0.09, -0.04, 0.009, 0.14, 0.08, 0.006);
    C.add(g.sph, 0xffd23f, 0.075, 0.06, 0.012, 0.06, 0.06, 0.008);
    C.add(box, 0xe0402e, -0.02, -0.035, 0.013, 0.06, 0.05, 0.005);
    C.add(box, 0x7a3a28, -0.02, -0.005, 0.011, 0.045, 0.045, 0.005, 0, 0, Q);
    C.add(box, 0xfff0b8, -0.02, -0.04, 0.016, 0.018, 0.018, 0.003);
    C.add(g.sph, 0xffffff, 0.02, 0.075, 0.012, 0.07, 0.03, 0.006);
  },

  // stacks of books and a reading lamp
  buecherstapel(ctx) {
    const { box } = ctx, g = geo(ctx.THREE), PAGE = 0xf6eedb;
    const stack = (x, z, books) => {
      let y = 0;
      for (const [w, h, d, c, yaw] of books) {
        const B = frame(ctx, x, y, z, Q + yaw);
        B.add(box, c, 0, h / 2, 0, w, h, d);
        B.add(box, PAGE, 0.004, h / 2, 0.004, w - 0.008, h * 0.66, d);
        y += h;
      }
    };
    stack(-0.05, 0.04, [[0.17, 0.045, 0.12, RED, 0.05], [0.15, 0.04, 0.11, 0x2f6fb5, -0.12], [0.16, 0.05, 0.11, 0x3aa060, 0.1],
      [0.13, 0.035, 0.1, 0xf2b134, -0.05], [0.14, 0.045, 0.1, 0x8a4fc0, 0.18]]);
    stack(0.09, 0.09, [[0.13, 0.04, 0.09, 0x2fa8a0, -0.2], [0.12, 0.05, 0.085, 0xe0892e, 0.1], [0.11, 0.035, 0.08, 0xd84a8a, -0.05]]);
    // floor lamp at the back, shade leaning over the big stack
    ctx.add(g.cyl, 0x2f6a4f, 0.1, 0.012, -0.1, 0.11, 0.024, 0.11);
    ctx.add(g.cyl, GOLD, 0.1, 0.23, -0.1, 0.018, 0.42, 0.018);
    beam(ctx, null, new ctx.THREE.Vector3(0.1, 0.44, -0.1), new ctx.THREE.Vector3(0.04, 0.47, -0.04), 0.016, GOLD);
    ctx.add(g.cone, 0x2f6a4f, 0.03, 0.45, -0.03, 0.13, 0.1, 0.13);
    ctx.add(g.sph, 0xfff3a0, 0.03, 0.395, -0.03, 0.06, 0.04, 0.06);
  },

  // globe on a stand, turning
  globus(ctx) {
    const { THREE: T } = ctx, g = geo(T), r = {};
    ctx.add(g.cyl, WOOD, 0, 0.018, 0, 0.17, 0.036, 0.17);
    ctx.add(g.cyl, GOLD, 0, 0.11, 0, 0.026, 0.16, 0.026);
    const L = ctx.live((o, t) => { if (r.s) r.s.rotation.y = (t + ctx.ph) * 0.7; });
    L.position.y = 0.335; L.rotation.set(0, Q, 0.41);
    mk(ctx, L, g.half, GOLD, 0, 0, 0, 0.3, 0.3, 0.6).rotation.z = -HP;
    mk(ctx, L, g.sph, GOLD, 0, 0.152, 0, 0.025, 0.025, 0.025);
    r.s = grp(ctx, L, 0, 0, 0);
    mk(ctx, r.s, g.sph, 0x3f8fd8, 0, 0, 0, 0.26, 0.26, 0.26);
    for (const [lat, lon, sx, sz] of [[0.5, 0.3, 0.13, 0.1], [-0.3, 0.6, 0.09, 0.13], [0.3, 2.2, 0.15, 0.09], [-0.4, 2.8, 0.08, 0.1], [0.4, 4.2, 0.12, 0.12], [-0.2, 5.1, 0.07, 0.08]]) {
      const d = new T.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      mk(ctx, r.s, g.sph, 0x5cb85c, d.x * 0.118, d.y * 0.118, d.z * 0.118, sx, 0.04, sz).quaternion.setFromUnitVectors(g.up, d);
    }
    mk(ctx, r.s, g.sph, 0xffffff, 0, 0.122, 0, 0.09, 0.03, 0.09);
  },

  // film camera on a tripod, clapperboard on the ground
  filmkamera(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE);
    tripod(ctx, 0.3, 0.13, 0.018, IRON);
    ctx.add(g.cyl, IRON, 0, 0.31, 0, 0.06, 0.03, 0.06);
    const C = frame(ctx, -0.01, 0.37, -0.01, -Q);
    C.add(rbox, DARK, 0, 0, 0, 0.09, 0.1, 0.17);
    C.add(g.cyl, 0x50545c, 0, 0, 0.11, 0.065, 0.06, 0.065, HP);
    C.add(g.cyl, 0x9fdcf5, 0, 0, 0.141, 0.05, 0.006, 0.05, HP);
    C.add(box, DARK, 0, 0, 0.155, 0.09, 0.07, 0.02);
    for (const [z, s] of [[-0.05, 0.11], [0.04, 0.095]]) {
      C.add(g.cyl, ctx.accent, 0, 0.05 + s / 2, z, s, 0.02, s, 0, 0, HP);
      C.add(g.cyl, DARK, 0, 0.05 + s / 2, z, 0.03, 0.026, 0.03, 0, 0, HP);
    }
    C.add(g.sph, 0xff3b30, 0.03, 0.04, 0.07, 0.02, 0.02, 0.02);
    // clapperboard, leaning back with its stick open
    const K = frame(ctx, 0.11, 0, 0.11, Q + 0.3, -0.3);
    K.add(box, DARK, 0, 0.05, 0, 0.13, 0.1, 0.012);
    for (const y of [0.035, 0.06]) K.add(box, 0xe8e8e8, 0, y, 0.007, 0.1, 0.006, 0.002);
    const S1 = K.sub(0, 0.11, 0), S2 = K.sub(-0.065, 0.128, 0, 0, 0, 0.35);
    S1.add(box, 0xffffff, 0, 0, 0, 0.13, 0.022, 0.014);
    S2.add(box, 0xffffff, 0.065, 0, 0, 0.13, 0.022, 0.014);
    for (const x of [-0.04, 0.0, 0.04]) {
      S1.add(box, DARK, x, 0, 0.002, 0.018, 0.023, 0.014, 0, 0, 0.6);
      S2.add(box, DARK, x + 0.065, 0, 0.002, 0.018, 0.023, 0.014, 0, 0, 0.6);
    }
  },

  // stand mic on a small stage block
  mikrofon(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE);
    ctx.add(rbox, 0x6a3fa0, 0, 0.035, 0, 0.34, 0.07, 0.32);
    ctx.add(box, ctx.accent, 0, 0.04, 0.161, 0.32, 0.018, 0.006);
    ctx.add(box, ctx.accent, 0.171, 0.04, 0, 0.006, 0.018, 0.3);
    for (const x of [-0.12, -0.04, 0.04, 0.12]) ctx.add(g.sph, 0xfff3a0, x, 0.04, 0.165, 0.016, 0.016, 0.01);
    // amp at the back
    const A = frame(ctx, -0.1, 0.07, 0.07, Q);
    A.add(rbox, DARK, 0, 0.065, 0, 0.13, 0.13, 0.08);
    A.add(g.cyl, 0x50545c, 0, 0.055, 0.041, 0.08, 0.006, 0.08, HP);
    A.add(box, ctx.accent, 0, 0.115, 0.041, 0.1, 0.014, 0.004);
    // mic stand
    ctx.add(g.cyl, IRON, 0.05, 0.078, -0.04, 0.11, 0.016, 0.11);
    ctx.add(g.cyl, STEEL, 0.05, 0.26, -0.04, 0.016, 0.36, 0.016);
    const M = frame(ctx, 0.05, 0.44, -0.04, Q, 0.45);
    M.add(g.cyl, DARK, 0, 0.03, 0, 0.032, 0.08, 0.032);
    M.add(g.cyl, ctx.accent, 0, 0.068, 0, 0.042, 0.012, 0.042);
    M.add(g.sph, 0xc9d1da, 0, 0.1, 0, 0.07, 0.075, 0.07);
  },

  // basketball hoop on a pole, a ball bouncing under it
  basketballkorb(ctx) {
    const { THREE: T, box } = ctx, g = geo(T), V = (x, y, z) => new T.Vector3(x, y, z);
    ctx.add(box, IRON, -0.13, 0.02, -0.13, 0.1, 0.04, 0.1);
    ctx.add(g.cyl, 0x50545c, -0.13, 0.29, -0.13, 0.036, 0.54, 0.036);
    beam(ctx, null, V(-0.13, 0.5, -0.13), V(-0.085, 0.53, -0.085), 0.03, 0x50545c);
    const B = frame(ctx, -0.08, 0.56, -0.08, Q);
    B.add(box, RED, 0, 0, -0.004, 0.25, 0.17, 0.012);
    B.add(box, 0xffffff, 0, 0, 0.001, 0.23, 0.15, 0.012);
    for (const [x, y, sx, sy] of [[0, 0.005, 0.09, 0.012], [0, -0.06, 0.09, 0.012], [-0.04, -0.028, 0.012, 0.075], [0.04, -0.028, 0.012, 0.075]])
      B.add(box, RED, x, y, 0.008, sx, sy, 0.004);
    B.add(box, 0xf28c28, 0, -0.07, 0.025, 0.02, 0.012, 0.04);
    B.add(g.ring, 0xf28c28, 0, -0.07, 0.075, 0.11, 0.11, 0.11, HP);
    const netMat = new T.MeshStandardMaterial({ color: 0xffffff, wireframe: true });
    const n = ctx.live((o, t) => { o.rotation.y = 0.15 * Math.sin((t + ctx.ph) * 2.6); });
    n.position.copy(B.pt(0, -0.112, 0.075));
    mk(ctx, n, g.net, netMat, 0, 0, 0, 0.105, 0.075, 0.105);
    const ball = ctx.live((o, t) => {
      const s = (t + ctx.ph) * 2.6, h = Math.abs(Math.sin(s));
      o.position.set(0.05, 0.05 + 0.24 * h, 0.05); o.rotation.x = s * 1.3;
      const sq = h < 0.15 ? 1 - (0.15 - h) : 1; o.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    });
    mk(ctx, ball, g.sph, 0xf07a1e, 0, 0, 0, 0.1, 0.1, 0.1);
    mk(ctx, ball, g.ring, DARK, 0, 0, 0, 0.1, 0.1, 0.06);
    mk(ctx, ball, g.ring, DARK, 0, 0, 0, 0.1, 0.1, 0.06).rotation.y = HP;
  },

  // weight bench with barbell rack and dumbbells
  hantelbank(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE);
    ctx.add(rbox, RED, -0.04, 0.17, 0.02, 0.11, 0.045, 0.3);
    ctx.add(box, IRON, -0.04, 0.12, 0.02, 0.03, 0.03, 0.26);
    for (const z of [0.14, -0.1]) { ctx.add(box, IRON, -0.04, 0.07, z, 0.03, 0.11, 0.03); ctx.add(box, IRON, -0.04, 0.012, z, 0.14, 0.024, 0.03); }
    for (const x of [-0.11, 0.03]) { ctx.add(box, IRON, x, 0.17, -0.13, 0.025, 0.34, 0.025); ctx.add(box, IRON, x, 0.31, -0.115, 0.025, 0.012, 0.03); }
    ctx.add(box, IRON, -0.04, 0.012, -0.13, 0.17, 0.024, 0.05);
    ctx.add(g.cyl, STEEL, -0.04, 0.33, -0.115, 0.014, 0.28, 0.014).rotation.z = HP;
    for (const x of [-0.15, 0.07]) {
      ctx.add(g.cyl, DARK, x, 0.33, -0.115, 0.12, 0.024, 0.12).rotation.z = HP;
      ctx.add(g.cyl, ctx.accent, x + (x < 0 ? 0.013 : -0.013), 0.33, -0.115, 0.07, 0.006, 0.07).rotation.z = HP;
    }
    for (const z of [0.04, 0.13]) {
      ctx.add(g.cyl, STEEL, 0.12, 0.03, z, 0.014, 0.1, 0.014).rotation.z = HP;
      for (const x of [0.085, 0.155]) ctx.add(g.hex, 0x2f6fb5, x, 0.03, z, 0.06, 0.028, 0.06).rotation.z = HP;
    }
  },

  // bicycle in a stand, side-on to the camera
  fahrrad(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE), F = frame(ctx, 0, 0, 0, Q), FR = 0x2bb3a3, R = 0.09;
    F.add(box, STEEL, -0.1, 0.008, 0, 0.07, 0.016, 0.12);
    for (const z of [-0.035, 0.035]) F.beam([-0.1, 0.01, z], [-0.1, 0.1, z], 0.012, STEEL);
    F.beam([-0.1, 0.1, -0.035], [-0.1, 0.1, 0.035], 0.012, STEEL);
    for (const x of [-0.1, 0.1]) {
      F.add(g.ring, DARK, x, R + 0.008, 0, R * 1.85, R * 1.85, R * 2);
      F.add(box, 0xc9d1da, x, R + 0.008, 0, R * 1.7, 0.006, 0.004, 0, 0, 0.5);
      F.add(box, 0xc9d1da, x, R + 0.008, 0, R * 1.7, 0.006, 0.004, 0, 0, -1.1);
      F.add(g.cyl, STEEL, x, R + 0.008, 0, 0.022, 0.03, 0.022, HP);
    }
    const P = {
      r: [-0.1, R + 0.008, 0], bb: [-0.01, 0.085, 0], s: [-0.04, 0.215, 0], h: [0.065, 0.225, 0], f: [0.1, R + 0.008, 0], d: [0.07, 0.19, 0],
    };
    for (const [a, b] of [['r', 'bb'], ['r', 's'], ['bb', 's'], ['s', 'h'], ['bb', 'd']]) F.beam(P[a], P[b], 0.016, FR);
    F.beam(P.h, P.f, 0.014, STEEL);
    F.beam(P.h, [0.06, 0.26, 0], 0.014, STEEL);
    F.add(box, STEEL, 0.06, 0.26, 0, 0.014, 0.014, 0.11);
    for (const z of [-0.05, 0.05]) F.add(box, DARK, 0.06, 0.26, z, 0.02, 0.02, 0.03);
    F.beam(P.s, [-0.045, 0.24, 0], 0.012, STEEL);
    F.add(rbox, DARK, -0.04, 0.248, 0, 0.065, 0.02, 0.04);
    F.add(g.cyl, STEEL, -0.01, 0.085, 0.012, 0.05, 0.008, 0.05, HP);
    F.add(rbox, 0xc8a060, 0.1, 0.24, 0, 0.06, 0.05, 0.07);
  },

  // small motorbike, side-on to the camera
  motorrad(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE), F = frame(ctx, 0, 0, 0, Q), R = 0.07;
    for (const x of [-0.105, 0.105]) {
      F.add(g.cyl, DARK, x, R, 0, R * 2, 0.045, R * 2, HP);
      F.add(g.cyl, STEEL, x, R, 0.012, R * 1.1, 0.025, R * 1.1, HP);
    }
    F.add(rbox, 0x50545c, 0, 0.095, 0, 0.09, 0.07, 0.05);
    F.add(g.cyl, STEEL, -0.06, 0.07, 0.04, 0.025, 0.13, 0.025, 0, 0, HP);
    F.add(rbox, RED, 0.02, 0.165, 0, 0.12, 0.07, 0.075);
    F.add(rbox, DARK, -0.075, 0.165, 0, 0.1, 0.035, 0.065);
    F.add(rbox, RED, -0.115, 0.15, 0, 0.075, 0.025, 0.05);
    F.add(rbox, RED, 0.115, 0.15, 0, 0.06, 0.02, 0.05);
    for (const z of [-0.026, 0.026]) F.beam([0.105, R, z], [0.075, 0.24, z], 0.014, STEEL);
    F.add(box, STEEL, 0.075, 0.245, 0, 0.014, 0.014, 0.14);
    for (const z of [-0.06, 0.06]) F.add(box, DARK, 0.075, 0.245, z, 0.02, 0.02, 0.03);
    F.add(g.sph, 0xffe36e, 0.11, 0.2, 0, 0.05, 0.05, 0.05);
    F.add(g.sph, 0xff6a3a, -0.155, 0.16, 0, 0.022, 0.022, 0.022);
    F.add(box, 0xffffff, 0.02, 0.165, 0.038, 0.06, 0.014, 0.002);
  },

  // stacked parcels and a hand truck
  pakete(ctx) {
    const { box } = ctx, g = geo(ctx.THREE), CB = 0xc89a5e, TAPE = 0xe8c98a;
    let y = 0;
    for (const [w, h, d, yaw] of [[0.17, 0.12, 0.14, 0.1], [0.13, 0.1, 0.11, -0.2], [0.09, 0.07, 0.08, 0.3]]) {
      const B = frame(ctx, -0.06, y, 0.06, Q + yaw);
      B.add(box, CB, 0, h / 2, 0, w, h, d);
      B.add(box, TAPE, 0, h + 0.001, 0, 0.03, 0.004, d + 0.002);
      B.add(box, TAPE, 0, h / 2, d / 2 + 0.001, 0.03, h, 0.003);
      B.add(box, 0xffffff, w * 0.25, h * 0.55, d / 2 + 0.003, w * 0.28, h * 0.3, 0.003);
      B.add(box, ctx.accent, w * 0.25, h * 0.62, d / 2 + 0.005, w * 0.22, h * 0.07, 0.002);
      y += h;
    }
    const H = frame(ctx, 0.085, 0.012, -0.05, Q, -0.22);
    for (const x of [-0.045, 0.045]) H.add(box, RED, x, 0.21, -0.02, 0.016, 0.4, 0.016);
    for (const y2 of [0.15, 0.3]) H.add(box, RED, 0, y2, -0.02, 0.09, 0.014, 0.014);
    H.add(box, RED, 0, 0.41, -0.02, 0.11, 0.018, 0.018);
    H.add(box, IRON, 0, 0.006, 0.015, 0.11, 0.012, 0.07);
    for (const x of [-0.065, 0.065]) H.add(g.cyl, DARK, x, 0.035, -0.035, 0.07, 0.022, 0.07, 0, 0, HP);
    H.add(box, CB, 0, 0.07, 0.02, 0.09, 0.115, 0.06);
    H.add(box, TAPE, 0, 0.07, 0.051, 0.025, 0.115, 0.003);
  },

  // fuel pump with hose and nozzle
  zapfsaeule(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE), P = frame(ctx, -0.02, 0.04, -0.02, Q);
    ctx.add(rbox, 0xb8bec6, 0, 0.02, 0, 0.34, 0.04, 0.3);
    P.add(rbox, RED, 0, 0.2, 0, 0.16, 0.4, 0.11);
    P.add(rbox, WHITE, 0, 0.43, 0, 0.19, 0.07, 0.13);
    P.add(box, ctx.accent, 0, 0.43, 0.066, 0.17, 0.028, 0.004);
    P.add(box, 0xffffff, 0, 0.3, 0.056, 0.13, 0.11, 0.004);
    P.add(box, 0x23303a, 0, 0.31, 0.059, 0.11, 0.075, 0.003);
    P.add(box, 0x7cf0a0, 0, 0.325, 0.061, 0.085, 0.018, 0.002);
    P.add(box, 0xffd23f, 0.012, 0.295, 0.061, 0.06, 0.014, 0.002);
    P.add(box, 0xffffff, 0, 0.13, 0.056, 0.12, 0.04, 0.003);
    P.add(box, IRON, 0.088, 0.21, 0.02, 0.02, 0.06, 0.045);
    P.add(box, DARK, 0.104, 0.215, 0.03, 0.022, 0.05, 0.026);
    P.add(g.cyl, STEEL, 0.104, 0.235, 0.055, 0.012, 0.04, 0.012, HP);
    const pts = [[0.082, 0.33, -0.03], [0.118, 0.24, -0.035], [0.13, 0.11, -0.01], [0.124, 0.07, 0.03], [0.108, 0.19, 0.03]];
    for (let i = 0; i < pts.length - 1; i++) P.beam(pts[i], pts[i + 1], 0.018, DARK);
  },

  // small traffic light cycling red, red+yellow, green, yellow
  ampel(ctx) {
    const { THREE: T, box, rbox } = ctx, g = geo(T);
    ctx.add(g.cyl, IRON, 0, 0.012, 0, 0.1, 0.024, 0.1);
    ctx.add(g.cyl, 0x50545c, 0, 0.21, 0, 0.032, 0.4, 0.032);
    const A = frame(ctx, 0, 0.5, 0, Q);
    A.add(box, WHITE, 0, 0, -0.04, 0.13, 0.3, 0.01);
    A.add(rbox, DARK, 0, 0, 0, 0.1, 0.27, 0.07);
    const L = [[0x5a2420, 0xff3b30], [0x5a4c1c, 0xffc61a], [0x1f4a2a, 0x2fe06a]]
      .map(([off, on]) => ({ off, on, m: new T.MeshStandardMaterial({ color: off, emissive: on, emissiveIntensity: 0, flatShading: true }) }));
    const grpL = ctx.live((o, t) => {
      const u = ((t + ctx.ph) % 8 + 8) % 8;
      const st = [u < 4, (u >= 3.2 && u < 4) || u >= 7.2, u >= 4 && u < 7.2];
      L.forEach((l, i) => { l.m.color.setHex(st[i] ? l.on : l.off); l.m.emissiveIntensity = st[i] ? 0.9 : 0; });
    });
    grpL.position.copy(A.pt(0, 0, 0)); grpL.rotation.y = Q;
    L.forEach((l, i) => {
      const y = 0.08 - i * 0.08;
      mk(ctx, grpL, g.cyl, l.m, 0, y, 0.036, 0.058, 0.012, 0.058).rotation.x = HP;
      A.add(box, DARK, 0, y + 0.035, 0.05, 0.07, 0.008, 0.032);
    });
  },

  // first-aid box with a red cross, and a stretcher
  erstehilfe(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE), RC = 0xe0302a;
    const B = frame(ctx, -0.065, 0, -0.075, Q);
    B.add(rbox, 0xf8f8f4, 0, 0.075, 0, 0.18, 0.15, 0.1);
    B.add(box, RC, 0, 0.075, 0.052, 0.09, 0.03, 0.006);
    B.add(box, RC, 0, 0.075, 0.052, 0.03, 0.09, 0.006);
    B.add(box, RC, 0, 0.162, 0, 0.07, 0.014, 0.018);
    for (const x of [-0.03, 0.03]) B.add(box, RC, x, 0.153, 0, 0.012, 0.02, 0.018);
    const S = frame(ctx, 0.025, 0, 0.025, Q);
    for (const z of [-0.055, 0.055]) {
      S.add(g.cyl, STEEL, 0, 0.07, z, 0.018, 0.3, 0.018, 0, 0, HP);
      for (const x of [-0.09, 0.09]) S.add(box, IRON, x, 0.032, z, 0.014, 0.064, 0.014);
    }
    S.add(box, 0xf28c28, 0, 0.07, 0, 0.23, 0.012, 0.1);
    S.add(rbox, 0xffffff, -0.08, 0.085, 0, 0.05, 0.022, 0.08);
    S.add(box, 0xffffff, 0.04, 0.078, 0, 0.05, 0.004, 0.016);
    S.add(box, 0xffffff, 0.04, 0.078, 0, 0.016, 0.004, 0.05);
  },

  // giant smiling tooth sign on a post (dentist)
  zahnschild(ctx) {
    const { box, rbox } = ctx, g = geo(ctx.THREE), TW = 0xfbfbf6;
    ctx.add(box, IRON, 0, 0.015, 0, 0.12, 0.03, 0.12);
    ctx.add(g.cyl, STEEL, 0, 0.21, 0, 0.032, 0.4, 0.032);
    const Z = frame(ctx, 0, 0.49, 0, Q);
    Z.add(rbox, TW, 0, 0.02, 0, 0.21, 0.15, 0.1);
    for (const x of [-0.052, 0.052]) {
      Z.add(g.sph, TW, x, 0.085, 0, 0.11, 0.08, 0.1);
      Z.add(g.cone, TW, x, -0.1, 0, 0.08, 0.14, 0.06, Math.PI);
      Z.add(g.sph, 0x2b2b33, x * 0.7, 0.04, 0.05, 0.022, 0.032, 0.01);
      Z.add(g.sph, 0xff9fb0, x * 1.3, 0.0, 0.048, 0.03, 0.016, 0.008);
    }
    Z.add(g.smile, 0x2b2b33, 0, 0.012, 0.05, 0.05, 0.05, 0.02, 0, 0, Math.PI);
    for (const a of [Q, -Q]) Z.add(box, 0xffd23f, 0.125, 0.1, 0.03, 0.05, 0.012, 0.01, 0, 0, a);
  },

  // giant scissors on a post, snipping open and shut
  schereschild(ctx) {
    const { box } = ctx, g = geo(ctx.THREE), r = {};
    ctx.add(box, IRON, 0, 0.015, 0, 0.12, 0.03, 0.12);
    ctx.add(g.cyl, STEEL, 0, 0.18, 0, 0.032, 0.34, 0.032);
    const L = ctx.live((o, t) => {
      if (!r.b) return;
      const a = 0.06 + 0.32 * (0.5 + 0.5 * Math.sin((t + ctx.ph) * 3.2));
      r.b[0].rotation.z = a; r.b[1].rotation.z = -a;
    });
    L.position.set(0, 0.47, 0); L.rotation.y = Q;
    r.b = [1, -1].map(s => {
      const b = grp(ctx, L, 0, 0, s * 0.008);
      mk(ctx, b, g.cone, 0xd5dde6, 0, 0.1, 0, 0.055, 0.2, 0.012);
      mk(ctx, b, box, ctx.accent, 0, -0.035, 0, 0.022, 0.05, 0.012);
      mk(ctx, b, g.ring, ctx.accent, 0, -0.095, 0, 0.1, 0.1, 0.15);
      return b;
    });
    mk(ctx, L, g.cyl, IRON, 0, 0, 0, 0.025, 0.04, 0.025).rotation.x = HP;
  },

  // scales of justice on a pedestal, beams gently tipping
  waage(ctx) {
    const { THREE: T, rbox } = ctx, g = geo(T), r = {}, STONE = 0xe8e2d4;
    ctx.add(rbox, STONE, 0, 0.03, 0, 0.26, 0.06, 0.26);
    ctx.add(rbox, 0xd6cfbe, 0, 0.075, 0, 0.2, 0.03, 0.2);
    ctx.add(g.hex, STONE, 0, 0.19, 0, 0.11, 0.2, 0.11);
    ctx.add(rbox, 0xd6cfbe, 0, 0.3, 0, 0.16, 0.03, 0.16);
    ctx.add(g.cyl, GOLD, 0, 0.43, 0, 0.025, 0.24, 0.025);
    ctx.add(g.sph, GOLD, 0, 0.585, 0, 0.04, 0.04, 0.04);
    const L = ctx.live((o, t) => {
      if (!r.p) return;
      const a = 0.16 * Math.sin((t + ctx.ph) * 0.9);
      o.rotation.set(0, Q, a); r.p[0].rotation.z = -a; r.p[1].rotation.z = -a;
    });
    L.position.y = 0.54; L.rotation.y = Q;
    mk(ctx, L, ctx.box, GOLD, 0, 0, 0, 0.3, 0.018, 0.018);
    r.p = [-0.14, 0.14].map(x => {
      mk(ctx, L, g.sph, GOLD, x, 0, 0, 0.03, 0.03, 0.03);
      const p = grp(ctx, L, x, 0, 0);
      for (const s of [-1, 1]) beam(ctx, p, new T.Vector3(0, 0, 0), new T.Vector3(s * 0.045, -0.12, 0), 0.006, GOLD);
      mk(ctx, p, g.dish, GOLD, 0, -0.13, 0, 0.12, 0.03, 0.12);
      return p;
    });
  },
};
