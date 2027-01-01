// The Direktor's slapstick at the reception, a loop of 15 s: twirls his moustache, slips on a banana skin, bows as if nothing had happened,
// gets the reception bell on his head, goes flat and springs back. Everything depends on t only; t = 0 is a calm pose (reduced motion).
import * as THREE from 'three'; import { baueModer } from '../lowpoly/moder.mjs';
const st = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, an = (a, b, c, d, t) => st(a, b, t) * (1 - st(c, d, t));
export const DAUER = 15;
export function baueDirektorSzene() {
  const gruppe = new THREE.Group(), m = baueModer(THREE), { root, g } = m, stoff = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, flatShading: true, metalness: e }), teil = (geo, mat, x, y, z, p) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
  const schale = new THREE.Group(), gelb = stoff('#f2cf2e'); for (let i = 0; i < 4; i++) { const q = teil(new THREE.ConeGeometry(.05, .3, 5), gelb, Math.sin(i * 1.57) * .11, .05, Math.cos(i * 1.57) * .11, schale); q.rotation.set(Math.cos(i * 1.57) * 1.25, 0, -Math.sin(i * 1.57) * 1.25); q.scale.z = .5; } teil(new THREE.ConeGeometry(.035, .12, 5), stoff('#8a6a1c'), 0, .13, 0, schale);
  const glocke = new THREE.Group(), gold = stoff('#e6a638', .38); teil(new THREE.CylinderGeometry(.46, .46, .09, 20), stoff('#3a2420'), 0, .045, 0, glocke); teil(new THREE.SphereGeometry(.4, 14, 7, 0, 6.3, 0, 1.57), gold, 0, .09, 0, glocke); teil(new THREE.CylinderGeometry(.06, .06, .12, 10), gold, 0, .53, 0, glocke);
  const sterne = new THREE.Group(), sg = new THREE.OctahedronGeometry(.07), sm = new THREE.MeshBasicMaterial({ color: '#ffd84a' }); for (let i = 0; i < 5; i++) sterne.add(new THREE.Mesh(sg, sm)); gruppe.add(root, schale, glocke, sterne);
  const beine = (i, h, k) => { g.bein[i].rotation.x = h; g.knie[i].rotation.x = k; }, arm = (i, x, z, e) => { g.arm[i].rotation.set(x, 0, (i ? 1 : -1) * z); g.unterarm[i].rotation.x = e; };
  return { gruppe, takt(zeit) {
    const t = zeit % DAUER, dreh = an(.3, .8, 2.7, 3.1, t), geh = an(3.1, 3.4, 4.3, 4.45, t), fall = an(4.45, 4.85, 7, 7.7, t), liegt = an(4.8, 4.95, 6.9, 7.2, t), bueck = an(8.6, 9.1, 10, 10.5, t), platt = an(11.25, 11.33, 13, 13.12, t), feder = t > 13.12 ? Math.exp(-(t - 13.12) * 4) * Math.sin((t - 13.12) * 22) * .22 : 0, s = Math.sin(t * 9);
    root.position.set(0, 0, .5 + 1.05 * st(3.1, 4.45, t) - 1.05 * st(7.5, 8.5, t)); root.rotation.set(-1.5 * fall, .1 * Math.sin(t * .8) * (1 - fall), 0); root.position.y = .36 * fall + .55 * an(4.45, 4.62, 4.68, 4.88, t) + .03 * Math.abs(s) * liegt;
    const q = 1.9 / 462, y = (1 - .86 * platt + feder) * (1 + .008 * Math.sin(t * 2.4)), b = 1 + .55 * platt - feder * .5; root.scale.set(q * b, q * y, q * b);
    const schritt = Math.sin(t * 8.5) * (geh + an(7.6, 7.9, 8.2, 8.5, t)); beine(0, -schritt * .6 - liegt * (1.25 + .25 * s), Math.max(0, schritt) * .7 + liegt * .5); beine(1, schritt * .6 - liegt * (1.25 - .25 * s), Math.max(0, -schritt) * .7 + liegt * .6);
    g.rumpf.rotation.set(.85 * bueck - .1 * dreh, .12 * dreh, 0);
    arm(0, schritt * .5 - .25 * bueck, .1 + 1.9 * liegt + .9 * bueck + .25 * platt, -.15 - .5 * bueck);
    arm(1, -schritt * .5 - 1.35 * dreh - 1.0 * bueck, .1 + 1.9 * liegt - .1 * dreh, -.15 - (1.55 + .12 * s) * dreh - 1.1 * bueck);
    g.kopf.rotation.set(-.1 * dreh + .15 * bueck - .28 * an(10.7, 10.9, 11.2, 11.25, t), .15 * Math.sin(t * .9) * (1 - dreh), .08 * dreh + .25 * liegt * s * .4);
    const schreck = Math.max(an(4.4, 4.5, 6.8, 7.2, t), an(10.7, 10.85, 11.25, 11.3, t), an(13.1, 13.2, 13.9, 14.2, t)), zw = t % 3.7 > 3.58 ? .1 : 1; m.auge.forEach(a => a.scale.set(1 + .3 * schreck, (1 + .35 * schreck) * zw, 1)); m.braue.forEach((x, i) => { x.position.y = 23 + 11 * schreck + (i ? 5 : 0) * dreh; x.rotation.z = (i ? -1 : 1) * .25 * schreck; }); m.mund.scale.set(11 - 3 * schreck, 3 + 9 * schreck, 5);
    const rutsch = st(4.45, 5.1, t); schale.visible = t < 8; schale.position.set(.05 + 1.5 * rutsch, 1.3 * Math.sin(rutsch * Math.PI), 1.75 + .5 * rutsch); schale.rotation.y = 9 * rutsch;
    glocke.visible = t > 10.6 && t < 14.3; const f = Math.min(1, Math.max(0, (t - 10.6) / .7)), weg = st(12.85, 13.9, t); glocke.position.set(2.2 * weg, 4.2 - 3.95 * f * f + 1.7 * Math.sin(Math.min(1, weg * 1.1) * Math.PI) - .25 * weg, .5 + 1.1 * Math.min(1, weg * 6)); glocke.rotation.z = -6.28 * weg;
    const ster = Math.max(liegt, an(13.3, 13.5, 14.5, 14.9, t)); sterne.visible = ster > .05; sterne.position.set(0, liegt ? .75 : 2.15, liegt ? root.position.z - 1.55 : .5); sterne.children.forEach((x, i) => { const a = t * 3.4 + i * 1.257; x.position.set(Math.cos(a) * .5 * ster, Math.sin(a * 2) * .05, Math.sin(a) * .3 * ster); x.rotation.y = a * 2; });
  } };
}
