// Three style-test plazas (Tubetal, Instad, Tokmond). Static things are merged into ONE mesh per city.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solid, box, cyl, cone, ico, xf, prism, sstep, rng, makeCrowd, makeLeader } from './lowpoly.mjs';

export const SPACING = 90;   // distance between plaza centres in the "all" view
const PLAZA = 76;
const lam = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const faceCenter = (x, z) => Math.atan2(-x, -z);   // yaw so local +z points at the plaza centre
const edge = (x, z) => 1 - sstep(26, 36, Math.max(Math.abs(x), Math.abs(z)));   // keep the rim flat so the skirt closes the diorama
const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
};
const hash = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

function at(list, x, z, ry = 0, y = 0, s = 1) {
  const M = xf(x, y, z, { ry, sx: s, sy: s, sz: s });
  for (const g of list) g.applyMatrix4(M);
  return list;
}

function makeCityGround(hfn, colorFn, skirtHex) {
  const g0 = new THREE.PlaneGeometry(PLAZA, PLAZA, 26, 26);
  g0.rotateX(-Math.PI / 2);
  const p0 = g0.attributes.position;
  for (let i = 0; i < p0.count; i++) p0.setY(i, hfn(p0.getX(i), p0.getZ(i)));
  const g = g0.toNonIndexed();
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    colorFn(c, cx, cz, cy, hash(i));
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // four edge walls only: a solid slab would poke its top face through the dips of the terrain
  const H = PLAZA / 2 - 0.3, W = PLAZA - 1;
  const skirt = [box(PLAZA, 3.97, 0.6, 0, -2.015, H, skirtHex), box(PLAZA, 3.97, 0.6, 0, -2.015, -H, skirtHex),
    box(0.6, 3.97, W, H, -2.015, 0, skirtHex), box(0.6, 3.97, W, -H, -2.015, 0, skirtHex)];
  const mesh = new THREE.Mesh(mergeGeometries([g, ...skirt]), lam());
  mesh.receiveShadow = true;
  return mesh;
}

// ---- shared props (local coords, base on y=0)
const barrel = (c = 0x8a5a2b) => [cyl(0.45, 0.45, 0.9, 8, 0, 0.45, 0, c), cyl(0.47, 0.47, 0.08, 8, 0, 0.25, 0, 0x3a3a40), cyl(0.47, 0.47, 0.08, 8, 0, 0.65, 0, 0x3a3a40)];
const crate = (s = 0.8, c = 0xb98a50) => [box(s, s, s, 0, s / 2, 0, c), box(s * 0.92, 0.05, s * 0.92, 0, s + 0.02, 0, 0x9a7340)];
const lantern = (glow = 0xffe08a, post = 0x3b2f2a) => [cyl(0.07, 0.09, 2.6, 5, 0, 1.3, 0, post), box(0.36, 0.4, 0.36, 0, 2.75, 0, glow), cone(0.32, 0.25, 4, 0, 3.08, 0, post, { ry: Math.PI / 4 })];
const fence = (n, c = 0x9a6e3e) => {
  const L = [];
  for (let i = 0; i <= n; i++) L.push(box(0.12, 1, 0.12, i * 1.2, 0.5, 0, c));
  for (let i = 0; i < n; i++) L.push(box(1.2, 0.1, 0.06, i * 1.2 + 0.6, 0.8, 0, c), box(1.2, 0.1, 0.06, i * 1.2 + 0.6, 0.45, 0, c));
  return L;
};
const rock = (r, c, sy = 0.65) => [ico(r, 0, 0, r * sy * 0.6, 0, c, { sy, ry: r * 7 })];

function house({ w, d, h, wall, roof, rh = 1.6, chimney = true, snow = false, logs = false }) {
  const L = [box(w, h + 0.5, d, 0, (h - 0.5) / 2, 0, wall), prism(w + 0.7, rh, d + 0.7, roof, 0, h, 0), box(1.1, 2.0, 0.12, 0, 1.0, d / 2 + 0.03, 0x6b4226)];
  if (snow) L.push(prism(w + 0.7, rh, d + 0.55, 0xf4f8fc, 0, h + 0.2, 0));
  if (chimney) L.push(box(0.6, 1.4, 0.6, w * 0.25, h + 1.0, d * 0.15, 0x7a6a5e));
  if (logs) for (let y = 0.5; y < h; y += 0.8) L.push(box(w + 0.06, 0.14, d + 0.06, 0, y, 0, 0x5a3d22));
  for (const s of [-1, 1]) {
    L.push(box(1.0, 1.0, 0.12, s * (w / 2 - 1.3), h * 0.6, d / 2 + 0.03, 0x9fd3ea));
    L.push(box(1.0, 1.0, 0.12, s * (w / 2 - 1.3), h * 0.6, -d / 2 - 0.03, 0x9fd3ea));
    L.push(box(0.12, 1.0, 1.0, s * (w / 2 + 0.03), h * 0.6, 0, 0x9fd3ea));
  }
  return L;
}
const awning = (w, y, z, c1, c2, n = 6) => {
  const L = [], sw = w / n;
  for (let i = 0; i < n; i++) L.push(box(sw, 0.06, 2.0, -w / 2 + sw * (i + 0.5), y, z, i % 2 ? c1 : c2, { rx: 0.3 }));
  return L;
};

