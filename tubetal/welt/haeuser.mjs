// The buildings the owner can place: every trade of the town (berufe*.json styles, shops, the hand-made ones) and plain homes.
// A placed building is a deko entry { typ: 'haus:<art>:<id>', x, z, r }; the town's own builders draw it, so it looks like the residents' houses.
const NAMEN = { hof: 'Bauernhof', nagel: 'Nagelstudio', feuer: 'Feuerwehr', flug: 'Flugplatz', bau: 'Baustelle', bw: 'Bundeswehr', yt: 'YouTube-Studio', pc: 'PC-Laden', werk: 'Werkstatt', auto: 'Autohaus', esport: 'E-Sport-Halle', fussball: 'Fußballplatz' };
export const istHaus = d => d.typ?.startsWith?.('haus:');
// `neu` = lists drawn with welt/kit.mjs, [{ id, name, bau(k) }]; `kit` makes the pen for one of them.
export function baukasten({ BERUFE, SHOPS, workKind, buildWorkplace, buildHouse, neu = [], kit }) {
  const arten = new Map([['haus:wohnen:1', { name: 'Wohnhaus 1' }], ['haus:wohnen:2', { name: 'Wohnhaus 2' }], ['haus:wohnen:3', { name: 'Wohnhaus 3' }], ['haus:leer:1', { name: 'Haus ohne Bewohner', leer: true }]]);
  for (const [id, stil] of Object.entries(BERUFE.stile ?? {})) arten.set(`haus:stil:${id}`, { name: stil.schild || id, wk: { kind: 'stil', stil, id } });
  for (const [, sign, color] of SHOPS) arten.set(`haus:laden:${sign}`, { name: sign, wk: { kind: 'laden', sign, color } });
  for (const [, kind] of workKind.toString().matchAll(/return \{ kind: '(\w+)' \}/g)) arten.set(`haus:code:${kind}`, { name: NAMEN[kind] ?? kind, wk: { kind } });
  for (const g of neu) arten.set(`haus:neu:${g.id}`, { name: g.name, neu: g });
  return { liste: [...arten].map(([typ, a]) => ({ typ, name: a.name })).sort((a, b) => a.name.localeCompare(b.name, 'de')),
    bau(typ) { const a = arten.get(typ); if (a?.neu) { const k = kit(); a.neu.bau(k); return k.fertig(); } return !a ? null : a.wk ? buildWorkplace(a.wk, typ, 1) : buildHouse(typ, !!a.leer); } };
}
