// The monster world: hotel houses with one window per guest, garden, moon; the places around it come from orte.mjs. Everything that repeats is instanced,
// so 10,000 rooms need about as many draw calls as 20.
//   const w = baueWelt(scene, guests, { kasse, handy }); each frame: w.takt(t, camera); w.treffer(raycaster) -> guest | 'dreizehn' | 'lobby' | …
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { baueMonster, belebe } from './monster.mjs';
import { monsterVon, STANDARD } from './monster-code.mjs';
import { BAUPLAN, JE_ETAGE, JE_HAUS, DREIZEHN } from './gaeste.mjs';
import { baueOrte, senke, besetzt, faerbe, bruehe, lache } from './orte.mjs';
import { baueRakete } from './rakete.mjs';

export const RB = 1.62, RH = 1.78, EG = 3.1, B = RB * JE_ETAGE, T = 5, ZIEL = 10000;
const DACH_HOCH = 1.5, TURM = [1.35, 1.35 * 1.1, 1.35], TURM_TIEF = 2.2;   // hotel variant A (owner 2027-01-01)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), M4 = THREE.Matrix4;
const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ZOTTEL = { ...STANDARD, koerper: 'Kugel', haut: 'Zotteln', farbe: 'lila', farbe2: 'rosa', muster: 'einfarbig', augenfarbe: 'blau', mund: 'Vampirzähne', hoerner: 'Stummel', hornfarbe: 'elfenbein', hut: 'Pagenkappe', hutfarbe: 'rot', kleid: 'Fliege', kleidfarbe: 'rot', arme: 'lang' };
export const GUNDULA = { ...STANDARD, koerper: 'Geist', farbe: 'weiß', farbe2: 'himmelblau', muster: 'einfarbig', augenfarbe: 'schwarz', mund: 'Staunen', extra: 'rote Backen', beine: 'schwebt', groesse: 'mittel' };
// Gundula's film look (owner 2027-01-02): slim floating ghost lady with lilac hair, bun, bow, lashes, red lips, necklace
const glatt = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, ...o });
const kugel = (ziel, mat, x, y, z, a, b = a, c = a) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat); m.position.set(x, y, z); m.scale.set(a, b, c); ziel.add(m); return m; };
export const baueGundula = ({ fein = false } = {}) => {
  const m = baueMonster({ ...GUNDULA, statur: 'schmal', farbe2: 'rosa', augenfarbe: 'violett', mund: 'Schnute', kleid: 'Kette', kleidfarbe: 'pink' }, { fein }), q = m.userData.rumpf, ey = m.userData.gesicht, haar = glatt('#b48be8'), rosa = glatt('#e63f97');
  // lip and lash depth from the body surface, measured before anything is added
  const vorn = (x, y) => { m.updateMatrixWorld(true); const h = new THREE.Raycaster(V(x, y, 5), V(0, 0, -1)).intersectObject(q, true)[0]; return h ? h.point.z : .4; };
  kugel(q, glatt('#d3203f', { roughness: .3 }), 0, ey - .165, vorn(0, ey - .165) + .02, .09, .065, .045);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = .25 + i * .36, x = s * (.11 + Math.cos(w) * .105), y = ey + .02 + Math.sin(w) * .105, l = new THREE.Mesh(new THREE.ConeGeometry(.011, .085, 6), glatt('#1c1622')); l.position.set(x + s * Math.cos(w) * .035, y + Math.sin(w) * .035, vorn(x, y) + .03); l.rotation.z = Math.atan2(Math.sin(w), s * Math.cos(w)) - Math.PI / 2; q.add(l); }
  kugel(q, haar, 0, ey + .2, -.09, .36, .33, .33); kugel(q, haar, 0, ey + .6, -.1, .16, .15, .16);
  for (const s of [-1, 1]) { [[.3, .17, .07, .13], [.345, 0, .02, .125], [.36, -.16, .01, .115], [.37, -.3, .03, .1]].forEach(([x, y, z, r]) => kugel(q, haar, s * x, ey + y, z, r)); kugel(q, haar, s * .13, ey + .27, .16, .17, .09, .11).rotation.z = s * -.45; kugel(q, rosa, s * .1, ey + .44, .05, .1, .07, .05).rotation.z = s * .4; }
  kugel(q, rosa, 0, ey + .44, .08, .04);
  m.userData.schweb = .2;   // hovers clearly above the floor, also next to others
  return m;
};
const FASSADE = ['#2f8f7d', '#8050b4', '#d27c3c', '#4a5bb4', '#b8403f', '#5d9440', '#c0588e', '#3c86a8', '#b08a2e', '#6c4a9c'], CREME = '#f2e3bd', HOLZ = '#6b4026';

const farbig = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), q = C(c); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
export const bau = () => { const l = []; const z = (g, c, x = 0, y = 0, k = 0, rx = 0, ry = 0, rz = 0, s = 1) => { l.push(farbig(g, c).applyMatrix4(new M4().compose(V(x, y, k), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : s))); return z; }; z.fertig = () => mergeGeometries(l); return z; };
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), zyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), kug = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.ceil(n * .7));

// One hotel that grows (owner 2027-01-01: no second hotel). It is made of blocks of 60 rooms: block 0 is the main house, the next ones
// are built onto it, left, right and on top, always in the same order. So a room never moves and a block always stands on a finished one.
export const hausOrt = h => Object.assign(V(BAUPLAN[h][0] * (B + .24), BAUPLAN[h][1] * JE_HAUS / JE_ETAGE * RH, 0), { dreh: 0, sockel: 0, spalte: BAUPLAN[h][0], stock: BAUPLAN[h][1] });
export const hausMatrix = h => { const p = hausOrt(h); return new M4().makeRotationY(p.dreh).setPosition(p); };
export const etagen = (platzMax, h) => Math.max(h ? 1 : 2, Math.min(10, Math.ceil((platzMax + 1 - h * JE_HAUS) / JE_ETAGE)));
const schief = (h, e) => new M4().compose(V(Math.sin(e * 2.1 + h) * .11, EG + hausOrt(h).sockel + e * RH, Math.cos(e * 1.7 + h * 2) * .05), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(e * 1.3 + h) * .014, Math.sin(e * 2.6 + h) * .006)), V(1, 1, 1)).premultiply(hausMatrix(h));
export const zimmerMatrix = p => { const h = Math.floor(p / JE_HAUS), e = Math.floor(p % JE_HAUS / JE_ETAGE), s = p % JE_ETAGE; return schief(h, e).multiply(new M4().makeTranslation((s - (JE_ETAGE - 1) / 2) * RB, 0, T / 2)); };

