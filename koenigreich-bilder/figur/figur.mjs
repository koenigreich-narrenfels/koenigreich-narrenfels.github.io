// Resident figure of the three towns (Tubetal, Instad, Tokmond) for the portal designer.
// The figure code is copied from index.html / instad.html / tokmond.html (person(), dressFor(), hair, face, belt, shoes,
// Viking details, space suit), made parametric: skin, hair style + colour, beard, shirt colour, headgear, cloak, job.
// Nothing is cached between calls: every figure owns its geometries and materials (group.userData.dispose() frees them).
//   buildFigure(THREE, { stadt, gender, skin, hairStyle, hairColor, beard, shirt, headgear, cloak, job, tool })
//   colours are numbers (0xRRGGBB); gender 'männlich' | 'weiblich'; hairStyle kurz|lang|zopf|irokese|glatze; beard kein|kurz|voll.
// Returns a THREE.Group standing on y = 0, facing +z. group.userData = { dispose, ausruestung: 'stadt' | tool key | '' }.

export const TOOL_KEYS = ['hammer', 'löffel', 'schwert', 'spaten', 'buch', 'stab', 'beutel'];

export function buildFigure(THREE, o) {
  const G = THREE, stadt = o.stadt || 'tubetal', F = o.gender === 'weiblich';
  const SKIN = o.skin ?? 0xf1c9a5, HC = o.hairColor ?? 0x6b4a2f, SH = o.shirt ?? 0x2d5da8, style = o.hairStyle || (F ? 'lang' : 'kurz');
  const hat = o.headgear && o.headgear !== 'ohne' ? o.headgear : null, beard = F ? 'kein' : (o.beard || 'kein');
  const shade = (c, f) => new G.Color(c).multiplyScalar(f).getHex();
  const mc = new Map(), sc = new Map();
  const mat = c => { if (!mc.has(c)) mc.set(c, new G.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 })); return mc.get(c); };
  const smat = c => { if (!sc.has(c)) sc.set(c, new G.MeshStandardMaterial({ color: c, roughness: 0.8 })); return sc.get(c); };
  const glow = c => new G.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, flatShading: true });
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
  const hairOn = style !== 'glatze';

  // ---------------------------------------------------------------- Tubetal ----
  if (stadt === 'tubetal') {
    const SHOE = new G.BoxGeometry(0.084, 0.04, 0.115), NOSE = new G.SphereGeometry(0.02, 6, 5), BALL = new G.SphereGeometry(0.1, 8, 6);
    const BROW = new G.BoxGeometry(0.05, 0.012, 0.014), MOUTH = new G.TorusGeometry(0.02, 0.004, 4, 8, Math.PI), BELT = new G.CylinderGeometry(0.118, 0.118, 0.022, 12), BUCKLE = new G.BoxGeometry(0.03, 0.026, 0.01);
    const legGeo = bake([[new G.BoxGeometry(0.07, 0.16, 0.07), 0x2b2b33, 0, -0.08, 0], [SHOE, 0x4a3426, 0, -0.14, 0.014]]);
    const parts = [[NOSE, shade(SKIN, 0.93), 0, 0.535, 0.124, 1, 0.85, 0.9], [MOUTH, 0x9a4a3c, 0, 0.512, 0.1185, 1, 1, 1, 0, Math.PI], [BELT, 0x3a2a1e, 0, 0.245, 0], [BUCKLE, 0xd9a930, 0, 0.245, 0.117]];
    for (const s of [-1, 1]) { parts.push([NOSE, SKIN, s * 0.124, 0.545, -0.005, 0.6, 1.2, 0.9]); parts.push([BROW, HC, s * 0.047, 0.598, 0.108, 1, 1, 1, 0, s * -0.12]); }
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip);
      hip.add(new G.Mesh(legGeo, BAKED)); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh);
      const arm = new G.Mesh(new G.BoxGeometry(0.05, 0.19, 0.05), mat(SH)); arm.position.y = -0.095;
      const hand = new G.Mesh(new G.SphereGeometry(0.032, 6, 5), mat(SKIN)); hand.position.y = -0.2; sh.add(arm, hand); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 4, 10), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 16, 12), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    for (const s of [-1, 1]) {
      const e = new G.Mesh(new G.SphereGeometry(0.022, 6, 5), mat(0x1b1b22)); e.scale.set(0.8, 1.15, 0.6); e.position.set(s * 0.045, 0.56, 0.113); grp.add(e);
      const hl = new G.Mesh(new G.SphereGeometry(0.007, 4, 3), mat(0xffffff)); hl.position.set(s * 0.045 + 0.007, 0.57, 0.126); grp.add(hl);
      const ch = new G.Mesh(new G.SphereGeometry(0.02, 6, 4), mat(0xf29a8e)); ch.scale.set(1, 0.6, 0.4); ch.position.set(s * 0.075, 0.52, 0.098); grp.add(ch);
    }
    if (hairOn) {
      const cap = new G.Mesh(new G.SphereGeometry(0.133, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(HC)); cap.position.set(0, 0.55, -0.012); cap.rotation.x = -0.35; grp.add(cap);
      const hx = style === 'lang' ? [[BALL, HC, 0, 0.5, -0.075, 1.35, 1.7, 0.85], [BALL, HC, -0.115, 0.5, -0.02, 0.35, 1.2, 0.8], [BALL, HC, 0.115, 0.5, -0.02, 0.35, 1.2, 0.8]]   // long hair down the back and sides
        : style === 'irokese' ? [] : [[BALL, HC, 0, 0.5, -0.07, 1, 1.15, 0.8], [BALL, HC, 0, 0.665, -0.01, 0.55, 0.55, 0.55]];   // short back + top tuft
      if (hx.length) { const m = new G.Mesh(bake(hx), BAKED); m.userData.hair = true; m.userData.tuft = style !== 'lang'; grp.add(m); }
    }
    grp.add(new G.Mesh(bake(parts), BAKED));

  // ---------------------------------------------------------------- Instad ----
  } else if (stadt === 'instad') {
    const PG = { sph: new G.SphereGeometry(1, 6, 4), sphS: new G.SphereGeometry(1, 4, 3), cuff: new G.CylinderGeometry(0.03, 0.03, 0.016, 7), hand: new G.SphereGeometry(0.032, 6, 5),
      hem: new G.CylinderGeometry(0.12, 0.14, 0.07, 12), trim: new G.CylinderGeometry(0.1405, 0.1405, 0.012, 12), belt: new G.TorusGeometry(0.118, 0.016, 4, 14), fur: new G.CylinderGeometry(0.13, 0.17, 0.07, 10), brooch: new G.CylinderGeometry(0.025, 0.025, 0.01, 8) };
    const B = BX, S = PG.sph;
    const legGeo = bake([[B, 0x8a7a62, 0, -0.08, 0, 0.07, 0.16, 0.07], [B, 0x5e4a36, 0, -0.05, 0, 0.075, 0.014, 0.075], [B, 0x5e4a36, 0, -0.1, 0, 0.075, 0.014, 0.075],   // linen trousers, leg wraps
      [B, 0x3a2a1e, 0, -0.15, 0.012, 0.08, 0.04, 0.1], [B, 0x2a1d14, 0, -0.158, 0.06, 0.075, 0.022, 0.03], [B, 0x5e4a36, 0, -0.124, 0.012, 0.085, 0.016, 0.085]]);   // shoe, toe cap, folded boot top
    const handGeo = bake([[PG.hand, SKIN, 0, -0.2, 0], [PG.cuff, 0x5e4a36, 0, -0.178, 0], [B, SKIN, 0, -0.205, 0.028, 0.014, 0.03, 0.014]]);
    const parts = [[S, shade(SKIN, 0.94), 0, 0.535, 0.125, 0.018, 0.0162, 0.0198], [B, 0xa0523c, 0, 0.498, 0.121, 0.03, 0.006, 0.01],
      [PG.belt, 0x4a3424, 0, 0.23, 0, 1, 1, 1, Math.PI / 2], [B, 0xc9a14a, 0, 0.23, 0.124, 0.035, 0.03, 0.012], [PG.hem, SH, 0, 0.19, 0], [PG.trim, 0xc9a14a, 0, 0.162, 0]];
    for (const s of [-1, 1]) parts.push([S, 0x1b1b22, s * 0.045, 0.56, 0.113, 0.0176, 0.0253, 0.0132], [PG.sphS, 0xffffff, s * 0.045 + 0.007, 0.57, 0.126, 0.007, 0.007, 0.007], [S, 0xf29a8e, s * 0.075, 0.52, 0.098, 0.02, 0.012, 0.008],
      [S, shade(SKIN, 0.97), s * 0.123, 0.54, 0, 0.012, 0.02, 0.02], [B, hairOn ? HC : 0x4a3424, s * 0.045, 0.59, 0.113, 0.04, 0.009, 0.012, 0, s * 0.12]);
    if (o.cloak) parts.push([PG.fur, 0x8a7a66, 0, 0.43, 0], [PG.brooch, 0xc9a14a, 0.06, 0.42, 0.14, 1, 1, 1, Math.PI / 2]);   // fur mantle + brooch
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip); hip.add(new G.Mesh(legGeo, BAKED)); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh);
      const arm = new G.Mesh(new G.BoxGeometry(0.05, 0.19, 0.05), mat(SH)); arm.position.y = -0.095; sh.add(arm, new G.Mesh(handGeo, BAKED)); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 4, 10), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 16, 12), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    if (hairOn) { const cap = new G.Mesh(new G.SphereGeometry(0.133, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(HC)); cap.position.set(0, 0.55, -0.012); cap.rotation.x = -0.35; grp.add(cap); }
    grp.add(new G.Mesh(bake(parts), BAKED));

  // ---------------------------------------------------------------- Tokmond ----
  } else {
    const add = (par, geo, m, x, y, z) => { const mm = new G.Mesh(geo, m); mm.position.set(x, y, z); par.add(mm); return mm; };
    const legG = new G.BoxGeometry(0.07, 0.16, 0.07), armG = new G.BoxGeometry(0.05, 0.19, 0.05), handG = new G.SphereGeometry(0.032, 6, 5);
    const white = mat(0xe8e8f0), grey = mat(0x9aa0b0), warm = mat(0xf29a8e), X = Math.PI / 2;
    for (const s of [-1, 1]) {
      const hip = new G.Group(); hip.position.set(s * 0.05, 0.16, 0); grp.add(hip); add(hip, legG, mat(0x2b2b33), 0, -0.08, 0); legs.push(hip);
      const sh = new G.Group(); sh.position.set(s * 0.15, 0.39, 0); grp.add(sh); add(sh, armG, mat(SH), 0, -0.095, 0); add(sh, handG, mat(SKIN), 0, -0.2, 0); arms.push(sh);
    }
    body = new G.Mesh(new G.CapsuleGeometry(0.115, 0.12, 4, 10), smat(SH)); body.position.y = 0.3; grp.add(body);
    head = new G.Mesh(new G.SphereGeometry(0.125, 16, 12), smat(SKIN)); head.position.y = 0.545; grp.add(head);
    for (const s of [-1, 1]) {
      add(grp, new G.SphereGeometry(0.022, 6, 5), mat(0x1b1b22), s * 0.045, 0.56, 0.113).scale.set(0.8, 1.15, 0.6);
      add(grp, new G.SphereGeometry(0.007, 4, 3), mat(0xffffff), s * 0.045 + 0.007, 0.57, 0.126);
      add(grp, new G.SphereGeometry(0.02, 6, 4), mat(0xf29a8e), s * 0.075, 0.52, 0.098).scale.set(1, 0.6, 0.4);
    }
    if (hairOn) { const cap = add(grp, new G.SphereGeometry(0.133, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(HC), 0, 0.55, -0.012); cap.rotation.x = -0.35; }
    // space suit: boots, knee pads + soles, gloves, cuffs + shoulder pads, collar ring, chest box, pack, glass helmet
    const knee = new G.BoxGeometry(0.075, 0.04, 0.02), sole = new G.BoxGeometry(0.092, 0.02, 0.112), cuff = new G.CylinderGeometry(0.036, 0.036, 0.022, 5), pad = new G.SphereGeometry(0.046, 5, 3);
    legs.forEach(h => { add(h, new G.BoxGeometry(0.085, 0.045, 0.105), white, 0, -0.1175, 0.012); add(h, knee, grey, 0, -0.07, 0.04); add(h, sole, grey, 0, -0.15, 0.012); });
    arms.forEach(a => { a.children[1].material = white; add(a, cuff, grey, 0, -0.172, 0); add(a, pad, grey, 0, -0.005, 0); });
    add(grp, new G.TorusGeometry(0.12, 0.018, 3, 12), grey, 0, 0.42, 0).rotation.x = X;
    add(grp, new G.BoxGeometry(0.1, 0.055, 0.02), grey, 0, 0.345, 0.114); add(grp, new G.BoxGeometry(0.1, 0.02, 0.075), grey, 0, 0.415, -0.14);
    for (const x of [-0.025, 0.025]) add(grp, new G.SphereGeometry(0.009, 4, 2), warm, x, 0.345, 0.126);
    add(grp, new G.BoxGeometry(0.15, 0.17, 0.07), white, 0, 0.32, -0.14);
    {
      if (o.headgear !== 'ohne') {
        const hel = add(grp, new G.SphereGeometry(0.19, 16, 12), new G.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false }), 0, 0.56, 0); hel.renderOrder = 1;
        if (hat === 'Antennenhelm') {   // Kometzki's big antenna with the red tip
          add(grp, new G.CylinderGeometry(0.008, 0.008, 0.16, 5), grey, 0.08, 0.8, 0); add(grp, new G.SphereGeometry(0.025, 8, 6), glow(0xff4a4a), 0.08, 0.88, 0);
        } else { add(grp, new G.CylinderGeometry(0.006, 0.006, 0.09, 4), grey, 0.1, 0.735, -0.01); add(grp, new G.SphereGeometry(0.014, 4, 2), warm, 0.1, 0.785, -0.01); }
      }
    }
  }

  // ---- shared helpers (same signatures as the towns' dressFor) ----
  const M = (geo, c, x, y, z, par = grp) => { const m = new G.Mesh(geo, mat(c)); m.position.set(x, y, z); par.add(m); return m; };
  const isCap = m => m.geometry && m.geometry.parameters && m.geometry.parameters.radius === 0.133;
  const baldHat = () => grp.children.forEach(m => { if (isCap(m) || (m.userData.hair && m.userData.tuft)) m.visible = false; });
  const R = arms[1];

  // ---- hair styles that the towns do not generate by themselves, and the beard ----
  if (hairOn) {
    if (style === 'irokese') {
      grp.children.forEach(m => { if (isCap(m)) m.visible = false; });
      const sp = []; [-0.07, -0.035, 0, 0.035, 0.07].forEach((z, i) => sp.push([new G.ConeGeometry(0.028, 0.1 + (i % 2) * 0.035, 5), HC, 0, 0.655 + (i % 2) * 0.018, z * 1.1]));
      sp.push([BX, HC, 0, 0.64, 0, 0.05, 0.03, 0.2]); grp.add(new G.Mesh(bake(sp), BAKED)).userData.hair = true;
    }
    if (style === 'zopf') for (const s of [-1, 1]) { const bg = [0, 1, 2].map(i => [BX, i % 2 ? shade(HC, 1.12) : HC, 0, 0.5 - i * 0.055, 0, 0.034, 0.06, 0.034]); bg.push([BX, 0xd9a930, 0, 0.5 - 3 * 0.055, 0, 0.04, 0.014, 0.04]); const m = new G.Mesh(bake(bg), BAKED); m.position.set(s * 0.125, 0, -0.03); m.userData.braid = true; grp.add(m); }
  }
  if (hairOn && style === 'lang' && stadt !== 'tubetal') {   // long hair in the same ball style as Tubetal's
    const B8 = new G.SphereGeometry(0.1, 8, 6); grp.add(new G.Mesh(bake([[B8, HC, 0, 0.5, -0.075, 1.35, 1.7, 0.85], [B8, HC, -0.115, 0.5, -0.02, 0.35, 1.2, 0.8], [B8, HC, 0.115, 0.5, -0.02, 0.35, 1.2, 0.8]]), BAKED));
  }
  if (beard !== 'kein') {
    const bp = beard === 'voll' ? [[BX, HC, 0, 0.45, 0.1, 0.15, 0.1, 0.05], [BX, HC, 0, 0.512, 0.118, 0.13, 0.025, 0.025]] : [[BX, HC, 0, 0.478, 0.108, 0.11, 0.045, 0.04], [BX, HC, 0, 0.512, 0.118, 0.085, 0.016, 0.02]];
    grp.add(new G.Mesh(bake(bp), BAKED));
  }

  // ---- female variant (the towns have one body plan): narrower shoulders, lashes, a skirt in Tubetal; long hair is the default ----
  if (F) {
    body.scale.set(0.88, 1, 0.94); arms.forEach((a, i) => a.position.x = (i ? 1 : -1) * 0.136);
    const lash = []; for (const s of [-1, 1]) lash.push([BX, 0x1b1b22, s * 0.056, 0.582, 0.114, 0.034, 0.007, 0.01, 0, s * 0.35]);
    grp.add(new G.Mesh(bake(lash), BAKED));
    if (stadt === 'tubetal') M(new G.CylinderGeometry(0.1, 0.17, 0.15, 12), SH, 0, 0.19, 0).material = smat(SH);
    if (stadt === 'instad') body.scale.set(0.88, 1, 0.94);
  }

  // ---- headgear chosen in the designer ----
  if (hat) {
    if (hat !== 'Raumhelm' && hat !== 'Antennenhelm') baldHat();
    if (hat === 'Kappe') { M(new G.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb3262a, 0, 0.59, 0); M(new G.BoxGeometry(0.15, 0.014, 0.07), 0xb3262a, 0, 0.6, 0.14); }
    if (hat === 'Zylinder') { M(new G.CylinderGeometry(0.16, 0.16, 0.018, 12), 0x1a1a1a, 0, 0.655, 0); M(new G.CylinderGeometry(0.095, 0.095, 0.19, 12), 0x1a1a1a, 0, 0.75, 0); M(new G.CylinderGeometry(0.097, 0.097, 0.03, 12), 0xb3262a, 0, 0.68, 0); }
    if (hat === 'Bauhelm') { M(new G.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2c01e, 0, 0.59, 0); M(new G.CylinderGeometry(0.16, 0.16, 0.014, 12), 0xf2c01e, 0, 0.595, 0.02); }
    if (hat === 'Wikingerhelm') {   // Jarl Brüllbart's iron helmet: gold rim, nose guard, horns
      M(new G.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x8a8a8a, 0, 0.585, 0); M(new G.TorusGeometry(0.14, 0.015, 4, 16), 0xd9a930, 0, 0.59, 0).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) M(new G.ConeGeometry(0.035, 0.2, 8), 0xf2ead8, s * 0.17, 0.7, 0).rotation.z = -s * 0.7;
      M(new G.BoxGeometry(0.022, 0.09, 0.022), 0x8a8a8a, 0, 0.545, 0.134);
    }
    if (hat === 'Fellmütze') { M(new G.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x7a5232, 0, 0.59, 0); M(new G.CylinderGeometry(0.142, 0.146, 0.05, 10), 0xcfc2a8, 0, 0.585, 0); }
  }
  if (o.cloak && stadt === 'instad') {   // Jarl-style cloak on the back, fur collar already baked into the tunic
    M(new G.BoxGeometry(0.3, 0.32, 0.03), 0x7a5233, 0, 0.26, -0.13); M(new G.BoxGeometry(0.31, 0.022, 0.034), 0xcfc2a8, 0, 0.115, -0.13);
    for (const s of [-1, 1]) M(new G.SphereGeometry(0.022, 6, 4), 0xd9a930, s * 0.13, 0.4, -0.1);
  }

  // ---- dressFor(): hat, coat colour and a prop from the job word; copied rule lists of the three towns ----
  const noHat = !!hat && stadt !== 'tokmond';   // Tokmond: the glass helmet sits over a job hat
  const job = (o.job || '').toLowerCase().trim();
  let matched = false, keepCloth = false;
  if (job) {
    const cloth = c => { body.material = smat(c); arms.forEach(a => { a.children[0].material = mat(c); }); };
    const bald = () => { if (!noHat) baldHat(); };
    const cap = (c, brim = true) => { if (noHat) return; bald(); M(new G.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, 0.59, 0); if (brim) M(new G.BoxGeometry(0.15, 0.014, 0.07), c, 0, 0.6, 0.14); };
    const chef = () => { if (noHat) return; bald(); M(new G.CylinderGeometry(0.1, 0.095, 0.05, 10), 0xffffff, 0, 0.62, 0); M(new G.SphereGeometry(0.11, 8, 6), 0xffffff, 0, 0.72, 0); };
    const straw = () => { if (noHat) return; bald(); M(new G.CylinderGeometry(0.2, 0.2, 0.012, 12), 0xe3c77a, 0, 0.62, 0); M(new G.CylinderGeometry(0.1, 0.12, 0.09, 10), 0xe3c77a, 0, 0.67, 0); };
    const apron = c => M(new G.BoxGeometry(0.17, 0.2, 0.03), c, 0, 0.27, 0.118);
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
    const hood = c => { if (noHat) return; bald(); M(new G.ConeGeometry(0.15, 0.24, 10), c, 0, 0.66, -0.01); M(new G.CylinderGeometry(0.15, 0.17, 0.06, 10), c, 0, 0.44, 0); };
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
    if (o.tool === 'beutel') { hand(new G.SphereGeometry(0.05, 8, 6), 0x8a5f1a, 0, -0.24, 0.05).scale.set(1, 1.1, 0.9); }
  }

  grp.traverse(m => { if (m.isMesh) m.castShadow = !(m.material && m.material.transparent); });
  grp.userData = { ausruestung, dispose() { grp.traverse(m => { if (m.isMesh) { m.geometry && m.geometry.dispose(); [].concat(m.material).forEach(x => x && x.dispose && x.dispose()); } }); } };
  return grp;
}
