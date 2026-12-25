// Northumbria, landing beach (Instad Tag 14, owner 23.12.): moderately larger island, shipyard on the beach, monastery whose
// door can open a crack, and a fog bank behind it that hides where the island ends.
// Local axes: x = inland (sea at x < 0), z = along the shore, y = 0 is where figures stand. Everything hangs in `root`.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// collects coloured primitives and returns them as one mesh (one draw call per building)
function kit() {
  const parts = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), col = new THREE.Color();
  const add = (geo, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
    g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    col.set(color); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); parts.push(g);
  };
  const B = new THREE.BoxGeometry(1, 1, 1);
  return {
    add, box: (c, x, y, z, w, h, d, rx, ry, rz) => add(B, c, x, y, z, rx, ry, rz, w, h, d),
    cyl: (c, x, y, z, r1, r2, h, seg = 8, rx, ry, rz) => add(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z, rx, ry, rz),
    done: parent => { const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })); m.castShadow = m.receiveShadow = true; parent.add(m); return m; },
  };
}
// gabled roof: ridge along local z, w = span in x, h = rise, d = length
const gable = (w, h, d) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
function sign(lines, w, h) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d');
  x.fillStyle = '#7a4a26'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#e1b75c'; x.lineWidth = 14; x.strokeRect(10, 10, c.width - 20, c.height - 20);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff3d8';
  lines.forEach(([t, px, y]) => { x.font = `900 ${px}px "Arial Black", sans-serif`; x.fillText(t, c.width / 2, c.height * y, c.width - 50); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
}

export const STRAND = { door: { x: 15.6, z: 0 }, werft: { x: 4.6, z: 8.2 }, fogFrom: 22 };   // fixed places: never move them in a later episode
export const WERFT_PREIS = 2000;

export function buildStrand(scene, { x = 0, y = 0, z = 0 } = {}) {
  const root = new THREE.Group(); root.position.set(x, y, z); scene.add(root);
  const r = rng(1412);

  // ---- ground: tiles like Instad's map; beach, meadow, hills that climb into the fog
  const tiles = [], sand = [0xd9cfb4, 0xd3c8aa, 0xded5bd], grass = [0x8fb86a, 0x86b062, 0x98c172], hill = [0x76a058, 0x6e9852];
  const coast = zz => Math.sin(zz * 0.31) * 0.9 + Math.sin(zz * 0.83 + 1) * 0.4, height = new Map();
  for (let i = -3; i < 34; i++) for (let j = -30; j <= 30; j++) {
    const e = i - coast(j) - Math.max(0, Math.abs(j) - 20) * 0.9; if (e < 0) continue;
    const flat = Math.abs(j) < 13 && i < 23;
    const up = flat ? 0 : Math.max(0, Math.sin(i * 0.37 + 2) * Math.cos(j * 0.29) * 0.9 + (i - 20) * 0.14 + (Math.abs(j) - 15) * 0.07);
    const h = e < 8 ? 0 : Math.round(up * 2.5) * 0.4; height.set(i + '|' + j, h);
    const c = e < 8.5 ? sand : h > 0.3 ? hill : grass; tiles.push([i + 0.5, h, j + 0.5, c[Math.floor(r() * c.length)]]);
  }
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.95 }), tiles.length), m = new THREE.Matrix4(), c = new THREE.Color();
    tiles.forEach(([tx, h, tz, col], i) => { m.makeScale(1, h + 1, 1).setPosition(tx, (h - 1) / 2, tz); im.setMatrixAt(i, m); im.setColorAt(i, c.setHex(col)); });
    im.receiveShadow = im.castShadow = true; im.name = 'insel'; root.add(im); }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x4a9cc4, roughness: 0.55 })); sea.rotation.x = -Math.PI / 2; sea.position.set(-60, -0.2, 0); sea.receiveShadow = true; sea.name = 'meer'; root.add(sea);
  // far land: runs on into the haze, which grows slowly from clear (22 inland, 17 along the shore) to closed (50 / 46)
  const fern = [], r2 = rng(77), dunst = m => { m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDunst;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 dw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        dw = instanceMatrix * dw;
      #endif
      vDunst = (modelMatrix * dw).xz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vDunst;').replace('#include <fog_fragment>', `
      float dk = max(smoothstep(${STRAND.fogFrom.toFixed(1)}, 50.0, vDunst.x - (${x.toFixed(3)})), smoothstep(17.0, 46.0, abs(vDunst.y - (${z.toFixed(3)}))));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.760, 0.791, 0.823), dk);`); }; return m; };
  root.children.forEach(o => dunst(o.material));
  { const ft = [], fs = []; for (let i = -3; i < 72; i++) for (let j = -60; j <= 60; j++) { if (i < 34 && Math.abs(j) <= 30) continue; const e = i - coast(j) - Math.max(0, Math.abs(j) - 20) * 0.9; if (e < 0) continue;
      const up = Math.min(3, Math.max(0, Math.sin(i * 0.37 + 2) * Math.cos(j * 0.29) * 0.9 + (i - 20) * 0.14 + (Math.abs(j) - 15) * 0.07)), h = e < 8 ? 0 : Math.round(up * 2.5) * 0.4, c = e < 8.5 ? sand : h > 0.3 ? hill : grass;
      ft.push([i + 0.5, h, j + 0.5, c[Math.floor(r2() * c.length)]]); if (e > 10 && r2() < 0.16) fs.push([i + 0.2 + r2() * 0.6, h, j + 0.2 + r2() * 0.6, 0.9 + r2() * 0.9]); }
    const m = new THREE.Matrix4(), c = new THREE.Color(), inst = (g, mat, list, f) => { const o = new THREE.InstancedMesh(g, dunst(mat), list.length); list.forEach((q, i) => f(o, q, i)); o.frustumCulled = false; root.add(o); fern.push(o); };
    inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.95 }), ft, (o, [a, h, b, col], i) => { o.setMatrixAt(i, m.makeScale(1, h + 1, 1).setPosition(a, (h - 1) / 2, b)); o.setColorAt(i, c.setHex(col)); });
    for (const [rad, hh, yy] of [[0.62, 1.1, 0.75], [0.46, 0.9, 1.35]]) inst(new THREE.ConeGeometry(rad, hh, 7), new THREE.MeshStandardMaterial({ color: 0x2f6b45, flatShading: true, roughness: 0.9 }), fs, (o, [a, h, b, q], i) => o.setMatrixAt(i, m.makeScale(q, q, q).setPosition(a, h + yy * q, b))); }
  // foam lines that roll in and out
  const foam = Array.from({ length: 34 }, (_, i) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.1 + r() * 1.5), new THREE.MeshStandardMaterial({ color: 0xf3fbff, roughness: 0.6 })); const zz = -26 + i * 1.6; f.userData = { x: coast(zz) - 0.35 - (i % 3) * 1.6, p: r() * 6 }; f.position.set(0, -0.17, zz); root.add(f); return f; });
  // spruces and stones: never on the way between beach, shipyard and monastery
  { const spots = []; for (const [k, h] of height) { const [i, j] = k.split('|').map(Number); if (i < 10 + coast(j)) continue; const nearPath = Math.abs(j) < 8 && i < 23; if (!nearPath && r() < 0.3) spots.push([i + 0.2 + r() * 0.6, h, j + 0.2 + r() * 0.6, 0.8 + r() * 0.7]); }
    const im = [new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 5), new THREE.MeshStandardMaterial({ color: 0x6e4a2e }), spots.length), ...[[0.62, 1.1], [0.46, 0.9]].map(([a, b]) => new THREE.InstancedMesh(new THREE.ConeGeometry(a, b, 7), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), spots.length))], m = new THREE.Matrix4(), c = new THREE.Color();
    const leaf = [0x2f6b45, 0x3a7a4e, 0x285e3d]; spots.forEach(([a, h, b, s], i) => [0.2, 0.85, 1.4].forEach((yy, k) => { m.makeScale(s, s, s).setPosition(a, h + yy * s, b); im[k].setMatrixAt(i, m); if (k) im[k].setColorAt(i, c.setHex(leaf[i % 3])); }));
    im.forEach(o => { dunst(o.material); o.castShadow = o.receiveShadow = true; root.add(o); });
    const k = kit(); for (let i = 0; i < 46; i++) { const zz = -24 + r() * 48; if (Math.abs(zz) < 11) continue; k.add(new THREE.DodecahedronGeometry(0.12 + r() * 0.4), [0x9a9a96, 0x8a8a88, 0x7c7d7c][i % 3], coast(zz) + 0.8 + r() * 6, 0.05, zz, r() * 3, r() * 3); }
    k.done(root); }

  // ---- shipyard: open hall on posts, slipway into the water, a hull with bare ribs
  const werft = new THREE.Group(); werft.position.set(STRAND.werft.x, 0, STRAND.werft.z); werft.name = 'werft'; root.add(werft);
  { const k = kit(), wood = 0x8a5a34, dark = 0x5a3c24, light = 0xc08a52, roof = 0xc9a23a;
    for (const zz of [-1.9, 1.9]) for (const xx of [-2.4, 0, 2.4]) { k.cyl(dark, xx, 1.05, zz, 0.11, 0.13, 2.1); k.box(wood, xx, 1.85, zz * 0.86, 0.09, 0.09, 0.8, zz > 0 ? 0.75 : -0.75); }
    for (const zz of [-1.9, 1.9]) k.box(wood, 0, 2.12, zz, 5.4, 0.16, 0.18);
    for (const xx of [-2.4, 0, 2.4]) k.box(wood, xx, 2.12, 0, 0.16, 0.14, 4);
    k.add(gable(4.9, 1.5, 5.9), roof, 0, 2.18, 0, 0, Math.PI / 2);                                              // thatched roof, ridge along x
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box(i % 2 ? 0xb58e2c : 0xd9b44c, -2.7 + i * 0.68, 2.94, s * 1.25, 0.62, 0.07, 2.86, s * 0.55);
    k.box(dark, 0, 3.72, 0, 6.3, 0.14, 0.16);
    for (const s of [-1, 1]) { k.box(dark, s * 3.2, 3.92, 0, 0.14, 0.6, 0.14, 0, 0, -s * 0.5); k.box(0xb3262a, s * 3.42, 4.2, 0, 0.42, 0.2, 0.2); k.box(0xffe066, s * 3.5, 4.24, 0.11, 0.06, 0.06, 0.02); k.box(0xffe066, s * 3.5, 4.24, -0.11, 0.06, 0.06, 0.02); }   // dragon heads
    for (const zz of [-0.55, 0.55]) k.box(dark, -2.3, 0.1, zz, 8.6, 0.13, 0.16, 0, 0, 0.035);                    // slipway into the sea
    for (let i = 0; i < 9; i++) k.box(light, -6.2 + i * 0.95, 0.06 + i * 0.03, 0, 0.16, 0.09, 1.5);
    // the new hull: keel, ribs, first planks, two stems
    k.box(dark, 0, 0.42, 0, 4.2, 0.16, 0.16);
    for (let i = 0; i < 8; i++) { const xx = -1.75 + i * 0.5, w = 0.62 - Math.abs(xx) ** 2 * 0.1; for (const s of [-1, 1]) { k.box(light, xx, 0.62, s * w * 0.5, 0.09, 0.09, w * 1.05, -s * 0.5); k.box(light, xx, 0.98, s * w, 0.09, 0.62, 0.09, s * 0.16); } }
    for (const s of [-1, 1]) for (let q = 0; q < 2; q++) k.box(q ? 0xb5652d : 0xa35b30, -0.2, 0.62 + q * 0.17, s * (0.5 + q * 0.06), 3.1, 0.15, 0.06, s * 0.2);
    for (const s of [-1, 1]) { k.box(dark, s * 2.15, 0.85, 0, 0.13, 0.95, 0.13, 0, 0, -s * 0.45); k.box(dark, s * 2.45, 1.4, 0, 0.13, 0.55, 0.13, 0, 0, s * 0.2); }
    // timber stacks, trestle, barrel, crane
    for (let q = 0; q < 3; q++) for (let i = 0; i < 4 - q; i++) k.cyl(0x7a4a26, 1.2, 0.16 + q * 0.26, -3.2 + i * 0.3 + q * 0.15, 0.15, 0.15, 2.6, 8, 0, 0, Math.PI / 2);
    for (let q = 0; q < 5; q++) k.box(q % 2 ? 0xd2a066 : light, -1.6, 0.08 + q * 0.1, -3, 1.8, 0.09, 0.62 - q * 0.05, 0, q * 0.05);
    for (const xx of [-0.35, 0.35]) for (const s of [-1, 1]) k.box(wood, 3.4 + xx, 0.26, s * 0.14 - 0.9, 0.07, 0.58, 0.07, s * 0.35); k.box(light, 3.4, 0.55, -0.9, 1.3, 0.08, 0.2);
    k.cyl(0x7a4a26, 3.5, 0.3, 0.6, 0.23, 0.23, 0.6, 10); k.cyl(0x3a2a1e, 3.5, 0.5, 0.6, 0.245, 0.245, 0.05, 10); k.cyl(0x3a2a1e, 3.5, 0.12, 0.6, 0.245, 0.245, 0.05, 10);
    k.cyl(dark, -3.6, 1.5, 1.6, 0.09, 0.12, 3); k.box(wood, -3.05, 2.85, 1.25, 1.7, 0.12, 0.12, 0, 0.55, 0.25); k.cyl(0xe6cf9a, -2.42, 2.45, 0.85, 0.018, 0.018, 1.2, 5); k.box(light, -2.42, 1.86, 0.85, 0.9, 0.08, 0.2, 0, 0.4);
    k.done(werft); }
  const schild = new THREE.Group(); schild.position.set(-0.7, 0, -3.75); schild.rotation.y = Math.PI; werft.add(schild);   // sign faces the crew (north, -z)
  { const k = kit(); for (const s of [-1, 1]) k.cyl(0x5a3c24, s * 0.85, 0.75, -0.06, 0.06, 0.07, 1.5); k.done(schild); const p = sign([['WERFT', 120, 0.33], ['Idee: m.thormann36', 46, 0.72]], 1.9, 0.85); p.position.set(0, 1.25, 0.02); schild.add(p); const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 0.05), new THREE.MeshStandardMaterial({ color: 0x7a4a26 })); back.position.set(0, 1.25, -0.02); back.castShadow = true; schild.add(back); }
  // the last plank: leans at a post, falls flat when brett(1)
  const brett = new THREE.Group(); brett.position.set(-2.9, 0, -2.4); werft.add(brett);
  { const p = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.9, 0.07), new THREE.MeshStandardMaterial({ color: 0xd2a066, flatShading: true })); p.position.y = 0.95; p.castShadow = true; brett.add(p); }

  // ---- monastery: nave, tower with cross, wall with gravestones; the door looks at the beach (-x)
  const kloster = new THREE.Group(); kloster.position.set(STRAND.door.x, 0, STRAND.door.z); kloster.name = 'kloster'; root.add(kloster);
  const DOOR_W = 0.8, DOOR_H = 1.2;
  { const k = kit(), st = [0xb9b4a8, 0xaaa598, 0xc6c1b4], slate = 0x4c5666, dark = 0x6f6b62;
    const W = 3.2, L = 5.6, H = 2.4, T = 0.35;   // W along z, L along x; front wall with a real opening
    for (const s of [-1, 1]) { k.box(st[0], T / 2, H / 2, s * (W / 4 + DOOR_W / 4), T, H, W / 2 - DOOR_W / 2); k.box(st[1], L / 2, H / 2, s * (W / 2 - T / 2), L, H, T); }
    k.box(st[0], T / 2, (H + DOOR_H) / 2, 0, T, H - DOOR_H, DOOR_W); k.box(st[1], L - T / 2, H / 2, 0, T, H, W);
    k.box(0x5a5348, L / 2, 0.02, 0, L, 0.06, W);
    k.add(gable(W, 1.7, L), st[2], L / 2, H, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) for (let q = 0; q < 5; q++) k.box(q % 2 ? slate : 0x566173, L / 2, H + 0.1 + q * 0.36, s * (1.72 - q * 0.34), L + 0.4, 0.09, 0.52, s * 0.815);
    k.box(slate, L / 2, H + 1.78, 0, L + 0.45, 0.13, 0.2);
    // tower at the back north corner, buttresses, stones in the wall
    const tx = 4.4, tz = -2.2; k.box(st[1], tx, 2.35, tz, 1.7, 4.7, 1.7); k.box(dark, tx, 4.7, tz, 1.95, 0.18, 1.95); k.add(new THREE.ConeGeometry(1.45, 1.9, 4), slate, tx, 5.7, tz, 0, Math.PI / 4);
    k.box(0xe1b75c, tx, 7, tz, 0.09, 0.85, 0.09); k.box(0xe1b75c, tx, 7.12, tz, 0.09, 0.09, 0.5);
    for (const zz of [-0.36, 0.36]) k.box(0x2a2620, tx - 0.86, 3.9, tz + zz, 0.03, 0.75, 0.32);
    k.box(0xe1b75c, 0.2, H + 2.15, 0, 0.08, 0.7, 0.08); k.box(0xe1b75c, 0.2, H + 2.28, 0, 0.08, 0.08, 0.42);
    for (const s of [-1, 1]) for (const xx of [0.4, 2.2, 4]) k.box(st[2], xx, 0.8, s * (W / 2 + 0.12), 0.36, 1.6, 0.34);
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; k.box(st[(i * 7) % 3], -0.015, 0.15 + r() * 2.1, s * (0.62 + r() * 0.8), 0.05, 0.13, 0.26); }
    // door frame with an arch, steps, round window
    for (const s of [-1, 1]) k.box(dark, -0.05, DOOR_H / 2, s * (DOOR_W / 2 + 0.08), 0.2, DOOR_H, 0.16);
    for (let q = 0; q < 7; q++) { const a = Math.PI * (q + 0.5) / 7; k.box(q % 2 ? dark : 0x837e73, -0.05, DOOR_H + 0.02 + Math.sin(a) * 0.3, Math.cos(a) * 0.5, 0.2, 0.17, 0.26, -a + Math.PI / 2); }
    k.box(dark, -0.05, DOOR_H + 0.08, 0, 0.12, 0.2, 0.8); k.box(0x9a958a, -0.4, 0.02, 0, 0.7, 0.07, 1.7);
    k.add(new THREE.TorusGeometry(0.34, 0.06, 6, 14), dark, -0.02, 2.55, 0, 0, Math.PI / 2);
    for (const [a, b] of [[-2.4, -3.4], [-1.6, -4.3], [-2.7, -4.7], [-1.5, 3.5], [-2.3, 4.4]]) { k.box(0xaaa598, a, 0.3, b, 0.1, 0.6, 0.12, 0, 0, (r() - 0.5) * 0.3); k.box(0xaaa598, a, 0.42, b, 0.1, 0.12, 0.4, 0, 0, (r() - 0.5) * 0.2); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.box(st[i % 3], -3.4 + (i % 2) * 0.06, 0.2, s * (2.4 + i * 0.52), 0.36, 0.4 + (i % 3) * 0.05, 0.5);   // low yard wall with a wide gap in front of the door
    k.done(kloster);
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc35a }); const rose = new THREE.Mesh(new THREE.CircleGeometry(0.31, 14), glow); rose.rotation.y = -Math.PI / 2; rose.position.set(-0.012, 2.55, 0); kloster.add(rose);
    for (const s of [-1, 1]) for (const xx of [1.3, 3.1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.95), glow); w.position.set(xx, 1.45, s * (W / 2 + 0.012)); if (s < 0) w.rotation.y = Math.PI; kloster.add(w); }
  }
  // door leaf on a hinge, light behind it. tuer(0) = shut, tuer(1) = a crack; nobody stands inside
  const tuer = new THREE.Group(); tuer.position.set(0.02, 0, -DOOR_W / 2); kloster.add(tuer);
  { const k = kit(); for (let i = 0; i < 5; i++) k.box(i % 2 ? 0x8a4f2a : 0x74401f, 0, DOOR_H / 2, 0.08 + i * 0.16, 0.08, DOOR_H, 0.155); for (const yy of [0.25, 0.95]) k.box(0x354153, -0.05, yy, 0.36, 0.03, 0.08, 0.66); k.add(new THREE.TorusGeometry(0.07, 0.018, 6, 12), 0xffb529, -0.07, 0.6, 0.66, 0, Math.PI / 2); k.done(tuer); }
  const innen = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5), new THREE.MeshBasicMaterial({ color: 0xffb347 })); innen.rotation.y = -Math.PI / 2; innen.position.set(0.75, 0.7, 0); innen.visible = false; kloster.add(innen);
  const licht = new THREE.PointLight(0xffb050, 0, 6, 1.6); licht.position.set(0.45, 0.75, 0.25); kloster.add(licht);
  const strahl = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffc870, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); strahl.position.y = 0.065;
  strahl.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.18, 0, 0, 0.4, -3.2, 0, 0.35, -3.2, 0, 1.25], 3)); strahl.geometry.setIndex([0, 1, 3, 0, 3, 2]); kloster.add(strahl);   // light falling through the crack onto the ground

  // ---- fog: the haze above does the fading, soft sprites only add movement; the island is cut off where the haze is closed
  const fogTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(238,242,245,1)'); q.addColorStop(0.5, 'rgba(236,241,245,.8)'); q.addColorStop(1, 'rgba(234,240,245,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const nebel = [];
  const puff = (a, b, c, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogTex, transparent: true, depthWrite: false, fog: false, opacity: o })); m.position.set(a, b, c); m.scale.set(s * 1.5, s, 1); m.userData = { x: a, z: c, p: r() * 6 }; root.add(m); nebel.push(m); };
  // drifting wisps: few and thin in front, thicker further out
  for (let row = 0; row < 5; row++) for (let i = 0; i < 13; i++) puff(36 + row * 7 + r() * 4, 1.5 + row * 0.9 + r() * 1.5, -48 + i * 8 + (row % 2) * 4, 9 + row * 2 + r() * 3, 0.1 + row * 0.1);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) puff(3 + (i % 6) * 6 + r() * 3, 1 + r() * 2, s * (34 + Math.floor(i / 6) * 10 + r() * 3), 9 + r() * 3, 0.18 + Math.floor(i / 6) * 0.2);

  let auf = 0;
  const api = {
    root, werft, kloster, tuer, nebel, fern,   // fern: leave out of the AO pass, it would draw edges into the haze
   
    brett: k => { const q = Math.min(1, Math.max(0, k)); brett.rotation.z = 0.12 + (Math.PI / 2 - 0.15) * q * q; brett.position.y = 0.04 * q; },
    tuerAuf: k => { auf = Math.min(1, Math.max(0, k)); tuer.rotation.y = 0.42 * auf; innen.visible = auf > 0.001; licht.intensity = 5 * auf; strahl.material.opacity = 0.5 * auf; strahl.scale.z = Math.max(0.01, auf); },
    update: t => { for (const f of foam) f.position.x = f.userData.x + Math.sin(t * 1.1 + f.userData.p) * 0.35; for (const m of nebel) { m.position.x = m.userData.x + Math.sin(t * 0.22 + m.userData.p) * 0.5; m.position.z = m.userData.z + Math.cos(t * 0.17 + m.userData.p) * 0.7; } },
  };
  api.brett(0); api.tuerAuf(0); api.update(0);
  return api;
}