function teile() {
  const fb = 1.02, fh = 1.14, fy = .34, dicke = .09, n = 9, lh = RH / n;
  const wand = bau(); for (let i = 0; i < n; i++) { const y = (i + .5) * lh, hell = i % 2 ? '#ffffff' : '#ebe6ee'; if (y > fy && y < fy + fh) for (const s of [-1, 1]) wand(box((RB - fb) / 2, lh * .96, dicke), hell, s * (RB + fb) / 4, y, 0, .07); else wand(box(RB, lh * .96, dicke), hell, 0, y, 0, .07); }
  const mantel = bau(); for (let i = 0; i < n; i++) { const y = (i + .5) * lh, hell = i % 2 ? '#ffffff' : '#e6e0ea'; for (const s of [-1, 1]) mantel(box(dicke, lh * .96, T), hell, s * B / 2, y, 0, 0, 0, s * .07); mantel(box(B, lh * .96, dicke), hell, 0, y, -T / 2, -.07); }
  const leisten = bau(); for (const x of [-1, 1]) for (const z of [-1, 1]) leisten(box(.24, RH, .24), CREME, x * B / 2, RH / 2, z * T / 2); leisten(box(B + .44, .13, T + .44), CREME, 0, RH - .02, 0)(box(B + .3, .09, T + .3), '#cdb98c', 0, RH - .12, 0); for (let i = 0; i < 12; i++) leisten(box(.1, .17, .2), CREME, (i - 5.5) * B / 12, RH - .2, T / 2 + .12);
  const rahmen = bau(); for (const s of [-1, 1]) rahmen(box(.12, fh + .12, .17), CREME, s * (fb / 2 + .03), fy + fh / 2, .03); rahmen(box(fb + .44, .11, .32), CREME, 0, fy - .04, .09)(box(fb + .34, .14, .2), CREME, 0, fy + fh + .06, .05)(box(.56, .1, .17), CREME, 0, fy + fh + .17, .04)(kug(.07, 8), '#e0aa35', 0, fy + fh + .24, .07)(box(1.02, .2, .05), '#e0aa35', 0, .15, .1)(box(.96, .15, .06), '#3a2136', 0, .15, .102);
  const vorhang = bau(); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) vorhang(zyl(.045, .06 + .012 * i, fh - .05, 8), i % 2 ? '#ffffff' : '#d8d0dc', s * (fb / 2 - .05 - i * .055), fy + fh / 2, -.1); vorhang(box(.26, .045, .09), '#e0aa35', s * (fb / 2 - .13), fy + .42, -.08); } vorhang(box(fb, .15, .05), '#ffffff', 0, fy + fh - .07, -.07);
  const laden = bau(); for (const s of [-1, 1]) { laden(box(.47, fh - .02, .07), '#ffffff', s * .245, fy + fh / 2, .04); for (let i = 0; i < 7; i++) laden(box(.36, .09, .05), '#c9c2cf', s * .245, fy + .14 + i * .145, .07, .5); } laden(box(.42, .24, .03), CREME, 0, fy + .62, .13, 0, 0, .06);
  // inside of a room: gradient box, lit without lamps
  const k = new THREE.BoxGeometry(fb + .5, RH - .08, 1.5).toNonIndexed(); k.translate(0, RH / 2, -.82); { const p = k.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const hell = .52 + .55 * (p.getY(i) / RH) - (p.getZ(i) > -.5 ? .2 : 0); c.set([hell * 1.1, hell * .96, hell * .8], i * 3); } k.setAttribute('color', new THREE.BufferAttribute(c, 3)); k.deleteAttribute('uv'); }
  const deko = bau(); deko(box(.34, .42, .03), '#e0aa35', -.33, 1.18, -1.5)(box(.26, .34, .035), '#35204a', -.33, 1.18, -1.495)(kug(.06, 8), '#ffffff', -.33, 1.22, -1.47)(zyl(.015, .015, .3, 6), '#3a2136', .3, 1.6, -.9)(new THREE.ConeGeometry(.16, .15, 14, 1, true), '#ffd873', .3, 1.42, -.9);
  return { wand, mantel, leisten, rahmen, vorhang, laden, deko, kasten: { fertig: () => k } };
}
function dach() {
  const d = bau(), reihen = 9; for (let i = 0; i < reihen; i++) { const t = i / reihen, q = 1 - .5 * t ** .75, b = (B + 1) * q, z = (T + 1) * (1 - .78 * t ** .85), y = i * .25; d(new THREE.CylinderGeometry(.66, .72, .3, 4, 1).rotateY(Math.PI / 4), i % 2 ? '#ffffff' : '#dcd2e6', 0, y + .12, 0, 0, 0, 0, V(b, 1, z)); const n = Math.round(b / .42); for (let j = 0; j < n; j++) d(box(.38, .1, .05), (i + j) % 3 ? '#efe8f4' : '#c8bcd6', (j - (n - 1) / 2) * b / n, y + .03, z * .5 + .03, -.3); }
  d(box(B * .5, .14, .3), '#e0aa35', 0, reihen * .25 + .16, 0); for (let i = 0; i < 9; i++) d(new THREE.ConeGeometry(.05, .24, 6), '#e0aa35', (i - 4) * B * .06, reihen * .25 + .34, 0);
  for (const x of [-2.1, 2.1]) { d(box(1.1, 1.1, 1.1), '#f0e6f6', x, .85, T * .38)(new THREE.ConeGeometry(1, .7, 4).rotateY(Math.PI / 4), '#cfc2de', x, 1.74, T * .38)(zyl(.33, .33, .1, 20), CREME, x, .95, T * .38 + .56, Math.PI / 2)(zyl(.25, .25, .12, 20), '#ffd873', x, .95, T * .38 + .57, Math.PI / 2); }
  d(box(.62, 1.9, .62), '#a4543c', 3.4, 1.9, -.7)(box(.8, .16, .8), '#7c3a2a', 3.4, 2.9, -.7); for (let i = 0; i < 6; i++) d(box(.66, .03, .66), '#d08a6a', 3.4, 1.15 + i * .28, -.7);
  return d.fertig();
}
function spitzdach() {
  const d = bau(), n = 15; for (let i = 0; i < n; i++) { const q = (1 - i / n) ** 1.35; d(new THREE.CylinderGeometry(.66, .72, .5, 4, 1).rotateY(Math.PI / 4), i % 2 ? '#ffffff' : '#dcd2e6', 0, i * .42 + .2, 0, 0, 0, 0, V((B + 1) * q * .98 + .2, 1, (T + 1) * q + .2)); }
  for (const x of [-2.6, 0, 2.6]) d(box(.95, .95, 1), '#f0e6f6', x, .7, T * .4)(new THREE.ConeGeometry(.88, 1, 4).rotateY(Math.PI / 4), '#cfc2de', x, 1.66, T * .4)(zyl(.26, .26, .12, 18), '#ffd873', x, .8, T * .4 + .5, Math.PI / 2);
  d(zyl(.04, .04, 1.3, 6), '#e0aa35', 0, n * .42 + .5, 0)(kug(.16, 10), '#e0aa35', 0, n * .42 + .25, 0)(box(.7, .4, .03), '#c0262c', .36, n * .42 + .9, 0); return d.fertig();
}
function turm() {
  const d = bau(); d(zyl(1.02, .9, 2.5, 18), '#8050b4', 0, 1.1, 0)(zyl(.9, .2, .8, 18), '#6b4026', 0, -.5, 0)(zyl(1.14, 1.14, .14, 18), CREME, 0, 2.3, 0)(zyl(1.1, 1.1, .1, 18), CREME, 0, .05, 0);
  for (let i = 0; i < 10; i++) d(zyl(1.3 * (1 - (i + 1) / 10.5) ** 1.15, 1.34 * (1 - i / 10.5) ** 1.15 + .03, .32, 18), i % 2 ? '#4a2c6e' : '#5c3a86', 0, 2.5 + i * .29, 0);
  d(zyl(.03, .03, 1, 6), '#e0aa35', 0, 5.6, 0)(kug(.1, 10), '#e0aa35', 0, 5.3, 0)(box(.8, .05, .05), '#e0aa35', 0, 5.75, 0)(new THREE.ConeGeometry(.12, .24, 4), '#e0aa35', .45, 5.75, 0, 0, 0, -Math.PI / 2);
  for (const a of [-.55, .55]) d(box(.42, .85, .1), CREME, Math.sin(a) * .97, 1.15, Math.cos(a) * .97, 0, a)(box(.28, .68, .14), '#ffd873', Math.sin(a) * .97, 1.15, Math.cos(a) * .97, 0, a); return d.fertig();
}
function erdgeschoss(haupt) {
  const d = bau(), w = haupt ? '#5a3a86' : '#ffffff'; d(box(B, EG, T), haupt ? '#4a8a72' : '#e9e2ee', 0, EG / 2, 0)(box(B + .5, .5, T + .5), '#77717f', 0, .2, 0)(box(B + .44, .15, T + .44), CREME, 0, EG - .03, 0);
  for (let i = 0; i < 22; i++) d(box(.52, .2, .06), i % 3 ? '#8b8594' : '#6a6473', (i % 11 - 5) * .9 + (i > 10 ? .3 : 0), i > 10 ? .34 : .11, T / 2 + .26);
  for (const x of [-B / 2, B / 2]) d(box(.34, EG, .34), CREME, x, EG / 2, T / 2);
  for (const x of [-3.5, 3.5]) { d(box(1.9, 1.5, .1), CREME, x, 1.32, T / 2 + .03)(box(1.68, 1.28, .12), '#ffd27a', x, 1.32, T / 2 + .045)(box(.06, 1.28, .14), CREME, x, 1.32, T / 2 + .055)(box(1.68, .06, .14), CREME, x, 1.55, T / 2 + .055)(box(2.1, .16, .4), HOLZ, x, .52, T / 2 + .16); for (let i = 0; i < 7; i++) d(kug(.15, 8), ['#4fa83d', '#63b84e', '#3c8a3a'][i % 3], x - .85 + i * .28, .68, T / 2 + .2)(kug(.07, 6), ['#f5c832', '#e63f97', '#fff'][i % 3], x - .85 + i * .28, .82, T / 2 + .27); }
  d(box(2.3, 2.1, .2), HOLZ, 0, 1.1, T / 2 + .02); for (const s of [-1, 1]) { d(box(.92, 1.72, .12), haupt ? '#a3262a' : '#7a4a2c', s * .49, 1, T / 2 + .11)(box(.6, .62, .05), '#ffd27a', s * .49, 1.4, T / 2 + .17)(box(.6, .42, .04), HOLZ, s * .49, .58, T / 2 + .17)(kug(.06, 10), '#e0aa35', s * .12, .98, T / 2 + .21); }
  for (let i = 0; i < 3; i++) d(box(3.4 - i * .34, .14, 1.3 - i * .36), '#918b9b', 0, .07 + i * .12, T / 2 + .95 - i * .14);
  if (haupt) { d(box(1.5, .03, 3.4), '#c0262c', 0, .02, T / 2 + 2.5)(box(1.36, .035, 1.4), '#c0262c', 0, .4, T / 2 + .75); for (let i = 0; i < 11; i++) d(box(.36, .05, 1.35), i % 2 ? '#fbf3e0' : '#c8282c', (i - 5) * .36, 2.36, T / 2 + .72, .42)(zyl(.18, .18, .05, 14), i % 2 ? '#fbf3e0' : '#c8282c', (i - 5) * .36, 2.02, T / 2 + 1.33, Math.PI / 2); for (const x of [-1.9, 1.9]) d(zyl(.05, .05, 2.05, 8), '#e0aa35', x, 1.02, T / 2 + 1.25); }
  return d.fertig();
}
const schriftBild = (b, h, f) => { const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const schein = schriftBildLeer();
function schriftBildLeer() { if (typeof document === 'undefined') return null; return schriftBild(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); }
export const glimmer = (p, farbe, s, o = .6) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: farbe, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); q.position.copy(p); q.scale.setScalar(s); return q; };
export function tafel(text, { b = 4, h = .8, px = 200, grund = '#3a2136', rand = '#e0aa35', schrift = '#ffe7a8', font = '800', birnen = false } = {}) {
  const t = schriftBild(Math.round(b * px), Math.round(h * px), x => { const W = x.canvas.width, H = x.canvas.height; x.fillStyle = rand; x.beginPath(); x.roundRect(0, 0, W, H, H * .18); x.fill(); x.fillStyle = grund; x.beginPath(); x.roundRect(H * .07, H * .07, W - H * .14, H - H * .14, H * .13); x.fill(); const zeilen = text.split('\n'); let s = H * .62 / zeilen.length; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `${font} ${s}px Georgia, 'Times New Roman', serif`; s *= .95; } while (Math.max(...zeilen.map(z => x.measureText(z).width)) > W - H * .55 && s > 8); x.fillStyle = schrift; zeilen.forEach((z, i) => x.fillText(z, W / 2, H * (.53 + (i - (zeilen.length - 1) / 2) * .36))); });
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); g.add(m); m.position.z = .07; g.add(Object.assign(new THREE.Mesh(box(b * .98, h * .94, .12), new THREE.MeshStandardMaterial({ color: '#4a2c1a' })), { castShadow: true }));
  if (birnen) { const n = Math.round(b / .24), l = []; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) l.push(new THREE.SphereGeometry(.045, 8, 6).translate((i / n - .5) * b, s * h / 2, .1)); g.add(new THREE.Mesh(mergeGeometries(l), new THREE.MeshBasicMaterial({ color: '#ffe9a0' }))); }
  return g;
}

