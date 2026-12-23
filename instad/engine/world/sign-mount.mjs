// Building signs are part of the building: flat on a free wall area, upright on two short posts on the roof,
// or on two short arms in front of a gable. Nothing of the building may stand in front of the letters.
// A sign is tagged with sign.userData.mount = { front, at, roof } before mergeHouse(grp) and fixed in place there.
//   front: yaw of the building's front (default 0 = local +z, the side of the door)
//   at:    sideways position (along the front) the sign should be near, default centre
//   roof:  true skips the wall and puts the sign on the roof near where the builder placed it
//   full:  keep the best spot even if the map view hides a little of it (no smaller board instead)
//   low:   a yard sign standing on the ground near where the builder placed it (s: a fixed distance in front of the building origin)
// The finished placement is left in sign.userData.mounted = { mode: 'wall' | 'roof' | 'arms', front, feet } for tools/check-signs.mjs.

// Wall: the highest free spot of the wall face (all lengths in building units, u = along the front, y = up).
// face/blocks are { u0, u1, y0, y1 }; a block is anything that sticks out of the wall (window, door, awning ...).
export function freeRect(face, blocks, w, h, scales, at = 0, gap = 0.03) {
  for (const k of scales) {
    const hw = w * k / 2 + gap, hh = h * k / 2 + gap;
    for (let y = face.y1 - hh - 0.02; y >= face.y0 + hh; y -= 0.02) {
      const row = blocks.filter((b) => b.y0 < y + hh && b.y1 > y - hh);
      for (let i = 0; i < 400; i++) for (const d of i ? [i, -i] : [0]) {
        const u = at + d * 0.03;
        if (u - hw < face.u0 || u + hw > face.u1) continue;
        if (!row.some((b) => b.u0 < u + hw && b.u1 > u - hw)) return { u, y, k };
      }
    }
  }
  return null;
}

// Share of the board covered by box-shaped parts, for a viewer in front of it who looks down by the angle whose tangent is `tan`.
// board is { u, y, s, w, h } (centre and size), a part { u0, u1, y0, y1, s0, s1 }; s points to the viewer.
export function coveredBy(board, parts, tan) {
  const { u, y, s, w, h } = board; let sum = 0;
  for (const p of parts) {
    if (p.s1 <= s + 0.02) continue;
    const du = Math.min(p.u1, u + w / 2) - Math.max(p.u0, u - w / 2);
    const dy = Math.min(p.y1 - Math.max(0, p.s0 - s) * tan, y + h / 2) - Math.max(p.y0 - (p.s1 - s) * tan, y - h / 2);
    if (du > 0 && dy > 0) sum += du * dy;
  }
  return sum / (w * h);
}

// Distance to the nearest front face along a ray, null without a hit. Each list entry holds a flat triangle array (9 numbers each).
// Our own loop: three's Raycaster costs about 20 times as much for the many short rays of a town load.
export function rayHit(lists, o, d) {
  let best = Infinity;
  for (const t of lists) for (let i = 0; i < t.length; i += 9) {
    const ax = t[i], ay = t[i + 1], az = t[i + 2], ex = t[i + 3] - ax, ey = t[i + 4] - ay, ez = t[i + 5] - az, fx = t[i + 6] - ax, fy = t[i + 7] - ay, fz = t[i + 8] - az;
    const px = d.y * fz - d.z * fy, py = d.z * fx - d.x * fz, pz = d.x * fy - d.y * fx, det = ex * px + ey * py + ez * pz;
    if (det < 1e-12) continue;   // seen from behind or edge on
    const tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = tx * px + ty * py + tz * pz;
    if (u < 0 || u > det) continue;
    const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = d.x * qx + d.y * qy + d.z * qz;
    if (v < 0 || u + v > det) continue;
    const dist = (fx * qx + fy * qy + fz * qz) / det;
    if (dist >= 0 && dist < best) best = dist;
  }
  return best === Infinity ? null : best;
}

const POST = 0.3, LOOK = [Math.tan(5 * Math.PI / 180), Math.tan(25 * Math.PI / 180)];   // longest post or arm; viewing angles (level, and the opening shot)
const GROUND = 0.25;   // lower surfaces belong to the plot, not to the building
const SCALES = [1, 0.85, 0.7, 0.55];

