// Tubetal Tag 23 (31.12., 0c73knXf-XE), LIVE-71: KUHSTROM won the vote of Tag 22. Treadwheel with three cows on the meadow; it powers the Döner shop and the E-Sport house (STROM in tag22-doener-esport.mjs).
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag23/neu23.mjs), same place as in the film. Cows: models/tubetal/tiere.mjs, copy of Filmbibliothek/tubetal.
import { hilfe, Y } from './tag22-hilfe.mjs';
import { tiere } from '../../models/tubetal/tiere.mjs';
export function add({ THREE: T, gruppe }) {
  const { grp, M, add, B, C, S } = hilfe(T, gruppe), R = (r, t) => new T.TorusGeometry(r, t, 10, 36), WR = 0.8, D = 1.2;
  const wood = M(0x9a6437), dark = M(0x5b3a20), steel = M(0xaab0b8, { metalness: 0.5, roughness: 0.4 }), glut = M(0xc07a3a, { emissive: 0xff6a10, emissiveIntensity: 0.5 }), lampe = M(0xfff1a8, { emissive: 0xffd23f, emissiveIntensity: 2.2 });
  const g = grp(), rad = new T.Group(); g.position.set(40.3, Y, 43.6); rad.position.y = WR + 0.06; g.add(rad);
  for (const z of [-D / 2, D / 2]) add(rad, R(WR, 0.04), glut, 0, 0, z);
  for (let j = 0; j < 5; j++) add(rad, B(WR * 2, 0.04, 0.03), wood, 0, 0, -D / 2, 0, 0, j * Math.PI / 5);
  for (let j = 0; j < 22; j++) { const a = j * Math.PI / 11; add(rad, B(0.07, 0.025, D), wood, Math.cos(a) * WR, Math.sin(a) * WR, 0, 0, 0, a + Math.PI / 2); }
  for (const z of [-D / 2 - 0.09, D / 2 + 0.09]) for (const t of [-1, 1]) add(g, B(0.07, 0.62, 0.06), dark, t * 0.78, 0.26, z, 0, 0, t * -0.55);
  add(g, C(0.02, 0.028, 1.9, 10), steel, 1.12, 0.95, -0.5); add(g, S(0.13), lampe, 1.12, 1.98, -0.5);
  const kuh = tiere.find(i => i.id === 'tubetal.kuh'), kuehe = [{}, { flecken: 0x8a4a24, schritt: 1.6 }, { farbe: 0xe9c9a0, flecken: 0xffffff, schritt: 1.5 }].map((o, i) => { const c = kuh.make({ THREE: T }, { aktion: 'gehen', ...o }); c.object.scale.setScalar(0.74); c.object.position.set(0.2 * (1 - i), 0.09, -0.38 + i * 0.38); c.object.rotation.y = Math.PI / 2; g.add(c.object); return c; });
  return { update: t => { rad.rotation.z = -t * 0.9; for (const c of kuehe) c.update(t); } };
}
