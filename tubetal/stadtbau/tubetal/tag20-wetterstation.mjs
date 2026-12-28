// Tubetal Tag 20 (28.12.): the weather station on the bright snow area high in the mountains behind the river (tiles x 4..6, z 1..3, top y 3.0).
// Parts: mast, wind wheel, weathercock, crank, slip printer with a paper slip (the forecast), and the weather house beside it (door, windows,
// snowy roof, thermometer, dish, sign "WETTERDIENST" on the front wall) at x 3.05..4.4, z 1.35..2.45, partly over the lower rock west of the snow.
// The weathercock is the library silhouette `gebaeude.wetterhahn` (Filmbibliothek/gebaeude/leben.mjs), same wobble formula; the rest is new.
// Everything is a pure function of time: zeit(t, { auf, druck, abgerissen, text }), so a film can seek. No hidden state, no random numbers.
//   t           seconds (film time in a film, clock time in the live page)
//   auf         0 = not there .. 1 = standing; the station pops up (default 1 live; in a film it stays hidden until a film calls zeit())
//   druck       0 = printer idle .. 1 = the slip is fully out (the crank turns 3 times while it prints). Live default: one slip every 16 s
//   abgerissen  true = the slip is gone (the film hands it to a figure as a prop)
//   text        1 = slip "HEUTE: HEITER BIS KUH" (default, row 10), 2 = slip "MORGEN: ZWEI KÜHE" (row 19)
// auf pops station and house together, each around its own foot.
// API for the film: globalThis.wetterstation = { gruppe, ort, zeit(t, opts), zettel }   ort = { x, y, z } foot of the mast, front looks to +x +z (the town)
export const ORT = { x: 5.5, y: 3.0, z: 2.0 };   // shortcut: ground height is fixed (tile top of the snow area), check it if the mountain noise ever changes
const TAU = Math.PI * 2, c01 = k => Math.min(1, Math.max(0, k));
const pop = k => { k = c01(k); return k && Math.max(0.001, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2); };   // same overshoot curve as the land

