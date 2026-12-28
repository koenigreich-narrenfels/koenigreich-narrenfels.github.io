// Tokmond Tag 16 (28.12., 7724404117493320982): Kometzki is fired and sweeps the moon (LIVE-39). Belongs to tag16-helm.mjs, ends with the same vote HELM / BESEN.
// Broom: shape of the film films/tokmond-tag16 (tag16.mjs, w.broom), origin = where the hand holds it. The sweeping while he stands still is made for the live page.
export function add({ THREE, mayor }) {
  if (!mayor) throw new Error('Kometzki (mayor) missing');
  const besen = new THREE.Group(), griff = new THREE.Vector3(); let arme = null, verschraenkt = null;
  const teil = (g, c, x, y) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, 0); m.castShadow = true; besen.add(m); return m; };
  teil(new THREE.CylinderGeometry(0.0125, 0.0125, 0.66, 8), 0xb98552, 0, -0.03); teil(new THREE.BoxGeometry(0.21, 0.04, 0.07), 0x5b3a22, 0, -0.37);
  for (let i = 0; i < 7; i++) teil(new THREE.BoxGeometry(0.027, 0.11, 0.062), 0xe2b94f, -0.084 + i * 0.028, -0.435).rotation.z = (i - 3) * 0.05;
  return { update(t) {   // the page hangs the figure in later than this module; runs every frame after the page posed him
    if (!arme) {
      let kopf = null; mayor.traverse(o => { if (!kopf && o.isGroup && o.position.y > 200 && !o.position.x && o.parent?.children.filter(a => a.isGroup && Math.abs(a.position.x) === 74).length === 2) kopf = o; });
      if (!kopf) return;
      const wurzel = kopf.parent; arme = wurzel.children.filter(a => a.isGroup && Math.abs(a.position.x) === 74);
      verschraenkt = wurzel.children.find(o => o.isGroup && !o.position.x && o.position.y === arme[0].position.y);   // folded arms of the standing figure
      besen.scale.setScalar(1 / wurzel.scale.x); wurzel.add(besen);
    }
    const s = Math.sin(t * 3); let steht = verschraenkt?.visible;
    if (steht) { verschraenkt.visible = false; arme.forEach((a, i) => { a.visible = true; a.rotation.set(-0.85 + 0.2 * s, 0, i ? -0.1 : 0.1); }); }   // sweeps instead of folding his arms
    arme[1].updateMatrix(); besen.position.copy(griff.set(0, -105, 0).applyMatrix4(arme[1].matrix));
    besen.rotation.set(steht ? 0.25 * s : 0.1, 0, 0.12);
  } };
}
