// Patrol car of Charlie-o1o9l (Polizist): it drives through the side streets between the houses and over the main roads. 4.4 m long at 0.5 units = 1.75 m.
import { setze, strecke, VERKEHR } from './verkehr.mjs';
const FAHRER = 'Charlie-o1o9l', V = 0.95, ACHSE = 0.38, L = 1.25, B = 0.46;
const e = 0.32;   // tight corners in the side streets
export const RUNDE = [[13.5, 39.15, 0.55], [38.97, 39.15, e], [38.97, 32, e], [41.5, 32, 0.5], [41.5, 25.07, 0.5], [34.5, 25.07, 0.5], [34.5, 15.95, 0.5], [38.97, 15.95, e], [38.97, 13.5, 0.5], [13.5, 13.5, 0.8]];
export const GROSS = [[13.5, 34.5, 0.8], [41.5, 34.5, 0.8], [41.5, 13.5, 0.8], [13.5, 13.5, 0.8]];   // while a side street of the round is closed
function wagen(T) {
  const g = new T.Group(), M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.4, ...o }), weiss = M(0xf4f5f7), blau = M(0x2456b8), glas = M(0x22303f, { roughness: 0.12 }), dunkel = M(0x1b1c20, { roughness: 0.9 }), stahl = M(0xc9ccd2, { metalness: 0.4, roughness: 0.3 }), hell = M(0xfff0bd, { emissive: 0xffe9a8, emissiveIntensity: 0.8 }), rot = M(0xe03a2a, { emissive: 0xe03a2a, emissiveIntensity: 0.6 });
  const m = (geo, mat, x = 0, y = 0, z = 0, ziel = g) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; ziel.add(o); return o; };
  // side view [z, y], pulled to the width, soft edges
  const profil = (p, b, mat, k = 0.025) => { const s = new T.Shape(); s.moveTo(...p[0]); const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], c = p[(i + 1) % n]; i ? s.quadraticCurveTo(...a, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2) : s.lineTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); } s.quadraticCurveTo(...p[0], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
    const o = m(new T.ExtrudeGeometry(s, { depth: b - 2 * k, bevelEnabled: true, bevelSize: k, bevelThickness: k, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -(b - 2 * k) / 2).rotateY(-Math.PI / 2), mat); return o; };
  const h = L / 2 - 0.025; profil([[-h, 0.09], [0, 0.085], [h, 0.09], [h, 0.23], [h - 0.05, 0.245], [0.2, 0.275], [-h + 0.05, 0.28], [-h, 0.25]].flatMap((q, i, a) => { const n = a[(i + 1) % a.length]; return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]]; }), B, weiss);
  profil([[-0.42, 0.25], [-0.1, 0.24], [0.27, 0.25], [0.1, 0.43], [-0.05, 0.445], [-0.25, 0.43]], B - 0.07, glas); profil([[-0.27, 0.42], [-0.08, 0.415], [0.1, 0.42], [0.07, 0.45], [-0.08, 0.458], [-0.24, 0.45]], B - 0.09, weiss, 0.012);
  for (const s of [-1, 1]) { m(new T.BoxGeometry(0.006, 0.045, 0.95), blau, s * (B / 2 + 0.001), 0.19, 0); m(new T.CylinderGeometry(0.03, 0.03, 0.02, 16).rotateX(Math.PI / 2), hell, s * 0.16, 0.19, L / 2); m(new T.BoxGeometry(0.08, 0.035, 0.012), rot, s * 0.16, 0.21, -L / 2); m(new T.SphereGeometry(0.026, 12, 8).scale(1, 0.8, 0.6), weiss, s * (B / 2 + 0.018), 0.29, 0.2); }
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 48 }), x = c.getContext('2d'); x.fillStyle = '#2456b8'; x.fillRect(0, 0, 256, 48); x.fillStyle = '#fff'; x.font = '800 40px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 128, 26); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  for (const s of [-1, 1]) m(new T.PlaneGeometry(0.4, 0.075), new T.MeshStandardMaterial({ map, roughness: 0.5 }), s * (B / 2 + 0.006), 0.19, -0.02).rotation.y = s * Math.PI / 2;
  m(new T.BoxGeometry(B - 0.12, 0.03, 0.012), dunkel, 0, 0.14, L / 2 + 0.001); m(new T.BoxGeometry(0.26, 0.018, 0.07), dunkel, 0, 0.468, -0.08);
  const licht = [-1, 1].map(s => m(new T.CapsuleGeometry(0.02, 0.07, 4, 10).rotateZ(Math.PI / 2), M(0x3d7dff, { emissive: 0x2f6dff, emissiveIntensity: 0.4 }), s * 0.075, 0.49, -0.08).material), raeder = [];
  for (const s of [-1, 1]) for (const z of [-ACHSE, ACHSE]) { const r = new T.Group(); r.position.set(s * (B / 2 - 0.03), 0.095, z); g.add(r); raeder.push(r); m(new T.CylinderGeometry(0.095, 0.095, 0.07, 24).rotateZ(Math.PI / 2), dunkel, 0, 0, 0, r); m(new T.CylinderGeometry(0.055, 0.055, 0.076, 12).rotateZ(Math.PI / 2), stahl, 0, 0, 0, r); for (let i = 0; i < 5; i++) m(new T.SphereGeometry(0.009, 6, 4), dunkel, s * 0.038, Math.cos(i * 1.257) * 0.035, Math.sin(i * 1.257) * 0.035, r); }
  return { g, raeder, licht };
}
export function add({ THREE, gruppe, nameLabel, namen }) {
  const { g, raeder, licht } = wagen(THREE), a = VERKEHR.neu({ name: FAHRER, lang: L + 0.03, breit: B + 0.04, rang: 1 }), schild = nameLabel(`${FAHRER} · Polizei`); schild.position.set(0, 0.95, 0); g.add(schild); gruppe.add(g);
  let s = 0, weg = null, zu = null; window.__streife = { ort: a, get strecke() { return weg; } };
  return { update(t, dt) {
    g.visible = a.an = namen().includes(FAHRER) && !!window.__welt?.strassen.some(q => q.art === 'neben'); if (!a.an) return;
    const gesperrt = !!window.__nebenZu?.size; if (gesperrt !== zu) { zu = gesperrt; weg = strecke(zu ? GROSS : RUNDE); s = 0; }
    const v = VERKEHR.schritt(a, dt, V); s += v * dt; setze(a, weg, s, ACHSE); g.position.set(a.x, 0.062, a.z); g.rotation.y = Math.atan2(a.dx, a.dz);
    for (const r of raeder) r.rotation.x += v * dt / 0.095; licht.forEach((m, i) => { m.emissiveIntensity = (t * 1.6 + i / 2) % 1 < 0.15 ? 2.5 : 0.35; });
  } };
}
