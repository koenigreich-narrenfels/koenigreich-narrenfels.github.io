// Direktor Moder in the faceted style of the other rulers (rulers.mjs): red tailcoat, striped waistcoat, twirled moustache, half a hotel star.
// Units of the rulers: feet on y = 0, front +z. zeichneModer() fills joint groups and is used twice: here for the live pages (baueModer)
// and, as an identical copy Filmbibliothek/figuren/moder.mjs, for the films.
export const MODER = { huefte: 160, schulter: 314, kopf: 392, ax: 84, wade: 70.5 };
const ROT = 0xb3262a, DUNKELROT = 0x7c161d, GOLD = 0xe6a638, EISEN = 0x80858b, GELB = 0xe0aa35, GELB2 = 0xb97f22, LILA = 0x5a2f8f, WEISS = 0xf7f1e4, HOSE = 0x27222b, SCHUH = 0x17141a, HAAR = 0x3f2616, HAAR2 = 0x5a3820, GRAU = 0xa59b92, HAUT = 0xf0c6a0;
const RUMPF = [[146, 78, 62], [188, 96, 78], [226, 100, 82], [266, 93, 74], [298, 80, 58], [320, 50, 42]], grad = Math.PI / 180;   // body outline: height, half width, half depth

export function zeichneModer(T, w, g) {
  const { huefte: H, schulter: S, wade: W } = MODER, { box, dode: oval, ring, rod, path, mesh } = w;
  // point on the body outline at height y and angle a (0 = front, + = figure's left), d = distance above the cloth
  const auf = (y, a, d = 0) => { let i = 1; while (i < RUMPF.length - 1 && RUMPF[i][0] < y) i++; const p = RUMPF[i - 1], q = RUMPF[i], f = Math.max(-.6, Math.min(1, (y - p[0]) / (q[0] - p[0]))), x = p[1] + (q[1] - p[1]) * f + d, z = p[2] + (q[2] - p[2]) * f + d; return [Math.sin(a * grad) * x, y, Math.cos(a * grad) * z]; };
  // piece of cloth over the body: rows [y, angle from, angle to, distance]; innen = seen from inside
  const stoff = (c, reihen, n = 6, innen = false) => { const v = []; for (let r = 1; r < reihen.length; r++) for (let i = 0; i < n; i++) { const P = (q, k) => auf(q[0], q[1] + (q[2] - q[1]) * k / n, q[3]), A = P(reihen[r - 1], i), B = P(reihen[r - 1], i + 1), C = P(reihen[r], i), D = P(reihen[r], i + 1); v.push(...(innen ? [A, C, B, B, C, D] : [A, B, C, B, D, C]).flat()); } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); return mesh(geo, c, 0, 0, 0); };
  const knopf = (y, a, d, r = 5, c = GOLD) => { const p = auf(y, a, d), q = auf(y, a, d + 4); rod(c, p, q, r, r * .7, 8); }, rumpf = new T.Group(); rumpf.position.y = -H; g.rumpf.add(rumpf); w.at(rumpf);
  // trousers, waistcoat (stripes), shirt, bow tie
  ring(HOSE, 152, 80, 66, 40, .8);
  for (let i = 0; i < 16; i++) stoff(i % 2 ? GELB2 : GELB, [[150, -56 + i * 7, -49 + i * 7, 2], ...RUMPF.slice(1, 5).map(r => [r[0], -56 + i * 7, -49 + i * 7, 2])], 1);
  for (const s of [-1, 1]) { path(GELB2, [...auf(150, s * 30, 4), 3.5], [...auf(140, s * 11, 4), 3.5], [...auf(151, 0, 4), 3.5]); stoff(GELB, s < 0 ? [[139, -14, -9, 2], [152, -42, 0, 2]] : [[139, 9, 14, 2], [152, 0, 42, 2]], 3); }
  stoff(WEISS, [[262, -2, 2, 4], [296, -17, 17, 4], [318, -34, 34, 3]], 4); for (const y of [282, 297]) knopf(y, 0, 4, 2.6, 0x3a2a5a);
  for (const y of [170, 193, 216, 239, 258]) knopf(y, 0, 3, 5.5); for (const s of [-1, 1]) { stoff(WEISS, s < 0 ? [[312, -46, -6, 5], [336, -52, -14, -3]] : [[312, 6, 46, 5], [336, 14, 52, -3]], 3); oval(LILA, s * 19, 310, 55, 17, 12, 8).rotation.z = s * .25; oval(0x7d4cc0, s * 24, 314, 60, 8, 4, 4).rotation.z = s * .35; }
  oval(GOLD, 0, 310, 59, 7, 8, 6); ring(HAUT, 333, 34, 38, 46);
  // tailcoat, open in front, with lapels, golden edge and two tails
  const auf0 = { 146: 50, 188: 40, 226: 33, 266: 27, 298: 27, 320: 34 }, mantel = (y, d) => [y, auf0[y], 360 - auf0[y], d];
  stoff(ROT, RUMPF.slice(1).map(r => mantel(r[0], 8)), 18); stoff(ROT, [[168, 56, 304, 9], mantel(188, 8)], 18);
  stoff(DUNKELROT, [[314, 50, 310, 3], [334, 62, 298, -6], [344, 62, 298, -2]], 12); stoff(DUNKELROT, [[314, 50, 310, -2], [344, 62, 298, -7]], 12, true); path(GOLD, ...Array.from({ length: 13 }, (_, i) => [...auf(344, 62 + i * 236 / 12, -4), 3]));
  for (const s of [-1, 1]) {
    const k = q => s > 0 ? q : q.map(([y, a, b, d]) => [y, -b, -a, d]);
    stoff(DUNKELROT, k([[214, 32, 36, 11], [262, 25, 52, 12], [272, 25, 62, 13], [276, 25, 48, 13], [316, 30, 56, 12]]), 3);
    path(GOLD, ...[[168, 57], [188, 41], [214, 34], [240, 29]].map(([y, a]) => [...auf(y, s * a, 9), 2.6]), [...auf(262, s * 51, 13), 2.4], [...auf(272, s * 61, 14), 2.4]);
    for (const [y, a] of [[182, 50], [204, 45], [226, 42]]) knopf(y, s * a, 8, 6.5);
    stoff(DUNKELROT, k([[196, 64, 92, 10], [205, 64, 92, 11]]), 3); path(GOLD, [...auf(196, s * 64, 11), 2], [...auf(196, s * 92, 11), 2]);   // pocket flap
    const schoss = [[56, 140, 168, 44], [100, 122, 174, 34], [150, 108, 176, 20], [190, 96, 178, 9]];   // rows go upwards, so the outside faces out
    stoff(ROT, k(schoss), 5); stoff(LILA, k(schoss.map(q => [q[0], q[1], q[2], q[3] - 3])), 5, true); path(GOLD, ...schoss.map(q => [...auf(q[0], s * q[1], q[3]), 2.6]), [...auf(56, s * 168, 44), 2.6], [...auf(100, s * 174, 34), 2.6], [...auf(150, s * 176, 20), 2.6]); knopf(196, s * 168, 9, 7);
    // epaulettes with fringe
    oval(GOLD, s * 76, S + 9, 0, 33, 9, 33); oval(0xffd06a, s * 74, S + 15, 0, 21, 6, 21); for (let i = 0; i < 9; i++) { const a = (-80 + i * 20) * grad, x = s * (76 + Math.cos(a) * 32), z = Math.sin(a) * 32; rod(i % 2 ? 0xffd06a : GOLD, [x, S + 8, z], [x + s * 4, S - 15, z * 1.06], 4.6, 3.4, 6); }
  }
  // watch chain, pocket square, medal ribbon, hotel badge: one star, only half of it is golden
  { const a = auf(216, 2, 8), b = auf(206, 31, 9); for (let i = 0; i <= 9; i++) { const f = i / 9, l = mesh(new T.TorusGeometry(4.2, 1.7, 4, 7), GOLD, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 17, a[2] + (b[2] - a[2]) * f + 2); l.rotation.y = i % 2 ? 1.1 : .2; } }
  { const p = auf(280, 50, 12); for (const [dx, h, r] of [[-8, 16, .25], [0, 20, 0], [8, 15, -.3]]) { const m = mesh(new T.ConeGeometry(7, h, 4), WEISS, p[0] + dx * .5, p[1] + h / 2, p[2] - dx * .8); m.rotation.set(0, 50 * grad, r); } const m = box(DUNKELROT, p[0], p[1] - 1, p[2], 27, 5, 5); m.rotation.y = 50 * grad; }
  { const p = auf(246, -44, 13), stern = halb => { const s = new T.Shape(); for (let i = 0; i <= 10; i++) { const r = i % 2 ? 8 : 19, a = i * Math.PI / 5, x = Math.sin(a) * r; if (halb && i > 5) break; s[i ? 'lineTo' : 'moveTo'](x, Math.cos(a) * r); } return new T.ExtrudeGeometry(s, { depth: halb ? 7 : 4, bevelEnabled: false }); }; for (const h of [false, true]) { const m = mesh(stern(h), h ? 0xffc53d : EISEN, ...p); m.rotation.y = -44 * grad; } const b = box(LILA, p[0], p[1] + 25, p[2] - 1, 17, 15, 4); b.rotation.y = -44 * grad; }
  // key ring on the hip, room 13 with a tag
  { const p = auf(176, -74, 13), r = mesh(new T.TorusGeometry(11, 2, 5, 12), EISEN, ...p); r.rotation.y = -74 * grad + Math.PI / 2; for (const [dz, l, c] of [[-9, 30, GOLD], [0, 36, EISEN], [9, 27, GOLD]]) { rod(c, [p[0] - 2, p[1] - 9, p[2] + dz * .4], [p[0] - 4, p[1] - 9 - l, p[2] + dz], 2.4, 2.4, 6); box(c, p[0] - 4, p[1] - 5 - l, p[2] + dz + 4, 3, 7, 8); } box(0xc0262c, p[0] - 6, p[1] - 24, p[2] + 18, 4, 19, 13); }
  [-1, 1].forEach((s, i) => {
    // leg with a golden stripe, white spats, polished shoe
    w.at(g.bein[i]); rod(HOSE, [0, 0, 0], [s * 4, -W, 0], 42, 29); rod(GOLD, [s * 37, -18, 0], [s * 31, -W, 0], 3.4, 3);
    w.at(g.knie[i]); oval(HOSE, s * 4, 0, 0, 29, 25, 29); rod(HOSE, [s * 4, 0, 0], [s * 6, -48, 0], 29, 27); rod(GOLD, [s * 32, 0, 0], [s * 32, -46, 0], 3.2, 3); ring(0x3a333f, -48, 29, 30, 7, 1, s * 6);
    w.at(g.fuss[i]); ring(0x0e0c10, -14, 27, 28, 9, 1.74, s * 9, 18); oval(SCHUH, s * 9, 0, 21, 28, 18, 50); oval(0x4a4452, s * 4, 11, 46, 9, 4, 13); ring(WEISS, 8, 24, 28, 24, 1.15, s * 7, 4); for (const y of [3, 12]) oval(HAAR, s * 35, y, 6, 2.6, 2.6, 2.6);
    // sleeve, cuff, white glove with fingers; the hand hangs in the forearm like with the other rulers
    w.at(g.arm[i]); oval(ROT, 0, -13, 0, 32, 36, 34); rod(ROT, [0, 0, 0], [s * 9, -59, 3], 31, 27);
    const u = w.at(w.group(g.unterarm[i], -s * 9, 56, -3)); u.userData.fest = 1;
    oval(ROT, s * 9, -56, 3, 27, 26, 27); rod(ROT, [s * 9, -52, 3], [s * 6, -106, 14], 27, 23); ring(DUNKELROT, -98, 27, 28, 20, 1, s * 6, 13); ring(GOLD, -88, 28, 28.5, 4, 1, s * 6, 12); ring(GOLD, -108, 27, 28, 4, 1, s * 6, 14); ring(WEISS, -114, 22, 23, 9, 1, s * 6, 15); for (const z of [2, 14]) oval(GOLD, s * 34, -98, z + 6, 4, 4, 4);
    oval(WEISS, s * 6, -133, 19, 20, 22, 20); for (let f = 0; f < 3; f++) oval(WEISS, s * (-4 + f * 9), -150 + Math.abs(f - 1) * 3, 25 - f * 2, 6.5, 12, 7.5); oval(WEISS, -s * 13, -134, 30, 7, 12, 7).rotation.z = -s * .5; for (const x of [-5, 3]) rod(0xcfc4b4, [s * 6 + x, -122, 38], [s * 6 + x, -134, 39], 1.3, 1.3, 5);
  });
  // head: side parting, grey temples, big nose, monocle, moustache in two curls
  w.at(g.kopf); mesh(new T.SphereGeometry(1, 20, 14), HAUT).scale.set(57, 62, 54); oval(HAAR, 0, 14, -17, 59, 55, 43);
  for (const s of [-1, 1]) { oval(HAUT, s * 56, -4, 0, 12, 18, 10); oval(0xe2a67e, s * 61, -4, 3, 5, 10, 6); oval(HAAR, s * 50, 20, 15, 9, 22, 14); oval(GRAU, s * 53, 3, 15, 5, 15, 10); }
  for (let i = 0; i < 6; i++) oval(i % 2 ? HAAR2 : HAAR, 34 - i * 13, 53 + Math.sin(i * .62) * 9, 24 - i * 1.5, 15, 10, 24).rotation.set(.35, 0, .32 - i * .14);   // combed over
  oval(HAAR, 43, 42, 22, 13, 15, 20); path(HAAR2, [20, 58, 38, 7], [3, 52, 51, 6], [-9, 41, 54, 4.5], [-4, 33, 56, 3], [3, 37, 57, 1.5]);   // the one curl that never obeys
  oval(0xf6ac79, 0, -7, 59, 12, 12, 13); oval(0xffc39a, -3, -2, 68, 4, 3, 3);
  for (const s of [-1, 1]) { path(HAAR, [0, -20, 60, 5], [s * 15, -23, 63, 9.5], [s * 34, -25, 55, 7.5], [s * 50, -18, 46, 5.5], [s * 60, -5, 42, 4], [s * 57, 8, 42, 3], [s * 47, 9, 46, 2.4], [s * 46, 1, 49, 1.6]); path(HAAR2, [s * 4, -18, 64, 2.5], [s * 18, -20, 69, 3.5], [s * 35, -22, 61, 2.5], [s * 50, -14, 49, 1.5]); }
  oval(HAAR, 0, -47, 41, 6, 8, 5);
  { const m = mesh(new T.TorusGeometry(15, 2.3, 6, 18), GOLD, 21, 3, 58); m.rotation.y = .3; path(GOLD, [35, -2, 53, 1.3], [44, -20, 48, 1.3], [50, -42, 34, 1.3], [44, -62, 30, 1.3]); }
}

