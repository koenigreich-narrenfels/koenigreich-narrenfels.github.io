// Tubetal Tag 22 (30.12., QCs3HiLr3HM): shared helpers of the four tag22 blocks.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag22/neu22.mjs), same places as in the film.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kit } from '../../welt/kit.mjs';
export const Y = 0.062, STREET = 44.6, WEST = -Math.PI / 2;   // the new street on the meadow east of the town, fronts look west
export function hilfe(T, gruppe, gluehen) {
  const grp = () => { const g = new T.Group(); gruppe.add(g); return g; };
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
  const add = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (a, b, h, n = 16) => new T.CylinderGeometry(a, b, h, n), S = r => new T.SphereGeometry(r, 16, 12);
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const sign = (g, w, h, x, y, z, text, bg, fg, ry = 0) => add(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.lineWidth = 14; c.strokeStyle = fg; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(H * 0.6)}px Arial`; c.fillText(text, W / 2, H / 2 + 4, W - 40); }) }), x, y, z, 0, ry);
  const house = draw => { const g = grp(), k = kit({ THREE: T, mergeGeometries, gluehen }); draw(k); g.add(k.fertig('tag22')); return g; };
  const put = (g, x, z, yaw = WEST, y = Y, s = 1) => { g.position.set(x, y, z); g.rotation.set(0, yaw, 0); g.scale.setScalar(s); return g; };
  return { grp, M, add, B, C, S, tex, sign, house, put };
}
