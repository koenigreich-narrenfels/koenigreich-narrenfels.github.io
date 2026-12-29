// Copied unchanged from Engine/live/quelle/index.html (extract of 2026-12-25): cinema, horse stable, big school, tractor. Do not edit; the wrappers are in ../bestand.mjs.
export function original(THREE, h) {
  const { box, rbox, smat } = h, WINDOWS = [], DAYNIGHT = { night: h.nacht ?? 0 }, SCHULE = { cx: 0, cz: 0 }, scene = { add() {} }, mergeStatic = () => {}, hashName = () => 0;
const tractorWheels = [];
const cinSph = new THREE.SphereGeometry(1, 8, 6), cinCyl = new THREE.CylinderGeometry(1, 1, 1, 8);
function signBoard(text, bg, fg, w, h, font = 46, back = false, res = 512) {
  const c = document.createElement('canvas'); c.width = res; c.height = Math.round(res * h / w);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  const b = res / 512; x.strokeStyle = fg; x.lineWidth = 10 * b; x.strokeRect(12 * b, 12 * b, c.width - 24 * b, c.height - 24 * b);
  font *= b; x.font = `bold ${font}px system-ui`;
  while (font > 10 && x.measureText(text).width > c.width - 64 * b) { font -= 2; x.font = `bold ${font}px system-ui`; }   // never touch the frame
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2 + 2 * b);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const side = smat(new THREE.Color(bg).getHex());
  const face = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.35 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [side, side, side, side, face, back ? face : side]);
  m.castShadow = true; return m;
}
function buildCinema(title) {
  const g = new THREE.Group(), sph = cinSph, cyl = cinCyl;
  const put = (geo, c, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, typeof c === 'number' ? smat(c) : c); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const glow = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 });
  put(rbox, 0x8a1f2a, 0, 0.5, -0.15, 1.5, 1.0, 1.2);                 // hall
  put(box, 0x4a1016, 0, 1.03, -0.15, 1.58, 0.07, 1.28);              // flat roof rim
  put(box, 0x2d2d2d, 0, 0.26, 0.455, 0.42, 0.5, 0.02);               // glass doors
  put(box, 0xf2c12e, 0, 0.26, 0.46, 0.02, 0.5, 0.025);
  const sign = signBoard(title, '#1d1d2b', '#f2c12e', 1.36, 0.3, 60, true); sign.position.set(0, 0.78, 0.5); g.add(sign);   // marquee
  for (let i = 0; i < 10; i++) for (const y of [0.61, 0.95]) put(sph, glow(0xffe08a), -0.66 + i * 0.147, y, 0.53, 0.03, 0.03, 0.03);   // bulbs
  for (const x of [-0.5, 0.5]) {                                     // film posters in lit frames
    put(box, 0xf2c12e, x, 0.32, 0.456, 0.3, 0.42, 0.02);
    put(box, x < 0 ? 0x2f6fb0 : 0x3a8a4a, x, 0.32, 0.468, 0.24, 0.36, 0.01);
  }
  put(box, 0xc0392b, 0, 0.012, 0.7, 0.34, 0.02, 0.5);               // red carpet
  for (const x of [-0.24, 0.24]) { put(cyl, 0xd4af37, x, 0.12, 0.72, 0.025, 0.22, 0.025); }   // rope posts
  put(box, 0xb22234, 0, 0.2, 0.72, 0.48, 0.015, 0.015);             // velvet rope
  for (const x of [-0.04, 0.04]) put(sph, 0xd4af37, x, 0.26, 0.475, 0.016, 0.016, 0.016);   // door handles
  put(box, 0xb9afa0, 0, 0.02, 0.5, 0.5, 0.04, 0.12);                  // entrance step
  put(cyl, 0xd4af37, 0.55, 1.2, -0.15, 0.12, 0.05, 0.12).rotation.x = Math.PI / 2;   // film reel on the roof
  put(cyl, 0x4a1016, 0.55, 1.2, -0.15, 0.05, 0.06, 0.05).rotation.x = Math.PI / 2;
  put(box, 0x4a1016, 0.55, 1.13, -0.15, 0.04, 0.12, 0.04);           // its stand
  put(rbox, 0xf4efe2, 0.68, 0.22, 0.68, 0.26, 0.44, 0.26);          // ticket booth
  put(box, 0x2f6fb0, 0.68, 0.3, 0.82, 0.12, 0.1, 0.01);              // booth window
  put(box, 0x8a1f2a, 0.68, 0.47, 0.68, 0.3, 0.06, 0.3);
  return g;
}
const horses = [];
function buildStable(name) {
  const g = new THREE.Group(), wood = smat(0x9b4a32), trim = smat(0xf4efe2), dark = smat(0x5a3a22);
  const put = (geo, m, x, y, z, sx, sy, sz, parent = g) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  // barn at the back (-x half): three walls, a gable roof, hay inside
  put(box, wood, -0.62, 0.3, 0, 0.06, 0.6, 1.1); put(box, wood, -0.36, 0.3, -0.52, 0.56, 0.6, 0.06); put(box, wood, -0.36, 0.3, 0.52, 0.56, 0.6, 0.06);
  for (const z of [-0.52, 0.52]) put(box, trim, -0.08, 0.3, z, 0.05, 0.62, 0.08);
  const roof = put(new THREE.CylinderGeometry(0.42, 0.42, 1.24, 3), dark, -0.36, 0.78, 0, 1.05, 1, 1); roof.rotation.x = -Math.PI / 2; roof.rotation.z = Math.PI / 2;
  put(box, smat(0x4a6fa5), 0.78, 0.06, 0.72, 0.3, 0.12, 0.12); put(box, smat(0x6fb3d8), 0.78, 0.115, 0.72, 0.26, 0.01, 0.08);   // water trough
  put(rbox, smat(0xe2c46a), -0.44, 0.1, -0.22, 0.26, 0.18, 0.2); put(rbox, smat(0xe2c46a), -0.44, 0.1, 0.12, 0.26, 0.18, 0.2);   // hay bales
  // paddock fence around the front (+x half)
  const fence = smat(0xf4efe2), x0 = -0.05, x1 = 0.88, z0 = -0.85, z1 = 0.85;
  for (let x = x0; x <= x1 + 1e-6; x += 0.31) for (const z of [z0, z1]) put(box, fence, x, 0.14, z, 0.04, 0.28, 0.04);
  for (let z = z0; z <= z1 + 1e-6; z += 0.34) put(box, fence, x1, 0.14, z, 0.04, 0.28, 0.04);
  for (const y of [0.13, 0.24]) { for (const z of [z0, z1]) put(box, fence, (x0 + x1) / 2, y, z, x1 - x0, 0.025, 0.025); put(box, fence, x1, y, 0, 0.025, 0.025, z1 - z0); }
  // the horse: brown with a dark mane, nose along +x
  const hg = new THREE.Group(); g.add(hg);
  const coat = smat(0x8b5a2b), mane = smat(0x2e2219), legs = [];
  put(rbox, coat, 0, 0.3, 0, 0.36, 0.15, 0.13, hg);
  for (const [lx, lz] of [[0.13, 0.045], [0.13, -0.045], [-0.13, 0.045], [-0.13, -0.045]]) {
    const hip = new THREE.Group(); hip.position.set(lx, 0.26, lz); hg.add(hip); legs.push(hip);
    put(box, coat, 0, -0.11, 0, 0.04, 0.22, 0.04, hip); put(box, mane, 0, -0.215, 0, 0.045, 0.03, 0.045, hip);
  }
  const neck = new THREE.Group(); neck.position.set(0.16, 0.34, 0); hg.add(neck);
  put(box, coat, 0.04, 0.08, 0, 0.07, 0.18, 0.07, neck).rotation.z = -0.45;
  put(box, mane, 0.01, 0.1, 0, 0.03, 0.18, 0.075, neck).rotation.z = -0.45;
  const head = put(rbox, coat, 0.12, 0.17, 0, 0.16, 0.07, 0.07, neck); head.rotation.z = -0.35;
  for (const ez of [-0.022, 0.022]) put(box, coat, 0.07, 0.24, ez, 0.02, 0.05, 0.02, neck);   // ears
  for (const ez of [-0.037, 0.037]) put(cinSph, 0x111111, 0.17, 0.2, ez, 0.014, 0.014, 0.008, neck);   // eyes
  put(rbox, smat(0xd8c8b0), 0.2, 0.15, 0, 0.04, 0.05, 0.06, neck);   // pale muzzle
  const tail = new THREE.Group(); tail.position.set(-0.18, 0.33, 0); hg.add(tail);
  put(box, mane, -0.02, -0.08, 0, 0.035, 0.18, 0.035, tail).rotation.z = 0.3;
  horses.push({ hg, legs, neck, tail, p: hashName(name) % 7 });
  return g;
}
function buildSchule() {
  const g0 = new THREE.Group(); g0.position.set(SCHULE.cx, 0, SCHULE.cz);   // local +z = south = the front, +x = east
  const put = (geo, m, px, py, pz, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g0.add(o); return o; };
  const plaster = smat(0xf0dcb0), brick = smat(0xa8523c), trim = smat(0xf8f4e8), stone = smat(0xcfc6b4), roof = smat(0x8a3b2e), gold = smat(0xd4a83a);
  const dark = smat(0x5a3a22), paving = smat(0x8d949b), white = smat(0xffffff);
  const lit = (c, e) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 1.9 * DAYNIGHT.night, roughness: 0.3 }); WINDOWS.push(m); return m; };
  const glass = lit(0x9fd3e8, 0xffd27a), clockFace = lit(0xffffff, 0xffe9a8);
  const F = 0.9, W = 3.0, H1 = 0.8, H2 = 1.6;   // front face, half width, floor heights
  // main wing: brick plinth, plaster storeys, floor band, hip-less gable roof along x
  put(box, brick, 0, 0.07, 0, 6.2, 0.14, 1.9);
  put(rbox, plaster, 0, H2 / 2, 0, 2 * W, H2, 1.8);
  put(box, stone, 0, H1, 0, 6.1, 0.04, 1.86);
  const tri = new THREE.Shape([new THREE.Vector2(-1.05, 0), new THREE.Vector2(1.05, 0), new THREE.Vector2(0, 0.58)]);
  const gable = new THREE.ExtrudeGeometry(tri, { depth: 6.4, bevelEnabled: false }); gable.translate(0, 0, -3.2); gable.rotateY(Math.PI / 2);   // ridge along x
  put(gable, roof, 0, H2, 0);
  // gym wing on the east end: brick, flat roof
  put(rbox, brick, 3.9, 0.55, 0, 1.8, 1.1, 1.8); put(box, stone, 3.9, 1.12, 0, 1.9, 0.05, 1.9);
  const win = (x, y, z, face, w = 0.42, h = 0.4) => {   // frame, glass, mullions, sill; face 'z' = front (+z), 'x' = east (+x)
    if (face === 'z') {
      put(box, trim, x, y, z + F + 0.004, w + 0.06, h + 0.06, 0.012); put(box, glass, x, y, z + F + 0.012, w, h, 0.02);
      put(box, trim, x, y, z + F + 0.024, 0.012, h, 0.01); put(box, trim, x, y, z + F + 0.024, w, 0.012, 0.01); put(box, stone, x, y - h / 2 - 0.04, z + F + 0.03, w + 0.1, 0.03, 0.07);
    } else {
      put(box, trim, x + 0.004, y, z, 0.012, h + 0.06, w + 0.06); put(box, glass, x + 0.012, y, z, 0.02, h, w);
      put(box, trim, x + 0.024, y, z, 0.01, h, 0.012); put(box, trim, x + 0.024, y, z, 0.01, 0.012, w); put(box, stone, x + 0.03, y - h / 2 - 0.04, z, 0.07, 0.03, w + 0.1);
    }
  };
  // front windows: 3 per side and storey; the entrance sits in the middle
  for (const wx of [-2.7, -1.9, -1.1, 1.1, 1.9, 2.7]) { win(wx, 0.47, 0, 'z'); win(wx, 1.2, 0, 'z'); }
  for (const wx of [3.45, 4.35]) win(wx, 0.62, 0.0, 'z', 0.5, 0.5);   // gym front
  for (const wz of [-0.4, 0.4]) win(4.8, 0.62, wz, 'x', 0.5, 0.5);
  // entrance: surround, double door, steps, canopy on two pillars, sign
  put(box, stone, 0, 0.47, F + 0.003, 0.62, 0.66, 0.012); put(box, dark, 0, 0.47, F + 0.012, 0.5, 0.62, 0.02); put(box, trim, 0, 0.47, F + 0.024, 0.012, 0.62, 0.01);
  for (const dx of [-0.05, 0.05]) put(new THREE.SphereGeometry(0.02, 6, 5), gold, dx, 0.46, F + 0.04);
  put(box, stone, 0, 0.025, F + 0.3, 1.2, 0.05, 0.6); put(box, stone, 0, 0.05, F + 0.175, 1.0, 0.1, 0.35); put(box, stone, 0, 0.07, F + 0.075, 0.8, 0.14, 0.15);
  put(box, trim, 0, 0.86, F + 0.3, 1.0, 0.05, 0.6);
  for (const px of [-0.42, 0.42]) put(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), trim, px, 0.45, F + 0.55);
  const sign = signBoard('Große Schule', '#1d3557', '#ffd98a', 1.5, 0.28, 60); sign.position.set(0, 1.2, F + 0.03); g0.add(sign);
  // bell tower with a clock on the two faces the camera sees, belfry arches, pyramid cap
  put(rbox, plaster, 0, 2.15, 0.15, 0.62, 1.1, 0.62); put(box, stone, 0, 2.72, 0.15, 0.74, 0.05, 0.74);
  const cap = put(new THREE.ConeGeometry(0.5, 0.55, 4), roof, 0, 3.02, 0.15); cap.rotation.y = Math.PI / 4;
  put(new THREE.SphereGeometry(0.04, 8, 6), gold, 0, 3.33, 0.15);
  for (const [fx, fz, ry] of [[0, 0.15 + 0.31, 0], [0.31, 0.15, Math.PI / 2]]) {
    const ring = put(new THREE.TorusGeometry(0.17, 0.02, 6, 20), gold, fx, 2.2, fz + (ry ? 0 : 0.005)); ring.rotation.y = ry;
    const face = put(new THREE.CircleGeometry(0.16, 20), clockFace, fx + (ry ? 0.006 : 0), 2.2, fz + (ry ? 0 : 0.006)); face.rotation.y = ry;
    put(box, dark, fx + (ry ? 0.012 : 0), 2.24, fz + (ry ? 0 : 0.012), ry ? 0.01 : 0.02, 0.1, ry ? 0.02 : 0.01); put(box, dark, fx + (ry ? 0.012 : 0.03), 2.2, fz + (ry ? 0.03 : 0.012), ry ? 0.01 : 0.08, 0.02, ry ? 0.08 : 0.01);
    put(box, dark, fx + (ry ? 0.006 : 0), 2.52, fz + (ry ? 0 : 0.006), ry ? 0.012 : 0.16, 0.2, ry ? 0.16 : 0.012);   // belfry arch
  }
  // schoolyard: paving, basketball hoop, benches, trees, bushes by the entrance
  put(box, paving, 0.85, 0.018, 2.1, 8.3, 0.036, 1.6);
  for (const lx of [0.2, 2.4]) put(box, white, lx, 0.04, 2.1, 0.02, 0.008, 1.3);   // painted lines
  put(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), smat(0x555555), 4.75, 0.4, 2.1); put(box, white, 4.7, 0.8, 2.1, 0.025, 0.24, 0.34);
  const ring = put(new THREE.TorusGeometry(0.07, 0.009, 5, 14), smat(0xe8742c), 4.6, 0.72, 2.1); ring.rotation.x = Math.PI / 2;
  const wood = smat(0x9b6a3c);
  for (const bx of [-1.6, 1.4]) { put(box, wood, bx, 0.17, 2.7, 0.6, 0.03, 0.14); put(box, wood, bx, 0.28, 2.77, 0.6, 0.1, 0.02); for (const s of [-0.25, 0.25]) put(box, dark, bx + s, 0.08, 2.7, 0.03, 0.16, 0.12); }
  const trunk = smat(0x6b4a2f), leaves = [smat(0x5aa04a), smat(0x4d8f3f), smat(0x6bb35a)];
  [[-3.9, 0.3, 1.1], [-3.6, 2.2, 0.9], [5.6, 0.4, 1.0], [5.3, 2.5, 0.8]].forEach(([tx, tz, s], i) => {
    put(new THREE.CylinderGeometry(0.04 * s, 0.055 * s, 0.34 * s, 6), trunk, tx, 0.17 * s, tz);
    put(new THREE.IcosahedronGeometry(0.26 * s, 0), leaves[i % 3], tx, 0.5 * s, tz); put(new THREE.IcosahedronGeometry(0.18 * s, 0), leaves[(i + 1) % 3], tx + 0.1 * s, 0.7 * s, tz - 0.05 * s);
  });
  for (const bx of [-0.95, 0.95]) put(new THREE.IcosahedronGeometry(0.13, 0), leaves[0], bx, 0.1, F + 0.15);
  mergeStatic(g0);   // one draw call per material; the sign (multi-material) stays its own mesh
  const tg = new THREE.Group(); tg.position.set(0, 3.7, 0.15); g0.add(tg); g0.userData.teachers = ''; g0.userData.tg = tg;
  scene.add(g0); return g0;
}
const traktor = () => {
const tractor = new THREE.Group();
{
  const g = new THREE.Group(); g.scale.setScalar(1.25); tractor.add(g);
  const green = smat(0x4f7a3a), dark = smat(0x2b2f2a), tire = smat(0x1f1f1f), rim = smat(0xc62828);
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fc7d6, roughness: 0.2, transparent: true, opacity: 0.55 });
  const put = (geo, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  put(rbox, green, 0.13, 0.27, 0, 0.36, 0.17, 0.21);     // hood, nose along +x
  put(box, dark, 0.315, 0.26, 0, 0.02, 0.12, 0.17);      // grille
  put(box, smat(0x8f949a), 0.35, 0.16, 0, 0.06, 0.08, 0.16);   // front weight
  put(rbox, green, -0.12, 0.25, 0, 0.27, 0.11, 0.3);     // cab floor
  put(box, glass, -0.12, 0.43, 0, 0.23, 0.22, 0.27);     // cab glass
  for (const [x, z] of [[-0.235, -0.135], [-0.235, 0.135], [-0.005, -0.135], [-0.005, 0.135]]) put(box, dark, x, 0.43, z, 0.02, 0.24, 0.02);   // cab posts
  put(rbox, green, -0.12, 0.565, 0, 0.3, 0.04, 0.33);    // roof
  put(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 8), dark, 0.19, 0.44, -0.07, 1, 1, 1);   // exhaust
  put(new THREE.SphereGeometry(0.045, 12, 10), smat(0xf1c27d), -0.1, 0.43, 0, 1, 1, 1);      // driver
  put(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 12), smat(0xe2c46a), -0.1, 0.475, 0, 1, 1, 1);   // straw hat
  for (const s of [-1, 1]) put(box, green, -0.15, 0.335, s * 0.2, 0.3, 0.03, 0.1);       // rear fenders
  const wheel = (x, r, w, z) => {
    const hub = new THREE.Group(); hub.position.set(x, r, z); g.add(hub); hub.userData.r = r * 1.25;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), tire); t.rotation.x = Math.PI / 2; t.castShadow = true; hub.add(t);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.58, r * 0.58, w + 0.006, 10), rim); m.rotation.x = Math.PI / 2; hub.add(m);
    tractorWheels.push(hub);
  };
  for (const s of [-1, 1]) { wheel(-0.15, 0.16, 0.08, s * 0.2); wheel(0.21, 0.09, 0.06, s * 0.15); }
}
return tractor; };
  return { buildCinema, buildStable, buildSchule, traktor, horses, tractorWheels };
}
