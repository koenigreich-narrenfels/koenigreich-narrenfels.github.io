import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Tubetal Tag 24: NASA launch site and swimming pool, built so that Lotte can copy them into stadtbau/tubetal/. h = helpers of tag22-hilfe.mjs (grp, M, add, B, C, S, sign, put).
// Scale: a resident is about 0.5 high.
export function nasa(h, T) {
  const { grp, M, add, B, C, S, sign } = h, g = grp(), gl = { flatShading: false }, m = (c, o = {}) => M(c, { ...gl, ...o }), PI = Math.PI;
  const white = m(0xfbfbf7), creme = m(0xe8ebef), red = m(0xe0322a), grau = m(0xc9ced6), dunkel = m(0x5b6470), anthrazit = m(0x343a44), blau = m(0x1c3f94), gelb = m(0xffc928), stahl = m(0xb4bcc6, { metalness: 0.55, roughness: 0.35 }), licht = m(0xfff3c4, { emissive: 0xffd76a, emissiveIntensity: 0.9 });
  const glas = m(0x9fdcff, { roughness: 0.08, transparent: true, opacity: 0.42, emissive: 0x2a78b8, emissiveIntensity: 0.18 });
  // box with round corners (top view) and a soft edge; standing on y
  const rund = (w, hh, d, r, mat, x, y, z, par = g) => { const s = new T.Shape(), X = w / 2, Z = d / 2; s.moveTo(-X + r, -Z); s.lineTo(X - r, -Z); s.absarc(X - r, -Z + r, r, -PI / 2, 0); s.lineTo(X, Z - r); s.absarc(X - r, Z - r, r, 0, PI / 2); s.lineTo(-X + r, Z); s.absarc(-X + r, Z - r, r, PI / 2, PI); s.lineTo(-X, -Z + r); s.absarc(-X + r, -Z + r, r, PI, 1.5 * PI); const k = Math.min(0.02, hh / 4); return add(par, new T.ExtrudeGeometry(s, { depth: hh - 2 * k, bevelEnabled: true, bevelSize: k, bevelThickness: k, bevelOffset: -k, bevelSegments: 3, curveSegments: 14 }), mat, x, y + hh - k, z, PI / 2); };
  const rohr = (pts, r, mat, par = g) => add(par, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 10), mat, 0, 0, 0);
  const gelaender = (pts, y, par = g) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[0] - a[0], b[1] - a[1]); for (const q of [0.11, 0.2]) add(par, C(0.01, 0.01, l, 8), stahl, (a[0] + b[0]) / 2, y + q, (a[1] + b[1]) / 2, PI / 2, 0, -w).rotation.set(PI / 2, 0, -w); const n = Math.max(1, Math.round(l / 0.24)); for (let j = 0; j <= n; j++) add(par, C(0.011, 0.011, 0.2, 8), stahl, a[0] + (b[0] - a[0]) * j / n, y + 0.1, a[1] + (b[1] - a[1]) * j / n); } };
  // ---- round platform on piles, warning ring, markings, lamps, railing towards the lake
  add(g, C(3.1, 3.18, 0.16, 72), grau, 0, 0.02, 0); add(g, C(2.95, 2.95, 0.02, 72), m(0xdfe3e8), 0, 0.105, 0);
  for (let i = 0; i < 48; i += 2) { const a = i * PI / 24; add(g, B(0.28, 0.02, 0.12), gelb, Math.cos(a) * 3.0, 0.112, Math.sin(a) * 3.0, 0, PI / 2 - a, 0); }
  for (let i = 0; i < 14; i++) { const a = i * PI / 7; add(g, C(0.11, 0.11, 1.2, 16), dunkel, Math.cos(a) * 2.75, -0.62, Math.sin(a) * 2.75); }
  for (let i = 0; i < 20; i++) { const a = i * PI / 10; add(g, C(0.035, 0.045, 0.05, 12), licht, Math.cos(a) * 2.8, 0.135, Math.sin(a) * 2.8); }
  const bogen = []; for (let i = 0; i <= 26; i++) { const a = -2.55 + i * 0.098; bogen.push([Math.cos(a) * 2.9, Math.sin(a) * 2.9]); } gelaender(bogen, 0.115);
  add(g, B(1.5, 0.1, 0.8), grau, -3.55, 0.03, 0.15); for (const s of [-1, 1]) gelaender([[-4.25, 0.15 + 0.38 * s], [-2.95, 0.15 + 0.38 * s]], 0.08);   // bridge to the spit
  for (const s of [-1, 1]) add(g, B(1.3, 0.012, 0.03), gelb, -3.55, 0.088, 0.15 + 0.3 * s);
  // ---- launch table: flame pit, hold-down clamps, steps, warning stripes
  add(g, C(0.86, 1.0, 0.1, 48), dunkel, 0.9, 0.16, 0); add(g, C(0.74, 0.84, 0.1, 48), anthrazit, 0.9, 0.25, 0); add(g, new T.TorusGeometry(0.66, 0.035, 12, 56), gelb, 0.9, 0.305, 0, PI / 2);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; add(g, B(0.1, 0.26, 0.1), red, 0.9 + Math.cos(a) * 0.5, 0.4, Math.sin(a) * 0.5, 0, -a, 0); add(g, B(0.22, 0.05, 0.07), red, 0.9 + Math.cos(a) * 0.42, 0.52, Math.sin(a) * 0.42, 0, -a, 0); }
  for (let i = 0; i < 16; i++) { const a = i * PI / 8; add(g, B(0.16, 0.06, 0.02), i % 2 ? gelb : anthrazit, 0.9 + Math.sin(a) * 0.945, 0.165, Math.cos(a) * 0.945, 0, a, 0); }
  // ---- launch tower: lattice, four decks with railings, lift, arms with hoses, lightning rod
  const tx = 0.9, tz = -1.2; for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) add(g, C(0.035, 0.04, 3.7, 14), red, tx + x, 1.95, tz + z);
  for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.42; for (const s of [-0.24, 0.24]) { add(g, B(0.5, 0.035, 0.035), red, tx, y, tz + s); add(g, B(0.035, 0.035, 0.5), red, tx + s, y, tz); } if (i < 8) for (const s of [-1, 1]) { add(g, C(0.011, 0.011, 0.63, 8), white, tx, y + 0.21, tz + 0.24 * s, 0, 0, 0.85 * s); add(g, C(0.011, 0.011, 0.63, 8), white, tx + 0.24 * s, y + 0.21, tz, 0.85 * s); } }
  for (const y of [1.09, 1.93, 2.77, 3.61]) { rund(0.72, 0.04, 0.72, 0.05, stahl, tx, y, tz); gelaender([[tx - 0.34, tz + 0.34], [tx - 0.34, tz - 0.34], [tx + 0.34, tz - 0.34], [tx + 0.34, tz + 0.34]], y + 0.04); }
  const lift = rund(0.3, 0.46, 0.3, 0.05, gelb, tx, 0.3, tz); add(g, C(0.008, 0.008, 3.3, 6), anthrazit, tx, 2.0, tz);
  const arme = new T.Group(); g.add(arme); for (const y of [1.97, 2.81]) { rund(0.16, 0.05, 0.82, 0.03, gelb, tx, y, tz + 0.66, arme); for (const s of [-1, 1]) add(arme, B(0.015, 0.1, 0.8), red, tx + 0.075 * s, y + 0.08, tz + 0.66); rohr([[tx + 0.14, y - 0.3, tz + 0.22], [tx + 0.1, y - 0.48, tz + 0.55], [tx, y - 0.3, tz + (y > 2.5 ? 1.0 : 0.88)]], 0.022, anthrazit, arme); }
  add(g, C(0.012, 0.02, 0.5, 10), stahl, tx, 4.0, tz); const lampe = add(g, S(0.07), m(0xff3b30, { emissive: 0xff2010, emissiveIntensity: 1 }), tx, 4.27, tz);
  // ---- control centre: two storeys, rounded; glazed front with desks, screens and chairs inside
  const bx = -1.3, bz = -0.75, zf = bz + 0.62; rund(2.14, 0.08, 1.5, 0.2, grau, bx, 0.11, bz); rund(2.0, 0.1, 1.3, 0.22, blau, bx, 0.19, bz);
  rund(1.98, 0.66, 0.5, 0.2, white, bx, 0.29, bz - 0.38); for (const s of [-1, 1]) rund(0.24, 0.66, 1.24, 0.1, white, bx + 0.87 * s, 0.29, bz); add(g, B(1.6, 0.02, 1.0), m(0x8b97a8), bx, 0.3, bz + 0.1);
  add(g, B(1.52, 0.6, 0.02), glas, bx, 0.6, zf - 0.06).castShadow = false; for (let i = 0; i <= 5; i++) add(g, B(0.025, 0.62, 0.04), white, bx - 0.76 + i * 0.304, 0.6, zf - 0.05); add(g, B(1.54, 0.025, 0.04), white, bx, 0.72, zf - 0.05);
  const bild = (c0, c1) => m(c0, { emissive: c1, emissiveIntensity: 0.8 }), schirme = []; add(g, B(1.3, 0.34, 0.03), anthrazit, bx, 0.72, bz - 0.11); for (let i = 0; i < 3; i++) schirme.push(add(g, B(0.38, 0.27, 0.01), bild([0x2b7fd0, 0x28b06a, 0xe8a020][i], [0x1b6fc8, 0x1a9a55, 0xd08a10][i]), bx - 0.42 + 0.42 * i, 0.72, bz - 0.09));
  for (const x of [-0.45, 0, 0.45]) { rund(0.34, 0.16, 0.16, 0.04, creme, bx + x, 0.31, bz + 0.2); add(g, B(0.2, 0.13, 0.015), bild(0x62d0ff, 0x2aa0e8), bx + x, 0.54, bz + 0.18, -0.2); add(g, C(0.06, 0.06, 0.03, 16), red, bx + x, 0.42, bz + 0.38); add(g, C(0.012, 0.012, 0.12, 8), stahl, bx + x, 0.36, bz + 0.38); }
  // door with canopy, steps, handrail (left end of the front)
  const dx = bx + 1.02; rund(0.05, 0.56, 0.36, 0.02, blau, dx, 0.22, bz + 0.15); add(g, B(0.02, 0.4, 0.24), glas, dx + 0.035, 0.53, bz + 0.15); add(g, S(0.018), gelb, dx + 0.045, 0.48, bz + 0.03); rund(0.3, 0.035, 0.5, 0.05, red, dx + 0.12, 0.83, bz + 0.15); rund(0.2, 0.05, 0.44, 0.04, creme, dx + 0.14, 0.11, bz + 0.15);
  // floor slab with lamps, upper storey set back, band of portholes, balcony
  rund(2.16, 0.07, 1.42, 0.24, blau, bx, 0.95, bz); rund(2.18, 0.025, 1.44, 0.24, red, bx, 0.975, bz); for (let i = 0; i < 7; i++) add(g, C(0.03, 0.03, 0.012, 14), licht, bx - 0.78 + i * 0.26, 0.945, zf + 0.02);
  rund(1.5, 0.52, 0.95, 0.26, white, bx - 0.14, 1.02, bz - 0.14); for (let i = 0; i < 4; i++) { const x = bx - 0.62 + i * 0.32; add(g, new T.TorusGeometry(0.1, 0.022, 12, 32), stahl, x, 1.27, bz + 0.345); add(g, new T.CircleGeometry(0.098, 32), m(0x8fd4ff, { roughness: 0.1, emissive: 0x2a78b8, emissiveIntensity: 0.4 }), x, 1.27, bz + 0.348); }
  gelaender([[bx - 0.98, zf + 0.02], [bx + 0.98, zf + 0.02], [bx + 1.0, bz - 0.55]], 1.02); rund(1.58, 0.06, 1.03, 0.28, blau, bx - 0.14, 1.54, bz - 0.14);
  // observatory dome with slit and telescope
  add(g, C(0.37, 0.4, 0.22, 48), creme, bx - 0.52, 1.7, bz - 0.1); const kuppel = new T.Group(); kuppel.position.set(bx - 0.52, 1.81, bz - 0.1); g.add(kuppel); add(kuppel, new T.SphereGeometry(0.36, 48, 24, 0.24, 2 * PI - 0.48, 0, PI / 2), m(0xf4f6f8, { side: T.DoubleSide }), 0, 0, 0); for (const a of [0.24, -0.24]) add(kuppel, new T.TorusGeometry(0.362, 0.014, 8, 30, PI / 2), blau, 0, 0, 0, 0, a + PI, 0).scale.x = -1; add(kuppel, C(0.06, 0.08, 0.5, 24), anthrazit, -0.16, 0.17, 0, 0, 0, 0.95); add(kuppel, C(0.085, 0.085, 0.05, 24), gelb, -0.36, 0.315, 0, 0, 0, 0.95);
  // roof: dish on a mount, ventilation, aerials, pipes; big letters on a frame
  const schuessel = new T.Group(); schuessel.position.set(bx + 0.34, 1.75, bz - 0.3); g.add(schuessel); add(schuessel, C(0.06, 0.09, 0.14, 20), dunkel, 0, 0.07, 0); add(schuessel, B(0.05, 0.2, 0.05), dunkel, 0, 0.2, 0); { const t = new T.Group(); t.position.set(0, 0.34, 0.02); t.rotation.x = 0.95; schuessel.add(t); add(t, new T.LatheGeometry([[0, 0], [0.12, 0.02], [0.22, 0.065], [0.31, 0.14]].map(p => new T.Vector2(...p)), 44), m(0xf4f6f8, { side: T.DoubleSide }), 0, 0, 0); add(t, new T.TorusGeometry(0.31, 0.012, 8, 44), red, 0, 0.14, 0, PI / 2); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; rohr([[Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28], [Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12], [0, 0.28, 0]], 0.008, stahl, t); } add(t, S(0.03), red, 0, 0.28, 0); }
  for (const x of [0.05, -0.12]) { rund(0.13, 0.1, 0.2, 0.02, creme, bx + x, 1.6, bz - 0.42); for (let i = 0; i < 3; i++) add(g, B(0.1, 0.008, 0.01), dunkel, bx + x, 1.63 + i * 0.022, bz - 0.315); }
  for (const [x, l] of [[0.5, 0.7], [0.42, 0.5]]) { add(g, C(0.006, 0.01, l, 8), stahl, bx + x, 1.6 + l / 2, bz - 0.5); add(g, S(0.018), red, bx + x, 1.6 + l, bz - 0.5); }
  for (const s of [-0.42, 0.42]) add(g, C(0.016, 0.016, 0.5, 10), stahl, bx + 0.3 + s, 1.6, bz + 0.33); rund(1.1, 0.4, 0.06, 0.025, blau, bx + 0.3, 1.64, bz + 0.36); sign(g, 1.04, 0.36, bx + 0.3, 1.84, bz + 0.396, 'NASA', '#1c3f94', '#ffffff'); rund(1.5, 0.17, 0.02, 0.008, blau, bx, 1.05, zf + 0.05); sign(g, 1.48, 0.15, bx, 1.135, zf + 0.066, 'AUSSENSTELLE TUBETAL', '#1c3f94', '#ffd23f');
  // ---- tank farm with pipes to the launch table, floodlights, countdown board, crates, barrier, flag
  for (const [x, z] of [[2.05, -1.35], [2.45, -0.62]]) { add(g, S(0.34), white, x, 0.68, z); add(g, new T.TorusGeometry(0.342, 0.018, 10, 44), blau, x, 0.68, z, PI / 2); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.6; add(g, C(0.018, 0.018, 0.5, 10), stahl, x + Math.cos(a) * 0.27, 0.34, z + Math.sin(a) * 0.27); } add(g, C(0.03, 0.03, 0.1, 12), red, x, 1.05, z); rohr([[x, 0.36, z], [x - 0.1, 0.16, z + 0.05], [(x + 1.7) / 2, 0.15, z / 2 - 0.1], [1.65, 0.2, -0.25]], 0.035, stahl); }
  for (const [x, z, y] of [[-0.1, -2.1], [2.2, 1.55]]) { add(g, C(0.022, 0.03, 1.3, 12), dunkel, x, 0.75, z); const t = new T.Group(); t.position.set(x, 1.42, z); t.rotation.set(-0.15, Math.atan2(0.9 - x, -z), 0); g.add(t); rund(0.44, 0.24, 0.05, 0.02, anthrazit, 0, -0.12, 0, t); for (const q of [-0.13, 0, 0.13]) for (const w of [-0.05, 0.06]) add(t, C(0.04, 0.04, 0.02, 16), licht, q, w, 0.035, PI / 2); }
  for (const s of [-0.24, 0.24]) add(g, C(0.016, 0.016, 0.5, 10), stahl, -0.35 + s, 0.34, 0.95); rund(0.66, 0.28, 0.06, 0.025, anthrazit, -0.35, 0.5, 0.95); sign(g, 0.6, 0.22, -0.35, 0.64, 0.986, '00:10', '#15181d', '#ff5a30');
  for (const [x, y, z, r, c] of [[-2.35, 0.11, 0.75, 0.2, 0xb07a45], [-2.08, 0.11, 0.82, -0.1, 0xb07a45], [-2.2, 0.33, 0.78, 0.4, 0xc08a52]]) { const k = rund(0.22, 0.21, 0.22, 0.02, m(c), x, y, z); add(g, B(0.235, 0.03, 0.235), gelb, x, y + 0.105, z); }
  for (const x of [1.95, 2.13]) { add(g, C(0.075, 0.075, 0.22, 22), red, x, 0.22, 0.95); for (const y of [0.16, 0.28]) add(g, new T.TorusGeometry(0.076, 0.008, 8, 24), white, x, y, 0.95, PI / 2); }
  add(g, C(0.018, 0.025, 1.6, 12), stahl, -2.5, 0.9, 0.6); add(g, S(0.035), gelb, -2.5, 1.72, 0.6); add(g, B(0.56, 0.32, 0.02), gelb, -2.21, 1.5, 0.6); sign(g, 0.54, 0.3, -2.21, 1.5, 0.615, 'TUBETAL', '#ffd23f', '#3a2413');
  const r = rakete(h, T); g.add(r.g); r.g.position.set(0.9, 0.3, 0);
  return { g, rakete: r.g, flamme: r.flamme, luke: r.luke, arme, lampe, lift, start: [0.9, 0.3, 0], update: t => { lampe.material.emissiveIntensity = 0.3 + 1.2 * (Math.sin(t * 4) > 0); schuessel.rotation.y = 0.5 * Math.sin(t * 0.4); kuppel.rotation.y = -1.57 + 0.4 * Math.sin(t * 0.25); schirme.forEach((o, i) => { o.material.emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 3 + i * 2); }); } };
}
// rocket 2.7 high with a round window, cow spots and three fins; the cow looks out (an animal is put behind the window by the film)
export function rakete(h, T) {
  const { M, add, C, S, sign } = h, g = new T.Group(), gl = { flatShading: false, roughness: 0.45 }, white = M(0xfdfdfa, gl), red = M(0xe0322a, gl), black = M(0x2b2b30, gl);
  const profil = [[0.0, 2.7], [0.07, 2.6], [0.18, 2.36], [0.28, 2.05], [0.34, 1.7], [0.36, 1.25], [0.34, 0.7], [0.27, 0.28], [0.24, 0.2]].reverse().map(p => new T.Vector2(...p)); add(g, new T.LatheGeometry(new T.SplineCurve(profil).getPoints(48), 56), white, 0, 0, 0);
  const spitze = [[0.0, 2.72], [0.07, 2.62], [0.19, 2.36], [0.29, 2.06]].reverse().map(p => new T.Vector2(...p)); add(g, new T.LatheGeometry(new T.SplineCurve(spitze).getPoints(24), 56), red, 0, 0.005, 0);
  add(g, C(0.368, 0.368, 0.1, 56), red, 0, 1.2, 0); add(g, C(0.2, 0.3, 0.2, 40), black, 0, 0.12, 0);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 6, f = new T.Shape(); f.moveTo(0, 0.95); f.quadraticCurveTo(0.42, 0.7, 0.45, 0); f.lineTo(0.3, 0.02); f.quadraticCurveTo(0.2, 0.3, 0, 0.3); const m = add(g, new T.ExtrudeGeometry(f, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 20 }), red, Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28); m.rotation.y = -a; }
  const ring = add(g, new T.TorusGeometry(0.19, 0.04, 14, 40), red, 0, 1.72, 0.335), scheibe = add(g, new T.CircleGeometry(0.18, 40), M(0x9fdcff, { ...gl, emissive: 0x3a90d0, emissiveIntensity: 0.3 }), 0, 1.72, 0.345); ring.rotation.x = scheibe.rotation.x = -0.1;
  for (const [a, y, s] of [[0.95, 0.75, 0.13], [-0.8, 0.6, 0.11], [1.9, 1.5, 0.12], [-1.7, 1.55, 0.14], [2.9, 0.9, 0.15]]) { const o = add(g, S(s), black, Math.sin(a) * 0.31, y, Math.cos(a) * 0.31); o.scale.set(1, 1.2, 1); o.rotation.y = a; o.scale.z = 0.45; }
  // round hatch in front, hinge on the left: luke.rotation.y = -1.9 is open
  add(g, new T.TorusGeometry(0.25, 0.035, 14, 44), red, 0, 0.72, 0.325); add(g, new T.CircleGeometry(0.245, 40), black, 0, 0.72, 0.335); const luke = new T.Group(); luke.position.set(-0.25, 0.72, 0.345); g.add(luke); add(luke, C(0.24, 0.24, 0.035, 44), white, 0.25, 0, 0.01, Math.PI / 2); add(luke, new T.TorusGeometry(0.07, 0.014, 10, 28), red, 0.25, 0, 0.045); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; add(luke, S(0.013), M(0xb4bcc6, gl), 0.25 + Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03); }
  const flamme = new T.Group(); g.add(flamme); flamme.visible = false; for (const [r, l, c] of [[0.26, 1.3, 0xff7a1a], [0.17, 0.95, 0xffc928], [0.09, 0.6, 0xfff6d0]]) { const o = add(flamme, new T.ConeGeometry(r, l, 28), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 }), 0, 0.05 - l / 2, 0, Math.PI); o.castShadow = false; }
  return { g, flamme, scheibe, luke };
}
// swimming pool in the crater: water where the hole was, tiles, slide, springboard, ladder, umbrella, sign
export function bad(h, T) {
  const { grp, M, add, B, C, S, sign } = h, g = grp(), gl = { flatShading: false }, flach = -Math.PI / 2, white = M(0xfafcff, gl), blau = M(0x2f8fe0, gl), red = M(0xe0322a, gl), gelb = M(0xffc928, gl), holz = M(0xb07a45, gl);
  add(g, new T.RingGeometry(0.84, 1.3, 64), M(0xe9dcc0, gl), 0, 0.03, 0, flach); add(g, new T.TorusGeometry(0.88, 0.09, 14, 64), white, 0, 0.06, 0, Math.PI / 2);
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; add(g, B(0.12, 0.03, 0.1), i % 2 ? blau : white, Math.cos(a) * 0.88, 0.145, Math.sin(a) * 0.88, 0, Math.PI / 2 - a, 0); }
  add(g, new T.CircleGeometry(0.83, 56), new T.MeshStandardMaterial({ color: 0x4cc4f2, roughness: 0.1, metalness: 0.1, emissive: 0x1d7fb8, emissiveIntensity: 0.3 }), 0, 0.085, 0, flach);
  const wellen = [0, 1, 2].map(() => { const o = add(g, new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.6 }), 0, 0.092, 0, flach); o.castShadow = false; return o; });
  for (const s of [-1, 1]) add(g, C(0.02, 0.02, 1.15, 10), M(0xaab0b8, gl), -1.12 + 0.11 * s, 0.6, -0.6);   // slide: ladder, platform, curved chute into the water
  for (let i = 0; i < 5; i++) add(g, B(0.24, 0.025, 0.05), white, -1.12, 0.2 + i * 0.2, -0.6); add(g, B(0.34, 0.04, 0.34), red, -1.12, 1.12, -0.44);
  const kurve = new T.CatmullRomCurve3([[-1.12, 1.14, -0.3], [-1.05, 0.92, 0.0], [-0.86, 0.6, 0.18], [-0.6, 0.34, 0.16], [-0.35, 0.2, 0.05]].map(p => new T.Vector3(...p))), rinne = new T.Shape(); for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; rinne[i ? 'lineTo' : 'moveTo'](-0.16 * Math.sin(a) + 0.08, 0.16 * Math.cos(a)); } for (let i = 14; i >= 0; i--) { const a = Math.PI * i / 14; rinne.lineTo(-0.13 * Math.sin(a) + 0.08, 0.13 * Math.cos(a)); }
  { const n = 44, k = 16, pos = [], idx = [], up = new T.Vector3(0, 1, 0);   // open half pipe, so that the rider is seen
    for (let i = 0; i <= n; i++) { const q = kurve.getPoint(i / n), t = kurve.getTangent(i / n), s = new T.Vector3().crossVectors(t, up).normalize(), u = new T.Vector3().crossVectors(s, t).normalize(); for (let j = 0; j <= k; j++) { const a = Math.PI * (1.03 + 0.94 * j / k), w = q.clone().addScaledVector(s, 0.17 * Math.cos(a)).addScaledVector(u, 0.1 + 0.15 * Math.sin(a)); pos.push(w.x, w.y, w.z); if (i < n && j < k) { const b = i * (k + 1) + j; idx.push(b, b + 1, b + k + 1, b + 1, b + k + 2, b + k + 1); } } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const halb = red.clone(); halb.side = T.DoubleSide; add(g, geo, halb, 0, 0, 0); }
  add(g, B(0.3, 0.32, 0.3), holz, 1.12, 0.2, 0.2); add(g, B(0.75, 0.035, 0.2), white, 0.86, 0.385, 0.2); add(g, B(0.76, 0.01, 0.06), blau, 0.86, 0.405, 0.2);
  add(g, C(0.02, 0.02, 0.9, 10), white, 0.75, 0.45, -0.98); const schirm = add(g, new T.ConeGeometry(0.46, 0.22, 10), red, 0.75, 0.95, -0.98); schirm.castShadow = true; add(g, S(0.035), gelb, 0.75, 1.08, -0.98); add(g, B(0.24, 0.06, 0.55), gelb, 0.98, 0.14, -0.85);
  for (const s of [-1, 1]) add(g, C(0.025, 0.025, 1.0, 10), holz, 0.55 * s, 0.5, -1.25); add(g, B(1.4, 0.34, 0.05), blau, 0, 0.98, -1.25); sign(g, 1.4, 0.34, 0, 0.98, -1.22, 'SCHWIMMBAD', '#2f8fe0', '#ffffff');
  const reifen = add(g, new T.TorusGeometry(0.13, 0.05, 14, 32), gelb, 0.25, 0.11, 0.35, Math.PI / 2);
  return { g, beweglich: [...wellen, reifen], update: t => { wellen.forEach((o, i) => { const u = (t / 3 + i / 3) % 1; o.scale.setScalar(0.06 + 0.72 * u); o.material.opacity = 0.5 * (1 - u); }); reifen.position.set(0.3 * Math.cos(t * 0.4), 0.11 + 0.01 * Math.sin(t * 2), 0.35 + 0.15 * Math.sin(t * 0.4)); } };
}
// live page: the direct, unmoved meshes of a building become one mesh per material look, so a phone draws a few objects instead of hundreds.
// Groups (dish, dome) stay as they are; fest = meshes that the update moves, materials that it changes are kept apart.
export function buendeln(T, g, fest = []) {
  const toepfe = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh || fest.includes(o) || o.material.map || o.material.transparent || o.material.emissiveIntensity !== 1 || o.material.emissive?.getHex()) continue;
    const m = o.material, key = [m.type, m.flatShading, m.roughness, m.metalness, m.side, o.castShadow].join('|');
    o.updateMatrix(); const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix), n = geo.attributes.position.count, col = new Float32Array(n * 3);
    for (const a of Object.keys(geo.attributes)) if (a !== 'position' && a !== 'normal') geo.deleteAttribute(a);
    for (let i = 0; i < n; i++) m.color.toArray(col, i * 3); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    if (!toepfe.has(key)) toepfe.set(key, { m, geos: [], schatten: o.castShadow }); toepfe.get(key).geos.push(geo); g.remove(o);
  }
  for (const { m, geos, schatten } of toepfe.values()) { const mat = m.clone(); mat.color.set(0xffffff); mat.vertexColors = true; const o = new T.Mesh(mergeGeometries(geos), mat); o.castShadow = schatten; o.receiveShadow = true; g.add(o); }
}
