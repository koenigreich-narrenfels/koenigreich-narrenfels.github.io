// Tubetal Tag 24 (01.01.2027, 2s1o0qZEWkY), LIVE-86: the NASA on its platform in the lake. The rocket flew away in the film, so the launch table is empty.
// Same place as in the film (Videohub-Workspace/films/tubetal-tag24/neu24.mjs, NA and NYAW).
import { hilfe } from './tag22-hilfe.mjs';
import { nasa, buendeln } from './tag24-bau.mjs';
export function add({ THREE: T, gruppe }) {
  const n = nasa(hilfe(T, gruppe), T); n.g.remove(n.rakete);
  n.g.position.set(59.3, 0.1, 60.9); n.g.rotation.y = -0.35;
  buendeln(T, n.g); return { update: n.update };
}
