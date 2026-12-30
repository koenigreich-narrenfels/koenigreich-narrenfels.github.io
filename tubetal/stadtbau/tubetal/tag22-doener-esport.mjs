// Tubetal Tag 22 (30.12., QCs3HiLr3HM): Döner shop with Muhammad and the E-Sport house of THE TUBLERS.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag22/neu22.mjs), same places as in the film.
// The film ends without power (vote WINDRAD or KUHSTROM): neon and spit stay off until a film brings the power back, then set STROM to true.
import { hilfe, STREET, WEST, Y } from './tag22-hilfe.mjs';
const STROM = false;
export function add({ THREE: T, gruppe, glow, nameLabel }) {
  const { grp, M, add, B, C, S, tex, sign, house, put } = hilfe(T, gruppe, glow), N = {};
  N.doener = house(k => { k.box('#c9b99a', 0, 0, 0, 2.0, 0.08, 1.6); k.box('#f4e3c1', 0, 0.08, -0.35, 1.7, 0.95, 0.8); k.box('#b7402f', 0, 1.03, -0.35, 1.82, 0.14, 0.92);
    for (let j = 0; j < 8; j++) k.box(j % 2 ? '#ffffff' : '#e2483d', -0.77 + j * 0.22, 0.78, 0.2, 0.22, 0.05, 0.5, { rx: 0.35 });
    k.box('#d9a066', -0.35, 0.08, 0.22, 0.85, 0.3, 0.28); k.box('#8c9096', -0.35, 0.38, 0.22, 0.9, 0.05, 0.32); k.box('#3a2b24', 0.45, 0.08, 0.02, 0.4, 0.62, 0.06); });
  sign(N.doener, 1.5, 0.36, 0, 1.36, 0.14, 'DÖNER 2,50', '#e2483d', '#ffd23f');
  N.spit = new T.Group(); N.spit.position.set(-0.62, 0.43, 0.24); N.doener.add(N.spit);
  add(N.spit, C(0.012, 0.012, 0.5, 6), M(0x9aa0a8), 0, 0.25, 0); add(N.spit, C(0.11, 0.055, 0.32), M(0x9a5326), 0, 0.22, 0); for (let j = 0; j < 7; j++) add(N.spit, B(0.04, 0.05, 0.02), M(j % 2 ? 0x7a3a18 : 0xc4702f), Math.sin(j) * 0.09, 0.12 + j * 0.035, Math.cos(j) * 0.09);
  N.glow = add(N.doener, B(0.05, 0.4, 0.2), M(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 1.4 }), -0.82, 0.62, 0.2);
  N.esport = house(k => { k.box('#8d93a3', 0, 0, 0, 2.0, 0.08, 1.6); k.box('#2a2d44', 0, 0.08, -0.25, 1.75, 1.1, 0.95); k.box('#1b1d2e', 0, 1.18, -0.25, 1.85, 0.12, 1.05); k.box('#11121c', 0, 0.08, 0.235, 0.34, 0.55, 0.03); });
  sign(N.esport, 1.65, 0.34, 0, 1.45, 0.27, 'THE TUBLERS', '#141530', '#59f3ff');
  const neon = [0x59f3ff, 0xff4fd8].map(c => M(c, { emissive: c, emissiveIntensity: 1.6 }));
  N.neon = [add(N.esport, B(1.8, 0.04, 0.04), neon[0], 0, 1.18, 0.29), add(N.esport, B(0.04, 1.1, 0.04), neon[1], -0.89, 0.63, 0.29), add(N.esport, B(0.04, 1.1, 0.04), neon[1], 0.89, 0.63, 0.29)];
  const screen = tex(128, 96, (c, W, H) => { c.fillStyle = '#10142b'; c.fillRect(0, 0, W, H); c.fillStyle = '#59f3ff'; c.fillRect(10, 60, 108, 8); c.fillStyle = '#ff4fd8'; c.beginPath(); c.arc(44, 36, 16, 0, 7); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(76, 26, 22, 22); });
  for (const x of [-0.52, 0.52]) N.neon.push(add(N.esport, new T.PlaneGeometry(0.46, 0.34), new T.MeshBasicMaterial({ map: screen }), x, 0.62, 0.232));
  const lit = N.neon.map(o => o.material); const off = M(0x23243a);
  N.strom = on => { N.neon.forEach((o, i) => o.material = on ? lit[i] : off); N.glow.visible = on; };
  N.mo = grp(); { const skin = M(0xc98d63), shirt = M(0xfffdf5), red = M(0xd0322c), dk = M(0x2a1c16), steel = M(0xaab0b8, { metalness: 0.6, roughness: 0.35 });
    for (const x of [-0.055, 0.055]) add(N.mo, B(0.07, 0.14, 0.08), dk, x, 0.07, 0);
    add(N.mo, C(0.095, 0.115, 0.2), shirt, 0, 0.24, 0); add(N.mo, B(0.15, 0.17, 0.02), red, 0, 0.21, 0.11); add(N.mo, S(0.105), skin, 0, 0.43, 0);
    add(N.mo, B(0.14, 0.032, 0.04), dk, 0, 0.405, 0.098); for (const x of [-0.04, 0.04]) { add(N.mo, S(0.014), dk, x, 0.455, 0.096); add(N.mo, B(0.055, 0.014, 0.02), dk, x, 0.482, 0.094, 0, 0, x * 3); }
    add(N.mo, S(0.02), skin, 0, 0.43, 0.108); add(N.mo, C(0.085, 0.095, 0.075), shirt, 0, 0.545, -0.01); add(N.mo, C(0.097, 0.097, 0.02), red, 0, 0.515, -0.01);
    N.moArm = [-1, 1].map(t => { const a = new T.Group(); a.position.set(t * 0.125, 0.32, 0); N.mo.add(a); add(a, B(0.045, 0.15, 0.05), shirt, 0, -0.07, 0); add(a, S(0.03), skin, 0, -0.16, 0); return a; });
    for (const x of [-0.014, 0.014]) add(N.moArm[1], B(0.01, 0.13, 0.012), steel, x, -0.22, 0, 0, 0, x * 6); }
  put(N.doener, STREET, 35.2); put(N.esport, STREET, 38.2); put(N.mo, STREET - 0.55, 36.15, WEST, Y, 1.05); N.moArm[0].rotation.x = -1.3; N.moArm[1].rotation.x = -0.7;
  for (const [g, t] of [[N.doener, '@arianaras7093'], [N.esport, '@Layov1n']]) { const l = nameLabel?.(t); if (l) { l.position.set(0, 1.95, 0); g.add(l); } }
  N.strom(STROM);
  return { update: t => { if (STROM) N.spit.rotation.y = t * 3.8; N.moArm[0].rotation.x = -1.3 + 0.35 * Math.sin(t * 1.4); } };
}
