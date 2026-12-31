// Surface and markings of the road kinds: main road, side street, country road (with bridge), runway and taxiway. welt.mjs calls it after every change of the network.
// art: 'haupt' | 'neben' | 'land' | 'bahn' | 'rollbahn'; 'strasse' and 'weg' are painted on the ground by welt.mjs itself.
const ART = {
  neben: { y: 0.008, farbe: 0xdccfb6, rand: 0xab9a7c, dicke: 0.035 }, land: { y: 0.011, farbe: 0x83868c, rand: 0xf4f1e8, dicke: 0.035, strich: 0xf4f1e8, pfosten: true },
  haupt: { y: 0.014, farbe: 0x767980, rand: 0xf4f1e8, dicke: 0.04, strich: 0xf4f1e8 }, rollbahn: { y: 0.009, farbe: 0x70747b, mitte: 0xf2c230 }, bahn: { y: 0.012, farbe: 0x5b5f67, rand: 0xf4f1e8, dicke: 0.05, strich: 0xf4f1e8, schwelle: true },
};
export const gemalt = s => s.art in ART;

// Water under a country road: [from, to] as indices of the sampled curve, one sample more on each bank
export function bruecken(p, nass) {
  const out = []; let a = -1; p.forEach(([x, z], i) => { const w = nass(x, z); if (w && a < 0) a = i; if (a >= 0 && (!w || i === p.length - 1)) { out.push([Math.max(0, a - 3), Math.min(p.length - 1, i + 2)]); a = -1; } });
  return out.reduce((l, b) => { const v = l.at(-1); if (v && b[0] <= v[1] + 2) v[1] = b[1]; else l.push(b); return l; }, []);
}
export function ohneBruecken(p, br) { const out = []; let a = 0; for (const [i, j] of br) { if (i - a > 0) out.push(p.slice(a, i + 1)); a = j; } if (p.length - a > 1) out.push(p.slice(a)); return out; }

