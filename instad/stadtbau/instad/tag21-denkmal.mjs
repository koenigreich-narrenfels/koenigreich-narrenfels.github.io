// Instad Tag 21 (Dhlf1BKB2GV): the monument for the first hundred Vikings on the plaza, same shape as the film
// (films/instad-tag21, teile/3-szenen.js DENKMAL), 0.4 further from the road so nobody walks through it.
export const ORT = [32.8, 34.5];
// The first 100, frozen on 2026-12-31 from the town's register (date of moving in, then the order in the town). The last 7 names moved in together
// with 71 others on 2026-12-30; Instagram gives no follow times, so among those it is the order in which the list was read.
export const ERSTE_100 = Object.freeze([
  'lucas_privat_1900', 'jeremy_zach_langer', 'fbx_742', 'joshhtz999', 'aston.cle', 'm.thormann36', 'noahderaffe32', 'lechboby',
  '061_ette.k', 'punkischockt', 'mr_shotgun84', 'brose.marlon', 'ps_9_44', 'leon_w3r', 'koopmannpaul', 'dry_pirat63',
  'goth_hunter_hb', 'heyyk_hdfsk', 'jan_12.03', 'noe_meyer_123', 'pirminchaos111', 'justus_dmb', 'bmg_flx', 'jerome.klst05',
  'sv.en9920', 'dulo2613', 'jajii1933', 'schubertoliver1', 'itx_emij', 'silli.gschossmann', 'philipbierstedt', 'der_wuschel',
  'lulu.a.110', 'mr_dieckmann', 'domi_weixi', 'j_schneider23', 'maxi._.pau', 'fabio_1900_', 'dustin_hh_prv', 'nicopieringer',
  'andrezirnstein', 'andre160400', 'dr.dk159', '_thomas352', 'fox_the_friendly_gremlin', 'deite1911', 'champ19_17', 'tb1192',
  'thronderviat4817', 'c0nn0r2323', 'prv.r2bx', 'pa5cal3005', 'erik._.bretti', 'kennyheymig96', 'nick_borch_', 'alx_638',
  'niklas_eckold', 'forman.kevin', 'marcbrnk', 'william_c_sc', 'dais.erwieder', 'coopandstella1417', 'sebastian_buhs', 'stevo_v70',
  'anton_chm', 'tanjuro.42', 'mai_tim.prv', 'willgaan', 'markramsperger', 'nix.62719', 'josen_tula_37', 'dah0nk',
  'cardsbasti', 'kimfri6', 'deryatuerk14', '420chrisha', 'zelt210901', 'mika__ohl', 'mag_nus_99', 'ratte7777777',
  'erik_b_wa', 'rempe_95', 'harti_hartmann', 'finnleonpretzl', 'em_wldf', 'ritsc_hard', 'messer_schmitt22', 'mystical_armoured_paint_',
  'dominiknaraj', 'ronniefrick', 'jannik.bckr', 'rescue_allround', 'casioo476', 'jan_andre_ffw', 'leopaluten2001_15', 'ronny_kragh',
  'jannis_kab_', 'fipsiphilipp', 'schober707187', '_erik_ber_',
]);
export function add({ THREE, gruppe, TOWN_Y }) {
  const g = new THREE.Group(); g.name = 'denkmal'; g.position.set(ORT[0], TOWN_Y ?? 0.064, ORT[1]); gruppe.add(g);
  const std = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), gold = std(0xe6b450);
  const m = (geo, mat, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const bx = (sx, sy, sz, mat, x, y, z, rz) => m(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, rz);
  bx(0.95, 0.14, 0.95, std(0x747c86), 0, 0.07, 0); bx(0.72, 0.14, 0.72, std(0x8b929b), 0, 0.21, 0); bx(0.5, 0.42, 0.5, std(0x9aa1aa), 0, 0.49, 0);
  for (const x of [-0.09, 0.09]) bx(0.1, 0.3, 0.12, gold, x, 0.85, 0);
  bx(0.36, 0.34, 0.2, gold, 0, 1.17, 0); m(new THREE.DodecahedronGeometry(0.14), gold, 0, 1.47, 0); m(new THREE.CylinderGeometry(0.15, 0.16, 0.08, 16), gold, 0, 1.56, 0);
  for (const s of [-1, 1]) m(new THREE.ConeGeometry(0.035, 0.2, 8), std(0xffedc4), s * 0.19, 1.64, 0, -s * 0.8);
  bx(0.09, 0.4, 0.09, gold, 0.24, 1.36, 0, -0.5); bx(0.05, 0.55, 0.02, std(0xf2d678), 0.36, 1.78, 0); bx(0.18, 0.04, 0.05, gold, 0.34, 1.52, 0);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const c = cv.getContext('2d');
  c.fillStyle = '#4a0f1f'; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#e6b450'; c.lineWidth = 16; c.strokeRect(8, 8, 496, 304);
  c.fillStyle = '#ffd83a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Arial'; c.fillText('DIE ERSTEN', 256, 105, 470); c.font = '900 150px Arial'; c.fillText('100', 256, 225);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  m(new THREE.PlaneGeometry(0.47, 0.3), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), 0, 0.5, 0.256);
}
