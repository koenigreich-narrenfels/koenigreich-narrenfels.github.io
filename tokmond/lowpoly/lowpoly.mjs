// Low-poly town builders: flat shaded, vertex colored, no textures, very few draw calls.
import * as THREE from 'three';
import { wardrobeParts } from './wardrobe.mjs';
import { hairParts } from './hair.mjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const GROUND_SIZE = 200;
export const TOWN_RADIUS = 78;
export const RES_SCALE = 2.4;                 // original cartoon proportions (0.67 tall) scaled to ~1.6 m
export const PIVOT_LEG = 0.16 * RES_SCALE;    // hip height, local y
export const PIVOT_ARM = 0.39 * RES_SCALE;    // shoulder height, local y

export const SHIRT_PALETTE = [0xe4572e, 0xf3a712, 0x29a19c, 0x4f6db8, 0xa05cc4, 0xf2a0c0, 0x7cb518, 0xf4f1de, 0xd1495b, 0x3d405b];

const _c = new THREE.Color();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

export function rng(seed) {   // mulberry32: seeded so benchmark runs are comparable
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Shared by ground mesh and walkers: the town stays nearly flat, hills rise outside it.
export function groundHeight(x, z) {
  const r = Math.sqrt(x * x + z * z);
  const amp = 0.15 + 3.2 * sstep(62, 100, r);
  return amp * (Math.sin(x * 0.07 + 1.3) * Math.cos(z * 0.06) + 0.5 * Math.sin(x * 0.17 + z * 0.13 + 2.0));
}

function xf(x, y, z, o = {}) {
  _e.set(o.rx || 0, o.ry || 0, o.rz || 0);
  _q.setFromEuler(_e);
  return _m.compose(_p.set(x, y, z), _q, _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)).clone();
}

