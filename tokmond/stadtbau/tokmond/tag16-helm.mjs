// Tokmond Tag 16 (28.12.): Kometzki is fired, Robo Bolzen wears his helmet until a new vote decides (HELM / BESEN).
// The film films/tokmond-tag16 uses helmTeile() and SITZ from here, so film and live page show the same helmet.
export const SITZ = { y: 8, z: 12, s: 1.95 };   // on Bolzen's head, in units of his head
// takes glass, antenna and red lamp off Kometzki's head and adds a collar that keeps the glass readable
export function helmTeile(THREE, kopf) {
  const hex = m => m.material?.color?.getHex(), teile = kopf.children.filter(m => m.isMesh && (m.material.transparent && hex(m) === 0xbcecff || hex(m) === 0xff3123 || m.position.x > 40 && m.position.y > 80 && m.position.y < 95 && Math.abs(m.position.z) < 4));
  if (teile.length !== 3) throw new Error(`Kometzki: helmet parts not found (${teile.length})`);
  const helm = new THREE.Group(), ring = new THREE.Group();
  for (const [r, y, c] of [[60, -44, 0xe8641e], [63, -53, 0xf4f1e8]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 7, 10, 28), new THREE.MeshLambertMaterial({ color: c })); m.position.y = y; m.rotation.x = Math.PI / 2; m.castShadow = true; ring.add(m); }
  helm.add(...teile, ring); return { helm, ring };
}
export function add({ THREE, mayor, manni }) {
  if (!mayor || !manni) throw new Error('Kometzki (mayor) or Bolzen (manni) missing');
  let fertig = false;
  return { update() {   // the page hangs the two figures in later than this module
    if (fertig) return;
    let kopf = null, bot = null;
    mayor.traverse(o => { if (o.isMesh && o.material.transparent && o.material.color?.getHex() === 0xbcecff) kopf = o.parent; });
    manni.traverse(o => { if (!bot && o.isGroup && o.position.y === 314 && !o.position.x) bot = o; });   // head of companion('bolzen') in lowpoly/crew.mjs
    if (!kopf || !bot) return;
    const { helm } = helmTeile(THREE, kopf); helm.position.set(0, SITZ.y, SITZ.z); helm.scale.setScalar(SITZ.s); bot.add(helm); fertig = true;
  } };
}
