# Adapting an effect to the game

Every knob below is a call parameter or a different id. Never edit the package's generated files or copy an effect's
particles into your own ParticleSystem.

## Colour: `element`

Elements: `fire ice lightning water poison earth wind dark void holy arcane nature tech crystal blood physical
neutral`. An element the effect has its own look for (`npx tavlei-fx show <id> --json`, `cells`) keeps its own
textures and extras; any other element is tinted by that element's palette, never an error. "Green poison explosion"
→ `explosion/small` with `element: "poison"`. A colour outside the elements (brand pink): pick the closest element and
tell the user custom colours are not in the API yet.

## Style: `style`

Only styles with a file in `authored` can play (`effects/<role>/<variant>/<style>.fx.json`). Match the game: cel or
cartoon shading → `toon`; PBR, photo textures → `realistic`. If the game's style has no file, take the nearest and say
so in one line:

| Game looks | Try first | Then |
|---|---|---|
| anime | `toon` | `realistic` |
| stylized realistic | `realistic` | `toon` |
| sci-fi hologram | `toon` | `realistic` |

Set it once per game (`Fx.DefaultStyle` / `createFx({ style })`) rather than on every call.

## Size and power: the variant

Intensity is part of the effect, not a scale factor: `explosion/small` vs `explosion/large`, `impact/spark` vs a
`game_changer` cell. `npx tavlei-fx list --role explosion` lists the variants of a role. In Unity a looping effect
parented to a Transform follows that Transform. A free scale parameter is not in the stage 1 API; if the user needs
one, say so instead of scaling the effect's objects by hand.

## No such effect yet

The catalog lists every planned cell; only the ones in `authored` play. When the best hit is not authored:
1. same role, another authored variant (`nova/pulse` → `nova/ring`);
2. same element in a related role;
3. tell the user which effect would fit and that it is not built yet, and ask: use the nearest one now, or write a
   custom effect. Write particles yourself only after the user says so.
