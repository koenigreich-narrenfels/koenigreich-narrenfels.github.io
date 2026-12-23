// Weihnachtsmarkt (Tag 15, winner MARKT, idea losbrosartur): open land in the south-east corner between the ring road and the sea.
// No plot is used and no building moves. One merged mesh plus lights, signs and a swinging star. y = 0.05 is the ground of the lot.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const MARKT = { x0: 32, x1: 43, z0: 42, z1: 48, cx: 37.5, cz: 45 };   // tile edges (x1, z1 exclusive); cx/cz = the middle
export const inMarkt = (x, z) => x >= MARKT.x0 && x < MARKT.x1 && z >= MARKT.z0 && z < MARKT.z1;

const WOOD = 0x8a5632, DARK = 0x5c3820, LIGHT = 0xc99a62, SNOW = 0xf7fbff, GREEN = 0x2f7d46, RED = 0xd0322c, GOLD = 0xffc93c, CREAM = 0xfff1d0;

function sign(w, h, rows, bg = '#8f1d1d', edge = '#ffd23f') {   // rows: [text, px, y, colour]
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.lineWidth = 22; g.strokeStyle = edge; g.strokeRect(11, 11, c.width - 22, c.height - 22);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [text, px, y, col] of rows) { g.fillStyle = col; g.font = `900 ${px}px Arial`; g.fillText(text, 512, y * c.height, 940); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.8 }));
}

