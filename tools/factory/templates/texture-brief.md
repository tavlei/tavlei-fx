# Texture order: {{name}} ({{kind}})

You make one texture for the tavlei-fx factory. Do only this order.

## Order

- Kind: `{{kind}}`; size {{size}} px; grid {{grid}}; loop: {{loop}}
- Prompt: {{prompt}}
- Used by: {{for}}
- Generator: {{generator}}
- Tool: {{tool}}
- Output file: `{{out}}` (repo-relative; the sidecar `{{out}}.provenance.json` is required beside it)

## Rules

- GPU jobs run on the local 4090. Stop the local LLM first (Desktop shortcut "Остановить локальную модель"); stop GPU jobs when Danila asks.
- Runs are silent and windowless. Close every process you start.
- Provenance is mandatory: model or tool, version, prompt, seed, licence. An asset without `.provenance.json` is not done.
- Only open (MIT/CC0-clean) generators from `tools/factory/generators.json` (`picked`); a procedural or Blender texture needs none.
- Numbers the owner did not set are guesses: do not tune toward them.
- No absolute local paths in any record.

## When finished

`npm run factory -- texture done {{name}} {{out}}`