// ---- city assembly: parts = static geometries already placed in plaza coords
function finishCity(name, { ground, parts, fp, variants, walk, leaderOpts, leaderY, heightAt, bg, extras }) {
  const group = new THREE.Group();
  group.name = name;
  group.add(ground);
  const st = new THREE.Mesh(mergeGeometries(parts), lam());
  st.castShadow = st.receiveShadow = true;
  group.add(st);
  for (const e of extras || []) group.add(e);
  const crowd = makeCrowd(group, variants, { avoid: fp, radius: walk, heightAt, seed: name.length * 77 });
  const leader = makeLeader(group, leaderOpts, 0, leaderY, 0, 0);
  const tris = (m) => m.geometry.attributes.position.count / 3;
  return {
    group, bg, name, n: variants.reduce((s, v) => s + v.n, 0) + 1,
    update(dt, t) { crowd.update(dt, t); leader.update(t); },
    geos: variants.map(v => ({ geo: v.geo, color: (v.palette || [0xe4572e])[0] })), leaderOpts,
    info: { staticTris: tris(st), groundTris: tris(ground), variantTris: crowd.variantTris, leaderTris: leader.tris },
  };
}

// =============================================================== Tubetal
function trees(rnd, fp, count, build, rmin) {
  const out = [];
  for (let t = 0; out.length < count && t < count * 30; t++) {
    const a = rnd() * 6.283, r = rmin + rnd() * (35 - rmin), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) > 34 || Math.abs(z) > 34) continue;
    if (fp.some((_, k) => k % 3 === 0 && Math.hypot(x - fp[k], z - fp[k + 1]) < fp[k + 2] + 2)) continue;
    out.push(...at(build(rnd), x, z, rnd() * 6, 0, 0.85 + rnd() * 0.5));
  }
  return out;
}

export function makeTubetal() {
  const rnd = rng(11), P = [], fp = [0, 0, 3.2];
  const put = (list, x, z, r, ry = faceCenter(x, z), y = 0, s = 1) => { P.push(...at(list, x, z, ry, y, s)); if (r) fp.push(x, z, r); };
  const tH = (x, z) => 0.4 * edge(x, z) * sstep(8, 16, Math.hypot(x, z)) * (Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + 0.4 * Math.sin(x * 0.31 + z * 0.27));
  const ground = makeCityGround(tH, (c, x, z, y, h) => {
    c.set([0x86bf5e, 0x93c96a, 0x7ab356][(h * 3) | 0]);
    const r = Math.hypot(x, z);
    if (r < 8) c.set(h < 0.5 ? 0xbdb6a6 : 0xa9a392);
    else if ((Math.abs(x) < 2.2 || Math.abs(z) < 2.2) && r < 30) c.set(h < 0.5 ? 0xd3bd8c : 0xc7b07f);
  }, 0x7a5a38);

  // pedestal: shadow disc on top because the leader casts no real shadow
  P.push(cyl(2.6, 2.8, 0.5, 8, 0, 0.25, 0, 0x8e8a80), cyl(2.1, 2.3, 0.4, 8, 0, 0.7, 0, 0xa8a498), cyl(1.0, 1.0, 0.02, 8, 0, 0.91, 0, 0x8a8678));

  // town hall with clock tower
  put([...house({ w: 10, d: 7, h: 6, wall: 0xf2e3c6, roof: 0xc4553a, rh: 2.8, chimney: false }),
    box(3.2, 5, 3.2, 0, 6.5, 0.6, 0xe6d3b0), cone(2.5, 2.6, 4, 0, 10.3, 0.6, 0x5b6f8f, { ry: Math.PI / 4 }),
    cyl(1.0, 1.0, 0.16, 10, 0, 8.2, 2.24, 0xfff3c0, { rx: Math.PI / 2 }), box(0.12, 0.7, 0.1, 0, 8.4, 2.36, 0x2a2a2e), box(0.5, 0.1, 0.1, 0.2, 8.2, 2.36, 0x2a2a2e)], 0, -25, 8);
  put([...house({ w: 7, d: 6, h: 4, wall: 0xf0b79a, roof: 0x9c4a3a }), ...awning(4.5, 3.0, 3.9, 0xd1495b, 0xffffff),
    box(1.6, 0.8, 0.12, 2.2, 3.3, 3.2, 0xb98a50), ico(0.3, 0, 2.2, 3.35, 3.28, 0xe0b070)], -21, 12, 6);
  put(house({ w: 6, d: 6, h: 3.4, wall: 0xf4d98c, roof: 0xc4553a }), 22, -8, 5);
  put(house({ w: 6.5, d: 5.5, h: 3.4, wall: 0xa9cde3, roof: 0x5b6f8f }), 21, 15, 5);
  put(house({ w: 5.5, d: 5.5, h: 3.2, wall: 0xb7dfc0, roof: 0xd2793a }), -25, -7, 5);

  // well
  put([cyl(1.1, 1.1, 1.0, 8, 0, 0.5, 0, 0x9a9a9a), cyl(0.85, 0.85, 0.02, 8, 0, 0.96, 0, 0x3b8bd0), box(0.14, 1.9, 0.14, -0.95, 1.45, 0, 0x7a5230), box(0.14, 1.9, 0.14, 0.95, 1.45, 0, 0x7a5230),
    prism(2.5, 0.9, 1.8, 0xa23d2b, 0, 2.4, 0), cyl(0.12, 0.12, 0.3, 6, 0, 1.6, 0, 0x6b4a2a, { rz: Math.PI / 2 })], -11, -11, 2.2, 0.4);
  // market stall
  put([...[-1, 1].flatMap(sx => [-1, 1].map(sz => box(0.14, 2.3, 0.14, sx * 1.25, 1.15, sz * 0.8, 0x7a5230))),
    box(2.6, 0.9, 1.0, 0, 0.45, 0.2, 0xb98a50), ...awning(2.9, 2.4, 0.1, 0xd1495b, 0xffffff),
    ico(0.16, 0, -0.8, 1.05, 0.2, 0xd63a2f), ico(0.16, 0, -0.4, 1.05, 0.2, 0xf0a030), ico(0.16, 0, 0.1, 1.05, 0.2, 0xe8d040), ico(0.16, 0, 0.6, 1.05, 0.2, 0x7cb518), ico(0.16, 0, 1.0, 1.05, 0.2, 0xd63a2f)], 13, 9, 2.6);
  // cart + hay
  put([box(1.7, 0.3, 1.1, 0, 0.75, 0, 0x9a6e3e), box(1.7, 0.4, 0.08, 0, 1.0, 0.55, 0x8a5e32), box(1.7, 0.4, 0.08, 0, 1.0, -0.55, 0x8a5e32),
    cyl(0.42, 0.42, 0.1, 8, -0.95, 0.42, 0, 0x5a3d22, { rz: Math.PI / 2 }), cyl(0.42, 0.42, 0.1, 8, 0.95, 0.42, 0, 0x5a3d22, { rz: Math.PI / 2 }),
    box(0.07, 0.07, 1.6, -0.3, 0.7, 1.3, 0x7a5230), box(0.07, 0.07, 1.6, 0.3, 0.7, 1.3, 0x7a5230), ico(0.5, 0, 0, 1.2, 0, 0xe3c768, { sx: 1.5 })], 8, 20, 1.8, 0.6);
  put([cyl(0.5, 0.5, 0.9, 8, 0, 0.5, 0, 0xe3c768, { rx: Math.PI / 2 }), cyl(0.51, 0.51, 0.1, 8, 0, 0.5, 0.2, 0xb99a40, { rx: Math.PI / 2 })], 10.5, 22, 0.9, 0.3);
  // barrels, crates, fence, lanterns
  [[-17, 8.5], [-16.2, 9.4], [-17.2, 9.8]].forEach(([x, z], i) => put(barrel(i ? 0x8a5a2b : 0x6e4a2a), x, z, 0.6, 0));
  [[-17, 16], [-16, 16.9]].forEach(([x, z]) => put(crate(0.8), x, z, 0.7, 0.4));
  put(crate(0.6, 0xc9a060), -16.7, 16.5, 0, 0.3, 0.8);
  put(fence(7, 0x9a6e3e), 16, 21, 5, 0, 0);
  put(fence(7, 0x9a6e3e), 16, 9, 0, 0, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; put(lantern(), Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0.4, 0); }
  for (let i = 0; i < 10; i++) {   // flower dots on the meadow
    const x = (rnd() - 0.5) * 50, z = (rnd() - 0.5) * 50;
    if (Math.hypot(x, z) > 10 && !fp.some((_, k) => k % 3 === 0 && Math.hypot(x - fp[k], z - fp[k + 1]) < fp[k + 2] + 1))
      P.push(...at([ico(0.18, 0, 0, 0.2, 0, [0xf2d03b, 0xe8607a, 0xffffff, 0xb07ad8][i % 4])], x, z));
  }
  // round trees + a few rocks
  const roundTree = r => { const g = [0x5fa04e, 0x6fb05a, 0x4e9150][(r() * 3) | 0]; return [cyl(0.2, 0.28, 1.6, 5, 0, 0.8, 0, 0x7a5230), ico(1.5, 1, 0, 2.9, 0, g, { sy: 0.9 }), ico(0.9, 0, 0.8, 2.3, 0.4, 0x7bc063)]; };
  P.push(...trees(rnd, fp, 22, roundTree, 16));
  for (let i = 0; i < 6; i++) { const a = rnd() * 6.28, r = 20 + rnd() * 14; P.push(...at(rock(0.6 + rnd() * 0.7, 0x9c9a90), Math.cos(a) * r, Math.sin(a) * r)); }

  return finishCity('tubetal', {
    ground, parts: P, fp, walk: 27, heightAt: tH, bg: 0xa8d8f0, leaderY: 0.9,
    leaderOpts: { outfit: 'suit', fixed: 0x24262f, hat: 'top', moustache: 0x111111, curl: true, browH: 0.028, belly: 1.3, face: 'full', expr: 'grumpy', brow: 0.55, chain: true, hair: false, browColor: 0x111111, scale: 1.6 },
    variants: [
      { n: 8, geo: { face: 'full', hair: 0x4a3222 } },
      { n: 8, geo: { face: 'full', hair: 0xe3b44a, expr: 'surprised' } },
      { n: 7, geo: { face: 'full', hat: 'cap', expr: 'neutral' } },
      { n: 7, geo: { face: 'full', hair: 0x1c1c22, beard: 'short', beardColor: 0x2a2a2e } },
    ],
  });
}