// Non-indexed + per-face normals + solid vertex color. Attribute set is identical for all parts so they merge.
function solid(geo, hex, mat4) {
  if (mat4) geo.applyMatrix4(mat4);
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  _c.set(hex);
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const box = (w, h, d, x, y, z, hex, o) => solid(new THREE.BoxGeometry(w, h, d), hex, xf(x, y, z, o));

export const cyl = (r1, r2, h, seg, x, y, z, hex, o) => solid(new THREE.CylinderGeometry(r1, r2, h, seg), hex, xf(x, y, z, o));
export const cone = (r, h, seg, x, y, z, hex, o) => solid(new THREE.ConeGeometry(r, h, seg), hex, xf(x, y, z, o));
export const ico = (r, det, x, y, z, hex, o) => solid(new THREE.IcosahedronGeometry(r, det), hex, xf(x, y, z, o));
export { solid, box, xf, sstep };

// ---------------------------------------------------------------- residents
// All numbers below are in the original "0.67 tall" cartoon units; the merged geometry is scaled at the end.
// Options (all optional; {} gives the plain benchmark resident):
//  outfit 'shirt'|'suit'|'space'|'viking', fixed (hex: clothing not tinted by instanceColor), hat 'none'|'cap'|'top'|'horned'|'space',
//  hair (hex|false), hairBack (hex, long hair behind), beard null|'short'|'big', beardColor, moustache (hex), face 'basic'|'full',
//  brow (radians, + = grumpy), belly (torso width factor), cape (hex), chain, medals, trim (hex), scale (1 = resident).
//  Job looks (Tokmond residents): helmet (neck ring + glass, default = hat 'space'), hat also 'chef'|'straw'|'beret'|'headset', hatColor (hex, fixed),
//  apron / vest (hex), scope (stethoscope), tie, penguin, glove (hex), prop 'wrench'|'hoe'|'scissors'|'book'|'guitar'|'bag'|'board'|'polish'|'wrap'
//  (props are part 4 = right arm, so they swing with it).
export function makeResidentGeometry(o = {}) {
  const parts = [];
  const add = (geo, hex, id, tint, m) => {
    const g = solid(geo, hex, m), n = g.attributes.position.count;
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1));
    g.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(tint), 1));
    parts.push(g);
  };
  const outfit = o.outfit || 'shirt', hat = o.hat || 'none', bl = o.belly ?? 1, full = o.face === 'full';
  const pg = !!o.penguin, helmet = o.helmet ?? hat === 'space';
  const SKIN = o.skin ?? (pg ? 0x1d1f2a : 0xf1c5a0), EYE = 0x1b1b22, W = 0xffffff;
  const space = outfit === 'space', trim = o.trim ?? 0xff8a1f;
  const cloth = pg ? 0x1d1f2a : o.fixed ?? W, ct = o.fixed == null && !pg ? 1 : 0;
  const pants = o.pants ?? (space ? 0xe6e6ea : outfit === 'suit' ? 0x1d1e26 : 0x3b4a6b);
  const shoe = pg ? 0xf29a1e : space ? 0x8a8f9a : 0x2a2a30, glove = o.glove ?? (pg ? 0x1d1f2a : space ? trim : SKIN);
  const hairHex = o.hair === undefined ? 0x4a3222 : o.hair;
  // expression: brow tilt (+ grumpy / - friendly), brow lift, mouth shape; o.brow overrides the tilt
  const E = { friendly: { brow: -0.15, dy: 0, mouth: 'smile' }, neutral: { brow: 0.03, dy: 0, mouth: 'flat' },
    surprised: { brow: -0.06, dy: 0.016, mouth: 'o' }, grumpy: { brow: 0.5, dy: -0.004, mouth: 'frown' } }[o.expr ?? 'friendly'];
  const faceZ = 0.108 * bl;   // chest front plane for flat decals
  const C = (r1, r2, h, seg) => new THREE.CylinderGeometry(r1, r2, h, seg);

  add(C(0.1, 0.115, 0.26, 8), cloth, 0, ct, xf(0, 0.29, 0, { sx: bl, sz: bl }));            // torso
  add(new THREE.IcosahedronGeometry(0.125, 1), SKIN, 0, 0, xf(0, 0.545, 0));                 // head
  for (const s of [-1, 1]) {
    if (full) {
      const by = (hat === 'horned' ? 0.592 : 0.602) + E.dy;   // horned helmet rim sits just above the brows
      add(new THREE.IcosahedronGeometry(0.024, 1), EYE, 0, 0, xf(s * 0.047, 0.556, 0.112, { sx: 0.72, sy: 1.15, sz: 0.5 }));   // owner reference: black eye with a light reflex
      add(new THREE.IcosahedronGeometry(0.0065, 0), W, 0, 0, xf(s * 0.047 + 0.007, 0.566, 0.124));
      // brow < 0 = friendly (inner ends up), > 0 = grumpy (inner ends down)
      add(new THREE.BoxGeometry(0.064, o.browH ?? 0.014, 0.016), o.browColor ?? (typeof hairHex === 'number' ? new THREE.Color(hairHex).multiplyScalar(0.5).getHex() : 0x2a2a2e), 0, 0,
        xf(s * 0.05, by, 0.112, { rz: s * (o.brow ?? E.brow) }));
      add(new THREE.IcosahedronGeometry(0.018, 1), 0xf08d86, 0, 0, xf(s * 0.078, 0.517, 0.09, { sy: 0.7, sz: 0.5 }));   // rosy round cheek
    } else {
      add(new THREE.IcosahedronGeometry(0.022, 0), EYE, 0, 0, xf(s * 0.045, 0.56, 0.113, { sx: 0.8, sy: 1.15, sz: 0.6 }));
    }
    const leg = s < 0 ? 1 : 2, arm = s < 0 ? 3 : 4;                                          // 1/3 = left (-x)
    add(new THREE.BoxGeometry(0.075, 0.115, 0.075), pants, leg, 0, xf(s * 0.055, 0.1025, 0));
    add(new THREE.BoxGeometry(0.08, 0.045, 0.11), shoe, leg, 0, xf(s * 0.055, 0.0225, 0.015));
    add(new THREE.BoxGeometry(0.05, 0.19, 0.05), cloth, arm, ct, xf(s * 0.15 * bl, 0.39 - 0.095, 0));
    add(new THREE.IcosahedronGeometry(0.034, 0), glove, arm, 0, xf(s * 0.15 * bl, 0.39 - 0.2, 0));
    if (o.moustache != null) {
      // chain of tapered facets: thick under the nose, sweeping out and (curl) up; z follows the head surface so it hugs the face
      const pts = [], N = 6;
      for (let i = 0; i <= N; i++) {
        const t = i / N, x = s * (0.008 + 0.1 * t), y = 0.508 - 0.022 * Math.sin(Math.PI * 0.9 * t) + (o.curl ? 0.07 * t ** 3 : 0);
        const zs = Math.sqrt(Math.max(0, 0.125 * 0.125 - x * x - (y - 0.545) ** 2));
        pts.push(new THREE.Vector3(x, y, zs + 0.014), 0.03 * (1 - t) + 0.009 * t);
      }
      for (let i = 0; i < N; i++) {
        const a = pts[i * 2], b = pts[i * 2 + 2], d = new THREE.Vector3().subVectors(b, a);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        add(new THREE.CylinderGeometry(pts[i * 2 + 3], pts[i * 2 + 1], d.length(), 5, 1, i < N - 1), o.moustache, 0, 0,
          new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
      }
    }
  }
  if (full) {
    add(new THREE.IcosahedronGeometry(0.018, 1), 0xe0987c, 0, 0, xf(0, 0.532, 0.124, { sy: 0.85, sz: 0.8 }));   // round nose
    if (!o.beard && o.moustache == null) {
      if (E.mouth === 'o') add(new THREE.IcosahedronGeometry(0.016, 0), 0x6a2020, 0, 0, xf(0, 0.498, 0.114, { sy: 1.3, sz: 0.6 }));
      else if (E.mouth === 'flat') add(new THREE.BoxGeometry(0.05, 0.008, 0.01), 0x8a3a3a, 0, 0, xf(0, 0.503, 0.114));
      else add(new THREE.TorusGeometry(0.022, 0.005, 4, 8, Math.PI), 0x8a3a3a, 0, 0, xf(0, 0.512, 0.113, { rz: E.mouth === 'frown' ? 0 : Math.PI }));   // smile = lower arc
    }
  }
  if (!o.hairStyle && !o.wear?.head && hairHex !== false && (hat === 'none' || hat === 'space' || hat === 'headset'))
    add(new THREE.SphereGeometry(0.133, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.55), hairHex, 0, 0, xf(0, 0.55, -0.012, { rx: -0.35 }));
  if (o.hairBack != null) add(new THREE.BoxGeometry(0.21, 0.15, 0.06), o.hairBack, 0, 0, xf(0, 0.5, -0.1));

  const bc = o.beardColor ?? 0x4a3222;
  if (o.beard === 'short') add(new THREE.IcosahedronGeometry(0.1, 0), bc, 0, 0, xf(0, 0.47, 0.04, { sy: 0.7, sz: 0.8 }));
  if (o.beard === 'big') {
    add(new THREE.IcosahedronGeometry(0.125, 0), bc, 0, 0, xf(0, 0.445, 0.07, { sy: 1.15, sz: 0.8 }));   // covers the chin
    for (const s of [-1, 1]) {
      if ((o.scale ?? 1) > 1.3) add(new THREE.IcosahedronGeometry(0.06, 0), bc, 0, 0, xf(s * 0.085, 0.5, 0.05));   // sideburns (leader only, tri budget)
      add(C(0.022, 0.014, 0.13, 5), bc, 0, 0, xf(s * 0.04, 0.33, 0.125));                        // braids
      add(new THREE.ConeGeometry(0.02, 0.05, 5), bc, 0, 0, xf(s * 0.04, 0.235, 0.125, { rx: Math.PI }));
    }
  }

  if (hat === 'cap') {
    // tilted back and raised so eyes and brows stay free
    const hc = o.hatColor ?? W, ht = o.hatColor == null ? 1 : 0;   // no hatColor = takes the instance colour
    add(new THREE.SphereGeometry(0.135, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), hc, 0, ht, xf(0, 0.595, -0.02, { rx: -0.35 }));
    add(new THREE.BoxGeometry(0.15, 0.012, 0.07), hc, 0, ht, xf(0, 0.628, 0.12, { rx: 0.15 }));
  } else if (hat === 'top') {
    add(C(0.085, 0.092, 0.17, 8), 0x141418, 0, 0, xf(0, 0.745, 0));
    add(C(0.16, 0.16, 0.014, 8), 0x141418, 0, 0, xf(0, 0.668, 0));
    add(C(0.095, 0.095, 0.035, 8), 0xc01f26, 0, 0, xf(0, 0.69, 0));                              // red band
  } else if (hat === 'horned') {
    add(new THREE.SphereGeometry(0.136, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.5), 0x9ea4ae, 0, 0, xf(0, 0.607, 0));
    add(new THREE.BoxGeometry(0.03, 0.09, 0.02), 0x9ea4ae, 0, 0, xf(0, 0.57, 0.138));            // nose guard
    add(C(0.14, 0.14, 0.02, 8), 0x6e4a2a, 0, 0, xf(0, 0.605, 0));                                // leather brim
    for (const s of [-1, 1]) {
      add(new THREE.ConeGeometry(0.032, 0.14, 5), 0xf0e6c8, 0, 0, xf(s * 0.175, 0.665, 0, { rz: -s * 0.9 }));
      add(new THREE.ConeGeometry(0.02, 0.1, 5), 0xf0e6c8, 0, 0, xf(s * 0.244, 0.757, 0, { rz: -s * 0.3 }));
    }
  } else if (hat === 'chef') {
    add(C(0.1, 0.095, 0.05, 8), W, 0, 0, xf(0, 0.62, 0));
    add(new THREE.IcosahedronGeometry(0.11, 0), W, 0, 0, xf(0, 0.7, 0, { sy: 0.9 }));
  } else if (hat === 'straw') {
    add(C(0.2, 0.2, 0.012, 10), 0xe3c77a, 0, 0, xf(0, 0.62, 0));
    add(C(0.1, 0.12, 0.09, 8), 0xe3c77a, 0, 0, xf(0, 0.665, 0));
  } else if (hat === 'beret') {
    add(C(0.135, 0.13, 0.045, 10), o.hatColor ?? 0x2e5a2a, 0, 0, xf(0.02, 0.6, 0, { rz: 0.25 }));
  } else if (hat === 'headset') {
    add(new THREE.TorusGeometry(0.13, 0.012, 4, 8, Math.PI), 0x222222, 0, 0, xf(0, 0.55, 0, { ry: Math.PI / 2 }));
    add(new THREE.BoxGeometry(0.28, 0.04, 0.05), 0x222222, 0, 0, xf(0, 0.55, 0));
    add(new THREE.BoxGeometry(0.012, 0.012, 0.08), 0x222222, 0, 0, xf(0.1, 0.5, 0.08));
  }
  if (helmet) add(C(0.115, 0.125, 0.04, 8), 0xf4f4f6, 0, 0, xf(0, 0.425, 0));                    // neck ring (glass bubble is a separate mesh)

  if (outfit === 'viking') {
    add(C(0.108, 0.12, 0.035, 8), 0x6e4a2a, 0, 0, xf(0, 0.2, 0, { sx: bl, sz: bl }));            // belt
    add(new THREE.BoxGeometry(0.04, 0.04, 0.014), 0xe2b93b, 0, 0, xf(0, 0.2, faceZ + 0.01));
    add(C(0.115, 0.13, 0.05, 8), 0xece4d2, 0, 0, xf(0, 0.405, 0));                               // fur collar
    if (o.cape != null) add(new THREE.BoxGeometry(0.25, 0.36, 0.025), o.cape, 0, 0, xf(0, 0.26, -0.125 * bl, { rx: 0.1 }));
  } else if (outfit === 'suit') {
    add(new THREE.BoxGeometry(0.075, 0.2, 0.012), 0xf4f4f0, 0, 0, xf(0, 0.31, faceZ));           // shirt front
    add(new THREE.BoxGeometry(0.028, 0.15, 0.012), 0xc01f26, 0, 0, xf(0, 0.3, faceZ + 0.006));   // tie
    if (o.chain) {
      add(new THREE.TorusGeometry(0.075, 0.009, 3, 8, Math.PI), 0xe2b93b, 0, 0, xf(0, 0.38, faceZ + 0.01, { rz: Math.PI }));
      add(C(0.03, 0.03, 0.012, 8), 0xe2b93b, 0, 0, xf(0, 0.295, faceZ + 0.012, { rx: Math.PI / 2 }));   // medallion
    }
  } else if (space) {
    if (!o.wear) add(C(0.109, 0.121, 0.04, 8), trim, 0, 0, xf(0, 0.2, 0, { sx: bl, sz: bl }));
    if (!o.wear) add(new THREE.BoxGeometry(0.085, 0.06, 0.012), trim, 0, 0, xf(0, 0.33, faceZ));
    add(new THREE.BoxGeometry(0.17, 0.22, 0.07), 0xc9ccd4, 0, 0, xf(0, 0.3, -0.14));             // backpack
    if (!o.wear) add(new THREE.BoxGeometry(0.17, 0.04, 0.072), trim, 0, 0, xf(0, 0.39, -0.14));
    if (o.medals) for (let i = 0; i < 3; i++) {
      add(C(0.017, 0.017, 0.01, 6), 0xf2c230, 0, 0, xf(-0.055 + i * 0.045, 0.37, faceZ + 0.012, { rx: Math.PI / 2 }));
      add(new THREE.BoxGeometry(0.014, 0.034, 0.008), i === 1 ? 0x2c63c9 : 0xc01f26, 0, 0, xf(-0.055 + i * 0.045, 0.4, faceZ + 0.008));
    }
  }

  // job extras (Tokmond): clothing over the suit, a penguin's belly and beak, a prop in the right hand
  if (o.apron != null) add(new THREE.BoxGeometry(0.17, 0.2, 0.03), o.apron, 0, 0, xf(0, 0.27, 0.118 * bl));
  if (o.vest != null) add(new THREE.BoxGeometry(0.235, 0.17, 0.24), o.vest, 0, 0, xf(0, 0.32, 0));
  if (o.tie) add(new THREE.BoxGeometry(0.03, 0.14, 0.012), 0xc0392b, 0, 0, xf(0, 0.33, faceZ + 0.008));
  if (o.scope) {
    add(new THREE.TorusGeometry(0.07, 0.008, 4, 8), 0x333344, 0, 0, xf(0, 0.38, 0.1, { rx: Math.PI / 2.4 }));
    add(new THREE.IcosahedronGeometry(0.018, 0), 0xcccccc, 0, 0, xf(0, 0.3, 0.125));
  }
  if (pg) {
    add(new THREE.IcosahedronGeometry(0.1, 1), W, 0, 0, xf(0, 0.29, 0.05, { sy: 1.3, sz: 0.7 }));     // belly
    add(new THREE.SphereGeometry(0.1, 8, 5), W, 0, 0, xf(0, 0.535, 0.03, { sz: 0.85 }));                // face patch
    add(new THREE.ConeGeometry(0.025, 0.07, 5), 0xf29a1e, 0, 0, xf(0, 0.515, 0.14, { rx: Math.PI / 2 })); // beak
  }
  if (o.prop === 'bag') add(new THREE.BoxGeometry(0.1, 0.12, 0.05), 0x6b4a2f, 0, 0, xf(0.17 * bl, 0.2, 0));   // postman's bag on the hip
  else if (o.prop) {
    const hx = 0.15 * bl, hy = 0.19, Pr = (g, hex, x, y, z, m) => add(g, hex, 4, 0, xf(hx + x, hy + y, z, m));   // part 4 = right arm
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    if (o.prop === 'wrench') { Pr(B(0.02, 0.02, 0.16), 0x999999, 0, 0, 0.08); Pr(B(0.06, 0.03, 0.03), 0x999999, 0, 0, 0.17); }
    else if (o.prop === 'hoe') {   // handle leans forward, blade near the ground when the arm hangs
      Pr(C(0.012, 0.012, 0.5, 5), 0x8a6a44, 0, -0.02, 0.12, { rx: -0.55 }); Pr(B(0.1, 0.02, 0.07), 0x8f949a, 0, -0.23, 0.25);
    }
    else if (o.prop === 'scissors') { Pr(B(0.01, 0.01, 0.12), 0xbbbbbb, 0.01, 0, 0.06, { ry: 0.2 }); Pr(B(0.01, 0.01, 0.12), 0xbbbbbb, -0.01, 0, 0.06, { ry: -0.2 }); }
    else if (o.prop === 'book') Pr(B(0.1, 0.03, 0.13), 0x9b3a2a, 0, 0, 0.08);
    else if (o.prop === 'guitar') { Pr(new THREE.IcosahedronGeometry(0.07, 0), 0xb5651d, 0, 0.05, 0.08, { sz: 0.4 }); Pr(B(0.02, 0.02, 0.2), 0x3a2a1e, 0, 0.05, 0.2); }
    else if (o.prop === 'board') Pr(B(0.1, 0.01, 0.07), 0x2f8a4a, 0, 0, 0.05);
    else if (o.prop === 'polish') Pr(B(0.025, 0.04, 0.025), 0xe83e8c, 0, 0, 0.03);
    else if (o.prop === 'wrap') Pr(new THREE.ConeGeometry(0.04, 0.12, 5), 0xe8c27a, 0, 0, 0.08, { rx: Math.PI });
  }

  if (o.wear) for (const p of wardrobeParts(THREE, o.wear))
    add(p.geo.clone(), p.color, 0, 0, xf(p.x, p.y, p.z, { rx:p.rx, ry:p.ry, rz:p.rz }));
  if (o.hairStyle && !o.wear?.head && (!o.hat || o.hat === 'none' || o.hat === 'space' || o.hat === 'headset')) for (const p of hairParts(THREE, o.hairStyle, o.hairColor, helmet))
    add(p.geo.clone(), p.color, 0, 0, xf(p.x, p.y, p.z, { rx:p.rx, ry:p.ry, rz:p.rz }));
  const geo = mergeGeometries(parts);
  const k = RES_SCALE * (o.scale ?? 1);
  geo.scale(k, k, k);
  geo.userData.tris = geo.attributes.position.count / 3;
  return geo;
}

