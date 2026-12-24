// Pedestal for the landmark of the first 100 residents (Tag 16). Open land in the south-west beside the school lot: no plot is used, no building moves.
// The top stays empty until the vote on the landmark is done. y = 0.05 is the ground of the lot; the front with the sign looks to +x.
import * as T from 'three';

export const SOCKEL = { x0: 14, x1: 19, z0: 42, z1: 48, cx: 16.5, cz: 45, top: 0.81 };   // tile edges (x1, z1 exclusive), middle, height of the platform
export const inSockel = (x, z) => x >= SOCKEL.x0 && x < SOCKEL.x1 && z >= SOCKEL.z0 && z < SOCKEL.z1;

export function sockel() {
  const group = new T.Group(); group.name = 'sockel'; group.position.set(SOCKEL.cx, 0.05, SOCKEL.cz); group.rotation.y = Math.PI / 2;   // built with the front at +z
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, ...o });
  const add = (geo, m, x, y, z, parent = group) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n);
  const stone = M(0xd9d2c3), pale = M(0xefe9dc), paving = M(0xcfc6b4), gold = M(0xffc93c, { metalness: 0.3, roughness: 0.45 }), dark = M(0x5c3820), red = M(0xc4281c, { side: T.DoubleSide }), rope = M(0xe8d3a0);
  add(C(2.35, 2.35, 0.03, 32), paving, 0, 0.012, 0);
  add(C(2.02, 2.02, 0.034, 32), pale, 0, 0.012, 0);
  add(B(2.3, 0.1, 2.3), stone, 0, 0.07, 0); add(B(1.95, 0.1, 1.95), pale, 0, 0.16, 0);
  add(B(1.5, 0.5, 1.5), stone, 0, 0.45, 0); add(B(1.72, 0.08, 1.72), pale, 0, 0.72, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(B(0.12, 0.5, 0.12), pale, x * 0.72, 0.45, z * 0.72);

  // sign on the front
  const c = document.createElement('canvas'); c.width = 1200; c.height = 440; const g = c.getContext('2d');
  g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 1200, 440); g.fillStyle = '#7a1218'; g.fillRect(16, 16, 1168, 408);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff4d6'; g.font = '900 122px Arial'; g.fillText('FÜR DIE ERSTEN', 600, 118, 1120);
  g.fillStyle = '#ffd23f'; g.font = '900 250px Arial'; g.fillText('100', 600, 300);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  add(B(1.26, 0.48, 0.04), dark, 0, 0.45, 0.77);
  add(new T.PlaneGeometry(1.22, 0.447), new T.MeshStandardMaterial({ map, roughness: 0.9 }), 0, 0.45, 0.795);

  // rope post beside the sign and a low rope fence behind the pedestal
  add(C(0.035, 0.045, 1.25, 8), dark, 1.28, 0.63, 1.0); add(B(0.62, 0.05, 0.05), dark, 1.0, 1.22, 1.0); add(new T.IcosahedronGeometry(0.06, 1), gold, 1.28, 1.29, 1.0);
  const zug = new T.Group(); zug.name = 'zugseil'; group.add(zug); add(C(0.014, 0.014, 0.8, 6), rope, 1.42, 0.82, 1.0, zug); add(C(0.03, 0.03, 0.1, 8), red, 1.42, 0.42, 1.0, zug);
  const posts = [[1.75, 0.55], [1.75, -0.7], [1.2, -1.75], [0, -1.98], [-1.2, -1.75], [-1.75, -0.7], [-1.75, 0.55]];
  posts.forEach(([x, z], i) => {
    add(C(0.03, 0.04, 0.4, 8), dark, x, 0.22, z); add(new T.IcosahedronGeometry(0.05, 1), gold, x, 0.45, z);
    const n = posts[i + 1]; if (!n) return;
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(x, 0.4, z), new T.Vector3((x + n[0]) / 2, 0.2, (z + n[1]) / 2), new T.Vector3(n[0], 0.4, n[1]));
    add(new T.TubeGeometry(curve, 10, 0.016, 5), red, 0, 0, 0);
  });

  // the cloth: u = 0 hangs over the sign, u = 1 lies in front of the step (its place on the town page)
  const geo = new T.PlaneGeometry(1.44, 0.62, 18, 8), flat = geo.attributes.position.array.slice(), tuch = add(geo, red, 0, 0, 0); tuch.name = 'tuch';
  const fall = u => {
    const p = geo.attributes.position, down = Math.min(1, u * 1.15), k = down * down * (3 - 2 * down);
    for (let i = 0; i < p.count; i++) {
      const x = flat[i * 3], v = 0.31 - flat[i * 3 + 1], w = 0.03 * Math.sin(x * 21) * (0.35 + v);   // v = distance from the upper hem
      const hang = [x, 0.77 - v, 0.87 + w + 0.02 * v], lie = [x * (0.72 + 0.1 * Math.sin(v * 9)), 0.045 + 0.06 * Math.abs(Math.sin(x * 9 + v * 11)), 1.28 + (0.62 - v) * 0.5 + 0.05 * Math.sin(x * 7)];
      const mid = 4 * k * (1 - k); p.setXYZ(i, hang[0] + (lie[0] - hang[0]) * k, hang[1] + (lie[1] - hang[1]) * down * down, hang[2] + (lie[2] - hang[2]) * k + 0.08 * mid * Math.sin(x * 11 + u * 9));
    }
    p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  fall(1);
  return { group, tuch, fall };
}
