// Northumbria on the Instad live page (owner, 2026-12-24): far out behind sea and dense fog, with everybody who is there in the story.
// Whoever stands in CREW (and Jarl and Olaf) is NOT shown in Instad.
// BACK HOME: when a film shows the return, empty CREW (or take single names out) and set HERRSCHER_WEG = false; thread INS-01.
import { buildStrand } from './models/instad/strand-northumbria.mjs';
import { createLongship } from './models/instad/schiff.mjs';
import { ruler } from './lowpoly/rulers.mjs';
import { companion } from './lowpoly/crew.mjs';
import { baueInsel, inselBox } from './welt/insel.mjs';
import { baueNorthumbria } from './northumbria-bau.mjs';   // wall (Tag 17) and village feast before the monastery (Tag 16)

export const HERRSCHER_WEG = true;
export const ORT = { x: -100, z: 32 };                        // shoreline in the west; the town map starts at x = 0. The beach looks east, towards Instad
export const INSELBOX = inselBox(ORT.x, ORT.z, -1);
export const NEBELLOCH = { x: ORT.x - 9, z: ORT.z, r: 18 };   // round clearing in the page's fog
// name -> [x inland, z along the shore, heading in degrees (0 = +z)], all local, the whole beach is turned by 180 degrees; sea at x < 0, monastery door at (15.6, 0), shipyard at (4.6, 8.2)
export const CREW = {
  'tanjuro.42': [11.2, 1.9, 235], pirminchaos111: [1.4, -5.2, 80], 'lulu.a.110': [9.4, -2.6, 60], anton_chm: [6.6, 4.4, 20],
  '061_ette.k': [13.4, 2.6, 90], deryatuerk14: [8.4, -3.6, 30], justus_dmb: [10.4, 3.2, 150], deite1911: [12.9, -2.3, 100],
  koopmannpaul: [5.2, -2.4, 70], stevo_v70: [7.6, 3.6, 330], marcbrnk: [2.6, -1.2, 270], kidkoex_fotografie_: [6.2, -1.2, 250],
  josen_tula_37: [9.6, -4.4, 0], kimfri6: [13.6, -3.4, 60], noe_meyer_123: [5.4, 5.0, 340], mika__ohl: [3.4, 2.2, 200],
};
const rad = g => g * Math.PI / 180;
export const platz = name => { const p = CREW[name.toLowerCase()]; return p && { x: ORT.x - p[0], y: 0, z: ORT.z - p[1], angle: rad(p[2] + 180), moving: false, activity: 'In Northumbria' }; };