function tafel(THREE, zeilen, w, h, bg, fg) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = zeilen.length, px = Math.floor(Math.min(h / (n + 1.2), w * 0.92 / (Math.max(...zeilen.map(z => z.length)) * 0.62))); zeilen.forEach((z, i) => { g.font = `bold ${px}px sans-serif`; g.fillText(z, w / 2, h * (i + 0.7) / (n + 0.4), w * 0.92); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function add({ THREE, gruppe, FILM }) {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const wurzel = new THREE.Group(), stat = new THREE.Group(); wurzel.add(stat);
  stat.rotation.y = Math.PI / 4;   // front (+z of the group) looks to the town (+x +z)
  const holz = M(0x8a5a2b), grau = M(0x4a4f58, { metalness: 0.4, roughness: 0.5 }), weiss = M(0xf2efe6), rot = M(0xd8402f), gold = M(0xd9a930, { metalness: 0.35, roughness: 0.5 });

  box(stat, 0.9, 0.08, 0.9, holz, 0, 0.04, 0);                               // base plate
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.9, 8), grau); mast.position.set(0, 0.99, -0.12); mast.castShadow = true; stat.add(mast);
  box(stat, 0.52, 0.42, 0.34, weiss, 0, 0.29, 0.14); box(stat, 0.56, 0.06, 0.38, rot, 0, 0.53, 0.14);   // printer cabinet with red lid
  box(stat, 0.26, 0.012, 0.03, M(0x15151a), 0, 0.563, 0.14);                  // paper slot in the lid
  const kurbel = new THREE.Group(); kurbel.position.set(0.27, 0.3, 0.14); stat.add(kurbel);   // crank on the right side
  { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 8), grau); a.rotation.z = Math.PI / 2; a.position.x = 0.025; kurbel.add(a);
    box(kurbel, 0.025, 0.2, 0.025, grau, 0.06, 0, 0); box(kurbel, 0.07, 0.05, 0.05, rot, 0.07, 0.1, 0); }

  const arm = new THREE.Group(); arm.position.set(0, 1.62, -0.12); stat.add(arm);   // wind wheel: boom to the front, wheel spins around the front axis
  box(arm, 0.04, 0.04, 0.3, grau, 0, 0, 0.15);
  const rad = new THREE.Group(); rad.position.z = 0.32; arm.add(rad);
  rad.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), rot));
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.rotation.z = i * TAU / 4; rad.add(f); const b = box(f, 0.11, 0.28, 0.012, i % 2 ? weiss : rot, 0, 0.17, 0); b.rotation.y = 0.45; }

  let dreh; const hahn = new THREE.Group(); hahn.position.set(0, 1.94, -0.12); hahn.scale.setScalar(0.9); stat.add(hahn);   // weathercock from the library
  { const s = (pts, m) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: false }).translate(0, 0, -0.011), m); o.castShadow = true; return o; };
    dreh = new THREE.Group(); dreh.position.y = 0.1; hahn.add(dreh);
    dreh.add(s([[-.1, .04], [-.2, .12], [-.23, .24], [-.17, .27], [-.12, .21], [-.05, .14], [.04, .13], [.07, .2], [.1, .25], [.145, .24], [.15, .19], [.13, .1], [.08, .03], [.02, 0], [-.05, 0]], gold));
    dreh.add(s([[.075, .24], [.08, .3], [.1, .265], [.115, .305], [.13, .26], [.15, .28], [.145, .235]], rot));
    dreh.add(s([[.148, .222], [.195, .205], [.15, .192]], M(0xf08a24)));
    box(dreh, 0.44, 0.014, 0.014, grau, 0, -0.02, 0); const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4).rotateZ(-Math.PI / 2), grau); spitze.position.set(0.25, -0.02, 0); dreh.add(spitze); }

  // the slip: vertical sheet rising out of the slot in the lid, with the forecast on it
  const slipTex = [['HEUTE:', 'HEITER', 'BIS KUH'], ['MORGEN:', 'ZWEI', 'KÜHE']].map(z => tafel(THREE, z, 280, 440, '#fbf7e8', '#1a1a1a'));
  const zettel = new THREE.Group(); zettel.position.set(0, 0.56, 0.14); zettel.rotation.x = -0.12; stat.add(zettel);
  const blatt = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.44), new THREE.MeshStandardMaterial({ map: slipTex[0], roughness: 0.9, side: THREE.DoubleSide }));
  blatt.position.y = 0.22; zettel.add(blatt);

  // the weather house: low-poly like the town houses (plinth, walls, gable roof with overhang, white door frame, windows with shutters, brick chimney)
  const haus = new THREE.Group(); haus.position.set(-1.8, 0, -0.15); wurzel.add(haus);   // ground y 0 = snow top; it stands partly over the lower rock west of the snow
  {
    const w = 1.3, d = 1.1, h = 1.0, top = 0.11 + h, wand = M(0xdfe8ee), stein = M(0xb9afa0), blau = M(0x2f5d9e), wh = M(0xffffff), glas = M(0xfff0b8, { emissive: 0x3a2f10 });
    const schnee = M(0xfbfcff, { roughness: 0.95 }), ziegel = M(0xa4553f);
    box(haus, w + 0.1, 0.56, d + 0.1, stein, 0, -0.17, 0);                       // stone foundation, reaches down onto the rock
    box(haus, w, h, d, wand, 0, 0.11 + h / 2, 0);                                // walls
    const sx = (w * 1.18) / 0.81, giebel = (r, len, m, dy) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 3), m); o.scale.x = sx; o.rotation.x = -Math.PI / 2; o.position.y = top + 0.235 + dy; haus.add(o); return o; };
    giebel(0.47, d + 0.18, M(0xb5483a), 0); giebel(0.52, d + 0.1, schnee, 0.04);     // roof and the snow on it
    box(haus, 0.07, 0.05, d + 0.22, M(0x5a2d22), 0, top + 0.71, 0);                  // ridge cap (peeks out at the gable ends)
    box(haus, 0.16, 0.6, 0.16, ziegel, -0.3, top + 0.45, -0.2); box(haus, 0.21, 0.05, 0.21, schnee, -0.3, top + 0.78, -0.2);   // chimney with a snow cap
    // door on the +x side (towards the mast and the snow): frame, blue door, lintel, step, lamp, knob
    const dz = -d / 5, X = w / 2;
    box(haus, 0.02, 0.6, 0.36, wh, X + 0.005, 0.41, dz); box(haus, 0.02, 0.54, 0.28, blau, X + 0.015, 0.4, dz); box(haus, 0.05, 0.035, 0.44, wh, X + 0.02, 0.74, dz);
    box(haus, 0.2, 0.06, 0.4, stein, X + 0.1, 0.14, dz);
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), M(0xffd27a, { emissive: 0xffa820, emissiveIntensity: 0.6 })); lampe.position.set(X + 0.04, 0.78, dz + 0.24); haus.add(lampe);
    const knauf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), gold); knauf.position.set(X + 0.04, 0.4, dz + 0.1); haus.add(knauf);
    // windows: white frame, warm glass, mullion cross, sill, blue shutters
    const fenster = (x, z, ax) => { const y = 0.11 + h * 0.58, fx = ax === 'x' ? 0.02 : 0.3, fz = ax === 'x' ? 0.3 : 0.02, ox = ax === 'x' ? 1 : 0, oz = ax === 'z' ? 1 : 0;
      box(haus, fx, 0.27, fz, wh, x, y, z); box(haus, ax === 'x' ? 0.02 : 0.24, 0.21, ax === 'x' ? 0.24 : 0.02, glas, x + ox * 0.006, y, z + oz * 0.006);
      box(haus, ax === 'x' ? 0.012 : 0.012, 0.21, 0.012, wh, x + ox * 0.014, y, z + oz * 0.014); box(haus, ax === 'x' ? 0.012 : 0.24, 0.012, ax === 'x' ? 0.24 : 0.012, wh, x + ox * 0.014, y, z + oz * 0.014);
      box(haus, ax === 'x' ? 0.05 : 0.34, 0.02, ax === 'x' ? 0.34 : 0.05, M(0xe9e4d8), x + ox * 0.02, y - 0.148, z + oz * 0.02);
      for (const s of [-1, 1]) box(haus, ax === 'x' ? 0.02 : 0.08, 0.26, ax === 'x' ? 0.08 : 0.02, blau, x + (oz ? s * 0.2 : 0.005), y, z + (ox ? s * 0.2 : 0.005)); };
    fenster(X, d / 5 + 0.15, 'x'); fenster(-0.33, d / 2, 'z'); fenster(0.33, d / 2, 'z');
    // sign on the front wall (+z), above the windows
    const schild = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 0.03), [grau, grau, grau, grau, new THREE.MeshStandardMaterial({ map: tafel(THREE, ['WETTERDIENST'], 512, 107, '#1f4fa0', '#ffffff'), roughness: 0.8 }), grau]);
    schild.position.set(0, 0.99, d / 2 + 0.02); haus.add(schild);
    // thermometer on the +x wall between door and window: white plate, red column, ticks, red bulb
    const tz = 0.02, tx = X + 0.02;
    box(haus, 0.02, 0.56, 0.1, wh, tx, 0.62, tz); box(haus, 0.014, 0.34, 0.03, M(0xe62117), tx + 0.012, 0.7, tz);
    for (let i = 0; i < 6; i++) box(haus, 0.012, 0.012, 0.05, grau, tx + 0.012, 0.5 + i * 0.065, tz + (i % 2 ? 0.0 : 0.005));
    const kolben = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0xe62117)); kolben.position.set(tx + 0.014, 0.4, tz); haus.add(kolben);
    // dish on the roof, opening towards the sky above the town
    const dir = new THREE.Vector3(0.45, 0.78, 0.45).normalize(), sk = new THREE.Group(); sk.position.set(0.3, top + 0.43, -0.28); haus.add(sk);
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.32, 6), grau); stiel.position.y = 0.16; sk.add(stiel);
    const schale = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 8, 0, TAU, 0, 0.9), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x555555, roughness: 0.5, side: THREE.DoubleSide }));
    schale.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); schale.position.y = 0.42; sk.add(schale);
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 5), grau); horn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); horn.position.copy(dir).multiplyScalar(0.13).add(schale.position); sk.add(horn);
    const spitzeK = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), rot); spitzeK.position.copy(dir).multiplyScalar(0.27).add(schale.position); sk.add(spitzeK);
    haus.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  }

  const set = (t, { auf = FILM ? 0 : 1, druck, abgerissen = false, text = 1 } = {}) => {
    wurzel.visible = auf > 0; stat.scale.setScalar(pop(auf) || 0.001); haus.scale.setScalar(pop(auf) || 0.001);
    blatt.material.map = slipTex[text === 2 ? 1 : 0];
    const d = druck ?? c01((t % 16) / 3);   // live: print for 3 s, rest 13 s
    const w = t * 2.4 + 0.6 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 1.9 + 1);   // wheel gusts
    rad.rotation.z = w;
    dreh.rotation.y = (w * 0.3) + 1.1 * Math.sin(w * 0.6) + 0.5 * Math.sin(w * 0.9 + 1) + 0.5;   // library wobble (t/4*TAU stretched), pure in t
    kurbel.rotation.x = d > 0 && d < 1 ? d * TAU * 3 : 0;
    zettel.visible = d > 0 && !abgerissen; zettel.position.y = 0.56 - 0.44 * (1 - c01(d));   // the lower part stays hidden inside the cabinet
  };
  set(0);
  gruppe.add(wurzel); wurzel.position.set(ORT.x, ORT.y, ORT.z);
  const api = globalThis.wetterstation = { gruppe: wurzel, ort: ORT, zettel, zeit: set };
  let gesteuert = false;
  api.zeit = (t, o) => { gesteuert = true; set(t, o); };   // a film that calls zeit() owns the station; the loader's update then stands back
  return { update: t => { if (!gesteuert && !FILM) set(t); } };
}
