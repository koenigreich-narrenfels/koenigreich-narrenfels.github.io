// The places around the hotel: Blubbersumpf with its dweller, Vulkan Rülps and the Pilzwald.
// Every place has one fixed spot for all growth stages. New houses only ever stand behind the hotel (z < 3), so the places lie in front of it.
//   const o = baueOrte({ welt, wiese, weg, handy }); each frame: o.takt(t)
import * as THREE from 'three';
import { bau, box, zyl, kug, glimmer, tafel } from './hotelwelt.mjs';

export const SUMPF = { x: 29, z: 28 }, VULKAN = { x: -31, z: 31, r: 11.5 }, WALD = [{ x: -22, z: 58, a: 17, b: 11 }, { x: 21, z: 59, a: 9, b: 9 }];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), glatt = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const zufall = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; };   // own generator: the garden keeps its random numbers and so its look
const still = o => { o.raycast = () => {}; return o; };   // glows must not catch clicks

// ---- ground: shape, colour and free areas, used by hotelwelt.mjs
const ufer = (x, z) => { const w = Math.atan2(z - SUMPF.z, x - SUMPF.x); return 11.5 + 1.2 * Math.sin(3 * w) + .8 * Math.cos(5 * w) + 6 * Math.exp(-(((w + 2.34) / .25) ** 2)); };   // the bulge joins the old pond
const zumSumpf = (x, z) => Math.hypot(x - SUMPF.x, z - SUMPF.z), zumVulkan = (x, z) => Math.hypot(x - VULKAN.x, z - VULKAN.z), imWald = (x, z) => Math.min(...WALD.map(w => Math.hypot((x - w.x) / w.a, (z - w.z) / w.b)));
export const eben = (x, z) => glatt((24 - zumSumpf(x, z)) / 6);   // the hill of the later houses must not run into the swamp
export const senke = (x, z) => .55 * glatt((ufer(x, z) + .8 - zumSumpf(x, z)) / 3);
export const besetzt = (x, z) => zumSumpf(x, z) < ufer(x, z) + .4 || zumVulkan(x, z) < VULKAN.r;
const SCHLAMM = new THREE.Color('#39482c'), ASCHE = new THREE.Color('#4b3d4c'), MOOS = new THREE.Color('#3c6a58');
export const faerbe = (x, z, c) => c.lerp(SCHLAMM, .85 * glatt((ufer(x, z) + 4 - zumSumpf(x, z)) / 4)).lerp(ASCHE, .85 * glatt((VULKAN.r + 6 - zumVulkan(x, z)) / 7)).lerp(MOOS, .7 * glatt((1.35 - imWald(x, z)) / .5));

