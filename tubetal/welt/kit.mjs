// Small construction kit for detailed buildings of the free world: every part goes into ONE vertex-coloured mesh plus one glowing mesh
// (windows, lamps, fire), so a building costs two draw calls however detailed it is.
//   const k = kit({ THREE, mergeGeometries, gluehen });  k.box('#c9a46a', x, y, z, w, h, d, { ry });  ...  return k.fertig('name');
// Units as in the towns: a person is 0.5 high, a home about 1.5 x 1.5, y = 0 is the ground, the front looks to +z.
// `y` is always the BOTTOM of a part (only `kugel` and `fenster` take their centre). Turns are in radians: ry round the upright axis, rx and rz tilt.
const mat = new WeakMap();
const streu = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

export function kit({ THREE, mergeGeometries, gluehen }) {
  const teile = [], licht = [], fertige = [], C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  let platz = null;   // where k.stelle() puts the parts of a smaller thing
  const lege = (g, farbe, x, y, z, { rx = 0, ry = 0, rz = 0, glanz = false, ton = 0.06, verlauf = 0.16 } = {}) => {
    if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.deleteAttribute('normal');
    g.computeBoundingBox(); const { min, max } = g.boundingBox, hoch = max.y - min.y || 1, p = g.attributes.position, n = p.count, v = new Float32Array(n * 3);
    C.set(farbe).offsetHSL(0, 0, (streu(x, y, z) - 0.5) * ton);   // no two boards have quite the same colour, and everything is a little darker towards its foot
    for (let i = 0; i < n; i++) { const f = 1 - verlauf + verlauf * 1.35 * (p.getY(i) - min.y) / hoch; v.set([C.r * f, C.g * f, C.b * f], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(v, 3)); g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S)); if (platz) g.applyMatrix4(platz); (glanz ? licht : teile).push(g); return k; };
  const auf = (g, h) => g.translate(0, h / 2, 0);
  const prisma = (w, h, d) => { const a = w / 2, b = d / 2, v = [[-a, 0, b], [a, 0, b], [0, h, b], [-a, 0, -b], [a, 0, -b], [0, h, -b]], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 1, 2, 4, 3, 5, 1, 4, 5, 1, 5, 2, 3, 0, 2, 3, 2, 5, 3, 4, 1, 3, 1, 0].flatMap(i => v[i])), 3)); return g; };
  const k = {
    box: (f, x, y, z, w, h, d, o) => lege(auf(new THREE.BoxGeometry(w, h, d), h), f, x, y, z, o),
    // round post, tower, barrel; o.oben = radius at the top, o.seg = corners
    rund: (f, x, y, z, r, h, o = {}) => lege(auf(new THREE.CylinderGeometry(o.oben ?? r, r, h, o.seg ?? 10), h), f, x, y, z, o),
    kegel: (f, x, y, z, r, h, o = {}) => lege(auf(new THREE.ConeGeometry(r, h, o.seg ?? 10), h), f, x, y, z, o),
    kugel: (f, x, y, z, r, o = {}) => lege(new THREE.IcosahedronGeometry(r, o.fein ?? 1).scale(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1), f, x, y, z, o),
    ring: (f, x, y, z, r, dicke, o = {}) => lege(new THREE.TorusGeometry(r, dicke, 6, o.seg ?? 14, o.bogen ?? Math.PI * 2), f, x, y, z, o),
    // solid gable (walls under the roof); ridge along z
    giebel: (f, x, y, z, w, h, d, o) => lege(prisma(w, h, d), f, x, y, z, o),
    // two roof boards with overhang on a gable of width w and height h; o.dick = thickness, o.ueber = overhang; ridge along z, o.quer = along x
    dach(f, x, y, z, w, h, d, o = {}) { const dick = o.dick ?? 0.07, ue = o.ueber ?? 0.12, a = Math.atan2(h, w / 2), l = Math.hypot(h, w / 2) + ue, ry = (o.ry ?? 0) + (o.quer ? Math.PI / 2 : 0), c = Math.cos(ry), s = Math.sin(ry);
      for (const t of [-1, 1]) { const n = o.reihen ?? 3; for (let i = 0; i < n; i++) { const u = l * (i + 0.5) / n, mx = t * u * Math.cos(a), my = y + h - u * Math.sin(a) + dick * 0.4 + (n - 1 - i) * -0.006 + i * 0.012;   // rows of shingle or straw, each a little above the next
        lege(new THREE.BoxGeometry(l / n * 1.06, dick, d + 2 * ue), f, x + mx * c, my, z - mx * s, { ...o, ry, rz: -t * a, rx: 0 }); } }
      lege(new THREE.BoxGeometry(dick * 1.6, dick * 1.3, d + 2 * ue + 0.04), o.first ?? f, x, y + h + dick * 0.75, z, { ry }); return k; },
    // four-sided pointed roof
    walm: (f, x, y, z, w, h, d, o = {}) => lege(auf(new THREE.ConeGeometry(Math.SQRT1_2, h, 4).rotateY(Math.PI / 4), h).scale(w, 1, d), f, x, y, z, o),
    // window with frame and cross on a wall that looks to ry (0 = +z); x, y, z = its middle on the wall
    fenster(x, y, z, w = 0.2, h = 0.24, o = {}) { const ry = o.ry ?? 0, c = Math.cos(ry), s = Math.sin(ry), q = (a, b, t, bw, bh, bd, f, glanz) => lege(new THREE.BoxGeometry(bw, bh, bd), f, x + a * c + t * s, y + b, z - a * s + t * c, { ry, glanz, verlauf: 0 }), r = o.rahmen ?? '#fff3dc', e = 0.028;
      q(0, 0, 0.012, w, h, 0.02, o.glas ?? '#ffd98a', true); for (const t of [-1, 1]) { q(t * w / 2, 0, 0.02, e, h + e, 0.045, r); q(0, t * h / 2, 0.02, w + e, e, 0.045, r); } if (o.kreuz !== false) { q(0, 0, 0.026, e * 0.6, h, 0.02, r); q(0, 0, 0.026, w, e * 0.6, 0.02, r); }
      if (o.laden) for (const t of [-1, 1]) q(t * (w / 2 + 0.055), 0, 0.018, 0.08, h + 0.02, 0.025, o.laden); if (o.kasten) { q(0, -h / 2 - 0.045, 0.06, w + 0.06, 0.06, 0.08, '#8a5a34'); for (let i = 0; i < 4; i++) q((i - 1.5) * w / 4, -h / 2 + 0.005, 0.06, 0.05, 0.05, 0.05, ['#ff6f91', '#ffd84d', '#ffffff', '#ff8f4a'][i]); } return k; },
    tuer(f, x, y, z, w = 0.26, h = 0.44, o = {}) { const ry = o.ry ?? 0, c = Math.cos(ry), s = Math.sin(ry), q = (a, b, t, bw, bh, bd, g) => lege(auf(new THREE.BoxGeometry(bw, bh, bd), bh), g, x + a * c + t * s, y + b, z - a * s + t * c, { ry }), r = o.rahmen ?? '#5b3a22';
      q(0, 0, 0.012, w, h, 0.03, f); for (const t of [-1, 1]) q(t * (w / 2 + 0.02), 0, 0.02, 0.045, h + 0.04, 0.05, r); q(0, h, 0.02, w + 0.1, 0.05, 0.06, r); q(w * 0.3, h * 0.45, 0.035, 0.03, 0.03, 0.03, '#e8c25a'); for (const b of [0.2, 0.72]) q(0, h * b, 0.028, w * 0.9, 0.025, 0.015, '#3b3f48'); if (o.stufe !== false) q(0, 0, 0.1, w + 0.14, 0.045, 0.16, '#b7ae9e'); return k; },
    // battlements along a straight wall top from [x0, z0] to [x1, z1]
    zinnen(f, x0, z0, x1, z1, y, o = {}) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(l / (o.weite ?? 0.24))), ry = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.box(f, x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, l / n * 0.58, o.hoch ?? 0.14, o.dick ?? 0.12, { ry }); } return k; },
    mauer(f, x0, z0, x1, z1, h, dick = 0.18, o = {}) { const l = Math.hypot(x1 - x0, z1 - z0); return k.box(f, (x0 + x1) / 2, o.y ?? 0, (z0 + z1) / 2, l + dick * 0.6, h, dick, { ry: Math.atan2(-(z1 - z0), x1 - x0), ...o }); },
    licht: (f, x, y, z, w, h = w, d = w) => lege(auf(new THREE.BoxGeometry(w, h, d), h), f, x, y, z, { glanz: true, verlauf: 0 }),
    fahne: (f, x, y, z, hoch = 0.9, o = {}) => { k.rund('#6e4b2c', x, y, z, 0.018, hoch, { seg: 5 }); k.box(f, x + 0.16, y + hoch - 0.2, z, 0.3, 0.18, 0.02, o); return k.box(o.zwei ?? '#fff3dc', x + 0.16, y + hoch - 0.135, z, 0.3, 0.05, 0.024); },
    // everything drawn inside f(k) stands at x, y, z, turned by ry and scaled: a cottage inside a village, a cart in a yard
    stelle(x, z, ry, f, { y = 0, s = 1 } = {}) { const alt = platz, m = new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z); platz = alt ? alt.clone().multiply(m) : m; f(k); platz = alt; return k; },
    THREE, modell(g) { fertige.push(g); return k; },   // a finished model stands in the building as it is
    get anzahl() { return teile.length + licht.length; },
    fertig(name = '') {
      let m = mat.get(THREE); if (!m) mat.set(THREE, m = { fest: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86 }), glanz: gluehen?.(0xffd27a, true) ?? new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 0.9, flatShading: true }) });
      const g = new THREE.Group(); g.name = name; if (fertige.length) g.add(...fertige);
      for (const [l, stoff, schatten] of [[teile, m.fest, true], [licht, m.glanz, false]]) { if (!l.length) continue; const geo = mergeGeometries(l); geo.computeVertexNormals(); l.forEach(q => q.dispose()); const q = new THREE.Mesh(geo, stoff); q.castShadow = q.receiveShadow = schatten; g.add(q); }
      return g; },
  };
  return k;
}