export function weihnachtsmarkt() {
  const g = new T.Group(); g.position.set(MARKT.cx, 0.05, MARKT.cz); g.name = 'weihnachtsmarkt';
  const geos = [], bulbs = [], BOX = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler();
  const add = (geo, col, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, at = null) => {
    const q = (geo.index ? geo.toNonIndexed() : geo.clone()); q.deleteAttribute('uv');
    q.applyMatrix4(M.compose(new T.Vector3(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), new T.Vector3(sx, sy, sz))); if (at) q.applyMatrix4(at);
    const c = new T.Color(col), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    q.setAttribute('color', new T.BufferAttribute(a, 3)); q.computeVertexNormals(); geos.push(q);
  };
  const box = (c, x, y, z, w, h, d, rx, ry, rz, at) => add(BOX, c, x, y, z, w, h, d, rx, ry, rz, at);
  const cyl = (c, x, y, z, r0, r1, h, at, n = 10) => add(new T.CylinderGeometry(r0, r1, h, n), c, x, y, z, 1, 1, 1, 0, 0, 0, at);
  const ball = (c, x, y, z, r, at) => add(new T.IcosahedronGeometry(r, 1), c, x, y, z, 1, 1, 1, 0, 0, 0, at);

  // trodden snow, a paved path from the arch at the beach (east) to the stalls and up to the ring road
  box(0xe9f1f6, 0, 0.0, 0, 10.8, 0.06, 5.8); box(0xd9c7a4, 0.9, 0.012, 0.15, 9, 0.06, 1.5); box(0xd9c7a4, -3.95, 0.013, -1.2, 0.9, 0.06, 3.4);

  // stalls: counter at the front (+z local), pitched striped roof with snow
  const stall = (x, z, yaw, stripe, goods, name) => {
    const at = new T.Matrix4().makeRotationY(yaw).setPosition(x, 0.03, z), b = (...a) => box(...a.slice(0, 7), 0, 0, 0, at);
    b(WOOD, 0, 0.22, 0.3, 1.36, 0.42, 0.1); b(LIGHT, 0, 0.45, 0.33, 1.46, 0.05, 0.24); b(DARK, 0, 0.42, -0.36, 1.36, 0.84, 0.06);
    for (const s of [-1, 1]) { b(WOOD, s * 0.65, 0.42, -0.03, 0.06, 0.84, 0.7); b(DARK, s * 0.68, 0.5, 0.33, 0.07, 1.0, 0.07); for (let i = 0; i < 4; i++) b(DARK, -0.51 + i * 0.34, 0.22, 0.355, 0.03, 0.4, 0.01); }
    const tilt = 0.5;
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(i % 2 ? CREAM : stripe, -0.735 + i * 0.21, 1.1, s * 0.24, 0.21, 0.05, 0.62, s * tilt, 0, 0, at);
    for (const s of [-1, 1]) box(SNOW, 0, 1.18, s * 0.17, 1.72, 0.06, 0.4, s * tilt, 0, 0, at);
    box(SNOW, 0, 1.27, 0, 1.74, 0.08, 0.16, 0, 0, 0, at);
    goods(at);
    const sg = sign(1.05, 0.2, [[name, 130, 0.54, '#fff4d6']], '#3d2413'); sg.position.set(0, 0.86, 0.53).applyMatrix4(at); sg.rotation.y = yaw; g.add(sg);
    for (let i = 0; i < 9; i++) bulbs.push([new T.Vector3(-0.8 + i * 0.2, 0.955 - 0.03 * (i % 2), 0.56).applyMatrix4(at), i]);
  };
  const mugs = at => { for (let i = 0; i < 6; i++) { cyl([RED, GREEN, GOLD][i % 3], -0.5 + i * 0.17, 0.53, 0.36, 0.05, 0.045, 0.11, at); cyl(0x5a1420, -0.5 + i * 0.17, 0.587, 0.36, 0.04, 0.04, 0.005, at); } cyl(0xb0b7c0, 0.44, 0.6, 0.0, 0.15, 0.13, 0.26, at, 14); cyl(0xb0b7c0, 0.44, 0.74, 0.0, 0.05, 0.16, 0.05, at, 14); };
  const gingerbread = at => { for (let i = 0; i < 5; i++) { box(0x9a5a2c, -0.5 + i * 0.24, 0.55, 0.36, 0.17, 0.15, 0.04, -0.25, 0, 0, at); box(i % 2 ? RED : SNOW, -0.5 + i * 0.24, 0.55, 0.385, 0.08, 0.05, 0.02, -0.25, 0, 0, at); } };
  const toys = at => { for (let i = 0; i < 5; i++) ball([RED, GOLD, 0x3c7dd8, GREEN, 0xb45ad0][i], -0.48 + i * 0.24, 0.54, 0.36, 0.075, at); };
  const candles = at => { for (let i = 0; i < 6; i++) { cyl([CREAM, RED][i % 2], -0.5 + i * 0.2, 0.53 + (i % 3) * 0.02, 0.36, 0.035, 0.035, 0.12 + (i % 3) * 0.04, at); ball(GOLD, -0.5 + i * 0.2, 0.62 + (i % 3) * 0.04, 0.36, 0.022, at); } };
  const nuts = at => { for (let i = 0; i < 4; i++) { cyl(LIGHT, -0.42 + i * 0.28, 0.52, 0.36, 0.1, 0.07, 0.09, at); ball(0x7a4524, -0.42 + i * 0.28, 0.56, 0.36, 0.075, at); } };
  stall(-2.75, -1.95, 0.35, RED, gingerbread, 'LEBKUCHEN'); stall(-0.85, -1.95, 0.35, GREEN, toys, 'KUGELN');
  stall(1.05, -1.95, 0.35, 0x3c7dd8, candles, 'KERZEN'); stall(2.95, -1.95, 0.35, RED, mugs, 'PUNSCH');
  stall(-4.6, 1.3, Math.PI / 2, GOLD, nuts, 'MANDELN');
  // small firs close the edge of the map
  for (let i = 0; i < 9; i++) { const x = -4 + i * 1.02, h = 0.62 + 0.16 * (i % 3); cyl(DARK, x, 0.1, 2.55, 0.05, 0.05, 0.2); for (const k of [0, 1]) add(new T.ConeGeometry(0.33 - k * 0.1, h * 0.62, 8), k ? 0x3a8f50 : 0x2c7a40, x, 0.2 + h * (0.3 + k * 0.36), 2.55); add(new T.ConeGeometry(0.1, 0.14, 8), SNOW, x, 0.2 + h * 0.96, 2.55); bulbs.push([new T.Vector3(x + 0.24, 0.3, 2.4), i], [new T.Vector3(x - 0.05, 0.2 + h * 0.6, 2.36), i + 2]); }

  const TX = -1.9, TZ = 0.55;
  // fir tree with snow, balls and a star
  cyl(DARK, TX, 0.2, TZ, 0.12, 0.15, 0.4); cyl(RED, TX, 0.12, TZ, 0.34, 0.28, 0.22);
  for (let k = 0; k < 5; k++) {
    const y = 0.62 + k * 0.42, r = 1.02 - k * 0.18; add(new T.ConeGeometry(r, 0.72, 11), k % 2 ? 0x2c7a40 : 0x27693a, TX, y, TZ, 1, 1, 1, 0, k * 0.4);
    for (let i = 0; i < 8 - k; i++) { const a = i / (8 - k) * 6.283 + k * 0.7, q = r * 0.82; ball([RED, GOLD, 0x3c7dd8, SNOW][(i + k) % 4], TX + Math.cos(a) * q, y - 0.25, TZ + Math.sin(a) * q, 0.062); bulbs.push([new T.Vector3(TX + Math.cos(a + 0.4) * q * 0.94, y - 0.18, TZ + Math.sin(a + 0.4) * q * 0.94), i + k]); }
  }
  add(new T.ConeGeometry(0.2, 0.2, 11), SNOW, TX, 2.6, TZ);
  [[0.75, -0.55, RED, GOLD, 0.26], [0.7, 0.62, GREEN, SNOW, 0.3], [1.05, 0.3, 0x3c7dd8, GOLD, 0.2], [0.2, 0.95, GOLD, RED, 0.22]].forEach(([x, z, c, r, s]) => { box(c, TX + x, 0.03 + s / 2, TZ + z, s, s, s, 0, 0.4); box(r, TX + x, 0.03 + s / 2, TZ + z, s * 1.03, s * 1.03, s * 0.22, 0, 0.4); });

  // barrel tables with mugs, a bench
  for (const [x, z] of [[1.2, 1.5], [3.4, 1.45], [0.2, -0.55]]) { cyl(WOOD, x, 0.25, z, 0.15, 0.15, 0.44); cyl(LIGHT, x, 0.49, z, 0.24, 0.24, 0.04, null, 14); cyl(RED, x + 0.08, 0.56, z, 0.045, 0.04, 0.1); cyl(GREEN, x - 0.09, 0.56, z + 0.05, 0.045, 0.04, 0.1); }

  // arch at the beach with the name of the idea giver, readable from both sides
  const AX = 4.95, east = new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(AX, 0, 0.1);
  for (const s of [-1, 1]) { box(DARK, s * 1.68, 1.2, 0, 0.13, 2.4, 0.13, 0, 0, 0, east); ball(GOLD, s * 1.68, 2.48, 0, 0.11, east); }
  box(DARK, 0, 1.98, 0, 3.5, 0.8, 0.07, 0, 0, 0, east); box(SNOW, 0, 2.41, 0, 3.6, 0.09, 0.2, 0, 0, 0, east);
  for (const s of [-1, 1]) { const m = sign(3.36, 0.72, [['WEIHNACHTSMARKT', 104, 0.36, '#fff4d6'], ['Idee: losbrosartur', 66, 0.75, '#ffd23f']]); m.position.set(AX + s * 0.045, 1.98, 0.1); m.rotation.y = s * Math.PI / 2; g.add(m); }
  for (let i = 0; i < 17; i++) bulbs.push([new T.Vector3(0 - 1.64 + i * 0.205, 1.55, 0.06).applyMatrix4(east), i]);

  // Manni's list from Tag 11 ("Weihnachtsmarkt: ganz unten"), now ticked
  { box(DARK, AX, 0.35, 2.3, 0.06, 0.7, 0.06, 0.06); const m = sign(0.62, 0.62, [['LISTE', 210, 0.18, '#3d2413'], ['1. Dächer', 130, 0.42, '#8a7a60'], ['2. Rathaus', 130, 0.6, '#8a7a60'], ['99. Markt ✓', 150, 0.82, '#1f7a35']], '#fff4d6', '#8a5632'); m.position.set(AX + 0.04, 0.78, 2.3); m.rotation.y = Math.PI / 2; g.add(m); }

  // light chains from four poles to the tree top
  const top = new T.Vector3(TX, 2.45, TZ);
  for (const [x, z] of [[-5.1, 2.3], [4.95, 1.78], [-5.1, -2.5], [4.95, -1.58]]) {
    const h = x > 0 ? 2.3 : 1.8; if (x < 0) box(DARK, x, 0.9, z, 0.08, 1.8, 0.08); const p = new T.Vector3(x, h, z);
    let prev = p; for (let i = 0; i <= 18; i++) { const u = i / 18, q = p.clone().lerp(top, u); q.y -= Math.sin(u * Math.PI) * 0.42; if (i) { const mid = q.clone().add(prev).multiplyScalar(0.5), d = q.clone().sub(prev); const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.clone().normalize())); box(0x2b2b30, mid.x, mid.y, mid.z, d.length(), 0.014, 0.014, e.x, e.y, e.z); } if (i && i < 18) bulbs.push([q.clone().add(new T.Vector3(0, -0.045, 0)), i]); prev = q; }
  }

  const mesh = new T.Mesh(mergeGeometries(geos), new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 })); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
  const star = new T.Mesh(new T.OctahedronGeometry(0.17), new T.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.9 })); star.scale.set(1, 1.5, 0.5); star.position.set(TX, 2.86, TZ); g.add(star);
  const lamps = new T.InstancedMesh(new T.IcosahedronGeometry(0.038, 1), new T.MeshBasicMaterial({ color: 0xffffff }), bulbs.length), col = new T.Color(); g.add(lamps);
  bulbs.forEach(([p], i) => lamps.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z)));
  const TINT = [0xffd76a, 0xff5a4a, 0x7be07b, 0x6ab8ff];
  const tick = t => {   // pure function of time: neighbours glow in turn
    bulbs.forEach(([, k], i) => lamps.setColorAt(i, col.setHex(TINT[k % 4]).multiplyScalar(0.75 + 0.6 * Math.max(0, Math.sin(t * 3 + k * 2.1))))); lamps.instanceColor.needsUpdate = true; star.rotation.y = t * 0.8;
  };
  tick(0);
  return { group: g, tick };
}