export function baueWelt(szene, gaeste, { kasse = 0, handy = false } = {}) {
  const welt = new THREE.Group(), rnd = zufall(7), matt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }), hell = new THREE.MeshBasicMaterial({ vertexColors: true }); szene.add(welt);
  const platzMax = Math.max(0, ...gaeste.map(g => g.platz)), haeuser = Math.floor(platzMax / JE_HAUS) + 1, belegt = new Map(gaeste.map(g => [g.platz, g])), weit = Math.max(34, ...Array.from({ length: haeuser }, (_, h) => Math.max(Math.abs(hausOrt(h).x) + 14, hausOrt(h).y + 38))), rand = Math.max(weit, 62);   // rand = where the meadow ends; from the start wide enough for the places in front of the hotel
  const S = {}, satz = (k, g, mat, schatten = true) => S[k] = { g, mat, schatten, l: [] }, F = teile();
  for (const [k, v] of Object.entries(F)) satz(k, v.fertig(), k === 'kasten' ? Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })) : k === 'deko' ? hell : matt, !['kasten', 'deko', 'vorhang'].includes(k));
  satz('dach', dach().scale(1, DACH_HOCH, 1), matt); satz('spitz', spitzdach().scale(1, DACH_HOCH, 1), matt); satz('eg', erdgeschoss(false), matt);
  const rein = (k, m, c) => S[k].l.push([m, C(c ?? '#ffffff')]), oben = []; let hoch = 0, breite = 0, links = 0, turmOrt;
  for (let h = 0; h < haeuser; h++) {
    const n = etagen(platzMax, h), p0 = hausOrt(h), hm = hausMatrix(h); oben.push(EG + p0.sockel + n * RH); if (h && !p0.stock) rein('eg', hm, FASSADE[(h * 3) % 10]);
    for (let e = 0; e < n; e++) { const m = schief(h, e), c = FASSADE[(e + h * 3) % FASSADE.length]; rein('mantel', m, c); rein('leisten', m);
      for (let s = 0; s < JE_ETAGE; s++) { const p = h * JE_HAUS + e * JE_ETAGE + s, z = zimmerMatrix(p), g = belegt.get(p); rein('wand', z, c); rein('rahmen', z);
        if (g || p === DREIZEHN) { rein('kasten', z, p === DREIZEHN ? '#2f9a4a' : ['#7fc4b2', '#c49ad8', '#f0b080', '#96a4ea', '#ee9a94', '#acd48a'][(p * 5 + e) % 6]); if (g) { rein('deko', z); rein('vorhang', z, ['#c0262c', '#4a3a9a', '#2c7a5a', '#c87a1e', '#a03a7a'][(p * 3) % 5]); } } else rein('laden', z, ['#8a6a4a', '#6a5a7a', '#5a7a6a'][p % 3]); } }
    if (Array.from({ length: haeuser }, (_, i) => hausOrt(i)).some(q => q.spalte === p0.spalte && q.stock > p0.stock)) continue;   // only the top block of a column has a roof
    rein(p0.spalte && p0.spalte % 3 === 0 ? 'spitz' : 'dach', hm.clone().multiply(new M4().makeTranslation(Math.sin(n * 2.1 + h) * .1, oben[h], 0)), ['#6a4a9a', '#41629a', '#8a4460', '#3f7a70', '#a05a34'][Math.abs(p0.spalte * 2) % 5]);
    hoch = Math.max(hoch, p0.y + oben[h]); breite = Math.max(breite, 2 * Math.abs(p0.x) + B);
    if (p0.spalte <= links) { links = p0.spalte; turmOrt = V(p0.x - B / 2 - .1, p0.y + oben[h] - TURM_TIEF, T / 2 - .5); }
  }
  for (const k of Object.keys(S)) { const { g, mat, schatten, l } = S[k]; if (!l.length) continue; const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach(([a, c], i) => { m.setMatrixAt(i, a); m.setColorAt(i, c); }); m.castShadow = schatten; m.receiveShadow = mat === matt; m.name = k; m.frustumCulled = false; welt.add(m); S[k].m = m; }
  const netz = (g, mat = matt, x = 0, y = 0, z = 0, ziel = welt) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; ziel.add(m); return m; };

  // ---- main house: lobby floor, turret, sign
  const eg = netz(erdgeschoss(true)); eg.name = 'lobby'; netz(turm().scale(...TURM), matt, ...turmOrt.toArray());   // the turret stands on the left end of the hotel
  const schild = tafel('HOTEL MODERGRUND', { b: 6.2, h: .86, birnen: true }); schild.position.set(0, EG + .28, T / 2 + .5); welt.add(schild);
  // room 13: a tentacle that waves from the window
  const z13 = new THREE.Group(); zimmerMatrix(DREIZEHN).decompose(z13.position, z13.quaternion, z13.scale); welt.add(z13); const tent = []; { const m = new THREE.MeshStandardMaterial({ color: '#58c86a', roughness: .25 }); let p = z13; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.y = i ? .17 : 0; if (!i) g.position.set(.1, .36, -.1); p.add(g); const k = new THREE.Mesh(new THREE.SphereGeometry(.15 - i * .013, 12, 10), m); k.scale.y = 1.25; k.castShadow = true; g.add(k); if (i) { const n = new THREE.Mesh(new THREE.SphereGeometry(.045 - i * .003, 8, 6), new THREE.MeshStandardMaterial({ color: '#c8f5b0' })); n.position.set(0, 0, .13 - i * .011); g.add(n); } tent.push(g); p = g; } for (const [x, y, r] of [[-.3, 1.2, .12], [-.02, 1.3, .09], [-.28, .86, .075]]) { const a = new THREE.Group(); a.position.set(x, y, -.5); a.add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: '#f6ffe8' }))); const q = new THREE.Mesh(new THREE.SphereGeometry(r * .5, 10, 8), new THREE.MeshBasicMaterial({ color: '#15301a' })); q.position.z = r * .72; a.add(q); z13.add(a); } z13.add(glimmer(V(0, .9, .2), '#5aff7a', 2.2, .35)); }

  // ---- ground, path, swamp
  const wiese = (x, z) => { const r = Math.hypot(x, z * .9), a = Math.max(0, r - rand) / 30; return -.02 - senke(x, z) + a * (2.2 + Math.sin(x * .13) * 1.3 + Math.cos(z * .11) * 1.3) - .5 * Math.exp(-((x - 13.5) ** 2 + (z - 13) ** 2) / 14); };
  const weg = z => Math.sin((z - 5) * .16) * 2.4 * Math.min(1, Math.max(0, z - 6) / 8);
  { const q = (rand + 95) * 2, seg = rand > 100 ? 320 : 150, g = new THREE.PlaneGeometry(q, q, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), a = C('#3f7a3c'), b = C('#5f9a3e'), d = C('#55407a'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = wiese(x, z); p.setY(i, y); const k = a.clone().lerp(b, .5 + .5 * Math.sin(x * .7 + Math.sin(z * .5) * 2) * Math.cos(z * .6)).lerp(d, Math.min(.85, Math.max(0, Math.hypot(x, z) - rand) / 55)); faerbe(x, z, k); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = netz(g); m.castShadow = false; m.name = 'boden'; }
  const viele = (g, mat, l, schatten = true) => { const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach(([p, r, s, c], i) => { m.setMatrixAt(i, new M4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? V(s, s, s) : s)); if (c) m.setColorAt(i, C(c)); }); m.castShadow = schatten; m.receiveShadow = true; welt.add(m); return m; };
  const steine = []; for (let z = T / 2 + 3.9; z < 46; z += .46) for (let i = -2; i <= 2; i++) steine.push([V(weg(z) + i * .5 + (rnd() - .5) * .16, wiese(weg(z), z) + .035, z + (rnd() - .5) * .2), [0, rnd() * 6, 0], V(.3 + rnd() * .06, .09, .25 + rnd() * .05), ['#b6a8cc', '#9f90bb', '#c6bad8', '#8d80a8'][Math.floor(rnd() * 4)]]);
  viele(zyl(.85, 1, 1, 9), new THREE.MeshStandardMaterial({ roughness: .8 }), steine, false);
  const halm = bau(); for (let i = 0; i < 5; i++) { const a = i * 1.26; halm(new THREE.ConeGeometry(.045, .42, 3, 1).translate(0, .2, 0), i % 2 ? '#7cc04a' : '#4f9438', Math.cos(a) * .07, 0, Math.sin(a) * .07, Math.sin(a) * .35, 0, -Math.cos(a) * .35); }
  const gras = []; for (let i = 0; i < (handy ? 1500 : 7000); i++) { const a = rnd() * 6.283, r = 6 + rnd() ** .7 * 40, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < B / 2 + .6 && z < T / 2 + 1 && z > -T / 2 - .5 || z > 3 && Math.abs(x - weg(z)) < 1.5 || Math.hypot(x - 13.5, z - 13) < 4.4 || haeuser > 1 && z < 3) continue; const halme = [V(x, wiese(x, z), z), [0, rnd() * 6, 0], .7 + rnd() * .8]; if (!besetzt(x, z)) gras.push(halme); }   // draw the random numbers first, so nothing else in the garden moves
  viele(halm.fertig(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), gras, false);
  const sumpf = new THREE.Mesh(lache(() => 4.3, 48, 6), bruehe()); sumpf.position.set(13.5, -.16, 13); sumpf.receiveShadow = true; sumpf.name = 'sumpf'; welt.add(sumpf);
  const blasen = Array.from({ length: 9 }, () => { const b = new THREE.Mesh(kug(.22, 12), new THREE.MeshStandardMaterial({ color: '#8a9a3c', transparent: true, opacity: .82, roughness: .05 })); b.userData = { x: 13.5 + (rnd() - .5) * 5.5, z: 13 + (rnd() - .5) * 5.5, s: rnd() * 9 }; welt.add(b); return b; });

  // ---- props: trees, graves, pumpkins, lanterns, rocket, signpost
  const d = bau(), ast = (p, r, l, a, b, t) => { const e = p.clone().add(V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(l)), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(p).normalize()), u = new THREE.Euler().setFromQuaternion(q), m = p.clone().lerp(e, .5); d(zyl(r * .62, r, l * 1.06, 7), t > 1 ? '#4a2c4e' : '#5c3858', m.x, m.y, m.z, u.x, u.y, u.z); if (t) for (let i = 0; i < 3; i++) ast(e, r * .62, l * .74, a + (i - 1) * 2.1 + rnd() * .6, Math.max(.25, b - .42 - rnd() * .4), t - 1); };
  for (const [x, z, s] of [[-10.5, 9, 1.1], [10.2, 6.6, 1], [-16, 17, 1.3], [20, 9, 1.2], [-23, 6, 1.1], [8.5, 20, .9]]) if (haeuser < 2 || z > 5) ast(V(x, wiese(x, z) - .1, z), .34 * s, 1.5 * s, rnd() * 6, 1.45, 3);
  for (const [i, [x, z]] of [[-6.4, 8.4], [-7.9, 9.9], [-5.9, 11.2], [-9.1, 12.4], [-7.2, 13.6], [6.1, 9.4], [7.6, 10.6]].entries()) { const y = wiese(x, z), r = (rnd() - .5) * .22; d(box(.72, .72, .2), '#a79fb8', x, y + .36, z, r, r * 2, r)(zyl(.36, .36, .2, 18), '#a79fb8', x, y + .72, z, Math.PI / 2 + r, 0, r)(box(.4, .05, .03), '#6c6480', x, y + .62, z + .11)(box(.28, .05, .03), '#6c6480', x, y + .5, z + .11)(box(.95, .12, .5), '#7c7490', x, y + .03, z); if (i % 2) d(kug(.1, 8), '#e63f97', x + .3, y + .2, z + .25)(kug(.1, 8), '#f5c832', x + .12, y + .18, z + .3); }
  const licht = bau(); for (const [x, z, s] of [[-2.5, 6.6, 1], [2.7, 6.4, 1.15], [-3.4, 7.3, .75], [5.2, 12, .9], [-4.4, 15, 1.1]]) { const y = wiese(x, z); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; d(kug(.2, 10), i % 2 ? '#f0802a' : '#e06c1c', x + Math.sin(a) * .15 * s, y + .22 * s, z + Math.cos(a) * .15 * s, 0, 0, 0, V(s, s * 1.15, s)); } d(zyl(.04, .06, .16, 6), '#4f7a30', x, y + .5 * s, z); for (const e of [-1, 1]) licht(new THREE.ConeGeometry(.055 * s, .1 * s, 3), '#ffe27a', x + e * .11 * s, y + .3 * s, z + .335 * s); licht(box(.22 * s, .05 * s, .03), '#ffe27a', x, y + .17 * s, z + .35 * s); }
  const lampen = [[-2.5, 4.9], [2.5, 4.9], [-1.9, 12], [3.4, 17.5]]; for (const [x0, z] of lampen) { const x = Math.abs(x0) < 2.45 || z > 10 ? weg(z) + (x0 < 0 ? -1.7 : 1.7) : x0, y = wiese(x, z); d(zyl(.06, .09, 2.3, 8), '#2d2438', x, y + 1.15, z)(zyl(.2, .24, .12, 8), '#2d2438', x, y + .06, z)(new THREE.ConeGeometry(.28, .26, 6), '#2d2438', x, y + 2.83, z)(zyl(.2, .14, .05, 6), '#2d2438', x, y + 2.3, z); licht(zyl(.19, .13, .4, 6), '#ffd873', x, y + 2.52, z); welt.add(glimmer(V(x, y + 2.52, z), '#ffb84a', 3.2, .55)); }
  { const x = 12.6, z = 12.2, r = baueRakete(); r.position.set(x, 3, z); r.scale.setScalar(2.1); r.rotation.set(.2, .4, 2.75); welt.add(r); const t = tafel('Heimweh I\nbitte nicht starten', { b: 1.7, h: .6, px: 220 }); t.position.set(9.7, .95, 13.6); t.rotation.y = .1; welt.add(t); d(zyl(.05, .05, .9, 6), HOLZ, 9.7, .35, 13.55); }
  netz(d.fertig()); welt.add(new THREE.Mesh(licht.fertig(), hell));

  // ---- the great ballroom: grows with the treasury, done at 10,000
  const saal = new THREE.Group(); saal.position.set(-15.5, 0, 9.5); saal.name = 'ballsaal'; welt.add(saal); { const f = Math.min(1, kasse / ZIEL), q = bau(), hoch = 3.2 * f; q(zyl(3.5, 3.7, .35, 28), '#8b8594', 0, .15, 0); const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.sin(a) * 3.1, z = Math.cos(a) * 3.1, w = Math.max(.15, hoch - (f < 1 ? (i * 7 % 5) * .16 : 0)); q(box(.3, w, .3), CREME, x, .3 + w / 2, z, 0, a); if (i % 4 !== 0 || f < .3) q(box(1, Math.max(.1, w * .92), .16), i % 2 ? '#b8403f' : '#a8385a', Math.sin(a + .196) * 3.06, .3 + w * .46, Math.cos(a + .196) * 3.06, 0, a + .196); if (f >= 1) q(box(.55, 1.5, .2), '#ffd27a', Math.sin(a + .196) * 3.08, 1.8, Math.cos(a + .196) * 3.08, 0, a + .196); }
    if (f >= 1) { q(zyl(3.5, 3.5, .25, 28), CREME, 0, 3.6, 0); for (let i = 0; i < 8; i++) q(zyl(3.3 * Math.cos((i + 1) / 8.3 * 1.5), 3.35 * Math.cos(i / 8.3 * 1.5), .36, 28), i % 2 ? '#4a2c6e' : '#5c3a86', 0, 3.85 + Math.sin(i / 8 * 1.5) * 2.4, 0); q(kug(.25, 12), '#e0aa35', 0, 6.5, 0); }
    else { for (let i = 0; i < 7; i++) { const a = -1.2 + i * .42, x = Math.sin(a) * 4.1, z = Math.cos(a) * 4.1; q(zyl(.05, .05, 3.9, 6), '#9a7040', x, 1.95, z); for (const y of [1.2, 2.4, 3.6]) if (i < 6) q(box(1.75, .07, .5), '#c09458', Math.sin(a + .21) * 4.05, y, Math.cos(a + .21) * 4.05, 0, a + .21); } for (let i = 0; i < 8; i++) q(box(.5, .22, .28), '#b0603c', 4.6 + (i % 3) * .55, .12 + Math.floor(i / 3) * .23, 1.2 + (i % 2) * .05); }
    netz(q.fertig(), matt, 0, 0, 0, saal); const t = tafel(f >= 1 ? 'Großer Ballsaal' : `Hier entsteht: Ballsaal\n${Math.round(kasse).toLocaleString('de-DE')} von 10.000 Groschen`, { b: 3.9, h: .95 }); t.position.set(1.5, 1.25, 5); t.rotation.y = .25; saal.add(t); const pf = bau(); pf(zyl(.05, .05, 1.3, 6), HOLZ, .2, .6, 4.9)(zyl(.05, .05, 1.3, 6), HOLZ, 2.8, .6, 4.75); netz(pf.fertig(), matt, 0, 0, 0, saal); }

  // ---- sky: moon with the sleeping moon town, stars, mountains, clouds, bats
  const fern = rand + 70, mond = new THREE.Group(); mond.position.set(fern * .27, fern * .3 + 6 + Math.max(0, hoch - 24) * .5, -fern); mond.name = 'mond'; welt.add(mond); { const r = fern * .125, q = bau(); q(kug(r, 48), '#ffeebb'); for (const [a, b, s] of [[.4, .3, .2], [-.5, .1, .15], [.1, -.45, .24], [-.2, .62, .12], [.7, -.3, .1], [-.75, -.35, .13]]) { const n = V(Math.sin(a), Math.sin(b), Math.cos(a) * Math.cos(b)).normalize(); q(new THREE.CylinderGeometry(r * s, r * s, r * .012, 28).rotateX(Math.PI / 2), '#eed594', n.x * r * .985, n.y * r * .985, n.z * r * .985, -Math.asin(n.y), Math.atan2(n.x, n.z), 0); } for (const [x, s] of [[-.16, .1], [.02, .15], [.2, .09]]) q(new THREE.SphereGeometry(r * s, 16, 8, 0, 6.3, 0, 1.57), '#b9a8cf', r * x, r * (.985 - x * x * .5), r * .1); q(box(r * .012, r * .2, r * .012), '#a798c0', r * .12, r * 1.08, r * .1); const m = new THREE.Mesh(q.fertig(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); mond.add(m); const g = glimmer(V(), '#ffdf9a', r * 5.2, .5); g.material.fog = false; mond.add(g); }
  { const l = []; for (let i = 0; i < 700; i++) { const a = rnd() * 6.283, h = .12 + rnd() * 1.3; l.push(Math.cos(a) * Math.cos(h) * fern * 1.5, Math.sin(h) * fern * 1.4, Math.sin(a) * Math.cos(h) * fern * 1.5); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); welt.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff2d0', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 }))); }
  { const q = bau(); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd() * .1, r = rand + 58 + rnd() * 22, s = 9 + rnd() * 13; q(new THREE.ConeGeometry(s * .95, s * 1.5, 5 + i % 3), i % 2 ? '#8a68b8' : '#7757a8', Math.cos(a) * r, s * .55, Math.sin(a) * r, 0, rnd() * 3, 0); } const m = netz(q.fertig(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.castShadow = false; }
  const wolken = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#a983cf', fog: false }); for (let j = 0; j < 5; j++) { const k = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m); k.position.set((j - 2) * 2.1, Math.sin(j * 2.2) * .35, 0); k.scale.set(2.3, 1 + (j === 2 ? .5 : 0), .8); g.add(k); } g.position.set((rnd() - .5) * fern * 1.9, fern * (.2 + rnd() * .26), -fern * (.6 + rnd() * .3)); g.scale.setScalar(fern / 90); g.userData.v = .25 + rnd() * .3; welt.add(g); return g; });
  const fm = new THREE.MeshStandardMaterial({ color: '#3a2450', roughness: .8, side: THREE.DoubleSide }), fledern = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(kug(.16, 10), fm)); for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, .08); f.lineTo(.62 * s, .24); f.quadraticCurveTo(.5 * s, .02, .44 * s, -.12); f.quadraticCurveTo(.3 * s, .02, .2 * s, -.12); f.lineTo(0, -.06); const m = new THREE.Mesh(new THREE.ShapeGeometry(f), fm); g.add(m); } g.userData = { r: 9 + i * 1.7, h: oben[0] + .5 + (i % 4) * 1.4, v: .22 + (i % 3) * .07, s: i * 1.9 }; welt.add(g); return g; });

  const orte = baueOrte({ welt, wiese, weg, handy });

  // ---- names under the windows, one picture per house
  const schilder = new THREE.Group(); welt.add(schilder);
  for (let h = 0; h < Math.min(haeuser, handy ? 3 : 12); h++) {   // shortcut: names outside only on the first 12 houses, the list and the room show every name
    const g = gaeste.filter(x => x.haus === h); if (!g.length) continue; const zb = 230, zh = 36, tex = schriftBild(zb * 6, zh * 10, x => { x.textAlign = 'center'; x.textBaseline = 'middle'; for (const q of g) { const X = q.spalte * zb + zb / 2, Y = (9 - q.etage) * zh + zh / 2, text = `${q.nr} · ${q.zeig}`; let s = 24; do x.font = `700 ${s}px Georgia, serif`; while (x.measureText(text).width > zb - 12 && --s > 9); x.fillStyle = '#ffe7a8'; x.fillText(text, X, Y); } });
    const l = g.map(q => { const p = new THREE.PlaneGeometry(.96, .15), u = p.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (q.spalte + u.getX(i)) / 6, (q.etage + u.getY(i)) / 10); return p.translate(0, .15, .136).applyMatrix4(zimmerMatrix(q.platz)); });
    schilder.add(new THREE.Mesh(mergeGeometries(l), new THREE.MeshBasicMaterial({ map: tex, transparent: true })));
  }

  // ---- guests in the windows: real monsters near the camera, the rest as eyes in the dark
  const MAX = handy ? 26 : 72, figuren = new Map(), fern2 = bau(); fern2(kug(.3, 10), '#3d2a5c', 0, .62, -.5, 0, 0, 0, V(1, 1.3, .8)); for (const s of [-1, 1]) fern2(kug(.085, 8), '#ffffff', s * .12, .78, -.28)(kug(.045, 6), '#1c1622', s * .12, .78, -.2);
  const rest = gaeste.length > MAX ? viele(fern2.fertig(), hell, gaeste.map(g => [V(), [0, 0, 0], 0])) : null; if (rest) { gaeste.forEach((g, i) => rest.setMatrixAt(i, zimmerMatrix(g.platz))); rest.castShadow = false; rest.frustumCulled = false; }
  const mitte = gaeste.map(g => V(0, .9, 0).applyMatrix4(zimmerMatrix(g.platz)));
  const figurAn = i => { const g = gaeste[i], m = baueMonster(monsterVon(g.name, g.code)), q = new THREE.Group(), s = Math.min(.74, 1.3 / m.userData.hoehe); zimmerMatrix(g.platz).decompose(q.position, q.quaternion, q.scale); m.userData.mass *= s; m.position.set(0, .05, -.5); q.add(m); q.userData = { m, i }; m.traverse(x => { if (x.isMesh) x.castShadow = false; }); welt.add(q); figuren.set(i, q); };
  const weg2 = i => { const q = figuren.get(i); welt.remove(q); q.traverse(x => x.geometry?.dispose()); figuren.delete(i); };
  let soll = [], naechste = 0;
  const waehlen = k => { soll = gaeste.length <= MAX ? gaeste.map((_, i) => i) : mitte.map((p, i) => [p.distanceToSquared(k.position), i]).sort((a, b) => a[0] - b[0]).slice(0, MAX).map(x => x[1]); if (rest) { const s = new Set(soll); for (const i of [...figuren.keys()]) if (!s.has(i)) { weg2(i); rest.setMatrixAt(i, zimmerMatrix(gaeste[i].platz)); } rest.instanceMatrix.needsUpdate = true; } };

  // ---- life in the garden: the page at the door and a few guests on their round
  const spazierer = [], zottel = baueMonster(ZOTTEL, { fein: !handy }); zottel.position.set(-2.1, .0, T / 2 + 2.5); zottel.rotation.y = .25; zottel.name = 'zottel'; welt.add(zottel);
  const koffer = bau(); for (const [x, y, z, c, r] of [[-3.5, 0, 5.3, '#a3262a', .2], [-3.45, .52, 5.3, '#2d5da8', -.15], [-4.3, 0, 5.1, '#4f8a3a', .4]]) koffer(box(.9, .5, .34), c, x, y + .27, z, 0, r)(box(.07, .52, .36), '#4a2c1a', x - .25, y + .27, z, 0, r)(box(.07, .52, .36), '#4a2c1a', x + .25, y + .27, z, 0, r)(box(.26, .08, .08), '#e0aa35', x, y + .56, z, 0, r); netz(koffer.fertig());
  const runde = [V(0, 0, 8), V(-4, 0, 9.3), V(-9.5, 0, 7), V(-11, 0, 13), V(-5, 0, 16.5), V(1.5, 0, 18), V(7, 0, 15.5), V(8.6, 0, 11), V(5, 0, 7.8)], bahn = new THREE.CatmullRomCurve3(runde, true), laenge = bahn.getLength();
  gaeste.slice(0, handy ? 4 : 9).forEach((g, i, a) => { const m = baueMonster(monsterVon(g.name, g.code)); m.userData.mass *= .78; welt.add(m); spazierer.push({ m, g, s: i / a.length, v: .55 + (i % 3) * .12, pause: 0 }); });

  const zeiger = new THREE.Mesh(new THREE.TorusGeometry(.78, .05, 8, 40), new THREE.MeshBasicMaterial({ color: '#ffe27a' })); zeiger.visible = false; welt.add(zeiger);
  let takte = 0;
  return {
    gruppe: welt, hoch, breite, haeuser, weit: rand, spazierer, zottel,
    zeige(platz) { if (platz == null) { zeiger.visible = false; return null; } const m = zimmerMatrix(platz); zeiger.position.copy(V(0, .9, .22).applyMatrix4(m)); zeiger.visible = true; return zeiger.position.clone(); },
    ruelps: orte.ruelps,
    takt(t, kamera, dt = .016) {
      if (takte++ % 45 === 0) waehlen(kamera); for (let n = 0; n < 2 && naechste <= soll.length; n++) { const i = soll.find(x => !figuren.has(x)); if (i === undefined) break; figurAn(i); if (rest) { rest.setMatrixAt(i, new M4().makeScale(0, 0, 0)); rest.instanceMatrix.needsUpdate = true; } }
      for (const [i, q] of figuren) { belebe(q.userData.m, t, { seed: i }); q.userData.m.position.x = Math.sin(t * .5 + i * 2.4) * .12; q.userData.m.rotation.y = Math.sin(t * .6 + i) * .3; }
      for (const s of spazierer) { const p = bahn.getPointAt(s.s % 1), r = bahn.getTangentAt(s.s % 1), halt = Math.sin(t * .35 + s.v * 40) > .55; if (!halt) s.s += s.v * dt / laenge; s.m.position.set(p.x, wiese(p.x, p.z), p.z); const ziel = halt ? 0 : Math.atan2(r.x, r.z), w = s.m.rotation.y; s.m.rotation.y = w + Math.atan2(Math.sin(ziel - w), Math.cos(ziel - w)) * .08; belebe(s.m, t, { seed: s.v * 50, tanz: halt ? 0 : .32, winkt: halt }); }
      orte.takt(t); belebe(zottel, t, { seed: 3 }); tent.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.7 - i * .5) * .17 + .08; g.rotation.x = Math.sin(t * 1.1 - i * .35) * .1 + .09; });
      for (const b of blasen) { const q = (t * .35 + b.userData.s) % 1; b.position.set(b.userData.x, -.25 + q * .55, b.userData.z); b.scale.setScalar(Math.sin(Math.min(1, q * 1.15) * Math.PI) * 1.1 + .01); }
      for (const w of wolken) { w.position.x += w.userData.v * dt; if (w.position.x > fern) w.position.x = -fern; }
      for (const f of fledern) { const u = f.userData, a = t * u.v + u.s; f.position.set(Math.cos(a) * u.r, u.h + Math.sin(t * .9 + u.s) * .8, Math.sin(a) * u.r * .6 + 3); f.rotation.y = -a; const w = Math.sin(t * 12 + u.s) * .7; f.children[1].rotation.y = w; f.children[2].rotation.y = -w; }
      if (zeiger.visible) zeiger.scale.setScalar(1 + Math.sin(t * 5) * .05);
    },
    // what lies under the pointer
    treffer(strahl) {
      const ziel = [S.wand.m, S.kasten?.m, S.laden?.m, S.rahmen.m, ...welt.children.filter(x => x.name && !x.isInstancedMesh)].filter(Boolean), t = strahl.intersectObjects([...ziel, ...spazierer.map(s => s.m)], true)[0]; if (!t) return null;
      let o = t.object; if (o.isInstancedMesh && o.parent === welt) { const m = new M4(); o.getMatrixAt(t.instanceId, m); const p = V().setFromMatrixPosition(m); let bei = null, q = .3; for (const g of gaeste) { const e = V().setFromMatrixPosition(zimmerMatrix(g.platz)).distanceTo(p); if (e < q) { q = e; bei = g; } } if (bei) return { gast: bei }; return V().setFromMatrixPosition(zimmerMatrix(DREIZEHN)).distanceTo(p) < .3 ? { ort: 'dreizehn' } : { ort: 'frei' }; }
      while (o.parent && o.parent !== welt) o = o.parent; const s = spazierer.find(x => x.m === o); return s ? { gast: s.g } : o.name && o.name !== 'boden' ? { ort: o.name } : null;
    },
  };
}
export function licht(szene, renderer, { handy = false, weit = 34 } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); for (const [a, f] of [[0, '#2a1560'], [.35, '#5b35a6'], [.62, '#9a63c8'], [.8, '#d08cc4'], [1, '#e6a8b4']]) g.addColorStop(a, f); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; szene.background = t; szene.fog = new THREE.Fog('#a070c4', weit + 30 + Math.max(0, weit - 62) * 3, weit + 190 + Math.max(0, weit - 62) * 3);
  szene.add(new THREE.HemisphereLight('#d9ccff', '#6a5480', 1.75)); const s = new THREE.DirectionalLight('#ffe6c4', 2.7); s.position.set(16, 30, 30); s.castShadow = true; s.shadow.mapSize.setScalar(handy ? 1024 : 3072); const q = Math.min(60, weit - 14); Object.assign(s.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 140 }); s.shadow.bias = -.0005; s.shadow.normalBias = .035; szene.add(s); const p = new THREE.PointLight('#ffb050', 26, 13, 1.7); p.position.set(0, 2, T / 2 + 2.2); szene.add(p); return s;
}
