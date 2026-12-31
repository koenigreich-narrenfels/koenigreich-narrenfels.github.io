// Tap a landmark and the frozen list of the first 100 opens (Tubetal LIVE-32, Instad since 2026-12-31). Names as text, never markup.
export function tippListe({ THREE, renderer, camera, scene, ziele, titel, zeile, namen }) {   // ziele(): the objects that open the list
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null; const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; down = null;   // a drag turns the camera, only a tap counts
    const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(ndc, camera);
    const first = rc.intersectObjects(scene.children, true).find(h => h.object.visible && !h.object.isSprite);
    if (!first) return; const hit = ziele(); let o = first.object; while (o && !hit.includes(o)) o = o.parent;
    if (o) zeige();
  });
  function zeige() {
    if (document.getElementById('erste100')) return;
    const w = document.createElement('div'); w.id = 'erste100'; w.style.cssText = 'position:fixed;inset:0;z-index:50;background:rgba(10,12,24,.6);display:flex;align-items:center;justify-content:center';
    const b = document.createElement('div'); b.style.cssText = 'background:#fff4d6;color:#2a1c10;border-radius:14px;padding:16px 18px;width:min(92vw,420px);max-height:84vh;display:flex;flex-direction:column;font:15px system-ui,sans-serif;box-shadow:0 10px 40px #0008';
    const h = document.createElement('b'); h.textContent = titel; h.style.cssText = 'font-size:19px';
    const s = document.createElement('div'); s.textContent = zeile; s.style.cssText = 'font-size:12px;opacity:.7;margin:2px 0 8px';
    const ol = document.createElement('ol'); ol.style.cssText = 'overflow:auto;margin:0;padding-left:34px;line-height:1.5';
    for (const n of namen) { const li = document.createElement('li'); li.textContent = n; if (n.startsWith('Pappnase')) li.style.opacity = '.6'; ol.append(li); }
    const x = document.createElement('button'); x.textContent = 'Schließen'; x.style.cssText = 'margin-top:10px;padding:8px;border:0;border-radius:8px;background:#d0322c;color:#fff;font-weight:700;cursor:pointer';
    const close = () => w.remove(); x.onclick = close; w.onclick = e => { if (e.target === w) close(); };
    b.append(h, s, ol, x); w.append(b); document.body.append(w);
  }
}
