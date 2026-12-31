// Tubetal Tag 23 (31.12., 0c73knXf-XE), LIVE-72: the crater of the giant rocket, full of water. The vote HAFEN / SCHWIMMBAD decides what it becomes; set "aus" in the manifest then.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag23/neu23.mjs), same place as in the film.
import { hilfe, Y } from './tag22-hilfe.mjs';
export function add({ THREE: T, gruppe }) {
  const { grp, M, add } = hilfe(T, gruppe), g = grp(), erde = [0x7a5230, 0x8f6239, 0x684524].map(c => M(c)), flach = -Math.PI / 2; g.position.set(44.3, Y, 42.9);
  add(g, new T.TorusGeometry(0.86, 0.15, 10, 36), erde[0], 0, 0, 0, Math.PI / 2).scale.z = 0.9;
  for (let i = 0; i < 46; i++) { const a = i * 0.1366 * Math.PI, r = 0.86 + 0.17 * Math.sin(i * 5.1); add(g, new T.IcosahedronGeometry(0.065 + 0.04 * Math.abs(Math.sin(i * 3.3)), 1), erde[i % 3], Math.cos(a) * r, 0.1 + 0.05 * Math.sin(i * 2.3), Math.sin(a) * r, i, i * 2, 0).scale.y = 0.75; }
  add(g, new T.CircleGeometry(0.79, 40), new T.MeshStandardMaterial({ color: 0x4fb4ea, roughness: 0.12, metalness: 0.1, emissive: 0x1d6fa8, emissiveIntensity: 0.25 }), 0, 0.07, 0, flach);
  const wellen = [0, 1, 2].map(() => { const o = add(g, new T.RingGeometry(0.94, 1, 40), new T.MeshBasicMaterial({ color: 0xd8f1ff, transparent: true, opacity: 0.6 }), 0, 0.076, 0, flach); o.castShadow = false; return o; });
  return { update: t => wellen.forEach((o, i) => { const u = (t / 3 + i / 3) % 1; o.scale.setScalar(0.06 + 0.7 * u); o.material.opacity = 0.6 * (1 - u); }) };
}
