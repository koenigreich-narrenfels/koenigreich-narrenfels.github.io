// Tubetal Tag 22 (30.12., QCs3HiLr3HM): taped field "NASA?", the open question to the viewers. Set "aus" in the manifest once a film answers it.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag22/neu22.mjs), same places as in the film.
import { hilfe, STREET } from './tag22-hilfe.mjs';
export function add({ THREE: T, gruppe }) {
  const { grp, M, add, B, C, sign, put } = hilfe(T, gruppe), N = {};
  N.nasa = grp(); for (const [x, z] of [[-0.9, -0.6], [0, -0.6], [0.9, -0.6], [-0.9, 0.6], [0, 0.6], [0.9, 0.6]]) add(N.nasa, C(0.025, 0.03, 0.32, 6), M(0xfffdf5), x, 0.16, z);
  for (const [w, d, x, z] of [[1.8, 0.01, 0, -0.6], [1.8, 0.01, 0, 0.6], [0.01, 1.2, -0.9, 0], [0.01, 1.2, 0.9, 0]]) add(N.nasa, B(w, 0.05, d), M(0xffc400), x, 0.26, z);
  add(N.nasa, B(0.04, 0.5, 0.04), M(0x6e4527), 0, 0.25, -0.35); sign(N.nasa, 0.8, 0.3, 0, 0.62, -0.32, 'NASA?', '#1c3f94', '#ffffff');
  put(N.nasa, STREET, 19.4);
}