// Glass bubble for 'space' residents: its own transparent mesh that shares the resident's instanceMatrix.
export function makeHelmetGlassGeometry(scale = 1) {
  const g = new THREE.SphereGeometry(0.17, 8, 5)   // 64 triangles (was 10x7 = 120): 1000 residents cost 56k triangles less;
  const k = RES_SCALE * scale;
  g.translate(0, 0.555, 0.005);
  // per-vertex alpha: nearly clear in front of the face, tinted toward the sides and back
  const p = g.attributes.position, col = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const a = 0.34 - 0.27 * sstep(0.15, 0.6, (p.getZ(i) - 0.005) / 0.17);
    col.set([0.81, 0.92, 1, a], i * 4);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.scale(k, k, k);
  return g;
}
export function makeHelmetGlass(src, scale = 1) {
  const g = makeHelmetGlassGeometry(scale);
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, flatShading: true });
  const mesh = new THREE.InstancedMesh(g, m, src.instanceMatrix.count);
  mesh.instanceMatrix = src.instanceMatrix;   // one buffer, one upload
  mesh.count = src.count; mesh.frustumCulled = false; mesh.renderOrder = 2;
  return mesh;
}

// Walk cycle lives in the vertex shader. Only aTint=1 vertices take instanceColor (default three would tint everything).
// `scale` must match the geometry's option so the hip/shoulder pivots line up.
export function makeResidentMaterial(scale = 1) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const uTime = { value: 0 };
  mat.userData.uTime = uTime;
  mat.customProgramCacheKey = () => 'lowpoly-resident-v3-' + scale;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uTime;
