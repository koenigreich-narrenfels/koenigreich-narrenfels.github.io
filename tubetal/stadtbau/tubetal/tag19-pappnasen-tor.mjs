// Tubetal Tag 19 (27.12., UdlJ9373Abo): the second gate "Pappnasen-Gasse" at the road into the new land (LIVE-33).
// Taken over from the film: props19.mjs (P.gate = makeArch('Pappnasen-Gasse', ...), red nose) and stil19.mjs (P.put(P.gate, 34.5, 0.02, 55.2, 0, 0.72)).
// The new land itself (plots, road, meadow) is core code of index.html (NEULAND), because the residents' plots depend on it.
export function add({ THREE, gruppe, makeArch }) {
  const tor = makeArch('Pappnasen-Gasse', '#1f4fa0', 3.6, 'x');
  tor.position.set(34.5, 0.02, 55.2); tor.rotation.y = 0; tor.scale.setScalar(0.72);
  const nase = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe62117, roughness: 0.35 }));
  nase.position.y = 2.0 + 3.6 * 0.22 + 0.17; tor.add(nase);
  gruppe.add(tor);
}
