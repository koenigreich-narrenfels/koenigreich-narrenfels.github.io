// Tubetal Tag 25 (02.01.2027, 83GNwEbJ3Xs), LIVE-112: the secret lab under Lukepoppensieker's chicken shop.
// The film shows it as a cross-section; in the town it shows as an open cellar hatch beside his house: green light, smoke, the cracked giant egg.
// shortcut: the spot is relative to his house (ctx.haus), so it follows when the town rebuilds the house.
const NAME = 'Lukepoppensieker', VOR = [0.3, 0, 0.74];   // offset in house coordinates
export function add({ THREE: T, gruppe, haus }) {
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const g = new T.Group(); g.visible = false; gruppe.add(g);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const gl = 0x3dff6a, stein = M(0x8d877d), holz = M(0x8a5a32);
  for (const [w, d, x, z] of [[0.62, 0.09, 0, 0.27], [0.62, 0.09, 0, -0.27], [0.09, 0.45, 0.265, 0], [0.09, 0.45, -0.265, 0]]) add(new T.BoxGeometry(w, 0.1, d), stein, x, 0.05, z);
  add(new T.PlaneGeometry(0.46, 0.46), new T.MeshBasicMaterial({ color: gl }), 0, 0.03, 0, -Math.PI / 2);
  add(new T.BoxGeometry(0.46, 0.04, 0.5), holz, -0.44, 0.26, 0, 0, 0, 1.15);   // open flap
  const ei = add(new T.SphereGeometry(0.17, 28, 20), M(0xd9ffcf, { emissive: gl, emissiveIntensity: 0.25, roughness: 0.4 }), 0, 0.2, 0); ei.scale.set(1, 1.3, 1);
  for (let i = 0; i < 6; i++) add(new T.BoxGeometry(0.065, 0.016, 0.012), M(0x143018), -0.1 + i * 0.04, 0.27 + (i % 2 ? 0.022 : -0.022), 0.17, 0, 0, i % 2 ? 0.55 : -0.55);
  const licht = new T.PointLight(gl, 0.9, 2, 1.6); licht.position.set(0, 0.35, 0.2); g.add(licht);
  const rm = new T.MeshStandardMaterial({ color: 0x8cc97c, emissive: 0x1f4a1c, transparent: true, opacity: 0.4, depthWrite: false }), rg = new T.SphereGeometry(1, 12, 9);
  const rauch = Array.from({ length: 9 }, () => { const q = add(rg, rm, 0, 0, 0); q.castShadow = false; return q; });
  let naechste = 0;
  return { update: t => {
    if (t >= naechste) { naechste = t + 1; const h = haus?.(NAME); g.visible = !!h;
      if (h) { h.updateWorldMatrix(true, false); g.position.set(...VOR).applyMatrix4(h.matrixWorld); g.position.y = 0.062; g.rotation.y = h.rotation.y; } }
    rauch.forEach((q, i) => { const u = (t * 0.18 + i / 9) % 1; q.position.set(-0.12 + Math.sin(i * 2.4 + u * 3) * 0.1, 0.2 + u * 1.1, -0.15 + Math.cos(i * 1.7) * 0.08); q.scale.setScalar(0.04 + 0.09 * Math.sin(u * Math.PI)); });
  } };
}
