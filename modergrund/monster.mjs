// Builds a hotel monster from its look (monster-code.mjs). Everything sits on one body surface P(y, a), so every part fits every body.
//   const m = baueMonster(look, { fein: true }); scene.add(m); belebe(m, seconds, { seed, tanz })
// Feet at y = 0, face to +z, about 1.1 to 1.9 units high. fein = designer, film, room; otherwise coarse for the windows.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FARBEN, AUGENFARBEN, HORNFARBEN, STANDARD, farbwert } from './monster-code.mjs';

const V = (x, y, z) => new THREE.Vector3(x, y, z), HOCH = V(0, 1, 0), C = c => c instanceof THREE.Color ? c : new THREE.Color(c);
const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, t) => a + (b - a) * t, stufe = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// body: h = height, profile = [height 0..1, radius], face = height of the eyes, m(a, y) = radius factor around the axis
const KOERPER = {
  Kugel: { h: 1.15, p: [[0, 0], [.03, .24], [.14, .45], [.32, .58], [.5, .61], [.7, .54], [.87, .36], [.97, .15], [1, 0]], face: .62 },
  Birne: { h: 1.35, p: [[0, 0], [.02, .3], [.1, .5], [.26, .59], [.44, .52], [.6, .4], [.76, .36], [.9, .28], [.98, .12], [1, 0]], face: .73 },
  Bohne: { h: 1.55, p: [[0, 0], [.02, .2], [.09, .33], [.3, .39], [.6, .39], [.82, .35], [.94, .22], [.99, .09], [1, 0]], face: .74 },
  Tropfen: { h: 1.5, p: [[0, 0], [.02, .3], [.1, .5], [.28, .57], [.46, .48], [.64, .33], [.8, .2], [.92, .1], [1, 0]], face: .46 },
  Geist: { h: 1.5, p: [[0, .5], [.05, .5], [.2, .44], [.45, .41], [.7, .4], [.86, .32], [.96, .16], [1, 0]], face: .7, m: (a, y) => 1 + .13 * Math.cos(a * 7) * (1 - stufe(0, .35, y)) },
  Schleim: { h: 1.05, p: [[0, 0], [.005, .7], [.05, .76], [.12, .66], [.28, .56], [.5, .52], [.72, .44], [.9, .26], [.98, .1], [1, 0]], face: .6, m: (a, y) => 1 + .1 * Math.sin(a * 5 + 1) * (1 - stufe(0, .3, y)) },
  Klotz: { h: 1.35, p: [[0, 0], [.01, .36], [.05, .46], [.2, .49], [.8, .49], [.95, .45], [.995, .32], [1, 0]], face: .7, m: a => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return Math.min(1.22, (c ** 5 + s ** 5) ** -.2); } },
  Ei: { h: 1.4, p: [[0, 0], [.02, .22], [.12, .44], [.32, .53], [.52, .5], [.74, .39], [.9, .24], [.98, .1], [1, 0]], face: .62 },
  Riese: { h: 1.7, p: [[0, 0], [.01, .26], [.06, .38], [.3, .44], [.52, .56], [.66, .58], [.78, .46], [.9, .34], [.98, .15], [1, 0]], face: .78 },
  Pilz: { h: 1.45, p: [[0, 0], [.01, .25], [.06, .35], [.3, .36], [.52, .36], [.56, .5], [.6, .69], [.66, .71], [.78, .6], [.9, .37], [.98, .14], [1, 0]], face: .36 },
  Kürbis: { h: 1.1, p: [[0, 0], [.01, .3], [.1, .54], [.3, .66], [.5, .69], [.7, .62], [.88, .42], [.97, .2], [1, 0]], face: .6, m: a => .93 + .09 * Math.abs(Math.cos(a * 5)) ** .6 },
};

