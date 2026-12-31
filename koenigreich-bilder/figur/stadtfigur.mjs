// A designer resident for the towns (lowpoly/leben.mjs): the figure of figur.mjs baked into one skinned mesh (one draw call)
// with five bones: body, two arms, two legs. fein = the designer's own geometry; otherwise the same look with coarse round parts.
import { buildFigure } from './figur.mjs';
import { figurOpt, lookLesen } from './look.mjs';

const ZURUECK = 0.12;   // a cape or fur cloak hangs behind the hands: arms swing back only this far

let G = null, GROB = null;
function grob(THREE) {   // same namespace, but round shapes with few segments
  if (G === THREE) return GROB; G = THREE;
  const m = (n, max) => Math.min(n, max);
  return GROB = { ...THREE,
    SphereGeometry: class extends THREE.SphereGeometry { constructor(r, w = 32, h = 16, ...x) { super(r, m(w, 8), m(h, 6), ...x); } },
    CapsuleGeometry: class extends THREE.CapsuleGeometry { constructor(r, l, c = 4, s = 8) { super(r, l, m(c, 2), m(s, 8)); } },
    CylinderGeometry: class extends THREE.CylinderGeometry { constructor(a, b, h, s = 32, ...x) { super(a, b, h, m(s, 10), ...x); } },
    ConeGeometry: class extends THREE.ConeGeometry { constructor(r, h, s = 32, ...x) { super(r, h, m(s, 8), ...x); } },
    TorusGeometry: class extends THREE.TorusGeometry { constructor(r, t, a = 12, b = 48, ...x) { super(r, t, m(a, 4), m(b, 12), ...x); } },
    LatheGeometry: class extends THREE.LatheGeometry { constructor(p, s = 12, ...x) { super(p, m(s, 10), ...x); } } };
}

// -> { mesh, arms, legs, pose, dispose }; arms and legs are bones at rest pose, pose(swing, frei) sets them
export function stadtFigur(THREE, code, beruf, fein = true) {
  const o = { ...lookLesen(code), beruf: beruf || '' }, f = buildFigure(fein ? THREE : grob(THREE), figurOpt(o)), { arms, legs } = f.userData;
  const teile = [], glieder = [...arms, ...legs], ruhe = arms.map(a => a.rotation.z), v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  for (const a of arms) a.rotation.set(0, 0, 0);
  f.updateMatrixWorld(true);
  const lauf = (x, b) => { const i = glieder.indexOf(x); if (i >= 0) b = i + 1; if (!x.visible) return; if (x.isMesh) teile.push([x, b]); for (const k of x.children) lauf(k, b); };
  lauf(f, 0);
  const n = teile.reduce((s, [m]) => s + (m.geometry.index ?? m.geometry.attributes.position).count, 0);
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  let k = 0;
  for (const [m, b] of teile) {
    const g = m.geometry, ix = g.index, P = g.attributes.position, N = g.attributes.normal, C = m.material.vertexColors && g.attributes.color, glanz = m.material.emissiveIntensity > 1 ? 2.6 : 1, z = (ix ?? P).count;
    nm.getNormalMatrix(m.matrixWorld); c.copy(m.material.color);
    for (let i = 0; i < z; i++, k++) {
      const j = ix ? ix.getX(i) : i;
      v.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld).toArray(pos, k * 3);
      v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); nor[k * 4] = v.x * 127; nor[k * 4 + 1] = v.y * 127; nor[k * 4 + 2] = v.z * 127;
      col[k * 3] = (C ? C.getX(j) : c.r) * glanz; col[k * 3 + 1] = (C ? C.getY(j) : c.g) * glanz; col[k * 3 + 2] = (C ? C.getZ(j) : c.b) * glanz;
      si[k * 4] = b; sw[k * 4] = 255;
    }
    if (m.material.flatShading) for (let i = (k - z) * 3; i < k * 3; i += 9) {   // hard edges: one normal per triangle
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2], bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      v.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx).normalize();
      for (let q = 0; q < 3; q++) { const w = (i / 3 + q) * 4; nor[w] = v.x * 127; nor[w + 1] = v.y * 127; nor[w + 2] = v.z * 127; }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  const bones = [new THREE.Bone(), ...glieder.map(x => { const q = new THREE.Bone(); q.position.copy(x.position); return q; })];
  bones.slice(1).forEach(q => bones[0].add(q));
  const mesh = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.42, 0), 0.75);
  const { voll } = f.userData;   // which hand holds something
  f.userData.dispose();
  bones[1].rotation.z = ruhe[0]; bones[2].rotation.z = ruhe[1];
  const armB = bones.slice(1, 3), legB = bones.slice(3), umhang = o.extra === 'Umhang' || o.fell, schritt = o.schnitt === 'Robe' ? 0.7 : 1;   // short steps: the shoes stay under the robe
  // swing = walking (as in crew.mjs), frei = two objects with the free arm pose of a greeting or talk (social.mjs), else null
  function pose(swing, frei = null) {
    legB.forEach((l, i) => { l.rotation.x = (i ? -schritt : schritt) * swing; });
    armB.forEach((a, i) => { const x = (i ? 1 : -1) * swing; a.rotation.set(umhang ? Math.min(x, ZURUECK) : x, 0, ruhe[i]); });
    if (!frei) return;
    armB.forEach((a, i) => a.rotation.set(0, 0, ruhe[i]));
    const h = frei.findIndex(a => a.rotation.x || a.rotation.z); if (h < 0) return;
    const hand = voll[h] ? 1 - h : h, r = frei[h].rotation, z = Math.max(-2.6, Math.min(2.6, r.z)); if (voll[hand]) return;   // the free hand greets, not the one with the tool; 2.6: clear of long hair
    armB[hand].rotation.set(r.x, 0, hand === h ? z : -z);
  }
  return { mesh, arms: armB, legs: legB, pose, dreiecke: n / 3, dispose() { g.dispose(); mesh.material.dispose(); mesh.skeleton.dispose(); } };
}
