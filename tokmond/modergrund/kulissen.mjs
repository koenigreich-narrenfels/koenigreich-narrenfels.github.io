// Film sets inside the hotel: lift, corridor with room 13, dining hall with kitchen. Reception, guest room and the inside of room 13 are in zimmer.mjs.
//   const k = baueFlur({ gaeste, handy }); scene.add(k.gruppe); each frame: k.takt(t); k.blick = { pos, ziel }
// gaeste = the real guests from gaesteAus(); doors and tables show their names and monsters.
import * as THREE from 'three';
import { baueMonster, belebe } from './monster.mjs';
import { monsterVon } from './monster-code.mjs';
import { bau, box, zyl, kug, glimmer, tafel, ZOTTEL, baueGundula } from './hotelwelt.mjs';
import { V, matt, hell, netz, kegel, ring, huelle, tisch, regal, dose, lichter, d2, EINR } from './zimmer.mjs';

const G = '#e0aa35', H = '#7a4a2c', HD = '#55301d', CR = '#f2e3bd', ROT = '#b8232a', PI = Math.PI;
const schild = (g, text, x, y, z, b, h, dreh = 0) => { const s = tafel(text, { b, h }); s.position.set(x, y, z); s.rotation.y = dreh; g.add(s); return s; };
const monster = (g, was, x, y, z, dreh, handy) => { const m = baueMonster(was, { fein: !handy }); m.position.set(x, y, z); m.rotation.y = dreh; g.add(m); return m; };
const fertig = (g, d, l) => g.add(netz(d.fertig()), netz(l.fertig(), hell));
// wall lamp: brass arm, two warm bulbs; dx = direction into the room
const lampe = (g, d, l, x, y, z, dx = 0, dz = 1) => { d(zyl(.05, .05, .3, 8), G, x + dx * .1, y, z + dz * .1); l(kug(.13, 14), '#ffe08a', x + dx * .16, y + .24, z + dz * .16); g.add(glimmer(V(x + dx * .3, y + .24, z + dz * .3), '#ffb84a', 1.7, .45)); };
// the world outside, seen through a window: dusk, moon, volcano, mushrooms
function ausblick(l, d, x, y, z, b, h) {
  l(box(b, h, .04), '#4a2c92', x, y, z)(box(b, h * .34, .045), '#8a4aa8', x, y - h * .1, z + .002)(box(b, h * .28, .06), '#3f7a3a', x, y - h * .36, z + .004);
  d(box(b + .2, .12, .2), CR, x, y + h / 2, z + .06)(box(b + .3, .12, .34), CR, x, y - h / 2, z + .1)(box(.07, h, .14), CR, x, y, z + .05)(box(b, .07, .14), CR, x, y + h * .18, z + .05); for (const s of [-1, 1]) { d(box(.12, h, .16), CR, x + s * b / 2, y, z + .05); for (let i = 0; i < 4; i++) d(zyl(.07, .1, h + .3, 8), i % 2 ? '#a3262a' : '#c0333a', x + s * (b / 2 + .08 + i * .12), y - .05, z + .18); }
}