attribute float aPart; attribute float aTint; attribute float aPhase; attribute float aSpeed; attribute float aState;`)
      .replace('#include <color_vertex>', 'vColor = color * mix(vec3(1.0), instanceColor.xyz, aTint);')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
float wC = 1.0, wS = 0.0, wPy = 0.0;
if (aPart > 0.5) {
  // aState: 0 walk, 1 idle, 2 work (both arms hack up and down, legs still), 3 sit, 4 walk with a tool held out front
  float sw = sin(uTime * aSpeed * 6.0 + aPhase);
  float walk = 1.0 - step(0.5, aState) + step(3.5, aState), carry = step(3.5, aState);
  float work = step(1.5, aState) - step(2.5, aState), sit = step(2.5, aState) - step(3.5, aState);
  float isArm = step(2.5, aPart);
  float side = mod(aPart, 2.0) > 0.5 ? 1.0 : -1.0;   // parts 1,3 = left
  float legAng = walk * side * sw * 0.65 - sit * 1.45;
  float armAng = walk * (1.0 - carry) * (-side * sw * 0.55) - carry * 0.5 - work * (0.45 + abs(sw)) - sit * 0.35;   // arms swing against legs; negative = forward
  float ang = mix(legAng, armAng, isArm);
  wPy = mix(${(PIVOT_LEG * scale).toFixed(4)}, ${(PIVOT_ARM * scale).toFixed(4)}, isArm);
  wC = cos(ang); wS = sin(ang);
  objectNormal = vec3(objectNormal.x, objectNormal.y * wC - objectNormal.z * wS, objectNormal.y * wS + objectNormal.z * wC);
}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 pp = transformed - vec3(0.0, wPy, 0.0);
  transformed = vec3(pp.x, pp.y * wC - pp.z * wS, pp.y * wS + pp.z * wC) + vec3(0.0, wPy, 0.0); }`);
  };
  return mat;
}

