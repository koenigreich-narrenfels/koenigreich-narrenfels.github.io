// Instad Tag 20 "Alle Wünsche, ein Topf" (Dhii2wqPW5v): Felix belongs to the clan and lies on the jetty, no helmet.
// Same place and turn as the film (films/instad-tag20, teile/3-szenen.js: JP(0, 5.1), yaw HARBOUR.ang + PI). Guard post and sign stay at the east gate.
// Needs HARBOUR from the page ctx (instad.html passes it); without it the block is skipped.
import { createDragon } from '../../models/instad/drache.mjs';
const PI = Math.PI, MM = 0.00085, S = 358;   // same size as Tag 17 to 19
export function steg(H, a, z) { return [H.x + (0.9 + a) * Math.cos(H.ang) + z * Math.sin(H.ang), H.z - (0.9 + a) * Math.sin(H.ang) + z * Math.cos(H.ang)]; }
export function add({ THREE, gruppe, TOWN_Y, HARBOUR }) {
  if (!HARBOUR) return;
  const [x, z] = steg(HARBOUR, 0, 5.1), root = new THREE.Group();
  root.scale.setScalar(MM); root.position.set(x, TOWN_Y ?? 0.064, z); root.rotation.y = HARBOUR.ang + PI; gruppe.add(root);
  const d = createDragon(root, 'instad', { scale: S }), lampen = []; root.traverse(o => o.isLight && lampen.push(o)); lampen.forEach(l => l.removeFromParent());
  return { update: t => d.update(t, 0) };
}