export function baueAufzug({ companion, handy = false } = {}) {
  const g = new THREE.Group(), d = bau(), l = bau(), z0 = 1.35;
  // corridor wall around the opening
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) d(box(.5, 4.6, .14), i % 2 ? '#7a55b0' : '#8862bf', s * (2.15 + i * .5), 2.3, z0); d(box(3.9, 1.1, .14), '#7a55b0', 0, 4.05, z0);
  for (const s of [-1, 1]) d(box(3.4, .9, .08), HD, s * 3.6, .45, z0 + .08)(box(3.4, .09, .14), H, s * 3.6, .92, z0 + .1)(box(.3, 3.6, .34), G, s * 1.9, 1.75, z0 + .05); d(box(4.1, .3, .36), G, 0, 3.52, z0 + .05)(zyl(.62, .62, .1, 32), CR, 0, 3.95, z0 + .14, PI / 2)(ring(.62, .05), G, 0, 3.95, z0 + .2);
  for (let i = 0; i < 9; i++) { const a = -1.9 + i * .475; d(box(.05, .14, .03), HD, Math.sin(a) * .47, 3.95 + Math.cos(a) * .47, z0 + .21, 0, 0, -a); }
  // cabin: wooden sides, bench, brass rails; the back is open so the floors pass by
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) d(box(.1, 3.3, .62), i % 2 ? '#8f4b38' : '#a3573f', s * 1.72, 1.7, -1 + i * .64); d(zyl(.035, .035, 2.4, 8), G, s * 1.6, 1.15, 0, PI / 2); }
  for (let i = 0; i < 7; i++) d(box(3.4 / 7 - .01, .1, 2.6), i % 2 ? '#3a2a5a' : '#e9dcc0', (i - 3) * 3.4 / 7, .05, 0); d(box(3.5, .14, 2.7), HD, 0, 3.4, 0)(box(2.3, .1, .5), ROT, -.3, .62, -.95)(box(2.3, .1, .5), HD, -.3, .52, -.95); for (const x of [-1.3, .7]) d(box(.1, .5, .4), HD, x, .28, -.95);
  for (let i = 0; i < 12; i++) d(box(.035, 3.2, .035), G, -1.62 + i * .295, 1.7, -1.28); for (const y of [1.05, 2.2, 3.2]) d(box(3.4, .06, .05), G, 0, y, -1.28);
  // folded gate on both sides, lamp, button panel with a plaster over the last button
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) d(box(.035, 3.1, .035), G, s * (1.66 - i * .09), 1.65, 1.15 + (i % 2) * .09);
  d(zyl(.04, .04, .3, 8), G, 0, 3.2, 0)(ring(.3, .03), G, 0, 3.04, 0, PI / 2); for (let i = 0; i < 4; i++) l(kug(.08, 10), '#ffe08a', Math.sin(i * 1.57) * .3, 3, Math.cos(i * 1.57) * .3); g.add(glimmer(V(0, 3, .2), '#ffb84a', 2.2, .5));
  d(box(.66, 1.5, .08), G, 1.28, 1.75, -1.18)(box(.56, 1.4, .09), '#3a2a5a', 1.28, 1.75, -1.17); for (let i = 0; i < 10; i++) d(kug(.075, 14), i === 9 ? '#c0262c' : '#fbf3e0', 1.15 + (i % 2) * .26, 2.28 - Math.floor(i / 2) * .26, -1.1); for (const r of [-.7, .7]) d(box(.34, .09, .02), '#e8b98c', 1.41, 1.24, -1.01, 0, 0, r);
  fertig(g, d, l); schild(g, 'Aufzug', -1.75, 4.05, z0 + .16, 1.7, .4); schild(g, 'Bitte nicht füttern', -.45, 2.72, -1.2, 1.5, .26);
  const zeiger = netz(box(.05, .46, .03)); zeiger.geometry.translate(0, .2, 0); zeiger.material = new THREE.MeshStandardMaterial({ color: '#c0262c' }); zeiger.position.set(0, 3.95, z0 + .24); g.add(zeiger);
  // passing floors behind the rails
  const etage = [0, 1, 2].map(i => { const e = bau(), h = bau(); e(box(4.2, .34, .5), H, 0, 0, 0)(box(4.2, 3.3, .08), ['#2f8f7d', '#c8763c', '#4a5bb4'][i], 0, 1.8, -.3)(box(.9, 1.9, .1), HD, -.8, 1.15, -.24); h(box(.7, .9, .1), '#ffd27a', .7, 1.9, -.24)(kug(.07, 8), '#ffe08a', -.15, 1.6, -.2); const q = new THREE.Group(); q.add(netz(e.fertig()), netz(h.fertig(), hell)); q.position.z = -1.75; g.add(q); return q; });
  let robo = null; if (companion) { robo = companion(THREE, 'bolzen'); const k = new THREE.Box3().setFromObject(robo.root); robo.root.scale.multiplyScalar(1.55 / (k.max.y - k.min.y)); robo.root.position.set(.72, .1, .1); robo.root.rotation.y = -.25; g.add(robo.root); }
  const zo = monster(g, ZOTTEL, -.75, .1, .1, .25, handy); lichter(g, { warm: 26, hoch: 2.9 });
  return { gruppe: g, robo, takt(t) { const s = t * .9; etage.forEach((q, i) => { q.position.y = ((i * 3.6 - s) % 10.8 + 10.8) % 10.8 - 3.6; q.visible = q.position.y < 3.5; }); zeiger.rotation.z = Math.cos(t * .25) * 1.8; belebe(zo, t, { seed: 2 }); g.position.y = Math.sin(t * 17) * .004; }, blick: { pos: V(0, 2.4, 11), ziel: V(0, 2.35, 0) } };
}

