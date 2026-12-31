// City bus of Tubetal, nose to +z, wheels on y = 0, 0.5 units = 1.75 m. No imports: the same file runs in the films (Filmbibliothek/tubetal)
// and on the live page (stadtbau/tubetal). Change it in one place and copy it to the other.
export function busModell(T, { L = 3, B = .73, farbe = 0xf5b81f, dach = 0xfff4dc, achsen = [L / 2 - .7, -L / 2 + .82], linie = '1  RATHAUS', seite = 'STADTBUS TUBETAL', nummer = 'TT 12', fahrer = false } = {}) {
  const HP = Math.PI / 2, R = .125, object = new T.Group(), lagen = new Map(), b2 = B / 2, l2 = L / 2;
  const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .55, ...o }), M = {
    lack: mat(farbe, { roughness: .35 }), dach: mat(dach, { roughness: .4 }), dunkel: mat(0x24272e), gummi: mat(0x1b1c20, { roughness: .9 }), stahl: mat(0xc9ccd2, { roughness: .3, metalness: .4 }), rot: mat(0xd9402e), sitz: mat(0x2f6fb0), stange: mat(0xf5b81f), haut: mat(0xf2c49b), jacke: mat(0x1f3557),
    glas: mat(0x8fc9e4, { roughness: .08, transparent: true, opacity: .38, depthWrite: false }), tuerglas: mat(0xa9dcee, { roughness: .1 }), hell: mat(0xfff0bd, { emissive: 0xffe9a8, emissiveIntensity: .8 }), rueck: mat(0xe03a2a, { emissive: 0xe03a2a, emissiveIntensity: .6 }), blink: mat(0xff9a2a, { emissive: 0xff8a1a, emissiveIntensity: .4 }) };
  // every part is baked into one mesh per material and group, so the whole bus stays below 25 draw calls
  const teil = (m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ziel = object) => {
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
    if (!lagen.has(ziel)) lagen.set(ziel, new Map()); const je = lagen.get(ziel); je.has(m) ? je.get(m).push(g) : je.set(m, [g]);
  };
  const fertig = () => { for (const [ziel, je] of lagen) for (const [m, gs] of je) {
    const n = gs.reduce((s, g) => s + g.attributes.position.count, 0), geo = new T.BufferGeometry();
    for (const [name, d] of [['position', 3], ['normal', 3]]) { const a = new Float32Array(n * d); let i = 0; for (const g of gs) { a.set(g.attributes[name].array, i); i += g.attributes[name].array.length; } geo.setAttribute(name, new T.BufferAttribute(a, d)); }
    gs.forEach(g => g.dispose()); const o = new T.Mesh(geo, M[m]); o.castShadow = m !== 'glas'; o.receiveShadow = m !== 'glas'; o.userData.einzeln = true; if (m === 'glas') o.renderOrder = 2; ziel.add(o);
  } };
  const umriss = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -HP, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, HP); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, HP, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  // block with round corners: w and h of the face, t = depth, r = corner radius, b = soft edge
  const block = (w, h, t, r, b) => { const g = new T.ExtrudeGeometry(umriss(w - 2 * b, h - 2 * b, Math.max(.001, r - b)), { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, b - t / 2); return g; };
  const lage = (m, w, l, r, y0, y1, b, z = 0) => teil(m, block(w, l, y1 - y0, r, b), 0, (y0 + y1) / 2, z, -HP);          // lying layer of the body
  const kiste = (m, w, h, t, x, y, z, ziel, r = Math.min(w, h) * .3, b = Math.min(w, h, t) * .2) => teil(m, block(w, h, t, r, b), x, y, z, 0, 0, 0, ziel);
  const zyl = (m, r, h, x, y, z, rx = 0, rz = 0, ziel, n = 24) => teil(m, new T.CylinderGeometry(r, r, h, n), x, y, z, rx, 0, rz, ziel);
  const stab = (m, a, b, r = .009) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), g = new T.CylinderGeometry(r, r, d.length(), 8); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); p.add(q).multiplyScalar(.5); teil(m, g, p.x, p.y, p.z); };
  const schrift = (text, w, h, x, y, z, ry, bg, fg, licht = 0) => {
    const c = document.createElement('canvas'); c.height = 128; c.width = Math.round(128 * w / h); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    let px = 92; g.font = `800 ${px}px Arial, sans-serif`; px *= Math.min(1, c.width * .92 / g.measureText(text).width); g.font = `800 ${px}px Arial, sans-serif`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 68);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, transparent: !bg, roughness: .5, ...(licht ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: licht } : {}) })); o.position.set(x, y, z); o.rotation.y = ry; o.userData.einzeln = true; object.add(o);
  };
  // body: dark floor, painted lower half, glass all round, cream roof
  lage('dunkel', B - .05, L - .05, .1, .075, .15, .01); lage('lack', B, L, .11, .115, .41, .022); lage('dach', B + .008, L + .008, .114, .372, .402, .008);
  lage('glas', B - .03, L - .03, .1, .4, .71, 0); lage('dach', B + .006, L + .006, .115, .7, .85, .035);
  lage('stahl', .42, Math.min(.62, L * .3), .06, .845, .9, .018, -L * .18); lage('stahl', .24, .2, .04, .845, .872, .01, L * .16);
  // doors sit on the right side (-x), one or two of them
  const T0 = l2 > 1.2 ? [l2 - .28, (achsen[0] + achsen[1]) / 2 - .06] : [(achsen[0] + achsen[1]) / 2], blaetter = [];
  T0.forEach((z, j) => { kiste('dunkel', .012, .585, .35, -b2 - .001, .42, z, object, .003, .002);
    for (const s of [-1, 1]) { const g = new T.Group(); g.name = 'tuer' + j + (s < 0 ? 'a' : 'b'); g.position.set(-b2 - .012, .42, z + s * .083); object.add(g); blaetter.push([g, z, s]);
      kiste('stahl', .016, .565, .158, 0, 0, 0, g, .004, .003); kiste('tuerglas', .02, .47, .118, -.001, .02, 0, g, .004, .003); kiste('dunkel', .012, .13, .01, -.014, -.03, -s * .066, g, .003, .001); } });
  // window posts, evenly spread, none in front of a door
  const n = Math.round((L - .3) / .34), frei = z => T0.every(t => Math.abs(z - t) > .19);
  for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const z = -l2 + .15 + i * (L - .3) / n; if (s > 0 || frei(z)) kiste('dach', .022, .31, .034, s * (b2 - .012), .555, z, object, .006, .003); }
  for (const s of [-1, 1]) for (const e of [-1, 1]) zyl('dach', .02, .31, s * (b2 - .045), .555, e * (l2 - .045));
  // wheels in round arches with a painted lip
  const raeder = [], bogen = (r, innen) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI); if (innen) s.absarc(0, 0, innen, Math.PI, 0, true); return new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -.007); };
  for (const z of achsen) for (const s of [-1, 1]) { teil('dunkel', bogen(.158), s * (b2 + .001), R, z, 0, HP); teil('dach', bogen(.174, .156), s * (b2 + .004), R, z, 0, HP);
    const g = new T.Group(); g.position.set(s * (b2 - .028), R, z); object.add(g); raeder.push(g);
    zyl('gummi', R, .085, 0, 0, 0, 0, HP, g, 32); zyl('stahl', R * .62, .094, 0, 0, 0, 0, HP, g); zyl('dunkel', R * .2, .104, 0, 0, 0, 0, HP, g, 12);
    for (let i = 0; i < 6; i++) zyl('dunkel', R * .09, .1, 0, Math.cos(i * HP / 1.5) * R * .4, Math.sin(i * HP / 1.5) * R * .4, 0, HP, g, 8); }
  // front: sign, wipers, round lamps, grille, bumper, hanging mirrors
  kiste('dunkel', B - .2, .1, .02, 0, .777, l2 + .001, object, .02, .006); schrift(linie, B - .23, .075, 0, .777, l2 + .0125, 0, '#15161a', '#ffb020', .9);
  stab('dunkel', [.03, .415, l2 - .002], [.2, .56, l2 - .008], .006); stab('dunkel', [-.24, .415, l2 - .002], [-.07, .56, l2 - .008], .006);
  for (const s of [-1, 1]) { zyl('stahl', .05, .024, s * (b2 - .125), .275, l2 + .002, HP); zyl('hell', .039, .034, s * (b2 - .125), .275, l2 + .003, HP); kiste('blink', .05, .02, .016, s * (b2 - .125), .345, l2 + .002);
    stab('dunkel', [s * (b2 - .06), .74, l2 - .03], [s * (b2 + .035), .72, l2 + .075], .009); kiste('dunkel', .055, .13, .035, s * (b2 + .04), .645, l2 + .075);
    kiste('rueck', .05, .1, .018, s * (b2 - .1), .3, -l2 - .002); kiste('blink', .05, .03, .018, s * (b2 - .1), .222, -l2 - .002); }
  kiste('dunkel', B - .4, .075, .018, 0, .285, l2 + .001); for (const y of [.27, .3]) kiste('stahl', B - .44, .009, .024, 0, y, l2 + .001);
  for (const e of [-1, 1]) { kiste('stahl', B - .04, .055, .05, 0, .145, e * (l2 + .004), object, .024, .012); schrift(nummer, .17, .045, 0, .205, e * (l2 + .004), e < 0 ? Math.PI : 0, '#ffffff', '#1a1a1a'); }
  for (const y of [.265, .29, .315]) kiste('dunkel', B - .36, .011, .012, 0, y, -l2 - .001);
  const frontal = '#' + new T.Color(dach).getHexString(), sw = Math.min(1.1, Math.abs(achsen[0] - achsen[1]) - .42);
  schrift(seite, sw, sw * .1, b2 + .003, .265, (achsen[0] + achsen[1]) / 2, HP, null, '#1d3557'); if (l2 > 1.2) schrift(seite, .42, .042, -b2 - .003, .265, (achsen[0] - .174 + T0[1] + .175) / 2, -HP, null, '#1d3557');
  // inside: seats, poles, steering wheel, driver
  for (let z = -l2 + .22; z < l2 - .62; z += .27) for (const s of [-1, 1]) { if (s < 0 && !frei(z)) continue; kiste('sitz', .22, .035, .14, s * (b2 - .16), .455, z); kiste('sitz', .22, .17, .035, s * (b2 - .16), .525, z - .07); }
  for (const z of T0) for (const e of [-1, 1]) stab('stange', [-b2 + .1, .4, z + e * .19], [-b2 + .1, .71, z + e * .19], .007);
  const fx = b2 - .19, fz = l2 - .33; kiste('dunkel', .17, .2, .035, fx, .5, fz - .085); kiste('dunkel', .3, .05, .08, fx - .02, .425, l2 - .1); teil('dunkel', new T.TorusGeometry(.062, .009, 8, 24), fx, .49, fz + .135, -.7);
  if (fahrer) { teil('jacke', new T.CapsuleGeometry(.062, .05, 6, 14), fx, .475, fz); teil('haut', new T.SphereGeometry(.066, 20, 14), fx, .585, fz + .005); zyl('jacke', .069, .032, fx, .632, fz + .003); kiste('jacke', .09, .012, .055, fx, .62, fz + .07); for (const s of [-1, 1]) { stab('jacke', [fx + s * .065, .51, fz + .01], [fx + s * .05, .495, fz + .11], .018); teil('haut', new T.SphereGeometry(.02, 10, 8), fx + s * .048, .496, fz + .122); } }
  fertig();
  const tueren = a => blaetter.forEach(([g, z, s]) => { g.position.z = z + s * (.083 + a * .13); g.position.x = -b2 - .012 - Math.sin(Math.min(1, a * 4) * HP) * .014; }); tueren(0);
  return { object, raeder, r: R, tueren };
}
