// Tubetal Tag 22 (30.12., QCs3HiLr3HM): one villa for everyone who asked for one.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag22/neu22.mjs), same places as in the film.
import { hilfe, STREET } from './tag22-hilfe.mjs';
export const VILLEN = ['MxBlack2027', 'paniniwm2026', 'metinkeskin3059', 'HannesMichelstein', 'JanyStrauss'];
export function add({ THREE: T, gruppe, glow, nameLabel }) {
  const { house, put } = hilfe(T, gruppe, glow), N = {};
  const ROOF = ['#d9573b', '#3d7fc4', '#2f9e7a', '#b24a86', '#e0912b'];
  N.villa = VILLEN.map((n, i) => house(k => { const W = '#fdf3df', R = ROOF[i];
    k.box('#c9b99a', 0, 0, 0, 1.9, 0.1, 1.45); k.box(W, 0, 0.1, -0.08, 1.55, 0.66, 1.0); k.box('#e9dbbd', 0, 0.76, -0.08, 1.64, 0.07, 1.08); k.box(W, 0, 0.83, -0.12, 1.3, 0.46, 0.9);
    k.dach(R, 0, 1.29, -0.12, 1.45, 0.42, 1.05, { quer: true }); k.box(R, 0.4, 1.4, -0.3, 0.14, 0.36, 0.14);
    for (const x of [-0.62, -0.22, 0.22, 0.62]) k.rund('#ffffff', x, 0.1, 0.56, 0.045, 0.66, { seg: 8 }); k.box('#e9dbbd', 0, 0.76, 0.5, 1.5, 0.07, 0.22);
    k.box('#7a4524', 0, 0.1, 0.43, 0.28, 0.46, 0.03); for (const x of [-0.5, 0.5]) { k.box('#ffffff', x, 0.24, 0.42, 0.34, 0.34, 0.03); k.licht(x, 0.27, 0.43, 0.27, 0.27, 0.03); }
    for (const x of [-0.4, 0, 0.4]) { k.box('#ffffff', x, 0.9, 0.335, 0.26, 0.3, 0.03); k.licht(x, 0.93, 0.34, 0.2, 0.24, 0.03); }
    k.box('#ffffff', 0, 0.86, 0.58, 1.4, 0.03, 0.03); for (let j = 0; j < 9; j++) k.box('#ffffff', -0.68 + j * 0.17, 0.83, 0.58, 0.025, 0.05, 0.025);
    for (const x of [-0.82, 0.82]) { k.kugel('#4f9e45', x, 0.22, 0.6, 0.13); k.box('#a5672f', x, 0.08, 0.6, 0.16, 0.08, 0.16); }
  }));
  N.villa.forEach((g, i) => { put(g, STREET, 23 + i * 2.35); const l = nameLabel?.('@' + VILLEN[i]); if (l) { l.position.set(0, 1.95, 0); g.add(l); } });
}
