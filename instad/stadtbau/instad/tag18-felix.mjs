// Instad Tag 18 (27.12., DhdjWONhtIE): Felix is free, the net is gone. He sleeps on plot 101 (Ostviertel, middle 50, 39), the sign there says FELIX
// and leans back; on plot 100 stands the next empty sign "DEIN NAME?" (LIVE-31). instad.html keeps both plots free of residents (FELIX18).
// Taken over from the film films/instad-tag18: stadtbau.mjs (sign: posts, board, canvas text, hinge) and index.html (P1 = plot 101, P2 = plot 100,
// signs at (0.95, 0) and (0.95, P2.z - P1.z) facing east, FELIX bent by 0.42; Felix 'plumps' at (PX - 0.3, PZ - 0.1), turned -0.48).
// Felix's sleeping clip of the film needs film-only figure code, so here he rests with the dragon model of the net (felix-netz.mjs): same size, breathing.
import { createDragon } from '../../models/instad/drache.mjs';
const PI = Math.PI, MM = 0.00085, S = 358;   // 358 mm per dragon metre, the size of Tag 17/18

export function add({ THREE, gruppe, plots, TOWN_Y, FILM }) {
  const P1 = plots.find(p => p.id === 101), P2 = plots.find(p => p.id === 100);
  if (!P1 || !P2) throw new Error('plots 100/101 missing');
  const PX = P1.x + 1, PZ = P1.z + 1, y = TOWN_Y ?? 0.064;
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
  const mesh = (g, m, x, yy, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, yy, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const bx = (w, h, d, c, x, yy, z, p) => mesh(new THREE.BoxGeometry(w, h, d), std(c), x, yy, z, p);
  const cyl = (a, b, h, c, x, yy, z, p, n = 8) => mesh(new THREE.CylinderGeometry(a, b, h, n), std(c), x, yy, z, p);
  const ort = new THREE.Group(); ort.position.set(PX, y, PZ); gruppe.add(ort);
  // ---- sign of the film (stadtbau.mjs, schild): two posts, board, text on canvas, hinge at the ground
  const schild = (px, pz, ry, text, biege) => {
    const g = new THREE.Group(), h = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = ry; g.add(h); ort.add(g);
    for (const s of [-1, 1]) { cyl(0.035, 0.042, 0.92, 0x6e4526, s * 0.36, 0.46, -0.03, h); mesh(new THREE.ConeGeometry(0.045, 0.09, 8), std(0xe3b57a), s * 0.36, 0.965, -0.03, h); }
    bx(1.02, 0.46, 0.05, 0x7a4a26, 0, 0.66, 0.02, h);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 440; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    mesh(new THREE.PlaneGeometry(0.96, 0.4125), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }), 0, 0.66, 0.047, h).castShadow = false;
    c.fillStyle = '#f3dfb0'; c.fillRect(0, 0, 1024, 440); c.strokeStyle = '#c99a55'; c.lineWidth = 5; for (const yy of [148, 294]) { c.beginPath(); c.moveTo(0, yy); c.lineTo(1024, yy); c.stroke(); } c.strokeStyle = '#6e4526'; c.lineWidth = 22; c.strokeRect(11, 11, 1002, 418);
    c.fillStyle = '#3a1f12'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const zeilen = text.split('\n'), gr = zeilen.length > 1 ? 180 : 270; c.font = `900 ${gr}px Arial`;
    zeilen.forEach((q, i) => c.fillText(q, 512, 228 + (i - (zeilen.length - 1) / 2) * 186, 940)); tx.needsUpdate = true;
    h.rotation.x = -biege;
  };
  schild(0.95, 0, PI / 2, 'FELIX', -0.42);
  schild(0.95, P2.z - P1.z, PI / 2, 'DEIN\nNAME?', 0);
  if (!FILM || +String(FILM).replace(/\D/g, '') >= 19) return;   // Tag 19: Felix stands guard in the east gate (tag19-wachdrache.mjs), only the two signs stay (LIVE-44)
  // ---- Felix asleep on his plot
  const root = new THREE.Group(); root.scale.setScalar(MM); root.position.set(PX - 0.3, y, PZ - 0.1); root.rotation.y = -0.48; gruppe.add(root);
  const d = createDragon(root, 'instad', { scale: S }), lampen = []; root.traverse(o => o.isLight && lampen.push(o)); lampen.forEach(l => l.removeFromParent());
  d.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const { chestGroup: body, neckSegments: neck, jawPivot: jaw, leftWingPivot: L, rightWingPivot: R, leftWingOuter: l, rightWingOuter: r } = d.rig;
  const pose = t => {
    d.update(t, 0);
    const n = 0.5 + 0.5 * Math.sin(t * 2.1);   // slow breath, as the film's schlaf()
    body.position.y = 1.2 + 0.03 * n; body.scale.setScalar(1 + 0.03 * n);
    L.rotation.z = 0.15; R.rotation.z = -0.15; l.rotation.z = 0.9; r.rotation.z = -0.9;   // wings folded
    for (const seg of neck) seg.rotation.x = 0.22 + 0.02 * n;
    d.head.rotation.set(0.35, -0.2, 0); jaw.rotation.x = 0.05 + 0.06 * n;
  };
  pose(0);
  return { update: t => pose(t) };
}