export function baueMonster(look, { fein = false } = {}) {
  const o = { ...STANDARD, ...look }, K = KOERPER[o.koerper] ?? KOERPER.Kugel, rnd = zufall(o.koerper.length * 97 + o.farbe.length * 13 + o.haut.length);
  const f1 = C(farbwert(FARBEN, o.farbe)), f2 = C(farbwert(FARBEN, o.farbe2)), fH = C(farbwert(HORNFARBEN, o.hornfarbe)), fHut = C(farbwert(FARBEN, o.hutfarbe)), fK = C(farbwert(FARBEN, o.kleidfarbe)), fA = C(farbwert(AUGENFARBEN, o.augenfarbe));
  const gold = C('#e0aa35'), weiss = C('#fbf8ee'), dunkel = C('#1c1622'), breit = { schmal: .84, rund: 1.14 }[o.statur] ?? 1, H = K.h * ({ schmal: 1.08, rund: .95 }[o.statur] ?? 1);
  const hell = (c, n) => { const x = c.clone(); return n > 0 ? x.lerp(weiss, n) : x.multiplyScalar(1 + n); };
  const bein = { schwebt: .22, Tentakel: .16, Entenfüße: .17, Hufe: .2 }[o.beine] ?? .15, steh = ['Geist', 'Schleim'].includes(o.koerper) && o.beine !== 'schwebt' ? 0 : bein;
  const kurve = new THREE.CatmullRomCurve3(K.p.map(([y, r]) => V(r, y, 0)), false, 'centripetal').getSpacedPoints(160);
  const radius = y => { y = Math.min(1, Math.max(0, y)); let i = 1; while (i < 160 && kurve[i].y < y) i++; const a = kurve[i - 1], b = kurve[i], t = b.y - a.y > 1e-6 ? (y - a.y) / (b.y - a.y) : 1; return Math.max(0, mix(a.x, b.x, Math.min(1, Math.max(0, t)))) * breit; };
  const P = (y, a, off = 0) => { const r = radius(y) * (K.m?.(a, y) ?? 1), p = V(Math.sin(a) * r, steh + y * H, Math.cos(a) * r); return off ? p.addScaledVector(N(y, a), off) : p; };
  const N = (y, a) => { const y0 = Math.max(.004, Math.min(.99, y)), t = P(Math.min(1, y0 + .012), a).sub(P(Math.max(0, y0 - .012), a)), q = P(y0, a + .03).sub(P(y0, a - .03)), n = q.cross(t); if (n.lengthSq() < 1e-12) return V(0, y > .5 ? 1 : -1, 0); n.normalize(); return n.x * Math.sin(a) + n.z * Math.cos(a) < 0 ? n.negate() : n; };

  // ---- collector: coloured pieces, merged into two meshes per moving part (matt and glossy)
  const neu = () => ({ matt: [], glanz: [], fell: [] }), leib = neu(), armL = neu(), armR = neu(), lid = neu();
  const farbig = (g, c) => { g = g.index ? g : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); c = C(c); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const rein = (ziel, art, g, c, m) => { if (m) g.applyMatrix4(m); if (c) farbig(g, c); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); ziel[art].push(g); return g; };
  const M = (p, s = 1, dir, up = HOCH) => { const q = dir ? new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()) : new THREE.Quaternion(); return new THREE.Matrix4().compose(p, q, typeof s === 'number' ? V(s, s, s) : s); };
  const S = fein ? 24 : 10, s2 = fein ? 16 : 7;
  const kugel = (ziel, art, p, s, c, dir, up) => rein(ziel, art, new THREE.SphereGeometry(1, S, s2), c, M(p, s, dir, up));
  const kappe = (ziel, art, p, r, dir, w, c) => rein(ziel, art, new THREE.SphereGeometry(r, S, fein ? 10 : 5, 0, Math.PI * 2, 0, w), c, M(p, 1, dir));
  const kegel = (ziel, art, p, r, h, dir, c, seg = fein ? 12 : 6) => rein(ziel, art, new THREE.ConeGeometry(r, h, seg, 1).translate(0, h / 2, 0), c, M(p, 1, dir));
  const walze = (ziel, art, p, r0, r1, h, c, dir, seg = fein ? 28 : 12) => rein(ziel, art, new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, h / 2, 0), c, M(p, 1, dir));
  const ring = (ziel, art, p, r, d, c, dir = V(0, 0, 1)) => rein(ziel, art, new THREE.TorusGeometry(r, d, fein ? 10 : 5, fein ? 32 : 14), c, M(p, 1, dir, V(0, 0, 1)));
  // tube with changing radius along points
  const schlauch = (ziel, art, pts, r, c, n = fein ? 20 : 8, rund = fein ? 12 : 6) => {
    const k = new THREE.CatmullRomCurve3(pts), fr = k.computeFrenetFrames(n), pos = [], nor = [], idx = [], R = typeof r === 'function' ? r : t => mix(r[0], r[1], t);
    for (let i = 0; i <= n; i++) { const p = k.getPointAt(i / n), q = R(i / n); for (let j = 0; j <= rund; j++) { const w = j / rund * Math.PI * 2, d = fr.normals[i].clone().multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[i], Math.sin(w)); pos.push(...p.clone().addScaledVector(d, q).toArray()); nor.push(...d.toArray()); if (i < n && j < rund) { const e = i * (rund + 1) + j; idx.push(e, e + 1, e + rund + 1, e + 1, e + rund + 2, e + rund + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); rein(ziel, art, g, c);
    kugel(ziel, art, pts.at(-1), R(1), c); return k;
  };
  // patch on the body: u 0..1 from angle a0 to a1, lower and upper edge as functions of u, off = height above the skin
  const flaeche = (ziel, art, a0, a1, unten, oben, off, c, nx = fein ? 30 : 10, ny = fein ? 10 : 4) => {
    const pos = [], col = [], idx = [], F = typeof c === 'function' ? c : null, c0 = F ? null : C(c);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const u = i / nx, v = j / ny, a = mix(a0, a1, u), y = mix(unten(u), oben(u), v), wulst = typeof off === 'function' ? off(u, v) : off; pos.push(...P(y, a, wulst).toArray()); const q = F ? F(u, v) : c0; col.push(q.r, q.g, q.b); if (i < nx && j < ny) { const e = i * (ny + 1) + j; idx.push(e, e + ny + 1, e + 1, e + 1, e + ny + 1, e + ny + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return rein(ziel, art, g, null);
  };
  const linie = (ziel, art, punkte, r, c) => schlauch(ziel, art, punkte, typeof r === 'number' ? () => r : r, c, fein ? 24 : 10, fein ? 8 : 5);

  // ---- skin and pattern
  const gy = K.face, gr = radius(gy), flecken = Array.from({ length: 26 }, () => [rnd() * .9 + .05, rnd() * Math.PI * 2, .07 + rnd() * .07]);
  const muster = (y, a) => {
    const w = Math.atan2(Math.sin(a), Math.cos(a)), r = radius(y), yh = y * H;
    switch (o.muster) {
      case 'Bauch': { const d = (w * r / (gr * .62)) ** 2 + ((y - gy * .42) / (gy * .46)) ** 2; return stufe(1.08, .94, d); }
      case 'Punkte': { let t = 0; for (const [fy, fa, fr] of flecken) { const dw = Math.atan2(Math.sin(a - fa), Math.cos(a - fa)) * r, dy = (y - fy) * H; t = Math.max(t, stufe(fr * 1.08, fr * .92, Math.hypot(dw, dy))); } return t; }
      case 'Streifen': return stufe(-.12, .12, Math.sin(a * 9 + Math.sin(yh * 9) * .5) - .25) * stufe(.1, .35, Math.abs(w) / 1.2 + (y > gy + .12 ? .4 : 0));
      case 'Ringel': return stufe(-.15, .15, Math.sin(yh * 21));
      case 'Karo': return Math.sin(a * 8) * Math.sin(yh * 16) > 0 ? 1 : 0;
      case 'Bandagen': return stufe(.62, .9, Math.abs(Math.sin(yh * 15 + Math.sin(a * 2 + Math.floor(yh * 4.8) * 1.7) * .9)));
      case 'Knochen': { const q = Math.abs(w) * r; if (y > gy - .16 || y < .08) return 0; return Math.max(stufe(.045, .03, q), stufe(-.05, .1, Math.sin(yh * 27)) * stufe(.3, .27, q)); }
      case 'Flicken': { const i = Math.floor((w + 3.2) * 1.6), j = Math.floor(yh * 4); return (i * 7 + j * 13) % 5 < 2 && Math.abs(w) > .1 ? 1 : 0; }
      default: return 0;
    }
  };
  const ton = (y, a) => { const c = f1.clone().lerp(f2, muster(y, a)); return c.multiplyScalar(mix(.72, 1.06, stufe(0, .5, y))); };
  const nass = o.haut === 'Glibber' || o.koerper === 'Schleim', ny = fein ? 84 : 26, na = fein ? 112 : 32;
  { const pos = [], col = [], idx = []; for (let i = 0; i <= ny; i++) { const y = i / ny < .5 ? 2 * (i / ny) ** 2 : 1 - 2 * (1 - i / ny) ** 2; for (let j = 0; j <= na; j++) { const a = j / na * Math.PI * 2, c = ton(y, a), d = o.haut === 'Schuppen' ? .012 * Math.abs(Math.sin(y * H * 26)) * Math.abs(Math.sin(a * 13 + Math.floor(y * H * 26 / Math.PI) * 1.57)) : 0; pos.push(...P(y, a, d).toArray()); if (d) c.multiplyScalar(.86 + d * 20); col.push(c.r, c.g, c.b); if (i < ny && j < na) { const e = i * (na + 1) + j; idx.push(e, e + 1, e + na + 1, e + 1, e + na + 2, e + na + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i <= ny; i++) { const e = i * (na + 1), a = V().fromBufferAttribute(n, e).add(V().fromBufferAttribute(n, e + na)).normalize(); n.setXYZ(e, a.x, a.y, a.z); n.setXYZ(e + na, a.x, a.y, a.z); }
    rein(leib, nass ? 'glanz' : 'matt', g, null); }

  // ---- face: eyes
  const stiel = o.augen.includes('Stielaugen'), anzahl = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, Stielaugen: 2, 'drei Stielaugen': 3 }[o.augen] ?? 2, g0 = Math.min(1.25, Math.max(.62, gr / .5));
  const AUG = { 1: [[0, .03, .215]], 2: [[-.165, .02, .145], [.165, .02, .145]], 3: [[-.215, -.005, .115], [.215, -.005, .115], [0, .1, .135]], 4: [[-.14, -.02, .125], [.14, -.02, .125], [-.25, .16, .08], [.25, .16, .08]], 5: [[0, .02, .135], [-.235, -.005, .1], [.235, -.005, .1], [-.13, .19, .075], [.13, .19, .075]] }[anzahl];
  const augen = [];
  for (const [i, [x, dy, r0]] of AUG.entries()) {
    const r = r0 * g0 * (stiel ? .82 : 1); let p, d;
    if (stiel) { const n = anzahl === 3 ? [-.5, .5, 0][i] : [-.42, .42][i], fuss = P(.93, n * 2.2), kopf = V(n * .62, steh + H + .2 + (n === 0 ? .14 : 0), .16); schlauch(leib, 'matt', [fuss, fuss.clone().lerp(kopf, .5).add(V(n * .12, 0, -.04)), kopf], [.055, .04], ton(.9, 0)); p = kopf; d = V(n * .2, .02, 1).normalize(); }
    else { const y = gy + dy * g0 / H, a = x * g0 / Math.max(.2, radius(y)); p = P(y, a, -r * .3); d = N(y, a).lerp(V(0, 0, 1), .62).normalize(); }
    augen.push({ p, d, r });
    kugel(leib, 'glanz', p, r, weiss);
    const s = o.blick === 'schielend' ? (x === 0 ? 0 : -Math.sign(x) * .42) : -x * .35, schau = d.clone().add(V(s, o.blick === 'schielend' ? .05 : .02, 0)).normalize();
    if (o.blick === 'verliebt') { const h = new THREE.Shape(); h.moveTo(0, -.62); h.bezierCurveTo(-.9, .1, -.62, .78, 0, .34); h.bezierCurveTo(.62, .78, .9, .1, 0, -.62); rein(leib, 'glanz', new THREE.ExtrudeGeometry(h, { depth: .12, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: fein ? 3 : 1, curveSegments: fein ? 12 : 5 }), '#e5244a', M(p.clone().addScaledVector(schau, r * .88), r * .82, schau, V(0, 0, 1))); }
    else {
      kappe(leib, 'glanz', p, r * 1.012, schau, .62, fA); kappe(leib, 'glanz', p, r * 1.018, schau, .645, hell(fA, -.45)); kappe(leib, 'glanz', p, r * 1.026, schau, .6, fA);
      if (o.blick === 'Katze') kugel(leib, 'glanz', p.clone().addScaledVector(schau, r * .97), V(r * .11, r * .5, r * .1), dunkel, schau, V(0, 0, 1)); else kappe(leib, 'glanz', p, r * 1.036, schau, .37, dunkel);
      kugel(leib, 'glanz', p.clone().addScaledVector(schau.clone().add(V(-.26, .3, .05)).normalize(), r * 1.0), r * .15, '#ffffff'); if (fein) kugel(leib, 'glanz', p.clone().addScaledVector(schau.clone().add(V(.2, -.22, .05)).normalize(), r * 1.0), r * .07, '#ffffff');
    }
    const lidfarbe = hell(stiel ? f1 : ton(gy, x), -.14);
    if (o.blick === 'müde') kappe(leib, 'matt', p, r * 1.07, V(0, 1, .28).addScaledVector(d, .15).normalize(), 1.42, lidfarbe);
    else if (o.blick === 'grimmig') { kappe(leib, 'matt', p, r * 1.07, V(-Math.sign(x) * .62, 1, .12).normalize(), 1.2, lidfarbe); }
    else if (fein || r > .1) kappe(leib, 'matt', p, r * 1.05, V(0, 1, -.35).normalize(), 1.15, lidfarbe);
    kugel(lid, 'matt', p, r * 1.075, lidfarbe);   // shown for a blink only
  }

  // ---- face: mouth, lies on the body below the eyes
  const my = stiel ? gy : gy - (.235 * g0) / H, mw = Math.min(.95, .34 * g0 / Math.max(.2, radius(my))), rot = C('#5a1020'), zunge = C('#ee6a7e');
  const zahn = (u, y, w, h, nachOben = false) => { const a = mix(-mw, mw, u), p = P(y, a, .012), d = V(0, nachOben ? 1 : -1, 0).addScaledVector(N(y, a), .16).normalize(); kegel(leib, 'glanz', p, w, h, d, weiss, fein ? 10 : 5); };
  const platte = (u, y, w, h) => { const a = mix(-mw, mw, u), p = P(y, a, .014); rein(leib, 'glanz', new THREE.BoxGeometry(w, h, .035, 1, 1, 1), weiss, M(p, 1, N(y, a), V(0, 0, 1))); };
  const bogen = (tief, hoch = 0) => u => my - (tief * (1 - (2 * u - 1) ** 2) - hoch) / H;
  const strich = (f, off = .006, a = 1, n = 12) => Array.from({ length: n + 1 }, (_, i) => P(f(i / n), mix(-mw, mw, i / n) * a, off));
  const offen = (oben, unten, mitZunge = true) => { flaeche(leib, 'matt', -mw, mw, unten, oben, .008, (u, v) => rot.clone().multiplyScalar(mix(1, .45, v))); if (mitZunge) flaeche(leib, 'glanz', -mw * .5, mw * .5, u => unten(mix(.25, .75, u)) + .004, u => mix(unten(mix(.25, .75, u)), oben(.5), .42 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))), (u, v) => .012 + .02 * Math.sin(v * Math.PI), zunge); linie(leib, 'matt', strich(oben), .012, hell(f1, -.5)); linie(leib, 'matt', strich(unten), .012, hell(f1, -.5)); };
  switch (o.mund) {
    case 'Zahnreihe': { offen(bogen(.03, .03), bogen(.17), false); for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; platte(u, bogen(.03, .03)(u) - .03 / H, .5 * mw * radius(my) / 2.1, .062); if (i > 0 && i < 5) platte(u, bogen(.17)(u) + .03 / H, .5 * mw * radius(my) / 2.1, .05); } break; }
    case 'Vampirzähne': linie(leib, 'matt', strich(bogen(.07)), .016, dunkel); for (const u of [.27, .73]) zahn(u, bogen(.07)(u), .036, .13); break;
    case 'Riesenmaul': { const ob = bogen(-.02, .05), un = bogen(.27); offen(ob, un); for (let i = 1; i < 8; i++) zahn(i / 8, ob(i / 8) - .003, .034, i % 2 ? .1 : .07); for (let i = 2; i < 7; i++) zahn(i / 8, un(i / 8) + .003, .028, .065, true); break; }
    case 'Zunge': { linie(leib, 'matt', strich(bogen(.07)), .016, dunkel); flaeche(leib, 'glanz', mw * .05, mw * .6, u => my - (.07 + .16 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))) / H, () => my - .055 / H, (u, v) => .02 + .03 * Math.sin(Math.max(.1, v) * 2.4) * Math.sin(Math.PI * mix(.15, .85, u)), zunge); break; }
    case 'Schnute': kugel(leib, 'glanz', P(my + .01, 0, .012), V(.075, .032, .045), hell(f1, -.35)); kugel(leib, 'glanz', P(my - .035, 0, .01), V(.06, .03, .045), hell(f1, -.28)); break;
    case 'Unterbiss': linie(leib, 'matt', strich(bogen(-.04, -.03)), .018, dunkel); for (const u of [.2, .8]) zahn(u, bogen(-.04, -.03)(u), .042, .15, true); for (const u of [.42, .58]) zahn(u, bogen(-.04, -.03)(u), .026, .06, true); break;
    case 'Staunen': flaeche(leib, 'matt', -mw * .33, mw * .33, u => my - (.02 + .085 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))) / H, u => my - (.02 - .085 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))) / H, .01, rot); break;
    default: linie(leib, 'matt', strich(bogen(.1)), t => .009 + .011 * Math.sin(t * Math.PI), dunkel); for (const u of [.02, .98]) kugel(leib, 'matt', P(bogen(.1)(u), mix(-mw, mw, u), .004), .02, hell(f1, -.35)); zahn(.62, bogen(.1)(.62), .026, .05); zahn(.4, bogen(.1)(.4), .026, .05);
  }
  const nase = my + .07 / H;
  switch (o.extra) {
    case 'Schnurrbart': for (const s of [-1, 1]) schlauch(leib, 'matt', [P(nase, 0, .05), P(nase - .03, s * mw * .5, .07), P(nase + .01, s * mw * 1.05, .06), P(nase + .07, s * mw * 1.25, .05)], t => .05 * (1 - t) + .008, '#3a2418'); break;
    case 'Brille': case 'Sonnenbrille': for (const [i, e] of augen.entries()) { if (i > 2) break; const p = e.p.clone().addScaledVector(e.d, e.r * .95); ring(leib, 'glanz', p, e.r * 1.02, .016, o.extra === 'Brille' ? gold : dunkel, e.d); if (o.extra === 'Sonnenbrille') kugel(leib, 'glanz', p, V(e.r, e.r, .03), '#15131d', e.d, V(0, 0, 1)); } if (augen.length > 1) linie(leib, 'glanz', [augen[0], augen[1]].map(e => e.p.clone().addScaledVector(e.d, e.r * 1.1)).toSpliced(1, 0, P(gy + .03, 0, .12)), .014, o.extra === 'Brille' ? gold : dunkel); break;
    case 'Monokel': { const e = augen[Math.min(1, augen.length - 1)], p = e.p.clone().addScaledVector(e.d, e.r * .95); ring(leib, 'glanz', p, e.r * 1.04, .018, gold, e.d); linie(leib, 'glanz', [p.clone().add(V(e.r, 0, 0)), p.clone().add(V(e.r * 1.35, -.2, -.04)), p.clone().add(V(e.r * .9, -.4, -.02))], .007, gold); break; }
    case 'Augenklappe': { const e = augen[0]; kugel(leib, 'matt', e.p.clone().addScaledVector(e.d, e.r * .55), V(e.r * 1.1, e.r * 1.1, e.r * .6), dunkel, e.d, V(0, 0, 1)); if (!stiel) { const y = gy + .05; linie(leib, 'matt', Array.from({ length: 17 }, (_, i) => P(y + .09 * Math.sin(i / 16 * Math.PI * 2), i / 16 * Math.PI * 2, .02)), .013, dunkel); } break; }
    case 'rote Backen': for (const s of [-1, 1]) { const a = s * Math.min(1.1, mw * 1.35), y = my + .05 / H; kugel(leib, 'matt', P(y, a, -.012), V(.075, .055, .022), f1.clone().lerp(C('#ff5470'), .7), N(y, a), V(0, 0, 1)); } break;
    case 'Warzen': for (const [x, y, r] of [[.9, .03, .034], [-1.1, .1, .028], [1.25, .17, .024], [-.75, -.13, .03], [.3, .3, .026]]) kugel(leib, 'matt', P(Math.min(.95, gy + y - .05), x, 0), r, hell(f1, -.25)); break;
  }

  // ---- fur, spikes
  if (['Flaum', 'Zotteln', 'Stacheln'].includes(o.haut)) {
    const z = o.haut, n = { Flaum: fein ? 2600 : 260, Zotteln: fein ? 2400 : 330, Stacheln: fein ? 230 : 110 }[z], [r, l] = { Flaum: [.013, .05], Zotteln: [.026, .15], Stacheln: [.03, .13] }[z], grob = fein ? 1 : z === 'Stacheln' ? 1 : 2.1, rmax = Math.max(...K.p.map(q => q[1]));
    const pos = [], nor = [], col = [], idx = []; let k = 0, ver = 0;
    while (k < n && ver++ < n * 6) {
      const y = rnd(), a = rnd() * Math.PI * 2; if (rnd() * rmax > radius(y) / breit || y < .03) continue;
      const w = Math.atan2(Math.sin(a), Math.cos(a)), p = P(y, a), nn = N(y, a); let kurz = 1;
      for (const e of augen) { const d = p.distanceTo(e.p) / e.r; if (d < 1.9) kurz = Math.min(kurz, d < 1.28 ? 0 : .35); }
      if (Math.abs(w) < mw * 1.15 && y < my + .1 / H && y > my - .24 / H) kurz = Math.min(kurz, .0); if (!kurz) continue;
      const L = l * (z === 'Stacheln' ? 1 : .7 + rnd() * .6) * kurz * (grob > 1 ? 1.25 : 1), R = r * grob, d = nn.clone().addScaledVector(HOCH, z === 'Zotteln' ? -.75 : z === 'Flaum' ? -.3 : .1).add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(z === 'Stacheln' ? .1 : .4)).normalize();
      const u = Math.abs(d.y) < .9 ? V().crossVectors(d, HOCH).normalize() : V(1, 0, 0), v = V().crossVectors(d, u), c = z === 'Stacheln' ? fH.clone() : ton(y, a).multiplyScalar(.82 + rnd() * .4), sp = hell(c, z === 'Stacheln' ? .1 : .16), i0 = pos.length / 3, sei = z === 'Stacheln' ? 6 : 3;
      for (let j = 0; j < sei; j++) { const t = j / sei * Math.PI * 2, e = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)); pos.push(...p.clone().addScaledVector(e, R).addScaledVector(nn, -.01).toArray()); nor.push(...(z === 'Stacheln' ? e : nn.clone().addScaledVector(e, .35).normalize()).toArray()); col.push(c.r * .7, c.g * .7, c.b * .7); idx.push(i0 + j, i0 + (j + 1) % sei, i0 + sei); }
      pos.push(...p.clone().addScaledVector(d, L).toArray()); nor.push(...nn.toArray()); col.push(sp.r, sp.g, sp.b); k++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); rein(leib, 'fell', g, null);
  }

  // ---- head: horns, ears, hat
  const kr = Math.max(.15, Math.min(.34, radius(.9))), top = P(1, 0), ohrY = o.koerper === 'Pilz' ? .72 : Math.min(.88, gy + .14);
  const paar = f => { f(-1); f(1); };
  switch (o.hoerner) {
    case 'Stummel': paar(s => { const p = P(.9, s * .95); kegel(leib, 'glanz', p.clone().addScaledVector(N(.9, s * .95), -.03), .065, .15, V(s * .35, 1, .1), fH); }); break;
    case 'Teufel': paar(s => { const p = P(.88, s * 1.1, -.03); schlauch(leib, 'glanz', [p, p.clone().add(V(s * .13, .1, .02)), p.clone().add(V(s * .16, .24, .04)), p.clone().add(V(s * .07, .36, .06))], t => .07 * (1 - t) + .006, fH); }); break;
    case 'Widder': paar(s => { const p = P(.86, s * 1.35, -.02), pts = Array.from({ length: 11 }, (_, i) => { const w = i / 10 * 5.2; return p.clone().add(V(s * (.05 + i * .016), .13 * Math.sin(w + .5) * (1 - i * .05) + .04, -.14 * (1 - Math.cos(w)) * (1 - i * .05) + .04)); }); schlauch(leib, 'glanz', pts, t => .078 * (1 - t) + .012, fH, fein ? 36 : 14); if (fein) for (let i = 1; i < 9; i++) ring(leib, 'glanz', pts[i], .078 * (1 - i / 10) + .012, .008, hell(fH, -.25), pts[i + 1].clone().sub(pts[i]).normalize()); }); break;
    case 'Einhorn': { const p = P(Math.min(.95, gy + .2), 0, -.02), d = V(0, 1, .55).normalize(); kegel(leib, 'glanz', p, .065, .42, d, fH); if (fein) for (let i = 0; i < 6; i++) ring(leib, 'glanz', p.clone().addScaledVector(d, .05 + i * .055), .06 - i * .0085, .008, hell(fH, -.22), d); break; }
    case 'Geweih': paar(s => { const p = P(.9, s * 1.05, -.02), q = [p, p.clone().add(V(s * .14, .15, 0)), p.clone().add(V(s * .2, .34, .03)), p.clone().add(V(s * .14, .5, .05))]; schlauch(leib, 'matt', q, [.036, .018], fH); schlauch(leib, 'matt', [q[1], q[1].clone().add(V(s * .13, .06, .06)), q[1].clone().add(V(s * .18, .17, .09))], [.026, .012], fH); schlauch(leib, 'matt', [q[2], q[2].clone().add(V(s * .1, .05, .02)), q[2].clone().add(V(s * .15, .14, .03))], [.022, .011], fH); }); break;
    case 'Antennen': paar(s => { const p = P(.95, s * .8), e = p.clone().add(V(s * .17, .36, .06)); schlauch(leib, 'matt', [p, p.clone().add(V(s * .04, .2, 0)), e], [.018, .013], hell(f1, -.3)); kugel(leib, 'glanz', e, .055, fH); }); break;
  }
  const ohr = (form, tiefe = .05) => { const g = new THREE.ExtrudeGeometry(form, { depth: tiefe, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: fein ? 3 : 1, curveSegments: fein ? 12 : 4 }); g.translate(0, 0, -tiefe / 2); return g; };
  const ohrform = { spitz: [[-.09, 0], [-.05, .22], [.1, .34], [.1, .12], [.08, 0]], Katze: [[-.12, 0], [-.03, .24], [.02, .25], [.12, 0]], Fledermaus: [[-.1, 0], [-.16, .2], [.02, .42], [.14, .22], [.1, 0]], Flossen: [[-.07, 0], [-.02, .24], [.1, .34], [.1, .2], [.2, .2], [.15, .08], [.21, -.02], [.06, -.06]] }[o.ohren];
  if (ohrform) paar(s => { const a = s * ({ Katze: .85, Fledermaus: 1.05 }[o.ohren] ?? 1.5), y = o.ohren === 'Katze' ? .9 : ohrY, p = P(y, a, -.03); const f = new THREE.Shape(ohrform.map(([x, h]) => new THREE.Vector2(x * s, h))), kippe = { spitz: 1.0, Katze: .28, Fledermaus: .5, Flossen: .95 }[o.ohren], m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * .15, -s * kippe)), V(1, 1, 1)); rein(leib, 'matt', ohr(f), hell(f1, -.05), m); const inn = new THREE.Shape(ohrform.map(([x, h]) => new THREE.Vector2(x * s * .62, h * .72 + .02))); rein(leib, 'matt', ohr(inn, .06), f2.clone().lerp(C('#f2a0b0'), .35), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .02))); });
  if (o.ohren === 'Schlappohren') paar(s => { const p = P(.88, s * 1.25, -.02); schlauch(leib, 'matt', [p, p.clone().add(V(s * .16, .05, 0)), p.clone().add(V(s * .25, -.15, .03)), p.clone().add(V(s * .24, -.36, .05))], t => .045 + .05 * Math.sin(t * 2.6), hell(f1, -.16)); });
  if (o.hut !== 'ohne') {
    const s = kr / .25, t = top.clone().add(V(0, -.075 * s, 0)), schief = V(.1, 1, .02).normalize(), h = (dy, x = 0, z = 0) => t.clone().addScaledVector(schief, dy * s).add(V(x * s, 0, z * s)), band = hell(fHut, -.45);
    switch (o.hut) {
      case 'Pagenkappe': walze(leib, 'matt', h(0), .2 * s, .215 * s, .15 * s, fHut, schief); kugel(leib, 'matt', h(.15), V(.215 * s, .03 * s, .215 * s), fHut, schief); ring(leib, 'glanz', h(.02), .205 * s, .014 * s, gold, schief); ring(leib, 'glanz', h(.14), .216 * s, .01 * s, gold, schief); kugel(leib, 'glanz', h(.19), .03 * s, gold); break;
      case 'Zylinder': walze(leib, 'matt', h(0), .36 * s, .36 * s, .025 * s, fHut, schief); walze(leib, 'matt', h(.02), .2 * s, .235 * s, .36 * s, fHut, schief); walze(leib, 'glanz', h(.03), .208 * s, .212 * s, .07 * s, band, schief); break;
      case 'Hexenhut': walze(leib, 'matt', h(0), .42 * s, .42 * s, .022 * s, fHut, schief); schlauch(leib, 'matt', [h(0), h(.2), h(.42, .03), h(.56, .15, .02)], q => .225 * s * (1 - q) ** .85 + .012, fHut); walze(leib, 'glanz', h(.015), .222 * s, .2 * s, .07 * s, band, schief); ring(leib, 'glanz', h(.05, 0, .215), .035 * s, .01 * s, gold); break;
      case 'Krone': walze(leib, 'glanz', h(.01), .2 * s, .22 * s, .1 * s, gold, schief); for (let i = 0; i < 7; i++) { const w = i / 7 * Math.PI * 2, x = Math.sin(w) * .2, z = Math.cos(w) * .2; kegel(leib, 'glanz', h(.09, x, z), .055 * s, .14 * s, V(x * .5, 1, z * .5), gold, 4); kugel(leib, 'glanz', h(.24, x * 1.2, z * 1.2), .022 * s, i % 2 ? '#d8342f' : '#2f8fe0'); } break;
      case 'Narrenkappe': kugel(leib, 'matt', h(.02), V(.22 * s, .13 * s, .22 * s), fHut); for (const [i, w] of [-1.25, 0, 1.25].entries()) { const x = Math.sin(w), c = i === 1 ? band : i ? fHut : hell(fHut, .35), e = h(.1, x * .46, i === 1 ? .14 : 0); schlauch(leib, 'matt', [h(.06), h(.3, x * .2, i === 1 ? .04 : 0), h(.27, x * .4, i === 1 ? .1 : 0), e], q => .13 * s * (1 - q) + .02, c); kugel(leib, 'glanz', e, .042 * s, gold); } break;
      case 'Kochmütze': walze(leib, 'matt', h(0), .19 * s, .2 * s, .16 * s, '#fbfaf5', schief); for (let i = 0; i < 7; i++) { const w = i / 7 * Math.PI * 2; kugel(leib, 'matt', h(.24, Math.sin(w) * .12, Math.cos(w) * .12), .125 * s, '#fbfaf5'); } kugel(leib, 'matt', h(.3), .14 * s, '#fbfaf5'); walze(leib, 'matt', h(.0), .195 * s, .2 * s, .045 * s, fHut, schief); break;
      case 'Schlafmütze': { const e = h(-.05, .42, .1); schlauch(leib, 'matt', [h(0), h(.2, .03), h(.28, .2, .03), h(.14, .37, .07), e], q => .225 * s * (1 - q) ** .9 + .016, fHut); ring(leib, 'matt', h(.02), .2 * s, .045 * s, weiss, schief); kugel(leib, 'matt', e, .06 * s, weiss); break; }
      case 'Kerze': walze(leib, 'matt', h(.02), .085 * s, .08 * s, .26 * s, '#f6edd2'); walze(leib, 'glanz', h(0), .17 * s, .19 * s, .03 * s, gold); for (const [x, l] of [[.07, .1], [-.05, .15]]) kugel(leib, 'matt', h(.24 - l / 2, x, .05), V(.018 * s, l * .5 * s, .018 * s), '#f6edd2'); kugel(leib, 'glanz', h(.36), V(.035 * s, .075 * s, .035 * s), '#ffb52e'); kugel(leib, 'glanz', h(.345, 0, .012), V(.018 * s, .04 * s, .03 * s), '#fff3b0'); break;
      case 'Bauhelm': kugel(leib, 'glanz', h(.02), V(.25 * s, .2 * s, .27 * s), fHut); walze(leib, 'glanz', h(.0, 0, .05), .29 * s, .28 * s, .022 * s, fHut, schief); schlauch(leib, 'glanz', [h(.06, 0, .26), h(.23, 0, .02), h(.06, 0, -.27)], () => .03 * s, hell(fHut, .2)); break;
      case 'Blumenkranz': for (let i = 0; i < 9; i++) { const w = i / 9 * Math.PI * 2, p = h(.02, Math.sin(w) * .24, Math.cos(w) * .24), c = [fHut, weiss, gold][i % 3]; for (let j = 0; j < 5; j++) { const v = j / 5 * Math.PI * 2; kugel(leib, 'matt', p.clone().add(V(Math.cos(v) * .04 * s, Math.sin(v) * .04 * s, 0).applyAxisAngle(HOCH, w)), .032 * s, c); } kugel(leib, 'matt', p.clone().add(V(Math.sin(w), 0, Math.cos(w)).multiplyScalar(.025 * s)), .024 * s, i % 3 === 2 ? '#a3482a' : gold); } ring(leib, 'matt', h(.02), .23 * s, .02 * s, '#3c8a3a', schief); break;
      case 'Raumhelm': walze(leib, 'glanz', h(-.04), .25 * s, .26 * s, .07 * s, fHut, schief); kugel(leib, 'glanz', h(.1), V(.25 * s, .22 * s, .25 * s), '#f3f4f8'); kugel(leib, 'glanz', h(.1, 0, .07), V(.2 * s, .14 * s, .2 * s), '#27306e'); walze(leib, 'glanz', h(.3), .012 * s, .012 * s, .13 * s, '#9298a4'); kugel(leib, 'glanz', h(.44), .032 * s, '#d8342f'); break;
    }
  }

  // ---- arms (own pivots, so they can wave)
  const sy = { Riese: .62, Pilz: .36, Tropfen: .34, Bohne: .48, Geist: .46 }[o.koerper] ?? Math.max(.3, gy - .2), SL = P(sy, -Math.PI / 2, -.04), SR = P(sy, Math.PI / 2, -.04), hautton = hell(f1, .04);
  const arm = (ziel, s, l, dy = 0) => {
    const e = V(s * .3 * l, -.26 * l + dy, .12), k = V(s * .2 * l, -.05 + dy, .02);
    if (o.arme === 'Tentakel') { schlauch(ziel, nass ? 'glanz' : 'matt', [V(0, dy, 0), V(s * .24, -.08, .04), V(s * .36, -.3, .1), V(s * .24, -.46, .16), V(s * .34, -.52, .26)], t => .085 * (1 - t) + .022, hautton, fein ? 30 : 12); if (fein) for (let i = 0; i < 7; i++) kugel(ziel, 'matt', V(s * (.2 + Math.sin(i * .5) * .1), -.07 - i * .062, .085 + i * .024), .026 - i * .0018, f2); return; }
    if (o.arme === 'Flossen') { kugel(ziel, 'matt', V(s * .17, -.16, .03), V(.085, .25, .045), hautton, V(s * .75, -1, .1).normalize()); return; }
    schlauch(ziel, nass ? 'glanz' : 'matt', [V(0, dy, 0), k, e], [.08, .062], hautton); kugel(ziel, 'matt', e, .088, hautton);
    for (const w of [-.55, 0, .55]) { const d = V(s * .35 + w * .5, -.85, .45 - Math.abs(w) * .1).normalize(); kugel(ziel, 'matt', e.clone().addScaledVector(d, .085), V(.032, .058, .032), hautton, d); if (o.beine === 'Krallen') kegel(ziel, 'glanz', e.clone().addScaledVector(d, .125), .02, .06, d, fH); }
    if (o.haut === 'Zotteln') for (let i = 0; i < (fein ? 120 : 16); i++) { const t = .15 + rnd() * .75, p = V(0, dy, 0).lerp(k, Math.min(1, t * 2)).lerp(e, Math.max(0, t * 2 - 1)), w = rnd() * 6.28, n = V(Math.cos(w) * .4, -.9, Math.sin(w)).normalize(); kegel(ziel, 'matt', p.addScaledVector(V(Math.cos(w) * .5, 0, Math.sin(w)).normalize(), .055), fein ? .02 : .045, .11, n, f1.clone().multiplyScalar(.85 + rnd() * .35), 3); }
  };
  if (o.arme !== 'ohne') paar(s => { const z = s < 0 ? armL : armR; arm(z, s, o.arme === 'lang' ? 1.7 : 1.05); if (o.arme === 'vier') arm(z, s, .9, -.24); });

  // ---- legs, tail, back
  const bx = Math.min(.3, radius(.06) * .72), fuss = hell(f1, -.1);
  if (steh && o.beine !== 'schwebt') {
    if (o.beine === 'Tentakel') for (let i = 0; i < 7; i++) { const w = i / 7 * Math.PI * 2 + .45, r = bx * 1.15, d = V(Math.sin(w), 0, Math.cos(w)); schlauch(leib, 'matt', [d.clone().multiplyScalar(r * .6).setY(steh + .07), d.clone().multiplyScalar(r * 1.1).setY(.09), d.clone().multiplyScalar(r * 1.5).setY(.045), d.clone().multiplyScalar(r * 1.95).setY(.075)], t => .08 * (1 - t) + .02, fuss); }
    else paar(s => {
      walze(leib, 'matt', V(s * bx, .05, 0), .09, .1, steh + .05, fuss);
      if (o.beine === 'Hufe') { walze(leib, 'glanz', V(s * bx, 0, .03), .125, .1, .11, fH); return; }
      if (o.beine === 'Entenfüße') { for (const w of [-.5, 0, .5]) kugel(leib, 'matt', V(s * bx + Math.sin(w + s * .2) * .14, .025, .04 + Math.cos(w) * .14), V(.05, .025, .13), '#f29a2e', V(Math.sin(w + s * .2), 0, 1).normalize(), V(0, 0, 1)); return; }
      kugel(leib, 'matt', V(s * (bx + .02), .065, .08), V(.125, .075, .185), fuss);
      for (const x of [-.07, 0, .07]) if (o.beine === 'Krallen') kegel(leib, 'glanz', V(s * (bx + .02) + x, .045, .225), .027, .1, V(x * 2, -.15, 1), fH); else kugel(leib, 'matt', V(s * (bx + .02) + x, .05, .235), .042, hell(fuss, .12));
    });
  }
  const hinten = P(.14, Math.PI, -.05);
  if (o.schwanz === 'Drache' || o.schwanz === 'Teufel') { const d = o.schwanz === 'Drache', q = [hinten, hinten.clone().add(V(.12, -.06, -.25)), hinten.clone().add(V(.4, -.04, -.3)), hinten.clone().add(V(.58, .17, -.2)), hinten.clone().add(V(.56, .36, -.12))], k = schlauch(leib, 'matt', q, d ? [.15, .03] : [.04, .028], f1, fein ? 28 : 10); if (d) for (let i = 1; i < 8; i++) kegel(leib, 'matt', k.getPointAt(i / 8).add(V(0, mix(.13, .02, i / 8), 0)), .035, .09, HOCH, f2, 4); else kegel(leib, 'matt', q[4], .1, .17, V(0, 1, 0), f1, 4); }
  if (o.schwanz === 'Puschel') for (let i = 0; i < (fein ? 26 : 8); i++) kugel(leib, 'matt', hinten.clone().add(V(rnd() - .5, rnd() - .4, -rnd() * .5).multiplyScalar(.26)), .07, hell(f2, rnd() * .25));
  if (o.ruecken === 'Fledermausflügel' || o.ruecken === 'Federflügel') paar(s => {
    const p = P(sy + .1, Math.PI - s * .45, -.03), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * .42, 0)), V(s, 1, 1));
    if (o.ruecken === 'Fledermausflügel') { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(.2, .42, .74, .46); f.quadraticCurveTo(.62, .22, .68, .02); f.quadraticCurveTo(.54, .1, .47, -.13); f.quadraticCurveTo(.33, .02, .22, -.19); f.quadraticCurveTo(.15, -.06, 0, -.12); const g = ohr(f, .015); rein(leib, 'matt', s < 0 ? umdrehen(g) : g, f2, m); for (const [x, y] of [[.74, .46], [.68, .02], [.47, -.13]]) { const e = V(x, y, .012).applyMatrix4(m), a = V(.03, .02, .012).applyMatrix4(m); schlauch(leib, 'matt', [a, a.clone().lerp(e, .5).add(V(0, .05, 0)), e], [.024, .01], hell(f2, -.35)); } }
    else for (let i = 0; i < 7; i++) { const w = mix(.95, -.55, i / 6), d = V(Math.cos(w), Math.sin(w), 0), l = .62 - Math.abs(i - 1.5) * .06; kugel(leib, 'matt', d.clone().multiplyScalar(l * .52).setZ(-i * .012).applyMatrix4(m), V(.062, l * .5, .022), i % 2 ? weiss : hell(f2, .55), V(d.x * s, d.y, -.05 * s).normalize()); }
  });
  if (o.ruecken === 'Zacken') for (let i = 0; i < 7; i++) { const y = .16 + i * .125; if (y < .97) kegel(leib, 'matt', P(y, Math.PI, -.03), .085, .2 - Math.abs(i - 3) * .022, N(y, Math.PI).add(V(0, .3, 0)), f2, 4); }
  if (o.ruecken === 'Pilze') for (const [y, a, r] of [[.72, 2.5, .1], [.6, 3.3, .13], [.8, 3.8, .08], [.45, 2.7, .08], [.42, 3.9, .1]]) { const p = P(y, a, -.02), d = N(y, a).add(V(0, .7, 0)).normalize(), q = p.clone().addScaledVector(d, r * 1.5); schlauch(leib, 'matt', [p, p.clone().lerp(q, .5), q], [r * .35, r * .3], '#f1e6cf'); kappe(leib, 'glanz', q.clone().addScaledVector(d, -r * .25), r, d, 1.5, '#d8342f'); for (const w of [0, 2.1, 4.2]) kugel(leib, 'matt', q.clone().addScaledVector(d.clone().add(V(Math.cos(w) * .5, 0, Math.sin(w) * .5)).normalize(), r * .74), r * .16, weiss); }

  // ---- clothes on the body surface
  const hals = Math.max(.27, my - .2 / H - (o.mund === 'Riesenmaul' ? .07 : 0)), dick = ['Zotteln', 'Flaum'].includes(o.haut) ? .075 : .03, fl = (a0, a1, y0, y1, off, c, n) => flaeche(leib, 'matt', a0, a1, typeof y0 === 'function' ? y0 : () => y0, typeof y1 === 'function' ? y1 : () => y1, off, c, n);
  const rundum = (y0, y1, off, c) => fl(-Math.PI, Math.PI, y0, y1, off, c, fein ? 64 : 24);
  const schleife = (p, s, c) => { for (const q of [-1, 1]) { const g = new THREE.ConeGeometry(.085 * s, .17 * s, fein ? 20 : 8).scale(1, 1, .55).rotateZ(q * Math.PI / 2).translate(q * .085 * s, 0, 0); rein(leib, 'matt', g, c, new THREE.Matrix4().setPosition(p)); } kugel(leib, 'matt', p, .038 * s, hell(c, -.2)); };
  switch (o.kleid) {
    case 'Fliege': schleife(P(hals, 0, dick + .03), 1.25, fK); break;
    case 'Krawatte': { const b = .16 / radius(hals); kugel(leib, 'matt', P(hals, 0, dick + .015), V(.05, .045, .035), hell(fK, -.15)); fl(-b * .5, b * .5, u => Math.max(.06, hals - (.34 + .07 * (1 - Math.abs(2 * u - 1))) / H), hals - .03 / H, dick, (u, v) => Math.floor((v * 5 + u) * 1.5) % 2 ? fK : hell(fK, .4)); rundum(hals - .012, hals + .022, dick, hell(fK, -.2)); break; }
    case 'Schal': rundum(hals - .035, hals + .05, (u, v) => dick + .05 * Math.sin(v * Math.PI), (u, v) => Math.sin(u * 50) > .3 ? hell(fK, .45) : fK); fl(.28, .62, Math.max(.05, hals - .36 / H), hals, (u, v) => dick + .03 + .02 * Math.sin(u * Math.PI), (u, v) => Math.sin(v * 16) > .2 ? hell(fK, .45) : fK); break;
    case 'Umhang': { fl(.95, Math.PI * 2 - .95, .03, hals + .06, (u, v) => dick + .02 + .17 * (1 - v) ** 1.4 + .025 * Math.sin(u * 30) * (1 - v), (u, v) => fK.clone().multiplyScalar(.9 + .14 * Math.sin(u * 30)), fein ? 60 : 20); rundum(hals + .02, hals + .06, dick + .02, hell(fK, -.25)); kugel(leib, 'glanz', P(hals + .035, 0, dick + .04), .045, gold); break; }
    case 'Weste': case 'Pagenjacke': { const spalt = o.kleid === 'Weste' ? .2 : .0, u0 = Math.max(.07, hals - .48 / H); fl(spalt, Math.PI * 2 - spalt, u => u0 - (o.kleid === 'Weste' ? .03 * (1 - stufe(0, .08, Math.min(u, 1 - u))) : 0), hals, dick, fK, fein ? 64 : 24); if (o.kleid === 'Weste') for (const s of [-1, 1]) linie(leib, 'matt', Array.from({ length: 6 }, (_, i) => P(mix(u0, hals, i / 5), s * spalt, dick)), .014, hell(fK, -.35)); else { rundum(hals - .01, hals + .035, dick + .025, gold); rundum(u0 - .01, u0 + .025, dick + .015, dunkel); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = mix(u0 + .06, hals - .05, i / 3), a = s * .13 / radius(y); kugel(leib, 'glanz', P(y, a, dick + .012), .025, gold); linie(leib, 'glanz', [P(y, a, dick + .012), P(y, 0, dick + .012), P(y, -a, dick + .012)], .008, gold); } } break; }
    case 'Schürze': { const u0 = Math.max(.06, hals - .5 / H); fl(-.85, .85, u => u0 + .07 * (2 * u - 1) ** 4, u => hals - .14 * stufe(.3, .5, Math.abs(u - .5)), dick, fK); fl(-.3, .3, mix(u0, hals, .2), mix(u0, hals, .46), dick + .014, hell(fK, .3)); rundum(mix(u0, hals, .55), mix(u0, hals, .6), dick * .9, hell(fK, -.25)); break; }
    case 'Kette': { const pts = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return P(hals + .05 - .13 * Math.max(0, Math.cos(a)) ** 2, a, dick); }); for (let i = 0; i < 32; i += fein ? 1 : 2) kugel(leib, 'glanz', pts[i], .024, gold); const p = P(hals - .13, 0, dick + .03); kugel(leib, 'glanz', p, V(.085, .085, .022), gold, N(hals - .13, 0), V(0, 0, 1)); kugel(leib, 'glanz', p.clone().add(V(0, 0, .02)), V(.045, .045, .02), fK); break; }
  }

  // ---- put together
  const g = new THREE.Group(), teil = (t, ort) => { const q = new THREE.Group(); if (ort) q.position.copy(ort); for (const art of ['matt', 'glanz', 'fell']) if (t[art].length) { const m = new THREE.Mesh(mergeGeometries(t[art]), MAT[art]); m.castShadow = true; m.receiveShadow = art !== 'fell'; q.add(m); } t.matt = t.glanz = t.fell = null; g.add(q); return q; };
  const rumpf = teil(leib), L = teil(armL, SL), R = teil(armR, SR), zu = teil(lid); zu.visible = false;
  const mass = { klein: .76, groß: 1.22 }[o.groesse] ?? 1; g.scale.setScalar(mass);
  g.userData = { monster: o, L, R, zu, rumpf, mass, schwebt: o.beine === 'schwebt' || o.koerper === 'Geist', hoehe: (steh + H) * mass, gesicht: (steh + gy * H) * mass };
  return g;
}
function umdrehen(g) { const i = g.index; if (i) for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } else for (const n of Object.keys(g.attributes)) { const a = g.attributes[n], s = a.itemSize; for (let k = 0; k < a.count; k += 3) for (let q = 0; q < s; q++) { const x = a.array[k * s + q]; a.array[k * s + q] = a.array[(k + 1) * s + q]; a.array[(k + 1) * s + q] = x; } } return g; }
export const MAT = { fell: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), matt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0, side: THREE.DoubleSide }), glanz: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18, metalness: .04, side: THREE.DoubleSide }) };

