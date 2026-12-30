// Life on the meadows of the free world: patches of flowers, butterflies by day, sheep, hens and rabbits that wander about.
// Everything is a pure function of time with its own random stream, so a film shows the same twice. Called by welt.mjs.
//   const l = belebe({ THREE, mergeGeometries, grp, N, ZE, Q, frei(x, z, r), hoehe, mitNebel, pr, um });  l.neu() after a change of the town;  l.update(t, night)
import { kit } from './kit.mjs';
import { zufall } from './natur.mjs';

const TIERE = {   // parts: body, head (nods, pivot at y, z) and two pairs of legs (pivot at the hip)
  schaf: { tempo: 0.16, weit: 1.5, gross: 1, kopf: [0.2, 0.15], bein: 0.11, takt: 9, farben: ['#ffffff', '#ffffff', '#f3e3c6', '#b99a80'],
    rumpf: k => { k.kugel('#fffaf0', 0, 0.2, 0, 0.13, { sz: 1.3 }); for (const [a, b, c] of [[-0.08, 0.24, 0.07], [0.08, 0.24, 0.05], [0, 0.29, -0.04], [-0.08, 0.22, -0.11], [0.08, 0.22, -0.11], [0, 0.24, 0.13]]) k.kugel('#fffaf0', a, b, c, 0.077); },
    haupt: k => { k.box('#5a4a44', 0, -0.05, 0.05, 0.09, 0.1, 0.13); for (const t of [-1, 1]) { k.box('#5a4a44', t * 0.075, 0.01, 0.03, 0.06, 0.03, 0.045); k.box('#ffffff', t * 0.032, 0.0, 0.112, 0.026, 0.03, 0.01); k.box('#16110f', t * 0.032, 0.003, 0.118, 0.013, 0.02, 0.01); } k.kugel('#fffaf0', 0, 0.06, 0.02, 0.06); },
    beine: (k, t) => { for (const [x, z] of [[-0.055 * t, 0.1], [0.055 * t, -0.1]]) k.box('#5a4a44', x, -0.11, z, 0.036, 0.13, 0.036); } },
  huhn: { tempo: 0.3, weit: 0.9, gross: 1, kopf: [0.16, 0.05], bein: 0.07, takt: 16, farben: ['#ffffff', '#ffc27a', '#d98a52', '#ffffff'],
    rumpf: k => { k.kugel('#fff6e8', 0, 0.12, 0, 0.07, { sz: 1.25 }); k.box('#fff6e8', 0, 0.13, -0.09, 0.03, 0.09, 0.06, { rx: -0.5 }); for (const t of [-1, 1]) k.kugel('#efe0c8', t * 0.06, 0.12, -0.01, 0.042, { sx: 0.5, sz: 1.3 }); },
    haupt: k => { k.kugel('#fff6e8', 0, 0.03, 0.02, 0.043); k.box('#e2402f', 0, 0.06, 0.02, 0.012, 0.035, 0.05); k.box('#f5a623', 0, 0.02, 0.07, 0.022, 0.016, 0.035); k.box('#e2402f', 0, -0.008, 0.06, 0.014, 0.025, 0.014); for (const t of [-1, 1]) k.box('#16110f', t * 0.034, 0.035, 0.045, 0.01, 0.014, 0.012); },
    beine: (k, t) => { k.box('#f5a623', 0.028 * t, -0.07, 0, 0.012, 0.08, 0.012); k.box('#f5a623', 0.028 * t, -0.07, 0.015, 0.03, 0.008, 0.045); } },
  hase: { tempo: 0.42, weit: 1.8, gross: 1, kopf: [0.13, 0.08], bein: 0.04, takt: 11, sprung: 0.09, farben: ['#d9a877', '#ffffff', '#b98a66', '#e8c9a0'],
    rumpf: k => { k.kugel('#ffffff', 0, 0.075, -0.02, 0.07, { sz: 1.35 }); k.kugel('#ffffff', 0, 0.09, -0.12, 0.032); },
    haupt: k => { k.kugel('#ffffff', 0, 0, 0.03, 0.05); for (const t of [-1, 1]) { k.box('#ffffff', t * 0.024, 0.035, 0.01, 0.022, 0.1, 0.014, { rz: -t * 0.16, rx: -0.2 }); k.box('#ffb7b0', t * 0.024, 0.045, 0.018, 0.01, 0.07, 0.01, { rz: -t * 0.16, rx: -0.2 }); k.box('#16110f', t * 0.034, 0.0, 0.06, 0.012, 0.018, 0.014); } k.box('#ff9a94', 0, -0.01, 0.075, 0.014, 0.01, 0.012); },
    beine: (k, t) => { for (const z of [-0.06, 0.05]) k.box('#ffffff', t * 0.035, -0.04, z, 0.03, 0.045, 0.05); } },
};
const BLUETEN = [0xff6f9f, 0xffd23f, 0xffffff, 0xb388ff, 0xff8a4c, 0x6fb6ff], FALTER = [0xff9d2e, 0xfff04a, 0x59b8ff, 0xff6fa8, 0xffffff];

