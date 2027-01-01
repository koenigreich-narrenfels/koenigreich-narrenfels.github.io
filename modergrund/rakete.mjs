// The rocket "Heimweh I": one body, one big panorama window. Used by the live page (hotelwelt.mjs) and by every shot of film Tag 17.
//   const r = baueRakete(); scene.add(r)        window empty: after the landing everyone lives in the hotel
//   besatzung(r, figures)                       18 figures look out of the window (film)
import * as THREE from 'three';
import { bau, box, zyl } from './hotelwelt.mjs';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const dicke = y => .66 + .15 * Math.cos(y * 1.05);                      // radius of the body at height y (-1.3 to 1.3)
export const FENSTER = { y: .24, hoch: .86, weit: 1.16 };               // middle, half height, half opening angle (radians around the body)
const auf = (a, y, mehr = 0) => { const r = dicke(y) + mehr; return V(Math.sin(a) * r, y, Math.cos(a) * r); };
const innen = (a, y) => Math.abs(a / FENSTER.weit) ** 4 + Math.abs((y - FENSTER.y) / FENSTER.hoch) ** 4;   // below 1 = window, a rounded rectangle

// strip of the body wall; nimm(a, y) decides which cells exist
function wand(von, bis, nA, nY, r, nimm = () => true) {
  const p = [], i = [], n = nA + 1; for (let j = 0; j <= nY; j++) for (let k = 0; k <= nA; k++) { const a = -Math.PI + k / nA * TAU, y = von + (bis - von) * j / nY, q = r(a, y); p.push(q.x, q.y, q.z); }
  for (let j = 0; j < nY; j++) for (let k = 0; k < nA; k++) { if (!nimm(-Math.PI + (k + .5) / nA * TAU, von + (bis - von) * (j + .5) / nY)) continue; const a = j * n + k; i.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(i); g.computeVertexNormals(); return g;
}

export function baueRakete() {
  const r = new THREE.Group(), q = bau(), ROT = '#d8342f', lat = (pts, c) => q(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 36), c);
  q(wand(-1.3, 1.3, 120, 52, (a, y) => auf(a, y), (a, y) => innen(a, y) > 1), '#f3f4f8');
  lat(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [Math.max(.001, dicke(1.3) * Math.cos(t * Math.PI / 2) ** .8), 1.3 + 1.3 * Math.sin(t * Math.PI / 2) ** 1.25]; }), ROT);
  lat([[dicke(-.72) + .025, -.9], [dicke(-.72) + .03, -.72]], ROT); lat([[.3, -1.72], [.46, -1.3], [dicke(-1.3), -1.3]], '#6a6f80');
  for (let i = 0; i < 3; i++) { const a = (i + .5) * TAU / 3; q(box(.1, 1, .8), ROT, Math.sin(a) * .98, -1.25, Math.cos(a) * .98, 0, a); }   // no fin under the window
  const ring = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const w = i / 48 * TAU, c = Math.cos(w), s = Math.sin(w); return auf(FENSTER.weit * Math.sign(c) * Math.abs(c) ** .5, FENSTER.y + FENSTER.hoch * Math.sign(s) * Math.abs(s) ** .5, .01); }), true);
  q(new THREE.TubeGeometry(ring, 120, .062, 8, true), '#e0aa35');
  for (let i = 0; i < 20; i++) { const p = ring.getPointAt(i / 20), n = V(p.x, 0, p.z).normalize().multiplyScalar(.05); q(new THREE.SphereGeometry(.026, 8, 6), '#fff2d8', p.x + n.x, p.y, p.z + n.z); }
  const teil = (g, m, schatten = false) => { const o = new THREE.Mesh(g, m); o.castShadow = schatten; o.receiveShadow = schatten; r.add(o); return o; };
  teil(q.fertig(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), true);
  teil(wand(-1.25, 1.28, 40, 8, (a, y) => auf(a, y, -.03)), new THREE.MeshStandardMaterial({ color: '#7a4f86', emissive: '#ff9a4a', emissiveIntensity: .32, roughness: 1, side: THREE.BackSide }));   // warm light inside
  const scheibe = (fein, f, mehr) => wand(FENSTER.y - FENSTER.hoch, FENSTER.y + FENSTER.hoch, fein, 60, (a, y) => auf(a, y, mehr + .07 * Math.max(0, 1 - innen(a, y))), f);
  const glas = teil(scheibe(120, (a, y) => innen(a, y) <= 1, .02), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: .13, roughness: .05, depthWrite: false }));
  const glanz = teil(scheibe(420, (a, y) => { const u = a + y * .55; return innen(a, y) < .55 && (Math.abs(u + .62) < .07 || Math.abs(u + .42) < .028); }, .03), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .42, depthWrite: false }));
  r.userData = { glas, glanz, ring: new THREE.TubeGeometry(ring, 90, .035, 8, true) }; glas.renderOrder = 2; glanz.renderOrder = 3; r.name = 'rakete'; return r;
}

// 18 figures of figur.mjs (head 0.545 above the ground, radius 0.125) squeezed behind the glass in rows of 4, 5, 5, 4
export function besatzung(rakete, figuren) {
  const g = new THREE.Group(); let n = 0;
  [[4, .8, .52], [5, .44, .56], [5, .07, .58], [4, -.3, .58]].forEach(([zahl, y, r], reihe) => { for (let i = 0; i < zahl && n < figuren.length; i++, n++) {
    const f = figuren[n], a = (i - (zahl - 1) / 2) * (zahl === 5 ? .43 : .46), s = 1.28, sitz = new THREE.Group(); f.scale.setScalar(s); f.position.y = -.545 * s; sitz.add(f); sitz.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    sitz.rotation.set(0, a * .7, Math.sin(n * 2.3) * .16); sitz.userData = { y, n }; f.userData.arms?.forEach((m, j) => { m.rotation.x = (n + j) % 3 ? -2.5 : 0; }); g.add(sitz); } });
  const lampe = new THREE.PointLight('#ffd9a0', 2.2, 4); lampe.position.set(0, .5, .95); g.add(lampe);
  g.userData.takt = t => { for (const c of g.children) if (c.userData.n !== undefined) c.position.y = c.userData.y + Math.abs(Math.sin(t * 9 + c.userData.n * 1.9)) * .035; };
  rakete.add(g); rakete.userData.leute = g; return g;
}

// the window as a door: hides the pane of the rocket and gives a copy on a hinge; tuer.rotation.y opens it (film row 9: they climb out of the window)
export function fensterTuer(rakete) {
  const { glas, glanz, ring } = rakete.userData, tuer = new THREE.Group(), p = auf(FENSTER.weit, FENSTER.y, .03); tuer.position.set(p.x, 0, p.z); const innenTeil = new THREE.Group(); innenTeil.position.set(-p.x, 0, -p.z); tuer.add(innenTeil);
  innenTeil.add(new THREE.Mesh(glas.geometry, glas.material), new THREE.Mesh(glanz.geometry, glanz.material), new THREE.Mesh(ring, new THREE.MeshStandardMaterial({ color: '#e0aa35', roughness: .5 }))); tuer.visible = false; rakete.add(tuer); return tuer;
}