// =============================================================== Instad
export function makeInstad() {
  const rnd = rng(23), P = [], fp = [0, 0, 3.2];
  const put = (list, x, z, r, ry = faceCenter(x, z), y = 0, s = 1) => { P.push(...at(list, x, z, ry, y, s)); if (r) fp.push(x, z, r); };
  const paths = [[0, 0, 0, -19], [0, 0, -19, 6], [0, 0, 19, 4], [0, 0, 13, -12], [0, 0, -15, -14]];   // plaza -> buildings
  const tH = (x, z) => 0.5 * edge(x, z) * sstep(8, 16, Math.hypot(x, z)) * (Math.sin(x * 0.11 + 2) * Math.cos(z * 0.09) + 0.5 * Math.sin(x * 0.27 + z * 0.23));
  const ground = makeCityGround(tH, (c, x, z, y, h) => {
    c.set([0xf4f8fb, 0xe6eef5, 0xd7e3ee][h < 0.45 ? 0 : h < 0.85 ? 1 : 2]);
    if (Math.hypot(x, z) < 7.5) c.set(h < 0.5 ? 0xb4bfcc : 0xa7b3c1);   // plaza stone, light blue-grey
    else if (paths.some(([ax, az, bx, bz]) => segDist(x, z, ax, az, bx, bz) < 1.5)) c.set(h < 0.5 ? 0xc3d0dd : 0xb8c6d5);   // packed snow where people walk
  }, 0xaebdcb);

  P.push(cyl(2.6, 2.8, 0.5, 8, 0, 0.25, 0, 0x6f7a86), cyl(2.1, 2.3, 0.4, 8, 0, 0.7, 0, 0x8892a0), cyl(1.0, 1.0, 0.02, 8, 0, 0.91, 0, 0x6c7684));

  // longhouse with crossed gable tips and shields
  const lh = house({ w: 7, d: 16, h: 3.2, wall: 0x8a6a45, roof: 0x4a3322, rh: 3.4, chimney: false, snow: true, logs: true });
  for (const s of [-1, 1]) lh.push(box(0.16, 1.9, 0.16, 0, 3.2 + 3.7, 8.2, 0x3a2416, { rz: s * 0.5 }), box(0.16, 1.9, 0.16, 0, 3.2 + 3.7, -8.2, 0x3a2416, { rz: s * 0.5 }));
  const sh = [0xc22b2b, 0xe2b93b, 0x2f5d8a, 0xf0ece0];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) lh.push(cyl(0.55, 0.55, 0.1, 8, s * 3.58, 1.9, -6 + i * 3, sh[(i + (s > 0 ? 1 : 0)) % 4], { rz: Math.PI / 2 }));
  put(lh, 0, -25, 10);
  put(house({ w: 5.5, d: 5.5, h: 3, wall: 0x8a6a45, roof: 0x5a3d22, rh: 2.2, snow: true, logs: true }), -23, 7, 5);
  put(house({ w: 6, d: 5, h: 3, wall: 0x9a7650, roof: 0x4a3322, rh: 2.2, snow: true, logs: true }), 23, 4, 5);
  // smithy: open shed, anvil, glowing forge
  put([...[-1, 1].flatMap(sx => [-1, 1].map(sz => box(0.2, 2.6, 0.2, sx * 2.2, 1.3, sz * 1.6, 0x5a3d22))),
    prism(5.4, 1.3, 4.2, 0x4a3322, 0, 2.6, 0), prism(5.4, 1.3, 3.9, 0xf4f8fc, 0, 2.8, 0),
    box(1.6, 1.0, 1.2, -1.2, 0.5, -0.6, 0x6e6e76), ico(0.45, 0, -1.2, 1.15, -0.6, 0xff7a1f), box(0.7, 0.5, 0.4, 1.0, 0.55, 0.2, 0x3a3a42), box(0.4, 0.5, 0.4, 1.0, 0.25, 0.2, 0x5a4a3a)], 14, -15, 4);
  // granary on stilts
  put([...[-1, 1].flatMap(sx => [-1, 1].map(sz => cyl(0.18, 0.18, 1.4, 5, sx * 1.6, 0.7, sz * 1.6, 0x5a3d22))),
    box(4.2, 2.4, 4.2, 0, 2.6, 0, 0x9a7650), prism(5.0, 1.6, 5.0, 0x4a3322, 0, 3.8, 0), prism(5.0, 1.6, 4.7, 0xf4f8fc, 0, 4.0, 0), box(1.0, 1.6, 0.1, 0, 2.2, 2.13, 0x4a3322)], -17, -16, 3.4);
  // props: campfire, totem, shield rack, drying rack, firewood, sled, barrels, crates
  put([...Array.from({ length: 8 }, (_, i) => ico(0.22, 0, Math.cos(i * 0.785) * 0.8, 0.15, Math.sin(i * 0.785) * 0.8, 0x7a7a82)), cone(0.45, 1.0, 5, 0, 0.6, 0, 0xff8a1f), cone(0.28, 0.8, 5, 0.08, 0.9, 0, 0xffd040), box(1.2, 0.14, 0.14, 0, 0.2, 0, 0x4a3322, { ry: 0.6 }), box(1.2, 0.14, 0.14, 0, 0.2, 0, 0x4a3322, { ry: -0.6 })], 8, 10, 1.3, 0);
  put([cyl(0.35, 0.4, 5, 6, 0, 2.5, 0, 0x7a5230), ico(0.55, 0, 0, 4.2, 0.1, 0xc22b2b, { sy: 0.8 }), ico(0.5, 0, 0, 3.2, 0.1, 0xe2b93b, { sy: 0.8 }), ico(0.45, 0, 0, 2.3, 0.1, 0x2f5d8a, { sy: 0.8 }), cone(0.3, 0.6, 5, 0, 5.3, 0, 0xf0ece0)], -9, 12, 1, 0);
  put([box(0.14, 1.8, 0.14, -1.2, 0.9, 0, 0x5a3d22), box(0.14, 1.8, 0.14, 1.2, 0.9, 0, 0x5a3d22), box(2.6, 0.12, 0.12, 0, 1.7, 0, 0x5a3d22),
    ...[0xc22b2b, 0xe2b93b, 0x2f5d8a].map((c, i) => cyl(0.38, 0.38, 0.08, 8, -0.8 + i * 0.8, 1.15, 0.12, c, { rx: Math.PI / 2 }))], -13, -6, 1.8);
  put([box(0.12, 1.7, 0.12, -1.0, 0.85, 0, 0x5a3d22), box(0.12, 1.7, 0.12, 1.0, 0.85, 0, 0x5a3d22), box(2.4, 0.1, 0.1, 0, 1.6, 0, 0x5a3d22),
    ...[-0.7, 0, 0.7].map(x => ico(0.2, 0, x, 1.2, 0, 0xa8b4c0, { sy: 2.2 }))], 19, 16, 1.8);
  put([...[0, 1, 2].flatMap(j => [0, 1, 2].slice(0, 3 - j).map(i => cyl(0.22, 0.22, 1.4, 6, -0.5 + i * 0.5 + j * 0.25, 0.22 + j * 0.4, 0, 0x8a6a45, { rx: Math.PI / 2 })))], -24, 17, 1.5, 0);
  put([box(1.8, 0.14, 0.7, 0, 0.35, 0, 0x7a5230), box(1.8, 0.1, 0.1, 0, 0.18, 0.3, 0x5a3d22), box(1.8, 0.1, 0.1, 0, 0.18, -0.3, 0x5a3d22), box(0.2, 0.5, 0.7, -0.9, 0.6, 0, 0x7a5230)], 12, 14, 1.2, 0.8);
  [[-18.5, 4], [-17.7, 4.9]].forEach(([x, z]) => put(barrel(0x6e4a2a), x, z, 0.6, 0));
  put(crate(0.8), 17.5, 8.5, 0.7, 0.2); put(crate(0.8, 0xa87a46), 18.3, 9.4, 0.7, 0.2);
  put(fence(6, 0x6e4a2a), 18, -2, 0, 0, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; put(lantern(0xffc060, 0x3a2416), Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0.4, 0); }
  // snowy pines
  const pine = () => [cyl(0.25, 0.3, 1.2, 5, 0, 0.6, 0, 0x5a3d22), ...[[1.7, 1.9, 2.2], [1.3, 1.7, 3.2], [0.9, 1.5, 4.2]].flatMap(([r, h, y]) => [cone(r, h, 6, 0, y, 0, 0x2f6b4a), cone(r * 0.78, h * 0.55, 6, 0, y + h * 0.2, 0, 0xf4f8fc)])];
  P.push(...trees(rnd, fp, 26, pine, 14));
  for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, r = 16 + rnd() * 18; P.push(...at([...rock(0.45 + rnd() * 0.5, 0x6f7a86), ...rock(0.34, 0xf4f8fc, 0.3)], Math.cos(a) * r, Math.sin(a) * r)); }
  put([box(0.5, 1.8, 0.4, 0, 0.9, 0, 0x6c7684), box(0.3, 0.1, 0.05, 0, 1.2, 0.22, 0xe2b93b), box(0.1, 0.5, 0.05, 0, 0.8, 0.22, 0xe2b93b)], 4, 18, 0.6, 0.3);   // rune stone

  const nord = [0x2f5d8a, 0xa03a32, 0x3f7a4a, 0x8a6a3a, 0xd9d2c0, 0x5b4a7a];
  return finishCity('instad', {
    ground, parts: P, fp, walk: 27, heightAt: tH, bg: 0xc5d8e8, leaderY: 0.9,
    leaderOpts: { outfit: 'viking', fixed: 0x3f8a4a, hat: 'horned', beard: 'big', beardColor: 0xe07a1e, hairBack: 0xe07a1e, cape: 0xc22b2b, face: 'full', brow: 0.2, hair: 0xe07a1e, scale: 1.6 },
    variants: [
      { n: 10, palette: nord, geo: { outfit: 'viking', face: 'full', hair: 0xe0a040, beard: 'big', beardColor: 0xd9741c, expr: 'neutral' } },
      { n: 10, palette: nord, geo: { outfit: 'viking', face: 'full', hat: 'horned', beard: 'big', beardColor: 0x7a4a22, cape: 0x6b3a22, expr: 'grumpy', brow: 0.2 } },
      { n: 10, palette: nord, geo: { outfit: 'viking', face: 'full', hair: 0xf0d890, hairBack: 0xf0d890, expr: 'surprised' } },
    ],
  });
}