export function northumbria({ THREE, scene, faceMat, nameLabel, scale, welt, ...o }) {
  const strand = buildStrand(scene, { x: ORT.x, y: 0, z: ORT.z }), { root } = strand;
  root.rotation.y = Math.PI;
  const ns = new THREE.Group(); ns.position.set(ORT.x, 0, ORT.z); ns.rotation.y = Math.PI; scene.add(ns);   // same frame as the strand: local x inland, z along the shore
  const bau = baueNorthumbria(THREE, ns);
  const ship = createLongship(scene, { scale: 0.63 }).group; ship.position.set(ORT.x + 2.15, -0.1, ORT.z + 7.15); ship.rotation.y = rad(255); ship.visible = true; ship.name = 'langschiff';
  const gruppen = ['kloster', 'werft'].map(n => root.getObjectByName(n)).concat(['palisade', 'dorffest'].map(n => ns.getObjectByName(n)), ship);   // what the owner may move here
  const insel = welt && baueInsel({ THREE, scene, ...o, farben: welt.farben, stufe: welt.stufe, strand: root, x: ORT.x, z: ORT.z, richtung: -1, gruppen: () => gruppen });   // ground, water, trees, mist and the small England in the look of the towns
  if (insel) welt.insel = insel;   // a film camera here calls welt.insel.spiegeln(camera)
  // the page has its own sea and fog: the beach's own far land, haze and wisps stay off, and so does its lamp (a light costs every material)
  for (const m of [].concat(strand.fern, strand.nebel, root.getObjectByName('meer'))) m.visible = false;
  const lampen = []; root.traverse(o => { if (o.isLight) lampen.push(o); }); strand.tuerAuf(1); for (const l of lampen) l.removeFromParent();
  const stell = (f, x, z, grad, text, farbe, h) => { const g = new THREE.Group(); g.add(f.root); g.scale.setScalar(scale); g.position.set(ORT.x - x, 0, ORT.z - z); g.rotation.y = rad(grad + 180);
    const l = nameLabel(text, farbe); l.position.y = h; g.add(l); scene.add(g); return f; };
  const jarl = HERRSCHER_WEG && stell(ruler(THREE, 'jarl', faceMat), 12.3, 0.2, 270, 'Jarl Brüllbart', '#b3262a', 1.05);
  const olaf = HERRSCHER_WEG && stell(companion(THREE, 'olaf'), 11.4, -1.1, 300, 'Knecht Olaf', '#e07b1f', 0.85);
  const orte = (insel?.ORTE ?? []).map(q => { const l = nameLabel(q.name, '#1f3f5c'); l.scale.multiplyScalar(1.6); l.position.set(insel.um.x + q.x, insel.hoehe(q.x, q.z) + 4.4, insel.um.z + q.z); l.visible = false; scene.add(l); return { ...q, l }; });   // names of the places in the small England, shown once the mist is gone
  const tafel = nameLabel('NORTHUMBRIA', '#1f3f5c'); tafel.scale.multiplyScalar(2.2); tafel.position.set(ORT.x - 16.5, 7.4, ORT.z); scene.add(tafel);
  // fires on the beach: flame and a soft additive glow instead of real lamps (each lamp would cost every material of the page)
  const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,190,110,.9)'); gr.addColorStop(0.5, 'rgba(255,140,60,.35)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c), feuer = [[10.9, 0.6], [8.2, -1.2], [5.6, 3.4], [2.9, -3.2], [12.9, 3.9], [13.3, -4.1]].map(([x, z], i) => {
    const f = new THREE.Group(); f.position.set(ORT.x - x, 0, ORT.z - z); scene.add(f);
    for (const a of [0, 1, 2]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 5), new THREE.MeshStandardMaterial({ color: 0x5a3a22 })); h.rotation.set(Math.PI / 2 - 0.25, a * 1.05, 0, 'YXZ'); h.position.y = 0.07; f.add(h); }
    const flamme = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), new THREE.MeshBasicMaterial({ color: 0xff9a2e })); flamme.position.y = 0.28; f.add(flamme);
    const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true })); schein.scale.setScalar(5); schein.position.y = 0.3; f.add(schein);
    return { flamme, schein, i };
  });
  for (const { schein } of feuer) schein.isLine = true;   // GTAOPass leaves lines out: the glow must not cast square shade
  return { insel, jarl: jarl && jarl.root, olaf: olaf && olaf.root, update(t, nacht = 0, nah = true) {
    for (const { flamme, schein, i } of feuer) { const k = 1 + 0.12 * Math.sin(t * 9 + i * 2); flamme.scale.set(1, k, 1); schein.material.opacity = (0.05 + 0.17 * nacht) * (0.92 + 0.08 * k); }
    strand.update(t); bau.update(t); if (insel && (insel.grp.visible = nah)) { insel.update(t, nacht); for (const q of orte) q.l.visible = insel.landOffen(q.x, q.z); }
    if (jarl) { jarl.pose?.(true); jarl.head.rotation.y = 0.35 * Math.sin(t * 0.5); olaf.head.rotation.y = 0.3 * Math.sin(t * 0.7 + 1); olaf.arms[1].rotation.x = -0.25 + 0.15 * Math.sin(t * 1.3); }
  } };
}
