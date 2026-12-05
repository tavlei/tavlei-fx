# Toon outline offset (2026-12-06)

Critics saw the dark outline of toon effects sit to one side of the shape instead of around it on the light-background
sheets (weather/storm, dash/afterimage, summon/rise, summon/totem; batch b015).

## Cause

Not the light-background render path: dark and light frames of the same effect place every band at the same pixels.
The light background only shows the fault, because there the dark band stands out instead of merging into the
background. Isolated renders of the outline band against the body band (one band visible per render) showed the
cause. The particle positions were identical (a debug dump of the simulation), and the offset came from how the bands were built.

Every outline was "the same particle with a bigger size". Two engine rules make that copy grow to one side only:

1. **Stretched quads keep their head at the particle** (`spec/src/semantics/render.ts`, the same in Unity). Bands of
   different sizes born at one point share the head end, so the wider outline shows only at the tail (summon/rise
   stand-in: outline at the top, none at the bottom; the core touched the bottom of the body). Bands with different
   `stretch` per band also end in different places.
2. **An unseen carrier fires one step short.** A carrier fires its death sub emitters on the step its age reaches its
   lifetime, before that step moves it, so a 0.05 s carrier covers 2 of its 3 steps. Aimed with `offset / life`, it
   lands at 2/3 of the offset. summon/totem centred each band with a carrier half the band's width to the right. The
   carriers fell short by a different amount per band, and the outline slid left of the body. weather/storm's bolt
   joints landed at 2/3 of their place while the segment lengths did not shrink, so the body and core poked past the
   outline at every joint (and the bolt stopped 0.33 m above the ground).

dash/afterimage had a third, local gap: the cape had no outline shell, so the shoulders stuck out past the outline on
one side. The procedural cone and dome also start at their base, so a fatter shell is flush there. That is hidden
under the cape and the head.

## Fix

- `spec/src/bands.ts`: `reachSteps` / `carried` / `carry` (where a carrier fires, with gravity, and the velocity
  that lands it on an offset) and `capsule` (a stretched band over a stroke, the same span for every width).
- weather/storm: spawners aimed with `carry`; every band spans joint to joint (`capsule`, flush ends), with round caps
  on every joint, top and ground included. The bolt now reaches the ground as its comment says. That makes it 1.5x
  the old (short-landing) size, so it is a visible change for the owner to judge.
- summon/totem: carriers aimed with `carry`: the outline is centred on each stone and the plinth, and the stack
  stands straight over the anchor (it leaned left before).
- summon/rise: each rider and stand-in band is born at its own head by its own carrier (one stretch for all rider
  bands), so all of them share one centre. The timing stays the same: the carriers start in the anticipation phase.
- dash/afterimage: cape outline shells (travel and landing ghosts).
- `docs/style/toon.md`: the outline recipe now says how to build concentric bands.

## Tests

- `spec/test/toon-outlines.test.ts` rebuilds each band from the built FXIR using the engine rules and checks that the
  bands are concentric. Run against the effects from `main` before the fix (`TOON_OUTLINE_EFFECTS=<dir>`), all four
  cases fail: totem `seg0_body vs seg0_ol`, afterimage `cape_out`, and storm and rise (their bands are not where the
  rule puts them). After the fix, all four pass.
- `runtimes/web/test/carrier-reach.test.ts` checks `carry`/`carried` against three.quarks, with gravity. Negative
  control: `offset / life` lands at 2/3 for 0.05 s.
- `spec/test/bands.test.ts` checks the helpers. Negative control: bands born at one point share the head end.

## Sheets (web, seed 1; before = `main` at 6f22573, after = this branch; half size)

| effect | dark | light |
|---|---|---|
| weather/storm (lightning) | ![](storm-dark.png) | ![](storm-light.png) |
| dash/afterimage (arcane) | ![](afterimage-dark.png) | ![](afterimage-light.png) |
| summon/rise (arcane) | ![](rise-dark.png) | ![](rise-light.png) |
| summon/totem (arcane) | ![](totem-dark.png) | ![](totem-light.png) |

Not verified in Unity: the fixes are FXIR data only (no runtime change). Unity mirrors the quarks lifespan
(`spec/test-vectors/death.json`); its death sub-emitter position is not pinned by a test yet.