// ---- swamp water: dark brown broth, drifting algae in two greens, wet shine. One material for the swamp and the old pond; uferNah 1 = at the shore
export const brueheZeit = { value: 0 };
export function bruehe() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .1, metalness: .05 });
  m.onBeforeCompile = s => { s.uniforms.uZeit = brueheZeit;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float uferNah; varying float vRand; varying vec2 vOrt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRand = uferNah; vOrt = (modelMatrix * vec4(position, 1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uZeit; varying float vRand; varying vec2 vOrt; float sAlge, sHoehe;
float sH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(sH(i), sH(i + vec2(1., 0.)), f.x), mix(sH(i + vec2(0., 1.)), sH(i + vec2(1.)), f.x), f.y); }
float sF(vec2 p) { return sN(p) * .55 + sN(p * 2.1 + 7.) * .3 + sN(p * 4.3 + 3.) * .15; }
float sW(vec2 p) { vec2 w = vec2(sF(p * .16 + uZeit * .02), sF(p * .16 + 9. - uZeit * .017)) * 5.; return sF(p * .3 + w); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
sHoehe = sW(vOrt); float sLinse = smoothstep(.56, .74, sN(vOrt * 7.) * .6 + sN(vOrt * 15.) * .4 + (sHoehe - .54) * 1.6); sAlge = max(smoothstep(.57, .6, sHoehe), sLinse * smoothstep(.44, .56, sHoehe));
vec3 sB = mix(vec3(.05, .045, .016), vec3(.15, .105, .035), smoothstep(.25, .58, sHoehe)), sG = mix(vec3(.13, .24, .035), vec3(.34, .5, .08), sN(vOrt * 5.) * .6 + smoothstep(.57, .75, sHoehe) * .5);
diffuseColor.rgb = mix(sB, sG, sAlge); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .075, .03), smoothstep(.72, 1., vRand) * .85);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.1, .55, sAlge);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float e = .12, h0 = sHoehe; vec2 d = vec2(sW(vOrt + vec2(e, 0.)) - h0, sW(vOrt + vec2(0., e)) - h0) / e; vec2 k = vec2(cos(vOrt.x * 1.7 + uZeit * 1.1 + sin(vOrt.y)), cos(vOrt.y * 1.9 - uZeit * .9 + sin(vOrt.x * .8))) * .05 * (1. - sAlge); normal = normalize(normal + (viewMatrix * vec4(-d.x * .9 + k.x, 0., -d.y * .9 + k.y, 0.)).xyz); }`);
  };
  return m;
}
// flat round sheet whose edge follows radius(angle)
export function lache(radius, n = 96, ringe = 10) {
  const p = [0, 0, 0], e = [0], i = []; for (let r = 1; r <= ringe; r++) for (let k = 0; k < n; k++) { const w = k / n * 6.28319, q = radius(w) * r / ringe; p.push(Math.cos(w) * q, 0, Math.sin(w) * q); e.push(r / ringe); }
  for (let k = 0; k < n; k++) { i.push(0, 1 + (k + 1) % n, 1 + k); for (let r = 0; r < ringe - 1; r++) { const a = 1 + r * n + k, b = 1 + r * n + (k + 1) % n; i.push(a, b, a + n, b, b + n, a + n); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uferNah', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(i); g.computeVertexNormals(); return g;
}
const NASS = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, metalness: .05 });   // wet mud: smooth and shiny, not flat shaded

export function baueOrte({ welt, wiese, weg, handy = false }) {
  const rnd = zufall(4711), matt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true }), hell = new THREE.MeshBasicMaterial({ vertexColors: true });
  const ort = (name, x, z, y = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); welt.add(g); return g; };
  const netz = (g, mat, ziel, schatten = true) => { const m = new THREE.Mesh(g, mat); m.castShadow = schatten; m.receiveShadow = mat !== hell; ziel.add(m); return m; };
  const viele = (g, mat, l, ziel, schatten = true) => { const m = new THREE.InstancedMesh(g, mat, l.length), o = new THREE.Object3D(); l.forEach(([p, r, s, c], i) => { o.position.copy(p); o.rotation.set(...r); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.copy(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, new THREE.Color(c)); }); m.castShadow = schatten; m.receiveShadow = mat !== hell; ziel.add(m); return m; };
  const schild = (text, x, z, dreh, ziel, b = 2.9, h = .8) => { const g = new THREE.Group(), q = bau(); g.position.set(x, wiese(x + ziel.position.x, z + ziel.position.z) - ziel.position.y, z); g.rotation.y = dreh; const t = tafel(text, { b, h, px: 160 }); t.position.y = 1.6; g.add(t); q(zyl(.07, .09, 1.7, 6), '#6b4026', -b * .32, .7, -.05)(zyl(.07, .09, 1.7, 6), '#6b4026', b * .32, .7, -.05); netz(q.fertig(), matt, g); ziel.add(g); };

  // ---- Blubbersumpf
  const sumpf = ort('sumpf', SUMPF.x, SUMPF.z), S = (x, z) => [x - SUMPF.x, z - SUMPF.z];
  const rad = w => ufer(SUMPF.x + Math.cos(w), SUMPF.z + Math.sin(w));
  netz(lache(w => rad(w) + .6), bruehe(), sumpf, false).position.y = -.165;
  { // the bank: a fat lumpy ring of wet mud around the water; open where the old pond joins and under the jetty
    const n = handy ? 110 : 220, Q = [-.9, -.35, .2, .8, 1.5, 2.3], Y = [-.5, -.04, .3, .34, .16, -.12], p = [], c = [], i = [], dunkel = new THREE.Color('#2f1d0e'), hellb = new THREE.Color('#6d4826');
    for (let k = 0; k < n; k++) { const w = k / n * 6.28319, auf = glatt((Math.abs(Math.atan2(Math.sin(w + 2.34), Math.cos(w + 2.34))) - .3) / .22), beule = .5 + .5 * Math.sin(w * 23 + Math.sin(w * 7) * 2) * Math.cos(w * 11), steg = Math.abs(w - 1.53) < .16 ? .35 : 1;
      Q.forEach((q, j) => { const r = rad(w) + q * (.8 + beule * .45), x = Math.cos(w) * r, z = Math.sin(w) * r, h = Y[j] * (.55 + beule * .8) * steg * (Y[j] > 0 ? auf : 1); p.push(x, (j < 2 ? -.12 : Math.max(-.12, wiese(x + SUMPF.x, z + SUMPF.z))) + h - (1 - auf) * .4, z); const f = dunkel.clone().lerp(hellb, j < 2 ? 0 : .25 + .6 * beule * (j < 5 ? 1 : .4)); c.push(f.r, f.g, f.b); }); }
    for (let k = 0; k < n; k++) for (let j = 0; j < 5; j++) { const a = k * 6 + j, b = ((k + 1) % n) * 6 + j; i.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(i); g.computeVertexNormals(); const m = netz(g, Object.assign(NASS(), { side: THREE.DoubleSide }), sumpf); m.castShadow = false; }
  { // humps of mud with moss on top, two rotten logs
    const q = bau(), h = bau(); for (const [x, z, s] of [[5.6, -5.4, 1.25], [-8.2, -2.4, 1], [6.9, 3.2, .9], [3.6, -8.4, .8], [-5.2, 7.6, 1.1], [-.6, -6.9, .7], [8.6, -1.4, .7]]) {
      q(new THREE.SphereGeometry(1, 20, 12), '#4b2f17', x, -.3, z, 0, x, 0, V(1.5 * s, .62 * s, 1.15 * s))(new THREE.SphereGeometry(.6, 16, 10), '#5b3a1d', x + 1.1 * s, -.3, z + .35 * s, 0, 0, 0, V(s, .6 * s, s)); h(new THREE.SphereGeometry(.8, 9, 5, 0, 6.3, 0, 1.1), '#6f9a35', x - .15 * s, -.3 + .1 * s, z, 0, x * 2, 0, V(1.25 * s, .68 * s, .95 * s)); }
    netz(q.fertig(), NASS(), sumpf); for (const [x, z, d, l] of [[-6.4, 3.9, .7, 3.6], [4.4, 6.6, -.5, 2.8]]) { h(zyl(.3, .36, l, 9), '#5a3c28', x, .0, z, 0, d, Math.PI / 2 - .1)(zyl(.2, .2, .03, 9), '#b08a5a', x - Math.cos(d) * l * .5, .1, z + Math.sin(d) * l * .5, 0, d, Math.PI / 2 - .1)(new THREE.SphereGeometry(.3, 7, 4, 0, 6.3, 0, 1.3), '#7fae3c', x, .18, z, 0, d, 0, V(2.2, .8, 1)); } netz(h.fertig(), matt, sumpf); }
  { const q = bau(), licht = bau(); for (let i = 0; i < 19; i++) q(box(1.7 + (i * 7 % 3) * .12, .09, .5), ['#8a6238', '#7a5430', '#966c40'][i % 3], .5 + Math.sin(i * 2.3) * .05, .42, 12.2 - i * .58, 0, Math.sin(i * 1.7) * .05, Math.sin(i * 3.1) * .025);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) q(zyl(.09, .11, 1.5, 6), '#5a3a22', .5 + s * .86, .05, 11.8 - i * 2.55, 0, 0, s * .04);
    q(zyl(.06, .08, 2.3, 6), '#2d2438', 1.36, 1.3, 1.6)(box(.6, .05, .05), '#2d2438', 1.12, 2.4, 1.6); licht(zyl(.17, .12, .34, 6), '#ffd873', .88, 2.16, 1.6);
    // what Bolzen and Zottel left on the jetty: fishing rod and picnic basket
    q(zyl(.02, .035, 3.1, 5), '#b98a4a', -.1, 1.35, 1.1, -.85, 0, .25)(box(.62, .34, .44), '#b07a3c', .95, .64, 4.2, 0, .3)(box(.66, .06, .48), '#8a5a28', .95, .83, 4.2, 0, .3)(new THREE.TorusGeometry(.26, .03, 5, 10, Math.PI), '#8a5a28', .95, .84, 4.2, 0, .3);
    // the collection of the dweller on its own little island: shoes, a letter, a key
    q(new THREE.SphereGeometry(1.5, 9, 5, 0, 6.3, 0, 1.3), '#4a5a34', -7, -.5, 2.6, 0, 0, 0, V(1, .55, .8)); for (const [x, z, c, r] of [[-7.5, 2.9, '#a3262a', .3], [-7.05, 3.1, '#a3262a', -.1], [-6.6, 2.2, '#3a5aa8', 1.4]]) q(box(.24, .16, .5), c, x, .36, z, 0, r)(box(.24, .2, .2), c, x - Math.sin(r) * .15, .5, z - Math.cos(r) * .15, 0, r);
    q(box(.5, .04, .34), '#fff2d8', -7.3, .36, 2.1, .1, .5)(new THREE.TorusGeometry(.13, .035, 5, 10), '#e0aa35', -6.3, .42, 3)(box(.05, .36, .05), '#e0aa35', -6.3, .2, 3);
    // bare trees on the far shore
    for (const [x, z, s, a] of [[10.5, -9, 1.2, .4], [-4, -13.4, 1, 2.1], [14.2, 2, 1.35, 4], [-12.5, 9.5, 1.05, 5.2]]) { const y = wiese(x + SUMPF.x, z + SUMPF.z); let p = V(x, y - .2, z), k = 0; for (let i = 0; i < 5; i++) { const n = p.clone().add(V(Math.sin(a + i * 1.3) * .55 * s, 1.15 * s, Math.cos(a + i * 1.3) * .55 * s)), m = p.clone().lerp(n, .5), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n.clone().sub(p).normalize())); q(zyl((.2 - i * .035) * s, (.25 - i * .035) * s, 1.38 * s, 6), '#4a3550', m.x, m.y, m.z, e.x, e.y, e.z); if (i > 1) for (const u of [-1, 1]) { const w = a + i * 2.1 + u * 1.4; q(new THREE.ConeGeometry(.08 * s, 1.7 * s, 5), '#5c3f62', n.x + Math.sin(w) * .7 * s, n.y + .2 * s, n.z + Math.cos(w) * .7 * s, Math.cos(w) * 1.2, 0, -Math.sin(w) * 1.2); } p = n; } }
    netz(q.fertig(), matt, sumpf); netz(licht.fertig(), hell, sumpf, false); sumpf.add(still(glimmer(V(.88, 2.16, 1.6), '#ffb84a', 3, .55))); schild('Blubbersumpf\nbitte nicht füttern', 3.4, 13.4, .1, sumpf); }
  { const halm = bau(); for (let i = 0; i < 4; i++) halm(new THREE.ConeGeometry(.05, 1.3 + i * .22, 4), i % 2 ? '#6a9a4a' : '#4f7f3c', Math.sin(i * 1.9) * .16, .65, Math.cos(i * 1.9) * .16, Math.cos(i * 1.9) * .12, 0, -Math.sin(i * 1.9) * .12); halm(zyl(.075, .075, .36, 6), '#7a4a2a', .02, 1.5, 0)(zyl(.02, .02, 1.5, 4), '#6a9a4a', .02, .75, 0);
    const rohr = [], blatt = []; for (let i = 0; i < (handy ? 60 : 130); i++) { const w = rnd() * 6.283, x = Math.cos(w), z = Math.sin(w), r = ufer(SUMPF.x + x, SUMPF.z + z) + (rnd() - .6) * 1.6; if (Math.abs(x * r - .5) < 2 && z > 0 || Math.abs(w - 3.94) < .35) continue; rohr.push([V(x * r, -.2, z * r), [0, rnd() * 6, 0], .9 + rnd() * .9]); }   // free: the jetty and the way to the old pond
    for (let i = 0; i < (handy ? 14 : 26); i++) { const w = rnd() * 6.283, r = 2.5 + rnd() * 7.5, x = Math.cos(w) * r, z = Math.sin(w) * r; if (Math.abs(x - .5) < 1.7 && z > 0 || Math.hypot(x + 3.5, z + 3) < 2.4) continue; blatt.push([V(x, -.12, z), [0, rnd() * 6, 0], .5 + rnd() * .65, ['#4f9a4a', '#6ab05a', '#3f8048'][i % 3]]); }
    viele(halm.fertig(), matt, rohr, sumpf, false); viele(new THREE.CylinderGeometry(1, 1, .05, 10, 1, false, .3, 5.7), new THREE.MeshStandardMaterial({ roughness: .7, flatShading: true }), blatt, sumpf, false); }
  const blasenOrte = Array.from({ length: handy ? 8 : 16 }, () => { const w = rnd() * 6.283, r = 2 + rnd() * 7; return [Math.cos(w) * r - 1, Math.sin(w) * r - 1.5, rnd() * 9]; }), blasen = viele(kug(.5, 18), new THREE.MeshStandardMaterial({ color: '#8a9a3c', transparent: true, opacity: .82, roughness: .06 }), blasenOrte.map(() => [V(), [0, 0, 0], 0]), sumpf, false); blasen.frustumCulled = false;
  const ringe = viele(new THREE.TorusGeometry(1, .07, 6, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8f9a48', roughness: .12 }), blasenOrte.map(() => [V(), [0, 0, 0], 0]), sumpf, false); ringe.frustumCulled = false;

  // its dweller: never fully seen, two eyes and one arm with six fingers
  const tier = new THREE.Group(), lider = []; tier.position.set(-3.5, 0, -3); tier.rotation.y = .35; sumpf.add(tier);
  { const q = bau(); q(new THREE.SphereGeometry(1.25, 12, 6, 0, 6.3, 0, 1.2), '#2f6a4a', 0, -.95, 0, 0, 0, 0, V(1.15, 1, .9)); for (const s of [-1, 1]) q(zyl(.2, .3, .7, 8), '#2f6a4a', s * .55, .1, .1, 0, 0, -s * .12); q(new THREE.CylinderGeometry(.5, .5, .05, 9, 1, false, .4, 5.5), '#5fae52', .1, .36, -.35, .15)(new THREE.ConeGeometry(.14, .22, 5), '#f08ac0', .2, .48, -.35); netz(q.fertig(), matt, tier);
    const a = bau(); for (const s of [-1, 1]) a(kug(.37, 12), '#fff6b0', s * .6, .55, .12)(kug(.17, 9), '#1c2a1e', s * .56, .55, .38); netz(a.fertig(), hell, tier, false); const lid = new THREE.MeshStandardMaterial({ color: '#3a7f58', flatShading: true }); for (const s of [-1, 1]) { const l = netz(new THREE.SphereGeometry(.42, 10, 5, 0, 6.3, 0, 1.45), lid, tier, false); l.position.set(s * .6, .55, .12); lider.push(l); } const s = still(glimmer(V(0, .55, .5), '#f4ff9a', 3.6, .3)); s.material.depthTest = false; tier.add(s); }
  const arm = new THREE.Group(), ball = new THREE.Group(); arm.position.set(-1.3, 0, -1.6); ball.position.copy(arm.position); sumpf.add(arm, ball);
  { const k = new THREE.CatmullRomCurve3([V(-1.5, -2.2, -.9), V(-1.45, .6, -.85), V(-.9, 1.75, -.5), V(-.1, 1.35, 0)]), q = bau(); q(new THREE.TubeGeometry(k, 14, .17, 7), '#3a7f58')(kug(.27, 9), '#3a7f58', -.05, 1.22, 0); for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283; q(new THREE.CapsuleGeometry(.065, .42, 2, 6), '#46936a', Math.sin(w) * .36, .92, Math.cos(w) * .36, -Math.cos(w) * .45, 0, Math.sin(w) * .45); } netz(q.fertig(), matt, arm);
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f5f3ee'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#2a2438'; for (let i = 0; i < 6; i++) for (const y of [44, 212]) { x.beginPath(); for (let j = 0; j < 5; j++) x.lineTo(43 + i * 85 + Math.sin(j * 1.257) * 20, y - Math.cos(j * 1.257) * 20); x.fill(); } x.textAlign = 'center'; x.font = '800 27px Georgia, serif'; for (const u of [128, 384]) { x.fillText('EIGENTUM', u, 122); x.fillText('TOKMOND', u, 152); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = netz(new THREE.SphereGeometry(.5, 18, 12), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), ball); m.rotation.y = -1.2; }

  // ---- Vulkan Rülps: burps, never erupts
  const vulkan = ort('vulkan', VULKAN.x, VULKAN.z, wiese(VULKAN.x, VULKAN.z)), berg = new THREE.Group(); vulkan.add(berg);
  { const N = 16, R = [[11.8, -.6], [9, 2.3], [6.9, 5.2], [5.2, 8.4], [3.9, 11.4], [3.4, 11.9], [2.5, 10.3]], farben = ['#54425a', '#614a62', '#6d5068', '#7a566a', '#8a5f68', '#4a2c3a'], ecke = (i, j) => { const w = (j % N + (i % 2) * .5) / N * 6.283, v = 1 + Math.sin((j % N) * 2.7 + i * 1.9) * .07; return V(Math.sin(w) * R[i][0] * v, R[i][1] + (i > 2 && i < 6 ? Math.sin((j % N) * 1.9) * .45 : 0), Math.cos(w) * R[i][0] * v); }, p = [], f = [], rinne = [3, 4, 10, 14];
    for (let i = 0; i < 6; i++) for (let j = 0; j < N; j++) { const a = ecke(i, j), b = ecke(i, j + 1), c = ecke(i + 1, j), d = ecke(i + 1, j + 1), lava = rinne.includes(j) && i > 5 - 1 - (j % 3) && i < 5; for (const e of i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]) { const k = new THREE.Color(lava ? '#ff7a2c' : farben[i]); if (!lava) k.offsetHSL(0, 0, Math.sin(j * 3.3 + i) * .018); for (const u of e) { p.push(u.x, u.y, u.z); f.push(k.r, k.g, k.b); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3)); g.computeVertexNormals(); netz(g, matt, berg); const glut = bau(); glut(zyl(2.9, 2.9, .1, 14), '#ff8a30', 0, 10.9, 0)(zyl(1.6, 1.6, .1, 9), '#ffd05a', .2, 10.97, .1); netz(glut.fertig(), hell, berg, false); berg.add(still(glimmer(V(0, 12.2, 0), '#ff7a30', 13, .5))); }
  { const q = bau(), g = new THREE.Group(); g.rotation.y = .95; berg.add(g); for (const s of [-1, 1]) q(kug(.95, 12), '#fff3d6', s * 1.45, 7.6, 5.15)(kug(.42, 9), '#2a1838', s * 1.35, 7.35, 5.95)(new THREE.SphereGeometry(1.03, 12, 6, 0, 6.3, 0, 1.5), '#5d4560', s * 1.45, 7.62, 5.15, .25, 0, 0)(kug(.6, 9), '#d0647a', s * 2.7, 5.95, 6.05, 0, 0, 0, V(1, .7, .5)); q(new THREE.TorusGeometry(1.15, .17, 6, 14, Math.PI), '#2a1838', 0, 5.9, 6.45, -.4, 0, Math.PI); netz(q.fertig(), matt, g); schild('Vulkan Rülps\nspuckt nicht, rülpst nur', 9.5, 10.5, .45, vulkan, 3.3); }
  const ring = netz(new THREE.TorusGeometry(1.5, .42, 7, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d9c4ea', transparent: true, opacity: 0 }), vulkan, false), rauch = viele(kug(1, 8), new THREE.MeshBasicMaterial({ color: '#bfa6d8', transparent: true, opacity: .55 }), Array.from({ length: 6 }, () => [V(), [0, 0, 0], 0]), vulkan, false); still(rauch); still(ring); rauch.frustumCulled = false;

  // ---- Pilzwald: mushrooms as tall as houses, left and right of the way
  const wald = ort('pilzwald', 0, 0);
  { const stiel = bau(), kopf = bau(), punkte = bau(); stiel(zyl(.07, .125, .8, 8), '#f0dfc4', 0, .38, 0)(zyl(.16, .11, .05, 8), '#dcc4a6', 0, .56, 0); kopf(new THREE.SphereGeometry(.4, 11, 5, 0, 6.3, 0, 1.57), '#ffffff', 0, .7, 0, 0, 0, 0, V(1, .78, 1)); punkte(new THREE.CylinderGeometry(.39, .12, .07, 11, 1, true), '#ffe0b0', 0, .67, 0);
    for (let i = 0; i < 8; i++) { const w = i * 2.4, h = .25 + (i * 5 % 8) * .13, r = .4 * Math.cos(h); punkte(new THREE.IcosahedronGeometry(.045 + (i % 3) * .012, 0), '#fff0cc', Math.sin(w) * r, .7 + .4 * .78 * Math.sin(h), Math.cos(w) * r, 0, w, 0, V(1, 1, .6)); }
    const l = [], farben = ['#c23c50', '#8a4cc0', '#2c9a94', '#dd8236', '#cc569a'], klein = handy ? 30 : 70; WALD.forEach((w, n) => { const ziel = l.length + (n ? (handy ? 6 : 9) : (handy ? 16 : 24)); for (let i = 0; i < 900 && l.length < ziel; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = w.x + Math.cos(a) * r * w.a, z = w.z + Math.sin(a) * r * w.b, h = 4.8 + rnd() * 5.4; if (Math.abs(x - weg(z)) < 8 + h * .25 || l.some(([p, , s]) => Math.hypot(p.x - x, p.z - z) < (s + h) * .29)) continue; l.push([V(x, wiese(x, z) - .1, z), [(rnd() - .5) * .12, rnd() * 6, (rnd() - .5) * .12], h, farben[Math.floor(rnd() * 5)]]); } });
    for (let i = 0; i < klein; i++) { const w = WALD[i % 3 ? 0 : 1], a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.15, x = w.x + Math.cos(a) * r * w.a, z = w.z + Math.sin(a) * r * w.b, h = .6 + rnd() ** 2 * 2; if (Math.abs(x - weg(z)) < 3 || besetzt(x, z)) continue; l.push([V(x, wiese(x, z) - .05, z), [(rnd() - .5) * .3, rnd() * 6, (rnd() - .5) * .3], h, farben[Math.floor(rnd() * 5)]]); }
    viele(stiel.fertig(), matt, l.map(([p, r, s]) => [p, r, s]), wald); viele(kopf.fertig(), matt, l, wald); viele(punkte.fertig(), hell, l.map(([p, r, s]) => [p, r, s]), wald, false); schild('Pilzwald\nDach inklusive', weg(50) - 4.2, 50, .3, wald, 2.6);
    const steine = []; for (let z = 46; z < 74; z += .5) for (let i = -2; i <= 2; i++) steine.push([V(weg(z) + i * .5 + (rnd() - .5) * .16, wiese(weg(z), z) + .035, z), [0, rnd() * 6, 0], V(.33, .09, .27), ['#b6a8cc', '#9f90bb', '#c6bad8', '#8d80a8'][Math.floor(rnd() * 4)]]);   // the way goes on, plus two side ways
    for (const [a, b, n] of [[V(weg(40), 0, 40), V(29.4, 0, 41.2), 40], [V(weg(37), 0, 37), V(-18.5, 0, 38.5), 32]]) for (let i = 0; i <= n; i++) for (const s of [-.45, .1, .6]) { const p = a.clone().lerp(b, i / n); p.x += (rnd() - .5) * .2; p.z += s + Math.sin(i / n * 3.14) * 1.6; p.y = wiese(p.x, p.z) + .035; steine.push([p, [0, rnd() * 6, 0], V(.34, .09, .28), i % 2 ? '#9f90bb' : '#b6a8cc']); }
    viele(zyl(.85, 1, 1, 7), new THREE.MeshStandardMaterial({ roughness: .8 }), steine, welt, false); }

  const o = new THREE.Object3D();
  return {
    takt(t) {
      brueheZeit.value = t;
      blasenOrte.forEach(([x, z, s], i) => { const q = (t * .3 + s) % 1, dick = .7 + (i * 7 % 5) * .2, platz = q > .82; o.position.set(x, -.42 + Math.min(1, q / .7) * .34, z); o.scale.setScalar(platz ? .0001 : dick * (.25 + .75 * glatt(q / .7)) * (1 + .12 * glatt((q - .72) / .1))); o.updateMatrix(); blasen.setMatrixAt(i, o.matrix);   // swells up, bursts at .82
        const r = q > .82 ? (q - .82) / .36 : (q + .18) / .36; o.position.y = -.14; o.scale.setScalar(r < 1 ? dick * (.45 + r * 1.3) : .0001); o.scale.y *= Math.max(.01, 1 - r); o.updateMatrix(); ringe.setMatrixAt(i, o.matrix); }); blasen.instanceMatrix.needsUpdate = ringe.instanceMatrix.needsUpdate = true;
      // every 12 seconds the arm fetches the ball back; later it pops up again
      const a = t % 12, griff = glatt((a - 5) / 1.1) * (1 - glatt((a - 7.2) / 1.2)), weg2 = glatt((a - 7.2) / 1.2) * (1 - glatt((a - 10.6) / .5)); arm.position.y = -2.3 + griff * 1.75; arm.visible = griff > .01; ball.position.y = .02 + Math.sin(t * 1.6) * .06 - weg2 * 1.4; ball.rotation.z = Math.sin(t * .9) * .15;
      tier.position.y = -.12 + Math.sin(t * .8) * .07; tier.rotation.y = .35 + Math.sin(t * .4) * .25; const zu = Math.max(0, 1 - Math.abs(t % 4.3 - .15) / .15); for (const l of lider) l.rotation.x = -.75 + zu * 1.5;
      // a burp every 14 seconds, quiet smoke in between
      const b = t % 14, r = Math.min(1, b / 4.5); ring.position.y = 12.5 + r * 11; ring.scale.setScalar(1 + r * 1.9); ring.material.opacity = b < 4.5 ? .8 * (1 - r) : 0; ring.visible = b < 4.5; const druck = b > 13 ? glatt(b - 13) * .05 : b < .5 ? .05 - b * .2 : b < 1.2 ? -.05 * (1 - (b - .5) / .7) : 0; berg.scale.set(1 + druck, 1 - druck, 1 + druck);
      for (let i = 0; i < 6; i++) { const q = (t * .07 + i / 6) % 1; o.position.set(Math.sin(i * 2.2 + q * 2) * 1.2 + q * 3, 12 + q * 9, Math.cos(i * 1.7) * .9); o.scale.setScalar((.5 + q * 1.5) * Math.min(1, q * 6, (1 - q) * 3)); o.updateMatrix(); rauch.setMatrixAt(i, o.matrix); } rauch.instanceMatrix.needsUpdate = true;
    },
  };
}
