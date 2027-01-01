// Resident figure of the three towns (Tubetal, Instad, Tokmond) for the portal designer.
// The figure code is copied from index.html / instad.html / tokmond.html (person(), dressFor(), hair, face, belt, shoes,
// Viking details, space suit), made parametric: skin, hair style + colour, beard, shirt colour, headgear, cloak, job.
// Nothing is cached between calls: every figure owns its geometries and materials (group.userData.dispose() frees them).
//   buildFigure(THREE, { stadt, gender, skin, hairStyle, hairColor, beard, shirt, headgear, cloak, job, tool,
//     eyes, eyeColor, brows, nose, mouth, mark, glasses, cut, pattern, shirt2, trousers, shoes, extra, hatColor })
//   the word lists live in koenigreich.html (designer); an unknown or missing word means the town's standard look.
//   colours are numbers (0xRRGGBB); gender 'männlich' | 'weiblich'; undefined colour = the town's own.
// Returns a THREE.Group standing on y = 0, facing +z. group.userData = { dispose, ausruestung: 'stadt' | tool key | '' }.

export const TOOL_KEYS = ['hammer', 'löffel', 'schwert', 'spaten', 'buch', 'stab', 'beutel', 'äxte'];

export function buildFigure(THREE, o) {
  const G = THREE, stadt = o.stadt || 'tubetal', F = o.gender === 'weiblich';
  const SKIN = o.skin ?? 0xf1c9a5, HC = o.hairColor ?? 0x6b4a2f, SH = o.shirt ?? 0x2d5da8, style = o.hairStyle || (F ? 'lang' : 'kurz');
  const hat = o.headgear && o.headgear !== 'ohne' ? o.headgear : null, beard = F ? 'kein' : (o.beard || 'kein');
  const S2 = o.shirt2 ?? 0xeee8da, cut = o.cut || (F && stadt === 'tubetal' ? 'Kleid' : ''), HF = o.hatColor;
  const HO = o.trousers ?? (cut === 'Latzhose' ? 0x2d5da8 : stadt === 'instad' ? 0x8a7a62 : 0x2b2b33);
  const GLAS = ['Raumhelm', 'Antennenhelm', 'Goldvisier', 'Katzenhelm', 'Satellitenhelm'], glas = stadt === 'tokmond' && o.headgear !== 'ohne' && (!hat || GLAS.includes(hat));   // hair must stay inside the glass
  const shade = (c, f) => new G.Color(c).multiplyScalar(f).getHex();
  const mc = new Map(), sc = new Map();
  const mat = c => { if (!mc.has(c)) mc.set(c, new G.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 })); return mc.get(c); };
  const smat = c => { if (!sc.has(c)) sc.set(c, new G.MeshStandardMaterial({ color: c, roughness: 0.8 })); return sc.get(c); };
  const glow = c => new G.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, flatShading: true });
  const SOFT = new G.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: G.DoubleSide });   // smooth: face, hair, new clothes and hats
  const BAKED = new G.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });

  // ---- bake(): parts [geometry, hex, x, y, z, sx, sy, sz, rx, rz] -> one vertex-coloured mesh geometry (own merge, no addons) ----
  const bo = new G.Object3D(), bc = new G.Color();
  function bake(parts) {
    const gs = parts.map(([geo, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0]) => {
      bo.position.set(x, y, z); bo.scale.set(sx, sy, sz); bo.rotation.set(rx, 0, rz); bo.updateMatrix(); bc.setHex(c);
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(bo.matrix);
      const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) a.set([bc.r, bc.g, bc.b], k * 3);
      g.setAttribute('color', new G.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; });
    const n = gs.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let at = 0; for (const g of gs) { pos.set(g.attributes.position.array, at * 3); nor.set(g.attributes.normal.array, at * 3); col.set(g.attributes.color.array, at * 3); at += g.attributes.position.count; g.dispose(); }
    const out = new G.BufferGeometry(); out.setAttribute('position', new G.BufferAttribute(pos, 3)); out.setAttribute('normal', new G.BufferAttribute(nor, 3)); out.setAttribute('color', new G.BufferAttribute(col, 3)); return out;
  }
  const BX = new G.BoxGeometry(1, 1, 1), SP = new G.SphereGeometry(0.1, 8, 6);

  const grp = new G.Group(), legs = [], arms = [];
  let body, head;

  // ---------------------------------------------------------------- Tubetal ----
  if (stadt === 'tubetal') {
    const SHOE = new G.BoxGeometry(0.084, 0.04, 0.115), NOSE = new G.SphereGeometry(0.02, 6, 5);
    const BELT = new G.CylinderGeometry(0.118, 0.118, 0.022, 12), BUCKLE = new G.BoxGeometry(0.03, 0.026, 0.01);
    const legGeo = bake([[new G.BoxGeometry(0.07, 0.16, 0.07), HO, 0, -0.08, 0], [SHOE, o.shoes ?? 0x4a3426, 0, -0.14, 0.014]]);
    const parts = [[BELT, 0x3a2a1e, 0, 0.245, 0], [BUCKLE, 0xd9a930, 0, 0.245, 0.117]];
    for (const s of [-1, 1]) { parts.push([NOSE, SKIN, s * 0.124, 0.545, -0.005, 0.6, 1.2, 0.9]); }
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip);
      hip.add(new G.Mesh(legGeo, BAKED)); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh);
      const arm = new G.Mesh(new G.BoxGeometry(0.05, 0.19, 0.05), mat(SH)); arm.position.y = -0.095;
      const hand = new G.Mesh(new G.SphereGeometry(0.032, 6, 5), mat(SKIN)); hand.position.y = -0.2; sh.add(arm, hand); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 8, 24), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 32, 24), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    grp.add(new G.Mesh(bake(parts), BAKED));

  // ---------------------------------------------------------------- Instad ----
  } else if (stadt === 'instad') {
    const PG = { sph: new G.SphereGeometry(1, 6, 4), cuff: new G.CylinderGeometry(0.03, 0.03, 0.016, 7), hand: new G.SphereGeometry(0.032, 6, 5),
      hem: new G.CylinderGeometry(0.12, 0.14, 0.07, 12), trim: new G.CylinderGeometry(0.1405, 0.1405, 0.012, 12), belt: new G.TorusGeometry(0.118, 0.016, 4, 14), fur: new G.CylinderGeometry(0.13, 0.17, 0.07, 10), brooch: new G.CylinderGeometry(0.025, 0.025, 0.01, 8) };
    const B = BX, S = PG.sph;
    const legGeo = bake([[B, HO, 0, -0.08, 0, 0.07, 0.16, 0.07], [B, 0x5e4a36, 0, -0.05, 0, 0.075, 0.014, 0.075], [B, 0x5e4a36, 0, -0.1, 0, 0.075, 0.014, 0.075],   // linen trousers, leg wraps
      [B, o.shoes ?? 0x3a2a1e, 0, -0.15, 0.012, 0.08, 0.04, 0.1], [B, shade(o.shoes ?? 0x3a2a1e, 0.6), 0, -0.158, 0.06, 0.075, 0.022, 0.03], [B, 0x5e4a36, 0, -0.124, 0.012, 0.085, 0.016, 0.085]]);   // shoe, toe cap, folded boot top
    const handGeo = bake([[PG.hand, SKIN, 0, -0.2, 0], [PG.cuff, 0x5e4a36, 0, -0.178, 0], [B, SKIN, 0, -0.205, 0.028, 0.014, 0.03, 0.014]]);
    const parts = [[PG.belt, 0x4a3424, 0, 0.23, 0, 1, 1, 1, Math.PI / 2], [B, 0xc9a14a, 0, 0.23, 0.124, 0.035, 0.03, 0.012], [PG.hem, SH, 0, 0.19, 0], [PG.trim, 0xc9a14a, 0, 0.162, 0]];
    for (const s of [-1, 1]) parts.push([S, shade(SKIN, 0.97), s * 0.123, 0.54, 0, 0.012, 0.02, 0.02]);
    if (o.cloak) parts.push([PG.fur, 0x8a7a66, 0, 0.43, 0], [PG.brooch, 0xc9a14a, 0.06, 0.42, 0.14, 1, 1, 1, Math.PI / 2]);   // fur mantle + brooch
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip); hip.add(new G.Mesh(legGeo, BAKED)); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh);
      const arm = new G.Mesh(new G.BoxGeometry(0.05, 0.19, 0.05), mat(SH)); arm.position.y = -0.095; sh.add(arm, new G.Mesh(handGeo, BAKED)); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 8, 24), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 32, 24), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    grp.add(new G.Mesh(bake(parts), BAKED));

  // ---------------------------------------------------------------- Tokmond ----
  } else {
    const add = (par, geo, m, x, y, z) => { const mm = new G.Mesh(geo, m); mm.position.set(x, y, z); par.add(mm); return mm; };
    const legG = new G.BoxGeometry(0.07, 0.16, 0.07), armG = new G.BoxGeometry(0.05, 0.19, 0.05), handG = new G.SphereGeometry(0.032, 6, 5);
    const white = mat(0xe8e8f0), grey = mat(0x9aa0b0), warm = mat(0xf29a8e), X = Math.PI / 2;
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip); add(hip, legG, mat(HO), 0, -0.08, 0); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh); add(sh, armG, mat(SH), 0, -0.095, 0); add(sh, handG, mat(SKIN), 0, -0.2, 0); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 8, 24), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 32, 24), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    // space suit: boots, knee pads + soles, gloves, cuffs + shoulder pads, collar ring, chest box, pack, glass helmet
    const knee = new G.BoxGeometry(0.075, 0.04, 0.02), sole = new G.BoxGeometry(0.092, 0.02, 0.112), cuff = new G.CylinderGeometry(0.036, 0.036, 0.022, 5), pad = new G.SphereGeometry(0.046, 5, 3);
    legs.forEach(h => { add(h, new G.BoxGeometry(0.085, 0.045, 0.105), o.shoes == null ? white : mat(o.shoes), 0, -0.1175, 0.012); add(h, knee, grey, 0, -0.07, 0.04); add(h, sole, grey, 0, -0.15, 0.012); });
    arms.forEach(a => { a.children[1].material = white; add(a, cuff, grey, 0, -0.172, 0); add(a, pad, grey, 0, -0.005, 0); });
    add(grp, new G.TorusGeometry(0.12, 0.018, 3, 12), grey, 0, 0.42, 0).rotation.x = X;
    add(grp, new G.BoxGeometry(0.1, 0.055, 0.02), grey, 0, 0.345, 0.114); add(grp, new G.BoxGeometry(0.1, 0.02, 0.075), grey, 0, 0.415, -0.14);
    for (const x of [-0.025, 0.025]) add(grp, new G.SphereGeometry(0.009, 4, 2), warm, x, 0.345, 0.126);
    add(grp, new G.BoxGeometry(0.15, 0.17, 0.07), white, 0, 0.32, -0.14);
    {
      if (glas) {
        const hel = add(grp, new G.SphereGeometry(0.19, 16, 12), new G.MeshStandardMaterial({ color: HF ?? (hat === 'Goldvisier' ? 0xf0b030 : 0xbfe8ff), transparent: true, opacity: hat === 'Goldvisier' ? 0.38 : HF == null ? 0.2 : 0.3, roughness: 0.1, depthWrite: false }), 0, 0.56, 0); hel.renderOrder = 1;
        if (hat === 'Antennenhelm') {   // Kometzki's big antenna with the red tip
          add(grp, new G.CylinderGeometry(0.008, 0.008, 0.16, 5), grey, 0.08, 0.8, 0); add(grp, new G.SphereGeometry(0.025, 8, 6), glow(0xff4a4a), 0.08, 0.88, 0);
        } else { add(grp, new G.CylinderGeometry(0.006, 0.006, 0.09, 4), grey, 0.1, 0.735, -0.01); add(grp, new G.SphereGeometry(0.014, 4, 2), warm, 0.1, 0.785, -0.01); }
      }
    }
  }

  // ---- shared helpers (same signatures as the towns' dressFor) ----
  const M = (geo, c, x, y, z, par = grp) => { const m = new G.Mesh(geo, mat(c)); m.position.set(x, y, z); par.add(m); return m; };
  const soft = (parts, par = grp) => { const m = new G.Mesh(bake(parts), SOFT); par.add(m); return m; };
  const U = new G.SphereGeometry(1, 20, 14), PI = Math.PI;   // U: unit ball, scaled per part
  // a hat hides the hair on top and shows a short rim of hair below it; light headgear (crown, wreath) keeps the cap, a hood hides everything
  const baldHat = (art = '') => grp.children.forEach(m => { const h = m.userData.hair; if (!h) return;
    if (art === 'alles' || h === 'oben' || (h === 'kappe' && art !== 'leicht')) m.visible = false; if (h === 'unter') m.visible = art === ''; });
  const R = arms[1];


  // ---- hair: every style = cap (colour or none) + parts on top (hidden by hats) + parts below (stay under hats) ----
  const mix = (a, b, f) => new G.Color(a).lerp(new G.Color(b), f).getHex();
  const inGlas = m => { if (!glas) return m; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - 0.56, z = p.getZ(i), d = Math.hypot(x, y, z); if (d > 0.178) p.setXYZ(i, x / d * 0.178, y / d * 0.178 + 0.56, z / d * 0.178); } return m; };
  const strahl = (geo, c, dx, dy, dz, r) => { const n = Math.hypot(dx, dy, dz); return [geo, c, dx / n * r, 0.555 + dy / n * r, dz / n * r - 0.01, 1, 1, 1, Math.atan2(dz, dy), -Math.asin(dx / n)]; };   // part pointing away from the head
  if (style !== 'glatze') {
    const H2 = shade(HC, 1.14), H3 = shade(HC, 0.86), b = (x, y, z, sx, sy, sz, c = HC, rz = 0) => [U, c, x, y, z, sx, sy, sz, 0, rz];
    const flach = b(0, 0.525, -0.06, 0.112, 0.095, 0.078);
    const zopf = (x, z, y = 0.5, n = 4) => [...Array(n)].map((_, i) => b(x, y - i * 0.042, z, 0.024 - i * 0.002, 0.029, 0.024 - i * 0.002, i % 2 ? H2 : HC)).concat([[new G.CylinderGeometry(0.017, 0.017, 0.012, 12), 0xd9a930, x, y - n * 0.042 + 0.012, z], b(x, y - n * 0.042 - 0.008, z, 0.015, 0.02, 0.015)]);
    const kugeln = (n, yMin, yMax, r, g) => [...Array(n)].map((_, i) => { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; }).filter(([, y, z]) => y >= yMin && y < yMax && (y > 0.5 || z < 0.25 - (0.5 - y) * 0.5)).map(([x, y, z], i) => b(x * r, 0.555 + y * r, z * r - 0.012, g, g, g, [HC, H2, H3][i % 3]));
    // cap: a sphere pulled down to a hairline (front, ear, neck as angles from the crown), fine strands, optional fringe
    const haube = ({ vorn = 1.02, ohr = 1.62, nacken = 2.05, r = 0.134, pony = null, riefe = 0.022 } = {}) => { const g = new G.SphereGeometry(1, 48, 18), p = g.attributes.position, fein = g.parameters.widthSegments >= 32;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), w = Math.abs(a) / PI, v = Math.acos(Math.max(-1, Math.min(1, y))) / PI, e = (w < 0.5 ? vorn + (ohr - vorn) * (w * 2) ** 2.2 : ohr + (nacken - ohr) * (w * 2 - 1)) + (pony && w < 0.42 ? pony(a) : 0), t = v * e, q = r * (1 + (fein ? riefe * Math.sin(a * 13 + v * 2.5) * Math.min(1, v * 1.6) : 0) + 0.02 * v);
        p.setXYZ(i, Math.sin(a) * Math.sin(t) * q, Math.cos(t) * q, Math.cos(a) * Math.sin(t) * q); } g.computeVertexNormals(); return [g, HC, 0, 0.555, -0.008]; };
    // curtain: hair hanging from the back of the head down to `bis`, open at the face; `welle` waves it, `rein` curls the tips in
    const vorhang = ({ bis = 0.35, weit = 2.05, r = 0.139, welle = 0, rein = 0.25, ab = 0.63 } = {}) => { const g = new G.PlaneGeometry(2, 1, 40, 14), p = g.attributes.position, fein = g.parameters.widthSegments >= 32;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = 0.5 - p.getY(i), a = u * weit, tief = bis + 0.05 * u ** 4, y = ab + (tief - ab) * v, h = y - 0.555, kopf = h > 0 ? Math.sqrt(Math.max(0, 1 - (h / r) ** 2)) : 1, q = r * kopf * (1 - 0.1 * Math.max(0, Math.min(1, (y - 0.515) / 0.06))) * (1 - rein * Math.max(0, v - 0.7) ** 2 * 6) * (1 + (fein ? 0.028 * Math.sin(a * 11) : 0)) + welle * Math.sin(v * 15 + (fein ? Math.sin(a * 3) : 0)) * v;
        p.setXYZ(i, Math.sin(a) * q, y, -Math.cos(a) * q - 0.008); } g.computeVertexNormals(); return [g, HC, 0, 0, 0]; };
    const zack = (n, t) => a => t * Math.abs(Math.sin(a * n)), seite = (a0, t) => a => t * Math.max(0, Math.sin(a * 1.3 + a0));
    let form = {}, kappe = HC, oben = [], unten = [vorhang({ bis: 0.475, weit: 1.6 })];
    if (style === 'kurz') form = { vorn: 0.95, pony: zack(5, 0.13) };
    else if (style === 'lang') { form = { vorn: 0.88, pony: seite(0.5, 0.2) }; unten = [vorhang({ bis: 0.335 })]; }
    else if (style === 'wellen') { form = { vorn: 0.9, pony: seite(0.3, 0.22) }; unten = [vorhang({ bis: 0.33, r: 0.146, welle: 0.009, rein: 0.1 })]; }
    else if (style === 'zopf') { form = { vorn: 0.95, pony: a => 0.12 * Math.min(1, Math.abs(a) * 1.5) }; unten.push(...zopf(-0.128, -0.03), ...zopf(0.128, -0.03)); }
    else if (style === 'seitenzopf') { form = { vorn: 0.88, pony: seite(0.6, 0.26) }; unten.push(...zopf(0.118, 0.055, 0.49, 5)); }
    else if (style === 'irokese') { kappe = null; unten = []; oben = [[BX, HC, 0, 0.655, -0.005, 0.045, 0.04, 0.17]]; for (let i = 0; i < 7; i++) { const w = -0.95 + i * 0.3; oben.push(strahl(new G.ConeGeometry(0.028, 0.115, 10), i % 2 ? H2 : HC, 0.0001, Math.cos(w), Math.sin(w), 0.155)); } }
    else if (style === 'bob') { form = { vorn: 1.14, r: 0.137 }; unten = [vorhang({ bis: 0.435, weit: 2.1, r: 0.14, rein: 0.5 })]; }
    else if (style === 'locken') { oben = kugeln(90, 0.12, 1.1, 0.135, 0.031); unten = kugeln(90, -0.5, 0.12, 0.128, 0.03); }
    else if (style === 'afro') { form = { vorn: 0.95 }; oben = kugeln(110, 0.2, 1.1, glas ? 0.13 : 0.15, 0.048); unten = kugeln(110, -0.4, 0.2, 0.142, 0.042); }
    else if (style === 'dreads') { oben = [b(0, 0.652, -0.012, 0.106, 0.036, 0.106)]; unten = [flach, ...[...Array(13)].map((_, i) => { const w = PI * (0.47 + i * 0.088), l = 0.18 + (i % 3) * 0.025; return [new G.CapsuleGeometry(0.0135, l, 4, 8), [HC, H2, H3][i % 3], Math.sin(w) * 0.134, 0.575 - l / 2, Math.cos(w) * 0.13 - 0.012]; })]; }
    else if (style === 'dutt') { form = { vorn: 0.86 }; oben = [b(0, 0.7, -0.045, 0.047, 0.044, 0.047, H2), [new G.TorusGeometry(0.03, 0.007, 8, 16), 0xd9a930, 0, 0.672, -0.038, 1, 1, 1, PI / 2]]; }
    else if (style === 'pferdeschwanz') { form = { vorn: 0.88, pony: seite(0.4, 0.14) }; unten.push([new G.TorusGeometry(0.018, 0.008, 8, 14), 0xd9a930, 0, 0.6, -0.138], b(0, 0.575, -0.168, 0.032, 0.048, 0.034), b(0, 0.5, -0.18, 0.036, 0.07, 0.034, H2), b(0, 0.425, -0.175, 0.022, 0.05, 0.022)); }
    else if (style === 'flechtkranz') { form = { vorn: 0.9 }; oben = [...Array(18)].map((_, i) => { const w = i / 18 * 2 * PI; return b(Math.sin(w) * 0.108, 0.645 + Math.cos(w) * 0.012, Math.cos(w) * 0.108 - 0.012, 0.024, 0.02, 0.024, i % 2 ? H2 : HC); }); }
    else if (style === 'stachel') { oben = []; for (const [w, n] of [[0, 1], [0.5, 6], [0.95, 9]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, z = Math.cos(a) * Math.sin(w); if (z < 0.6) oben.push(strahl(new G.ConeGeometry(0.03, 0.09, 10), i % 2 ? H2 : HC, Math.sin(a) * Math.sin(w) + 0.0001, Math.cos(w), z, 0.155)); } }
    else if (style === 'tolle') { form = { vorn: 0.85 }; oben = [0, 1, 2, 3, 4].map(i => b((i - 2) * 0.03, 0.672 - Math.abs(i - 2) * 0.008, 0.058, 0.024, 0.04, 0.052, i % 2 ? H2 : HC, (2 - i) * 0.12)); }
    else if (style === 'seitenscheitel') { form = { vorn: 0.82, pony: a => 0.3 * Math.max(0, Math.min(1, (a + 0.45) * 1.4)) }; oben = [0, 1, 2, 3].map(i => b(0.045 - i * 0.012, 0.66 - i * 0.004, 0.05 - i * 0.034, 0.078, 0.022, 0.024, i % 2 ? H2 : HC, -0.3)); }
    else if (style === 'undercut') { kappe = mix(HC, SKIN, 0.55); unten = []; oben = [b(0, 0.655, -0.005, 0.098, 0.044, 0.115), b(0.02, 0.672, 0.058, 0.076, 0.036, 0.055, H2, -0.2)]; }
    else if (style === 'topfschnitt') form = { vorn: 1.2, ohr: 1.5, nacken: 1.62, r: 0.146, riefe: 0.03 };
    else if (style === 'halbglatze') { kappe = null; unten = [vorhang({ ab: 0.59, bis: 0.485, weit: 1.75, r: 0.134 })]; }
    if (kappe != null) { const h = haube(style === 'undercut' ? { r: 0.128, riefe: 0 } : form); h[1] = kappe; inGlas(soft([h])).userData.hair = 'kappe'; }
    if (oben.length) inGlas(soft(oben)).userData.hair = 'oben';
    if (unten.length) inGlas(soft(unten)).userData.hair = 'unten';
    if (kappe != null && style !== 'undercut') { const u = soft([b(0, 0.55, -0.045, 0.13, 0.06, 0.088), b(-0.115, 0.56, 0.01, 0.0125, 0.045, 0.04), b(0.115, 0.56, 0.01, 0.0125, 0.045, 0.04)]); u.userData.hair = 'unter'; u.visible = false; }
  }
  if (beard !== 'kein') {
    const b = (x, y, z, sx, sy, sz, c = HC, rz = 0) => [U, c, x, y, z, sx, sy, sz, 0, rz], H2 = shade(HC, 1.14);
    const kinn = (r, c = HC) => [[new G.SphereGeometry(r, 28, 10, 0, PI, PI * 0.625, PI * 0.3), c, 0, 0.545, 0], ...[0, PI * 0.8].map(f => [new G.SphereGeometry(r, 8, 8, f, PI * 0.2, PI * 0.48, PI * 0.2), c, 0, 0.545, 0])];   // jaw line up to the ears
    const schnurr = [-1, 1].map(s => b(s * 0.024, 0.5215, 0.124, 0.03, 0.0095, 0.011, HC, s * -0.22));
    const bp = { Stoppeln: () => kinn(0.1265, mix(SKIN, HC, 0.45)), kurz: () => [...kinn(0.13), ...schnurr], voll: () => [...kinn(0.136), b(0, 0.452, 0.075, 0.09, 0.052, 0.058), ...schnurr],
      lang: () => [...kinn(0.136), b(0, 0.45, 0.085, 0.088, 0.055, 0.056), b(0, 0.375, 0.118, 0.062, 0.1, 0.034), ...schnurr], Schnurrbart: () => schnurr,
      Zwirbelbart: () => [...schnurr, ...[-1, 1].map(s => [new G.TorusGeometry(0.014, 0.0045, 8, 14, PI * 1.25), HC, s * 0.06, 0.5285, 0.112, s, 1, 1, 0, s * (PI * 1.05)])], Kinnbart: () => [b(0, 0.463, 0.1, 0.026, 0.038, 0.024)],
      Koteletten: () => [-1, 1].map(s => b(s * 0.107, 0.525, 0.052, 0.017, 0.05, 0.03)), Flechtbart: () => [...kinn(0.134), ...schnurr, ...[0, 1, 2, 3].map(i => b(0, 0.445 - i * 0.034, 0.122, 0.025 - i * 0.003, 0.023, 0.022, i % 2 ? H2 : HC)), [new G.CylinderGeometry(0.017, 0.017, 0.012, 12), 0xd9a930, 0, 0.318, 0.122], b(0, 0.302, 0.122, 0.013, 0.018, 0.013)] }[beard];
    if (bp) inGlas(soft(bp()));
  }

  // ---- female variant (the towns have one body plan): narrower shoulders, lashes ----
  if (F) {
    body.scale.set(0.88, 1, 0.94); arms.forEach((a, i) => a.position.x = (i ? 1 : -1) * 0.136);
  }

  // ---- headgear chosen in the designer (hatColor recolours the main part) ----
  if (hat) {
    const c = (std, f = 1) => HF == null ? std : shade(HF, f), dom = (r, col, y, x = 1, z = 1) => [new G.SphereGeometry(r, 28, 12, 0, PI * 2, 0, PI / 2), col, 0, y, 0, x, 1, z];
    const zyl = (a, b, h, col, y, z = 0) => [new G.CylinderGeometry(a, b, h, 28), col, 0, y, z], ring = (r, t, col, y) => [new G.TorusGeometry(r, t, 10, 32), col, 0, y, 0, 1, 1, 1, PI / 2], k = (col, x, y, z, sx, sy = sx, sz = sx, rz = 0) => [U, col, x, y, z, sx, sy, sz, 0, rz];
    const kegel = (r, h, col, x, y, z, rz = 0, rx = 0) => [new G.ConeGeometry(r, h, 16), col, x, y, z, 1, 1, 1, rx, rz], bx = (col, x, y, z, a, b, d, rz = 0, rx = 0) => [BX, col, x, y, z, a, b, d, rx, rz], two = f => [-1, 1].flatMap(f);
    const GOLD = 0xd9a930, EISEN = 0x8f959c, HORN = 0xf2ead8, bluete = (n, cs) => [...Array(n)].map((_, i) => { const w = i / n * 2 * PI; return k(cs[i % cs.length], Math.sin(w) * 0.133, 0.622 + (i % 2) * 0.008, Math.cos(w) * 0.133, 0.021); });
    const HALB = new G.SphereGeometry(1, 28, 10, 0, PI * 2, 0, PI / 2), grat = (col, x, y, z, sx, sy, sz) => [HALB, col, x, y, z, sx, sy, sz];   // ridge over a helmet, upper half only
    const LEICHT = ['Stirnband', 'Blumenkranz', 'Alienfühler', 'Kopfhörer', 'Krone', 'Schleife'];
    if (!GLAS.includes(hat)) baldHat(LEICHT.includes(hat) ? 'leicht' : hat === 'Kapuze' ? 'alles' : '');
    const teile = {
      Kappe: () => [dom(0.138, c(0xb3262a), 0.588), [new G.CylinderGeometry(0.09, 0.09, 0.012, 24), c(0xb3262a, 0.8), 0, 0.596, 0.125, 1, 1, 0.9], k(c(0xb3262a, 0.8), 0, 0.726, 0, 0.012)],
      Zylinder: () => [zyl(0.17, 0.17, 0.016, c(0x1a1a1a), 0.65), zyl(0.108, 0.1, 0.18, c(0x1a1a1a), 0.745), zyl(0.103, 0.102, 0.03, HF == null ? 0xb3262a : shade(HF, 0.55), 0.678), dom(0.137, c(0x1a1a1a), 0.59)],
      Bauhelm: () => [dom(0.142, c(0xf2c01e), 0.59), zyl(0.165, 0.165, 0.013, c(0xf2c01e), 0.594, 0.018), grat(c(0xf2c01e, 0.85), 0, 0.59, 0, 0.02, 0.152, 0.15)],
      Strohhut: () => [zyl(0.215, 0.22, 0.012, c(0xe3c77a), 0.622), dom(0.137, c(0xe3c77a), 0.6), zyl(0.139, 0.139, 0.026, HF == null ? 0xb3262a : shade(HF, 0.55), 0.632)],
      Cowboyhut: () => [zyl(0.2, 0.2, 0.012, c(0x8a5a33), 0.622), zyl(0.095, 0.13, 0.12, c(0x8a5a33), 0.685), k(c(0x8a5a33), 0, 0.745, 0, 0.096, 0.028, 0.096), zyl(0.128, 0.131, 0.022, c(0x3a2415, 0.5), 0.64), ...two(s => [[new G.CapsuleGeometry(0.02, 0.2, 6, 12), c(0x8a5a33), s * 0.19, 0.638, 0, 1, 1, 1, PI / 2]])],
      Wollmütze: () => [dom(0.142, c(0x2f7f8f), 0.6, 1, 1), ring(0.135, 0.022, c(0x2f7f8f, 0.75), 0.603), k(0xf4f0e6, 0, 0.755, 0, 0.033)],
      Kochmütze: () => [zyl(0.122, 0.126, 0.075, c(0xffffff), 0.63), ...[0, 1, 2, 3, 4].map(i => k(c(0xffffff), Math.sin(i * 1.257) * 0.06, 0.71, Math.cos(i * 1.257) * 0.06, 0.075, 0.062, 0.075)), k(c(0xffffff), 0, 0.735, 0, 0.07)],
      Barett: () => [dom(0.137, c(0x7a1f2e, 0.9), 0.592), k(c(0x7a1f2e), 0.03, 0.66, 0, 0.165, 0.045, 0.16, -0.2), k(c(0x7a1f2e, 0.8), 0.04, 0.712, 0, 0.01)],
      Krone: () => [[new G.CylinderGeometry(0.108, 0.1, 0.045, 28, 1, true), c(GOLD), 0, 0.672, 0], ...[...Array(8)].flatMap((_, i) => { const w = i / 8 * 2 * PI, x = Math.sin(w) * 0.105, z = Math.cos(w) * 0.105; return [kegel(0.024, 0.055, c(GOLD), x, 0.715, z), k([0xb3262a, 0x2d5da8][i % 2], x * 1.02, 0.672, z * 1.02, 0.011), k(HORN, x, 0.744, z, 0.008)]; })],
      Narrenkappe: () => [dom(0.139, c(0xb3262a), 0.59), ring(0.137, 0.013, GOLD, 0.592), ...[[-1, c(0x2d8a4a, 0.6)], [1, c(0xe3b82f, 1.3)]].flatMap(([s, col]) => [k(col, s * 0.1, 0.71, 0, 0.055, 0.045, 0.05, s * 0.5), k(col, s * 0.16, 0.725, 0, 0.042, 0.03, 0.036, s * -0.3), k(col, s * 0.2, 0.7, 0, 0.026, 0.026, 0.026), k(GOLD, s * 0.222, 0.675, 0, 0.018)]), kegel(0.05, 0.12, c(0xb3262a), 0, 0.77, 0), k(GOLD, 0, 0.835, 0, 0.018)],
      Partyhut: () => [kegel(0.088, 0.2, c(0x7a3fb0), 0, 0.76, 0), ...[0, 1, 2, 3, 4, 5].map(i => k([0xf2c01e, 0x3fc0c0, 0xf08fb8][i % 3], Math.sin(i * 1.05) * (0.066 - (i % 2) * 0.026), 0.71 + (i % 2) * 0.06, Math.cos(i * 1.05) * (0.066 - (i % 2) * 0.026), 0.012)), k(0xf2c01e, 0, 0.862, 0, 0.022), dom(0.136, HC, 0.585)],
      Feuerwehrhelm: () => [dom(0.142, c(0xc22020), 0.595), [new G.CylinderGeometry(0.165, 0.17, 0.014, 28), c(0xc22020, 0.85), 0, 0.598, -0.02, 1, 1, 1.12], grat(GOLD, 0, 0.595, 0, 0.012, 0.158, 0.15), k(0xf2c01e, 0, 0.645, 0.135, 0.034, 0.038, 0.014), bx(0xfff2a0, 0, 0.605, 0, 0.288, 0.012, 0.02)],
      Ritterhelm: () => [dom(0.144, c(EISEN), 0.585), ring(0.143, 0.01, c(0x6d737a, 0.7), 0.588), ...two(s => [[U, c(EISEN), s * 0.122, 0.525, 0.005, 0.024, 0.075, 0.08]]), k(c(EISEN), 0, 0.53, -0.055, 0.15, 0.1, 0.112), [new G.CylinderGeometry(0.15, 0.15, 0.05, 28, 1, true, -1.1, 2.2), c(0x6d737a, 0.7), 0, 0.64, 0.002], ...[0, 1, 2, 3, 4].map(i => k(0xb3262a, 0, 0.755 + Math.sin(i * 0.7) * 0.025, 0.045 - i * 0.042, 0.022, 0.034, 0.034))],
      Fahrradhelm: () => [[new G.SphereGeometry(0.145, 28, 12, 0, PI * 2, 0, PI / 2), c(0x2d8ad0), 0, 0.6, -0.005, 0.98, 0.95, 1.14], ...[-0.06, 0, 0.06].map(x => grat(0x1f2329, x, 0.6, -0.005, 0.009, x ? 0.131 : 0.142, x ? 0.152 : 0.168)), ...two(s => [bx(0x1f2329, s * 0.118, 0.54, 0.03, 0.01, 0.11, 0.014, s * -0.12)])],
      Hexenhut: () => [zyl(0.215, 0.22, 0.012, c(0x2a2036), 0.622), kegel(0.132, 0.2, c(0x2a2036), 0, 0.72, 0), kegel(0.045, 0.13, c(0x2a2036), 0.028, 0.84, -0.01, -0.45), zyl(0.122, 0.13, 0.026, 0x7a3fb0, 0.641), bx(GOLD, 0, 0.641, 0.13, 0.036, 0.034, 0.01)],
      Piratenhut: () => [dom(0.138, c(0x1c1a20), 0.592), [new G.CylinderGeometry(0.19, 0.19, 0.02, 32, 1, false, PI / 2, PI), c(0x1c1a20), 0, 0.605, 0.125, 1, 1, 0.75, -PI / 2 + PI], k(HORN, 0, 0.665, 0.142, 0.023, 0.023, 0.01), ...two(s => [bx(HORN, 0, 0.632, 0.14, 0.07, 0.01, 0.01, s * 0.45)])],
      Kopfhörer: () => [[new G.TorusGeometry(0.142, 0.011, 10, 28, PI), c(0x23262d), 0, 0.555, 0], ...two(s => [k(c(0x23262d), s * 0.14, 0.545, 0, 0.024, 0.044, 0.04), k(c(0xc0392b, 1.4), s * 0.158, 0.545, 0, 0.012, 0.026, 0.024)])],
      Schleife: () => [...two(s => [[U, c(0xe0457b), s * 0.036, 0.7, 0.035, 0.036, 0.026, 0.018, 0, s * 0.35]]), k(c(0xe0457b, 0.75), 0, 0.698, 0.042, 0.014)],
      Blumenkranz: () => [ring(0.13, 0.012, 0x4f8a3f, 0.62), ...bluete(12, HF == null ? [0xf4f0e6, 0xe0457b, 0xf2c01e] : [HF, shade(HF, 1.35)])],
      Stirnband: () => [ring(0.127, 0.012, c(0xb3262a), 0.617), ...two(s => [bx(c(0xb3262a), s * 0.018, 0.575, -0.145, 0.018, 0.085, 0.008, s * 0.25)])],
      // Instad
      Wikingerhelm: () => [dom(0.143, c(EISEN), 0.585), ring(0.142, 0.013, GOLD, 0.59), ...two(s => [kegel(0.035, 0.1, HORN, s * 0.165, 0.655, 0, s * -1.05), k(HORN, s * 0.2, 0.685, 0, 0.022), kegel(0.021, 0.1, HORN, s * 0.21, 0.735, 0, s * -0.15)]), bx(c(EISEN), 0, 0.553, 0.139, 0.022, 0.075, 0.016)],
      Fellmütze: () => [dom(0.14, c(0x7a5232), 0.592), ...[...Array(16)].map((_, i) => k(i % 2 ? 0xcfc2a8 : 0xbfb196, Math.sin(i * 0.3927) * 0.132, 0.602, Math.cos(i * 0.3927) * 0.132, 0.031))],
      Eisenhelm: () => [[new G.SphereGeometry(0.143, 28, 12, 0, PI * 2, 0, PI / 2), c(EISEN), 0, 0.585, 0, 1, 1.12, 1], ring(0.142, 0.011, c(0x5f656c, 0.7), 0.59), grat(c(0x5f656c, 0.7), 0, 0.585, 0, 0.011, 0.171, 0.15), bx(c(EISEN), 0, 0.548, 0.139, 0.022, 0.085, 0.016), kegel(0.014, 0.05, c(0x5f656c, 0.7), 0, 0.765, 0)],
      Brillenhelm: () => [dom(0.143, c(EISEN), 0.59), ring(0.142, 0.011, GOLD, 0.6), ...two(s => [[new G.TorusGeometry(0.034, 0.0085, 8, 22), c(0x6d737a, 0.7), s * 0.043, 0.565, 0.127]]), bx(c(0x6d737a, 0.7), 0, 0.55, 0.138, 0.016, 0.06, 0.014)],
      Flügelhelm: () => [dom(0.143, c(EISEN), 0.585), ring(0.142, 0.013, GOLD, 0.59), ...two(s => [0, 1, 2].map(i => k([0xffffff, 0xf0ede4, 0xdedad0][i], s * (0.15 + i * 0.012), 0.69 - i * 0.03, -0.02 - i * 0.022, 0.014, 0.085 - i * 0.018, 0.028, s * -0.25)))],
      Geweihhelm: () => [dom(0.142, c(0x6b4a2f), 0.588), ring(0.14, 0.013, c(0x3a2a1e, 0.6), 0.592), ...two(s => [[[0.085, 0.75, 0.13, -0.5], [0.145, 0.845, 0.11, -0.65], [0.105, 0.835, 0.08, 0.15], [0.17, 0.79, 0.07, -1.2]]].flatMap(a => a.map(([x, y, l, rz]) => [new G.CapsuleGeometry(0.0095, l, 4, 10), 0xd8c6a2, s * x, y, 0, 1, 1, 1, 0, s * rz])))],
      Drachenhelm: () => [dom(0.143, c(0x3d7a4a), 0.588), ...[-0.5, -0.1, 0.3, 0.7, 1.1].map(w => kegel(0.02, 0.06, 0xe3b82f, 0, 0.588 + Math.cos(w) * 0.162, -Math.sin(w) * 0.162, 0, -w)), ...two(s => [k(0xf2c01e, s * 0.06, 0.675, 0.115, 0.02), k(0x1b1b22, s * 0.062, 0.677, 0.132, 0.007, 0.014, 0.006), kegel(0.022, 0.09, HORN, s * 0.1, 0.725, -0.03, s * -0.5)]), k(c(0x3d7a4a, 1.15), 0, 0.628, 0.148, 0.062, 0.03, 0.05), ...two(s => [k(0x1b1b22, s * 0.02, 0.64, 0.193, 0.006)])],
      Bärenmütze: () => [dom(0.143, c(0x5e4028), 0.59), ring(0.136, 0.019, c(0x4a3120, 0.8), 0.594), ...two(s => [k(c(0x5e4028), s * 0.095, 0.71, 0, 0.038, 0.038, 0.022), k(c(0xb98a62, 1.4), s * 0.095, 0.71, 0.013, 0.022, 0.022, 0.014)]), k(c(0xb98a62, 1.4), 0, 0.65, 0.132, 0.036, 0.027, 0.028), k(0x1b1b22, 0, 0.662, 0.158, 0.011, 0.008, 0.008), ...two(s => [k(0x1b1b22, s * 0.05, 0.69, 0.092, 0.009)])],
      Lederkappe: () => [dom(0.14, c(0x7a5233), 0.588), ring(0.138, 0.009, c(0x3a2a1e, 0.6), 0.592), ...two(s => [k(c(0x7a5233), s * 0.125, 0.545, 0, 0.018, 0.06, 0.045)]), grat(c(0x3a2a1e, 0.6), 0, 0.588, 0, 0.009, 0.1465, 0.1465)],
      Kapuze: () => [[new G.SphereGeometry(0.153, 30, 18, PI * 0.93, PI * 1.14, 0, PI * 0.86), c(0x5a4a3a), 0, 0.555, -0.005], [new G.SphereGeometry(0.153, 30, 8, 0, PI * 2, 0, PI * 0.34), c(0x5a4a3a), 0, 0.555, -0.005], [new G.CylinderGeometry(0.1, 0.165, 0.075, 28, 1, true), c(0x5a4a3a, 0.88), 0, 0.42, -0.005], kegel(0.06, 0.1, c(0x5a4a3a), 0, 0.68, -0.09, 0, -0.9)],
      // Tokmond: on top of the glass helmet, or instead of it
      Goldvisier: () => [ring(0.192, 0.007, GOLD, 0.56)],
      Katzenhelm: () => two(s => [kegel(0.05, 0.085, HF ?? 0xf4f0e6, s * 0.105, 0.755, 0, s * -0.45), kegel(0.028, 0.055, 0xf08fb8, s * 0.103, 0.75, 0.027, s * -0.45)]),
      Satellitenhelm: () => [zyl(0.008, 0.008, 0.07, 0x9aa0b0, 0.775), [new G.SphereGeometry(0.075, 24, 8, 0, PI * 2, PI * 0.6, PI * 0.4), HF ?? 0xe8e8f0, 0, 0.88, 0.02, 1, 1, 1, 0.7], k(0xff4a4a, 0, 0.872, 0.055, 0.013)],
      Pilotenhelm: () => [[new G.SphereGeometry(0.146, 28, 16, 0, PI * 2, 0, PI * 0.5), c(0xe8e8f0), 0, 0.59, -0.004], k(c(0xe8e8f0), 0, 0.54, -0.055, 0.137, 0.1, 0.09), ...two(s => [k(0x3a3f4a, s * 0.137, 0.545, 0, 0.018, 0.04, 0.04)]), [new G.CylinderGeometry(0.152, 0.152, 0.05, 28, 1, true, -1.15, 2.3), 0x24407a, 0, 0.635, 0], grat(c(0xd07a3a, 0.6), 0, 0.59, -0.004, 0.022, 0.154, 0.153)],
      Roboterhelm: () => [zyl(0.146, 0.146, 0.12, c(0x9aa6b8), 0.66), [new G.SphereGeometry(0.146, 28, 10, 0, PI * 2, 0, PI / 2), c(0x9aa6b8), 0, 0.72, 0, 1, 0.35, 1], zyl(0.149, 0.149, 0.012, 0x4a5260, 0.606), zyl(0.006, 0.006, 0.07, 0x4a5260, 0.79), k(0x3fe0d0, 0, 0.83, 0, 0.017), ...two(s => [k(0x3fe0d0, s * 0.05, 0.665, 0.135, 0.02, 0.02, 0.014), [new G.CylinderGeometry(0.022, 0.022, 0.024, 16), 0x4a5260, s * 0.15, 0.665, 0, 1, 1, 1, 0, PI / 2]])],
      Alienfühler: () => [ring(0.134, 0.008, c(0x3fbf5a, 0.7), 0.6), ...two(s => [[new G.CapsuleGeometry(0.006, 0.12, 4, 8), c(0x3fbf5a, 0.7), s * 0.085, 0.745, 0, 1, 1, 1, 0, s * -0.3], k(c(0x5fe07a), s * 0.108, 0.82, 0, 0.026)])],
    }[hat];
    if (teile) soft(teile());
  }
  if (o.cloak && stadt === 'instad') {   // Jarl-style cloak on the back, fur collar already baked into the tunic
    M(new G.BoxGeometry(0.3, 0.32, 0.03), 0x7a5233, 0, 0.26, -0.13); M(new G.BoxGeometry(0.31, 0.022, 0.034), 0xcfc2a8, 0, 0.115, -0.13);
    for (const s of [-1, 1]) M(new G.SphereGeometry(0.022, 6, 4), 0xd9a930, s * 0.13, 0.4, -0.1);
  }

  // ---- dressFor(): hat, coat colour and a prop from the job word; copied rule lists of the three towns ----
  const noHat = !!hat && stadt !== 'tokmond';   // Tokmond: the glass helmet sits over a job hat
  const job = (o.job || '').toLowerCase().trim();
  let matched = false, keepCloth = false; const vorher = arms.map(a => a.children.length);
  if (job) {
    const cloth = c => { body.material = smat(c); arms.forEach(a => { a.children[0].material = mat(c); }); };
    const bald = () => { if (!noHat) baldHat(); };
    const cap = (c, brim = true) => { if (noHat) return; bald(); M(new G.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, 0.59, 0); if (brim) M(new G.BoxGeometry(0.15, 0.014, 0.07), c, 0, 0.6, 0.14); };
    const chef = () => { if (noHat) return; bald(); M(new G.CylinderGeometry(0.1, 0.095, 0.05, 10), 0xffffff, 0, 0.62, 0); M(new G.SphereGeometry(0.11, 8, 6), 0xffffff, 0, 0.72, 0); };
    const straw = () => { if (noHat) return; bald(); M(new G.CylinderGeometry(0.2, 0.2, 0.012, 12), 0xe3c77a, 0, 0.62, 0); M(new G.CylinderGeometry(0.1, 0.12, 0.09, 10), 0xe3c77a, 0, 0.67, 0); };
    const apron = c => { const rock = cut === 'Kleid' || cut === 'Robe', m = M(new G.BoxGeometry(0.17, 0.2, 0.03), c, 0, 0.27, rock ? 0.146 : 0.118); if (rock) m.rotation.x = -0.24; };
    const vest = c => M(new G.BoxGeometry(0.25, 0.17, 0.26), c, 0, 0.32, 0);
    const scope = () => { M(new G.TorusGeometry(0.07, 0.008, 4, 10), 0x333344, 0, 0.38, 0.1).rotation.x = Math.PI / 2.4; M(new G.SphereGeometry(0.018, 6, 4), 0xcccccc, 0, 0.3, 0.125); };
    const wrench = () => { M(new G.BoxGeometry(0.02, 0.02, 0.16), 0x999999, 0, -0.2, 0.08, R); M(new G.BoxGeometry(0.06, 0.03, 0.03), 0x999999, 0, -0.2, 0.17, R); };
    const hold = (geo, c, y = -0.2, z = 0.05) => M(geo, c, 0, y, z, R);
    const headset = () => { M(new G.TorusGeometry(0.13, 0.012, 4, 12, Math.PI), 0x222222, 0, 0.55, 0).rotation.y = Math.PI / 2; M(new G.BoxGeometry(0.28, 0.04, 0.05), 0x222222, 0, 0.55, 0); M(new G.BoxGeometry(0.012, 0.012, 0.08), 0x222222, 0.1, 0.5, 0.08); };
    const stripe = (c, y) => M(new G.BoxGeometry(0.28, 0.022, 0.28), c, 0, y, 0);
    const helmet = (c = 0x9a9a9a, rim = null) => { if (noHat) return; bald(); M(new G.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, 0.575, 0); M(new G.BoxGeometry(0.02, 0.08, 0.02), c, 0, 0.56, 0.135); if (rim) M(new G.TorusGeometry(0.14, 0.014, 4, 16), rim, 0, 0.58, 0).rotation.x = Math.PI / 2; };
    const shieldL = (c = 0xb3262a) => { const sh = M(new G.CylinderGeometry(0.13, 0.13, 0.02, 14), c, 0.03, -0.12, 0, arms[0]); sh.rotation.z = Math.PI / 2; M(new G.SphereGeometry(0.028, 6, 5), 0xb0b0b0, 0.045, -0.12, 0, arms[0]); };
    const axeR = () => { M(new G.BoxGeometry(0.02, 0.02, 0.22), 0x8a6240, 0, -0.2, 0.08, R); M(new G.BoxGeometry(0.012, 0.07, 0.06), 0xb8bcc4, 0, -0.17, 0.18, R); };
    const spearR = () => { M(new G.CylinderGeometry(0.01, 0.01, 0.7, 5), 0x8a6240, 0, -0.05, 0.03, R); M(new G.ConeGeometry(0.022, 0.08, 4), 0xc0c4c8, 0, 0.34, 0.03, R); };
    const cloakB = c => M(new G.BoxGeometry(0.27, 0.3, 0.025), c, 0, 0.27, -0.13);
    const hood = c => { if (noHat) return; bald(); M(new G.SphereGeometry(0.168, 16, 10, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6, 0, Math.PI * 0.75), c, 0, 0.55, -0.012); M(new G.ConeGeometry(0.152, 0.24, 14), c, 0, 0.745, -0.02).rotation.x = -0.12; M(new G.CylinderGeometry(0.15, 0.17, 0.06, 10), c, 0, 0.44, 0); };
    const staff = top => { M(new G.CylinderGeometry(0.012, 0.014, 0.6, 5), 0x6b4a2f, 0, -0.03, 0.05, R); if (top) top(); };
    const horn = () => { M(new G.ConeGeometry(0.03, 0.14, 8), 0xf2ead8, 0, -0.2, 0.08, R).rotation.x = -1.2; };
    const common = [
      [/feuerwehr/, () => { cloth(0xb3262a); cap(0xcc2020, false); if (!noHat) M(new G.BoxGeometry(0.1, 0.1, 0.014), 0xf2c01e, 0, 0.6, 0.134); if (!noHat) { if (stadt === 'tubetal') M(new G.CylinderGeometry(0.135, 0.137, 0.02, 10), 0x1a1a1a, 0, 0.625, 0); else M(new G.BoxGeometry(0.28, 0.02, 0.012), 0x1a1a1a, 0, 0.66, 0.1); } stripe(0xf2c01e, 0.27); stripe(0x1a1a1a, 0.24); }],
      [/polizi/, () => { cloth(0x1f2f5a); cap(0x2a4a9a); if (!noHat) M(new G.BoxGeometry(0.03, 0.03, 0.01), 0xd9a930, 0, 0.64, 0.14); }],
      [/pilot|flug/, () => { cloth(0xffffff); cap(0x16264a); if (!noHat) M(new G.CylinderGeometry(0.02, 0.02, 0.01, 8), 0xd9a930, 0, 0.62, 0.137).rotation.x = Math.PI / 2; stripe(0xd9a930, 0.4); }],
      [/zahnarzt|tierarzt|arzt|ärzt|aerzt|pfleg/, () => { cloth(0xffffff); scope(); }],
      [/bäcker|baecker|konditor/, () => { cloth(0xffffff); chef(); }],
      [/\bkoch|köchin|koechin/, () => { cloth(0xffffff); chef(); }],
      [/nagel|kosmetik/, () => { apron(0xf08fb8); hold(new G.BoxGeometry(0.025, 0.04, 0.025), 0xe83e8c); }],
      [/bauarbeit|maurer|hausbau|dachdecker|architekt|bauunternehm/, () => { cap(0xf2c01e); vest(0xe07b1f); }],
      [/mechaniker|elektriker|klempner/, () => { cloth(0x2f5d9e); wrench(); }],
      [/friseur|frisör|frisoer/, () => { M(new G.BoxGeometry(0.01, 0.01, 0.12), 0xbbbbbb, 0.01, -0.2, 0.06, R).rotation.y = 0.2; M(new G.BoxGeometry(0.01, 0.01, 0.12), 0xbbbbbb, -0.01, -0.2, 0.06, R).rotation.y = -0.2; apron(0x333333); }],
      [/lehrer|erzieh/, () => { hold(new G.BoxGeometry(0.1, 0.03, 0.13), 0x9b3a2a, -0.2, 0.08); cloth(0x6a5a8a); }],
      [/gärtner|gaertner|florist|bauer|bäuerin|landwirt/, () => { straw(); apron(0x4f9d4f); }],
      [/postbote|postbot/, () => { cap(0xf2c01e); M(new G.BoxGeometry(0.1, 0.12, 0.05), 0x6b4a2f, 0.17, 0.2, 0); }],
      [/musik|sänger|saenger/, () => { if (/gitar|musik/.test(job)) { hold(new G.SphereGeometry(0.07, 8, 6), 0xb5651d, -0.15, 0.08).scale.set(1, 1, 0.4); hold(new G.BoxGeometry(0.02, 0.02, 0.2), 0x3a2a1e, -0.15, 0.2); } else { hold(new G.CylinderGeometry(0.012, 0.012, 0.09, 6), 0x222222); hold(new G.SphereGeometry(0.03, 6, 5), 0x888888, -0.15); } }],
      [/gamer|stream|youtuber|e-?sport/, headset],
      [/autohänd|autohaend/, () => { cloth(0x2d3440); M(new G.BoxGeometry(0.03, 0.14, 0.01), 0xc0392b, 0, 0.33, 0.125); }],
      [/pc[- ]?(bau|werk|assembl|unternehm)/, () => { cloth(0x2f6fd8); hold(new G.BoxGeometry(0.1, 0.01, 0.07), 0x2f8a4a); }],
      [/bademeister/, () => { cloth(0xcc2020); M(new G.BoxGeometry(0.04, 0.02, 0.025), 0xf2c01e, 0, 0.36, 0.12); }],
      [/tätowier|taetowier|tattoo/, () => cloth(0x1a1a1a)],
      [/soldat|bundeswehr/, () => { cloth(0x5b6b3a); if (!noHat) { bald(); M(new G.CylinderGeometry(0.135, 0.13, 0.045, 12), 0x2e5a2a, 0.02, 0.6, 0).rotation.z = 0.25; }
        for (const [x, y, z, c] of [[0.05, 0.36, 0.122, 0x3f4a28], [-0.06, 0.24, 0.122, 0x7a7148], [0.11, 0.28, 0.05, 0x3f4a28], [-0.11, 0.33, 0.06, 0x7a7148]]) M(new G.BoxGeometry(Math.abs(x) > 0.1 ? 0.01 : 0.08, 0.06, Math.abs(x) > 0.1 ? 0.08 : 0.01), c, x, y, z); }],
      [/döner|doener|imbiss|kebab/, () => { cloth(0xffffff); apron(0xc0392b); hold(new G.ConeGeometry(0.04, 0.12, 8), 0xe8c27a, -0.2, 0.08).rotation.x = Math.PI; }],
    ];
    const instadOnly = [
      [/wikinger ?(nr|nummer|no)/, () => { cloth(0x7a2420); helmet(0xd4a017, 0xffd27a); if (!noHat) for (const s of [-1, 1]) M(new G.ConeGeometry(0.03, 0.18, 8), 0xf2ead8, s * 0.16, 0.68, 0).rotation.z = -s * 0.7; cloakB(0xb3262a); axeR(); shieldL(0xd4a017); }],
      [/kommandant|häuptling|anführer/, () => { cloth(0x3a4a5e); helmet(0x8a8a8a, 0xd4a017); cloakB(0x8a2424); spearR(); shieldL(0x2f5d9e); }],
      [/krieger|wache|wächter/, () => { cloth(0x5a4a3a); helmet(); spearR(); shieldL(0x2f5d9e); M(new G.BoxGeometry(0.24, 0.16, 0.25), 0x7a7a7a, 0, 0.33, 0); }],
      [/schmied/, () => { cloth(0x6a5a4a); apron(0x5a3a24); M(new G.BoxGeometry(0.02, 0.02, 0.14), 0x8a5a2b, 0, -0.2, 0.07, R); M(new G.BoxGeometry(0.06, 0.04, 0.04), 0x555555, 0, -0.2, 0.15, R); }],
      [/schäfer|schaefer|hirte/, () => { cloth(0x9a8a62); hood(0x7a6a4a); staff(() => M(new G.TorusGeometry(0.05, 0.012, 4, 8, Math.PI), 0x6b4a2f, 0, 0.29, 0.1, R)); }],
      [/schaman|druide|seher|heiler/, () => { cloth(0x3f4a3a); hood(0x5a4a36); if (!noHat) for (const s of [-1, 1]) M(new G.CylinderGeometry(0.008, 0.01, 0.2, 4), 0xe8dcc0, s * 0.08, 0.8, 0).rotation.z = -s * 0.5;
        staff(() => M(new G.SphereGeometry(0.04, 8, 6), 0xf2ede0, 0, 0.3, 0.05, R)); for (let i = 0; i < 5; i++) M(new G.SphereGeometry(0.014, 5, 4), [0xe0b040, 0x6fe08a, 0xb3262a][i % 3], Math.cos(i) * 0.09, 0.4, 0.1 + Math.sin(i) * 0.02); }],
      [/bordell|freudenhaus/, () => { cloth(0x8a2a3a); cloakB(0x5a1a2a); for (let i = 0; i < 6; i++) M(new G.SphereGeometry(0.014, 5, 4), [0xe0b040, 0xf2ede0][i % 2], -0.06 + i * 0.024, 0.415 - Math.abs(i - 2.5) * 0.008, 0.115); }],
      [/casino|kasino|spielhalle|glücksspiel|würfel/, () => { cloth(0x2f4a3a); cloakB(0x1b2a22); for (let i = 0; i < 5; i++) M(new G.SphereGeometry(0.014, 5, 4), 0xe0b040, -0.05 + i * 0.025, 0.41 - Math.abs(i - 2) * 0.008, 0.115); M(new G.BoxGeometry(0.05, 0.05, 0.05), 0xf2ede0, 0, -0.22, 0.04, R); }],
      [/brau|taverne|wirt|^met/, () => { cloth(0x7a5a3a); apron(0xd8c9a0); horn(); }],
      [/boot|schiff/, () => { cloth(0x4a5e7a); if (!noHat) { M(new G.CylinderGeometry(0.13, 0.135, 0.04, 10), 0x6b5a48, 0, 0.6, 0); M(new G.SphereGeometry(0.1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0x6b5a48, 0, 0.615, 0); } axeR(); }],
      [/zimmer(mann|ei|er)|tischler|schreiner/, () => { cloth(0x8a6a44); apron(0x6b4a2f); M(new G.BoxGeometry(0.02, 0.02, 0.14), 0x8a5a2b, 0, -0.2, 0.07, R); M(new G.BoxGeometry(0.06, 0.035, 0.035), 0x777777, 0, -0.2, 0.15, R); }],
      [/holzfäll|holzfaell|förster/, () => { cloth(0x4a6a3a); M(new G.CylinderGeometry(0.13, 0.17, 0.07, 10), 0x6b5a48, 0, 0.43, 0); axeR(); }],
      [/\bkoch|köchin|koechin|bäcker|baecker/, () => { cloth(0xd8c9a0); apron(0x8a6240); M(new G.CylinderGeometry(0.006, 0.006, 0.2, 4), 0x8a6240, 0, -0.2, 0.08, R).rotation.x = Math.PI / 2; M(new G.SphereGeometry(0.03, 6, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x8a6240, 0, -0.2, 0.18, R); }],
    ];
    const tokOnly = [[/pinguin/, () => { const blk = 0x1d1f2a, org = 0xf29a1e; cloth(blk); baldHat(); head.material = smat(blk); keepCloth = true;
      M(new G.SphereGeometry(0.1, 12, 8), 0xffffff, 0, 0.29, 0.05).scale.set(1, 1.3, 0.7); M(new G.SphereGeometry(0.1, 12, 8), 0xffffff, 0, 0.535, 0.03).scale.set(1, 1, 0.85);
      M(new G.ConeGeometry(0.025, 0.07, 8), org, 0, 0.515, 0.14).rotation.x = Math.PI / 2;
      arms.forEach(a => { a.children[0].scale.set(0.5, 1.15, 1.8); a.children[1].material = mat(blk); }); legs.forEach(h => { if (h.children[1]) h.children[1].material = mat(org); }); }]];
    const rules = [...(stadt === 'instad' ? instadOnly : stadt === 'tokmond' ? tokOnly : []), ...common];
    for (const [re, fn] of rules) if (re.test(job)) { fn(); matched = true; break; }
    if (matched && !keepCloth) cloth(o.shirt ?? SH);   // the designer's clothing colour wins: the job adds hat, apron and tool
  }

  const schild = arms[0].children.slice(vorher[0]), requisiten = R.children.slice(vorher[1]);   // what the job puts into the hands; sleeves follow below
  // ---- clothes: cut, pattern and extra, laid over the round body (local body coordinates, y = 0 is the middle) ----
  {
    const rad = y => { const d = Math.max(0, Math.abs(y) - 0.06); return Math.sqrt(Math.max(0, 0.115 ** 2 - d * d)); };
    const mantel = (y0, y1, c, f0 = 0, fl = PI * 2, dick = 0.002) => { const pts = [...Array(9)].map((_, i) => { const y = y0 + (y1 - y0) * i / 8; return new G.Vector2(rad(y) + dick, y); }); return [new G.LatheGeometry(pts, Math.max(3, Math.round(28 * fl / (PI * 2))), f0, fl), c, 0, 0, 0]; };   // f = 0 is the front
    const vorn = (f, w, ...r) => mantel(r[0], r[1], r[2], f - w / 2, w, r[3]);
    const an = [], arm = c => arms.forEach(a => { a.children[0].material = mat(c); }), aermel = (y, h, c, d = 0.054) => arms.forEach(a => soft([[BX, c, 0, y, 0, d, h, d]], a));
    const wo = f => [Math.sin(f), Math.cos(f)];
    if (!keepCloth) {
      if (o.pattern === 'streifen' || o.pattern === 'karo') { for (const y of [-0.075, -0.03, 0.015, 0.06]) an.push(mantel(y, y + 0.018, S2)); for (const y of [-0.045, -0.09, -0.135]) aermel(y, 0.018, S2); }
      if (o.pattern === 'längs' || o.pattern === 'karo') for (let i = 0; i < 10; i++) an.push(vorn(i * PI / 5, 0.16, -0.12, 0.125, o.pattern === 'karo' ? shade(S2, 0.85) : S2, 0.003));
      if (o.pattern === 'punkte') for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const y = -0.08 + r * 0.05, [x, z] = wo((i + (r % 2) / 2) * 2 * PI / 9), q = rad(y) - 0.006; an.push([U, S2, x * q, y, z * q, 0.0125, 0.0125, 0.0125]); }
      if (o.pattern === 'zweifarbig') { an.push(mantel(-0.165, 0, S2)); aermel(-0.15, 0.082, S2); }
      if (o.pattern === 'narrenkaro') { an.push(mantel(-0.165, 0.165, S2, 0, PI)); arms[1].children[0].material = mat(S2); aermel(-0.17, 0.02, 0xd9a930, 0.058); }
      if (cut === 'Jacke' || cut === 'Weste' || cut === 'Fellweste') {
        an.push(mantel(-0.1, 0.135, S2, 0.34, PI * 2 - 0.68, 0.007)); for (const s of [-1, 1]) an.push(vorn(s * 0.37, 0.09, -0.1, 0.13, shade(S2, 0.72), 0.009));
        if (cut === 'Jacke') { arm(S2); aermel(-0.17, 0.02, shade(S2, 0.72), 0.057); }
        if (cut === 'Fellweste') for (const y of [-0.095, 0.115]) for (let i = 1; i < 14; i++) { const [x, z] = wo(0.34 + i * (PI * 2 - 0.68) / 14), q = rad(y) + 0.008; an.push([U, i % 2 ? 0xcfc2a8 : 0xbfb196, x * q, y, z * q, 0.022, 0.02, 0.022]); }
      }
      if (cut === 'Latzhose') { an.push(mantel(-0.165, -0.035, HO, 0, PI * 2, 0.007), vorn(0, 1.35, -0.036, 0.055, HO, 0.007), vorn(0, 0.6, -0.01, 0.035, shade(HO, 0.8), 0.009)); for (const s of [-1, 1]) { an.push(vorn(s * 0.52, 0.17, 0.05, 0.155, HO, 0.007), vorn(PI + s * 0.45, 0.17, -0.036, 0.155, HO, 0.007)); const [x, z] = wo(s * 0.52); an.push([U, 0xd9a930, x * 0.122, 0.047, z * 0.122, 0.009, 0.009, 0.009]); } }
      if (cut === 'Kapuzenpulli') { an.push(vorn(0, 1.1, -0.075, -0.015, shade(SH, 0.82), 0.006), [U, shade(SH, 0.88), 0, 0.115, -0.09, 0.1, 0.05, 0.05]); for (const s of [-1, 1]) an.push([new G.CapsuleGeometry(0.0045, 0.06, 4, 8), 0xf4f0e6, s * 0.028, 0.065, 0.116]); }
      if (cut === 'Kettenhemd') { for (let i = 0; i < 9; i++) an.push(mantel(-0.125 + i * 0.028, -0.125 + i * 0.028 + 0.028, i % 2 ? 0xa7adb5 : 0x868d96, 0, PI * 2, 0.006)); aermel(-0.045, 0.11, 0x979ea7, 0.06); }
      if (cut === 'Lederrüstung') { an.push(mantel(-0.12, 0.13, 0x6b4426, 0, PI * 2, 0.006)); for (const y of [-0.03, 0.03, 0.08]) for (const f of [-0.6, -0.2, 0.2, 0.6]) { const [x, z] = wo(f), q = rad(y) + 0.006; an.push([U, 0xc9a14a, x * q, y, z * q, 0.008, 0.008, 0.008]); } arms.forEach(a => soft([[U, 0x5a3820, 0, -0.012, 0, 0.044, 0.036, 0.044]], a)); }
      if (cut === 'Kleid' || cut === 'Robe') {
        const lang = cut === 'Robe'; soft(lang ? [[new G.CylinderGeometry(0.119, 0.175, 0.25, 28), SH, 0, 0.158, 0], [new G.CylinderGeometry(0.1735, 0.1775, 0.02, 28), S2, 0, 0.043, 0], [new G.TorusGeometry(0.122, 0.009, 8, 28), S2, 0, 0.262, 0, 1, 1, 1, PI / 2]] : [[new G.CylinderGeometry(0.112, 0.172, 0.15, 28), SH, 0, 0.19, 0], [new G.CylinderGeometry(0.1685, 0.1735, 0.014, 28), shade(SH, 0.8), 0, 0.122, 0]]);
      }
    }
    if (an.length) soft(an, body);
    const mond = stadt === 'tokmond', ex = o.extra;
    if (ex === 'Schal') { const q = mond ? 0.13 : 0.098, y = mond ? 0.432 : 0.428; soft([[new G.TorusGeometry(q, 0.022, 12, 28), S2, 0, y, 0, 1, 1, 1, PI / 2], [BX, S2, 0.045, y - 0.075, q + 0.022, 0.042, 0.13, 0.014], [BX, shade(S2, 0.75), 0.045, y - 0.128, q + 0.022, 0.044, 0.016, 0.016]]); }
    if (ex === 'Halskette') soft([...Array(9)].map((_, i) => { const f = -0.95 + i * 0.2375, [x, z] = wo(f), y = 0.385 - Math.cos(f * 1.4) * 0.035, q = rad(y - 0.3) + 0.008 + (mond ? 0.012 : 0); return [U, i === 4 ? S2 : 0xd9a930, x * q, y - (i === 4 ? 0.008 : 0), z * q, i === 4 ? 0.018 : 0.011, i === 4 ? 0.018 : 0.011, 0.01]; }));
    if (ex === 'Fliege') soft([...[-1, 1].map(s => [U, S2, s * 0.028, 0.408, 0.122, 0.028, 0.019, 0.011, 0, s * 0.3]), [U, shade(S2, 0.75), 0, 0.408, 0.127, 0.011, 0.012, 0.01]]);
    if (ex === 'Krawatte') soft([[U, shade(S2, 0.8), 0, 0.405, 0.118, 0.014, 0.012, 0.012], [new G.CylinderGeometry(0.01, 0.021, 0.1, 4), S2, 0, 0.345, 0.125, 1, 1, 0.35], [new G.ConeGeometry(0.021, 0.025, 4), S2, 0, 0.283, 0.125, 1, 1, 0.35, 0, PI]]);
    if (ex === 'Umhang' && !(o.cloak && stadt === 'instad')) { const z = mond ? -0.075 : -0.012; soft([[new G.CylinderGeometry(0.122, 0.185, 0.33, 24, 1, true, PI * 0.68, PI * 0.64), S2, 0, 0.255, z], ...(mond ? [] : [[new G.TorusGeometry(0.1, 0.012, 10, 28), shade(S2, 0.75), 0, 0.42, 0, 1, 1, 1, PI / 2]]), [U, 0xd9a930, 0, mond ? 0.415 : 0.413, mond ? 0.14 : 0.108, 0.017, 0.017, 0.009]]); }
    if (ex === 'Rucksack') { soft([[BX, S2, 0, 0.31, -0.16, 0.17, 0.19, 0.075], [BX, shade(S2, 0.8), 0, 0.275, -0.205, 0.12, 0.08, 0.025], [new G.CapsuleGeometry(0.03, 0.12, 6, 14), shade(S2, 0.65), 0, 0.42, -0.16, 1, 1, 1, 0, PI / 2]]); soft([-1, 1].map(s => vorn(s * 0.72, 0.16, -0.05, 0.15, shade(S2, 0.65), 0.01)), body); }
  }

  // ---- face, the same for all towns: eyes, brows, nose, mouth, marks, glasses ----
  {
    const auf = (x, y, d = 0) => Math.sqrt(Math.max(0, 0.125 ** 2 - x * x - (y - 0.545) ** 2)) + d, p = [], DUNKEL = 0x1b1b22, k = (c, x, y, z, sx, sy, sz, rz = 0) => p.push([U, c, x, y, z, sx, sy, sz, 0, rz]);
    const HB = shade(HC, 0.82), auge = o.eyes || 'rund', iris = o.eyeColor, dunkel = iris == null, gross = auge === 'groß' ? 1.32 : 1, hoch = auge === 'schmal' ? 0.55 : 1, bogen = (x, y, r, rz) => p.push([new G.TorusGeometry(r, 0.0042, 8, 16, PI), DUNKEL, x, y, auf(x, y, 0.002), 1, 1, 1, 0, rz]);
    const lid = (s, y0, rz) => p.push([new G.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), shade(SKIN, 0.9), s * 0.045, y0, 0.111, 0.028 * gross, 0.034, 0.0215, 0, rz]);
    for (const s of [-1, 1]) {
      const x = s * 0.045, zu = auge === 'lachend' || (auge === 'zwinkernd' && s === 1);
      if (zu) bogen(x, 0.555, 0.019, 0);
      else {
        if (dunkel) k(DUNKEL, x, 0.56, 0.113, 0.0176 * gross, 0.0253 * gross * hoch, 0.0132);
        else { k(0xffffff, x, 0.56, 0.11, 0.024 * gross, 0.0285 * gross * hoch, 0.0145); k(iris, x, 0.56, 0.117, 0.0155 * gross, 0.0175 * gross * hoch, 0.0105); k(DUNKEL, x, 0.56, 0.1205, 0.0078 * gross, 0.0092 * gross * hoch, 0.0088); }
        k(0xffffff, x + 0.007, 0.56 + 0.009 * hoch, dunkel ? 0.1235 : 0.127, 0.0055, 0.0055 * (hoch + 1) / 2, 0.004);
        if (auge === 'müde') lid(s, 0.562, 0); if (auge === 'grimmig') lid(s, 0.566, s * 0.42);
      }
      if (F && !keepCloth) p.push([BX, DUNKEL, s * 0.066, zu ? 0.566 : 0.56 + 0.022 * hoch * gross, auf(0.066, 0.58, 0.003), 0.026, 0.006, 0.008, 0, s * 0.45]);
      if (keepCloth) continue;   // the penguin keeps its beak
      const by = 0.6 + (gross - 1) * 0.045, br = { dünn: [0.024, 0.0035, -0.12, 0], buschig: [0.029, 0.0115, -0.08, 0.002], grimmig: [0.027, 0.0075, 0.42, -0.004], erstaunt: [0.023, 0.0055, -0.3, 0.017] }[o.brows] || [0.025, 0.006, -0.12, 0];
      if (o.brows !== 'keine' && o.brows !== 'durchgehend') k(HB, s * 0.047, by + br[3], auf(0.047, by + br[3], 0.004), br[0], br[1], 0.0075, s * br[2]);
      if (o.mark === 'Sommersprossen') for (const [a, b] of [[0.058, 0.533], [0.072, 0.54], [0.086, 0.532], [0.066, 0.522]]) k(shade(SKIN, 0.62), s * a, b, auf(a, b), 0.0045, 0.0045, 0.003);
      if (o.mark === 'Kriegsbemalung') for (const i of [0, 1]) p.push([BX, [0x2d5da8, 0xb3262a][i], s * 0.077, 0.533 - i * 0.017, auf(0.077, 0.533 - i * 0.017, 0.001), 0.045, 0.009, 0.014, 0, s * 0.15]);
      if (o.mark === 'Rosenwangen') for (let i = 0; i < 6; i++) { const g = new G.RingGeometry(Math.max(0.0001, i / 6), (i + 1) / 6, 28, 1), q = g.attributes.position; for (let j = 0; j < q.count; j++) { const x = s * 0.07 + q.getX(j) * 0.027, y = 0.518 + q.getY(j) * 0.019; q.setXYZ(j, x, y, auf(x, y, 0.0012)); } g.computeVertexNormals(); p.push([g, new G.Color(SKIN).lerp(new G.Color(0xe8506a), 0.5 * (1 - (i / 6) ** 1.6)).getHex(), 0, 0, 0]); }
      if (o.mark === 'Lachfalten') for (const i of [0, 1]) p.push([BX, shade(SKIN, 0.7), s * 0.08, 0.562 - i * 0.012, auf(0.08, 0.556), 0.016, 0.003, 0.006, 0, s * (0.35 - i * 0.6)]);
    }
    if (!keepCloth) {
      if (o.brows === 'durchgehend') k(HB, 0, 0.602, auf(0, 0.602, 0.002), 0.072, 0.0085, 0.012);
      if (o.mark === 'Narbe') { p.push([BX, shade(SKIN, 0.62), -0.066, 0.525, auf(0.066, 0.525, 0.001), 0.006, 0.055, 0.008, 0, 0.35]); for (const d of [-0.014, 0, 0.014]) p.push([BX, shade(SKIN, 0.62), -0.066 - d * 0.35, 0.525 + d, auf(0.066, 0.525, 0.001), 0.018, 0.004, 0.008, 0, 0.35]); }
      if (o.mark === 'Schönheitsfleck') k(0x3a2018, 0.045, 0.503, auf(0.045, 0.503), 0.0055, 0.0055, 0.004);
      const N = shade(SKIN, 0.93), nase = { klein: [0.012, 0.0105, 0.011], groß: [0.028, 0.026, 0.03], breit: [0.032, 0.015, 0.017], lang: [0.015, 0.016, 0.04], rot: [0.026, 0.025, 0.024] }[o.nose] || [0.02, 0.017, 0.018];
      if (o.nose === 'spitz') p.push([new G.ConeGeometry(0.017, 0.055, 16), N, 0, 0.537, 0.142, 1, 1, 1, PI / 2]); else k(o.nose === 'rot' ? 0xd8362a : N, 0, 0.535, 0.124 + (nase[2] - 0.018) * 0.4, ...nase);
      // band on the face between two curves (t from -1 to 1), h = how far it bulges
      const LIPPE = mix(SKIN, 0x7a2622, 0.72), INNEN = 0x5a1a1c, m = o.mouth || 'lächelnd', rund = t => Math.sqrt(Math.max(0, 1 - t * t));
      const band = (c, w, oben, unten, d = 0.001, h = 0) => { const g = new G.PlaneGeometry(2, 1, 28, 6), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getX(i), v = 0.5 - q.getY(i), x = t * w, y = oben(t) + (unten(t) - oben(t)) * v; q.setXYZ(i, x, y, auf(x, y, d + h * Math.sin(PI * v) * rund(t))); } g.computeVertexNormals(); p.push([g, c, 0, 0, 0]); };
      const strich = (w, y, dick = 0.0042) => band(LIPPE, w, t => y(t) + dick * (0.35 + 0.65 * rund(t)), t => y(t) - dick * (0.35 + 0.65 * rund(t)), 0.0012, 0.003), winkel = (x, y) => k(LIPPE, x, y, auf(x, y, 0.001), 0.0042, 0.0042, 0.003);
      const smile = t => 0.49 + 0.014 * t * t;
      if (m === 'lächelnd' || m === 'zunge') { strich(0.031, smile); for (const s of [-1, 1]) winkel(s * 0.031, 0.5045); }
      if (m === 'zunge') { band(0xe0566a, 0.0115, () => 0.489, t => 0.485 - 0.019 * rund(t), 0.003, 0.004); band(0xb93d52, 0.0011, () => 0.487, () => 0.474, 0.0075); }
      if (m === 'traurig') strich(0.026, t => 0.501 - 0.013 * t * t);
      if (m === 'schief') { strich(0.028, t => 0.495 + 0.007 * t + 0.006 * t * t); winkel(0.028, 0.508); }
      if (m === 'neutral') strich(0.022, () => 0.497);
      if (m === 'staunend') { band(LIPPE, 0.0165, t => 0.494 + 0.02 * rund(t), t => 0.494 - 0.02 * rund(t), 0.001, 0.002); band(INNEN, 0.0115, t => 0.494 + 0.0145 * rund(t), t => 0.494 - 0.0145 * rund(t), 0.0042); }
      if (m === 'grinsend') { const o1 = t => 0.507 + 0.006 * t * t, u1 = t => o1(t) - 0.03 * rund(t); band(LIPPE, 0.0385, t => o1(t) + 0.0035, t => u1(t) - 0.0035, 0.001); band(INNEN, 0.035, o1, u1, 0.002);
        band(0xe0566a, 0.02, t => 0.4865 + 0.004 * rund(t), t => 0.4865 - 0.0065 * rund(t), 0.003); band(0xffffff, 0.031, o1, t => o1(t) - 0.0095 * rund(t) ** 0.5, 0.003, 0.001); }
      if (m === 'rote Lippen') { const mitte = t => 0.4985 + 0.004 * t * t; band(0xc0283c, 0.025, t => mitte(t) + (0.0075 + 0.0035 * Math.sin(Math.min(1, Math.abs(t) * 2.6) * PI / 2)) * (1 - t * t), mitte, 0.001, 0.0035); band(0xd0364a, 0.025, mitte, t => mitte(t) - 0.0115 * rund(t), 0.001, 0.005); band(0x6e1220, 0.025, t => mitte(t) + 0.001 * rund(t), t => mitte(t) - 0.001 * rund(t), 0.0022); }
      const g = o.glasses, RAND = g === 'rund' || g === 'Monokel' ? 0xc9a14a : 0x1f2329, by2 = 0.56;
      if (g === 'rund' || g === 'eckig' || g === 'Sonnenbrille') for (const s of [-1, 1]) {
        if (g === 'rund') p.push([new G.TorusGeometry(0.033, 0.0042, 8, 26), RAND, s * 0.046, by2, 0.131]);
        if (g === 'eckig') for (const [x, y, a, b] of [[0, 0.028, 0.074, 0.007], [0, -0.028, 0.074, 0.007], [-0.0345, 0, 0.007, 0.056], [0.0345, 0, 0.007, 0.056]]) p.push([BX, RAND, s * 0.047 + x, by2 + y, 0.131, a, b, 0.008]);
        if (g === 'Sonnenbrille') p.push([U, 0x14161b, s * 0.046, by2, 0.124, 0.037, 0.03, 0.015]);
        p.push([BX, RAND, s * 0.103, by2 + 0.006, 0.117, 0.05, 0.006, 0.006, 0, 0], [BX, RAND, s * 0.127, by2 + 0.006, 0.06, 0.006, 0.006, 0.12]);
      }
      if (g === 'rund' || g === 'eckig' || g === 'Sonnenbrille') p.push([BX, RAND, 0, by2 + 0.008, 0.133, 0.03, 0.006, 0.006]);
      if (g === 'Monokel') p.push([new G.TorusGeometry(0.033, 0.0048, 8, 26), RAND, 0.046, by2, 0.131], [new G.CapsuleGeometry(0.0022, 0.12, 4, 6), RAND, 0.082, 0.495, 0.118, 1, 1, 1, 0.12, 0.05]);
      if (g === 'Augenklappe') p.push([U, 0x17171c, 0.046, by2, 0.115, 0.034, 0.034, 0.018], [new G.TorusGeometry(0.1275, 0.0045, 8, 36), 0x17171c, 0, 0.572, 0, 1, 1, 1, PI / 2, 0.22]);
    }
    soft(p);
  }

  const nachKleid = R.children.length;
  // ---- jobs the towns have no outfit for: a simple tool in the right hand (box style) ----
  let ausruestung = matched ? 'stadt' : '';
  if (!matched && o.tool && TOOL_KEYS.includes(o.tool)) {
    ausruestung = o.tool;
    const hand = (geo, c, x, y, z) => M(geo, c, x, y, z, R);
    if (o.tool === 'hammer') { hand(new G.BoxGeometry(0.02, 0.02, 0.16), 0x8a5a2b, 0, -0.2, 0.08); hand(new G.BoxGeometry(0.07, 0.04, 0.04), 0x777777, 0, -0.2, 0.17); }
    if (o.tool === 'löffel') { hand(new G.CylinderGeometry(0.008, 0.008, 0.2, 5), 0x8a6240, 0, -0.2, 0.09).rotation.x = Math.PI / 2; hand(new G.SphereGeometry(0.035, 6, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xc9ccd2, 0, -0.2, 0.2); }
    if (o.tool === 'schwert') { hand(new G.BoxGeometry(0.014, 0.04, 0.26), 0xd6dbe2, 0, -0.2, 0.2); hand(new G.BoxGeometry(0.07, 0.016, 0.02), 0xd9a93f, 0, -0.2, 0.07); }
    if (o.tool === 'spaten') { hand(new G.CylinderGeometry(0.01, 0.01, 0.5, 5), 0x7a5233, 0, -0.1, 0.05); hand(new G.BoxGeometry(0.07, 0.02, 0.09), 0x9aa0a8, 0, -0.33, 0.07); }
    if (o.tool === 'buch') { hand(new G.BoxGeometry(0.1, 0.03, 0.13), 0x7b1e1a, 0, -0.2, 0.08); }
    if (o.tool === 'stab') { hand(new G.CylinderGeometry(0.012, 0.014, 0.6, 5), 0x5a3a22, 0, -0.03, 0.05); const s = hand(new G.SphereGeometry(0.04, 8, 6), 0x8a3ab9, 0, 0.3, 0.05); s.material = glow(0x8a3ab9); }
    if (o.tool === 'äxte') {   // one axe per hand; the left one hangs in its own group, upright like the right one
      const links = new G.Group(), w = cut === 'Kleid' || cut === 'Robe' ? 0.26 : cut === 'Fellweste' ? 0.3 : 0.18; links.position.y = -0.2; links.rotation.z = w; arms[0].add(links);
      for (const [par, y] of [[R, -0.2], [links, 0]]) { M(new G.BoxGeometry(0.022, 0.022, 0.3), 0x8a6240, 0, y, 0.1, par); M(new G.BoxGeometry(0.014, 0.11, 0.055), 0xc3c8d0, 0, y + 0.035, 0.215, par); M(new G.BoxGeometry(0.008, 0.135, 0.02), 0xe8ecf1, 0, y + 0.035, 0.25, par); M(new G.BoxGeometry(0.03, 0.035, 0.04), 0x5b6470, 0, y, 0.215, par); }
    }
    if (o.tool === 'beutel') { hand(new G.SphereGeometry(0.05, 8, 6), 0x8a5f1a, 0, -0.24, 0.05).scale.set(1, 1.1, 0.9); }
  }

  // ---- arms hang a little away from belt, hem and skirt; what the hand holds stays upright, long shafts lean away from hat and hem ----
  if (stadt !== 'tokmond') {
    const w = cut === 'Kleid' || cut === 'Robe' ? 0.26 : cut === 'Fellweste' ? 0.3 : stadt === 'instad' ? 0.18 : 0.12; arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * w; });
    requisiten.push(...R.children.slice(nachKleid)); const lang = requisiten.some(m => m.geometry?.parameters?.height >= 0.45);
    for (const m of schild) m.position.x *= -1;   // on the outer side of the left arm
    if (requisiten.length) { const griff = new G.Group(); griff.position.set(lang ? 0.02 : 0, -0.2, 0); griff.rotation.z = -w - (lang ? 0.22 : 0); for (const m of requisiten) { m.position.y += 0.2; griff.add(m); } R.add(griff); }
  } else if (cut === 'Kleid' || cut === 'Robe') arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.26; });

  grp.traverse(m => { if (m.isMesh) m.castShadow = !(m.material && m.material.transparent); });
  grp.userData = { ausruestung, arms, legs, voll: [schild.length > 0 || ausruestung === 'äxte', requisiten.length > 0], dispose() { grp.traverse(m => { if (m.isMesh) { m.geometry && m.geometry.dispose(); [].concat(m.material).forEach(x => x && x.dispose && x.dispose()); } }); } };
  return grp;
}
