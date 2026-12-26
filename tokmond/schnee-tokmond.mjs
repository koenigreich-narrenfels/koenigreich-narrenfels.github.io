// Tokmond under snow (films Tag 11 and Tag 12, owner 2026-12-24): white ground, caps and warm Christmas lights on every dome, Kometzki's dome under
// a snow hill, the snow cannon that nobody can switch off, and the parcel of the KVüA at the crater. Models and positions come from the films.
// Nothing of the town is moved or removed; everything sits in one group.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CAN = { x: 21.7, z: 31.4 }, DOME = { x: 25.5, z: 31.2 }, PK = { x: 11.6, z: 37.2 }, PYAW = 0.9, SN = 0.13;   // SN = snow level: feet sink in a little, streets stay readable
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, typeof c === 'number' ? lam(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const lump = (r, seed, d = 3) => {   // lumpy half ball with round normals: soft snow, no facets
  const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.07 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 6 - seed) + 0.05 * Math.sin(v.y * 9 + seed); p.setXYZ(i, v.x * n, Math.max(0, v.y * n), v.z * n); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); }
  return g;
};

function parcel() {   // closed cardboard box with tape and label (film12/requisiten.mjs, "Paket")
  const g = new THREE.Group(), box = (c, x, y, z, w, h, d) => g.add(mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z));
  box(0xc37b42, 0, 0.29, 0, 0.92, 0.58, 0.72); box(0xe39c59, 0, 0.605, 0, 1, 0.09, 0.8); box(0xf5c384, 0, 0.608, 0, 0.135, 0.098, 0.805);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#fffdf2'; c.fillRect(0, 0, 1024, 512); c.lineWidth = 26; c.strokeStyle = '#b3262a'; c.strokeRect(22, 22, 980, 468); c.textAlign = 'center';
  c.fillStyle = '#1a2040'; c.font = '900 118px system-ui'; c.fillText('EIGENTUM DER', 512, 200); c.fillStyle = '#b3262a'; c.font = '900 236px system-ui'; c.fillText('KVüA', 512, 420);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: tx })); lb.position.set(0, 0.29, 0.366); g.add(lb);
  // Tag 13: the parcel opened by itself. Lid flap stands up, a red button sits inside, a sign says SCHWERKRAFT AN / AUS.
  g.userData.lid = [...g.children].filter(o => o.geometry?.parameters?.height === 0.09 || o.geometry?.parameters?.height === 0.098);
  g.userData.lid.forEach(o => { o.position.set(o.position.x, 0.62, -0.45); o.rotation.x = -1.25; });
  const base = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 20), 0x3a3a46, 0, 0.62, 0); g.add(base);
  const btn = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 20), new THREE.MeshBasicMaterial({ color: 0xe0202a }), 0, 0.7, 0); g.add(btn);
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 256; const x = sc.getContext('2d');
  x.fillStyle = '#fffdf2'; x.fillRect(0, 0, 512, 256); x.lineWidth = 14; x.strokeStyle = '#1a2040'; x.strokeRect(8, 8, 496, 240); x.textAlign = 'center';
  x.fillStyle = '#b3262a'; x.font = '900 70px system-ui'; x.fillText('SCHWERKRAFT', 256, 112); x.fillStyle = '#1a2040'; x.font = '900 80px system-ui'; x.fillText('AN / AUS', 256, 205);
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const pole = mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), 0x6b4a2a, 0.78, 0.45, 0.2); g.add(pole);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: st, side: THREE.DoubleSide })); sign.position.set(0.78, 1.05, 0.2); g.add(sign);
  return g;
}

