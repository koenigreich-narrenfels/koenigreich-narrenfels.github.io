// The free world (owner 2026-12-29): one smooth ground instead of tiles, roads as curves, water with a flow map, fractal trees
// and a fog of war that swallows everything the town has not opened up yet. Shared by the live pages, the films and the owner's builder (bauen.mjs).
//
// Everything the owner changes is one document `dok` (stadtbau/<town>-welt.json); empty = the town as the pages know it:
//   haeuser   { plotId: { x, z, r } }      a plot moved to x, z (its corner, like plots[]) and turned by r
//   strassen  null | [{ p, b, art }]       null = the page's own network
//   objekte   { key: { x, z, r, weg } }    big single buildings (town hall, station ...): shift, turn, or take away
//   deko      [{ typ, x, z, r, s }]        things the owner planted: laub, nadel, bank, laterne, blumen, fels, busch, zaun, brunnen, heu
//   gerodet   [{ x, z, r }]                cleared forest
//   nebel     [{ x, z, r, zu }]            opened fog; zu = true closes it again. Later entries win.
//   schienen  [{ p }]                      rails through the points p (schienen.mjs)
//
// Quality `stufe`: 'leicht' (phones), 'hoch' (desktop), 'film'. Reflection and the dense mist run in films only.
import { graph, kurve, OHNE, weg as wegSuchen } from './netz.mjs';
import { bruecken, gemalt, ohneBruecken, strassenbild } from './strassenbild.mjs';
import { istHaus } from './haeuser.mjs';
import { belebe } from './leben.mjs';
import { formen, gleise, maengel, uebergaenge } from './schienen.mjs';
import { glattBaum, musterTextur, zufall } from './natur.mjs';

export const LEER = () => ({ v: 1, haeuser: {}, strassen: null, objekte: {}, deko: [], gerodet: [], nebel: [], schienen: [] });
export const pruefeDok = d => { const l = LEER(); if (!d || typeof d !== 'object') return l; for (const k of Object.keys(l)) if (d[k] != null && Array.isArray(d[k]) === Array.isArray(l[k] ?? [])) l[k] = d[k]; if (typeof l.v !== 'number') l.v = 1; return l; };
// Moves the plots before the page puts houses on them; the page then builds every house at its new place.
export function plaetzeSetzen(plots, dok) { for (const p of plots) { p.ur ??= { x: p.x, z: p.z }; const h = dok.haeuser[p.id]; p.x = h?.x ?? p.ur.x; p.z = h?.z ?? p.ur.z; p.r = h?.r ?? p.ur.r ?? 0; } }

const STUFEN = {
  leicht: { raster: 0.5, splat: 14, schwaden: 3, fein: 2, partikel: 120, strahlen: 0, relief: false, spiegel: 0, blumen: 500, falter: 24, tiere: 5 },
  hoch: { raster: 0.33, splat: 22, schwaden: 6, fein: 3, partikel: 320, strahlen: 9, relief: true, spiegel: 0, blumen: 1800, falter: 70, tiere: 9 },
  film: { raster: 0.2, splat: 32, schwaden: 14, fein: 5, partikel: 900, strahlen: 16, relief: true, spiegel: 1024, blumen: 4500, falter: 140, tiere: 14 },
};
const c01 = v => Math.min(1, Math.max(0, v)), weich = (a, b, v) => { v = c01((v - a) / (b - a)); return v * v * (3 - 2 * v); };

