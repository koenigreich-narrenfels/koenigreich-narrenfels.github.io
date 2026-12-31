// One button hides every control panel, so the town fills the screen; the same button brings them back (owner 2026-12-30).
// Speech bubbles and the card of a clicked house stay: they belong to the town.
export function bedienfelder() {
  const st = document.createElement('style');
  st.textContent = `#frei{position:fixed;bottom:12px;left:calc(50% + 62px);z-index:30;border:0;border-radius:999px;padding:8px 14px;font:600 13px system-ui;background:rgba(255,255,255,.92);color:#2d3a2e;box-shadow:0 2px 10px rgba(0,0,0,.15);cursor:pointer}
body.frei :is(#hud,#brand,#dir,#atlas,#volk,#ton){display:none!important}
body.frei #frei{left:auto;right:16px;bottom:12px!important;opacity:.75}
body.frei #frei:is(:hover,:focus-visible){opacity:1}
@media (max-width:700px){#frei{left:8px;padding:6px 11px;font-size:12px;box-shadow:none}}`;
  const b = document.createElement('button'); b.id = 'frei'; b.type = 'button';
  const show = () => { b.textContent = document.body.classList.contains('frei') ? '☰ Bedienfelder' : '⛶ Nur Stadt'; };
  b.onclick = () => { document.body.classList.toggle('frei'); show(); window.__layoutPhone?.(); };
  show(); document.head.append(st); document.body.append(b);
}