// Upper half of an icosphere (one vertex on +y, so the cut runs through the equator vertices):
// white struts on the facet edges, orange equator struts and joints; the facets themselves become glass.
function geodesicDome(R) {
  const g = new THREE.IcosahedronGeometry(R, 1);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, (1 + Math.sqrt(5)) / 2, 0).normalize(), new THREE.Vector3(0, 1, 0));
  g.applyQuaternion(q);
  const p = g.attributes.position, tri = [], verts = new Map(), edges = new Map();
  const key = i => p.getX(i).toFixed(2) + ',' + p.getY(i).toFixed(2) + ',' + p.getZ(i).toFixed(2);
  for (let i = 0; i < p.count; i += 3) {
    if (Math.min(p.getY(i), p.getY(i + 1), p.getY(i + 2)) < -0.01 * R) continue;
    for (let k = 0; k < 3; k++) {
      const a = i + k, b = i + (k + 1) % 3, ka = key(a), kb = key(b);
      verts.set(ka, new THREE.Vector3().fromBufferAttribute(p, a));
      edges.set(ka < kb ? ka + '|' + kb : kb + '|' + ka, [new THREE.Vector3().fromBufferAttribute(p, a), new THREE.Vector3().fromBufferAttribute(p, b)]);
      tri.push(p.getX(a), p.getY(a), p.getZ(a));
    }
  }
  const frame = [], up = new THREE.Vector3(0, 0, 1), d = new THREE.Vector3(), m = new THREE.Vector3(), qq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  for (const [a, b] of edges.values()) {
    d.subVectors(b, a); const len = d.length(); m.addVectors(a, b).multiplyScalar(0.5);
    const eq = m.y < 0.05 * R;
    frame.push(solid(new THREE.BoxGeometry(eq ? 0.34 : 0.24, eq ? 0.34 : 0.24, len), eq ? 0xff8a1f : 0xf6f7fa, new THREE.Matrix4().compose(m.clone(), qq.setFromUnitVectors(up, d.normalize()).clone(), one)));
  }
  for (const v of verts.values()) frame.push(ico(0.36, 0, v.x, v.y, v.z, 0xff8a1f));
  const glass = new THREE.BufferGeometry();
  glass.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  glass.computeVertexNormals();
  return { frame, glass };
}