export function makeBlobShadows(max) {
  const geo = new THREE.CircleGeometry(0.5, 8);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.InstancedMesh(geo, mat, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const a = mesh.instanceMatrix.array;
  for (let i = 0; i < max; i++) { a[i * 16] = 1; a[i * 16 + 5] = 1; a[i * 16 + 10] = 1; a[i * 16 + 15] = 1; }
  mesh.frustumCulled = false;   // instance bounding sphere is computed once and goes stale
  mesh.renderOrder = 1;
  mesh.castShadow = false;
  return mesh;
}

// Several resident variants, each ONE InstancedMesh (+ optional glass), sharing one blob-shadow mesh.
// variants: [{ n, max, geo: makeResidentGeometry opts, palette, speed: [min, max] }]
// opts: avoid ([x,z,r,...] circles waypoints skip), cx/cz/radius (walk disc), heightAt(x,z), seed
export function makeCrowd(parent, variants, opts = {}) {
  const avoid = opts.avoid || [], R = opts.radius ?? TOWN_RADIUS, cx = opts.cx ?? 0, cz = opts.cz ?? 0;
  const hAt = opts.heightAt || groundHeight, rnd = rng(opts.seed ?? 1234);
  const total = variants.reduce((s, v) => s + (v.max ?? v.n), 0);
  const shadows = makeBlobShadows(total), B = shadows.instanceMatrix.array;
  const crowds = [];
  let off = 0;

  function pickTarget(c, i) {
    let x = 0, z = 0;
    for (let t = 0; t < 8; t++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * R;
      x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r;
      let ok = true;
      for (let k = 0; k < avoid.length; k += 3) {
        const dx = x - avoid[k], dz = z - avoid[k + 1];
        if (dx * dx + dz * dz < avoid[k + 2] * avoid[k + 2]) { ok = false; break; }
      }
      if (ok) break;
    }
    c.tx[i] = x; c.tz[i] = z;
  }

  for (const v of variants) {
    const max = v.max ?? v.n, go = v.geo || {}, sc = go.scale ?? 1, pal = v.palette || SHIRT_PALETTE, sp = v.speed || [0.9, 1.6];
    const geo = makeResidentGeometry(go), mat = makeResidentMaterial(sc);
    const c = {
      off, mat, mesh: null, glass: null, tris: geo.userData.tris,
      px: new Float32Array(max), pz: new Float32Array(max), tx: new Float32Array(max), tz: new Float32Array(max), hd: new Float32Array(max),
      aPhase: new Float32Array(max), aSpeed: new Float32Array(max),
    };
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(c.aPhase, 1));
    geo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(c.aSpeed, 1));
    geo.setAttribute('aState', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));   // 0 = walk
    const mesh = c.mesh = new THREE.InstancedMesh(geo, mat, max);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    const A = mesh.instanceMatrix.array;
    for (let i = 0; i < max; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * R;
      c.px[i] = cx + Math.cos(a) * r; c.pz[i] = cz + Math.sin(a) * r;
      c.aPhase[i] = rnd() * Math.PI * 2;
      c.aSpeed[i] = sp[0] + rnd() * (sp[1] - sp[0]);   // m/s, also drives the stride frequency
      pickTarget(c, i);
      c.hd[i] = Math.atan2(c.tx[i] - c.px[i], c.tz[i] - c.pz[i]);
      A[i * 16 + 5] = 1; A[i * 16 + 15] = 1;   // constant matrix entries, set once
      mesh.setColorAt(i, _c.set(pal[(rnd() * pal.length) | 0]));
      const b = (off + i) * 16, s = v.blob ?? sc;
      B[b] = B[b + 5] = B[b + 10] = s;
    }
    mesh.instanceColor.needsUpdate = true;
    mesh.count = v.n;
    parent.add(mesh);
    if (go.hat === 'space') { c.glass = makeHelmetGlass(mesh, sc); parent.add(c.glass); }
    crowds.push(c);
    off += max;
  }
  shadows.count = crowds.reduce((s, c) => s + c.mesh.count, 0);
  parent.add(shadows);
  // blob slots are contiguous per variant only while no variant is trimmed; setCount is single-variant only
  const TWO_PI = Math.PI * 2;
  function update(dt, time) {
    for (const c of crowds) {
      c.mat.userData.uTime.value = time;
      const A = c.mesh.instanceMatrix.array, cnt = c.mesh.count, { px, pz, tx, tz, hd, aSpeed } = c;
      for (let i = 0; i < cnt; i++) {
        let dx = tx[i] - px[i], dz = tz[i] - pz[i];
        if (dx * dx + dz * dz < 0.36) { pickTarget(c, i); dx = tx[i] - px[i]; dz = tz[i] - pz[i]; }
        const inv = 1 / (Math.sqrt(dx * dx + dz * dz) + 1e-6), step = aSpeed[i] * dt;
        px[i] += dx * inv * step; pz[i] += dz * inv * step;
        let diff = Math.atan2(dx, dz) - hd[i];
        diff -= TWO_PI * Math.round(diff / TWO_PI);
        hd[i] += diff * Math.min(1, dt * 8);   // smooth turn
        const cs = Math.cos(hd[i]), sn = Math.sin(hd[i]), y = hAt(px[i], pz[i]), o = i * 16, b = (c.off + i) * 16;
        A[o] = cs; A[o + 2] = -sn; A[o + 8] = sn; A[o + 10] = cs; A[o + 12] = px[i]; A[o + 13] = y; A[o + 14] = pz[i];
        B[b + 12] = px[i]; B[b + 13] = y + 0.04; B[b + 14] = pz[i];
      }
      // upload only the live part of the buffers
      c.mesh.instanceMatrix.clearUpdateRanges();
      c.mesh.instanceMatrix.addUpdateRange(0, cnt * 16);
      c.mesh.instanceMatrix.needsUpdate = true;
    }
    shadows.instanceMatrix.needsUpdate = true;
  }
  function setCount(k) {
    const c = crowds[0]; k = Math.min(Math.max(0, k | 0), c.mesh.instanceMatrix.count);
    c.mesh.count = shadows.count = k;
    if (c.glass) c.glass.count = k;
  }
  const meshes = crowds.map(c => c.mesh);
  return { meshes, glass: crowds.map(c => c.glass).filter(Boolean), shadows, update, setCount, max: total, trisPerResident: crowds[0].tris, variantTris: crowds.map(c => c.tris) };
}

