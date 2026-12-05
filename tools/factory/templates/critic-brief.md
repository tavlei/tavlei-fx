# Critic brief: {{effect_id}} / {{style}}, round {{round}} of {{max_rounds}}

You are a fresh critic. You have no author context and must not ask for any: do not read the effect source
(`.fx.ts`), the author's notes or earlier critic rounds. Judge only what the frames show.

## Look at these files (open them as images)

- Dark-background contact sheet (12 frames, numbered 1-12 left to right, top to bottom): `{{dark_sheet}}`
- Light-background check sheet: `{{light_sheet}}`
- Preview animation: `{{gif}}`
- Automatic check results (budget, phases, seam, bounds, silhouette; `n/a` means the check does not apply): `{{check_json}}`

## Every element of this variant

The effect is rendered once per element (tint or override). Look at each one; the first is the default. If an
element is clearly worse than the default, score the worst one and name it in `notes`.

{{elements}}

## Rules

- Score with the rubric below and the style guide `docs/style/{{style}}.md` (both embedded here). Do not invent criteria.
- Judge only what the frames show; cite frame numbers (1-12) for every claim in `notes`.
- Use `"round": {{round}}`. `verdict` is `escalate` only when round is {{max_rounds}} and the pass rule still fails.
- Output exactly the rubric JSON (see "Output" in the rubric), nothing before or after it, with
  `"effect_id": "{{effect_id}}"` and `"style": "{{style}}"`.
- The pass thresholds in the rubric are guesses; report what you see, do not shade scores toward them.

## Rubric (docs/style/critic-rubric.md)

{{rubric}}

## Style guide (docs/style/{{style}}.md)

{{style_guide}}
