// The small England behind the landing beach of Northumbria (Viking age, about the year 870). Pure data and shapes, no three.js (test: england.test.mjs).
// Coordinates = the live orientation: x grows to the east, z to the south; the landing beach lies in the north-east, its shoreline at x = SEE, the monastery row at z = MITTE.
export const N = 96, ZE = 144, SEE = 80, MITTE = 36;
const strandLinie = q => Math.sin(q * 0.31) * 0.9 + Math.sin(q * 0.83 + 1) * 0.4;   // the coast of models/instad/strand-northumbria.mjs: figures and ships stand there, never change it

// Outline of the land, clockwise from the Scottish border. In the north and in the west (Wales) the land runs on into the mist.
const KUESTE = [[30, -40], [77, -40], [77, 10], [79, 20], [80, 36], [79, 50], [77, 57], [66, 61.5], [66, 63], [78, 66], [83, 72], [79, 79], [71, 82], [72, 85], [82, 86], [90, 92], [89, 99], [82, 104], [70, 106], [70, 107.6], [82, 109], [90, 113], [89, 120], [80, 123.5], [66, 125], [52, 126], [38, 125], [27, 129], [17, 133], [6, 136], [5, 131], [15, 123], [25, 116], [34, 108.5], [32, 105], [20, 106], [-40, 106], [-40, 58], [24, 58], [35, 55], [37, 49], [33, 40], [25, 33], [24, 24], [30, 17]];
const FLUESSE = [   // [half width, points]: Ouse to the Humber, Thames, Severn, Tyne
  [0.75, [[55, 30], [56.5, 38], [55, 45], [57.5, 52], [62, 58], [67, 62.2]]], [0.95, [[33, 98], [42, 100.5], [49, 99.5], [55, 103], [61, 104.5], [71, 106.8]]], [0.8, [[27, 70], [30, 78], [27.5, 87], [29.5, 96], [33, 106.6]]]];
const SEEN = [[36, 27, 2.6], [39.5, 31, 1.8]];   // Lake District
const abLinie = (x, z, p) => { let m = 1e9; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], u = p[i][0] - a, v = p[i][1] - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)); } return m; };
const RING = [...KUESTE, KUESTE[0]], M = 28, B = N + 2 * M + 1, raster = new Float32Array(B * (ZE + 2 * M + 1));
function roh(x, z) {   // signed distance to the coast, > 0 on land
  let innen = false; for (let i = 1; i < RING.length; i++) { const [a, b] = RING[i - 1], [c, d] = RING[i]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) innen = !innen; }
  return (innen ? 1 : -1) * abLinie(x, z, RING) + Math.sin(x * 0.55 + z * 0.23) * 0.45 + Math.sin(z * 0.71 - x * 0.19 + 2) * 0.35; }
