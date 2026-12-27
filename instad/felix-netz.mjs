// Felix in the net on the village square (Tag 17, LIVE-31). Ported from the film's lowpoly/instad-felix.mjs, clip "Im Netz zappeln" (dragon + rope net tied to the wing beat).
import { createDragon } from './models/instad/drache.mjs';
const hemp = 0xe7b36a, S = 358, MM = 0.00085;   // 358 mm per dragon metre, the film's size: scale 0.30 in town units
export function felixImNetz(THREE) {
  const mesh = (p, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.72 })); m.position.set(x, y, z); p.add(m); return m; };
  const oval = (p, c, x, y, z, w, h, d) => { const m = mesh(p, new THREE.SphereGeometry(1, 16, 12), c, x, y, z); m.scale.set(w, h, d); return m; };
  const box = (p, c, x, y, z, w, h, d) => mesh(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const root = new THREE.Group(), up = new THREE.Vector3(0, 1, 0), sin = Math.sin;
  const d = createDragon(root, 'instad', { scale: S }), g = d.group, lampen = []; root.traverse(o => o.isLight && lampen.push(o)); lampen.forEach(l => l.removeFromParent());
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const { chestGroup: body, neckSegments: neck, jawPivot: jaw, leftWingPivot: L, rightWingPivot: R, leftWingOuter: l, rightWingOuter: r } = d.rig;
  const lip = oval(jaw, 0xc0d9eb, 0, -0.01, 0.92, 0.33, 0.13, 0.15), brows = [-1, 1].map(s => box(d.head, 0x243849, 0.46 * s, 0.4, 0.69, 0.22, 0.07, 0.17));
  const cord = rr => { const m = mesh(g, new THREE.CylinderGeometry(rr, rr, 1, 24), hemp); return (a, b) => { const v = b.clone().sub(a); m.position.lerpVectors(a, b, 0.5); m.scale.y = v.length() + rr; m.quaternion.setFromUnitVectors(up, v.normalize()); }; };
  const knots = [], ties = [];   // the net: 19 x 9 knots, tied to the wing beat
  for (let i = 0; i <= 18; i++) for (let j = 0; j <= 8; j++) {
    const k = oval(g, 0xb87739, 0, 0, 0, 0.065, 0.065, 0.065); knots.push({ u: (i - 9) / 9, v: (j - 4) / 4, p: k.position });
    for (const delta of [i && 9, j && 1]) if (delta) ties.push([cord(0.032), k.position, knots[knots.length - 1 - delta].p]);
  }
  root.scale.setScalar(MM);
  const pose = t => {
    const power = 0.65 + 0.35 * sin(4 * t); d.update(t, 0);
    const beat = power * sin(12 * t), shake = power * sin(8 * t);
    body.position.y = 1.76 + 0.06 * sin(4 * t) + 0.09 * beat; body.rotation.z = 0.068 * shake;
    L.rotation.z = 0.27 + 0.12 * beat; R.rotation.z = -0.27 - 0.12 * beat; l.rotation.z = 0.57 + 0.08 * shake; r.rotation.z = -0.57 + 0.08 * shake;
    for (const seg of neck) { seg.rotation.x = 0.096 + 0.046 * beat; seg.rotation.y = 0.095 * shake; }
    d.head.rotation.set(0.15 + 0.21 * beat, 0.31 * shake - 0.12, 0.13 * shake);
    jaw.rotation.x = 0.035 + power * (0.23 + 0.18 * sin(10 * t));
    lip.position.set(0, -0.04, 0.87); lip.scale.set(0.33, 0.09, 0.14); jaw.position.z = 0.55;
    brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.18; });
    for (const { u, v, p } of knots) {
      const a = Math.abs(u), b = Math.abs(v), edge = Math.max(0, (a - 0.9) * 10), top = body.position.y + 1.32 + 0.34 * Math.cos(4 * a) - 1.35 * a ** 6;
      p.set(4.85 * u + 0.045 * shake, Math.max(0.09, top * (1 - 0.95 * b ** 4) - 0.68 * edge - 0.32 * beat * a + 0.25 * shake * u), v * (1.85 - 0.92 * Math.exp(-a * a * 24) * (v > 0 ? 1 : 0)) - 0.26);
    }
    for (const [tie, a, b] of ties) tie(a, b);
  };
  pose(0);
  return { root, update: pose };
}
