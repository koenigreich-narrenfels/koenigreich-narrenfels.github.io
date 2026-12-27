// Town blocks (Pipeline/PLAN-stadtbausteine.md): one permanent town change from a posted film = one module stadtbau/<town>/<file>.mjs.
// The manifest stadtbau/<town>.json lists them: [{ "datei": "tag19-x.mjs", "ab": 19, "film": "Tubetal Tag 19", "aus": false }].
//   ab   film day from which the block stands; a film page of an older day (?film=tag12) shows the town without it. The live page loads all.
//   aus  true ends a temporary state without deleting the module.
// Each module exports add(ctx) and may return { update(t, dt) }. ctx = what the page passes (THREE, scene, plots, ...) plus `gruppe`,
// a group that is added to the scene only when add() succeeded. A missing or broken module is skipped with a warning; the page keeps running.
// The film pages and the live pages load the same modules through this file, so a film and the live town show the same object.
export async function laden(town, ctx, { tag = null, lese = u => fetch(u, { cache: 'no-cache' }).then(r => r.json()) } = {}) {
  let liste;
  try { liste = await lese(new URL(`${town}.json`, import.meta.url)); } catch (e) { console.warn(`stadtbau ${town}: no manifest (${e?.message ?? e})`); return []; }
  const aktiv = [];
  for (const e of Array.isArray(liste) ? liste : []) {
    if (!e?.datei || e.aus || (tag != null && tag < (e.ab ?? 0))) continue;
    try {
      const m = await import(new URL(`${town}/${e.datei}`, import.meta.url).href);
      const gruppe = ctx.THREE ? new ctx.THREE.Group() : null;
      const r = await m.add({ ...ctx, gruppe });
      if (gruppe) { gruppe.name = `stadtbau:${e.datei}`; ctx.scene?.add(gruppe); }
      aktiv.push({ datei: e.datei, update: typeof r?.update === 'function' ? r.update : null });
    } catch (err) { console.warn(`stadtbau ${town}/${e.datei} skipped: ${err?.message ?? err}`); }
  }
  return aktiv;
}