// Benchmark entry point: one plain variant. Same return shape as before.
export function makeResidents(scene, n, opts = {}) {
  const max = Math.max(opts.max ?? 5000, n);
  const c = makeCrowd(scene, [{ n, max }], opts);
  return { mesh: c.meshes[0], shadows: c.shadows, update: c.update, setCount: c.setCount, max, trisPerResident: c.trisPerResident };
}

// A single large figure that idles in place (slow bob + sway); no walk cycle (aSpeed 0).
export function makeLeader(parent, geoOpts, x, y, z, ry = 0, color = 0xffffff) {
  const sc = geoOpts.scale ?? 1.6;
  const geo = makeResidentGeometry({ ...geoOpts, scale: sc }), mat = makeResidentMaterial(sc);
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
  geo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
  geo.setAttribute('aState', new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
  const mesh = new THREE.InstancedMesh(geo, mat, 1);
  mesh.setColorAt(0, _c.set(color));
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  const A = mesh.instanceMatrix.array;
  A[5] = 1; A[15] = 1;
  parent.add(mesh);
  const glass = geoOpts.hat === 'space' ? makeHelmetGlass(mesh, sc) : null;
  if (glass) parent.add(glass);
  function update(t) {
    const r = ry + 0.12 * Math.sin(t * 0.6), c = Math.cos(r), s = Math.sin(r);
    A[0] = c; A[2] = -s; A[8] = s; A[10] = c; A[12] = x; A[13] = y + 0.04 * Math.sin(t * 1.7); A[14] = z;
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { mesh, glass, update, tris: geo.userData.tris };
}


// Pooled figures for pages that own the simulation (movement comes from outside, e.g. a scene-graph proxy per resident).
// One look (makeResidentGeometry opts) = one variant = InstancedMesh chunks of `chunk` slots that share one vertex buffer.
// Helmet glass and blob shadows are pooled across variants, so a town with V looks costs about V + 2 draw calls.
// add() -> handle, place(h, matrix16 | null = hidden), setState(h, state, speed), remove(h), update(time).
// No raycast API on purpose: a page that bends the world in its vertex shader must pick in screen space.
export function makeFigureSet(parent, { chunk = 256, blob = 0.4 } = {}) {
  const HIDE = new Float32Array(16);   // all zeros: degenerate matrix, nothing drawn
  const BIG = new THREE.Sphere(new THREE.Vector3(), 1e5);   // instances move: three's cached bounding sphere would go stale
  const variants = new Map(), mats = new Map(), glassPools = new Map(), noRay = () => {};
  function pool(make) {
    const chunks = [];
    return {
      chunks,
      alloc() {
        let c = chunks.find(k => k.free.length || k.top < chunk);
        if (!c) { c = { mesh: make(), free: [], top: 0, dirty: false }; c.mesh.userData.crowd = true; chunks.push(c); parent.add(c.mesh); }
        const i = c.free.length ? c.free.pop() : c.top++;
        c.mesh.count = c.top;
        return { c, i };
      },
      free(s) { s.c.mesh.instanceMatrix.array.set(HIDE, s.i * 16); s.c.free.push(s.i); s.c.dirty = true; },
    };
  }
  const blobPool = pool(() => {
    const m = makeBlobShadows(chunk);
    m.instanceMatrix.array.fill(0); m.raycast = noRay; m.material.userData.aoHide = true;
    return m;
  });
  const glassPool = scale => {
    if (!glassPools.has(scale)) {
      const g = makeHelmetGlassGeometry(scale), m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, flatShading: true });
      m.userData.aoHide = true;
      glassPools.set(scale, pool(() => {
        const mesh = new THREE.InstancedMesh(g, m, chunk);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceMatrix.array.fill(0);
        mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.raycast = noRay;
        return mesh;
      }));
    }
    return glassPools.get(scale);
  };
  function variantFor(key, o) {
    let v = variants.get(key); if (v) return v;
    const sc = o.scale ?? 1, base = makeResidentGeometry(o);
    base.computeBoundingSphere();
    if (!mats.has(sc)) mats.set(sc, makeResidentMaterial(sc));
    v = { base, mat: mats.get(sc), tris: base.userData.tris, n: 0, glass: (o.helmet ?? o.hat === 'space') ? glassPool(sc) : null };
    v.pool = pool(() => {
      const g = new THREE.BufferGeometry();
      for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);   // vertex buffers are shared by all chunks
      for (const k of ['aPhase', 'aSpeed', 'aState']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(chunk), 1));
      g.boundingSphere = base.boundingSphere;
      const m = new THREE.InstancedMesh(g, v.mat, chunk);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceMatrix.array.fill(0);
      m.setColorAt(0, _c.set(0xffffff)); m.instanceColor.array.fill(1);
      m.frustumCulled = false; m.castShadow = false; m.boundingSphere = BIG;
      return m;
    });
    variants.set(key, v);
    return v;
  }
  function add(geoOpts, color, { state = 1, speed = 1, phase = 0, data = null } = {}) {
    const v = variantFor(JSON.stringify(geoOpts), geoOpts), s = v.pool.alloc(), m = s.c.mesh;
    _c.set(color); m.instanceColor.setXYZ(s.i, _c.r, _c.g, _c.b); m.instanceColor.needsUpdate = true;
    s.c.mesh.geometry.attributes.aPhase.array[s.i] = phase;
    v.n++;
    const h = { v, s, g: v.glass ? v.glass.alloc() : null, b: blobPool.alloc(), m: new Float32Array(16).fill(NaN), data };
    setState(h, state, speed);
    return h;
  }
  function setState(h, state, speed) {
    const g = h.s.c.mesh.geometry.attributes;
    if (g.aState.array[h.s.i] === state && g.aSpeed.array[h.s.i] === speed) return;
    g.aState.array[h.s.i] = state; g.aSpeed.array[h.s.i] = speed; g.aState.needsUpdate = g.aSpeed.needsUpdate = true;
  }
  function put(s, e) { s.c.mesh.instanceMatrix.array.set(e, s.i * 16); s.c.dirty = true; }
  function place(h, e) {
    e = e || HIDE;
    let same = true;
    for (let k = 0; k < 16; k++) if (h.m[k] !== e[k]) { same = false; break; }
    if (same) return;
    h.m.set(e);
    put(h.s, e); if (h.g) put(h.g, e);
    if (e === HIDE) put(h.b, HIDE);
    else {   // flat disc under the feet, as wide as the figure
      const k = Math.hypot(e[0], e[1], e[2]) * blob;
      put(h.b, [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, e[12], e[13] + 0.02, e[14], 1]);
    }
  }
  function remove(h) {
    h.v.pool.free(h.s); if (h.g) h.v.glass.free(h.g); blobPool.free(h.b); h.v.n--;
    h.m.fill(NaN); h.dead = true;
  }
  function flush(p) {
    for (const c of p.chunks) if (c.dirty) {
      const a = c.mesh.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, c.top * 16); a.needsUpdate = true; c.dirty = false;
    }
  }
  function update(time) {
    for (const m of mats.values()) m.userData.uTime.value = time;
    for (const v of variants.values()) flush(v.pool);
    for (const p of glassPools.values()) flush(p);
    flush(blobPool);
  }
  function stats() {
    let figures = 0, tris = 0, calls = 0;
    for (const v of variants.values()) { figures += v.n; tris += v.n * v.tris; calls += v.pool.chunks.length; }
    for (const p of glassPools.values()) calls += p.chunks.length;
    return { variants: variants.size, figures, tris, drawCalls: calls + blobPool.chunks.length };
  }
  return { add, place, setState, remove, update, stats };
}

