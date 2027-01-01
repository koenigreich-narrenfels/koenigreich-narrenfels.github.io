// Anime editing kit for Modergrund films (style test, owner 2027-01-01). Draws on a 2D canvas over a finished 3D picture.
// Every function is a pure function of its arguments, so any frame can be drawn in any order.
// Rules: an impact frame stands 3 to 4 frames and there are at most 3 bright changes in any second (pruefeBlitze).
// The colours are dark violet and pale gold, never red or pure white. Nothing covers the subtitle zone (SICHER) or a face that speaks.
export const TINTE = '#1a0c38', GOLD = '#ffe7a8', VIOLETT = '#8a3ff0', SICHER = [1330, 1620];
const klemm = (a, b = 0, c = 1) => Math.min(c, Math.max(b, a)), TAU = Math.PI * 2;
export const weich = p => { p = klemm(p); return p * p * (3 - 2 * p); }, hart = p => 1 - (1 - klemm(p)) ** 4, feder = p => { p = klemm(p); return 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; };
const zufall = s => { s = (s * 7919 + 13) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const takt12 = t => Math.floor(t * 12 + 1e-6) / 12;   // drawn "on twos" look: lines change 12 times a second, the 3D picture keeps 30

const neu = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
export const halte = quelle => { const c = neu(quelle.width, quelle.height); c.getContext('2d').drawImage(quelle, 0, 0); return c; };   // freeze frame
const voll = (x, f) => { x.save(); f(x.canvas.width, x.canvas.height); x.restore(); };

// Radial focus lines towards (cx, cy). innen = free radius around the face, staerke 0..1
export function strahlen(x, { cx = 540, cy = 800, innen = 430, staerke = 1, farbe = TINTE, seed = 1, n = 110 } = {}) {
  voll(x, (W, H) => { const r = zufall(seed), R = Math.hypot(W, H); x.fillStyle = farbe; x.beginPath(); for (let i = 0; i < n; i++) { const a = (i + r() * .8) / n * TAU, b = (.004 + r() * .016) * staerke, d = innen * (1 + r() * .7) / Math.max(.25, staerke); x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); x.lineTo(cx + Math.cos(a - b) * R, cy + Math.sin(a - b) * R); x.lineTo(cx + Math.cos(a + b) * R, cy + Math.sin(a + b) * R); } x.fill(); });
}
// Parallel speed lines in the direction winkel, leaving a free band of +-frei pixels around the middle
export function tempo(x, { winkel = 0, staerke = 1, farbe = GOLD, seed = 1, n = 70, frei = 260, mitte = [540, 800] } = {}) {
  voll(x, (W, H) => { const r = zufall(seed), R = Math.hypot(W, H); x.translate(...mitte); x.rotate(winkel); x.fillStyle = farbe; for (let i = 0; i < n; i++) { const s = r() < .5 ? -1 : 1, y = s * (frei + r() ** 1.3 * R * .6), l = R * (.25 + r() * .6) * staerke, u = (r() - .5) * R * 1.6, d = 2 + r() * 9 * staerke; x.globalAlpha = .35 + r() * .6; x.beginPath(); x.moveTo(u - l / 2, y); x.lineTo(u, y - d / 2); x.lineTo(u + l / 2, y); x.lineTo(u, y + d / 2); x.fill(); } });
}
// Impact frame: the picture itself in two colours. umgekehrt swaps dark and light. Show it for 3 to 4 frames.
export function einschlag(x, quelle, { umgekehrt = false, cx = 540, cy = 800, seed = 1, schwelle = 1, linien = true } = {}) {
  voll(x, (W, H) => {
    const c = neu(W, H), y = c.getContext('2d'); y.filter = `grayscale(1) brightness(${schwelle}) contrast(14)${umgekehrt ? ' invert(1)' : ''}`; y.drawImage(quelle, 0, 0, W, H); y.filter = 'none';
    if (linien) strahlen(y, { cx, cy, innen: 520, seed, farbe: umgekehrt ? '#fff' : '#000' });
    y.globalCompositeOperation = 'multiply'; y.fillStyle = GOLD; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'lighten'; y.fillStyle = TINTE; y.fillRect(0, 0, W, H); x.drawImage(c, 0, 0); });
}
// Whip cut from picture a to picture b, p 0..1 (5 to 7 frames). Both pictures are smeared in the direction winkel; the cut is at p = .5
export function wisch(x, a, b, p, { winkel = 0, weg = 1500 } = {}) {
  voll(x, (W, H) => { const q = p < .5 ? a : b, v = p < .5 ? weich(p * 2) : 1 - hart(p * 2 - 1), s = (p < .5 ? -1 : 1) * v * weg * .5, l = weg * .42 * v, n = 18, cx = Math.cos(winkel), cy = Math.sin(winkel); x.fillStyle = TINTE; x.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const o = s + (i / (n - 1) - .5) * l; x.globalAlpha = 1 / (i + 1); const g = 1 + .55 * v; x.drawImage(q, W / 2 - W * g / 2 + cx * o, H / 2 - H * g / 2 + cy * o, W * g, H * g); } });
}
// Smear along the movement of one picture: staerke in pixels
export const schliere = (x, quelle, staerke, winkel = 0, n = 10) => voll(x, (W, H) => { for (let i = 0; i < n; i++) { const o = (i / (n - 1) - .5) * staerke; x.globalAlpha = 1 / (i + 1); x.drawImage(quelle, Math.cos(winkel) * o, Math.sin(winkel) * o, W, H); } });
// Diagonal split screen. bilder = [canvas, ...] from top to bottom, auf = [0..1, ...] how far each panel has slid in, mitte = [[x, y, zoom], ...] what each panel shows
export function panele(x, bilder, { auf = [], mitte = [], schraeg = 150, rand = 16, unten = x.canvas.height } = {}) {
  voll(x, (W) => { const n = bilder.length, h = unten / n; x.fillStyle = TINTE; x.fillRect(0, 0, W, x.canvas.height);
    bilder.forEach((b, i) => { const p = hart(auf[i] ?? 1); if (p <= 0) return; const s = (i % 2 ? 1 : -1) * (1 - p) * W * 1.1, o = i ? h * i : -schraeg, u = i < n - 1 ? h * (i + 1) : x.canvas.height + schraeg, [mx, my, z] = mitte[i] ?? [W / 2, b.height / 2, 1];
      x.save(); x.translate(s, 0); x.beginPath(); x.moveTo(-20, o + schraeg / 2); x.lineTo(W + 20, o - schraeg / 2); x.lineTo(W + 20, u - schraeg / 2); x.lineTo(-20, u + schraeg / 2); x.closePath(); x.save(); x.clip(); x.drawImage(b, W / 2 - mx * z, (Math.max(o, 0) + Math.min(u, unten)) / 2 - my * z, b.width * z, b.height * z); x.restore(); x.lineWidth = rand; x.strokeStyle = GOLD; x.stroke(); x.restore(); }); });
}
// Name card over a freeze frame: the picture goes violet, a slanted band shoots in with the name. y = upper edge of the band, keep it off the face
export function namenskarte(x, bild, name, zeile, p, { y = 1040, zoom = 1.06 } = {}) {
  voll(x, (W, H) => { const e = hart(p / .25), z = 1 + (zoom - 1) * weich(p); x.drawImage(bild, W / 2 - W * z / 2, H * .42 - H * .42 * z, W * z, H * z); x.globalCompositeOperation = 'soft-light'; x.fillStyle = VIOLETT; x.globalAlpha = .55 * e; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.translate(W / 2 + (1 - e) * -W * 1.2 + p * 14, y + 110); x.rotate(-.09); x.fillStyle = GOLD; x.fillRect(-W, -116, W * 2, 232); x.fillStyle = TINTE; x.fillRect(-W, -100, W * 2, 200); x.textAlign = 'center'; x.fillStyle = GOLD; schrift(x, name, 0, 22, 118, W - 130); x.fillStyle = '#fff'; schrift(x, zeile, 0, 78, 46, W - 180, 700); });
}
export function schrift(x, text, px, py, groesse, breite = 940, gewicht = 900) { x.font = `${gewicht} ${groesse}px Georgia, serif`; const m = x.measureText(text).width; if (m > breite) x.font = `${gewicht} ${Math.floor(groesse * breite / m)}px Georgia, serif`; x.fillText(text, px, py); }
// Eye strip: only a slanted band of the picture around the eyes stays, the rest is ink. augen = [x, y] in the picture, p = how far it is open
export function augenband(x, bild, p, { augen = [540, 800], zoom = 2.2, hoehe = 400, y = 760 } = {}) {
  voll(x, (W, H) => { const h = hoehe * hart(p), z = zoom * (1 + .08 * p); x.fillStyle = TINTE; x.fillRect(0, 0, W, H); if (h < 2) return; x.beginPath(); x.moveTo(0, y - h / 2 + 46); x.lineTo(W, y - h / 2 - 46); x.lineTo(W, y + h / 2 - 46); x.lineTo(0, y + h / 2 + 46); x.closePath(); x.save(); x.clip(); x.drawImage(bild, W / 2 - augen[0] * z, y - augen[1] * z, W * z, H * z); x.restore(); x.lineWidth = 12; x.strokeStyle = GOLD; x.stroke(); });
}
// Camera shake after a hit: [x, y] in pixels, gone after dauer seconds
export const wackeln = (t, staerke = 34, dauer = .5) => { if (t < 0 || t > dauer) return [0, 0]; const a = staerke * (1 - t / dauer) ** 2; return [Math.sin(t * 71) * a, Math.cos(t * 57) * a]; };
// Film clock with holds: halten = [[second in the film, length of the hold], ...]; gives the time inside the scene
export const uhr = (t, halten = []) => { let s = 0; for (const [a, d] of halten) if (t > a) s += Math.min(d, t - a); return t - s; };
// Mean brightness (0..1) per frame in, list of seconds with too many flashes out. A flash is a jump of 10 % up and back down again.
export function pruefeBlitze(hell, fps = 30, maximal = 3) { const w = []; let letzte = hell[0], auf = 0; for (let i = 1; i < hell.length; i++) { const d = hell[i] - letzte, r = Math.sign(d); if (Math.abs(d) >= .1) { if (r !== auf) w.push([i, r]); auf = r; letzte = hell[i]; } else if (r === auf) letzte = hell[i]; } const schlecht = []; for (let i = 0; i < w.length; i++) { const n = w.filter(([f]) => f >= w[i][0] && f < w[i][0] + fps).length; if (n > maximal * 2) schlecht.push(+(w[i][0] / fps).toFixed(2)); } return schlecht; }
