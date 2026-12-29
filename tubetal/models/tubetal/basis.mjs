// Low-poly building kit of the package "tubetal". A pen (Stift) draws into one group; fertig() merges the plain parts of every group into one mesh.
// Units: scene units (a person is about 0.5 to 0.65 high), y up, ground y = 0, front +z.
export const TAU = Math.PI * 2, PI = Math.PI, HP = Math.PI / 2;
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const glatt = (a, b, x) => { const k = klemm((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const misch = (a, b, k) => a + (b - a) * k;
export const bruch = x => x - Math.floor(x);
export const huegel = (a, b, c, d, x) => glatt(a, b, x) * (1 - glatt(c, d, x));   // rises a..b, falls c..d

// Town colours, taken from Engine/live/quelle (index.html, deko-a.mjs, deko-b.mjs)
export const F = { ROT: 0xd8433b, FEUER: 0xd8302a, BLAU: 0x2f5fa8, HELLBLAU: 0x9fd3e6, GELB: 0xf2c12e, ORANGE: 0xf28c28, GRUEN: 0x4f9d4f, TANNE: 0x4f7a3a, WEISS: 0xf4f1ea, CREME: 0xf0dcb0, GRAU: 0x8d949b, STAHL: 0x9aa2ab, EISEN: 0x3a3f47,
  DUNKEL: 0x2b2b33, SCHWARZ: 0x1a1a1a, GLAS: 0x1e2a3a, HOLZ: 0x8a5a36, HELLHOLZ: 0xc9a26b, BRETT: 0xb7834c, DACH: 0x8a3b2e, ZIEGEL: 0xa8523c, STEIN: 0xcfc6b4, SOCKEL: 0xb9afa0, GOLD: 0xd4a83a, ROSA: 0xf6a9c7, HAUT: 0xf1c27d, LICHT: 0xfff0b8, WASSER: 0x6fb3d8, WIESE: 0x7fae5a };

class Stift {
  constructor(k, g) { this.k = k; this.g = g; }
  m(geo, c, x = 0, y = 0, z = 0, rot) {
    const m = new this.k.T.Mesh(geo, typeof c === 'number' ? this.k.mat(c) : c); m.position.set(x, y, z); if (rot) m.rotation.set(...rot);
    m.castShadow = m.receiveShadow = true; this.g.add(m); return m;
  }
  kiste(c, x, y, z, w, h, d, rot) { return this.m(new this.k.T.BoxGeometry(w, h, d), c, x, y, z, rot); }                                        // sharp box
  rb(c, x, y, z, w, h, d, rot, r = Math.min(w, h, d) * .16) { return this.m(this.k.kante(w, h, d, r), c, x, y, z, rot); }                       // box with bevelled edges
  cyl(c, x, y, z, r1, r2, h, n = 12, rot) { return this.m(new this.k.T.CylinderGeometry(r1, r2, h, n), c, x, y, z, rot); }
  ku(c, x, y, z, rx, ry = rx, rz = rx, rot, det = 2) { const m = this.m(new this.k.T.IcosahedronGeometry(1, det), c, x, y, z, rot); m.scale.set(rx, ry, rz); return m; }
  ke(c, x, y, z, r, h, n = 10, rot) { return this.m(new this.k.T.ConeGeometry(r, h, n), c, x, y, z, rot); }
  ring(c, x, y, z, R, r, rot, bogen = TAU, n = 18) { return this.m(new this.k.T.TorusGeometry(R, r, 6, n, bogen), c, x, y, z, rot); }
  form(pts, tiefe, kante = 0) { const T = this.k.T, s = new T.Shape(pts.map(p => new T.Vector2(...p))); const g = new T.ExtrudeGeometry(s, { depth: tiefe - 2 * kante, bevelEnabled: kante > 0, bevelThickness: kante, bevelSize: kante, bevelOffset: -kante, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -tiefe / 2 + kante); return g; }
  prof(c, pts, x, breite, kante = 0) { const g = this.form(pts, breite, kante); g.rotateY(-HP); return this.m(g, c, x, 0, 0); }                 // side view [z, y], pulled along x
  platte(c, pts, x, y, z, tiefe, rot, kante = 0) { return this.m(this.form(pts, tiefe, kante), c, x, y, z, rot); }                               // front view [x, y], pulled along z
  stab(c, a, b, r = .012, n = 6) { const T = this.k.T, p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), m = this.m(new T.CylinderGeometry(r, r, d.length(), n), c); m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
  zug(c, pts, r = .012, n = 6) { for (let i = 1; i < pts.length; i++) this.stab(c, pts[i - 1], pts[i], r, n); }
  rad(c, x, y, z, r, breite, felge = 0xc9ccd2, n = 16) {   // rolling wheel, axle along x; k.roll(weg) turns all of them
    const s = this.sub(x, y, z); s.cyl(c, 0, 0, 0, r, r, breite, n, [0, 0, HP]); s.cyl(felge, 0, 0, 0, r * .58, r * .58, breite + .008, 10, [0, 0, HP]); s.cyl(F.EISEN, 0, 0, 0, r * .2, r * .2, breite + .02, 8, [0, 0, HP]);
    for (let i = 0; i < 5; i++) s.cyl(F.EISEN, 0, Math.cos(i * TAU / 5) * r * .38, Math.sin(i * TAU / 5) * r * .38, r * .08, r * .08, breite + .014, 5, [0, 0, HP]);
    this.k.raeder.push({ g: s.g, r }); return s;
  }
  schild(text, x, y, z, w, h, { bg = '#ffffff', fg = '#1a1a1a', rahmen = true, leucht = .35, rot, tiefe = .03, beide = false, font = .62 } = {}) {   // same sign board as on the town page
    const T = this.k.T, c = document.createElement('canvas'); c.width = 512; c.height = Math.max(16, Math.round(512 * h / w)); const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    if (rahmen) { const l = Math.min(10, c.height * .05); g.strokeStyle = fg; g.lineWidth = l; g.strokeRect(l * 1.2, l * 1.2, c.width - l * 2.4, c.height - l * 2.4); }
    const zeilen = String(text).split('\n'); let f = c.height * font / zeilen.length; const setze = () => g.font = `bold ${f}px system-ui, "Segoe UI Emoji"`; setze();
    while (f > 8 && Math.max(...zeilen.map(t => g.measureText(t).width)) > c.width * .88) { f -= 2; setze(); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; zeilen.forEach((t, i) => g.fillText(t, c.width / 2, c.height / 2 + (i - (zeilen.length - 1) / 2) * f * 1.15 + f * .05));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const face = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: leucht, roughness: .8 }), side = this.k.mat(new T.Color(bg).getHex());
    return this.m(new T.BoxGeometry(w, h, tiefe), [side, side, side, side, face, beide ? face : side], x, y, z, rot);
  }
  sub(x = 0, y = 0, z = 0, rot, name) { const g = new this.k.T.Group(); g.position.set(x, y, z); if (rot) g.rotation.set(...rot); if (name) { g.name = name; this.k.teile[name] = g; } this.g.add(g); return new Stift(this.k, g); }
}

export function kit(ctx, o = {}) {
  const T = ctx.THREE, root = new T.Group(), mats = new Map();
  const k = { T, ctx, o, root, raeder: [], teile: {}, S: g => new Stift(k, g),
    mat(c) { if (!mats.has(c)) { const m = new T.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true }); m.userData.glatt = true; mats.set(c, m); } return mats.get(c); },
    leucht: (c, i = .9) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, flatShading: true, roughness: .6 }),       // own material, may be animated
    glas: (c = 0x9fc7d6, a = .45) => new T.MeshStandardMaterial({ color: c, roughness: .2, transparent: true, opacity: a, depthWrite: false }),
    kante(w, h, d, r) {   // bevelled box: 6 faces, 12 edges, 8 corners
      const X = [w / 2, h / 2, d / 2], v = [], ecke = (s, a) => s.map((q, i) => q * (X[i] - (i === a ? 0 : r)));   // corner s, lying on the face of axis a
      const push = (...p) => { const [a, b, c] = p, u = b.map((q, i) => q - a[i]), w2 = c.map((q, i) => q - a[i]), n = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]], m = a.map((q, i) => p.reduce((s, x) => s + x[i], 0));
        if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) p.reverse(); for (let i = 2; i < p.length; i++) v.push(...p[0], ...p[i - 1], ...p[i]); };
      const S = [-1, 1];
      for (let a = 0; a < 3; a++) for (const s of S) { const b = (a + 1) % 3, c = (a + 2) % 3, e = (p, q) => { const t = []; t[a] = s; t[b] = p; t[c] = q; return ecke(t, a); }; push(e(-1, -1), e(1, -1), e(1, 1), e(-1, 1)); }
      for (let a = 0; a < 3; a++) for (const p of S) for (const q of S) { const b = (a + 1) % 3, c = (a + 2) % 3, e = (s, f) => { const t = []; t[a] = s; t[b] = p; t[c] = q; return ecke(t, f); }; push(e(-1, b), e(1, b), e(1, c), e(-1, c)); }
      for (const x of S) for (const y of S) for (const z of S) push(ecke([x, y, z], 0), ecke([x, y, z], 1), ecke([x, y, z], 2));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
    },
    roll(weg) { for (const r of k.raeder) r.g.rotation.x = weg / r.r; },
    fertig() {   // one mesh per group for all plain colours
      const C = new T.Color(), alle = []; root.traverse(g => alle.push(g));
      for (const g of alle) { const teil = g.children.filter(m => m.isMesh && m.material.userData?.glatt && !m.userData.einzeln); if (!teil.length) continue;
        const P = [], N = [], K = [];
        for (const m of teil) { m.updateMatrix(); let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrix); if (m.matrix.determinant() < 0) { const a = q.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) { const x = a[i + j]; a[i + j] = a[i + 3 + j]; a[i + 3 + j] = x; } }
          q.computeVertexNormals(); C.copy(m.material.color); const a = q.attributes.position.array; for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(q.attributes.normal.array[i]); } for (let i = 0; i < a.length; i += 3) K.push(C.r, C.g, C.b);
          g.remove(m); m.geometry.dispose(); q.dispose(); }
        const geo = new T.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', K]]) geo.setAttribute(n, new T.Float32BufferAttribute(a, 3));
        const m = new T.Mesh(geo, k.haupt ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true })); m.castShadow = m.receiveShadow = true; g.add(m); }
    },
    weg() { root.traverse(m => { if (!m.isMesh && !m.isPoints && !m.isLine) return; m.geometry.dispose(); for (const q of [].concat(m.material)) { q.map?.dispose(); q.dispose(); } }); mats.forEach(m => m.dispose()); },
  };
  k.p = new Stift(k, root); return k;
}