// Direction from a sign to the map camera (world direction (1, 1, 1)) in building units, for a building turned by `turn`
// about y and a sign front of yaw `front`: [x, y, z], or null when the front faces away from the camera (nothing to read there).
export function mapView(turn, front) {
  const x = Math.cos(turn) - Math.sin(turn), z = Math.sin(turn) + Math.cos(turn);
  return x * Math.sin(front) + z * Math.cos(front) <= 0.05 ? null : [x, 1, z];
}

// turn: the building's yaw in the town, if known; signs on gables then prefer a spot that the map view sees too.
export function mountSigns(grp, THREE, post, turn) {
  const signs = [];
  grp.traverse((o) => { if (o.userData?.mount) signs.push(o); });
  if (!signs.length) return;
  const area = (g) => g.geometry.parameters.width * g.geometry.parameters.height;
  signs.sort((a, b) => area(b) - area(a));   // the building's name first, small extra signs keep clear of it
  const keep = { p: grp.position.clone(), r: grp.rotation.clone(), s: grp.scale.clone() }, u0 = grp.userData;
  grp.position.set(0, 0, 0); grp.rotation.set(0, 0, 0); grp.scale.set(1, 1, 1); grp.updateMatrixWorld(true);
  const skip = new Set([u0.res, u0.label, u0.plane, u0.truck, ...signs]);
  const meshes = [];
  (function walk(o) { for (const c of o.children) { if (skip.has(c) || c.userData?.mount || !c.visible) continue; if (c.isMesh) meshes.push({ m: c, b: new THREE.Box3().setFromObject(c) }); walk(c); } })(grp);
  const cache = new Map(), triangles = new Map(), placed = [], v3 = new THREE.Vector3();
  const flat = ({ m }) => {   // triangles of a part in building units, made when a ray first needs them
    let t = triangles.get(m); if (t) return t;
    const pos = m.geometry.attributes.position, ix = m.geometry.index, n = (ix || pos).count, flip = m.matrixWorld.determinant() < 0;
    t = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) { const j = flip && i % 3 ? i + 3 - 2 * (i % 3) : i; v3.fromBufferAttribute(pos, ix ? ix.getX(j) : j).applyMatrix4(m.matrixWorld).toArray(t, i * 3); }
    triangles.set(m, t); return t;
  };
  const CELL = 0.12, columns = new Map();
  const under = (part, x, z) => {   // the triangles of a part above and below one spot of the plot: domes have hundreds, a spot a handful
    const t = flat(part); if (t.length < 9 * 60) return [t];
    let c = columns.get(part.m);
    if (!c) {
      c = new Map(); columns.set(part.m, c);
      for (let i = 0; i < t.length; i += 9) {
        const x0 = Math.floor(Math.min(t[i], t[i + 3], t[i + 6]) / CELL), x1 = Math.floor(Math.max(t[i], t[i + 3], t[i + 6]) / CELL), z0 = Math.floor(Math.min(t[i + 2], t[i + 5], t[i + 8]) / CELL), z1 = Math.floor(Math.max(t[i + 2], t[i + 5], t[i + 8]) / CELL);
        if ((t[i + 5] - t[i + 2]) * (t[i + 6] - t[i]) - (t[i + 3] - t[i]) * (t[i + 8] - t[i + 2]) <= 0) continue;   // faces down or sideways
        for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const key = a * 1000 + b; if (!c.has(key)) c.set(key, []); c.get(key).push(t.subarray(i, i + 9)); }
      }
    }
    return c.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) ?? [];
  };
  const cast = (from, dir, list) => rayHit(list.map(flat), from, dir);
  // what the map view must see past: the solid parts, and the whole space of the resident in front of the house (it moves)
  const solid = meshes.filter(({ m }) => !(m.material?.transparent || m.material?.opacity < 1)), ray = new THREE.Ray();
  const figure = u0.res && new THREE.Box3().setFromObject(u0.res).expandByScalar(0.05);
  // the bounds of every part in the building frame of one front, computed once per building and front
  const frame = (front) => {
    let f = cache.get(front); if (f) return f;
    const sn = Math.sin(front), cs = Math.cos(front);
    f = meshes.map(({ m, b }) => {
      const us = [], ss = []; for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) { us.push(x * cs - z * sn); ss.push(x * sn + z * cs); }
      const r = { m, u0: Math.min(...us), u1: Math.max(...us), s0: Math.min(...ss), s1: Math.max(...ss), y0: b.min.y, y1: b.max.y };
      const e = m.matrixWorld.elements, square = [0, 4, 8].every((i) => [e[i], e[i + 1], e[i + 2]].filter((v) => Math.abs(v) > 1e-4).length === 1) && Math.abs(e[5]) > 1e-4;
      r.box = square && /Box/.test(m.geometry.type);
      r.exact = r.box || Math.max(r.u1 - r.u0, r.y1 - r.y0, r.s1 - r.s0) < 0.35;   // the bounds stand for the part itself
      r.solid = !(m.material?.transparent || m.material?.opacity < 1);
      r.sign = Array.isArray(m.material) && !!m.material[4]?.emissiveMap;   // a board the builder fixed himself
      return r;
    });
    cache.set(front, f); return f;
  };
  for (const sg of signs) {
    const { front = 0, roof = false, low = false, full = false, s: fixed } = sg.userData.mount, sn = Math.sin(front), cs = Math.cos(front);
    const { width: w, height: h, depth: d } = sg.geometry.parameters;
    const S = (x, z) => x * sn + z * cs, U = (x, z) => x * cs - z * sn;   // building frame: s toward the front, u along it
    const V = (u, y, s) => new THREE.Vector3(u * cs + s * sn, y, s * cs - u * sn);
    const bounds = frame(front), back = V(0, 0, -1), down = new THREE.Vector3(0, -1, 0);
    // the wall: the biggest unrotated box that stands on the ground
    const wall = bounds.filter((b) => b.box && b.y0 < 0.2 && b.y1 - b.y0 > 0.45 && b.u1 - b.u0 > 0.6)
      .sort((a, b) => (b.u1 - b.u0) * (b.y1 - b.y0) - (a.u1 - a.u0) * (a.y1 - a.y0))[0];
    const others = placed.map(({ u, y, s, w, h, front: f }) => {   // boards already fixed, as parts in this frame
      const x = u * Math.cos(f) + s * Math.sin(f), z = s * Math.cos(f) - u * Math.sin(f), c = Math.abs(Math.cos(f - front)), n = Math.abs(Math.sin(f - front));
      const hu = w / 2 * c + 0.03 * n, hs = w / 2 * n + 0.03 * c;
      return { u0: U(x, z) - hu, u1: U(x, z) + hu, s0: S(x, z) - hs, s1: S(x, z) + hs, y0: y - h / 2, y1: y + h / 2 };
    });
    const small = [...bounds.filter((b) => b.solid && b.exact), ...others], large = bounds.filter((b) => b.solid && !b.exact);
    const boards = [...placed.filter((q) => q.front === front), ...bounds.filter((b) => b.sign && b.s1 - b.s0 < 0.1).map((b) => ({ u: (b.u0 + b.u1) / 2, y: (b.y0 + b.y1) / 2, s: b.s1, w: b.u1 - b.u0, h: b.y1 - b.y0 }))];
    const free = (u, y, s, k) => {   // the letters can be read: no part stands in front of the board or pokes through it
      const b = { u, y, s, w: w * k, h: h * k };
      if (small.some((p) => p.u0 < u + b.w / 2 && p.u1 > u - b.w / 2 && p.y0 < y + b.h / 2 && p.y1 > y - b.h / 2 && p.s0 < s + d / 2 && p.s1 > s - d / 2 + 0.004)) return false;
      if (LOOK.some((tan) => coveredBy(b, small, tan) > 0.01)) return false;
      const own = [{ u0: u - b.w / 2, u1: u + b.w / 2, y0: y - b.h / 2, y1: y + b.h / 2, s0: s - d / 2, s1: s + d / 2 }];   // nor does this board hide one already fixed
      if (boards.some((q) => LOOK.some((tan) => coveredBy(q, own, tan) > 0))) return false;
      const near = large.filter((p) => LOOK.some((tan) => coveredBy(b, [p], tan) > 0));
      return !near.length || LOOK.every((tan) => [-0.45, -0.34, -0.22, -0.11, 0, 0.11, 0.22, 0.34, 0.45].every((i) => [-0.4, 0, 0.4].every((j) => {
        const hit = cast(V(u + i * b.w, y + j * b.h, s + d / 2 + 0.005), V(0, tan, 1).normalize(), near); return hit === null || hit > 3; })));
    };
    const place = (u, y, s, k, mode, feet = []) => {   // u/y/s: sign centre as building-frame u, height, s
      sg.position.copy(V(u, y, s)); sg.rotation.set(0, front, 0); sg.scale.set(k, k, 1);
      sg.userData.mounted = { mode, front, feet }; placed.push({ u, y, s, w: w * k, h: h * k, front });
    };
    const bar = (u, y, s, len, along) => {   // a post (len up from the foot) or an arm (len toward the front)
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.035, along ? 0.035 : len, along ? len : 0.035), post);
      p.position.copy(along ? V(u, y, s + len / 2) : V(u, y + len / 2, s)); p.rotation.y = front; p.castShadow = true; grp.add(p);
    };
    const onPosts = ({ u, s, k, bottom, feet }) => { place(u, bottom + h * k / 2, s, k, 'roof', feet); for (const [fu, y, fs] of feet) bar(fu, y, fs, bottom + 0.01 - y); };
    const base = bounds.reduce((m, c) => ((c.u1 - c.u0) * (c.s1 - c.s0) > (m.u1 - m.u0) * (m.s1 - m.s0) ? c : m), bounds[0]);   // biggest block: the plot or the house body
    const o = sg.position, hint = roof || low;   // an explicit roof or yard sign starts where the builder put it
    const at = sg.userData.mount.at ?? (hint ? U(o.x, o.z) : wall ? (wall.u0 + wall.u1) / 2 : (base.u0 + base.u1) / 2);
    if (!hint && wall) {
      const spot = freeRect({ u0: wall.u0 + 0.02, u1: wall.u1 - 0.02, y0: wall.y0, y1: wall.y1 },
        bounds.filter((b) => b !== wall && b.s1 > wall.s1 + 0.004 && b.s0 < wall.s1 + 0.3 && b.y1 > 0.1), w, h, SCALES, at);
      // an awning above hides the board from a camera looking down at 30 degrees: such a sign goes on the roof instead
      const awning = !spot ? null : cast(V(spot.u, spot.y, wall.s1 + 0.03), V(0, 0.58, 1).normalize(), bounds.filter((b) => b.s1 > wall.s1 + 0.03 && b.y1 > spot.y));
      if (spot && !(awning !== null && awning < 1.5) && free(spot.u, spot.y, wall.s1 + 0.02, spot.k)) { place(spot.u, spot.y, wall.s1 + 0.02, spot.k, 'wall'); continue; }
    }
    // roof: first free line from the front of the roof backwards where the surface under the whole board is found
    const heights = new Map(), high = low ? 0.5 : 9, tallest = [...bounds].sort((a, b) => b.y1 - a.y1);
    const height = (u, s) => {   // front faces only: a ray from above hits what faces up
      const key = Math.round(u * 500) * 10000 + Math.round(s * 500); let y = heights.get(key);
      if (y === undefined) {
        const from = V(u, high, s); y = null;
        for (const b of tallest) {
          if (y !== null && b.y1 <= y) break;   // nothing below can be higher
          if (b.u0 > u || b.u1 < u || b.s0 > s || b.s1 < s || b.y0 >= high) continue;
          const far = rayHit(under(b, from.x, from.z), from, down); if (far !== null && (y === null || high - far > y)) y = high - far;
        }
        heights.set(key, y);
      }
      return y;
    };
    const hit = (u, s, min) => {   // the surface under the whole thickness of the board (higher of the two), null when a step or a hole is under it
      const a = height(u, s - 0.02), b = height(u, s + 0.02);
      return a !== null && b !== null && Math.min(a, b) > min && Math.abs(a - b) < 0.12 ? [Math.min(a, b), Math.max(a, b)] : null;
    };
    const roofTop = low ? 0 : hint ? o.y - 0.4 : wall ? wall.y1 : 0.1, span = fixed !== undefined ? 0 : low ? 0.3 : hint ? 0.5 : wall ? 1 : base.s1 - base.s0;
    const sFront = fixed ?? (low ? Math.max(...bounds.map((b) => b.s1)) - 0.12 : hint ? S(o.x, o.z) + 0.05 : wall ? wall.s1 + 0.1 : base.s1);
    let best = null;   // the widest board that fits, on the roof line with the flattest surface under it (posts stay short)
    for (const k of SCALES) if (!best) for (let s = sFront; s > sFront - span - 0.001 && !(best && best.flat <= 0.12); s -= 0.1) {
      const half = w * k / 2, xs = [-half, 0.1 - half, -half / 2, 0, half / 2, half - 0.1, half].map((x) => at + x), hs = [];
      for (const u of xs) { const y = hit(u, s, roofTop - 0.1); if (!y) break; hs.push(y); }
      if (hs.length < xs.length) continue;
      const top = Math.max(...hs.map((y) => y[1])), flat = top - Math.min(...hs.map((y) => y[0]));
      if (!best || (flat <= 0.12 && best.flat > 0.12) || (best.flat > 0.12 && flat < best.flat)) best = { u: at, k, s, flat, bottom: top + 0.07, feet: [1, 5].map((i) => [xs[i], hs[i][0], s]) };   // post feet 0.1 in from the board ends, on the lower side of the slope under them
    }
    const short = (b) => b.feet.every(([, y]) => y >= GROUND && b.bottom - y <= POST);
    if (low && best) {   // a yard sign rises over the fence in front of it, or moves a little beside a parked car
      const { u, bottom, s, k, feet } = best, spot = [0, 0.1, -0.1, 0.2, -0.2].flatMap((du) => [0, 0.05, 0.1, 0.15, 0.2, 0.25].map((lift) => ({ du, lift })))
        .find(({ du, lift }) => feet.every(([fu, y]) => Math.abs((height(fu + du, s) ?? 9) - y) < 0.03) && free(u + du, bottom + lift + h * k / 2, s, k));
      if (spot) Object.assign(best, { u: u + spot.du, bottom: bottom + spot.lift, feet: feet.map(([fu, y]) => [fu + spot.du, y, s]) });
    }
    if (best && (low || (short(best) && free(best.u, best.bottom + h * best.k / 2, best.s, best.k)))) { onPosts(best); continue; }
    if (low) { console.warn('sign without a mount', sg.userData.mount.name); continue; }
    // gables, domes, towers: the board reaches over the sides, its two feet stand closer together on the roof, or two arms hold it in front of the gable
    const carriers = bounds.filter((b) => b.u1 - b.u0 > 0.35 && b.y1 - b.y0 > 0.25);   // walls and roofs, not yard props
    const sMax = Math.max(...carriers.map((b) => b.s1)), sMin = Math.min(...carriers.map((b) => b.s0)), uMin = Math.min(...bounds.map((b) => b.u0)) - 0.1, uMax = Math.max(...bounds.map((b) => b.u1)) + 0.1;
    const top = Math.max(...carriers.map((b) => b.y1)), arms = new Map();
    const face = (u, y) => {   // where the front of the building is behind a point of the board
      const key = Math.round(u * 500) * 10000 + Math.round(y * 500); let s = arms.get(key);
      if (s === undefined) { const far = cast(V(u, y, sMax + 1), back, carriers.filter((b) => b.u0 <= u && b.u1 >= u && b.y0 <= y && b.y1 >= y)); s = far === null ? null : sMax + 1 - far; arms.set(key, s); }
      return s;
    };
    const foot = (u, s) => {   // a post needs even ground under its whole thickness
      const a = hit(u - 0.02, s, GROUND), b = a && hit(u + 0.02, s, GROUND); if (!b) return null;
      const lo = Math.min(a[0], b[0]); return height(u, s) - lo < 0.045 ? [lo, Math.max(a[1], b[1])] : null;
    };
    // large, high up, near the wanted place, and not much wider than the building
    const body = Math.max(...carriers.map((b) => b.u1 - b.u0), 0.5);
    const eye = turn === undefined ? null : mapView(turn, front), eu = eye && U(eye[0], eye[2]), es = eye && S(eye[0], eye[2]), dir = eye && new THREE.Vector3(...eye).normalize();
    const seen = (u, y, s, k) => {   // no part of the building between the letters and the map camera
      if (!eye) return true;
      const bw = w * k, bh = h * k, f = s + d / 2 + 0.005;
      const near = solid.filter(({ b }) => {   // parts whose shadow along the view falls on the board: only these get rays
        let lu = Infinity, hu = -Infinity, ly = Infinity, hy = -Infinity, ahead = false;
        for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) for (const c of [b.min.y, b.max.y]) {
          const t = (S(x, z) - f) / es, pu = U(x, z) - t * eu, py = c - t; ahead ||= t > 0;
          lu = Math.min(lu, pu); hu = Math.max(hu, pu); ly = Math.min(ly, py); hy = Math.max(hy, py);
        }
        return ahead && lu < u + bw / 2 && hu > u - bw / 2 && ly < y + bh / 2 && hy > y - bh / 2;
      });
      if (!near.length && !figure) return true;
      for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) {   // dense: small parts slip between sparse rays
        const o = V(u + i / 16 * bw, y + j / 8 * bh, f);
        ray.set(o, dir); if (figure && ray.intersectsBox(figure)) return false;
        const hit = near.filter((p) => ray.intersectsBox(p.b)); if (hit.length && cast(o, dir, hit) !== null) return false;
      }
      return true;
    };
    const search = (ok) => {   // the best gable spot whose letters pass `ok`
      let pick = null; const score = (u, y, k) => k + 0.4 * y - 0.5 * Math.abs(u - at) - Math.max(0, w * k - body) ** 2;
      const spots = SCALES.flatMap((k) => [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0.4, -0.4].map((du) => ({ k, u: at + du, half: w * k / 2, limit: score(at + du, top + POST + h * k / 2, k) })))
        .filter(({ u, half }) => u - half >= uMin && u + half <= uMax).sort((a, b) => b.limit - a.limit);
      for (const { k, u, half, limit } of spots) {   // most promising first, until no later one can win
        if (pick && limit <= pick.v) break;
        const found = [], worth = (y) => !pick || score(u, y, k) > pick.v;
        for (const f of [half - 0.1, 0.35, 0.25, 0.15, 0.08]) {
          if (f > half - 0.05) continue;
          for (let s = sMax - 0.05; s > sMin; s -= 0.1) {
            const a = foot(u - f, s), b = a && foot(u + f, s); if (!b || Math.abs(a[0] - b[0]) > 0.15 || !worth(Math.min(a[0], b[0]) + POST + h * k / 2)) continue;
            const tops = [-half, -half / 2, 0, half / 2, half].map((x) => Math.max(height(u + x, s - 0.02) ?? 0, height(u + x, s + 0.02) ?? 0));
            const bottom = Math.max(a[1], b[1], ...tops) + 0.07, c = { u, s, k, bottom, feet: [[u - f, a[0], s], [u + f, b[0], s]] }, y = bottom + h * k / 2;
            if (short(c) && worth(y)) found.push({ v: score(u, y, k), u, y, s, k, posts: c });
          }
          for (let y = top; y > GROUND + 0.2 + h * k / 2 && worth(y); y -= 0.04) {
            const a = face(u - f, y), b = a !== null ? face(u + f, y) : null; if (b === null || Math.abs(a - b) > 0.06) continue;
            const wallS = Math.max(a, b), s = Math.max(wallS, ...bounds.filter((p) => p.s0 < wallS + 0.12 && p.s1 > wallS && p.u0 < u + half && p.u1 > u - half && p.y0 < y + h * k / 2 && p.y1 > y - h * k / 2).map((p) => p.s1)) + d / 2 + 0.01;
            if (s - wallS <= 0.18) found.push({ v: score(u, y, k), u, y, s, k, feet: [[u - f, y, a], [u + f, y, b]] });
          }
        }
        pick = found.sort((a, b) => b.v - a.v).find(({ u, y, s, k }) => ok(u, y, s, k)) ?? pick;
      }
      return pick;
    };
    let pick = search(free);   // a spot the map view hides gives way to the best one it sees, if there is one (`full` keeps the big board there)
    if (pick && !full && !seen(pick.u, pick.y, pick.s, pick.k)) pick = search((u, y, s, k) => free(u, y, s, k) && seen(u, y, s, k)) ?? pick;
    if (pick?.posts) onPosts(pick.posts);
    else if (pick) { const { u, y, s, k, feet } = pick; place(u, y, s, k, 'arms', feet); for (const [fu, fy, fs] of feet) bar(fu, fy, fs - 0.03, s - fs + 0.03, true); }
    else console.warn('sign without a mount', sg.userData.mount.name, wall && [wall.u0, wall.u1, wall.y0, wall.y1, wall.s1].map((v) => +v.toFixed(2)).join(' '));
  }
  grp.position.copy(keep.p); grp.rotation.copy(keep.r); grp.scale.copy(keep.s); grp.updateMatrixWorld(true);
}
