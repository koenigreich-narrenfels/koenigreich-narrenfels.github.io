// Town build for Northumbria on the live page (owner's okay 2026-12-26). Ported from the films:
//  - LIVE-29 wall: Tag 17 `dir-b.js` (mauer, tor, LINIE, walkway). Local coordinates of the beach as in northumbria.mjs (x inland, z along the shore).
//  - LIVE-26 village feast before the plundered monastery: Tag 16 `director.js` (nameless villagers with lanterns, gifts, last chest, light chains) plus a Christmas tree.
// `ns` is the group of the beach (turned like the strand). Everything is static except lantern sway and twinkling bulbs.
const PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x));
export function baueNorthumbria(THREE, ns) {
  const V3 = THREE.Vector3, std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
  const mesh = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const bx = (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), std(c), x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, n = 10) => mesh(new THREE.CylinderGeometry(a, b, h, n), std(c), x, y, z, p);

  // ---- LIVE-29: wooden wall round shipyard and monastery, land gate with two leaves, walkway behind the wall
  const MH = 1.3, TORX = 11, WZ = -6.2, LINIE = [[1.4, 2.4], [1.4, WZ], [TORX - 0.75, WZ], null, [TORX + 0.75, WZ], [22.4, WZ], [22.4, 6.6], [9.4, 6.6], [9.4, 12.2], [1.4, 12.2], [1.4, 9.9], null, [1.4, 6.5], [1.4, 3.0]];   // null = gate: land gate, then the slipway
  const wand = new THREE.Group(); wand.name = 'palisade'; ns.add(wand);
  { const P = [], B = [];
    for (let i = 0; i < LINIE.length - 1; i++) { const a = LINIE[i], b = LINIE[i + 1]; if (!a || !b) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.215); for (let j = 0; j <= n; j++) P.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); B.push([a, b, P.length]); }
    const holz = std(0xffffff), st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.108, 0.118, 1, 7), holz, P.length), sp = new THREE.InstancedMesh(new THREE.ConeGeometry(0.112, 0.24, 7), holz, P.length), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    P.forEach((p, i) => { st.setColorAt(i, c.setHex([0xb0733f, 0x9c6233, 0xc08349, 0xa86c3a][(i * 7) % 4])); sp.setColorAt(i, c.setHex(0xe3b57a)); });
    P.forEach((p, i) => { const h = MH * (0.93 + 0.12 * (((i * 13) % 7) / 7)); q.setFromEuler(e.set((((i * 5) % 9) / 9 - 0.5) * 0.05, i, (((i * 11) % 9) / 9 - 0.5) * 0.05)); st.setMatrixAt(i, m.compose(new V3(p[0], h / 2, p[1]), q, new V3(1, h, 1))); sp.setMatrixAt(i, m.compose(new V3(p[0], h + 0.11, p[1]), q, new V3(1, 1, 1))); });
    for (const o of [st, sp]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.instanceMatrix.needsUpdate = true; wand.add(o); }
    for (const [a, b] of B) { const g = new THREE.Group(), L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const y of [0.42, 0.98]) bx(L, 0.11, 0.07, 0x6e4526, 0, y, 0.14, g); g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); wand.add(g); } }
  { const g = new THREE.Group(); g.position.set(TORX, 0, WZ); wand.add(g);
    for (const s of [-1, 1]) { cyl(0.15, 0.17, 2.3, 0x6e4526, s * 0.72, 1.15, 0, g, 8); mesh(new THREE.ConeGeometry(0.17, 0.3, 8), std(0xe3b57a), s * 0.72, 2.44, 0, g); }
    bx(1.8, 0.16, 0.2, 0x5b3a22, 0, 1.98, 0, g);
    for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.x = s * 0.6; g.add(l); for (let i = 0; i < 4; i++) cyl(0.07, 0.075, 1.35, [0xb0733f, 0x9c6233][i % 2], -s * (0.08 + i * 0.15), 0.7, 0, l, 7); for (const y of [0.35, 1.05]) bx(0.6, 0.1, 0.06, 0x3b4452, -s * 0.3, y, 0.08, l); l.rotation.y = s * 1.5; } }   // leaves open
  const DECK = 0.74;
  for (const [x, w] of [[14.0, 3.6], [8.3, 3.0]]) { for (let i = 0; i < Math.round(w / 0.24); i++) bx(0.22, 0.07, 0.78, [0xc08a52, 0xb07a44][i % 2], x - w / 2 + 0.12 + i * 0.24, DECK - 0.035, WZ + 0.56, wand); for (const s of [-1, 0, 1]) for (const z of [0.25, 0.88]) cyl(0.06, 0.07, DECK, 0x6e4526, x + s * (w / 2 - 0.12), DECK / 2, WZ + z, wand, 6); }

  // ---- LIVE-26: village feast in front of the monastery door (door at x 15.6, z 0, looking to the sea)
  const MM = 0.00085, fest = new THREE.Group(); fest.name = 'dorffest'; ns.add(fest);
  const K = {   // the film's mm helpers
    group: (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; },
    cyl: (p, c, x, y, z, r, h, b = r) => mesh(new THREE.CylinderGeometry(r, b, h, 14), std(c), x, y, z, p),
    oval: (p, c, x, y, z, w, h, d) => { const m = mesh(new THREE.SphereGeometry(1, 12, 9), std(c), x, y, z, p); m.scale.set(w, h, d); return m; },
    box: (p, c, x, y, z, w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), std(c), x, y, z, p) };
  const DORF = [['Oma', 0x7d5a8c, 0xe8e4da, 'dutt'], ['Mann', 0x5f7a4a, 0xb0573a, 'muetze'], ['Frau', 0xb0564a, 0xf3ead6, 'haube'], ['Mann', 0x4d6a92, 0xd9a441, 'muetze'], ['Kind', 0xd08a3c, 0x3f7fa8, 'muetze'], ['Frau', 0x4f8a86, 0xf3ead6, 'haube']];
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.55, 0.55), toneMapped: false }), lamps = [];
  const dorfBau = ([art, rock, kopf, hut], i) => { const root = new THREE.Group(), head = K.group(root, 0, 455, 0), arms = [], haut = [0xf3c19a, 0xe9b48c, 0xf7cfae][i % 3], haar = art === 'Oma' ? 0xe6e6ea : [0x6e4526, 0xa8703c, 0x3c2a20][i % 3], frau = art !== 'Mann';
    K.cyl(root, rock, 0, frau ? 215 : 265, 0, 78, frau ? 330 : 230, frau ? 138 : 108); K.cyl(root, 0xf3ead6, 0, 360, 0, 82, 34, 96); if (frau) K.box(root, 0xf3ead6, 0, 205, 112, 104, 210, 26).rotation.x = -0.17; else K.cyl(root, 0x4a3020, 0, 235, 0, 103, 26);
    K.oval(head, haut, 0, 0, 0, 92, 98, 88); K.oval(head, haut, 0, -10, 90, 13, 12, 12); K.oval(head, 0x8a3a30, 0, -40, 78, 22, 6, 6);
    for (const s of [-1, 1]) { K.oval(head, 0x211c23, s * 34, 6, 83, 9, 14, 7); K.oval(head, 0xf0856e, s * 56, -18, 66, 14, 8, 6);
      const arm = K.group(root, s * 100, 350, 0); arms.push(arm); K.oval(arm, rock, 0, -14, 0, 38, 44, 42); K.cyl(arm, rock, 0, -80, 0, 32, 140, 38); K.oval(arm, haut, 0, -172, 0, 30, 34, 32);
      const leg = K.group(root, s * 48, 170, 0); K.cyl(leg, 0x4a4038, 0, -40, 0, 42, 96, 38); K.cyl(leg, 0x3a2c24, 0, -110, 0, 38, 72, 34); K.oval(leg, 0x3a2c24, 0, -150, 18, 38, 28, 60); }
    if (hut === 'haube') { K.oval(head, kopf, 0, 26, -18, 108, 102, 92); K.cyl(head, kopf, 0, -62, 0, 60, 24, 78); }
    if (hut === 'muetze') { K.oval(head, haar, 0, 8, -20, 97, 92, 80); K.cyl(head, kopf, 0, 78, -4, 60, 74, 97); K.cyl(head, 0xfff6e2, 0, 46, -2, 100, 24); K.oval(head, 0xfff6e2, 0, 124, -4, 26, 26, 26); }
    if (hut === 'dutt') { K.oval(head, haar, 0, 26, -20, 100, 92, 84); K.oval(head, haar, 0, 122, -20, 46, 42, 44); K.cyl(root, 0xd9c9ec, 0, 345, 0, 84, 90, 130); }
    arms[1].rotation.x = -1.1;   // the lantern arm
    const lg = K.group(root, 100, 190, 168), l = new THREE.Mesh(new THREE.BoxGeometry(58, 78, 58), lampMat); lg.add(l);   // warm glass box on a dark frame
    K.box(lg, 0x3a2c28, 0, 46, 0, 76, 14, 76); K.box(lg, 0x3a2c28, 0, -46, 0, 76, 14, 76); for (const x of [-1, 1]) for (const z of [-1, 1]) K.box(lg, 0x3a2c28, x * 32, 0, z * 32, 9, 86, 9);
    lamps.push(lg); return root; };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), TREE = [14.6, -1.1];
  [[12.6, -1.2], [12.2, -0.1], [12.7, 0.9], [13.4, -0.6], [13.3, 0.5], [12.0, 1.5]].forEach(([x, z], i) => {
    const w = new THREE.Group(); w.add(dorfBau(DORF[i], i)); w.scale.setScalar(MM * (DORF[i][0] === 'Kind' ? 0.68 : 1)); w.position.set(x, 0, z); w.rotation.y = face(x, z, TREE[0], TREE[1] + 0.9); fest.add(w);
    w.traverse(o => { if (o.isMesh) o.castShadow = true; }); });
  // Christmas tree beside the door: trunk, four cones, star, baubles
  { const t = new THREE.Group(); t.position.set(TREE[0], 0, TREE[1]); fest.add(t); cyl(0.07, 0.09, 0.3, 0x5a3a22, 0, 0.15, 0, t);
    [[0.52, 0.62, 0.3], [0.42, 0.58, 0.68], [0.32, 0.52, 1.02], [0.21, 0.46, 1.34]].forEach(([r, h, y], i) => { mesh(new THREE.ConeGeometry(r, h, 9), std(i % 2 ? 0x4a9a58 : 0x3f8a4c), 0, y + h / 2, 0, t); mesh(new THREE.ConeGeometry(r * 0.78, h * 0.12, 9), std(0xf2f6fa), 0, y + h * 0.88, 0, t).position.y -= 0.01; });
    mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.5), toneMapped: false }), 0, 1.86, 0, t);
    const BA = [0xc0302a, 0xffc928, 0x35b8ff, 0x5ad069, 0xb06be8]; for (let i = 0; i < 14; i++) { const k = i / 14, y = 0.45 + k * 1.1, r = 0.46 * (1 - k * 0.85); mesh(new THREE.SphereGeometry(0.035, 7, 5), std(BA[i % 5], { roughness: 0.3 }), Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r, t); } }
  // gifts at the foot of the tree and by the chest
  const paket = (w, h, d, c, b, x, y, z, ry, p) => { const g = K.group(p, x, y, z); g.rotation.y = ry; K.box(g, c, 0, h / 2, 0, w, h, d); K.box(g, b, 0, h / 2, 0, w * 1.02, h * 1.01, d * 0.16); K.box(g, b, 0, h / 2, 0, w * 0.16, h * 1.01, d * 1.02); for (const s of [-1, 1]) K.oval(g, b, s * w * 0.13, h * 1.07, 0, w * 0.13, w * 0.07, w * 0.06); return g; };
  const FARB = [[0xc0302a, 0xffe08a], [0x2f6fb0, 0xfff4dc], [0x3a8a4a, 0xf0483a], [0xe0a030, 0x9a2a5a], [0x7a4a9a, 0xffd34a]], geschenke = new THREE.Group(); geschenke.position.set(TREE[0] - 0.05, 0, TREE[1]); fest.add(geschenke);
  [[-0.5, 0, 0.3, 0.34], [-0.3, 0, -0.45, 0.26], [0.45, 0, -0.35, 0.28], [-0.62, 0, -0.1, 0.22], [-0.52, 0.3, 0.3, 0.2], [0.4, 0, 0.5, 0.18]].forEach(([x, y, z, g], i) => paket(g, g * 0.85, g * 0.9, ...FARB[i % 5], x, y, z, i * 0.7, geschenke));
  // the last chest, lid open, coins on top
  { const truhe = new THREE.Group(); truhe.position.set(TREE[0], 0, 1.3); truhe.rotation.y = -PI / 2; truhe.scale.setScalar(0.95); fest.add(truhe);
    bx(0.62, 0.28, 0.4, 0x7a4a26, 0, 0.14, 0, truhe); for (const x of [-0.27, 0, 0.27]) bx(0.05, 0.29, 0.42, 0x3b4452, x, 0.145, 0, truhe); bx(0.1, 0.1, 0.03, 0xffc233, 0, 0.2, 0.21, truhe);
    for (let i = 0; i < 46; i++) cyl(0.045, 0.045, 0.014, i % 3 ? 0xffc233 : 0xdfe6ec, Math.sin(i * 2.4) * 0.24 * ((i % 7) / 7), 0.27 + (i % 5) * 0.012, Math.cos(i * 1.7) * 0.15 * ((i % 5) / 5), truhe, 12);
    const deckel = new THREE.Group(); deckel.position.set(0, 0.28, -0.2); deckel.rotation.x = -1.9; truhe.add(deckel); const m = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12, 1, false, 0, PI), std(0x8a5530, { side: THREE.DoubleSide }), 0, 0, 0.2, deckel); m.rotation.set(0, 0, PI / 2); }
  // two posts with lanterns and light chains to the tree (bulbs, sagging)
  const bulbs = [], BM = [0xff4a4f, 0xffc928, 0x35b8ff, 0x5ad069, 0xff8a28].map(c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.2), toneMapped: false }));
  const kette = (a, b, n, sag) => { const wire = [], A = new V3(...a), B = new V3(...b); for (let i = 0; i <= n; i++) { const k = i / n, p = A.clone().lerp(B, k); p.y -= sag * 4 * k * (1 - k); wire.push(p); if (i % 1 === 0) { const o = mesh(new THREE.SphereGeometry(0.03, 6, 4), BM[i % 5], p.x, p.y, p.z, fest); o.castShadow = false; bulbs.push(o); } }
    fest.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: 0x2a2018 }))); };
  const P1 = [13.0, -2.1], P2 = [13.7, 2.3];
  for (const [px, pz] of [P1, P2]) { cyl(0.04, 0.05, 1.25, 0x5e3f28, px, 0.625, pz, fest, 6); const l = K.group(fest, px, 1.22, pz); l.scale.setScalar(MM); l.add(new THREE.Mesh(new THREE.BoxGeometry(58, 78, 58), lampMat)); l.children[0].position.y = 40; lamps.push(l); }
  kette([P1[0], 1.18, P1[1]], [P2[0], 1.18, P2[1]], 20, 0.22); kette([P1[0], 1.18, P1[1]], [TREE[0], 1.8, TREE[1]], 12, 0.12); kette([P2[0], 1.18, P2[1]], [TREE[0], 1.8, TREE[1]], 12, 0.12);
  return { update(t) {
    lamps.forEach((l, i) => { l.rotation.z = 0.1 * Math.sin(t * 2.6 + i); });
    bulbs.forEach((b, i) => { b.scale.setScalar(0.85 + 0.25 * Math.sin(t * 3 + i * 1.7)); }); } };
}
