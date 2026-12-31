// node stadtbau/tubetal/tag22-bus.test.mjs : the whole bus stays on road tiles and turns without a jump; walkers end up beside it
import assert from 'node:assert'; import { strecke, ausweichen, SPUR } from './tag22-bus.mjs';
const w = strecke(), T0 = 13, strasse = (x, z) => z < 42 ? (x - T0) % 7 === 0 || (z - T0) % 7 === 0 : z < 48 ? x === T0 : (x - T0) % 7 === 0 || (z - 48) % 7 === 0;
let alt = null; for (let s = 0; s < w.l; s += 0.05) { const [x, z, dx, dz] = w.an(s), px = x - dz * SPUR, pz = z + dx * SPUR; assert(strasse(Math.floor(px), Math.floor(pz)), `off the road at ${px} ${pz}`); if (alt) assert(dx * alt[0] + dz * alt[1] > 0.95, 'jump'); alt = [dx, dz]; }
const b = { x: 0, z: 0, dx: 0, dz: 1 }, q = ausweichen({ x: 0.05, z: 0.3 }, b); assert(Math.abs(q.x) > 0.54); assert.equal(ausweichen({ x: 0, z: 3 }, b).x, 0); console.log('bus: OK', w.l.toFixed(0));