// ---------------------------------------------------------------- environment
export function makeGround({ size = GROUND_SIZE, seg = 64 } = {}) {
  const g0 = new THREE.PlaneGeometry(size, size, seg, seg);
  g0.rotateX(-Math.PI / 2);
  const p0 = g0.attributes.position;
  for (let i = 0; i < p0.count; i++) p0.setY(i, groundHeight(p0.getX(i), p0.getZ(i)));
  const g = g0.toNonIndexed();
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const tones = [0x86bf5e, 0x93c96a, 0x7ab356], dirt = new THREE.Color(0xcdb98a), hill = new THREE.Color(0x66985a), rock = new THREE.Color(0x9c9a90);
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    _c.set(tones[(h * 3) | 0]);
    if (Math.sin(cx * 0.05 + 1) * Math.sin(cz * 0.06 + 2) > 0.72) _c.lerp(dirt, 0.8);
    _c.lerp(hill, sstep(70, 100, Math.sqrt(cx * cx + cz * cz)) * 0.8);
    _c.lerp(rock, sstep(1.4, 3.2, cy) * 0.7);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = _c.r; col[(i + k) * 3 + 1] = _c.g; col[(i + k) * 3 + 2] = _c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.receiveShadow = true;
  return mesh;
}

// Gable roof as a triangular prism along z, built by hand (BoxGeometry has no ridge).
export function prism(w, h, d, hex, x, y, z) {
  const a = [-w / 2, 0, -d / 2], b = [w / 2, 0, -d / 2], c = [0, h, -d / 2], dd = [-w / 2, 0, d / 2], e = [w / 2, 0, d / 2], f = [0, h, d / 2];
  const tris = [dd, e, f, b, a, c, e, b, c, e, c, f, a, dd, f, a, f, c];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  return solid(g, hex, xf(x, y, z));
}

