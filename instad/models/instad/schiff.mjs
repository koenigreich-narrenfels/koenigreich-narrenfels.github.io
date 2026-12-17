// Low-poly Viking longship for Instad. Ported from the user's low_poly_wikingerschiff_3d.html (three r128 -> r160 ES module).
// Model: bow toward +Z, keel on y=0.18, ~5.2 long, mast top ~3.9. createLongship(scene, { scale }) -> { group, update(t, dt), sail(points, speed) }
import * as THREE from 'three';

export function createLongship(scene, { scale = 0.5, hidden = false } = {}) {
  const ship = new THREE.Group();       // everything of the ship; bobbing happens on `hull`
  const hull = new THREE.Group();
  ship.add(hull);
  ship.scale.setScalar(scale);
  ship.visible = !hidden;
  scene.add(ship);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.78, metalness: 0.05, ...o });
  const woodMid = mat(0xb5652d), woodDark = mat(0x7a3d14);
  const sailRed = mat(0xb81d24, { side: THREE.DoubleSide }), sailWhite = mat(0xf0ead6, { side: THREE.DoubleSide });
  const flagRed = mat(0xf01818, { side: THREE.DoubleSide }), ropeMat = mat(0xe6cf9a);
  const bossMat = mat(0xb5b5b5, { roughness: 0.4, metalness: 0.3 });
  const dragonRed = mat(0xe61919), dragonEye = mat(0xffe066, { emissive: 0xffb700, emissiveIntensity: 0.5 }), hornWhite = mat(0xf5f5f5);
  const shieldColors = [0x2f7d32, 0x2355a6, 0xf0ead6, 0x2355a6, 0xf2b705];

  const add = (geo, m, parent = hull, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };

  // keel, hull, bulwarks
  add(new THREE.BoxGeometry(0.4, 0.35, 5.2), woodDark, hull, [0, 0.18, 0.1]);
  add(new THREE.BoxGeometry(1.7, 0.65, 3.8), woodMid, hull, [0, 0.6, 0]);
  add(new THREE.BoxGeometry(0.16, 0.25, 3.8), woodMid, hull, [-0.77, 1.02, 0]);
  add(new THREE.BoxGeometry(0.16, 0.25, 3.8), woodMid, hull, [0.77, 1.02, 0]);
  // bow (+Z) and stern (-Z)
  const bow = new THREE.ConeGeometry(1.18, 1.7, 4); bow.rotateY(Math.PI / 4); bow.rotateX(Math.PI / 2); bow.scale(1, 0.55, 1);
  add(bow, woodMid, hull, [0, 0.66, 2.55]);
  const stern = new THREE.ConeGeometry(1.18, 1.65, 4); stern.rotateY(Math.PI / 4); stern.rotateX(-Math.PI / 2); stern.scale(1, 0.55, 1);
  add(stern, woodMid, hull, [0, 0.66, -2.5]);
  add(new THREE.TorusGeometry(0.32, 0.09, 6, 12, Math.PI * 1.45), woodDark, hull, [0, 1.55, -2.95], [0, Math.PI / 2, Math.PI * 0.15]);

  // dragon head
  const dragon = new THREE.Group(); dragon.position.set(0, 0.72, 2.95); hull.add(dragon);
  add(new THREE.BoxGeometry(0.36, 0.95, 0.36), woodDark, dragon, [0, 0.42, 0.28], [0.45, 0, 0]);
  add(new THREE.BoxGeometry(0.32, 0.8, 0.32), woodDark, dragon, [0, 1.05, 0.58], [0.1, 0, 0]);
  add(new THREE.BoxGeometry(0.3, 0.48, 0.3), woodDark, dragon, [0, 1.42, 0.72], [0.95, 0, 0]);
  const head = new THREE.Group(); head.position.set(0, 1.48, 0.96); dragon.add(head);
  add(new THREE.BoxGeometry(0.38, 0.32, 0.48), woodDark, head);
  add(new THREE.BoxGeometry(0.28, 0.16, 0.26), dragonRed, head, [0, -0.02, 0.32]);
  add(new THREE.BoxGeometry(0.26, 0.08, 0.32), woodDark, head, [0, -0.18, 0.24], [0.22, 0, 0]);
  add(new THREE.BoxGeometry(0.08, 0.08, 0.08), dragonEye, head, [-0.18, 0.05, 0.12]);
  add(new THREE.BoxGeometry(0.08, 0.08, 0.08), dragonEye, head, [0.18, 0.05, 0.12]);
  add(new THREE.ConeGeometry(0.05, 0.32, 5), hornWhite, head, [-0.13, 0.26, -0.08], [-0.35, 0, 0.18]);
  add(new THREE.ConeGeometry(0.05, 0.32, 5), hornWhite, head, [0.13, 0.26, -0.08], [-0.35, 0, -0.18]);

  // 5 round shields per side
  const shieldGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12); shieldGeo.rotateZ(Math.PI / 2);
  const bossGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.14, 8); bossGeo.rotateZ(Math.PI / 2);
  [1.5, 0.75, 0, -0.75, -1.5].forEach((z, i) => {
    const sm = mat(shieldColors[i]);
    add(shieldGeo, sm, hull, [0.91, 0.68, z]); add(bossGeo, bossMat, hull, [0.96, 0.68, z]);
    add(shieldGeo, sm, hull, [-0.91, 0.68, z]); add(bossGeo, bossMat, hull, [-0.96, 0.68, z]);
  });

  // mast, yard, striped sail, pennant
  add(new THREE.CylinderGeometry(0.09, 0.11, 3.25, 8), woodDark, hull, [0, 2.5, 0.05]);
  add(new THREE.BoxGeometry(2.85, 0.13, 0.13), woodDark, hull, [0, 3.62, 0.12]);
  const sailW = 2.55, stripeW = sailW / 5;
  const sailG = new THREE.Group(); sailG.position.set(0, 2.73, 0.14); hull.add(sailG);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(stripeW + 0.005, 1.65, 0.04), i % 2 ? sailWhite : sailRed, sailG, [-sailW / 2 + stripeW / 2 + i * stripeW, 0, 0]);
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(0, 0.42); fs.lineTo(-0.95, 0.21); fs.closePath();
  const flag = add(new THREE.ShapeGeometry(fs), flagRed, hull, [0, 3.82, 0.05], [0, -Math.PI / 2, 0]);

  // rigging
  const rope = (p1, p2) => {
    const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, a.distanceTo(b), 5), ropeMat);
    r.position.copy(a).add(b).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); hull.add(r);
  };
  rope([-1.32, 3.62, 0.12], [-0.45, 0.98, 2.15]); rope([1.32, 3.62, 0.12], [0.45, 0.98, 2.15]);
  rope([-1.32, 3.62, 0.12], [-0.45, 0.98, -2.1]); rope([1.32, 3.62, 0.12], [0.45, 0.98, -2.1]);

  // sailing along a closed loop of points (x, z) at water level y
  let curve = null, u = 0, speed = 0.8, waterY = 0;
  const P = new THREE.Vector3(), Tn = new THREE.Vector3();
  function sail(points, y, spd = 0.8) {
    curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
    waterY = y; speed = spd; u = Math.random(); ship.visible = true;
  }
  function update(t, dt) {
    if (curve) {
      u = (u + speed * dt / curve.getLength()) % 1;
      curve.getPointAt(u, P); curve.getTangentAt(u, Tn);
      ship.position.set(P.x, waterY, P.z);
      ship.rotation.y = Math.atan2(Tn.x, Tn.z);
    }
    hull.position.y = Math.sin(t * 1.4) * 0.06 + 0.02;      // swell
    hull.rotation.z = Math.sin(t * 1.1) * 0.03; hull.rotation.x = Math.sin(t * 0.9 + 1) * 0.015;
    sailG.rotation.y = Math.sin(t * 0.7) * 0.02;
    flag.rotation.z = Math.sin(t * 5) * 0.12;
  }
  return { group: ship, update, sail };
}
