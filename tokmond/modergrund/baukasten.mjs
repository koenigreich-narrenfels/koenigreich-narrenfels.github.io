// "Bau dein Monster": the designer. Used on the start page (koenigreich.html) and inside the hotel page (modergrund.html).
//   baukasten(host, { berufe: [...], kanal: url })
// Nothing is uploaded; the visitor copies the finished comment with the code and posts it under the newest video.
import * as THREE from 'three';
import { MONSTER, SCHRITTE, STANDARD, zufallsMonster, monsterCode, monsterLesen } from './monster-code.mjs';
import { baueMonster, belebe } from './monster.mjs';

const CSS = `.mb{display:grid;grid-template-columns:minmax(240px,5fr) 7fr;gap:20px;color:#2a1838;text-align:left}.mb *{box-sizing:border-box}
.mb-bild{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(#3b2173,#a468c0 70%,#5f7f4a 70.3%);aspect-ratio:5/6;touch-action:pan-y}.mb-bild canvas{width:100%!important;height:100%!important;display:block;cursor:grab}
.mb-knopf{font:inherit;font-weight:700;border:2px solid #2a1838;border-radius:10px;background:#fffaf0;color:#2a1838;padding:9px 13px;cursor:pointer;min-height:44px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}.mb-knopf:hover{background:#ffe9b0}.mb-knopf.haupt{background:#6a35b8;color:#fff}.mb-knopf.haupt:hover{background:#57289c}.mb :focus-visible{outline:3px solid #e08a00;outline-offset:2px}
.mb-reihe{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.mb-schritte{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px;padding:0}.mb-schritte button{flex:1 1 auto}.mb-schritte button[aria-current]{background:#6a35b8;color:#fff}
.mb fieldset{border:0;padding:0;margin:0 0 12px;min-width:0}.mb legend,.mb label.t{font-weight:700;margin-bottom:6px;padding:0;display:block}.mb-wahl{display:flex;flex-wrap:wrap;gap:6px}.mb-wahl input{position:absolute;opacity:0;width:1px;height:1px}
.mb-wahl label{border:2px solid #b9a7c9;border-radius:10px;padding:7px 11px;background:#fffaf0;cursor:pointer;font-size:.95rem;line-height:1.3;min-height:38px;display:flex;align-items:center;gap:7px}.mb-wahl label i{width:20px;height:20px;border-radius:50%;border:1px solid #0005}.mb-wahl input:checked+label{border-color:#6a35b8;background:#eadcff;font-weight:700}.mb-wahl input:focus-visible+label{outline:3px solid #e08a00;outline-offset:2px}
.mb input[type=text],.mb textarea{width:100%;font:inherit;color:#2a1838;padding:10px 12px;border:2px solid #b9a7c9;border-radius:10px;background:#fff}.mb textarea{resize:vertical;min-height:74px}.mb-klein{font-size:.9rem;margin:6px 0 0}.mb-fuss{margin-top:14px;padding-top:14px;border-top:2px dashed #b9a7c9}
@media(max-width:760px){.mb{grid-template-columns:1fr}.mb-bild{max-height:46vh;aspect-ratio:auto;height:46vh;position:sticky;top:0;z-index:2}}`;
const e = (t, a = {}, ...k) => { const x = document.createElement(t); for (const [n, v] of Object.entries(a)) if (n.startsWith('on')) x.addEventListener(n.slice(2), v); else if (n === 'text') x.textContent = v; else if (v !== false && v != null) x.setAttribute(n, v === true ? '' : v); x.append(...k.filter(Boolean)); return x; };

