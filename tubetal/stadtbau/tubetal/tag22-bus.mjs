// The bus of EsraVardar-f3z (owner 30.12.: "Gib ihm einen Bus mit den er durch Tubetal fährt"). It drives a closed loop on the town's roads and out
// over the country road round the lake to the airfield. Traffic rules: verkehr.mjs. The driver is not shown a second time on foot.
import { kurve } from '../../welt/netz.mjs';
import { busModell } from './busmodell.mjs';
import { setze, strecke, VERKEHR } from './verkehr.mjs';
const FAHRER = 'EsraVardar-f3z', V = 1.2, ACHSE = 0.5;   // 6 m long at 0.5 units = 1.75 m: a longer one would cut the corners of the 1-unit streets. It keeps to the wide axes: shops reach into x = 20.5 and 27.5
export const ECKEN = [[13.5, 27.5], [41.5, 27.5], [41.5, 13.5], [13.5, 13.5], [13.5, 62.5], [41.5, 62.5], [41.5, 48.5], [13.5, 48.5]];
export const linie = land => land ? [...ECKEN.slice(0, -1), ...kurve(land, 0.6).slice(0, -1)] : ECKEN;   // the country road runs from the last corner back to the first one
export function add({ THREE, gruppe, nameLabel, namen }) {
  const bus = new THREE.Group(), modell = busModell(THREE, { L: 1.71, B: 0.6, achsen: [ACHSE, -ACHSE], fahrer: true }); gruppe.add(bus); bus.add(modell.object);
  const schild = nameLabel(`${FAHRER} · Busfahrer`); schild.position.set(0, 1.25, 0); bus.add(schild);
  const b = VERKEHR.neu({ name: FAHRER, lang: 1.73, breit: 0.64, rang: 3 }); let s = 0, weg = null;
  window.__bus = { ort: b, get strecke() { return weg; } };
  return { update(t, dt) {
    bus.visible = b.an = namen().includes(FAHRER); if (!b.an) return;
    weg ??= strecke(linie(window.__welt?.strassen.find(q => q.art === 'land')?.p));
    const v = VERKEHR.schritt(b, dt, V); s += v * dt; setze(b, weg, s, ACHSE);
    bus.position.set(b.x, 0.064 + 0.004 * Math.sin(t * 17) * v, b.z); bus.rotation.y = Math.atan2(b.dx, b.dz);
    for (const r of modell.raeder) r.rotation.x += v * dt / modell.r;
  } };
}