export function strassenbild({ THREE, mergeGeometries, material, ebene }) {
  const grp = new THREE.Group(), mats = new Map(), mat = c => mats.get(c) ?? mats.set(c, material({ color: c, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })).get(c);
  const senk = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  function band(p, b, y, quer = 0) {   // flat strip along p, b wide, shifted sideways by quer
    const n = senk(p), pos = [], id = []; p.forEach(([x, z], i) => { for (const s of [-1, 1]) { const w = quer + s * b / 2; pos.push(x + n[i][0] * w, y, z + n[i][1] * w); } if (i) { const k = i * 2; id.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(id);
    const [ax, az] = [pos[3] - pos[0], pos[5] - pos[2]], [bx, bz] = [pos[6] - pos[0], pos[8] - pos[2]]; if (az * bx - ax * bz < 0) g.setIndex(id.map((_, i) => id[i - i % 3 + [0, 2, 1][i % 3]])); return g; }
  const kiste = (w, h, d, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.deleteAttribute('uv'); return g.rotateY(ry).translate(x, y, z); };
  const stueck = (p, an, aus) => { const out = []; let l = 0, t = null; for (let i = 0; i < p.length; i++) { if (i) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (l % (an + aus) < an) (t ??= []).push(p[i]); else { if (t?.length > 1) out.push(t); t = null; } } if (t?.length > 1) out.push(t); return out; };
  function zahl(text, x, z, ry) {
    const c = Object.assign(document.createElement('canvas'), { width: 128, height: 96 }), g = c.getContext('2d'); g.fillStyle = '#f4f1e8'; g.font = '800 88px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 52);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.75).rotateX(-Math.PI / 2), material({ map, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.set(x, ebene + 0.022, z); m.rotation.y = ry; m.raycast = () => {}; grp.add(m); }
  // teile: [{ s, p (fine curve), br (bridges) }], kreuz: crossings where the lines stop
  return { grp, neu(teile, kreuz) {
    grp.traverse(m => { m.geometry?.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); grp.clear();
    const je = new Map(), dazu = (c, g) => { if (!je.has(c)) je.set(c, []); je.get(c).push(g); };
    for (const { s, p, br } of teile) { const a = ART[s.art]; if (!a || p.length < 2) continue; const b = s.b ?? 1, y = ebene + a.y, frei = [[]];
      dazu(a.farbe, band(p, b, y));
      for (const q of p) (s.art === 'neben' || s.art.endsWith('bahn') || !kreuz.some(k => Math.hypot(k.x - q[0], k.z - q[1]) < 0.75)) ? frei.at(-1).push(q) : frei.at(-1).length && frei.push([]);
      for (const f of frei) { if (f.length < 2) continue;
        if (a.rand) for (const e of [-1, 1]) dazu(a.rand, band(f, a.dicke, y + 0.005, e * (b / 2 - a.dicke)));
        if (a.mitte) dazu(a.mitte, band(f, 0.045, y + 0.005));
        if (a.strich) for (const t of stueck(f, 0.45, 0.45)) dazu(a.strich, band(t, 0.045, y + 0.005)); }
      const n = senk(p);
      if (a.pfosten) for (let i = 8, l = 0; i < p.length - 8; i++) { l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (l < 2.4) continue; l = 0; if (kreuz.some(k => Math.hypot(k.x - p[i][0], k.z - p[i][1]) < 1.6) || br.some(([u, v]) => i > u - 3 && i < v + 3)) continue;
        for (const e of [-1, 1]) { const x = p[i][0] + n[i][0] * e * (b / 2 + 0.14), z = p[i][1] + n[i][1] * e * (b / 2 + 0.14), r = Math.atan2(n[i][0], n[i][1]); dazu(0xf7f5ee, kiste(0.05, 0.26, 0.05, x, ebene + 0.13, z, r)); dazu(0x2a2c31, kiste(0.054, 0.05, 0.054, x, ebene + 0.2, z, r)); } }
      if (a.schwelle) for (const [i, v] of [[0, 1], [p.length - 1, -1]]) { const [x, z] = p[i], t = [n[i][1] * v, -n[i][0] * v];   // along the runway, inwards
        const ry = Math.atan2(t[0], t[1]); for (let k = -3; k <= 3; k++) if (k) { const q = k * 0.2, m = [x + t[0] * 0.75 + n[i][0] * q, z + t[1] * 0.75 + n[i][1] * q]; dazu(a.rand, band([[m[0] - t[0] * 0.4, m[1] - t[1] * 0.4], [m[0] + t[0] * 0.4, m[1] + t[1] * 0.4]], 0.1, y + 0.005)); }
        const grad = (Math.round((Math.atan2(t[0], -t[1]) * 18 / Math.PI + 36) % 36) || 36); zahl(String(grad).padStart(2, '0'), x + t[0] * 1.75, z + t[1] * 1.75, ry + Math.PI);
        for (let k = 0; k < p.length; k += 8) if (v > 0) for (const e of [-1, 1]) dazu(0xffe9a8, kiste(0.06, 0.07, 0.06, p[k][0] + n[k][0] * e * (b / 2 + 0.1), ebene + 0.035, p[k][1] + n[k][1] * e * (b / 2 + 0.1))); }
      for (const [i, j] of br) { const q = p.slice(i, j + 1), m = senk(q);   // bridge: deck, stone sides with round arches of shadow left out, rails
        for (let k = 1; k < q.length; k++) { const d = Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1]), x = (q[k][0] + q[k - 1][0]) / 2, z = (q[k][1] + q[k - 1][1]) / 2, r = Math.atan2(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1]);
          dazu(0xb9a58a, kiste(b + 0.3, 0.1, d + 0.02, x, ebene - 0.052, z, r)); for (const e of [-1, 1]) dazu(0x8a5a34, kiste(0.05, 0.045, d + 0.02, x + m[k][0] * e * (b / 2 + 0.1), ebene + 0.27, z + m[k][1] * e * (b / 2 + 0.1), r)); }
        for (let k = 0; k < q.length; k += 2) for (const e of [-1, 1]) dazu(0x8a5a34, kiste(0.055, 0.3, 0.055, q[k][0] + m[k][0] * e * (b / 2 + 0.1), ebene + 0.13, q[k][1] + m[k][1] * e * (b / 2 + 0.1)));
        for (const k of [Math.round(q.length * 0.33), Math.round(q.length * 0.67)]) for (const e of [-1, 1]) dazu(0x9c958a, new THREE.CylinderGeometry(0.11, 0.14, 1, 16).deleteAttribute('uv').translate(q[k][0] + m[k][0] * e * b * 0.36, ebene - 0.58, q[k][1] + m[k][1] * e * b * 0.36)); }
    }
    for (const [c, l] of je) { const m = new THREE.Mesh(mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g)), mat(c)); m.receiveShadow = true; m.castShadow = [0x8a5a34, 0xb9a58a, 0xf7f5ee].includes(c); m.raycast = () => {}; grp.add(m); l.forEach(g => g.dispose()); }
  } };
}