// =============================================================== Tokmond
export function makeTokmond() {
  const rnd = rng(37), P = [], fp = [0, 0, 3.2];
  const put = (list, x, z, r, ry = faceCenter(x, z), y = 0, s = 1) => { P.push(...at(list, x, z, ry, y, s)); if (r) fp.push(x, z, r); };
  const DX = -19, DZ = -10, DR = 10.5;   // dome centre + radius
  const craters = [[-12, 16, 6, 1.2], [18, 12, 4.5, 0.9], [-31, 12, 4.5, 1.0], [8, -29, 6, 1.3], [30, -6, 4, 0.8], [-4, 28, 4.5, 0.9]];
  const tH = (x, z) => {
    let h = 0.25 * Math.sin(x * 0.2) * Math.cos(z * 0.17);
    for (const [cx, cz, r, d] of craters) {
      const q = Math.hypot(x - cx, z - cz) / r;
      if (q < 1) h -= d * (1 - q * q); else if (q < 1.35) h += d * 0.35 * (1 - (q - 1) / 0.35);
    }
    return h * edge(x, z) * sstep(6, 11, Math.hypot(x, z)) * sstep(DR, DR + 3.5, Math.hypot(x - DX, z - DZ));   // flat under the dome
  };
  const ground = makeCityGround(tH, (c, x, z, y, h) => {
    c.set([0x9a9aa3, 0x8c8c96, 0xa8a8b2][(h * 3) | 0]);
    if (y < -0.3) c.lerp(new THREE.Color(0x66666f), 0.6); else if (y > 0.25) c.lerp(new THREE.Color(0xc4c4cc), 0.5);
    if (Math.hypot(x, z) < 8) c.set(h < 0.5 ? 0x7d8590 : 0x6e7682);
    if (Math.hypot(x - DX, z - DZ) < DR - 0.5) c.set([0x6fae5a, 0x7cc064, 0x5f9e50][(h * 3) | 0]);   // garden lawn inside the dome
  }, 0x4e4e58);

  P.push(cyl(2.6, 2.8, 0.5, 8, 0, 0.25, 0, 0x9aa2ae), cyl(2.65, 2.65, 0.1, 8, 0, 0.5, 0, 0xff8a1f), cyl(2.1, 2.3, 0.4, 8, 0, 0.7, 0, 0xc4c9d4), cyl(1.0, 1.0, 0.02, 8, 0, 0.91, 0, 0x9aa2ae));

  // geodesic dome: opaque frame + base ring are merged into the static mesh, the glass panels are one transparent mesh
  const dome = geodesicDome(DR);
  P.push(...at(dome.frame, DX, DZ, 0, 1.0));
  const N = 20, Rw = DR + 0.1;
  for (let k = 0; k < N; k++) {
    const an = k / N * Math.PI * 2, w = Math.PI * 2 * Rw / N * 1.04, wx = DX + Math.cos(an) * Rw, wz = DZ + Math.sin(an) * Rw;
    P.push(...at([box(w, 1.1, 1.1, 0, 0.55, 0, k % 2 ? 0xe4e8ee : 0xf6f7fa), box(w, 0.16, 1.16, 0, 1.0, 0, 0xff8a1f)], wx, wz, -an - Math.PI / 2));
  }
  const toC = Math.atan2(-DX, -DZ);   // airlock faces the plaza
  put([box(3.6, 3.2, 3.2, 0, 1.6, 0, 0xf6f7fa), box(3.9, 0.2, 3.5, 0, 3.3, 0, 0xff8a1f), box(2.3, 2.7, 0.1, 0, 1.35, 1.62, 0xff8a1f), box(1.9, 2.4, 0.14, 0, 1.2, 1.64, 0x3d6a9e), box(0.12, 2.4, 0.16, 0, 1.2, 1.66, 0xf6f7fa)],
    DX + Math.sin(toC) * (DR + 1.2), DZ + Math.cos(toC) * (DR + 1.2), 2.2, toC);
  fp.push(DX, DZ, 3);   // keep walkers off the planter cluster, they still walk inside the dome
  const bio = () => [cyl(0.15, 0.2, 1.3, 5, 0, 0.65, 0, 0x8a8f9a), ico(1.1, 1, 0, 2.0, 0, 0x4fb04a, { sy: 0.9 }), ico(0.6, 0, 0.6, 1.6, 0.3, 0x7acb62)];
  [[-3, -2], [2.5, 3], [3, -4]].forEach(([x, z], i) => P.push(...at([...bio(), box(2.0, 0.5, 2.0, 0, 0.25, 0, 0xc9ccd4)], DX + x, DZ + z, i)));
  for (let i = 0; i < 8; i++) { const an = rnd() * 6.28, r = 3 + rnd() * 5; P.push(...at([ico(0.2, 0, 0, 0.2, 0, [0xf2d03b, 0xe8607a, 0xffffff, 0xb07ad8][i % 4])], DX + Math.cos(an) * r, DZ + Math.sin(an) * r)); }
  // habitat modules with window rows, orange bands, airlock
  const hab = (len, r = 2.4) => {
    const L = [cyl(r, r, len, 10, 0, r, 0, 0xeeeef2, { rz: Math.PI / 2 }), cyl(r + 0.06, r + 0.06, 0.5, 10, -len * 0.32, r, 0, 0xff8a1f, { rz: Math.PI / 2 }), cyl(r + 0.06, r + 0.06, 0.5, 10, len * 0.32, r, 0, 0xff8a1f, { rz: Math.PI / 2 }),
      cyl(1.1, 1.1, 1.6, 8, len / 2 + 0.8, r * 0.8, 0, 0xd5d9e2, { rz: Math.PI / 2 }), cyl(1.12, 1.12, 0.3, 8, len / 2 + 1.5, r * 0.8, 0, 0xff8a1f, { rz: Math.PI / 2 })];
    for (let x = -len * 0.38; x <= len * 0.4; x += len * 0.2) L.push(box(0.9, 0.8, 0.14, x, r + 0.2, r + 0.03, 0x3d6a9e));
    return L;
  };
  put(hab(9), 17, -16, 6);
  put(hab(7), 25, 3, 5);
  // control tower + radar dish
  put([cyl(1.5, 2.0, 8, 8, 0, 4, 0, 0xeeeef2), cyl(2.9, 2.2, 1.8, 8, 0, 8.9, 0, 0x3d6a9e), cyl(3.0, 3.0, 0.3, 8, 0, 10, 0, 0xff8a1f), cone(0.2, 2.5, 4, 0, 11.4, 0, 0xc4c9d4),
    ico(1.5, 1, 1.3, 10.9, 0, 0xd5d9e2, { sx: 0.25, ry: 0.4 })], -25, 17, 3.2);
  // landing pad with rocket
  put([cyl(5.5, 5.8, 0.3, 12, 0, 0.15, 0, 0x55585f), box(0.5, 0.05, 4, 0, 0.32, 0, 0xff8a1f), box(0.5, 0.05, 4, 0, 0.32, 0, 0xff8a1f, { ry: 1.2 }),
    cyl(1.2, 1.4, 3.6, 8, 0, 2.3, 0, 0xf4f4f6), cone(1.2, 2.2, 8, 0, 5.2, 0, 0xff8a1f), cyl(1.25, 1.25, 0.4, 8, 0, 3.4, 0, 0x3d6a9e),
    ...[0, 1, 2].map(i => box(0.2, 1.8, 1.0, Math.cos(i * 2.094) * 1.5, 1.2, Math.sin(i * 2.094) * 1.5, 0xff8a1f, { ry: -i * 2.094 }))], 12, 21, 5.8, 0);
  // solar panels, rover, flag, drums, crates, lamps
  [-1, 0, 1].forEach(i => P.push(...at([box(3.0, 0.12, 2.0, 0, 1.8, 0, 0x1f3a6e, { rx: -0.6 }), box(0.15, 1.8, 0.15, 0, 0.9, 0, 0xc4c9d4), box(3.1, 0.05, 0.1, 0, 1.8, 0, 0xc4c9d4, { rx: -0.6 })], -6 + i * 3.6, -26)));
  fp.push(-6, -26, 5.5);
  put([box(2.6, 0.7, 1.6, 0, 0.9, 0, 0xeeeef2), box(1.2, 0.7, 1.4, 0.5, 1.5, 0, 0x3d6a9e), box(2.6, 0.1, 0.1, 0, 1.0, 0.8, 0xff8a1f),
    ...[-1, 0, 1].flatMap(i => [-1, 1].map(s => cyl(0.45, 0.45, 0.35, 8, i * 0.95, 0.45, s * 0.95, 0x2a2a30, { rx: Math.PI / 2 }))), cyl(0.04, 0.04, 1.6, 4, -1.0, 2.0, 0.4, 0xc4c9d4)], 6, 14, 2.2, 0.8);
  put([cyl(0.08, 0.08, 4.5, 5, 0, 2.25, 0, 0xc4c9d4), box(1.6, 1.0, 0.06, 0.85, 3.9, 0, 0xff8a1f), box(0.5, 1.0, 0.07, 0.3, 3.9, 0, 0xf4f4f6)], 8, -6, 0.6, 0.3);
  [[22, -6], [23, -5]].forEach(([x, z]) => put([...barrel(0xeeeef2), cyl(0.46, 0.46, 0.15, 8, 0, 0.45, 0, 0xff8a1f)], x, z, 0.6, 0));
  put(crate(0.9, 0xc4c9d4), -6, 25, 0.8, 0.3); put(crate(0.9, 0xff8a1f), -4.9, 25.9, 0.8, 0.3);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; put(lantern(0x9fe3ff, 0x8a8f9a), Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0.4, 0); }
  for (let i = 0; i < 12; i++) {
    const a = rnd() * 6.28, r = 14 + rnd() * 20, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!fp.some((_, k) => k % 3 === 0 && Math.hypot(x - fp[k], z - fp[k + 1]) < fp[k + 2] + 1.5) && Math.hypot(x - DX, z - DZ) > DR + 1)
      P.push(...at(rock(0.6 + rnd() * 1.1, [0x6e6e78, 0x80808a][i % 2]), x, z));
  }

  const glass = new THREE.Mesh(dome.glass, new THREE.MeshLambertMaterial({ color: 0x9fd8ff, emissive: 0x1f4f78, emissiveIntensity: 0.9, transparent: true, opacity: 0.32, depthWrite: false, flatShading: true }));
  glass.position.set(DX, 1.0, DZ); glass.renderOrder = 2;   // after the opaque pass
  const sp = (trim) => ({ outfit: 'space', fixed: 0xf4f4f6, hat: 'space', face: 'full', scale: 0.8, trim });
  return finishCity('tokmond', {
    ground, parts: P, fp, walk: 27, heightAt: tH, bg: 0x05060f, leaderY: 0.9, extras: [glass],
    leaderOpts: { ...sp(0xff8a1f), medals: true, scale: 1.6, brow: 0.15 },
    variants: [
      { n: 15, palette: [0xffffff], geo: sp(0xff8a1f) },
      { n: 15, palette: [0xffffff], geo: { ...sp(0x2fb7c9), expr: 'surprised' } },
    ],
  });
}

