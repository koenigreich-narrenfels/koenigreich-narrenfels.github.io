import assert from 'assert'; import { wachse } from './plaetze.mjs';
const S = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, -1], [1, -1], [-1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] };
const plots = []; for (const x of [1, 3, 5]) for (const z of [1, 3, 5]) plots.push({ id: plots.length + 1, x, z });
const mitte = plots[4], w = m => p => m[p.id] ?? Infinity, run = (n, mine, wert, frei) => wachse({ host: mitte, mine: new Set(mine), plots, shape: S[n], wert, frei });
let r = run(2, [5], w({ 2: 2, 4: 0, 6: 1, 8: 3 }), 3); assert.deepEqual([r.cells.map(p => p.id).sort(), r.raus.length], [[4, 5], 0]);          // free neighbour first
r = run(2, [5], w({ 2: 2, 8: 3 }), 1); assert.deepEqual(r.cells.map(p => p.id).sort(), [2, 5]); assert.equal(r.raus[0].id, 2);              // else the cheapest neighbour moves
assert.equal(run(2, [5], w({}), 9), null);                                                                                                  // nobody may move: no growth
assert.equal(run(2, [5], w({ 2: 2 }), 0), null);                                                                                            // no free plot for the neighbour
r = run(4, [5, 2], w({ 1: 1, 3: 9, 4: 1, 6: 9 }), 5); assert.deepEqual(r.cells.map(p => p.id).sort(), [1, 2, 4, 5]);                          // keeps its own plots
console.log('plaetze ok');
