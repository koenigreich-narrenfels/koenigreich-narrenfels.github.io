// Adapters for models that the Tubetal live page already has (copies in original/). Nothing here is drawn anew.
import { original } from './original/live.mjs';
import { DEKO_B } from './original/deko-b.mjs';

const hilfen = k => { const T = k.T, c = new T.Color(); return { box: new T.BoxGeometry(1, 1, 1), rbox: k.kante(1, 1, 1, .07), nacht: k.o.licht ?? 0, smat: v => k.mat(typeof v === 'number' ? v : c.set(v).getHex()) }; };
export const live = k => original(k.T, hilfen(k));

export function traktorVorlage(k) {   // nose to +z instead of +x
  const q = live(k), t = q.traktor(), gruppe = new k.T.Group(); t.rotation.y = -Math.PI / 2; gruppe.add(t); return { gruppe, raeder: q.tractorWheels };
}
export function pferdVorlage(k, mitStall) {   // the horse of the live stable (nose along +x); with mitStall the whole stable
  const q = live(k), g = q.buildStable('film'), h = q.horses[0]; g.traverse(m => { if (typeof m.material === 'number') m.material = k.mat(m.material); });   // the live code hands the eyes over as a bare colour
  if (!mitStall) h.hg.position.set(0, 0, 0); return { ...h, g: mitStall ? g : h.hg };
}
// A yard prop of the live page (deko-b.mjs), turned so that its front looks to +z. Returns update(t).
export function deko(k, p, name, accent = 0xf2c12e) {
  const T = k.T, h = hilfen(k), g = p.sub(0, 0, 0, [0, -Math.PI / 4, 0]).g, zeit = [];
  const add = (geo, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, typeof c === 'number' ? h.smat(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  DEKO_B[name]({ THREE: T, box: h.box, rbox: h.rbox, mat: h.smat, add, accent, ph: 0, live(fn) { const o = new T.Group(); g.add(o); zeit.push(t => fn(o, t)); return o; } });
  return t => zeit.forEach(f => f(t));
}
