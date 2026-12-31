// Tubetal Tag 21 (29.12., t5aphntUIMQ): BAHNHOF won the vote (3.000 Taler from the Kasse, owner okay 29.12.), LIVE-50.
// Library model tubetal.bahnhof (models/tubetal/, copy of Filmbibliothek/tubetal) on free grass at the south edge of the town (map edge),
// south of the last road of land 2 (z 62), x 22.3..26.8 z 63.0..65.9 (in scale with the figures since 31.12.), outside the Große Schule lot (index.html SCHULE). Front and track look north to the town.
import { gebaeude } from '../../models/tubetal/gebaeude.mjs';
export const ORT = { x: 24.5, z: 64.4 };
export function add({ THREE, gruppe }) {
  const b = gebaeude.find(i => i.id === 'tubetal.bahnhof').make({ THREE });
  b.object.position.set(ORT.x, 0.045, ORT.z); b.object.rotation.y = Math.PI;
  gruppe.add(b.object);
  return { update: t => b.update(t) };
}