export function belebe({ THREE, mergeGeometries, grp, N, ZE, Q, frei, hoehe, mitNebel, pr, um }) {
  const still = m => { m.raycast = () => {}; m.frustumCulled = false; return m; }, wiese = new THREE.Group(); wiese.name = 'wiesenleben'; grp.add(wiese);
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), E = new THREE.Euler(), K = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), farbe = new THREE.Color();
  // ---- flowers: one small bunch, many copies ----
  const strauss = () => { const l = [[0, 0, 0.05], [0.13, 0.05, 0.04], [-0.1, 0.11, 0.045], [0.04, -0.14, 0.04], [-0.14, -0.07, 0.036]].map(([x, z, r], i) => new THREE.OctahedronGeometry(r, 0).scale(1, 0.55, 1).translate(x, 0.09 + (i % 3) * 0.025, z)); return mergeGeometries(l); };
  const blumen = still(new THREE.InstancedMesh(strauss(), mitNebel(new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true })), Q.blumen)); blumen.receiveShadow = true; blumen.isLine = true; wiese.add(blumen);   // isLine: too small for ambient shade
  // ---- animals ----
  const stoff = mitNebel(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 })), arten = Object.entries(TIERE).map(([name, a]) => {
    const n = Q.tiere, teil = f => { const k = kit({ THREE, mergeGeometries }); f(k); return k.fertig().children[0].geometry; };
    const m = [a.rumpf, a.haupt, k => a.beine(k, 1), k => a.beine(k, -1)].map(f => { const im = still(new THREE.InstancedMesh(teil(f), stoff, n)); im.castShadow = im.receiveShadow = true; im.count = 0; wiese.add(im); return im; }); return { name, a, m, l: [] }; });
  // ---- butterflies ----
  const fn = Q.falter, fp = new Float32Array(fn * 3), fc = new Float32Array(fn * 3), fk = new Float32Array(fn), fg = new THREE.BufferGeometry(), uF = { t: { value: 0 }, tag: { value: 1 }, gr: { value: 13 * pr }, um: { value: um } };
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('farbe', new THREE.BufferAttribute(fc, 3)); fg.setAttribute('k', new THREE.BufferAttribute(fk, 1));
  const falter = still(new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uF,
    vertexShader: 'attribute vec3 farbe; attribute float k; uniform vec3 um; uniform float t, gr; varying vec3 c; varying float w, r; void main() { c = farbe; vec3 p = position + um; p.x += sin(t * 0.5 + k) * 1.1 + sin(t * 1.7 + k * 2.0) * 0.25; p.z += cos(t * 0.43 + k * 1.7) * 1.1 + sin(t * 1.3 + k) * 0.25; p.y += 0.45 + 0.22 * sin(t * 2.3 + k * 3.0); w = 0.25 + 0.75 * abs(sin(t * 9.0 + k * 5.0)); r = sin(t * 0.5 + k) * 0.7; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); float m = length((projectionMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz) / gl_Position.w; gl_PointSize = clamp(gr * m * 5.5, 2.0, 40.0) * step(-0.5, position.y); }',
    fragmentShader: 'uniform float tag; varying vec3 c; varying float w, r; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; q = mat2(cos(r), sin(r), -sin(r), cos(r)) * q; q.x = abs(q.x) / w; float a = max(step(length((q - vec2(0.48, -0.28)) * vec2(1.0, 1.25)), 0.46), step(length(q - vec2(0.36, 0.38)), 0.32)), l = step(q.x * w, 0.07) * step(abs(q.y), 0.55); if (max(a, l) * tag < 0.5) discard; gl_FragColor = vec4(mix(c * (1.0 - 0.45 * step(0.36, length((q - vec2(0.48, -0.28)) * vec2(1.0, 1.25))) * step(q.y, 0.05)), vec3(0.12, 0.08, 0.07), l), 1.0);\n#include <colorspace_fragment>\n }' }))); falter.renderOrder = 7; wiese.add(falter);

  function neu() {
    const r = zufall(523); let n = 0; const beete = [];
    for (let i = 0; i < Q.blumen * 9 && n < Q.blumen; i++) { const x = r() * N, z = r() * ZE, w = Math.sin(x * 0.43 + 1.3) * Math.cos(z * 0.39) + 0.6 * Math.sin((x - z) * 0.27 + 2), c = r(), s = r();   // dense patches with a colour of their own
      if (w < 0.62 && c > 0.05 || !frei(x, z, 0.3)) continue; const y = hoehe(x, z); if (y > 1.9) continue;
      blumen.setMatrixAt(n, M.compose(P.set(x, y, z), K.setFromAxisAngle(S.set(0, 1, 0), s * 6.28), S.setScalar(0.8 + s * 0.6))); const art = Math.floor((Math.sin(x * 0.16) + Math.cos(z * 0.18) + 2) * 1.5);
      blumen.setColorAt(n++, farbe.set(BLUETEN[(art + (c * 40 % 1 < 0.25 ? 1 + Math.floor(s * 5) : 0)) % 6])); if (n % 7 === 0) beete.push([x, y, z]); }
    blumen.count = n; blumen.instanceMatrix.needsUpdate = true; if (blumen.instanceColor) blumen.instanceColor.needsUpdate = true;
    for (let i = 0; i < fn; i++) { const b = beete[Math.floor(r() * beete.length)] ?? [0, -1, 0]; fp.set(b, i * 3); farbe.set(FALTER[i % 5]).toArray(fc, i * 3); fk[i] = r() * 6.28; } for (const k of ['position', 'farbe', 'k']) fg.attributes[k].needsUpdate = true;
    arten.forEach(({ a, m, l }, j) => { l.length = 0; const q = zufall(91 + j * 17);
      for (let i = 0; i < Q.tiere * 60 && l.length < Q.tiere; i++) { const x = q() * N, z = q() * ZE, w = a.weit * (0.7 + q() * 0.4), k = q(); if (!frei(x, z, w + 0.35) || hoehe(x, z) > 1.2) continue;   // the whole patch is meadow: nobody grazes through a house
        for (let h = 0; h < 1 + Math.floor(k * 3) && l.length < Q.tiere; h++) l.push({ x, z, w, k: q() * 100, s: a.gross * (0.85 + q() * 0.35), f: a.farben[Math.floor(q() * 4)] }); }   // small herds
      m.forEach((im, t) => { im.count = l.length; l.forEach((e, i) => im.setColorAt(i, farbe.set(a.takt === 9 && t > 0 ? '#ffffff' : e.f))); if (im.instanceColor) im.instanceColor.needsUpdate = true; }); });
  }
  const hash = v => { const s = Math.sin(v * 91.7) * 4375.85; return s - Math.floor(s); };
  const ziel = (e, i) => { const a = hash(e.k + i) * 6.283, d = Math.sqrt(hash(e.k * 1.7 + i * 3.1)) * e.w; return [e.x + Math.cos(a) * d, e.z + Math.sin(a) * d]; };
  function update(t, nacht) {
    uF.t.value = t; uF.tag.value = 1 - nacht; falter.visible = nacht < 0.5;
    for (const { a, m, l } of arten) { l.forEach((e, i) => { const takt = 5 + e.k % 4, u = t / takt + e.k, j = Math.floor(u), f = u - j, [ax, az] = ziel(e, j), [bx, bz] = ziel(e, j + 1), weg = Math.hypot(bx - ax, bz - az), dauer = Math.min(0.75, weg / a.tempo / takt), g = Math.min(1, f / dauer), geht = g < 1;   // walk, then graze until the next goal
        const v = g * g * (3 - 2 * g), x = ax + (bx - ax) * v, z = az + (bz - az) * v, [cx, cz] = ziel(e, j - 1), w0 = Math.atan2(ax - cx, az - cz), w1 = Math.atan2(bx - ax, bz - az), dw = Math.atan2(Math.sin(w1 - w0), Math.cos(w1 - w0)), wi = w0 + dw * Math.min(1, f * 7);
        const schritt = geht ? Math.sin(t * a.takt + e.k) : 0, hub = a.sprung ? Math.abs(schritt) * a.sprung : 0, frisst = geht ? 0 : Math.min(1, (f - dauer) * takt * 1.5) * (0.75 + 0.25 * Math.sin(t * 3 + e.k)) * (a.sprung ? 0.35 : 1);
        M.compose(P.set(x, hoehe(x, z) + hub, z), K.setFromAxisAngle(S.set(0, 1, 0), wi), S.setScalar(e.s)); m[0].setMatrixAt(i, M);
        m[1].setMatrixAt(i, M2.makeRotationFromEuler(E.set(frisst * 0.95 + schritt * 0.08, 0, 0)).setPosition(0, a.kopf[0] - frisst * a.kopf[0] * 0.38, a.kopf[1] + frisst * 0.02).premultiply(M));
        for (const s of [0, 1]) m[2 + s].setMatrixAt(i, M2.makeRotationFromEuler(E.set((s ? -1 : 1) * schritt * 0.5, 0, 0)).setPosition(0, a.bein, 0).premultiply(M)); }); for (const im of m) im.instanceMatrix.needsUpdate = true; } }
  return { neu, update, gruppe: wiese };
}