export function baueFlur({ gaeste = [], handy = false } = {}) {
  const g = new THREE.Group(), d = bau(), l = bau(), b = 4.6, h = 3.7, t = 17, ende = -t / 2;
  huelle(d, l, b, h, t, ['#8a3f63', '#98496f'], { fenster: false });
  for (const s of [-1, 1]) { const x = s * (b / 2 - .07); d(box(.06, .9, t), HD, x, .45, 0)(box(.14, .09, t), H, x, .92, 0)(box(.14, .16, t), CR, x, h - .06, 0); }
  l(box(b, .05, t), '#3a2148', 0, h, 0); d(box(1.9, .04, t - .6), ROT, 0, .02, 0); for (const s of [-1, 1]) d(box(.09, .045, t - .6), G, s * .84, .025, 0);
  // eight doors with the names of real guests
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = 4.6 - Math.floor(i / 2) * 3.5, x = s * (b / 2 - .08), gast = gaeste[i]; d(box(.12, 2.55, 1.5), CR, x, 1.27, z)(box(.16, 2.35, 1.26), ['#2d5da8', '#3d8a45', '#c8763c', '#6c3fa0'][i % 4], x, 1.18, z)(box(.19, .8, .86), H, x, 1.72, z)(box(.19, .7, .86), H, x, .65, z)(kug(.07, 12), G, x - s * .12, 1.15, z + .48)(box(.5, .03, .8), ['#5a7a3a', '#7a5a3a'][i % 2], x - s * .5, .03, z); if (gast) schild(g, `${gast.nr} · ${gast.zeig}`, x - s * .08, 2.82, z, 1.5, .3, -s * PI / 2); if (i < 6) lampe(g, d, l, x, 2.05, z - 1.75, -s, 0); }
  // room 13 at the end: open a crack, green light, something looks out
  d(box(2, 2.95, .14), CR, 0, 1.47, ende + .1); l(box(1.6, 2.65, .06), '#2f9a4a', 0, 1.35, ende + .17); d(box(1.15, 2.62, .1), H, .52, 1.34, ende + .5, 0, -.55)(kug(.08, 12), G, .1, 1.2, ende + .3)(box(1.2, .03, .7), '#3d8a45', 0, .04, ende + .9);
  for (const [x, y, r] of [[-.5, 1.75, .17], [-.2, 1.98, .12], [-.42, 1.3, .1]]) d(kug(r, 18), '#fbfaf5', x, y, ende + .3)(kug(r * .5, 12), '#1c1622', x + .02, y, ende + .3 + r * .72);
  d(box(.55, .7, .5), '#a3262a', 1.5, .36, 1.3, 0, .3)(box(.5, .5, .45), '#2d5da8', 1.5, .96, 1.3, 0, -.2)(box(.2, .06, .08), G, 1.5, 1.25, 1.3);
  fertig(g, d, l); schild(g, '13', 0, 3.22, ende + .2, .6, .42); g.add(glimmer(V(-.2, 1.5, ende + .6), '#5aff7a', 3.6, .5)); const gruen = new THREE.PointLight('#5aff7a', 16, 7, 1.8); gruen.position.set(-.3, 1.5, ende + 1.4); g.add(gruen);
  // one tentacle out of the door, with a polite wave
  const arm = [], haut = new THREE.MeshStandardMaterial({ color: '#58c86a', roughness: .3 }); let p = g; for (let i = 0; i < 11; i++) { const q = new THREE.Group(); q.position.set(...(i ? [0, .19, 0] : [-.55, .55, ende + .35])); const k = new THREE.Mesh(new THREE.SphereGeometry(.17 - i * .012, 12, 10), haut); k.scale.y = 1.3; k.castShadow = true; q.add(k); p.add(q); arm.push(q); p = q; }
  const zo = monster(g, ZOTTEL, .95, .05, 1.6, .2, handy), gu = baueGundula({ fein: !handy }); gu.position.set(-1.55, .05, -.8); gu.rotation.y = .5; g.add(gu);
  lichter(g, { warm: 30, hoch: 3.1 }); for (const z of [5, -4]) { const q = new THREE.PointLight('#ffb764', 22, 9, 1.8); q.position.set(0, 3, z); g.add(q); }
  return { gruppe: g, takt(t) { belebe(zo, t, { seed: 2 }); belebe(gu, t, { seed: 5 }); gu.position.x = -1.75 + Math.sin(t * .35) * .75; arm.forEach((q, i) => { q.rotation.z = (i ? -.1 : .2) + Math.sin(t * 2 - i * .5) * .1; q.rotation.x = i ? .05 : .5; }); gruen.intensity = 15 + Math.sin(t * 2.3) * 4; }, blick: { pos: V(.1, 1.95, 10.9), ziel: V(0, 1.6, -2) } };
}