export function bauWelt(o) {
  const { THREE, mergeGeometries, scene, renderer, sun, N, ZE, plots, hoehe, nass, farben: F } = o;
  const Q = STUFEN[o.stufe] ?? STUFEN.hoch, E = o.ebene ?? 0.045, W = -0.15, M = 26, RES = 4;
  let dok = pruefeDok(o.dok);
  const grp = new THREE.Group(); grp.name = 'welt'; scene.add(grp); const um = o.um ? new THREE.Vector3(o.um.x, o.um.y ?? 0, o.um.z) : new THREE.Vector3(); grp.position.copy(um); if (o.bauten) grp.add(o.bauten);   // um = where this piece of world lies; its own coordinates always start at 0
  const muster = musterTextur(THREE), zeit = { value: 0 }, nacht = { value: 0 }, L = a => new THREE.Color(a);
  const still = m => { m.raycast = () => {}; return m; };          // clicks go to houses, never to the ground's own meshes
  const ohneAO = m => { m.isLine = true; return m; };              // GTAOPass leaves lines out: mist and leaf cards must not cast square shade

  // ---- fog of war: a map of what is open. R = the town, G / B = two pieces of land a film can open (k1, k2) ----
  const KB = N + 2 * M, KH = ZE + 2 * M, karteD = new Uint8Array(KB * KH * 4), karte = new THREE.DataTexture(karteD, KB, KH);
  karte.minFilter = karte.magFilter = THREE.LinearFilter;
  const loch = o.loch ? new THREE.Vector3(o.loch.x, o.loch.z, o.loch.r) : new THREE.Vector3(1e5, 1e5, 1);
  const box = o.um ? [-M, -M, N + M, ZE + M] : o.aussparung ?? [1e6, 1e6, 1e6, 1e6];   // two pieces of world never overlap: a shifted one ends at its box, the town leaves that box free (all of it deep in the mist)
  const nb = { nbUm: { value: um }, nbBox: { value: new THREE.Vector4(...box) }, nbKarte: { value: karte }, nbFeld: { value: new THREE.Vector4(-M, -M, 1 / KB, 1 / KH) }, nbK: { value: new THREE.Vector3(1, 1, 1) }, nbFarbe: { value: L(0xe8eef0) },
    nbZeit: zeit, nbLoch: { value: loch }, nbMuster: { value: muster } };
  const NB = `uniform sampler2D nbKarte, nbMuster; uniform vec4 nbFeld; uniform vec3 nbK, nbFarbe, nbLoch; uniform float nbZeit;
    float nbRausch(vec2 w) { return texture2D(nbMuster, w * 0.013 + nbZeit * vec2(0.0035, 0.002)).r * 0.6 + texture2D(nbMuster, mat2(0.8, 0.6, -0.6, 0.8) * w * 0.029 - nbZeit * vec2(0.004, -0.0025)).r * 0.4; }
    float nbZu(vec2 w) { vec3 k = texture2D(nbKarte, (w - nbFeld.xy) * nbFeld.zw).rgb * nbK; float frei = max(max(k.r, max(k.g, k.b)), 1.0 - smoothstep(nbLoch.z - 3.0, nbLoch.z + 6.0, distance(w, nbLoch.xy))); return 1.0 - frei; }
    float nbDicht(vec2 w, float n) { float z = nbZu(w); return smoothstep(0.16, 0.86, z + (n - 0.5) * 6.0 * z * (1.0 - z)); }
    vec3 nbTon(float n) { return nbFarbe * mix(vec3(0.74, 0.82, 0.93), vec3(1.12, 1.1, 1.06), smoothstep(0.28, 0.72, n)); }`;
  // every ground, water and tree material melts into the mist by itself; the drifting layers above only add depth
  const mitNebel = (m, extra) => { m.onBeforeCompile = s => {
    Object.assign(s.uniforms, nb); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 nbUm;')
      .replace('#include <project_vertex>', `#include <project_vertex>\n vec4 wW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wW = instanceMatrix * wW;\n#endif\n vW = (modelMatrix * wW).xyz - nbUm;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec3 nbUm; uniform vec4 nbBox;\n${NB}`)
      .replace('#include <opaque_fragment>', `{ bool inBox = all(greaterThan(vW.xz, nbBox.xy)) && all(lessThan(vW.xz, nbBox.zw)); if (inBox != ${!!o.um}) discard; float n = nbRausch(vW.xz), d = nbDicht(vW.xz, n) * (1.0 - 0.55 * smoothstep(0.6, 5.0, vW.y)); outgoingLight = mix(outgoingLight, nbTon(n), d); }\n#include <opaque_fragment>`);
    extra?.(s); }; m.fog = false; m.customProgramCacheKey = () => 'welt' + !!o.um + o.stufe + (extra ?? ''); return m; };

  // ---- raster: height, wetness and flat building land, all blurred, so no edge follows a tile ----
  const RB = KB * RES + 1, RH = KH * RES + 1, H = new Float32Array(RB * RH), NAH = new Float32Array(RB * RH), roh = new Float32Array(RB * RH), flach = new Float32Array(RB * RH), tmp = new Float32Array(RB * RH);
  const blur = (a, r, n = 2) => { for (let k = 0; k < n; k++) {
    for (let j = 0; j < RH; j++) { let s = 0; const z = j * RB; for (let i = -r; i <= r; i++) s += a[z + Math.min(RB - 1, Math.max(0, i))]; for (let i = 0; i < RB; i++) { tmp[z + i] = s / (2 * r + 1); s += a[z + Math.min(RB - 1, i + r + 1)] - a[z + Math.max(0, i - r)]; } }
    for (let i = 0; i < RB; i++) { let s = 0; for (let j = -r; j <= r; j++) s += tmp[Math.min(RH - 1, Math.max(0, j)) * RB + i]; for (let j = 0; j < RH; j++) { a[j * RB + i] = s / (2 * r + 1); s += tmp[Math.min(RH - 1, j + r + 1) * RB + i] - tmp[Math.max(0, j - r) * RB + i]; } } } };
  { const kl = v => Math.min(N - 1, Math.max(0, Math.floor(v)));
    for (let j = 0; j < RH; j++) for (let i = 0; i < RB; i++) { const x = kl(i / RES - M), z = kl(j / RES - M), w = nass(x, z, i / RES - M, j / RES - M); NAH[j * RB + i] = w ? 1 : o.sandig?.(i / RES - M, j / RES - M) ? 0.6 : 0; roh[j * RB + i] = w ? -0.62 : Math.max(0.02, hoehe(x, z)); }
    blur(roh, 2); blur(NAH, 5);
    const r = zufall(3), g = Array.from({ length: 4096 }, () => r()), rau = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, q = (a, b) => g[(a & 63) * 64 + (b & 63)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
    for (let j = 0; j < RH; j++) for (let i = 0; i < RB; i++) { const k = j * RB + i, x = i / RES + 7, z = j / RES + 7, h = roh[k];   // displacement: ridges grow with the height, meadows only roll
      roh[k] = h > W ? h + (1 - Math.abs(rau(x * 0.6, z * 0.6) * 2 - 1)) * weich(0.6, 3, h) * 1.5 + (rau(x * 1.9, z * 1.9) - 0.5) * weich(0.5, 2, h) * 0.7 + (rau(x * 0.35, z * 0.35) - 0.4) * 0.14 * c01((h - W) * 6) : h - NAH[k] * 0.5; } }
  const lies = (a, x, z) => { const u = Math.min(RB - 1.001, Math.max(0, (x + M) * RES)), v = Math.min(RH - 1.001, Math.max(0, (z + M) * RES)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * RB + i;
    return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + RB] * (1 - f) + a[k + RB + 1] * f) * g; };
  const hoeheAn = (x, z) => lies(H, x, z);

  // ---- what is painted on the ground: R road, G yard, B paved square or field path ----
  const S = 8, sB = (N + 2 * S) * Q.splat, sH = (ZE + 2 * S) * Q.splat, sc = Object.assign(document.createElement('canvas'), { width: sB, height: sH }), sx = sc.getContext('2d', { willReadFrequently: false });
  const splat = new THREE.CanvasTexture(sc); splat.flipY = false; splat.colorSpace = THREE.NoColorSpace; splat.anisotropy = 4;
  const fc = Object.assign(document.createElement('canvas'), { width: RB, height: RH }), fx = fc.getContext('2d', { willReadFrequently: true });
  let strassen = [], knoten = [], boden = new Set(), belegt = [], spuren = [], zonen = [], bahnAlt = '[]';
  const linie = (x, p, b) => { x.lineWidth = b; x.beginPath(); p.forEach(([a, c], i) => i ? x.lineTo(a, c) : x.moveTo(a, c)); x.stroke(); };
  // placed buildings: one model per kind. A station model carries userData.bahn (schienen.mjs): its track ends are joints, its lot is level
  const hausVorlage = new Map(), vorlage = typ => { if (!hausVorlage.has(typ)) { const v = o.bauen?.bau(typ) ?? null; v?.updateMatrixWorld(true); hausVorlage.set(typ, v); } return hausVorlage.get(typ); };
  const bahnTeile = g => { if (!g) return []; if (!g.userData.bahnTeile) { const l = []; g.traverse(q => q.userData.bahn && l.push(q)); Object.defineProperty(g.userData, 'bahnTeile', { value: l }); } return g.userData.bahnTeile; };   // not enumerable: clone() copies userData as JSON
  function bahnen() {
    const out = [], v = new THREE.Vector3(), nimm = (q, m) => { const { gleis, platz: [a, b, c, d] } = q.userData.bahn, an = ([x, z]) => { v.set(x, 0, z).applyMatrix4(q.matrixWorld).applyMatrix4(m); return [+v.x.toFixed(3), +v.z.toFixed(3)]; };
      const [s, e] = gleis.map(an), l = Math.hypot(e[0] - s[0], e[1] - s[1]), u = [(e[0] - s[0]) / l, (e[1] - s[1]) / l], punkte = []; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++) punkte.push([...an([a + (c - a) * i / 4, b + (d - b) * j / 3]), 0.9]);
      out.push({ enden: [{ x: s[0], z: s[1], dx: -u[0], dz: -u[1] }, { x: e[0], z: e[1], dx: u[0], dz: u[1] }], platz: [[a, b], [c, b], [c, d], [a, d]].map(an), punkte }); };
    for (const d of dok.deko) if (istHaus(d)) for (const q of bahnTeile(vorlage(d.typ))) nimm(q, new THREE.Matrix4().makeRotationY(d.r || 0).setPosition(d.x, 0, d.z));
    for (const e of objekte.values()) if (e.g.visible && e.g.parent) for (const q of bahnTeile(e.g)) { q.updateWorldMatrix(true, false); nimm(q, new THREE.Matrix4().makeTranslation(-um.x, 0, -um.z)); }
    return out;
  }
  const fahrbar = () => strassen.filter(s => !o.sperre?.(s));   // a side street disappears while a bigger building stands on it
  let bild = null;
  function malen() {
    strassen = (dok.strassen ?? o.netz).filter(s => s?.p?.length > 1); knoten = graph(strassen); boden = new Set();
    const bahn = bahnen(); bahnAlt = JSON.stringify(bahn); spuren = gleise(dok.schienen, bahn.flatMap(b => b.enden));
    const fein = fahrbar().map(s => { const p = kurve(s.p), br = s.art === 'land' ? bruecken(p, (x, z) => lies(roh, x, z) < -0.05) : []; return { s, p, br }; }), mitHaus = [...plots.filter(p => p.id <= (o.plaetzeBis ?? Infinity)), ...dok.deko.filter(d => istHaus(d) && !bahnTeile(vorlage(d.typ)).length).map(d => ({ x: d.x - 1, z: d.z - 1, r: d.r }))];
    for (const { s, p } of fein) if (!OHNE.has(s.art)) for (const [x, z] of p) boden.add(Math.floor(x) + '|' + Math.floor(z));
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.fillStyle = '#000'; sx.fillRect(0, 0, sB, sH);
    sx.setTransform(Q.splat, 0, 0, Q.splat, S * Q.splat, S * Q.splat); sx.globalCompositeOperation = 'lighten'; sx.lineCap = sx.lineJoin = 'round';
    const hof = (x, p, g) => { x.save(); x.translate(p.x + 1, p.z + 1); x.rotate(-(p.r || 0)); x.fillRect(-g, -g, 2 * g, 2 * g); x.restore(); };
    for (const [g, f] of [[1.02, '#005500'], [0.96, '#00aa00'], [0.9, '#00ff00']]) { sx.fillStyle = f; for (const p of mitHaus) hof(sx, p, g); }
    for (const f of o.flaechen ?? []) { sx.fillStyle = f.farbe ?? '#0000ff'; sx.fillRect(f.x0, f.z0, f.x1 - f.x0, f.z1 - f.z0); }
    for (const [d, a] of [[0.34, '40'], [0.14, '80'], [-0.06, 'c0'], [-0.26, 'ff']]) for (const { s, p, br } of fein) { if (s.art === 'bahn' || s.art === 'rollbahn') continue; const wg = s.art === 'weg'; sx.strokeStyle = wg ? `#0000${(parseInt(a, 16) >> 1).toString(16).padStart(2, '0')}` : `#${a}0000`; for (const q of ohneBruecken(p, br)) linie(sx, q, Math.max(0.05, (s.b ?? 1) + d)); }
    sx.fillStyle = '#ff0000'; for (const n of knoten) if (n.links.length > 2) { sx.beginPath(); sx.arc(n.x, n.z, 0.6, 0, 7); sx.fill(); }
    splat.needsUpdate = true; zonen = uebergaenge(spuren, fein);
    // level ground under roads, yards and building land
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.fillStyle = '#000'; fx.fillRect(0, 0, RB, RH); fx.setTransform(RES, 0, 0, RES, M * RES, M * RES); fx.fillStyle = fx.strokeStyle = '#fff'; fx.lineCap = fx.lineJoin = 'round';
    for (const [a, b, c, d] of o.bauland) fx.fillRect(a, b, c - a, d - b);
    const steht = (o.gruppen?.() ?? []).filter(g => g.userData.weltAuf && !dok.objekte[g.name]?.weg).map(g => { const e = g.userData.weltObj, a = dok.objekte[g.name]; return [a?.x ?? e?.mx ?? g.position.x, a?.z ?? e?.mz ?? g.position.z, g.userData.weltRadius]; });
    for (const [x, z, q] of steht) { fx.beginPath(); fx.arc(x, z, q, 0, 7); fx.fill(); }
    for (const p of mitHaus) hof(fx, p, 1.5); for (const { s, p, br } of fein) for (const q of ohneBruecken(p, br)) linie(fx, q, (s.b ?? 1) + 1.1); for (const g of spuren) linie(fx, g.p, 2);
    for (const b of bahn) { fx.beginPath(); b.platz.forEach((q, i) => i ? fx.lineTo(...q) : fx.moveTo(...q)); fx.closePath(); fx.fill(); fx.lineWidth = 0.9; fx.stroke(); }
    for (const e of dok.deko) if (!BAUM[e.typ] && !istHaus(e)) { fx.beginPath(); fx.arc(e.x, e.z, 0.9, 0, 7); fx.fill(); }
    const px = fx.getImageData(0, 0, RB, RH).data; for (let i = 0; i < flach.length; i++) flach[i] = px[i * 4] / 255;
    blur(flach, 2); for (let i = 0; i < H.length; i++) { const f = weich(0.12, 0.62, flach[i]); H[i] = roh[i] * (1 - f) + E * f; }
    belegt = [...bahn.flatMap(b => b.punkte), ...spuren.flatMap(g => g.p.filter((_, i) => i % 5 === 0).map(([x, z]) => [x, z, 0.75])), ...steht, ...mitHaus.map(p => [p.x + 1, p.z + 1, 1.5]), ...fein.flatMap(({ s, p }) => p.filter((_, i) => i % 3 === 0).map(([x, z]) => [x, z, (s.b ?? 1) / 2 + 0.45]))];
    if (!bild && fein.some(f => gemalt(f.s))) { bild = strassenbild({ THREE, mergeGeometries, ebene: E, material: a => mitNebel(new THREE.MeshStandardMaterial(a)) }); grp.add(bild.grp); }
    bild?.neu(fein, knoten.filter(n => n.links.length > 2));
  }
  function nebelMalen() {
    const e = o.nurPinsel ? [...o.klar] : [...(o.klar ?? []), ...plots.filter(p => dok.haeuser[p.id]).map(p => ({ kreis: [p.x + 1, p.z + 1, 3] })), ...dok.deko.filter(d => d.offen || istHaus(d)).map(d => ({ kreis: [d.x, d.z, 3] }))];
    if (!o.nurPinsel) for (const s of dok.strassen ?? []) for (const [x, z] of kurve(s.p, 2)) e.push({ kreis: [x, z, 2.5] });
    for (const g of spuren) for (let i = 0; i < g.p.length; i += 20) e.push({ kreis: [...g.p[i], 2.5] });
    const ab = (f, x, z) => { if (f.kreis) return Math.hypot(x - f.kreis[0], z - f.kreis[1]) - f.kreis[2]; const [a, b, c, d] = f.box, u = Math.max(a - x, x - c), v = Math.max(b - z, z - d); return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(0, Math.max(u, v)); };
    for (let j = 0; j < KH; j++) for (let i = 0; i < KB; i++) { const x = i + 0.5 - M, z = j + 0.5 - M, k = [0, 0, 0];
      const bucht = 9 * c01(0.5 + 0.34 * Math.sin(x * 0.21 + z * 0.09 + 1) + 0.34 * Math.sin(z * 0.24 - x * 0.12 + 2.3) + 0.16 * Math.sin((x + z) * 0.47)) - 1;   // bays and tongues: the mist never follows the straight side of a town
      for (const f of e) { const s = f.saum ?? 14; k[f.k ?? 0] = Math.max(k[f.k ?? 0], 1 - weich(0, s, ab(f, x, z) - (f.kreis ? 0 : bucht))); }
      for (const f of dok.nebel) { const s = 1 - weich(-1.5, 3, Math.hypot(x - f.x, z - f.z) - f.r); if (f.zu) for (let c = 0; c < 3; c++) k[c] *= 1 - s; else k[0] = Math.max(k[0], s); }
      const rand = weich(0, 4, Math.min(i, j, KB - 1 - i, KH - 1 - j));   // the last tiles are always closed: the map never ends in a line
      karteD.set([k[0] * rand * 255, k[1] * rand * 255, k[2] * rand * 255, 255], (j * KB + i) * 4); }
    karte.needsUpdate = true;
  }
  const offen = (x, z) => { const i = Math.floor(x + M), j = Math.floor(z + M); if (i < 0 || j < 0 || i >= KB || j >= KH) return 0; const k = (j * KB + i) * 4; return Math.max(karteD[k], karteD[k + 1], karteD[k + 2]) / 255; };

  // ---- ground and water: one mesh each, fine near the town, coarse far out under the mist ----
  const achse = e => { const a = [-420, -160, -70, -M]; for (let v = -M + 2; v < -8; v += 2) a.push(v); for (let v = -8; v < e + 8 + 1e-6; v += Q.raster) a.push(v); for (let v = e + 10; v <= e + M; v += 2) a.push(v); return a.concat(e + 70, e + 160, e + 420); };
  const gitter = (xs, zs) => { const p = new Float32Array(xs.length * zs.length * 3), id = []; zs.forEach((z, j) => xs.forEach((x, i) => p.set([x, 0, z], (j * xs.length + i) * 3)));
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { const a = j * xs.length + i, b = a + xs.length; id.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(id); return g; };
  const bg = gitter(achse(N), achse(ZE)), bn = bg.attributes.position.count; bg.setAttribute('nah', new THREE.BufferAttribute(new Float32Array(bn), 1));
  const wg = gitter([-420, -M, ...Array.from({ length: Math.ceil((N + 2 * M) / 0.75) }, (_, i) => -M + (i + 1) * 0.75), N + 420], [-420, -M, ...Array.from({ length: Math.ceil((ZE + 2 * M) / 0.75) }, (_, i) => -M + (i + 1) * 0.75), ZE + 420]);
  { const p = wg.attributes.position, n = p.count, t = new Float32Array(n), f = new Float32Array(n * 2); wg.setAttribute('tiefe', new THREE.BufferAttribute(t, 1)); wg.setAttribute('fluss', new THREE.BufferAttribute(f, 2));
    wg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, W); let v = o.fluss?.(x, z);   // flow map: the page's river direction, else gently towards the shore
      if (!v) { const a = lies(NAH, x + 1, z) - lies(NAH, x - 1, z), b = lies(NAH, x, z + 1) - lies(NAH, x, z - 1), l = Math.hypot(a, b); v = l > 0.01 ? [-a / l * 0.35, -b / l * 0.35] : [0.12, 0.08]; } f[i * 2] = v[0]; f[i * 2 + 1] = v[1]; } }
  function gelaende() {
    const p = bg.attributes.position, a = bg.attributes.nah; for (let i = 0; i < bn; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hoeheAn(x, z)); a.setX(i, lies(NAH, x, z)); }
    p.needsUpdate = a.needsUpdate = true; bg.computeVertexNormals(); bg.computeBoundingSphere();
    const q = wg.attributes.position, t = wg.attributes.tiefe; for (let i = 0; i < q.count; i++) t.setX(i, W - hoeheAn(q.getX(i), q.getZ(i))); t.needsUpdate = true;
  }
  const uB = { splat: { value: splat }, spF: { value: new THREE.Vector4(-S, -S, 1 / (N + 2 * S), 1 / (ZE + 2 * S)) }, schnee: { value: 0 }, ...Object.fromEntries(['gras0', 'gras1', 'gras2', 'hof', 'fuge', 'stein0', 'stein1', 'platz', 'erde', 'sand', 'fels0', 'fels1'].map(k => [k, { value: L(F[k]) }])) };
  const bodenMat = mitNebel(new THREE.MeshStandardMaterial({ roughness: 0.93 }), s => {
    Object.assign(s.uniforms, uB);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float nah; varying float vNah; varying vec3 vHang;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vNah = nah; vHang = normal;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform sampler2D splat; uniform vec4 spF; uniform float schnee; uniform vec3 gras0, gras1, gras2, hof, fuge, stein0, stein1, platz, erde, sand, fels0, fels1;
      varying float vNah; varying vec3 vHang; float relief = 0.0;\nvoid main() {`)
      .replace('#include <map_fragment>', `{ vec2 w = vW.xz, su = (w - spF.xy) * spF.zw; vec3 sp = all(greaterThan(su, vec2(0.0))) && all(lessThan(su, vec2(1.0))) ? texture2D(splat, su).rgb : vec3(0.0);
        vec4 g = texture2D(nbMuster, w * 0.043), k = vec4(0.5); float y = vW.y + (g.r - 0.5) * 0.5;
        vec3 c = mix(gras0, gras1, smoothstep(0.32, 0.68, g.r)); c = mix(c, gras2, smoothstep(0.5, 0.78, texture2D(nbMuster, w * 0.017 + 0.4).r) * 0.75); c *= 0.8 + 0.4 * k.g; relief = k.g * 0.05;
        c = mix(c, erde, smoothstep(0.7, 0.86, k.r) * 0.28);
        float hof1 = smoothstep(0.3, 0.7, sp.g); c = mix(c, hof * (0.93 + 0.14 * step(0.5, fract((w.x + w.y) * 1.1))) * (0.88 + 0.24 * k.g), hof1 * 0.75);
        float ufer = smoothstep(0.16, 0.34, vNah + (k.r - 0.5) * 0.2) * (1.0 - smoothstep(0.05, 0.4, vW.y)); c = mix(c, sand * (0.86 + 0.26 * k.g), ufer * (1.0 - max(sp.r, sp.g)));
        float steil = smoothstep(0.2, 0.42, 1.0 - normalize(vHang).y + (g.r - 0.5) * 0.12); vec3 fe = mix(fels0, fels1, k.r) * (0.75 + 0.4 * k.g); c = mix(c, fe, max(steil * smoothstep(0.1, 0.5, vW.y), smoothstep(1.7, 2.5, y))); relief = mix(relief, k.r * 0.16, steil);
        c = mix(c, vec3(0.94, 0.96, 1.0), smoothstep(3.0, 3.8, y) * (1.0 - steil * 0.6));
        // walkways: plain colour, no pattern, no noise (owner 2026-12-30: the texture looked grainy); the plaza likewise
        float weg = smoothstep(0.16, 0.36, sp.b * step(sp.b, 0.62)); c = mix(c, erde, weg);
        float saum = smoothstep(0.1, 0.4, sp.r); c = mix(c, erde, saum * 0.7);
        float str = smoothstep(0.44, 0.58, sp.r), pl = smoothstep(0.7, 0.85, sp.b);
        ${o.strassenArt === 'sand' ? `vec3 st = mix(stein0, stein1, 0.5);`
          : `vec3 st = mix(fuge, mix(stein0, stein1, 0.5), 0.8);`}
        c = mix(c, st, str); c = mix(c, mix(fuge, platz, 0.85), pl); relief = mix(relief, 0.0, max(max(str, weg), pl));
        c = mix(c, vec3(0.93, 0.95, 1.0), schnee * smoothstep(0.25, 0.6, k.r + 0.25) * (1.0 - 0.75 * max(str, pl)));
        diffuseColor.rgb = c * (1.0 - 0.35 * smoothstep(-0.12, -0.5, vW.y)); }`)
      .replace('#include <normal_fragment_maps>', Q.relief ? `{ vec3 a = dFdx(vViewPosition), b = dFdy(vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float d = dot(a, r1); normal = normalize(abs(d) * normal - sign(d) * (dFdx(relief) * r1 + dFdy(relief) * r2)); }` : '');
  });
  const land = still(new THREE.Mesh(bg, bodenMat)); land.receiveShadow = true; land.castShadow = o.stufe === 'film'; land.frustumCulled = false; grp.add(land);

  // ---- water ----
  const spiegelRT = Q.spiegel ? new THREE.WebGLRenderTarget(Q.spiegel, Q.spiegel, { type: THREE.HalfFloatType, samples: 2 }) : null, uW = { seicht: { value: L(F.seicht) }, tief: { value: L(F.tief) }, himmel: { value: L(0xcfe6f2) }, spiegel: { value: spiegelRT?.texture ?? null }, spM: { value: new THREE.Matrix4() } };
  const wasserMat = mitNebel(new THREE.MeshStandardMaterial({ roughness: 0.16, metalness: 0, transparent: true }), s => {
    Object.assign(s.uniforms, uW);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tiefe; attribute vec2 fluss; varying float vT; varying vec2 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = tiefe; vF = fluss;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying float vT; varying vec2 vF; uniform vec3 seicht, tief, himmel; ${Q.spiegel ? 'uniform sampler2D spiegel; uniform mat4 spM;' : ''} float welle, schaum;\nvoid main() {`)
      .replace('#include <map_fragment>', `{ vec2 w = vW.xz * 0.16; float p1 = fract(nbZeit * 0.22), p2 = fract(nbZeit * 0.22 + 0.5);   // flow map: two phases of the same ripples, faded into each other
        vec2 f = vF * 0.55; float a = texture2D(nbMuster, w - f * p1).r * 0.6 + texture2D(nbMuster, w * 2.3 - f * p1 * 1.6).r * 0.4, b = texture2D(nbMuster, w + 0.37 - f * p2).r * 0.6 + texture2D(nbMuster, w * 2.3 + 0.61 - f * p2 * 1.6).r * 0.4;
        welle = mix(a, b, abs(2.0 * p1 - 1.0)); vec3 c = mix(seicht, tief, smoothstep(0.05, 0.75, vT + (welle - 0.5) * 0.12)); c = mix(c, himmel, 0.1 + 0.3 * smoothstep(0.55, 0.75, welle));
        schaum = smoothstep(0.13, 0.02, vT + (welle - 0.5) * 0.22) + 0.55 * smoothstep(0.86, 1.0, sin(vT * 24.0 - nbZeit * 1.1 + welle * 7.0)) * smoothstep(0.34, 0.08, vT) ;
        diffuseColor.rgb = mix(c, vec3(0.95, 0.98, 1.0), clamp(schaum, 0.0, 0.85)); diffuseColor.a = smoothstep(-0.02, 0.1, vT) * mix(0.72, 0.97, smoothstep(0.05, 0.6, vT)); }`)
      .replace('#include <normal_fragment_maps>', `{ vec3 a = dFdx(vViewPosition), b = dFdy(vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float d = dot(a, r1), h = welle * 0.22; normal = normalize(abs(d) * normal - sign(d) * (dFdx(h) * r1 + dFdy(h) * r2)); }`);
    if (Q.spiegel) s.fragmentShader = s.fragmentShader.replace('float n = nbRausch', `vec4 q = spM * vec4(vW + nbUm, 1.0); vec2 u = q.xy / q.w * 0.5 + 0.5 + (welle - 0.5) * 0.05; outgoingLight = mix(outgoingLight, texture2D(spiegel, u).rgb, 0.42 * (1.0 - clamp(schaum, 0.0, 1.0)) * smoothstep(0.02, 0.3, vT)); }\n { float n = nbRausch`);
  });
  const meer = still(new THREE.Mesh(wg, wasserMat)); meer.receiveShadow = true; meer.renderOrder = 1; meer.frustumCulled = false; grp.add(meer);
  // planar reflection (films): the scene once more through a camera mirrored at the water
  const sk = new THREE.PerspectiveCamera(), ebeneW = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -W)];
  function spiegeln(cam) {
    if (!spiegelRT) return; cam.updateMatrixWorld(); const p = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), z = new THREE.Vector3(0, 0, -1).transformDirection(cam.matrixWorld), y = new THREE.Vector3(0, 1, 0).transformDirection(cam.matrixWorld);
    sk.position.set(p.x, 2 * W - p.y, p.z); sk.up.set(y.x, -y.y, y.z); sk.lookAt(p.x + z.x, 2 * W - p.y - z.y, p.z + z.z); sk.projectionMatrix.copy(cam.projectionMatrix); sk.projectionMatrixInverse.copy(cam.projectionMatrixInverse); sk.updateMatrixWorld();
    uW.spM.value.multiplyMatrices(sk.projectionMatrix, sk.matrixWorldInverse);
    const rt = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate, cl = renderer.clippingPlanes, ac = renderer.autoClear; meer.visible = schwaden.visible = false; renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = ebeneW; renderer.autoClear = true;
    renderer.setRenderTarget(spiegelRT); renderer.render(scene, sk); renderer.setRenderTarget(rt); renderer.clippingPlanes = cl; renderer.shadowMap.autoUpdate = au; renderer.autoClear = ac; meer.visible = schwaden.visible = true;
  }

  // ---- drifting mist: thin layers one above the other, thick at the bottom, frayed at the top ----
  const schwaden = (() => {
    const xs = []; for (let v = -M; v <= N + M; v += 4) xs.push(v); const zs = []; for (let v = -M; v <= ZE + M; v += 4) zs.push(v);
    const g = gitter(xs, zs), n = Q.schwaden, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...nb, lagen: { value: n } },
      vertexShader: 'varying vec3 vW; varying float vL; uniform float lagen; uniform vec3 nbUm; void main() { vL = instanceMatrix[3].x / lagen; vec4 p = vec4(position.x, 0.2 + vL * 3.0, position.z, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * (p + vec4(nbUm, 0.0)); }',
      fragmentShader: `varying vec3 vW; varying float vL; uniform float lagen; ${NB}
        void main() { float zu = nbZu(vW.xz); if (zu < 0.04) discard; vec2 q = vW.xz + vL * vec2(5.0, 3.0); float n = nbRausch(q), m = texture2D(nbMuster, q * 0.075 + nbZeit * vec2(0.006, -0.004) * (1.0 + vL)).r;
          float d = nbDicht(vW.xz, n), a = d * smoothstep(vL * 0.75, vL * 0.75 + 0.45, n * 0.6 + m * 0.4 + d * 0.32) * (1.0 - vL * 0.55);
          vec2 r = min((vW.xz - nbFeld.xy) * nbFeld.zw, 1.0 - (vW.xz - nbFeld.xy) * nbFeld.zw); a *= smoothstep(0.0, 0.1, min(r.x, r.y));
          float fern = smoothstep(0.02, 0.09, length(fwidth(vW.xz)));   // from far away the small billows would repeat as stripes
          float li = m - texture2D(nbMuster, (q + vec2(-0.9, 0.5)) * 0.075 + nbZeit * vec2(0.006, -0.004) * (1.0 + vL)).r;   // side of a billow that faces the sun
          gl_FragColor = vec4(nbTon(n) * (0.97 + 0.12 * vL + (0.9 * li + 0.3 * (m - 0.5)) * (1.0 - 0.85 * fern)), a * min(1.0, 3.2 / lagen + 0.1));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const im = ohneAO(still(new THREE.InstancedMesh(g, m, n))), mt = new THREE.Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, mt.makeTranslation(i, 0, 0)); im.frustumCulled = false; im.renderOrder = 6; grp.add(im); return im;
  })();

  // ---- trees and the owner's own things ----
  const wind = (m, k) => { const alt = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.nbZeit = zeit;
    s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float nbZeit;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\n { float p = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; transformed.xz += vec2(sin(nbZeit * 1.2 + p), cos(nbZeit * 0.9 + p)) * ${k} * position.y * position.y; transformed.y += sin(nbZeit * 2.6 + p + position.x * 9.0) * ${k} * 0.35; }\n#endif`); }; return m; };
  const laubMat = wind(mitNebel(new THREE.MeshStandardMaterial({ roughness: 0.8 }), () => 'laub'), '0.022');   // the extra only keeps its program apart from the wood
  const holzMat = mitNebel(new THREE.MeshStandardMaterial({ color: F.holz, roughness: 0.95 })), tiefeMat = wind(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), '0.022'); tiefeMat.customProgramCacheKey = () => 'weltTiefe';
  const BAUM = { laub: [0, 1, 2], nadel: [3, 4] }, arten = [11, 23, 37, 5, 6].map((s, i) => glattBaum(THREE, s, { nadel: i > 2, fein: Q.fein }));
  const form = teile => mergeGeometries(teile.map(([g, f, x = 0, y = 0, z = 0, a = 1, b = 1, c = 1, ry = 0]) => { g = (g.index ? g.toNonIndexed() : g.clone()).scale(a, b, c).rotateY(ry).translate(x, y, z); g.deleteAttribute('uv'); const n = g.attributes.position.count, q = L(f), v = new Float32Array(n * 3); for (let i = 0; i < n; i++) v.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(v, 3)); return g; }));
  const K = new THREE.BoxGeometry(1, 1, 1), ZY = new THREE.CylinderGeometry(1, 1, 1, 12), KU = new THREE.IcosahedronGeometry(1, 2), FE = new THREE.DodecahedronGeometry(1, 0), holz = 0x8a6040;
  const DEKO = {
    bank: [[K, holz, 0, 0.16, 0, 0.7, 0.04, 0.2], [K, holz, 0, 0.29, -0.1, 0.7, 0.12, 0.03], [K, 0x3c4248, -0.28, 0.08, 0, 0.04, 0.16, 0.18], [K, 0x3c4248, 0.28, 0.08, 0, 0.04, 0.16, 0.18]],
    laterne: [[ZY, 0x2f4a42, 0, 0.42, 0, 0.032, 0.84, 0.032], [ZY, 0x2f4a42, 0, 0.03, 0, 0.08, 0.06, 0.08], [new THREE.ConeGeometry(0.13, 0.1, 8), 0x2f4a42, 0, 1.03, 0]],
    blumen: [[ZY, 0x7a5236, 0, 0.03, 0, 0.42, 0.07, 0.42], ...Array.from({ length: 16 }, (_, i) => [KU, [0xff7aa2, 0xffd84d, 0xffffff, 0xb98cff][i % 4], Math.cos(i * 2.4) * 0.08 * Math.sqrt(i + 1), 0.13, Math.sin(i * 2.4) * 0.08 * Math.sqrt(i + 1), 0.05, 0.05, 0.05]), [KU, 0x5da34a, 0, 0.05, 0, 0.36, 0.06, 0.36]],
    fels: [[FE, 0x9c968c, 0, 0.14, 0, 0.36, 0.26, 0.3], [FE, 0x8b857c, 0.3, 0.07, 0.12, 0.16, 0.13, 0.17]],
    busch: [[KU, 0x5da34a, 0, 0.17, 0, 0.27, 0.22, 0.27], [KU, 0x6fb557, 0.2, 0.12, 0.08, 0.18, 0.15, 0.18], [KU, 0x4f9440, -0.17, 0.11, -0.1, 0.17, 0.14, 0.17]],
    zaun: [...[-0.45, 0, 0.45].map(x => [K, holz, x, 0.16, 0, 0.06, 0.34, 0.06]), [K, 0x9c7350, 0, 0.22, 0, 1, 0.05, 0.03], [K, 0x9c7350, 0, 0.11, 0, 1, 0.05, 0.03]],
    brunnen: [[ZY, 0xb9b1a4, 0, 0.13, 0, 0.42, 0.26, 0.42], [ZY, 0x57b4d8, 0, 0.25, 0, 0.34, 0.03, 0.34], [K, holz, -0.38, 0.45, 0, 0.05, 0.7, 0.05], [K, holz, 0.38, 0.45, 0, 0.05, 0.7, 0.05], [new THREE.ConeGeometry(0.6, 0.3, 4), 0xb5523c, 0, 0.92, 0, 1, 1, 1, 0.785]],
    heu: [[ZY, 0xdcb455, 0, 0.2, 0, 0.28, 0.4, 0.28], [ZY, 0xc79c3f, 0, 0.41, 0, 0.2, 0.03, 0.2]],
  };
  const dekoMat = mitNebel(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })), dekoGeo = {}, lichtMat = o.gluehen?.(0xffd27a) ?? new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 1.6 });
  const scheinMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nacht }, vertexShader: 'varying vec2 u; void main() { u = uv - 0.5; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 u; uniform float nacht; void main() { float a = max(0.0, 1.0 - 2.0 * length(u)); gl_FragColor = vec4(vec3(1.0, 0.62, 0.24) * a * a * 0.85 * nacht, 1.0); }' });
  // night: every house throws a warm light on the ground around it
  const warmMat = scheinMat.clone(); warmMat.uniforms = { nacht }; warmMat.fragmentShader = scheinMat.fragmentShader.replace('0.85', '0.42'); let warm = null;
  function warmesLicht() { if (warm) { grp.remove(warm); warm.dispose(); }
    const l = [...plots.filter(p => p.house).map(p => ({ x: p.x + 1, z: p.z + 1, s: 1 })), ...[...objekte.values()].filter(e => e.g.visible && e.g.userData.weltAuf).map(e => ({ x: e.x, z: e.z, s: Math.min(2, 0.4 + Math.max(e.w, e.d) / 2) })), ...dok.deko.filter(istHaus).map(d => ({ x: d.x, z: d.z, s: 1 }))];
    warm = viele(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), warmMat, l.map(e => ({ ...e, y: hoeheAn(e.x, e.z) + 0.03 })), { schatten: false, ao: false }); if (warm) { warm.renderOrder = 2; grp.add(warm); } }
  let wald = new THREE.Group(); const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const gebaut = new THREE.Group(); grp.add(gebaut);
  let gleisbett = null, kreuze = null;
  function gleiseBauen() {
    if (gleisbett) { grp.remove(gleisbett); gleisbett.geometry.dispose(); gleisbett = null; } if (!spuren.length) return;
    const f = formen(THREE, spuren, zonen, hoeheAn); gleisbett = still(new THREE.Mesh(f.geo, dekoMat)); gleisbett.name = 'schienen'; gleisbett.castShadow = gleisbett.receiveShadow = true; grp.add(gleisbett);
    kreuze ??= form([[ZY, 0xdfe3e6, 0, 0.28, 0, 0.016, 0.56, 0.016], ...[-1, 1].flatMap(s => { const q = (w, h, d) => new THREE.BoxGeometry(w, h, d).rotateZ(s * 0.6); return [[q(0.36, 0.055, 0.014), 0xffffff, 0, 0.5, 0.02 + s * 0.004], [q(0.09, 0.056, 0.015), 0xd8352c, -0.135 * Math.cos(0.6), 0.5 - s * 0.135 * Math.sin(0.6), 0.02 + s * 0.004], [q(0.09, 0.056, 0.015), 0xd8352c, 0.135 * Math.cos(0.6), 0.5 + s * 0.135 * Math.sin(0.6), 0.02 + s * 0.004]]; })]);
    viele(kreuze, dekoMat, f.kreuze.map(k => ({ ...k, y: hoeheAn(k.x, k.z) })));
  }
  const viele = (geo, mat, liste, { farbe, schatten = true, ao = true } = {}) => { if (!liste.length) return null; const im = still(new THREE.InstancedMesh(geo, mat, liste.length)); liste.forEach((e, i) => { im.setMatrixAt(i, _m.compose(_p.set(e.x, e.y, e.z), _q.setFromAxisAngle(_y, e.r ?? 0), typeof e.s === 'object' ? _s.set(...e.s) : _s.setScalar(e.s ?? 1))); if (farbe) im.setColorAt(i, farbe(e)); }); im.castShadow = schatten; im.receiveShadow = true; im.frustumCulled = false; if (!ao) ohneAO(im); wald.add(im); return im; };
  let besetzt = () => false;
  function pflanzen() {
    grp.remove(wald); wald.traverse(m => m.isInstancedMesh && m.dispose()); wald = new THREE.Group(); grp.add(wald);
    const feld = new Map(); for (const b of belegt) { const k = Math.floor(b[0] / 3) + '|' + Math.floor(b[1] / 3); if (!feld.has(k)) feld.set(k, []); feld.get(k).push(b); }
    besetzt = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, r] of feld.get(Math.floor(x / 3) + i + '|' + (Math.floor(z / 3) + j)) ?? []) if (Math.hypot(a - x, b - z) < r) return true; return false; };
    const baeume = (o.baeume ?? []).filter(b => offen(b.x, b.z) > 0.1 && !dok.gerodet.some(g => Math.hypot(g.x - b.x, g.z - b.z) < g.r) && !besetzt(b.x, b.z) && hoeheAn(b.x, b.z) > W + 0.06).map(b => ({ ...b, y: hoeheAn(b.x, b.z), art: b.nadel ? 3 + (hash(b.x, b.z) > 0.5) : Math.floor(hash(b.x, b.z) * 3) }));
    for (const d of dok.deko) if (BAUM[d.typ]) baeume.push({ x: d.x, z: d.z, y: hoeheAn(d.x, d.z), s: (d.s ?? 1) * 1.25, art: BAUM[d.typ][Math.floor(hash(d.x, d.z) * BAUM[d.typ].length)] });
    for (let x = -M + 2; x < N + M - 2; x++) for (let z = -M + 2; z < ZE + M - 2; z++) {   // the woods go on beyond the old map edge, as far as the mist lets one see
      if (x >= 0 && z >= 0 && x < N && z < (o.um ? ZE : N) || o.bauland.some(([a, b, c, d]) => x > a - 2 && x < c + 1 && z > b - 2 && z < d + 1) || hash(x, z) < 0.55 || offen(x, z) < 0.1 || nass(Math.min(N - 1, Math.max(0, x)), Math.min(N - 1, Math.max(0, z)), x, z)) continue;
      const px = x + hash(x + 9, z), pz = z + hash(x, z + 9); if (!besetzt(px, pz) && !dok.gerodet.some(g => Math.hypot(g.x - px, g.z - pz) < g.r)) baeume.push({ x: px, z: pz, y: hoeheAn(px, pz), s: 0.9 + hash(z, x) * 0.7, art: Math.floor(hash(x + 2, z + 2) * 5) });
    }
    stehend = baeume; const farbe = new THREE.Color();
    arten.forEach((a, i) => { const l = baeume.filter(b => b.art === i).map(b => ({ ...b, r: hash(b.z, b.x) * 6.283 })); viele(a.holz, holzMat, l, { ao: false });
      const m = viele(a.laub, laubMat, l, { ao: false, farbe: e => { const p = i > 2 ? F.nadel : hash(e.x + 3, e.z) < 0.07 ? F.herbst : hash(e.x + 3, e.z) < 0.17 ? F.bluete ?? F.laub : F.laub, k = hash(e.x, e.z + 5); return farbe.set(p[Math.floor(k * p.length)]).offsetHSL((hash(e.x + 1, e.z) - 0.5) * 0.03, 0, (hash(e.x, e.z + 1) - 0.5) * 0.08); } }); if (m) m.customDepthMaterial = tiefeMat; });
    gebaut.clear();   // the owner's placed buildings: one model per kind, copies share its geometry
    for (const d of dok.deko) if (istHaus(d)) { const v = vorlage(d.typ); if (!v) continue;
      const g = v.clone(true); g.position.set(d.x, hoeheAn(d.x, d.z), d.z); g.rotation.y = d.r || 0; g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); gebaut.add(g); }
    const dinge = dok.deko.filter(d => DEKO[d.typ]).map(d => ({ ...d, y: hoeheAn(d.x, d.z) }));
    if (o.lampen) for (const n of knoten) if (n.links.length > 2 && !spuren.some(g => g.p.some(q => Math.hypot(q[0] - n.x, q[1] - n.z) < 1.4))) {   // street lamps stand in the widest gap between the roads of a crossing
      const w = n.links.map(l => Math.atan2(l.z - n.z, l.x - n.x)).sort((a, b) => a - b); let g = 0, m = 0; w.forEach((a, i) => { const e = (w[i + 1] ?? w[0] + 6.283) - a; if (e > g + 0.05) { g = e; m = a + e / 2; } }); const d = g > 2.5 ? 0.62 : 0.8;
      dinge.push({ typ: 'laterne', x: n.x + Math.cos(m) * d, z: n.z + Math.sin(m) * d, y: hoeheAn(n.x, n.z) }); }
    for (const t of Object.keys(DEKO)) viele(dekoGeo[t] ??= form(DEKO[t]), dekoMat, dinge.filter(d => d.typ === t));
    const la = dinge.filter(d => d.typ === 'laterne'); gleiseBauen(); viele(K, lichtMat, la.map(d => ({ ...d, y: d.y + 0.92, s: 0.14 })), { schatten: false });
    const sch = viele(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), scheinMat, la.map(d => ({ ...d, y: d.y + 0.035, r: 0, s: 1 })), { schatten: false, ao: false }); if (sch) sch.renderOrder = 2;
  }

  // ---- film sky: blue with drifting clouds, melts into the mist at the horizon. Only for a perspective camera; the live pages look down and never see it ----
  if (o.stufe === 'film' && !o.um) { const d = ohneAO(still(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { nbMuster: nb.nbMuster, nbFarbe: nb.nbFarbe, nbZeit: zeit, nacht },
      vertexShader: 'varying vec3 r; void main() { r = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 r; uniform sampler2D nbMuster; uniform vec3 nbFarbe; uniform float nbZeit, nacht;
        void main() { if (isOrthographic) discard; vec3 v = normalize(r); float h = max(v.y, 0.0);
          vec3 c = mix(mix(vec3(0.17, 0.42, 0.8), vec3(0.03, 0.15, 0.5), smoothstep(0.03, 0.5, h)), vec3(0.03, 0.06, 0.2), nacht);
          vec2 q = v.xz / (h + 0.16) * 0.055 + nbZeit * vec2(0.0011, 0.0004); float n = texture2D(nbMuster, q).r * 0.62 + texture2D(nbMuster, q * 2.7 + 0.31).r * 0.27 + texture2D(nbMuster, q * 6.1 + 0.7).r * 0.11, m = texture2D(nbMuster, q + vec2(0.012, -0.009)).r;
          float w = smoothstep(0.54, 0.68, n) * smoothstep(0.02, 0.14, h); vec3 wo = mix(vec3(0.8, 0.86, 0.94), vec3(1.0), clamp(0.6 + (n - m) * 2.5, 0.0, 1.0)) * mix(1.0, 0.07, nacht);
          c = mix(c, wo, w * 0.92); c = mix(nbFarbe, c, smoothstep(0.0, 0.1, v.y));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })))); d.frustumCulled = false; d.renderOrder = -100; grp.add(d); }

  // ---- particles: pollen by day, fireflies at night. Light shafts through the haze on strong machines and in films ----
  { const n = Q.partikel, r = zufall(77), p = new Float32Array(n * 3), k = new Float32Array(n), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { p.set([-4 + r() * (N + 8), 0.3 + r() * 3, -4 + r() * (ZE + 8)], i * 3); k[i] = r() * 6.28; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const pt = still(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nbUm: nb.nbUm, t: zeit, nacht, gr: { value: 2.4 * renderer.getPixelRatio() } },
      vertexShader: 'attribute float k; uniform vec3 nbUm; uniform float t, nacht, gr; varying float a; void main() { vec3 p = position; p.x += sin(t * 0.21 + k) * 1.6 + sin(t * 0.07 + k * 3.0) * 2.0; p.z += cos(t * 0.17 + k * 2.0) * 1.6; p.y = mix(p.y + sin(t * 0.4 + k) * 0.4, 0.25 + p.y * 0.4, nacht); a = mix(0.35, max(0.0, sin(t * 1.3 + k * 5.0)), nacht); gl_Position = projectionMatrix * viewMatrix * vec4(p + nbUm, 1.0); gl_PointSize = gr * mix(1.0, 1.9, nacht); }',
      fragmentShader: 'uniform float nacht; varying float a; void main() { float d = max(0.0, 1.0 - 2.0 * length(gl_PointCoord - 0.5)); gl_FragColor = vec4(mix(vec3(1.0, 0.95, 0.75), vec3(1.6, 1.9, 0.5), nacht) * d * a, 1.0); }' }))); pt.frustumCulled = false; pt.renderOrder = 7; grp.add(pt); }
  const uS = { nbUm: nb.nbUm, t: zeit, L: { value: new THREE.Vector3(0, 1, 0) }, kraft: { value: 0 } };
  let strahlen = null;
  if (Q.strahlen) { const r = zufall(41), n = Q.strahlen, im = ohneAO(still(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: uS,
      vertexShader: 'varying vec2 u; varying float k; uniform vec3 L, nbUm; void main() { u = uv; vec3 b = instanceMatrix[3].xyz; k = b.x * 1.3 + b.z; vec3 v = vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z), X = normalize(cross(L, v)); float s = instanceMatrix[0].x; gl_Position = projectionMatrix * viewMatrix * vec4(b + nbUm + X * position.x * s + L * uv.y * 13.0, 1.0); }',
      fragmentShader: 'varying vec2 u; varying float k; uniform float t, kraft; void main() { float a = smoothstep(0.0, 0.4, u.x) * smoothstep(1.0, 0.6, u.x) * smoothstep(0.0, 0.25, u.y) * smoothstep(1.0, 0.35, u.y) * (0.6 + 0.4 * sin(u.x * 11.0 + k + t * 0.15)) * (0.65 + 0.35 * sin(t * 0.21 + k)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * a * kraft, 1.0); }' }), n)));
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 0.42 + r() * 0.24; im.setMatrixAt(i, _m.makeScale(1.6 + r() * 3, 1, 1).setPosition(N / 2 + Math.cos(a) * N * d, 0, ZE / 2 + Math.sin(a) * ZE * d)); } im.frustumCulled = false; im.renderOrder = 8; grp.add(im); strahlen = im; }

  // ---- big single buildings: every group standing in the scene can be shifted; its key is where the page puts it ----
  const objekte = new Map(), _b = new THREE.Box3();
  // A shifted world lists its own groups (o.gruppen); their parents may be turned, so places go through world coordinates.
  const ortVon = g => o.um ? g.getWorldPosition(_p).sub(um) : g.position, setzeOrt = (g, x, z, y) => { if (!o.um) { g.position.x = x; g.position.z = z; return; } _p.set(x, 0, z).add(um); if (g.parent !== grp) g.parent.worldToLocal(_p); g.position.x = _p.x; g.position.z = _p.z; if (y != null) g.position.y = y; };
  // buildings that wait in the mist show only on land opened on purpose, never in the thin edge around the beach
  const landOffen = (x, z) => { let v = karteD[(Math.floor(z + M) * KB + Math.floor(x + M)) * 4 + 1] > 127; for (const f of dok.nebel) if (Math.hypot(x - f.x, z - f.z) < f.r) v = !f.zu; return v; };
  function gruppenSetzen() {
    for (const g of o.gruppen?.() ?? []) { g.updateWorldMatrix(true, false); const auf = g.userData.weltAuf;
      if (!g.userData.weltObj) { const q = ortVon(g), e = { key: g.name, g, mx: q.x, mz: q.z, px: g.position.x, pz: g.position.z, w: 2, d: 2, h: 1, dx: 0, dz: 0, ry: g.rotation.y };
        if (!auf) { _b.setFromObject(g); e.mx = (_b.min.x + _b.max.x) / 2 - um.x; e.mz = (_b.min.z + _b.max.z) / 2 - um.z; e.dx = q.x - e.mx; e.dz = q.z - e.mz; e.w = _b.max.x - _b.min.x; e.d = _b.max.z - _b.min.z; } g.userData.weltObj = e; objekte.set(e.key, e); }
      const e = g.userData.weltObj, a = dok.objekte[e.key], r = a?.r ?? 0, x = a?.x ?? e.mx, z = a?.z ?? e.mz; e.x = x; e.z = z; g.userData.weltWeg = !!a?.weg;
      if (auf) { g.visible = !a?.weg && landOffen(x, z); if (g.visible) { const neu = !g.children.length; auf(); setzeOrt(g, x, z, hoeheAn(x, z)); g.rotation.y = e.ry + r; if (neu) { g.updateWorldMatrix(true, true); _b.setFromObject(g); e.w = _b.max.x - _b.min.x; e.d = _b.max.z - _b.min.z; e.h = _b.max.y; } } continue; }
      g.visible = !a?.weg; if (!a && !e.bewegt) continue; e.bewegt = true; const c = Math.cos(r), s = Math.sin(r); setzeOrt(g, x + e.dx * c + e.dz * s, z - e.dx * s + e.dz * c); g.rotation.y = e.ry + r; }
  }
  function objekteSetzen() { if (o.um) return gruppenSetzen();
    const haus = new Set(plots.map(p => p.house).filter(Boolean)), tabu = new Set(o.tabu?.() ?? []);
    for (const g of scene.children) {
      if (!g.isGroup || g === grp || haus.has(g) || tabu.has(g) || !g.visible && !g.userData.weltWeg) continue;
      if (!g.userData.weltObj) { if (g.userData.weltNein || g.scale.x < 0.99) continue; _b.setFromObject(g); const w = _b.max.x - _b.min.x, d = _b.max.z - _b.min.z;
        if (_b.isEmpty() || _b.min.y > 0.9 || Math.max(w, d) < 0.45 || Math.max(w, d) > 16) { g.userData.weltNein = true; continue; }
        const mx = (_b.min.x + _b.max.x) / 2, mz = (_b.min.z + _b.max.z) / 2, key = g.name || `g${mx.toFixed(1)}_${mz.toFixed(1)}`; if (objekte.has(key)) objekte.get(key).g = g;
        g.userData.weltObj = { key, g, mx, mz, w, d, h: _b.max.y, px: g.position.x, pz: g.position.z, ry: g.rotation.y }; objekte.set(key, g.userData.weltObj); }
      const e = g.userData.weltObj, a = dok.objekte[e.key]; if (!a && !e.bewegt) continue;
      const r = a?.r ?? 0, x = a?.x ?? e.mx, z = a?.z ?? e.mz, c = Math.cos(r), s = Math.sin(r), dx = e.px - e.mx, dz = e.pz - e.mz; g.position.x = x + dx * c + dz * s; g.position.z = z - dx * s + dz * c; g.rotation.y = e.ry + r;
      g.visible = !a?.weg; g.userData.weltWeg = !!a?.weg; e.bewegt = true; e.x = x; e.z = z;
    }
    for (const e of objekte.values()) for (const q of bahnTeile(e.g)) q.position.y = E - q.parent.getWorldPosition(_p).y;   // a station stands on the level ground of its rails
    if (JSON.stringify(bahnen()) !== bahnAlt) { malen(); gelaende(); pflanzen(); naviAlt = true; naviStand++; }   // it was loaded, moved or taken away
  }
  // builder: what rails must not run through. A ray from above meets the real shape of everything that stands
  const lot = Object.assign(new THREE.Raycaster(), { camera: new THREE.PerspectiveCamera() }), DEKONAME = { bank: 'Bank', laterne: 'Laterne', blumen: 'Blumenbeet', fels: 'Fels', busch: 'Busch', zaun: 'Zaun', brunnen: 'Brunnen', heu: 'Heuballen', laub: 'Baum', nadel: 'Tanne' };
  function baufehler() {
    const ziele = [...plots.filter(p => p.house).map(p => [p.house, 'ein Wohnhaus']), ...[...objekte.values()].filter(e => e.g.visible && e.g.parent && (dok.objekte[e.key] || Math.hypot(e.g.position.x - e.px, e.g.position.z - e.pz) < 0.02)).map(e => [e.g, `„${e.key}“`]), ...gebaut.children.map(g => [g, 'ein Gebäude'])];
    const kisten = ziele.map(([g, name]) => { g.updateWorldMatrix(true, true); return [g, name, new THREE.Box3().setFromObject(g)]; });
    return maengel(spuren, zonen, (x, z) => { const u = x + um.x, v = z + um.z, boden = um.y + hoeheAn(x, z); for (const f of o.flaechen ?? []) if (x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1) return 'der Platz';
      for (const d of dok.deko) if (DEKONAME[d.typ] && Math.hypot(d.x - x, d.z - z) < 0.3) return DEKONAME[d.typ];
      for (const [g, name, b] of kisten) { if (u < b.min.x || u > b.max.x || v < b.min.z || v > b.max.z) continue; lot.set(new THREE.Vector3(u, 60, v), new THREE.Vector3(0, -1, 0)); if (lot.intersectObject(g, true).some(t => !t.object.isSprite && t.point.y > boden + 0.12)) return name; } return ''; });
  }
  const drehen = () => { for (const p of plots) if (p.house && (p.house.userData.weltR ?? 0) !== (p.r || 0)) { p.house.rotation.y += (p.r || 0) - (p.house.userData.weltR ?? 0); p.house.userData.weltR = p.r || 0; } };

  // ---- where one can walk: cells for Recast (navi.mjs, loaded on demand). Everything that stands blocks, roads always stay free ----
  let navi = null, naviMod = null, naviAlt = true, naviStand = 0, naviLauf = null, naviHaus = '', stehend = [];
  const NZ = 0.25, NX = KB / NZ, NH = KH / NZ, hausStand = () => plots.map(p => p.house ? p.house.uuid : '').join();
  function naviFeld() {
    const f = new Uint8Array(NX * NH), hoch = new Float32Array(NX * NH), ij = v => Math.floor((v + M) / NZ), v = new THREE.Vector3(), m = new THREE.Matrix4(), hin = new THREE.Matrix4().makeTranslation(-um.x, -um.y, -um.z);
    const setze = (x, z, a) => { const i = ij(x), j = ij(z); if (i >= 0 && j >= 0 && i < NX && j < NH) f[j * NX + i] = a; };
    const kreis = (x, z, r, a, nur) => { for (let j = ij(z - r); j <= ij(z + r); j++) for (let i = ij(x - r); i <= ij(x + r); i++) if (i >= 0 && j >= 0 && i < NX && j < NH && Math.hypot((i + 0.5) * NZ - M - x, (j + 0.5) * NZ - M - z) <= r && (!nur || f[j * NX + i] < a)) f[j * NX + i] = a; };
    const platte = (x, z, r, g) => { const c = Math.cos(r), s = Math.sin(r); for (let a = -g; a <= g + 1e-6; a += 0.12) for (let b = -g; b <= g + 1e-6; b += 0.12) { setze(x + a * c + b * s, z - a * s + b * c, 0); kern[ij(z - a * s + b * c) * NX + ij(x + a * c + b * s)] = 1; } }, kern = api.naviHart = new Uint8Array(NX * NH);
    for (let j = 0; j < NH; j++) for (let i = 0; i < NX; i++) hoch[j * NX + i] = hoeheAn((i + 0.5) * NZ - M, (j + 0.5) * NZ - M);
    for (let j = 1; j < NH - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (hoch[k] > W + 0.05 && Math.hypot(hoch[k + 1] - hoch[k - 1], hoch[k + NX] - hoch[k - NX]) < 0.35 && offen((i + 0.5) * NZ - M, (j + 0.5) * NZ - M) > 0.5) f[k] = 1; }
    for (const a of o.flaechen ?? []) for (let x = a.x0 + NZ / 2; x < a.x1; x += NZ) for (let z = a.z0 + NZ / 2; z < a.z1; z += NZ) setze(x, z, 2);
    // the walls of everything solid: each triangle between ankle and head leaves its footprint
    const abdruck = g => g.traverseVisible(q => { if (!q.isMesh || q.isInstancedMesh || q.material?.transparent || q.userData.citizen) return; const p = q.geometry.attributes.position, id = q.geometry.index; if (!p) return; m.multiplyMatrices(hin, q.matrixWorld); const X = [0, 0, 0], Z = [0, 0, 0];
      for (let i = 0, n = id?.count ?? p.count; i + 2 < n; i += 3) { let lo = 1e9, hi = -1e9; for (let c = 0; c < 3; c++) { v.fromBufferAttribute(p, id ? id.getX(i + c) : i + c).applyMatrix4(m); X[c] = v.x; Z[c] = v.z; lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
        const y = hoeheAn(X[0], Z[0]); if (hi < y + 0.16 || lo > y + 0.75) continue; const k = Math.min(60, Math.ceil(Math.max(Math.hypot(X[1] - X[0], Z[1] - Z[0]), Math.hypot(X[2] - X[0], Z[2] - Z[0]), Math.hypot(X[2] - X[1], Z[2] - Z[1])) / 0.2)) || 1;
        for (let a = 0; a <= k; a++) for (let b = 0; a + b <= k; b++) setze(X[0] + ((X[1] - X[0]) * a + (X[2] - X[0]) * b) / k, Z[0] + ((Z[1] - Z[0]) * a + (Z[2] - Z[0]) * b) / k, 0); } });
    const tabu = new Set(o.tabu?.() ?? []), haus = new Set(plots.map(p => p.house).filter(Boolean));
    for (const g of [...(o.um ? o.fest ?? [] : scene.children), ...gebaut.children]) { if (g === grp || g.isInstancedMesh || !g.isGroup && !g.isMesh || !g.visible || tabu.has(g) || g.userData.weltNein && g.scale.x < 0.99) continue;
      const e = g.userData.weltObj; if (e && !dok.objekte[e.key] && Math.hypot(g.position.x - e.px, g.position.z - e.pz) > 0.02) continue; g.updateWorldMatrix(true, true); abdruck(g); }   // what drives around blocks nothing
    for (const p of plots) if (p.house) platte(p.x + 1, p.z + 1, p.r || 0, 0.72);
    for (const p of plots) if (p.house) { const r = p.house.rotation.y, c = Math.cos(r), s = Math.sin(r); for (let a = -0.36; a <= 0.37; a += 0.12) for (let b = 0.75; b < 1.5; b += 0.12) { const x = p.x + 1 + a * c + b * s, z = p.z + 1 - a * s + b * c, k = ij(z) * NX + ij(x); if (!f[k] && !kern[k]) setze(x, z, 1); } }   // the step before every front door stays free
    for (const d of dok.deko) if (istHaus(d)) platte(d.x, d.z, d.r || 0, 0.72); else if (!BAUM[d.typ]) kreis(d.x, d.z, d.typ === 'laterne' ? 0.15 : 0.4, 0);
    for (const b of stehend) kreis(b.x, b.z, 0.2, 0);
    for (const s of fahrbar()) { const bahn = s.art === 'bahn' || s.art === 'rollbahn'; for (const [x, z] of kurve(s.p, 0.12)) kreis(x, z, Math.max(s.art === 'neben' ? 0.25 : 0.36, (s.b ?? 1) / 2), bahn ? 0 : s.art === 'weg' ? 2 : 3, !bahn); }   // nobody walks on the runway
    return f;
  }
  const naviHolen = () => { if (!naviMod) return null; if (naviAlt) { naviAlt = false; navi?.ende(); const a = performance.now(); api.naviFeld = naviFeld(); api.naviMs = [performance.now() - a]; navi = naviMod.baueNavi(api.naviFeld, NX, NH, -M, -M, api.naviHart); api.naviMs.push(performance.now() - a); } return navi; };
  // over the ground round everything that stands; without the mesh (not loaded, no way) along the road graph
  const gehen = (von, nach) => { const l = naviHolen()?.weg(von, nach) ?? []; return l.length ? l : wegSuchen(knoten, von, nach); };

  // meadow: open, dry, level grass with nothing on it
  const wieseFrei = (x, z, r) => { for (const [a, b] of r > 0.5 ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]] : [[0, 0]]) { const u = x + a, v = z + b; if (offen(u, v) < 0.75 || besetzt(u, v) || lies(NAH, u, v) > 0.12 || hoeheAn(u, v) < 0.01) return false;
      for (const f of o.flaechen ?? []) if (u > f.x0 - 0.3 && u < f.x1 + 0.3 && v > f.z0 - 0.3 && v < f.z1 + 0.3) return false;
      for (const e of objekte.values()) if (e.g.visible && Math.abs(u - (e.x ?? e.mx)) < e.w / 2 + 0.3 && Math.abs(v - (e.z ?? e.mz)) < e.d / 2 + 0.3 && Math.max(e.w, e.d) < 14) return false;
      if (r > 0.5) for (const b of stehend) if (Math.hypot(b.x - u, b.z - v) < 0.6) return false; } return true; };
  const leben = belebe({ THREE, mergeGeometries, grp, N, ZE, Q, frei: wieseFrei, hoehe: hoeheAn, mitNebel, pr: renderer.getPixelRatio(), um });

  let naechste = 0, laufend = -1, lebenAlt = '';
  const api = {
    grp, um, farben: F, stufe: o.stufe, plots, ort: g => { const q = ortVon(g); return { x: q.x, z: q.z }; }, versetze(g, dx, dz) { const q = ortVon(g); setzeOrt(g, q.x + dx, q.z + dz); }, objekte, karte: { offen }, hoehe: hoeheAn, HAEUSER: o.bauen?.liste ?? [], DEKO: [...Object.keys(BAUM), ...Object.keys(DEKO)],
    landOffen,
    naviBreite: NX, get navi() { return !!naviMod; }, get dok() { return dok; }, get strassen() { return strassen; },
    get schienen() { return spuren; }, bahnhoefe: bahnen, baufehler,
    // was: which parts changed; the builder redraws only these
    neu(d = dok, was = 'alles') { dok = pruefeDok(d); if (was !== 'objekte') { malen(); nebelMalen(); gelaende(); pflanzen(); } drehen(); objekteSetzen(); naviAlt = true; naviStand++; lebenAlt = null; renderer.shadowMap.needsUpdate = true; },
    // films: await naviLaden() before the first frame; live pages call it without waiting
    naviLaden: () => naviLauf ??= import('./navi.mjs').then(async m => { await m.laden(); naviMod = m; naviAlt = true; naviStand++; return true; }).catch(e => { console.warn('navigation mesh not available:', e.message); return false; }),
    // walkers (lowpoly/routes.mjs) use strasse(x, z) and strasse.knoten()
    strasse: Object.assign((x, z) => boden.has(x + '|' + z), { knoten: () => knoten, navi: { get stand() { return naviStand; }, fertig: () => naviLauf ?? Promise.resolve(false), weg: (a, b) => naviHolen()?.weg(a, b) ?? [],
      haeuser() { const h = hausStand(); if (h !== naviHaus) { naviHaus = h; naviAlt = true; } } } }),   // houses built or torn down since the last mesh
    weg: gehen, fahrweg: (von, nach, zu) => wegSuchen(knoten, von, nach, zu), ziel: r => { const l = knoten.filter(k => k.links.length > 1); return l[Math.floor(r() * l.length)] ?? null; },
    land: (k1, k2) => nb.nbK.value.set(1, k1, k2), schnee: v => { uB.schnee.value = v; }, spiegeln,
    sparen() { schwaden.count = Math.min(schwaden.count, 2); if (strahlen) strahlen.visible = false; },   // weak graphics: fewer mist layers, no shafts
    update(t, n = 0) {
      zeit.value = t; nacht.value = n; drehen(); if (t >= naechste || t < laufend) { naechste = t + (o.stufe === 'film' ? 0 : 1); objekteSetzen(); const h = hausStand() + objekte.size; if (h !== lebenAlt) { lebenAlt = h; leben.neu(); warmesLicht(); } } laufend = t; leben.update(t, n);
      const f = nb.nbFarbe.value.copy(scene.fog?.color ?? nb.nbFarbe.value); f.lerp(_c.set(0xeaf6ff).lerp(_d.set(0x3f5fc0), 0.85 * n).multiplyScalar(1 - 0.45 * n), 0.7).multiplyScalar(0.95);   // white by day, moonlit blue at night, never black
      uW.himmel.value.copy(f); uS.L.value.copy(sun.position).sub(sun.target.position).normalize(); uS.kraft.value = 0.16 * (1 - n) * weich(0.95, 0.45, uS.L.value.y);
      if (o.himmelIstNebel) scene.background = f;
    },
  };
  const _c = new THREE.Color(), _d = new THREE.Color();
  api.neu(dok); return api;
}
