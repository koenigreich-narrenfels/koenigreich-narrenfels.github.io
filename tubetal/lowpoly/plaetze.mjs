// A house with several workers of one job grows to 2..4 plots WITHOUT moving (owner, 2026-12-24: "Das Haus nicht versetzen,
// lieber die ganze Karte anpassen"): it takes the plots next to it, and whoever lives there gets another free plot.
//   wachse({ host, n, mine, plots, shape, wert, frei }) -> { ox, oz, turn, cells, raus } | null
// host: the plot that stays; mine: Set of plot ids it already has; shape: cell offsets for n plots (SHAPES[n] of the page);
// wert(plot): 0 = free, 1..9 = may be asked to move (lower first), Infinity = never; frei: number of free plots in the town.
export function wachse({ host, mine, plots, shape, wert, frei }) {
  const at = new Map(plots.map(p => [p.x + '|' + p.z, p]));
  let best = null, bc = Infinity;
  for (const turn of shape.length === 1 ? [0] : [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const cs = Math.round(Math.cos(turn)), sn = Math.round(Math.sin(turn)), rot = ([x, z]) => [x * cs + z * sn, -x * sn + z * cs];
    for (const k of shape) {
      const [kx, kz] = rot(k), ox = host.x + 1 - kx, oz = host.z + 1 - kz;
      const cells = shape.map(sc => { const [x, z] = rot(sc); return at.get((ox + x - 1) + '|' + (oz + z - 1)); });
      if (!cells.every(Boolean)) continue;
      const fremd = cells.filter(p => !mine.has(p.id)), raus = fremd.filter(p => wert(p) > 0);
      if (raus.length > frei - (fremd.length - raus.length)) continue;   // everyone who moves needs a plot
      // moving a neighbour is worst, giving up an own plot next, a free plot costs nothing
      const c = fremd.reduce((s, p) => s + wert(p) * 100, 0) + (mine.size - cells.filter(p => mine.has(p.id)).length) * 10;
      if (c < bc) { bc = c; best = { ox, oz, turn, cells, raus }; }
    }
  }
  return best;
}
