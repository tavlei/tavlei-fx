# Author brief: {{effect_id}} / {{style}} (batch {{batch}})

You author one effect style variant: `effects/{{effect_id}}/{{style}}.fx.ts`. It covers every catalog cell below
(elements are overrides or tint, intensity is the cell's brief). Work only in the batch worktree.

- Worktree: `{{worktree}}`
- Branch: `{{branch}}` (check `git -C {{worktree}} branch --show-current` before every commit)

## Catalog cells (verbatim)

{{cells}}

## Read first

- Style guide: `docs/style/{{style}}.md`
- Critic rubric (what the critic will score): `docs/style/critic-rubric.md`
- Closest shipped effect to start from: {{closest}}
- FXIR authoring rules: `skills/` and the shipped effects under `effects/`

## Draw order (`render.order`, texture + blend batches)

Layers draw in ascending `render.order`, an integer -10..10 (absent = 0). Higher draws on top, in both engines; equal
orders keep emitter order. `spec/test-vectors/layer-order.json` pins it.

- **Put a layer under or over the rest with `order`,** not with alpha: a ground decal or scorch under a fireball is
  `"order": -1` on the decal; a hot core that must stay over its smoke is `"order": 1` on the core. Leave it out
  everywhere else.
- **Each order is its own batch on the web** (one more draw call each), even with the same texture and blend. Use as
  few distinct orders as the look needs.
- **Inside one order** the web runtime (three.quarks) puts emitters with the same material class, texture and blend into
  one batch, a batch is one draw call, and batches draw in the order their first emitter appears in the FXIR. Unity
  draws emitters in FXIR order. So keep the emitters of one order back to front.
- **Within a batch:** particles draw in buffer order. New ones go at the end, so later particles sit on top (alpha
  blending). A dead particle swaps with the last live one, so the order is not strictly by age
  (`spec/test-vectors/draw-order.json`). Do not rely on a fixed stacking inside one emitter.

## Element ramps (taxonomy/element.yaml, dark to light)

{{ramps}}

## Performance budget

{{budgets}}

These budgets are a **guess** (`tools/budget/budgets.json`, `"status": "guess"`), not a target: set `taxonomy.perf` to
the tier the effect is meant for, stay inside it, and do not tune toward the numbers. If a guessed check fails a look
you believe is right, say so in your report instead of bending the effect.

## Commands (run from the worktree; all headless and silent)

```
npm run fx:build
npm run render:all -- --engine web --only {{effect_id}} --checks --out {{render_root}}
npm run render:all -- --engine web --only {{effect_id}} --checks --out {{rerun_root}}
npm run factory -- check {{render_root}} --only {{effect_id}}
```

Look at every `sheet.png` (dark) and `light/sheet.png` (light background) under
`{{render_root}}/{{effect_id}}/{{style}}/<element>/` before you call it done. Up to 3 look-and-fix rounds of your own.
The factory's critic judges it after you (`npm run factory -- batch run {{batch}}` is the orchestrator's step, not yours).

## Textures

Use the built-in textures first. If the look truly needs a new flipbook, sprite or mask, order it; do not make it
yourself and do not block on it:

```
npm run factory -- texture order <name> --kind flipbook|sprite|mask --for {{effect_id}}/{{style}} --prompt "..." --size WxH [--grid CxR] [--loop]
```

## Rules

- `git -C {{worktree}} ...` for every git command; never `cd` + bare git. Check the branch before every commit.
- Commit only `effects/{{effect_id}}/{{style}}.fx.ts` and its built `.fx.json` (plus a texture order if you made one).
  No Co-Authored-By or Claude lines in commits.
- Silent, windowless runs only. Close every process you start.
- Scratch files only under `out/factory/{{batch}}/`; nothing else outside `effects/`.
- Do not push, do not open a PR, do not merge, do not edit `factory/` records.
- Report at most 15 lines: the file, what each layer does, the check result line, anything a guessed check got wrong.
