// Procedural textures and fractal trees for the free world (welt.mjs). No image files, own random streams.
export const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// One tileable 256 px texture: R soft noise, G fine noise, B cobble relief (0 in the joints), A tone per stone.
export function musterTextur(THREE) {
  const S = 256, d = new Uint8Array(S * S * 4), r = zufall(5), Z = 11, st = Array.from({ length: Z * Z }, () => [r(), r(), r()]);
  const netz = n => { const g = Array.from({ length: n * n }, () => r()); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, w) => g[(w % n) * n + p % n];
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const [n4, n8, n16, n32, n64] = [4, 8, 16, 32, 64].map(netz);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, gx = u * Z, gy = v * Z, i = Math.floor(gx), j = Math.floor(gy); let a = 9, b = 9, ton = 0;
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) {
      const s = st[((j + q + Z) % Z) * Z + (i + p + Z) % Z], e = Math.hypot(i + p + 0.15 + 0.7 * s[0] - gx, j + q + 0.15 + 0.7 * s[1] - gy);
      if (e < a) { b = a; a = e; ton = s[2]; } else if (e < b) b = e;
    }
    d.set([(n4(u, v) * 0.5 + n8(u, v) * 0.3 + n16(u, v) * 0.2) * 255, (n32(u, v) * 0.6 + n64(u, v) * 0.4) * 255, Math.min(1, (b - a) * 1.5) * 255, ton * 255], (y * S + x) * 4);
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// Alpha mask for foliage: left half a clump of leaves, right half a drooping needle branch. Greys, the tree tints them.
export function laubTextur(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), r = zufall(9);
  for (let i = 0; i < 74; i++) {
    const a = r() * 6.283, e = Math.sqrt(r()) * 50, g = 150 + Math.floor(r() * 105); x.save(); x.translate(64 + Math.cos(a) * e, 64 + Math.sin(a) * e); x.rotate(r() * 6.3);
    x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(0, 0, 11, 6, 0, 0, 7); x.fill(); x.restore();
  }
  x.lineCap = 'round';
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) { const px = 132 + i * 5.4, l = 50 * (1 - i / 25), g = 140 + Math.floor(r() * 110);
    x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 6; x.beginPath(); x.moveTo(px, 64); x.lineTo(px + 9, 64 + s * l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

// Fractal tree: a trunk that forks again and again; every last twig carries a clump of alpha-masked leaf cards.
// Returns { holz, laub } geometries, 1 unit = about the height of the old puff tree.
export function fraktalBaum(THREE, seed, { nadel = false, karten = 4 } = {}) {
  const r = zufall(seed), hp = [], hn = [], hi = [], lp = [], ln = [], lu = [], li = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rohr = (a, b, ra, rb, n) => {
    const d = b.clone().sub(a).normalize(), u = V(d.y, -d.x, 0.3).cross(d).normalize(), v = d.clone().cross(u), o = hp.length / 3;
    for (const [m, q] of [[a, ra], [b, rb]]) for (let i = 0; i < n; i++) { const w = i / n * 6.283, k = u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w)); hp.push(m.x + k.x * q, m.y + k.y * q, m.z + k.z * q); hn.push(k.x, k.y, k.z); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; hi.push(o + i, o + n + i, o + j, o + j, o + n + i, o + n + j); }
  };
  const mitte = V(0, 1.0, 0);
  const karte = (m, rechts, hoch, u0, u1) => {   // one leaf card; normals point away from the crown's middle, so the crown shades like one soft body
    const o = lp.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = m.clone().addScaledVector(rechts, a).addScaledVector(hoch, b), n = p.clone().sub(mitte).normalize(); n.y += 0.35; n.normalize();
      lp.push(p.x, p.y, p.z); ln.push(n.x, n.y, n.z); lu.push(a < 0 ? u0 : u1, b < 0 ? 0 : 1); }
    li.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  if (nadel) {
    rohr(V(0, -0.15, 0), V(0, 1.75, 0), 0.075, 0.012, 5);
    for (let e = 0; e < 6; e++) { const y = 0.42 + e * 0.245, l = 0.62 * (1 - e / 6.6), n = karten + 3, w0 = r() * 6;
      for (let i = 0; i < n; i++) { const w = w0 + i / n * 6.283, a = V(Math.cos(w), -0.42 - r() * 0.15, Math.sin(w)).normalize(), q = V(-Math.sin(w), 0, Math.cos(w)); karte(V(0, y + 0.12, 0).addScaledVector(a, l * 0.55), a.clone().multiplyScalar(l * 0.56), q.multiplyScalar(l * 0.52), 0.5, 1); } }
  } else {
    const ast = (a, d, l, q, tief) => {
      const b = a.clone().addScaledVector(d, l); rohr(a, b, q, q * 0.66, tief ? 4 : 6);
      if (tief === 2) { for (let i = 0; i < karten; i++) { const g = 0.25 + r() * 0.09, u = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), v = u.clone().cross(V(r() - 0.5, r() - 0.5, r() - 0.5)).normalize(); karte(b.clone().add(V(r() - 0.5, r() - 0.4, r() - 0.5).multiplyScalar(0.22)), u.multiplyScalar(g), v.multiplyScalar(g), 0, 0.5); } return; }
      const n = tief ? 3 : 4, w0 = r() * 6;
      for (let i = 0; i < n; i++) { const w = w0 + i / n * 6.283 + r() * 0.5, k = 0.55 + r() * 0.4; ast(b, d.clone().add(V(Math.cos(w) * k, 0.25, Math.sin(w) * k)).normalize(), l * (0.58 + r() * 0.16), q * 0.62, tief + 1); }
    };
    ast(V(0, -0.15, 0), V((r() - 0.5) * 0.14, 1, (r() - 0.5) * 0.14).normalize(), 0.68, 0.085, 0);
  }
  const geo = (p, n, i, u) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); return g; };
  return { holz: geo(hp, hn, hi), laub: geo(lp, ln, li, lu) };
}