// bau(k, o) draws with k.p and returns update(t). opts for all: groesse (scale), farbe.
// hand: figure from film.figur() = the part sits in its right hand (same places as kern/index.mjs); griff: [x, y, z] turns it there.
const inHand = (object, f, griff = [0, 0, 0]) => { object.position.set(...(f.antenna && !f.bewohner ? [0, -110, 47] : f.hammer ? [0, -187, 68] : [6, -133, 55])); object.scale.setScalar(1 / f.root.scale.x); object.rotation.set(...griff); f.arms[1].add(object); };
export const item = (id, name, kind, tags, dur, bau, { loop = true, std = {} } = {}) => ({ id: 'tubetal.' + id, name, kind, town: 'tubetal', tags: ['tubetal', ...tags], dur, loop, endlos: loop,
  make(ctx, opts = {}) {
    const o = { ...std, ...opts }, k = kit(ctx, o), object = new ctx.THREE.Group(); object.name = 'tubetal.' + id; object.add(k.root); k.root.scale.setScalar(o.groesse ?? 1);
    const up = bau(k, o); k.fertig(); up?.(0); if (o.hand?.f) inHand(object, o.hand.f, o.griff);
    return { object, teile: k.teile, update(t) { up?.(t); }, dispose() { object.removeFromParent(); k.weg(); } };
  } });