// Plaza centres on the x axis
export function makeCities(scene) {
  const list = [makeTubetal(), makeInstad(), makeTokmond()];
  list.forEach((c, i) => { c.cx = (i - 1) * SPACING; c.group.position.set(c.cx, 0, 0); scene.add(c.group); });
  return list;
}

// =============================================================== Tokmond landmarks (replace assets/tokmond/*.glb)
// Plain geometries + colours, so the page decides the materials (bend, glow, bake). Parts: { g, c (hex), glow?, metal? }.
const part = (g, c, x = 0, y = 0, z = 0, o = {}, extra = {}) => { g.applyMatrix4(xf(x, y, z, o)); return { g, c, ...extra }; };
const sphereR = (r, det = 1) => new THREE.IcosahedronGeometry(r, det);

// the moon ball (radius 25.6, top just under the tiles): faceted rock with per-face colour and an inward-only dent noise
export function moonBallGeometry(R = 25.6) {
  const g = new THREE.IcosahedronGeometry(R, 3), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  const dent = q => -0.5 * (0.5 + 0.5 * Math.sin(q.x * 0.9 + 1.3) * Math.cos(q.z * 0.8) * Math.sin(q.y * 0.7 + 0.4));
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.setLength(R + dent(v)); p.setXYZ(i, v.x, v.y, v.z); }
  for (let i = 0; i < p.count; i += 3) {   // one colour per face: dark moon rock with lighter and darker patches
    const h = hash(i / 3 + 5); c.set(0x75708a).multiplyScalar(0.8 + 0.4 * h); if (h > 0.9) c.lerp(new THREE.Color(0x9a96a6), 0.5);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// glowing crystal spikes on the underside of the moon ball
export function moonCrystalsGeometry(R = 25.6, n = 18) {
  const gs = [], up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, polar = (0.12 + 0.55 * Math.sqrt((i + 0.5) / n)) * Math.PI * 0.5;   // fibonacci spiral round the south pole
    d.set(Math.sin(polar) * Math.cos(a), -Math.cos(polar), Math.sin(polar) * Math.sin(a));
    const h = 2 + 3.5 * hash(i + 9), r = 0.7 + 0.9 * hash(i + 31), g = new THREE.ConeGeometry(r, h, 5);
    g.applyMatrix4(new THREE.Matrix4().compose(d.clone().multiplyScalar(R - 0.4 + h / 2), q.setFromUnitVectors(up, d).clone(), new THREE.Vector3(1, 1, 1)));
    gs.push(g.toNonIndexed());
  }
  return mergeGeometries(gs);
}
// arrival crater with the cannonball (model units; the page scales it by 0.62)
export function kraterParts() {
  const P = [];
  P.push(part(new THREE.TorusGeometry(3.0, 0.8, 3, 10), 0x7e7b92, 0, 0.05, 0, { rx: Math.PI / 2, sz: 0.7 }));          // rim
  P.push(part(new THREE.CylinderGeometry(2, 2.2, 0.06, 10), 0x3d3b4a, 0, 0.03, 0));                                 // dark floor
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + 0.5, d = 2.2 + 1.3 * hash(i + 3), s = 0.15 + 0.2 * hash(i + 11); P.push(part(new THREE.OctahedronGeometry(s, 0), 0x666375, Math.cos(a) * d, s * 0.4, Math.sin(a) * d, { ry: a, sy: 0.7 })); }
  P.push(part(sphereR(1.6, 1), 0x2b2b33, 0, 0.75, 0, {}, { metal: 0.35 }));                                          // the cannonball
  P.push(part(new THREE.TorusGeometry(1.62, 0.11, 3, 12), 0xc79e4d, 0, 0.75, 0, { rx: Math.PI / 2 }, { metal: 0.35 })); // brass band
  P.push(part(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 4), 0x8c6b45, 0.8, 2.45, -0.2, { rz: -0.5 }));            // fuse
  P.push(part(sphereR(0.1, 0), 0xff9933, 1.08, 2.76, -0.2, {}, { glow: true }));                                      // spark
  return P;
}
// rocket "Heimweh I" on its launch tower; the tower stands on -x
export function rocketParts() {
  const P = [], steel = 0x6b7080, orange = 0xd97a3b, red = 0xd13838;
  P.push(part(new THREE.CylinderGeometry(2.3, 2.4, 0.4, 10), 0x54525e, 0, 0.2, 0));                                  // pad
  P.push(part(new THREE.CylinderGeometry(0.3, 0.55, 0.45, 8), 0x40404d, 0, 0.62, 0));                                // nozzle
  P.push(part(new THREE.CylinderGeometry(0.78, 0.78, 5.7, 10), 0xf0f0f5, 0, 3.4, 0, {}, { metal: 0.2 }));            // body
  P.push(part(new THREE.ConeGeometry(0.78, 0.9, 10), red, 0, 6.7, 0));                                               // nose
  for (const y of [2.3, 3.4, 4.5]) P.push(part(new THREE.CylinderGeometry(0.83, 0.83, 0.2, 10), red, 0, y, 0));       // stripes
  for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; P.push(part(new THREE.BoxGeometry(0.7, 1.9, 0.09), red, Math.cos(a) * 1.1, 1.35, Math.sin(a) * 1.1, { ry: -a })); }   // fins
  for (const y of [3.7, 4.4, 5.1]) P.push(part(new THREE.BoxGeometry(0.2, 0.2, 0.12), 0xffd973, 0, y, 0.78, {}, { glow: true }));   // lit windows on +z
  for (const [x, z] of [[-2.55, -0.6], [-2.55, 0.6], [-1.65, -0.6], [-1.65, 0.6]]) P.push(part(new THREE.BoxGeometry(0.12, 7.4, 0.12), orange, x, 4.1, z));   // tower posts
  for (const y of [1.2, 3.1, 5.0, 7.2]) P.push(part(new THREE.BoxGeometry(1.2, 0.1, 1.4), orange, -2.1, y, 0));      // tower decks
  for (const y of [2.9, 4.9]) P.push(part(new THREE.BoxGeometry(1.5, 0.1, 0.1), steel, -1.35, y, 0, {}, { metal: 0.35 }));   // service arms
  return P;
}
