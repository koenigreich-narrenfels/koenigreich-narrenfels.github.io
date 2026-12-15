// Low-poly static bake (PLAN-LOWPOLY phase 3): every static mesh becomes vertex-coloured, flat-shaded geometry and is merged
// per material CLASS (not per material), so a whole town costs a handful of draw calls.
// Textured materials without an emissive map (cobbles, deck plates, roof tiles, awnings) are flattened to their mean colour.
// Meshes with an array material, an emissive map (text signs), userData.keepMat or a material in `keepMats` keep their material
// and are merged per material only (animated lamps, signs).
import * as THREE from 'three';

export function makeBaker({ GLOWS = [], keepMats = new Set() } = {}) {
  const _m4 = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _v = new THREE.Vector3(), _inv = new THREE.Matrix4();
  const glowSet = new Set(GLOWS), classMats = new Map(), texAvg = new Map();
  const texColor = t => {
    if (!texAvg.has(t)) {
      const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      try { x.drawImage(t.image, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; texAvg.set(t, new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace)); }
      catch { texAvg.set(t, new THREE.Color(0xffffff)); }
    }
    return texAvg.get(t);
  };
  const keeps = m => Array.isArray(m) || m.emissiveMap || m.userData.keepMat || keepMats.has(m) || m.isShaderMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial;
  // class of a material: shared uber material + how its colours go into the vertices
  function classOf(m) {
    const em = m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.001 && m.emissiveIntensity > 0, dn = em && glowSet.has(m);
    const nb = !!(m.defines && 'NO_BEND' in m.defines), op = m.transparent ? (m.opacity < 0.3 ? 0.22 : +m.opacity.toFixed(1)) : 1;   // glass opacities 0.18-0.25 share one class
    const key = [m.roughness.toFixed(1), m.metalness.toFixed(1), m.side, op, m.depthWrite ? 1 : 0, em ? (dn ? 'D' : 'F') : '-', nb ? 'NB' : ''].join('|');
    let u = classMats.get(key);
    if (!u) {
      u = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: m.roughness, metalness: m.metalness, side: m.side, transparent: op < 1, opacity: op, depthWrite: m.depthWrite });
      if (nb) u.defines = { NO_BEND: '' };
      if (em) {
        u.emissive.setRGB(1, 1, 1); u.emissiveIntensity = dn ? 1.6 : 1;   // 'D' (day/night lamps): page.dayNight() drives emissiveIntensity through GLOWS
        u.onBeforeCompile = s => {
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aEm; varying vec3 vEm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEm = aEm;');
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEm;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vEm;');
        };
        u.customProgramCacheKey = () => 'uberEm';
        if (dn) GLOWS.push(u);
      }
      u.userData.uber = true; classMats.set(key, u);
    }
    const col = new THREE.Color().copy(m.color); if (m.map) col.multiply(texColor(m.map));
    return { u, key, col, em: em ? (dn ? m.emissive : new THREE.Color().copy(m.emissive).multiplyScalar(m.emissiveIntensity)) : null };
  }
  const mergeable = c => c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && !c.children.length && c.visible && c.layers.mask === 1 && !Array.isArray(c.material) && !c.material.vertexColors && !c.userData.noMerge;
  // merges `list` (meshes) into new meshes in the space of `inv` (inverse world matrix of the parent that will own them)
  function mergeList(list, inv) {
    const buckets = new Map();
    if (globalThis.__bakeStats) for (const c of list) { const g = c.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3, k = g.type + '|' + g.parameters?.radius + '|' + (g.parameters?.widthSegments ?? g.parameters?.radialSegments ?? '') ; globalThis.__bakeStats[k] = (globalThis.__bakeStats[k] || 0) + t; }
    for (const c of list) {
      const m = c.material, k = keeps(m) ? `u|${Array.isArray(m) ? m[0].uuid : m.uuid}|${c.castShadow}|${c.receiveShadow}` : null;
      let cl = null, key = k; if (!k) { cl = classOf(m); key = `c|${cl.key}|${c.castShadow}`; /* receiveShadow is always on for opaque classes: one mesh less per combination */ }
      if (!buckets.has(key)) buckets.set(key, { list: [], cl, keep: !!k });
      buckets.get(key).list.push({ c, cl });
    }
    const out = [];
    for (const b of buckets.values()) {
      const parts = b.list; let n = 0;
      const geos = parts.map(({ c }) => { const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry; n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = b.keep ? new Float32Array(n * 2) : null, col = b.keep ? null : new Float32Array(n * 3), aem = b.cl?.em ? new Float32Array(n * 3) : null;
      let off = 0;
      parts.forEach(({ c, cl }, i) => {
        const g = geos[i], p = g.attributes.position, nr = g.attributes.normal, u = g.attributes.uv;
        _m4.multiplyMatrices(inv, c.matrixWorld); _nm.getNormalMatrix(_m4);
        for (let j = 0; j < p.count; j++, off++) {
          _v.fromBufferAttribute(p, j).applyMatrix4(_m4); pos[off * 3] = _v.x; pos[off * 3 + 1] = _v.y; pos[off * 3 + 2] = _v.z;
          if (nr) { _v.fromBufferAttribute(nr, j).applyMatrix3(_nm).normalize(); nor[off * 3] = _v.x; nor[off * 3 + 1] = _v.y; nor[off * 3 + 2] = _v.z; }
          if (uv && u) { uv[off * 2] = u.getX(j); uv[off * 2 + 1] = u.getY(j); }
          if (col) { col[off * 3] = cl.col.r; col[off * 3 + 1] = cl.col.g; col[off * 3 + 2] = cl.col.b; }
          if (aem) { aem[off * 3] = cl.em.r; aem[off * 3 + 1] = cl.em.g; aem[off * 3 + 2] = cl.em.b; }
        }
        if (g !== c.geometry) g.dispose();
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (aem) geo.setAttribute('aEm', new THREE.BufferAttribute(aem, 3));
      geo.computeBoundingSphere();
      const first = parts[0].c, mesh = new THREE.Mesh(geo, b.keep ? first.material : b.cl.u);
      mesh.castShadow = first.castShadow; mesh.receiveShadow = b.keep ? first.receiveShadow : !b.cl.u.transparent; mesh.userData.merged = true; mesh.matrixAutoUpdate = true;
      out.push(mesh);
    }
    return out;
  }
  // second level: concatenates meshes that mergeList/mergeStatic already produced (vertex-coloured, uber materials) into one mesh per material
  function concatBaked(list, inv) {
    const buckets = new Map();
    for (const c of list) { const k = `${c.material.uuid}|${c.castShadow}|${c.receiveShadow}`; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(c); }
    const out = [];
    for (const l of buckets.values()) {
      let n = 0; for (const c of l) n += c.geometry.attributes.position.count;
      const names = Object.keys(l[0].geometry.attributes), arr = {}; for (const a of names) arr[a] = new Float32Array(n * l[0].geometry.attributes[a].itemSize);
      let off = 0;
      for (const c of l) {
        const g = c.geometry, p = g.attributes.position; _m4.multiplyMatrices(inv, c.matrixWorld); _nm.getNormalMatrix(_m4);
        for (const a of names) { const at = g.attributes[a]; if (a === 'position' || a === 'normal') { for (let j = 0; j < at.count; j++) { _v.fromBufferAttribute(at, j); (a === 'position' ? _v.applyMatrix4(_m4) : _v.applyMatrix3(_nm).normalize()); arr[a][(off + j) * 3] = _v.x; arr[a][(off + j) * 3 + 1] = _v.y; arr[a][(off + j) * 3 + 2] = _v.z; } } else arr[a].set(at.array, off * at.itemSize); }
        off += p.count;
      }
      const geo = new THREE.BufferGeometry(); for (const a of names) geo.setAttribute(a, new THREE.BufferAttribute(arr[a], l[0].geometry.attributes[a].itemSize)); geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, l[0].material); mesh.castShadow = l[0].castShadow; mesh.receiveShadow = l[0].receiveShadow; mesh.userData.merged = true; out.push(mesh);
    }
    return out;
  }
  // bakes the static leaf meshes under `root`; skip(o) keeps an object and its subtree as they are
  function mergeStatic(root, skip = () => false) {
    root.updateMatrixWorld(true); _inv.copy(root.matrixWorld).invert();
    const list = [];
    (function walk(o) { for (const c of o.children) { if (skip(c)) continue; if (mergeable(c)) list.push(c); else if (c.visible) walk(c); } })(root);
    if (!list.length) return root;
    const inv = _inv.clone(), byKey = new Map();
    for (const m of mergeList(list, inv)) root.add(m);
    for (const c of list) c.parent.remove(c);
    return root;
  }
  return { mergeStatic, mergeList, concatBaked, mergeable, classOf };
}
