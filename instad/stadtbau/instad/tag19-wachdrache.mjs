// Instad Tag 19 "Der Tuersteher": Felix is Wachmann. Guard post and sign EINLASS NUR MIT ESSEN outside the east gate (42.5, 35.5),
// Felix with a far too small helmet in front of it. Gate, houses, plots and roads stay as they are; plot 101 with the sign FELIX stays his home.
// Live page: when this block goes online, tag18-felix.mjs must keep its two signs but not the sleeping Felix, or he stands there twice.
// The film imports wachposten() and helm() and moves its own Felix.
import { createDragon } from '../../models/instad/drache.mjs';
export const TOR = { x: 43.7, z: 35.5 }, POSTEN = { x: 44.5, z: 38.0 }, SCHILD = { x: 44.3, z: 37.0 };
const PI = Math.PI, MM = 0.00085, S = 358;   // 358 mm per dragon metre, the size since Tag 17

const werkzeug = THREE => {
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
  const mesh = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  return { std, mesh, bx: (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), std(c), x, y, z, p), cyl: (a, b, h, c, x, y, z, p, n = 8) => mesh(new THREE.CylinderGeometry(a, b, h, n), std(c), x, y, z, p) };
};

export function wachposten(THREE, gruppe, y = 0.064) {
  const { std, mesh, bx, cyl } = werkzeug(THREE);
  // sentry box, open to the east road
  const h = new THREE.Group(); h.position.set(POSTEN.x, y, POSTEN.z); h.rotation.y = PI / 2; gruppe.add(h);
  bx(0.62, 0.05, 0.56, 0x6e4526, 0, 0.025, 0, h);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) bx(0.05, 0.86, 0.125, i % 2 ? 0xb0733f : 0x9c6233, s * 0.27, 0.47, -0.19 + i * 0.13, h); cyl(0.035, 0.04, 0.98, 0x5b3a22, s * 0.27, 0.49, 0.25, h); }
  for (let i = 0; i < 4; i++) bx(0.13, 0.86, 0.05, i % 2 ? 0xa86c3a : 0xc08349, -0.2 + i * 0.133, 0.47, -0.25, h);
  for (const s of [-1, 1]) { const d = bx(0.5, 0.05, 0.74, s < 0 ? 0xb3262a : 0x9d2025, s * 0.19, 1.05, 0, h); d.rotation.z = -s * 0.62; }
  bx(0.06, 0.06, 0.8, 0xf5b844, 0, 1.19, 0, h);
  const schild = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 16), std(0x1f4f8f), 0, 0.98, 0.29, h); schild.rotation.x = PI / 2;
  mesh(new THREE.SphereGeometry(0.04, 10, 8), std(0xf5b844), 0, 0.98, 0.31, h);
  // sign on two posts beside the gate, facing the queue
  const g = new THREE.Group(); g.position.set(SCHILD.x, y, SCHILD.z); g.rotation.y = PI / 2; gruppe.add(g);
  for (const s of [-1, 1]) { cyl(0.035, 0.042, 1.2, 0x6e4526, s * 0.42, 0.6, -0.03, g); mesh(new THREE.ConeGeometry(0.045, 0.09, 8), std(0xe3b57a), s * 0.42, 1.24, -0.03, g); }
  bx(1.08, 0.56, 0.05, 0x7a4a26, 0, 0.86, 0.02, g);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  c.fillStyle = '#f3dfb0'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = '#c99a55'; c.lineWidth = 5; for (const yy of [170, 342]) { c.beginPath(); c.moveTo(0, yy); c.lineTo(1024, yy); c.stroke(); } c.strokeStyle = '#6e4526'; c.lineWidth = 22; c.strokeRect(11, 11, 1002, 490);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a1f12'; c.font = '900 176px Arial'; c.fillText('EINLASS', 512, 118, 940); c.font = '900 120px Arial'; c.fillText('NUR MIT', 512, 262, 940); c.fillStyle = '#b3262a'; c.font = '900 190px Arial'; c.fillText('ESSEN', 512, 405, 940); tx.needsUpdate = true;
  mesh(new THREE.PlaneGeometry(1.02, 0.51), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }), 0, 0.86, 0.047, g).castShadow = false;
  return { posten: h, schild: g };
}

// helmet in dragon metres, origin at the rim: a man's helmet on a dragon's head
export function helm(THREE, parent) {
  const { std, mesh, cyl } = werkzeug(THREE), h = new THREE.Group(); parent.add(h);
  mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, 2 * PI, 0, PI / 2), std(0x62839b), 0, 0, 0, h).scale.y = 0.85;
  cyl(0.515, 0.515, 0.1, 0xf5b844, 0, 0, 0, h, 18);
  const stange = (a, b, r, r2, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r2, r, A.distanceTo(B), 9), std(c), ...A.clone().lerp(B, 0.5).toArray(), h); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
  for (const s of [-1, 1]) { stange([s * 0.4, 0.12, 0], [s * 0.68, 0.26, 0], 0.11, 0.08, 0xffedc4); stange([s * 0.68, 0.26, 0], [s * 0.78, 0.54, 0], 0.08, 0.01, 0xffedc4); }
  for (let i = -2; i <= 2; i++) mesh(new THREE.SphereGeometry(0.03, 6, 5), std(0x482621), 0.51 * Math.sin(i * 0.5), 0, 0.51 * Math.cos(i * 0.5), h);
  const n = mesh(new THREE.BoxGeometry(0.08, 0.36, 0.08), std(0xf5b844), 0, 0.17, 0.44, h); n.rotation.x = -0.34;
  return h;
}

export function add({ THREE, gruppe, TOWN_Y, FILM }) {
  const y = TOWN_Y ?? 0.064; wachposten(THREE, gruppe, y);
  if (!FILM || +String(FILM).replace(/\D/g, '') >= 20) return;   // Tag 20: Felix lies on the jetty (tag20-steg.mjs); guard post and sign stay at the gate (LIVE-48)
  const root = new THREE.Group(); root.scale.setScalar(MM); root.position.set(TOR.x + 1.6, y, TOR.z - 1.05); root.rotation.y = PI / 2; gruppe.add(root);
  const d = createDragon(root, 'instad', { scale: S }), lampen = []; root.traverse(o => o.isLight && lampen.push(o)); lampen.forEach(l => l.removeFromParent());
  const h = helm(THREE, d.head); h.position.set(0, 0.5, 0.1); h.rotation.x = -0.12;
  return { update: t => d.update(t, 0) };
}