export function baueSpeisesaal({ gaeste = [], handy = false } = {}) {
  const g = new THREE.Group(), d = bau(), l = bau(), b = 14, h = 5, t = 8, w = -t / 2; huelle(d, l, b, h, t, ['#3f8a8a', '#489696'], { fenster: false });
  // left: two tall windows, the world outside plays along
  for (const x of [-5, -1.9]) ausblick(l, d, x, 2.75, w + .1, 2.3, 2.7);
  l(new THREE.ConeGeometry(.75, 1, 20), '#5c3858', -5.2, 2.35, w + .14, 0, 0, 0, V(1, 1, .05))(box(.24, .1, .02), '#ff8a2a', -5.2, 2.78, w + .2)(box(.07, .42, .02), '#ff6a1a', -5.17, 2.58, w + .2, 0, 0, .12)(kug(.1, 10), '#ffc04a', -5.2, 2.86, w + .2, 0, 0, 0, V(1.3, .8, .2))(kug(.3, 24), '#ffe9ad', -1.45, 3.62, w + .14, 0, 0, 0, V(1, 1, .1)); for (const [x, y, s, c] of [[-2.6, 2.05, 1, '#c0262c'], [-2.2, 1.95, .7, '#8050b4'], [-1.3, 2, .85, '#c87a1e']]) l(zyl(.07 * s, .1 * s, .55 * s, 10), '#f2e3bd', x, y, w + .16, 0, 0, 0, V(1, 1, .3))(new THREE.SphereGeometry(.34 * s, 18, 10, 0, 6.3, 0, 1.57), c, x, y + .24 * s, w + .17, 0, 0, 0, V(1, .8, .2));
  // right: open kitchen behind a counter
  d(box(5.6, 3.4, .06), '#f4efe6', 3.9, 2, w + .09); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) d(box(.44, .44, .03), '#8fb8c8', 1.35 + i * .46, 1.25 + j * .46, w + .13);
  const moebel = bau(), ml = bau(); EINR.kueche(moebel, ml); for (const [q, m] of [[moebel, matt], [ml, hell]]) { const n = netz(q.fertig(), m); n.position.set(3.3, 0, w + .75); n.scale.setScalar(1.15); g.add(n); }
  regal(d2(d, 5.5), dose(d2(d, 5.5))); d(box(1.3, .95, .75), '#e9e5ee', 5.6, .47, w + .6)(box(1.34, .06, .8), '#3a3542', 5.6, .97, w + .6); for (let i = 0; i < 5; i++) d(zyl(.02, .02, .35, 6), G, 2.2 + i * .42, 3.32, w + .5)(zyl(.17, .13, .17, 16), ['#9aa0ae', '#c0703a'][i % 2], 2.2 + i * .42, 3.08, w + .5); d(zyl(.03, .03, 2.3, 8), G, 3.05, 3.5, w + .5, 0, 0, PI / 2);
  for (let i = 0; i < 9; i++) d(box(.58, 1.05, .1), i % 2 ? H : '#8f5b38', 1.55 + i * .6, .53, -1.35); d(box(5.6, .1, .8), HD, 3.95, 1.1, -1.55);
  // soup for eight: the order of room 13
  for (let i = 0; i < 8; i++) d(zyl(.16, .1, .12, 16), '#fbf3e0', 2.1 + (i % 4) * .42, 1.22, -1.72 + Math.floor(i / 4) * .34)(zyl(.14, .14, .02, 16), '#7ac143', 2.1 + (i % 4) * .42, 1.28, -1.72 + Math.floor(i / 4) * .34); d(kug(.14, 16), G, 5.9, 1.2, -1.5, 0, 0, 0, V(1, .8, 1))(kug(.03, 8), G, 5.9, 1.33, -1.5);
  // two round tables with three real guests each
  const plaetze = [], tische = [[-4.55, 1.3], [-.35, 1.6]]; for (const [i, [x, z]] of tische.entries()) { d(zyl(.95, 1.15, .78, 28), '#fbfaf5', x, .42, z)(zyl(1.02, 1.02, .05, 28), ['#c0262c', '#6c3fa0', '#3d8a45'][i], x, .84, z)(zyl(.98, .98, .055, 28), '#fbfaf5', x, .845, z)(zyl(.05, .07, .3, 10), G, x, 1.02, z); l(kug(.06, 10), '#ffe08a', x, 1.24, z, 0, 0, 0, V(1, 1.7, 1)); g.add(glimmer(V(x, 1.25, z + .05), '#ffb84a', .9, .5)); for (const a of [-2.2, PI, 2.2]) { const px = x + Math.sin(a) * 1.5, pz = z + Math.cos(a) * 1.15; plaetze.push([px, pz, -a * .28]); d(box(.85, 1.5, .1), HD, px, .95, pz - .5)(kug(.09, 10), G, px - .36, 1.74, pz - .5)(kug(.09, 10), G, px + .36, 1.74, pz - .5)(zyl(.2, .2, .03, 18), '#dfe6ee', x + Math.sin(a) * .62, .89, z + Math.cos(a) * .5)(kug(.1, 10), ['#c0703a', '#a4e03a', '#e63f97'][i], x + Math.sin(a) * .62, .95, z + Math.cos(a) * .5, 0, 0, 0, V(1, .7, 1)); } }
  // chandelier, checkered carpet runner, lamps
  for (const x of [-.55]) { d(box(.05, .8, .05), G, x, h - .4, .6)(ring(.7, .045), G, x, h - .85, .6, PI / 2); for (let i = 0; i < 8; i++) l(kug(.07, 10), '#ffe08a', x + Math.sin(i * .785) * .7, h - .72, .6 + Math.cos(i * .785) * .7, 0, 0, 0, V(1, 1.6, 1)); g.add(glimmer(V(x, h - .75, .7), '#ffb84a', 3, .4)); }
  lampe(g, d, l, -3.45, 2.7, w + .1); lampe(g, d, l, .3, 2.7, w + .1); d(box(13, .03, 1.1), ROT, 0, .02, 3.35); for (const s of [-1, 1]) d(box(13, .035, .08), G, 0, .022, 3.35 + s * .48);
  fertig(g, d, l); schild(g, 'Speisesaal', -3.45, 4.5, w + .2, 2.9, .5); schild(g, 'Küche · Betreten auf eigene Suppe', 3.9, 4.02, w + .2, 4.2, .42); schild(g, 'Zimmer 13: Suppe für 8', 4.5, .72, -1.27, 2.1, .32);
  const leute = plaetze.map(([x, z, a], i) => gaeste[i] && monster(g, monsterVon(gaeste[i].name, gaeste[i].code), x, .05, z, a, handy)).filter(Boolean), zo = monster(g, ZOTTEL, 5.75, .05, .75, -.45, handy);
  const rauch = glimmer(V(2.75, 1.6, -1.5), '#eafbe0', 1.4, .25); g.add(rauch); lichter(g, { warm: 40, hoch: 3.9 }); const q = new THREE.PointLight('#ffb764', 34, 10, 1.8); q.position.set(4, 3.6, -1); g.add(q);
  return { gruppe: g, takt(t) { leute.forEach((m, i) => belebe(m, t, { seed: i + 3 })); belebe(zo, t, { seed: 2 }); rauch.position.y = 1.55 + Math.sin(t * 1.4) * .08; rauch.material.opacity = .2 + Math.sin(t * 1.9) * .07; }, blick: { pos: V(0, 3.1, 14.2), ziel: V(0, 1.95, -1) } };
}
