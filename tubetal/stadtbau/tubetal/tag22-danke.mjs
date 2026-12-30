// Tubetal Tag 22 (30.12., QCs3HiLr3HM): the wall "DANKE 200" on the plaza and the mayor's golden statue, knocked over by a falling cow.
// Copied from the film folder (Videohub-Workspace/films/tubetal-tag22/neu22.mjs), same places as in the film. The wall lists who lives here now.
import { hilfe, Y } from './tag22-hilfe.mjs';
export function add({ THREE: T, gruppe, glow, mayor, namen }) {
  const { grp, M, add, B, sign, put } = hilfe(T, gruppe, glow);
  const wand = grp(); add(wand, B(3.1, 1.3, 0.14), M(0xcfc6b4), 0, 0.7, 0); add(wand, B(3.3, 0.12, 0.26), M(0x8a5a32), 0, 1.4, 0); add(wand, B(3.3, 0.1, 0.3), M(0x8a5a32), 0, 0.05, 0);
  const c = document.createElement('canvas'); c.width = 1480; c.height = 590; const x = c.getContext('2d'), tafel = new T.CanvasTexture(c); tafel.colorSpace = T.SRGBColorSpace; tafel.anisotropy = 8;
  let stand = -1;
  const malen = liste => { stand = liste.length; x.fillStyle = '#fff6e0'; x.fillRect(0, 0, 1480, 590); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c4231c'; x.font = '900 120px Arial'; x.fillText('DANKE 200', 740, 75);
    x.fillStyle = '#3a2716'; x.font = 'bold 22px Arial'; const reihen = Math.ceil(liste.length / 6); liste.forEach((n, i) => x.fillText(n, (i % 6 + 0.5) * 1480 / 6, 160 + Math.floor(i / 6) * 410 / reihen, 1480 / 6 - 8)); tafel.needsUpdate = true; };
  add(wand, new T.PlaneGeometry(2.96, 1.18), new T.MeshStandardMaterial({ roughness: 0.9, map: tafel }), 0, 0.72, 0.075); malen([]); put(wand, 24.55, 25.55, 0);
  const statue = grp(); add(statue, B(0.5, 0.3, 0.5), M(0xcfc6b4), 0, 0.15, 0); add(statue, B(0.58, 0.05, 0.58), M(0xa9a69c), 0, 0.32, 0); sign(statue, 0.36, 0.1, 0, 0.17, 0.252, 'DER BÜRGERMEISTER', '#ffd23f', '#4a2a16');
  if (mayor) { const f = mayor.clone(true), gold = M(0xf2bf3a, { metalness: 0.55, roughness: 0.35 }); f.traverse(o => { if (o.isSprite) o.visible = false; else if (o.isMesh) { if (o.material.visible === false) o.visible = false; else o.material = gold; } }); f.visible = true; f.position.set(0, 0.34, 0); f.rotation.set(0, 0, 0); statue.add(f); }
  put(statue, 22.75, 26.5, 0, Y + 0.18); statue.rotation.z = 1.45;   // fallen, as at the end of the film
  return { update: () => { const l = namen?.() ?? []; if (l.length !== stand) malen(l); } };
}
