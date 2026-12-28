# tavlei-fx taxonomy v1

The taxonomy is how agents and people find an effect from a plain phrase ("ледяная волна вокруг игрока", "冰霜新星",
"fire slash") and how the factory knows what to author next. It is built from `docs/research/taxonomy/01-04`.

## Model: independent facets, not one tree
An effect is a point in several independent axes (`axes.yaml`, one file per axis):

| Axis | Card. | Question it answers |
|---|---|---|
| `role` | one, required | What does it do in gameplay? (projectile, slash, aoe, shield, status, pickup, weather...) |
| `element` | one, default `neutral` | Which theme and palette? A **parameter** (tint + flavor), not a separate effect |
| `attach` | many, required | Where does it live and what does it follow? (caster, unit, point, direction, from_to, area, weapon, screen) |
| `lifecycle` | one, required | one_shot, loop, or compound (loop + one-shot procs); phases in the same file |
| `style` | one, required | toon, anime, stylized_realistic, realistic, low_poly, pixel_3d, sci_fi_holo... |
| `intensity` | one, default `damage` | Riot tiers idle / basic / defensive / damage / game_changer / ultimate |
| `camera` | many | top_down, third_person, first_person, side_view |
| `perf` | one, default `pc` | lowest hardware tier: mobile, handheld, pc |
| `genre` | many | genre fit, for ranking and bundles only |

Example: "ice nova around the player" = role `nova`, element `ice`, attach `caster`, lifecycle `one_shot`, style from
the project, intensity `damage`.

## Statuses, reactions, chains, anatomy
- **Statuses** (`statuses.yaml`) are sub-kinds of role `status`. Each has two parts: a looping **overlay** on the body
  and a one-shot **proc** burst (on apply, tick or pop). Lifecycle `compound`.
- **Reactions** (`reactions.yaml`) are one-shot bursts that reference two elements (fire + water = steam_burst).
  Genre-specific (element RPGs, CRPG surfaces); hidden from default search.
- **Chains** (`chains.yaml`) are first-class bundles: `bundle/gun_shot` = muzzle -> projectile -> impact_surface;
  `bundle/spell_bolt` = cast -> muzzle -> projectile -> impact. One element and one style across members; the `hit`
  event fires at the impact member.
- **Anatomy** (`anatomy.yaml`): layers (flash, core, glow, ring, sparks, smoke, debris, trail, distortion, decal, light...)
  with blend mode and timing. Authors use it; search does not.

## Id scheme: role first, element as a parameter
- Effect id: `<role>/<variant>`, snake_case segments: `projectile/orb`, `slash/arc`, `status/burn`,
  `reaction/melt`, `bundle/gun_shot` (chains; `bundle/` avoids a clash with role `chain`). The role says what the
  API call looks like (from/to, attach to unit, place at point), so it leads.
- Element and style are parameters, not part of the id: `Fx.Play("projectile/orb", element: "fire")`. Short form
  `projectile/orb:fire`. A status or role may carry a default element (`status/burn` -> fire).
- Catalog cell key (one row of the factory backlog): `<role>/<variant>:<element>:<style>:<intensity>`, e.g.
  `slash/arc:fire:toon:damage`.
- Flat alias for engines and files that need one name: `fx_<role>_<variant>_<element>` (`fx_slash_arc_fire`), which is
  the research's `fx_<type>_<variant>_<element>` convention (04 B4).
- Why not the spec's `fire/meteor`: element-first ids duplicate every shape per element (packs already sell "X in 6-10
  colourways", 04 A2), hide the role that decides the API, and break for effects with no element. Element-first stays
  available as a search phrase, not as the id.

## Demand
`demand` (1-5) says how often game developers need the value: 5 = asked for and sold constantly, 1 = rare. It ranks the
catalog; it is not a sales figure (no marketplace publishes sales). Values come from research 04 table A2 (themselves the
researcher's estimates from pack contents, favourites and tutorial views), or, for statuses, from the 02 game counts as
`round(count x 5 / 14)`. Fields `supply` (of 14 competitor catalogs, 01) and `games` (of 14 sampled games, 02) are
counts copied from research. No demand field = no signal.

## Searching for actions in a game

Use `search-aliases.yaml` for a name or fixed phrase. An optional `context` on a variant can also describe an object and an action that occur near each other. Each language has two groups. For example, `[[barrel, keg], [blast, explod*]]` matches “the keg explodes”. Add the noun `explosion` to the second group to match “an explosion from a barrel”.

Each group must match a separate span of text in the same sentence. Order does not matter. A trailing `*` accepts a word prefix of at least three Latin or Cyrillic letters. Chinese and Japanese use literal substrings. Keep the groups small, mark original translations as unverified and check the first playable result in `tools/cli/test/gameplay.test.ts`. These clues are local to search. Machine-readable catalog synonyms keep their separate verification rules.

## Verification marks
- `sourced` - the value and its numbers are copied from a research table that cites sources.
- `estimate` - my mapping or inference from research (e.g. a status count turned into demand, a demand given to a role
  the research only names inside a group). Any number without a source is an estimate, never a target.
- `unverified` - included for coverage; no research signal yet.
Synonyms: `synonyms` holds terms seen in research [S] or standard dictionary words; `synonyms_unverified` holds research
[U] terms and my own translations to check with native speakers.