export function baukasten(host, { berufe = [], kanal = 'https://www.tiktok.com/@tokmond_narrenfels', start } = {}) {
  if (!document.getElementById('mb-css')) document.head.append(e('style', { id: 'mb-css', text: CSS }));
  let o = { ...STANDARD, farbe: 'lila', farbe2: 'türkis', muster: 'Bauch', haut: 'Flaum', hoerner: 'Stummel', hutfarbe: 'rot', kleid: 'Fliege', kleidfarbe: 'rot', ...(monsterLesen(start) ?? {}) }, schritt = 0, dreh = .25, fig = null, laeuft = 0;
  const bild = e('div', { class: 'mb-bild' }), nav = e('div', { class: 'mb-schritte', role: 'group', 'aria-label': 'Schritte' }), feld = e('div'), info = e('p', { class: 'mb-klein', role: 'status' });
  const beruf = e('input', { type: 'text', id: 'mb-beruf', maxlength: 40, list: 'mb-berufe', placeholder: 'z. B. Koch, Pilotin, Streamer', autocomplete: 'off', oninput: schreib }), aus = e('textarea', { readonly: true, 'aria-label': 'Dein fertiger Kommentar' });
  const code = e('input', { type: 'text', id: 'mb-code', placeholder: 'NF-H…', autocomplete: 'off', spellcheck: 'false', oninput() { const m = monsterLesen(code.value); if (m) { o = m; code.value = ''; zeichne(); neu(); info.textContent = 'Monster geladen.'; } else info.textContent = code.value.trim().length > 20 ? 'Dieser Code stimmt nicht ganz. Prüf ihn bitte noch einmal.' : ''; } });
  const kopiert = async () => { aus.select(); try { await navigator.clipboard.writeText(aus.value); info.textContent = 'Kopiert. Jetzt unter das neueste Video einfügen.'; } catch { info.textContent = 'Der Text ist markiert. Bitte von Hand kopieren.'; } };
  host.replaceChildren(e('div', { class: 'mb' }, e('div', {}, bild, e('div', { class: 'mb-reihe' }, e('button', { type: 'button', class: 'mb-knopf', text: '🎲 Überrasch mich', onclick() { o = zufallsMonster(); zeichne(); neu(); } }), e('button', { type: 'button', class: 'mb-knopf', text: '↻ Drehen', onclick() { dreh += Math.PI / 2; } }), e('button', { type: 'button', class: 'mb-knopf', text: 'Als Bild speichern', onclick: speichern }))),
    e('div', {}, nav, feld, e('div', { class: 'mb-fuss' }, e('label', { class: 't', for: 'mb-beruf', text: 'Was arbeitest du im Hotel?' }), beruf, e('datalist', { id: 'mb-berufe' }, ...[...new Set(berufe)].map(b => e('option', { value: b }))), e('label', { class: 't', text: 'Dein fertiger Kommentar', style: 'margin-top:12px' }), aus,
      e('div', { class: 'mb-reihe' }, e('button', { type: 'button', class: 'mb-knopf haupt', text: 'Kommentar kopieren', onclick: kopiert }), e('a', { class: 'mb-knopf', href: kanal, target: '_blank', rel: 'noopener', text: 'Zum TikTok-Kanal' })), info,
      e('label', { class: 't', for: 'mb-code', text: 'Du hast schon einen Monster-Code?', style: 'margin-top:12px' }), code))));

  function schreib() { const b = beruf.value.replace(/\s+/g, ' ').replace(/NF-\S*/gi, '').trim(); aus.value = `${b ? `Ich will ${b} werden! ` : 'Hier ist mein Monster: '}${monsterCode(o)}`; }
  function zeichne() {
    nav.replaceChildren(...SCHRITTE.map((s, i) => e('button', { type: 'button', class: 'mb-knopf', text: `${i + 1} ${s}`, 'aria-current': i === schritt ? 'step' : null, onclick() { schritt = i; zeichne(); nav.children[i].focus(); } })));
    feld.replaceChildren(...MONSTER.filter(m => m[3] === schritt).map(([k, titel, liste]) => e('fieldset', {}, e('legend', { text: titel }), e('div', { class: 'mb-wahl' }, ...liste.flatMap((x, i) => { const w = Array.isArray(x) ? x[0] : x, id = `mb-${k}-${i}`, inp = e('input', { type: 'radio', name: `mb-${k}`, id, onchange() { o[k] = w; neu(); } }); inp.checked = o[k] === w; return [inp, e('label', { for: id }, Array.isArray(x) ? e('i', { style: `background:${x[1]}` }) : null, w.charAt(0).toUpperCase() + w.slice(1))]; })))));
  }
  // ---- 3D preview
  let r, szene, kam; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function aufbau() {
    r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(500, 600, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    szene = new THREE.Scene(); kam = new THREE.PerspectiveCamera(24, 5 / 6, .1, 40); szene.add(new THREE.HemisphereLight('#e6dcff', '#6b5a70', 1.9)); const s = new THREE.DirectionalLight('#fff0d8', 3); s.position.set(3, 6, 6); s.castShadow = true; s.shadow.mapSize.setScalar(1024); Object.assign(s.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 }); s.shadow.normalBias = .02; szene.add(s);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.06, .1, 64), new THREE.MeshStandardMaterial({ color: '#4f3484', roughness: .5 })); b.position.y = -.05; b.receiveShadow = true; szene.add(b); r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', 'Vorschau deines Monsters'); bild.append(r.domElement);
    let x0 = null; r.domElement.addEventListener('pointerdown', q => { x0 = q.clientX; r.domElement.setPointerCapture(q.pointerId); }); r.domElement.addEventListener('pointermove', q => { if (x0 !== null) { dreh += (q.clientX - x0) * .012; x0 = q.clientX; } }); for (const n of ['pointerup', 'pointercancel']) r.domElement.addEventListener(n, () => { x0 = null; });
  }
  function neu() {
    schreib(); try { if (!r) aufbau(); } catch { bild.replaceChildren(e('p', { text: 'Dein Gerät zeigt keine 3D-Bilder. Der Code funktioniert trotzdem.', style: 'color:#fff;padding:20px' })); return; }
    if (fig) { szene.remove(fig); fig.traverse(x => x.geometry?.dispose()); } fig = baueMonster(o, { fein: true }); szene.add(fig); if (!laeuft) laeuft = requestAnimationFrame(lauf);
  }
  let war = false; function lauf(t) {
    if (bild.isConnected) war = true; else if (war) { r.dispose(); r.forceContextLoss(); r = null; laeuft = 0; return; }
    const nah = schritt === 2 || schritt === 3 ? 1 : 0, h = Math.max(1.35, fig.userData.hoehe); kam.userData.n = (kam.userData.n ?? nah) + (nah - (kam.userData.n ?? nah)) * .1; const n = kam.userData.n, mitte = h * .56 + n * (fig.userData.gesicht - h * .5), d = (h + 1.15) / 2 / Math.tan(12 * Math.PI / 180) * (1 - n * .3); kam.position.set(0, mitte + .35, d); kam.lookAt(0, mitte, 0);
    belebe(fig, still ? 1 : t / 1000, { winkt: still ? false : undefined }); fig.rotation.y = dreh; r.render(szene, kam); laeuft = requestAnimationFrame(lauf);
  }
  function speichern() {
    if (!r) return; const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, '#2a1560'); g.addColorStop(1, '#b87ac8'); x.fillStyle = g; x.fillRect(0, 0, 900, 1200); x.fillStyle = '#ffeebb'; x.beginPath(); x.arc(700, 220, 120, 0, 7); x.fill(); x.drawImage(r.domElement, 50, 110, 800, 960);
    x.textAlign = 'center'; x.fillStyle = '#ffe7a8'; x.font = '800 62px Georgia, serif'; x.fillText('HOTEL MODERGRUND', 450, 90); x.fillStyle = '#fff'; x.font = '700 38px Georgia, serif'; x.fillText(beruf.value ? `Neuer Gast: ${beruf.value}` : 'Ein neuer Gast', 450, 1110); x.font = '600 26px Consolas, monospace'; x.fillText(monsterCode(o), 450, 1160);
    c.toBlob(b => { const a = e('a', { href: URL.createObjectURL(b), download: 'mein-monster.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }
  zeichne(); neu(); return { code: () => monsterCode(o) };
}
