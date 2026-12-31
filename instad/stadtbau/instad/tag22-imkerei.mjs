// Instad Tag 22 (DhnuGm5sLLV): the bee yard of derbienenalex on the free land of the new quarter, same hives as
// the film (films/instad-tag22, director.js KORB and hof). His house with the sign "Imkerei" is plot 142.
// The film spot (17.2, 8.0) lies on free plots 103 to 110; here the yard stands west of them, so no new house grows into it.
export const ORT = [13.6, 8.4];
export const KOERBE = [[0, 0, 0, 1.15], [0.75, -0.7, 0.3, 0.85], [0.6, 0.95, 0.1, 0.85]];   // x, z, turn, size
export function add({ THREE, gruppe, TOWN_Y }) {
  const std = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
  for (const [x, z, dreh, gross] of KOERBE) {
    const g = new THREE.Group(); g.position.set(ORT[0] + x, TOWN_Y ?? 0.064, ORT[1] + z); g.rotation.y = dreh; g.scale.setScalar(gross); gruppe.add(g);
    const m = (geo, c, px, py, pz) => { const o = new THREE.Mesh(geo, std(c)); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    for (let i = 0; i < 7; i++) m(new THREE.TorusGeometry(0.2 * Math.sqrt(1 - (i / 7.2) ** 2) * 0.84, 0.036, 8, 26), i % 2 ? 0xd8a34a : 0xe3b45c, 0, 0.1 + i * 0.05, 0).rotation.x = Math.PI / 2;
    m(new THREE.SphereGeometry(0.185, 18, 12), 0xc08f3c, 0, 0.12, 0).scale.set(1, 1.5, 1);
    m(new THREE.BoxGeometry(0.5, 0.05, 0.46), 0x7a4a26, 0, 0.045, 0);
    m(new THREE.TorusGeometry(0.068, 0.013, 8, 24), 0x6e4526, 0, 0.17, 0.224);
    m(new THREE.CylinderGeometry(0.064, 0.064, 0.016, 20), 0x9c6233, 0, 0.17, 0.232).rotation.x = Math.PI / 2;
    m(new THREE.SphereGeometry(0.01, 8, 6), 0xffc84a, 0.046, 0.17, 0.244);
  }
}
