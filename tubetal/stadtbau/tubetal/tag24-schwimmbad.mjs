// Tubetal Tag 24 (01.01.2027, 2s1o0qZEWkY), LIVE-87: the swimming pool that won the vote of Tag 23, built into the crater.
// Same place as in the film (Videohub-Workspace/films/tubetal-tag24/neu24.mjs, BA and BYAW).
import { hilfe } from './tag22-hilfe.mjs';
import { bad, buendeln } from './tag24-bau.mjs';
export function add({ THREE: T, gruppe }) {
  const b = bad(hilfe(T, gruppe), T); b.g.position.set(44.3, 0.062, 42.9); b.g.rotation.y = -0.4;
  buendeln(T, b.g, b.beweglich); return { update: b.update };
}
