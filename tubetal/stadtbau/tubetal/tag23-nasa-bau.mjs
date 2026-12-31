// Tubetal Tag 23 (31.12., 0c73knXf-XE), LIVE-73: fenced building site of the NASA. Set "aus" in the manifest once the film of Tag 24 has built it.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag23/neu23.mjs), same place as in the film.
import { hilfe, Y } from './tag22-hilfe.mjs';
export function add({ THREE: T, gruppe }) {
  const { grp, M, add, B, C, sign } = hilfe(T, gruppe), g = grp(), white = M(0xfffaf0), wood = M(0x9a6437); g.position.set(42.3, Y, 46.9);
  for (const [x, z] of [[-1.05, -0.55], [0, -0.55], [1.05, -0.55], [-1.05, 0.5], [1.05, 0.5]]) add(g, C(0.022, 0.028, 0.3, 10), white, x, 0.15, z);
  for (const [w, d, x, z] of [[2.1, 0.012, 0, -0.55], [0.012, 1.05, -1.05, -0.025], [0.012, 1.05, 1.05, -0.025], [2.1, 0.012, 0, 0.5]]) add(g, B(w, 0.045, d), M(0xffc400), x, 0.25, z);
  add(g, C(0.42, 0.45, 0.06, 32), M(0xb9bec8), 0.42, 0.03, -0.08); add(g, C(0.3, 0.3, 0.07, 32), M(0x8d97a5), 0.42, 0.045, -0.08); for (let i = 0; i < 4; i++) add(g, B(0.5, 0.035, 0.07), wood, -0.62, 0.02 + 0.037 * i, -0.2, 0, 0.08 * (i % 2 ? 1 : -1));
  add(g, new T.ConeGeometry(0.2, 0.18, 24), M(0xd9b36c), 0.9, 0.09, 0.22);
  add(g, B(0.05, 1.0, 0.05), M(0x5b3a20), 0.16, 0.46, 0.12); add(g, B(1.04, 0.42, 0.03), white, 0.16, 0.92, 0.138); sign(g, 1.0, 0.24, 0.16, 1.0, 0.156, 'NASA', '#1c3f94', '#ffffff'); sign(g, 1.0, 0.13, 0.16, 0.805, 0.156, 'BAU AB TAG 24', '#ffd23f', '#3a2413');
}