// idle life: breathing, blinking, a wave now and then; tanz 0..1 = hopping
export function belebe(m, t, { seed = 0, tanz = 0, winkt } = {}) {
  const u = m.userData, s = t + seed * 7.31, atem = Math.sin(s * 2.1) * .018, hops = Math.abs(Math.sin(s * 5)) * tanz;
  m.scale.set(u.mass * (1 - atem * .6 - hops * .03), u.mass * (1 + atem + hops * .05), u.mass * (1 - atem * .6 - hops * .03));
  u.huepf = (u.schwebt ? .06 + Math.sin(s * 1.6) * .05 : 0) + (u.schweb ?? 0) + hops * .18;
  u.rumpf.position.y = u.L.userData.y = u.huepf; u.zu.position.y = u.huepf;
  for (const [a, q] of [[u.L, -1], [u.R, 1]]) { a.userData.y0 ??= a.position.y; a.position.y = a.userData.y0 + u.huepf; }
  const gruss = winkt ?? ((s % 9) < 2.2), w = gruss ? 1 : 0; u.w = (u.w ?? 0) + (w - (u.w ?? 0)) * .12;
  u.R.rotation.z = u.w * (2.1 + Math.sin(s * 11) * .32) + Math.sin(s * 1.9) * .07 * (1 - u.w) + tanz * Math.sin(s * 10) * .5; u.L.rotation.z = -Math.sin(s * 1.9 + .6) * .07 - tanz * Math.sin(s * 10) * .5;
  u.zu.visible = (s % 3.7) < .13; m.rotation.z = Math.sin(s * 1.05) * .018 + tanz * Math.sin(s * 5) * .08;
}