for (let j = 0; j <= ZE + 2 * M; j++) for (let i = 0; i < B; i++) raster[j * B + i] = roh(i - M, j - M);
const stufe = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export function kueste(x, z) {   // > 0: land, distance to the sea
  const u = Math.min(B - 1.001, Math.max(0, x + M)), v = Math.min(ZE + 2 * M - 0.001, Math.max(0, z + M)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (p, q) => raster[(j + q) * B + i + p];
  const land = (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b, q = MITTE - z, nah = (1 - stufe(16, 20, Math.abs(q))) * stufe(58, 64, x);
  return nah ? land * (1 - nah) + (SEE - x - strandLinie(q)) * nah : land; }
export const fluss = (x, z) => { let m = 1e9; for (const [b, p] of FLUESSE) m = Math.min(m, abLinie(x, z, p) - b); for (const [a, b, r] of SEEN) m = Math.min(m, Math.hypot(x - a, (z - b) * 1.25) - r); return m; };
export const nass = (x, z) => kueste(x, z) < 0 || fluss(x, z) < 0;
const berg = (x, z, a, b, rx, rz, h) => h * Math.exp(-(((x - a) / rx) ** 2) - ((z - b) / rz) ** 2);
export function hoehe(x, z) { const k = kueste(x, z), strand = x > 55 && x < 80 && Math.abs(z - MITTE) < 13 ? 0 : 1;   // flat, exactly as the films know it
  const h = 0.35 * (1 + Math.sin(x * 0.23 + 1) * Math.cos(z * 0.19)) + berg(x, z, 45, 30, 5, 17, 1.7) + berg(x, z, 44, 55, 4, 9, 1.2) + berg(x, z, 31, 22, 5, 6, 1.6) + berg(x, z, 12, 80, 9, 18, 2.3) + berg(x, z, 60, 8, 14, 5, 1.6) + berg(x, z, 47, 109, 8, 2.5, 0.9) + berg(x, z, 18, 126, 7, 3, 1.0);
  return strand * h * stufe(1, 6, k) * stufe(0.3, 3.5, fluss(x, z)); }

export const STRASSEN = [
  { p: [[78.5, 35.7], [75, 36.5], [71, 35.6], [69, 36], [65.4, 36]], b: 0.9, art: 'weg' }, { p: [[75, 36.5], [74.4, 33.5], [75.2, 30.6]], b: 0.7, art: 'weg' },   // beach to monastery and shipyard, as in the films
  { p: [[69, 36], [69, 40.5], [68.6, 43.4], [65.5, 46.4], [60, 48.6], [53.5, 48.6]], b: 0.9, art: 'strasse' },                                            // land gate to Jorvik
  { p: [[53.5, 48.6], [51.6, 40], [51.8, 30], [53.4, 21], [57, 13.6], [63, 13.8], [66.6, 17], [71.6, 18.4]], b: 0.8, art: 'weg' }, { p: [[57, 13.6], [51, 12.4], [44, 12.2], [36, 14], [32.5, 14.5]], b: 0.7, art: 'weg' },   // to Bamburgh, along Hadrian's wall
  { p: [[53.5, 48.6], [54.4, 56], [57, 65], [58, 74], [57, 84], [59, 93], [62, 99.5]], b: 1, art: 'strasse' },                                             // Jorvik to Lundenburh
  { p: [[62, 99.5], [62, 105], [62, 110], [66, 113], [74, 114], [80, 115], [85.5, 117.4]], b: 1, art: 'strasse' }, { p: [[62, 110], [56, 114], [49, 117], [42, 117.5]], b: 1, art: 'strasse' },
  { p: [[42, 117.5], [38, 113.6], [33, 114.4], [27.6, 118.6], [21, 125.4], [14, 131.4]], b: 0.8, art: 'weg' }, { p: [[42, 117.5], [44, 108], [43, 103], [41, 95], [42, 85], [44, 76], [50, 70], [57, 65]], b: 0.9, art: 'weg' },
  { p: [[44, 76], [38, 70], [33.5, 66], [31, 63]], b: 0.8, art: 'weg' }, { p: [[42, 85], [36, 84], [32, 82]], b: 0.7, art: 'weg' }, { p: [[59, 93], [68, 92], [76, 92], [84, 93]], b: 0.9, art: 'weg' }, { p: [[58, 74], [66, 74], [75, 72.5]], b: 0.8, art: 'weg' }, { p: [[52.2, 43], [47, 42], [40, 38.8], [34.4, 36]], b: 0.7, art: 'weg' }];

// [id of the building, x, z, turn in degrees (0 = front to the south)]; the key in the owner's document is id + number
const S = 180, W = 270, O = 90;
const LISTE = [
  // the north: Hadrian's wall, Bamburgh, the lakes
  ...[[37, 9.2], [49.2, 9.2], [56.8, 9.2], [68.4, 9.4]].map(([x, z]) => ['hadrianswall', x, z, 0]), ['meilenkastell', 43, 9.2, 0], ['meilenkastell', 62.6, 9.2, 0], ['burg', 72.6, 14.6, 0], ['kate-1', 68.6, 21.4, 340], ['schafpferch', 62.5, 19.5, 20], ['wachturm', 75.6, 22.8, 90], ['kate-3', 34.5, 32.5, 30], ['schafpferch', 40.5, 36, 0], ['werkstein', 58.6, 16.2, 10], ['wegweiser', 54, 24, 0], ['kate-6', 48.6, 22, 60],
  // Jorvik between its walls, on both banks of the Ouse
  ['minster', 62.4, 51.8, 0], ['jorvik-tor', 65.4, 46.5, 48], ['roemermauer', 60.2, 44.2, 6], ['roemermauer', 66.8, 51.4, 82], ['roemerturm', 63.2, 44, 0], ['coppergate', 60.2, 46.3, 0], ['markt', 51.4, 51.6, 0], ['halle', 49.4, 46.4, O], ['kate-2', 47.8, 50.4, 40], ['kate-4', 48.6, 53.8, 100], ['grubenhaus-1', 51.6, 55, 160], ['schmiede', 55.9, 53.6, 270], ['holzbruecke', 56.2, 48.6, O], ['brunnen', 59.6, 50.4, 0], ['wassermuehle', 58.9, 57, 180], ['kate-5', 63.2, 55.4, 200],
  // Mercia and the Danelaw
  ['kathedrale', 62.4, 70.6, 0], ['kate-1', 60.4, 76.2, 200], ['kate-6', 63.6, 76.4, 160], ['kornfeld', 66.6, 77.4, 0], ['kornfeld', 67.6, 70.4, 0], ['thingeiche', 50.4, 63.6, 0], ['wikingerlager', 49, 81, 0], ['halle-klein', 38.4, 76, 40], ['kate-3', 43.4, 72.6, 200], ['obstgarten', 36.8, 80.2, 0], ['gemuesefeld', 40.4, 79.6, 90], ['schafpferch', 48.8, 74.6, 0], ['offas-wall', 23.2, 70, O], ['offas-wall', 23, 77.2, O], ['offas-wall', 23.4, 84.4, O], ['wachturm-blau', 25.4, 73.6, O], ['jorvik-tor', 29.6, 61.6, 30], ['kate-2', 34.2, 62.4, 330], ['saline', 37.4, 66.4, 0], ['wegweiser', 58.6, 63, 40], ['hafen', 80.8, 71.6, O], ['steinkirche', 76.4, 75.6, 0], ['kate-4', 73, 70, 0], ['saline', 71.6, 75, 20],
  // East Anglia
  ['sutton-hoo', 85.6, 96, 0], ['halle-klein', 79.6, 89.4, 0], ['kate-5', 76.2, 89.2, 20], ['kate-1', 75.6, 95.6, 200], ['kornfeld', 71.4, 88.6, 0], ['bienenhof', 80.4, 94.6, 0], ['wegweiser', 60.8, 91, 0], ['kuhweide', 71.6, 95.8, 0],
  // Lundenburh and the Thames
  ['londonbruecke', 62, 104.4, 0], ['kathedrale', 57.4, 96, 0], ['roemermauer', 54.4, 92.2, 0], ['roemermauer', 65.4, 94.2, 0], ['roemerturm', 51.2, 92.2, 0], ['roemerturm', 68.4, 98.2, 0], ['coppergate', 65, 98.2, 0], ['halle', 53.2, 97.4, 0], ['markt', 58.6, 100.6, 0], ['hafen', 66.2, 102.8, 0], ['kate-6', 58.2, 108.6, 180], ['kate-3', 65.4, 109.2, 180], ['schmiede', 58.4, 111, 200], ['kuhweide', 45.4, 96.6, 0], ['kate-2', 38.6, 96, 60], ['holzbruecke', 43.2, 100.4, 0],
  // Wessex, the south coast, Kent
  ['koenigshalle', 45.4, 113, 0], ['dorfkirche', 49.4, 112.4, 0], ['wachturm-blau', 41.4, 121, 0], ['brunnen', 47, 119.4, 0], ['kate-4', 50, 119.6, 190], ['kate-1', 53, 118.6, 170], ['scheune', 54.4, 111.4, 60], ['obstgarten', 57.4, 118.6, 0], ['festwiese', 45, 122, 0], ['weisses-pferd', 49.6, 106.4, 0], ['stonehenge', 34.6, 118.6, 0], ['roemerbad', 36.6, 109.6, 0], ['tor', 27.2, 122.8, 0], ['tintagel', 13.8, 127.4, 0], ['zinnmine', 20.6, 128.6, 0], ['kate-5', 10.4, 133, 200], ['arena', 69.4, 118.6, 0], ['dorfkirche', 77, 112, 0], ['kate-2', 73, 111.4, 0], ['kate-6', 80.4, 118, 190], ['gemuesefeld', 74.4, 117.6, 0], ['bienenhof', 71, 110.4, 180], ['leuchtfeuer', 86.6, 114.6, 0], ['klippen', 84.6, 121.2, 0], ['klippen', 77.4, 123.6, 0], ['schafpferch', 62.4, 119.6, 0], ['wegweiser', 60.3, 109.2, 0]];
// half width and half depth of the larger buildings: ground is levelled and kept free of trees that far
export const MASSE = { hadrianswall: [3.7, 0.4], meilenkastell: [1.2, 1.1], burg: [2.8, 2.2], minster: [1.5, 2.2], kathedrale: [1.4, 2.3], koenigshalle: [1.2, 2.2], halle: [1, 1.8], 'halle-klein': [0.9, 1.3], 'jorvik-tor': [2.4, 0.4], roemermauer: [2.2, 0.5], coppergate: [1.9, 1.1], markt: [1.7, 1.7], wikingerlager: [2.3, 1.9], thingeiche: [1.5, 1.5], stonehenge: [2.4, 2.4], 'weisses-pferd': [2.6, 2.6], tor: [2.4, 2.4], arena: [2.1, 2.1], 'offas-wall': [3.2, 1.2], roemerbad: [1.5, 1.1], 'sutton-hoo': [1.7, 1.4], kornfeld: [1.4, 1.1], gemuesefeld: [1.5, 1.1], schafpferch: [1.3, 1.1], kuhweide: [1.4, 1.1], obstgarten: [1.2, 1], klippen: [3.5, 0.8], londonbruecke: [0.8, 3], holzbruecke: [0.5, 1.5], hafen: [1.5, 1.6], tintagel: [1.9, 1.5], zinnmine: [1.2, 1.2], dorfkirche: [0.9, 1.4], steinkirche: [0.7, 1.3], scheune: [1, 1.3], festwiese: [1.6, 1.6] };
const zahl = new Map();
export const BAUTEN = LISTE.map(([id, x, z, grad]) => { const n = (zahl.get(id) ?? 0) + 1; zahl.set(id, n); return { key: `england:${id}-${n}`, id, x, z, r: grad * Math.PI / 180 }; });
export const ORTE = [['Hadrianswall', 50, 7], ['Bamburgh', 72.8, 14.6], ['Jorvik', 57, 47], ['Lincoln', 62, 72], ['Sherwood', 50.4, 63.6], ['Dänenlager', 49, 81], ['Mercia', 38.4, 76], ['Offas Wall', 23.2, 77], ['Chester', 30, 61.6], ['Ostanglien', 80, 91], ['Lundenburh', 60, 98], ['Oxford', 43, 97], ['Winchester', 46, 115], ['Stonehenge', 34.6, 118.6], ['Bath', 36.6, 109.6], ['Glastonbury', 27.2, 122.8], ['Cornwall', 13.6, 129], ['Canterbury', 76, 112.5], ['Dover', 85.5, 118]];

// woods: dense in Sherwood, in the Weald and the Dean, scattered elsewhere; firs in the north
export function baeume() { let k = 7; const r = () => (k = k * 16807 % 2147483647) / 2147483647, l = []; const dicht = (x, z) => Math.min(1, 0.1 + berg(x, z, 50, 63, 6, 6, 1) + berg(x, z, 67, 114, 7, 3, 0.4) + berg(x, z, 31, 91, 3, 7, 0.8) + berg(x, z, 45, 24, 9, 9, 0.55) + berg(x, z, 12, 78, 9, 20, 0.7) + berg(x, z, 72, 25, 9, 3, 0.35) + berg(x, z, 53, 38, 4, 5, 0.5) + berg(x, z, 86, 88, 5, 4, 0.4) + berg(x, z, 24, 128, 7, 4, 0.35));
  for (let i = 0; i < 11000; i++) { const x = r() * N, z = r() * ZE, w = r(), s = 0.85 + r() * 0.75; if (w > dicht(x, z) || kueste(x, z) < 2 || fluss(x, z) < 0.7 || x > 55.5 && Math.abs(z - MITTE) < 14) continue; l.push({ x, z, s, nadel: r() < (z < 45 ? 0.6 : x < 26 ? 0.4 : 0.08) }); }
  return l; }