const GELENK = (w, T) => { const { huefte: H, schulter: S, kopf, ax, wade: W } = MODER, j = { rumpf: new T.Group(), arm: [], unterarm: [], bein: [], knie: [], fuss: [] }; j.rumpf.position.y = H; j.kopf = w.group(j.rumpf, 0, kopf - H, 0);
  for (const s of [-1, 1]) { const a = w.group(j.rumpf, s * ax, S - H, 0), b = new T.Group(), k = w.group(b, 0, -W, 0); b.position.set(s * 42, H, 0); j.arm.push(a); j.unterarm.push(w.group(a, s * 9, -56, 3)); j.bein.push(b); j.knie.push(k); j.fuss.push(w.group(k, 0, -W, 0)); } return j; };

// the figure for the live pages: { root (feet on 0, 1.9 units high), g joints, auge, braue, mund }
export function baueModer(T) {
  let p; const w = { at: x => p = x, group: (q, x = 0, y = 0, z = 0) => { const n = new T.Group(); n.position.set(x, y, z); q.add(n); return n; }, mesh: (geo, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo); m.position.set(x, y, z); m.userData.c = c; p.add(m); return m; } };
  w.box = (c, x, y, z, a, b, d) => w.mesh(new T.BoxGeometry(a, b, d), c, x, y, z); w.dode = (c, x, y, z, a, b, d) => { const m = w.mesh(new T.DodecahedronGeometry(1, 1), c, x, y, z); m.scale.set(a, b, d); return m; };
  w.ring = (c, y, a, r, h, d = 1, x = 0, z = 0) => { const m = w.mesh(new T.CylinderGeometry(a, r, h, 16), c, x, y, z); m.scale.z = d; return m; };
  w.rod = (c, a, b, r, t = r, n = 9) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), d = v.clone().sub(u), m = w.mesh(new T.CylinderGeometry(t, r, d.length(), n), c, ...u.lerp(v, .5).toArray()); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; };
  w.path = (c, ...q) => { for (let i = 1; i < q.length; i++) w.rod(c, q[i - 1].slice(0, 3), q[i].slice(0, 3), q[i - 1][3], q[i][3]); };
  const g = GELENK(w, T), root = new T.Group(); root.add(g.rumpf, ...g.bein); zeichneModer(T, w, g);
  const matt = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .61 }), metall = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .45, metalness: .38 }), gruppen = []; root.traverse(o => o.isGroup && gruppen.push(o));
  for (const q of gruppen) for (const mat of [matt, metall]) {   // one mesh per joint and material
    const teile = q.children.filter(m => m.isMesh && m.userData.c !== undefined && (m.userData.c === GOLD || m.userData.c === EISEN) === (mat === metall)); if (!teile.length) continue; const xyz = [], rgb = [], c = new T.Color();
    for (const m of teile) { m.updateMatrix(); const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry).applyMatrix4(m.matrix), a = geo.attributes.position.array; c.set(m.userData.c); for (let i = 0; i < a.length; i += 3) { xyz.push(a[i], a[i + 1], a[i + 2]); rgb.push(c.r, c.g, c.b); } m.removeFromParent(); geo.dispose(); m.geometry.dispose(); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; q.add(m);
  }
  const teil = (c, x, y, z, a, b, d, q = g.kopf) => { const m = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: c, roughness: .4 })); m.position.set(x, y, z); m.scale.set(a, b, d); q.add(m); return m; }, auge = [], braue = [];
  for (const s of [-1, 1]) { const a = w.group(g.kopf, s * 21, 3, 50); teil(0x141318, 0, 0, 0, 6.5, 11, 5, a); teil(0xffffff, 1.5, 5, 4.6, 2, 2.6, 1, a); auge.push(a); teil(0xfa9381, s * 38, -11, 41, 7, 5, 4); const b = w.group(g.kopf, s * 22, 23, 48), k = new T.Mesh(new T.CylinderGeometry(3.4, 5, 32, 7), matt.clone()); k.material.vertexColors = false; k.material.color.set(HAAR); k.rotation.set(0, s * .42, s * 1.45); b.add(k); braue.push(b); }
  const mund = teil(0x6b1f22, 0, -36, 47, 11, 3, 5); root.scale.setScalar(1.9 / 462); return { root, g, auge, braue, mund };
}
