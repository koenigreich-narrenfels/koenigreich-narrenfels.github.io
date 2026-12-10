# Job buildings from data (berufe.json + deko.mjs)

Tubetal (`index.html`) turns a resident's job into a building. Hand-built kinds live in code
(`workKind` / `buildWorkplace`). Everything else comes from two files next to `index.html`:

- `berufe.json` maps job words to a building style and defines the styles.
- `deko.mjs` holds the prop library the styles place in the yard.

The cloud sync and the live site read both files, so a job added to `berufe.json` and pushed
gets its building on the next update without code changes. A new prop needs code in `deko.mjs`.

## berufe.json

```json
{
  "version": 1,
  "berufe": { "Imker": "imkerei", "Imkerin": "imkerei", "Fußballer": "code:fussball", "Bäcker": "code:laden:Bäckerei" },
  "stile": {
    "imkerei": { "form": "haus", "wand": "#f6e7c8", "dach": "#8a5a36", "akzent": "#f2b134",
                 "schild": "Imkerei", "deko": ["bienenstock", "bienenstock", "blumenkuebel"] }
  }
}
```

- `berufe`: job word (as a resident would write it) -> style id. Matching ignores case and a
  female ending (`in`/`innen`), so `Imker` also covers `Imkerin`; list both anyway when the
  female form is spelled differently (`Koch`/`Köchin`).
  - `code:<kind>` points at a hand-built building: `fussball`, `hof`, `nagel`, `feuer`, `flug`,
    `bau`, `bw`, `yt`, `pc`, `werk`, `auto`, `esport`.
  - `code:laden:<Sign>` points at the hand-built shop with that sign (`Döner`, `Bäckerei`,
    `Tierpraxis`, `Polizei`, `Praxis`, `Friseur`, `Bistro`, `Werkstatt`, `Blumen`, `Schule`,
    `Tattoo`, `Bücherei`, `Laden`, `Schwimmbad`).
- `stile`: style id -> building.
  - `form`: one of `haus` (gable house), `laden` (shop with awning and window), `halle`
    (wide flat hall with a big gate), `kiosk` (small booth), `turm` (tall narrow tower),
    `glas` (modern glass cube), `scheune` (barn), `pavillon` (open roof on posts).
  - `wand`, `dach`, `akzent`: colours as `#rrggbb` (walls, roof, trim / sign).
  - `schild`: sign text, max 16 characters.
  - `deko`: 1 to 4 prop names from `deko.mjs`, placed in the yard slots in this order.

## deko.mjs

```js
export const DEKO_A = { bienenstock(ctx) { ... }, ... };
export const DEKO_B = { satellitenschuessel(ctx) { ... }, ... };
export const DEKO = { ...DEKO_A, ...DEKO_B };
```

No imports: everything comes in through `ctx`.

A prop is `name(ctx)`. It builds into a group that already stands on its yard slot:

- local origin = centre of the slot on the ground (y = 0);
- local +z faces the viewer's front-left, local +x the viewer's front-right (the camera looks
  from +x +z, so the side facing +z and +x is the visible one);
- footprint at most 0.36 x 0.36 (x and z within -0.18 .. 0.18), height at most 0.7;
- a person is about 0.55 tall, a house wall about 0.8: keep props in that scale.

`ctx`:

| Field | What it is |
|---|---|
| `THREE` | the three.js namespace (geometries, materials, Color) |
| `box`, `rbox` | shared unit cube geometries (plain and rounded), scale them |
| `mat(hex)` | shared standard material for a colour (number like `0xf2b134`) |
| `add(geo, colorOrMaterial, x, y, z, sx = 1, sy = 1, sz = 1)` | adds a static mesh, returns it (set `.rotation` on it if needed) |
| `live(fn)` | adds a moving group, returns it; `fn(group, t)` runs every frame. The group has `.p(geo, colorOrMaterial, x, y, z, sx, sy, sz)` to add meshes to it |
| `sign(text, bg, fg, w, h, fontPx)` | a flat sign mesh facing +z (bg/fg as CSS colours) |
| `ph` | a phase 0 .. 6.28 different per house, add it to time so neighbours do not move in sync |
| `accent` | the style's accent colour as a number |

Rules:

- Animation is a pure function of `t` (seconds): no `Math.random`, no state between frames, no
  `Date.now()`. The page also renders deterministic films.
- Static parts go through `add` (they get merged for speed); only moving parts go into `live`.
- Low poly: few segments (6-12), at most about 40 meshes per prop.
- A material you change per frame (blinking light) must be your own `new THREE.MeshStandardMaterial`,
  never `ctx.mat(...)`, which is shared.