// plots: the town's plot list ({ x, z, owner, house }); a house stands at x + 1, z + 1
export function schneeTokmond({ scene, plots, signBoard }) {
  const w = new THREE.Group(); w.name = 'schnee'; scene.add(w);
  const snowMat = lam(0xf4f9ff, { emissive: 0x6f86a8, emissiveIntensity: 0.35 }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const put = (im, i, x, y, z, s) => im.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S.setScalar(s)));

  // ground: one soft white sheet over the whole settlement, with drifts
  const gg = new THREE.RingGeometry(0.01, 23.7, 90, 50).rotateX(-Math.PI / 2), gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, 0.018 * Math.sin(x * 1.7) * Math.cos(z * 1.4) + 0.01 * Math.sin(x * 3.9 + z * 2.7)); }
  gg.computeVertexNormals();
  const ground = mesh(gg, lam(0xf2f7ff, { emissive: 0x7f95bb, emissiveIntensity: 0.3 }), 24, SN, 24); ground.castShadow = false; w.add(ground);
  const at = Array.from({ length: 420 }, (_, i) => { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i + 900)) * 22; return [24 + Math.cos(a) * r, 24 + Math.sin(a) * r, 0.14 + rnd(i + 77) * 0.32, rnd(i + 31) * 6]; })
    .filter(([x, z]) => Math.hypot(x - PK.x, z - PK.z) > 1.6);
  const drift = new THREE.InstancedMesh(lump(1, 2, 2), snowMat, at.length); w.add(drift);
  at.forEach(([x, z, s, r], i) => drift.setMatrixAt(i, M.compose(P.set(x, 0.08, z), Q, S.set(s, s * 0.42, s * (0.7 + 0.3 * Math.sin(r))))));

  // Kometzki's dome: only the flag and the sign stick out of the hill
  const dome = new THREE.Group(); dome.position.set(DOME.x, 0.06, DOME.z); w.add(dome);
  dome.add(mesh(lump(1.28, 1, 5), snowMat), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), 0xe0a92e, 0, 1.6, 0), mesh(new THREE.BoxGeometry(0.4, 0.22, 0.02), 0xe87325, 0.2, 1.93, 0));
  dome.children[0].scale.set(1.18, 1.18, 1.12);
  const sign = signBoard('KOMETZKI', '#b3262a', '#ffe08a', 1.2, 0.29, 62); sign.position.set(0, 0.78, 1.5); dome.add(sign);

  // the cannon: tracks, yoke, fan barrel, orange ring, control light
  const can = new THREE.Group(); can.position.set(CAN.x, 0.1, CAN.z); w.add(can);
  for (const s of [-1, 1]) can.add(mesh(new THREE.BoxGeometry(0.24, 0.24, 1.15), 0x2b3140, s * 0.42, 0.13, 0));
  can.add(mesh(new THREE.BoxGeometry(0.75, 0.16, 0.95), 0xe87325, 0, 0.3, 0));
  const yaw = new THREE.Group(); yaw.position.y = 0.38; can.add(yaw); yaw.add(mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.16, 14), 0x4b5468, 0, 0.06, 0));
  for (const s of [-1, 1]) yaw.add(mesh(new THREE.BoxGeometry(0.09, 0.62, 0.24), 0x4b5468, s * 0.44, 0.38, 0));
  const pit = new THREE.Group(); pit.position.y = 0.62; pit.rotation.x = -0.55; yaw.add(pit);
  const cyl = (a, b, h, c, z) => { const m = mesh(new THREE.CylinderGeometry(a, b, h, 18), c, 0, 0, z); m.rotation.x = Math.PI / 2; pit.add(m); };
  cyl(0.4, 0.34, 0.95, 0xf2f4f8, 0.05); cyl(0.45, 0.42, 0.2, 0xe87325, 0.56); cyl(0.36, 0.36, 0.03, 0x1a2436, 0.665); cyl(0.3, 0.2, 0.24, 0x4b5468, -0.52);
  const fan = mesh(mergeGeometries(Array.from({ length: 5 }, (_, i) => new THREE.BoxGeometry(0.1, 0.32, 0.02).translate(0, 0.16, 0).rotateZ(i * Math.PI * 0.4))), 0x6af0ff, 0, 0, 0.69); pit.add(fan);
  const lamp = mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3a2a }), 0, 0.45, -0.1); pit.add(lamp);

  const pk = parcel(); pk.scale.setScalar(0.9); pk.position.set(PK.x, SN - 0.02, PK.z); pk.rotation.y = PYAW; w.add(pk);

  const flakes = (n, r) => { const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(r), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); m.castShadow = false; m.frustumCulled = false; w.add(m); return m; };
  const JET = 320, FALL = 520, jet = flakes(JET, 0.032), fall = flakes(FALL, 0.032);

  // caps and lights follow the houses: rebuilt when a plot gets or loses a house
  const PER = 12, warm = [0xffd23f, 0xffb347, 0xffe9a8].map(c => new THREE.Color(c));
  let key = '', next = 0, homes = null, off = false;
  const capGeo = new THREE.SphereGeometry(0.8, 18, 8, 0, 6.2832, 0, 0.95), bulbGeo = new THREE.SphereGeometry(0.055, 8, 6), bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  let bulbs = null, bulbAt = [];
  function dress() {
    const list = plots.filter(p => p.house && p.owner), k = list.map(p => p.id + ':' + p.house.uuid).join();
    if (k === key) return; key = k;
    if (homes) { w.remove(homes); homes.children.forEach(c => c.dispose?.()); }
    homes = new THREE.Group(); w.add(homes);
    const kalt = list.filter(p => !/mushtaba/.test(p.owner));   // the sauna melts the snow on its own roof
    const caps = new THREE.InstancedMesh(capGeo, snowMat, Math.max(1, kalt.length)); caps.count = kalt.length; caps.castShadow = true; homes.add(caps);
    kalt.forEach((p, i) => put(caps, i, p.x + 1, 0.3, p.z + 1, 1.05));
    bulbAt = list.flatMap(p => Array.from({ length: PER }, (_, j) => [p.x + 1 + Math.cos(j / PER * 6.283), 0.36 + 0.07 * Math.sin(j * 3.1), p.z + 1 + Math.sin(j / PER * 6.283)]));
    bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, Math.max(1, bulbAt.length)); bulbs.count = bulbAt.length; bulbs.castShadow = false; homes.add(bulbs);
    bulbAt.forEach((_, i) => bulbs.setColorAt(i, warm[i % 3]));
  }

  return {
    group: w, parcel: pk, float: dy => { if (homes) homes.position.y = dy; },
    tick(t) {
      if (t >= next) { next = t + 2; dress(); }
      yaw.rotation.y = 1.95; lamp.visible = false;   // Tag 13: Kometzki pushed the button, the cannon is off (the snow on the ground stays)
      bulbAt.forEach(([x, y, z], j) => put(bulbs, j, x, y, z, 0.9 + 0.3 * Math.sin(t * 3 + j * 1.7))); if (bulbs) bulbs.instanceMatrix.needsUpdate = true;
      if (!off) { jet.count = fall.count = 0; off = true; }
    },
  };
}
