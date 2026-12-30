// Procedural textures and smooth trees for the free world (welt.mjs). No image files, own random streams.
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

// Smooth high-poly tree (owner 2026-12-30: no leaf cards): round crown of soft balls, or a fir of rounded tiers.
// Returns { holz, laub } geometries, 1 unit = about the height of the old puff tree. fein = roundness per quality step.
export function glattBaum(THREE, seed, { nadel = false, fein = 3 } = {}) {
  const r = zufall(seed), p = [], n = [], seg = 8 + fein * 4;
  const dazu = g0 => { const g = g0.index ? g0.toNonIndexed() : g0; for (const v of g.attributes.position.array) p.push(v); for (const v of g.attributes.normal.array) n.push(v); };
  if (nadel) for (let i = 0; i < 4; i++) {
    const f = i / 3, R = 0.52 - 0.33 * f, H = 0.62 - 0.12 * f, prof = [[0, 0.06], [0.7, 0.02], [0.94, -0.02], [1, 0.03], [0.96, 0.1], [0.72, 0.36], [0.42, 0.68], [0.14, 0.95], [0, 1]];
    dazu(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a * R, b * H)), seg).rotateY(r() * 6).translate(0, 0.32 + i * 0.36, 0));
  } else for (let i = 0, k = 5 + Math.floor(r() * 2); i < k; i++) {
    const a = i / k * 6.283 + r() * 0.5, o = i ? 0.25 + r() * 0.08 : 0, R = i ? 0.27 + r() * 0.08 : 0.44, y = i ? 0.85 + r() * 0.32 : 1.12;
    dazu(new THREE.IcosahedronGeometry(R, fein).scale(1, 0.92, 1).translate(Math.cos(a) * o, y, Math.sin(a) * o));
  }
  const laub = new THREE.BufferGeometry(); laub.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); laub.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  return { holz: new THREE.CylinderGeometry(0.055, 0.09, 0.8, seg).translate(0, 0.4, 0), laub };
}