// returns { mesh, footprints: flat [x, z, radius, ...] }
export function makeHouses({ count = 40, seed = 7, radius = 70 } = {}) {
  const rnd = rng(seed), parts = [], fp = [];
  const walls = [0xf2e3c6, 0xf4d98c, 0xf0b79a, 0xa9cde3, 0xb7dfc0, 0xf3c6c6], roofs = [0xc4553a, 0x9c4a3a, 0x5b6f8f, 0xd2793a];
  for (let tries = 0; fp.length / 3 < count && tries < 5000; tries++) {
    const w = 5 + rnd() * 3, d = 5 + rnd() * 3, h = 3 + rnd() * 1.2;
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * radius, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const fr = Math.hypot(w, d) / 2 + 1.5;
    let ok = true;
    for (let k = 0; k < fp.length; k += 3) if (Math.hypot(x - fp[k], z - fp[k + 1]) < fr + fp[k + 2] + 1) { ok = false; break; }
    if (!ok) continue;
    fp.push(x, z, fr);
    const wall = walls[(rnd() * walls.length) | 0], roof = roofs[(rnd() * roofs.length) | 0];
    const rot = ((rnd() * 4) | 0) * Math.PI / 2 + (rnd() - 0.5) * 0.3;
    const gy = groundHeight(x, z), M = xf(x, gy, z, { ry: rot });
    const hp = [
      box(w, h + 0.5, d, 0, (h - 0.5) / 2, 0, wall),                  // wall sunk 0.5 below ground to hide terrain gaps
      prism(w + 0.7, 1.4 + rnd() * 0.8, d + 0.7, roof, 0, h, 0),
      box(0.6, 1.4, 0.6, w * 0.25, h + 1.0, d * 0.15, 0x7a6a5e),      // chimney
      box(1.1, 2.0, 0.12, 0, 1.0, d / 2 + 0.03, 0x6b4226),             // door
    ];
    for (const s of [-1, 1]) {
      hp.push(box(1.0, 1.0, 0.12, s * (w / 2 - 1.3), h * 0.6, d / 2 + 0.03, 0x7fb8d8));
      hp.push(box(1.0, 1.0, 0.12, s * (w / 2 - 1.3), h * 0.6, -d / 2 - 0.03, 0x7fb8d8));
      hp.push(box(0.12, 1.0, 1.0, s * (w / 2 + 0.03), h * 0.6, 0, 0x7fb8d8));
    }
    for (const g of hp) { g.applyMatrix4(M); parts.push(g); }
  }
  const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, footprints: Float32Array.from(fp) };
}

function scatter(count, seed, avoid, pad, radius) {
  const rnd = rng(seed), out = [];
  for (let tries = 0; out.length < count && tries < count * 40; tries++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * radius, x = Math.cos(a) * r, z = Math.sin(a) * r;
    let ok = true;
    for (let k = 0; k < avoid.length; k += 3) {
      const dx = x - avoid[k], dz = z - avoid[k + 1], rr = avoid[k + 2] + pad;
      if (dx * dx + dz * dz < rr * rr) { ok = false; break; }
    }
    if (ok) out.push({ x, z, a: rnd() * Math.PI * 2, s: 0.8 + rnd() * 0.7, v: rnd(), w: rnd() });
  }
  return out;
}

// two InstancedMeshes (crowns, trunks), 24 + 20 tris per tree
export function makeTrees({ count = 300, seed = 21, avoid = [], radius = 95 } = {}) {
  const crownGeo = mergeGeometries([
    solid(new THREE.ConeGeometry(1.5, 2.4, 6), 0xdddddd, xf(0, 2.4, 0)),
    solid(new THREE.ConeGeometry(1.05, 2.0, 6), 0xffffff, xf(0, 3.7, 0)),
  ]);
  const trunkGeo = solid(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 5), 0x7a5230, xf(0, 0.7, 0));
  const pts = scatter(count, seed, avoid, 2.5, radius);
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), pts.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), pts.length);
  const greens = [0x5fa04e, 0x4e9150, 0x6fb05a, 0x3f8a5a].map(h => new THREE.Color(h));
  pts.forEach((t, i) => {
    _m.compose(_p.set(t.x, groundHeight(t.x, t.z), t.z), _q.setFromAxisAngle(_s.set(0, 1, 0), t.a), _s.set(t.s, t.s * (0.85 + t.w * 0.4), t.s));
    crowns.setMatrixAt(i, _m); trunks.setMatrixAt(i, _m);
    crowns.setColorAt(i, greens[(t.v * greens.length) | 0]);
  });
  crowns.castShadow = trunks.castShadow = true;
  return { crowns, trunks };
}

export function makeRocks({ count = 40, seed = 33, avoid = [], radius = 95 } = {}) {
  const base = new THREE.IcosahedronGeometry(1, 0);   // already non-indexed
  base.deleteAttribute('uv');
  const n = base.attributes.position.count, col = new Float32Array(n * 3), r = rng(5);
  for (let i = 0; i < n; i += 3) {
    _c.set(0x8d8b84).multiplyScalar(0.8 + r() * 0.4);   // per-face shade
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = _c.r; col[(i + k) * 3 + 1] = _c.g; col[(i + k) * 3 + 2] = _c.b; }
  }
  base.setAttribute('color', new THREE.BufferAttribute(col, 3));
  base.computeVertexNormals();
  const pts = scatter(count, seed, avoid, 1.5, radius);
  const mesh = new THREE.InstancedMesh(base, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), pts.length);
  pts.forEach((t, i) => {
    const s = 0.6 + t.s;
    _m.compose(_p.set(t.x, groundHeight(t.x, t.z) + 0.1, t.z), _q.setFromEuler(_e.set(t.v, t.a, 0)), _s.set(s * 1.2, s * 0.6, s));
    mesh.setMatrixAt(i, _m);
  });
  mesh.castShadow = true;
  return mesh;
}

// Sun with a shadow map fitted to the town. Static scene, so the map is rendered once (autoUpdate off).
export function makeLighting(scene, { shadowSize = 2048, extent = 90 } = {}) {
  const hemi = new THREE.HemisphereLight(0xdcefff, 0x9a8a60, 1.3);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.2);
  sun.position.set(70, 100, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -extent; c.right = extent; c.top = extent; c.bottom = -extent; c.near = 20; c.far = 300;
  c.updateProjectionMatrix();
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun, sun.target);
  return { hemi, sun };
}

// Convenience: whole static town. Returns the pieces plus `avoid` circles for walkers.
export function makeTown(scene) {
  const lights = makeLighting(scene);
  const ground = makeGround();
  const { mesh: houses, footprints } = makeHouses();
  const trees = makeTrees({ avoid: footprints });
  const rocks = makeRocks({ avoid: footprints });
  scene.add(ground, houses, trees.crowns, trees.trunks, rocks);
  return { ...lights, ground, houses, trees, rocks, avoid: footprints };
}
