# Core set: first catalog cells to author

**Proposal, launch size is the owner's decision.** 60 cells is a starting backlog for the factory, not a target.
Cell key: `<role>/<variant>:<element>:<style>:<intensity>` (see README). Ranked by role demand (04 A2), then element
demand, then whether the cell starts a chain. Style mix follows the spec: stylized first (`toon`), with a few
`stylized_realistic` / `realistic` cells where realism matters most (explosion, fire, smoke, guns) to test the flipbook
pipeline early. The style split is an estimate; Danila sets the ratio after the first batches.

| # | Cell | Why (demand source) |
|---|---|---|
| 1 | `impact/spark:physical:toon:basic` | hit/impact rank 1, weight 5 |
| 2 | `impact/spark:physical:realistic:basic` | same, realistic line |
| 3 | `impact/magic:arcane:toon:damage` | rank 1; end of bundle/spell_bolt |
| 4 | `impact/critical:neutral:toon:damage` | rank 1; crit feedback in every combat genre (02 s.4) |
| 5 | `explosion/small:fire:toon:damage` | explosion rank 2, weight 5; supply 14/14 |
| 6 | `explosion/large:fire:stylized_realistic:game_changer` | rank 2; Overwatch-like reference breakdown (03) |
| 7 | `explosion/large:fire:realistic:game_changer` | rank 2; first Blender flipbook test |
| 8 | `explosion/magic:arcane:toon:damage` | rank 2, magic variant |
| 9 | `slash/arc:physical:toon:basic` | slash rank 3, weight 5 (199K-view tutorial) |
| 10 | `slash/arc:fire:toon:damage` | rank 3; "fire slash" phrase pattern (04 A2 note) |
| 11 | `slash/arc:lightning:anime:damage` | rank 3; anime style probe |
| 12 | `slash/spin:physical:stylized_realistic:damage` | rank 3 |
| 13 | `projectile/orb:fire:toon:damage` | projectile rank 5 + fire rank 4 (fireball) |
| 14 | `projectile/orb:ice:toon:damage` | rank 5; ice rank 14 |
| 15 | `projectile/bolt:lightning:toon:damage` | rank 5; lightning rank 9 |
| 16 | `projectile/orb:arcane:toon:damage` | rank 5; magic missile |
| 17 | `projectile/arrow:physical:stylized_realistic:basic` | rank 5; archer/ranged |
| 18 | `projectile/tracer:physical:realistic:basic` | rank 5; bundle/gun_shot |
| 19 | `muzzle/gun:physical:realistic:basic` | muzzle in rank 5 bundle (Arsenal 30); bundle/gun_shot |
| 20 | `impact_surface/bullet:physical:realistic:basic` | bundle/gun_shot end (concrete, metal, wood, dirt via `surfaces`) |
| 21 | `muzzle/magic:arcane:toon:basic` | bundle/spell_bolt start |
| 22 | `environment_loop/campfire:fire:stylized_realistic:idle` | fire rank 4 (campfire, torch) |
| 23 | `environment_loop/torch:fire:toon:idle` | fire rank 4 |
| 24 | `status/burn:fire:toon:basic` | status rank 10; burn in 11/14 games |
| 25 | `death/dissolve_out:fire:toon:basic` | dissolve rank 6 (716K-view tutorial) |
| 26 | `spawn/dissolve_in:arcane:toon:basic` | rank 6 |
| 27 | `shield/dome:arcane:toon:defensive` | shield rank 7, weight 4 |
| 28 | `shield/hex:tech:sci_fi_holo:defensive` | rank 7; force-field tutorials; sci-fi style probe |
| 29 | `magic_circle/ground:arcane:toon:defensive` | magic circle rank 8, weight 4 |
| 30 | `magic_circle/summon:holy:toon:damage` | rank 8; bundle/summon |
| 31 | `sky_strike/lightning_strike:lightning:toon:damage` | lightning rank 9 |
| 32 | `chain/lightning:lightning:toon:damage` | rank 9 (chain lightning) |
| 33 | `aura/power:fire:anime:defensive` | aura rank 10, weight 4 |
| 34 | `heal/burst:holy:toon:defensive` | rank 10; heal in 11/14 games |
| 35 | `status/poison:poison:toon:basic` | status rank 10; poison 11/14 games |
| 36 | `status/chill:ice:toon:basic` | slow/chill 13/14 games |
| 37 | `status/stun:neutral:toon:basic` | stun 13/14 games |
| 38 | `status/freeze:ice:toon:basic` | freeze 9/14 games; shatter proc |
| 39 | `smoke_cloud/puff:neutral:toon:basic` | smoke rank 11, weight 4 |
| 40 | `smoke_cloud/dust:earth:stylized_realistic:basic` | rank 11 |
| 41 | `beam/laser:tech:sci_fi_holo:damage` | beam rank 12, weight 3.5 |
| 42 | `beam/pillar:holy:toon:game_changer` | rank 12 (vertical beam 58K views) |
| 43 | `portal/vertical:arcane:toon:idle` | portal rank 13 (88K views) |
| 44 | `teleport/blink:arcane:toon:basic` | rank 13 |
| 45 | `nova/ring:ice:toon:damage` | ice rank 14 (frost nova; "冰霜新星" in the spec) |
| 46 | `pickup/coin:neutral:toon:idle` | pickup rank 15, weight 3.5 |
| 47 | `pickup/collect_burst:neutral:toon:basic` | rank 15 |
| 48 | `loot_beam/rare:neutral:toon:idle` | rank 15 (loot drop 58K views; rarity is a variant) |
| 49 | `ground_slam/slam:earth:toon:damage` | rank 16, weight 3.5 |
| 50 | `aoe/circle:fire:toon:damage` | rank 16; AoE circle 13/14 games |
| 51 | `vortex/tornado:wind:toon:damage` | rank 17 |
| 52 | `vortex/tornado:fire:toon:game_changer` | rank 17 (fire tornado 108K views) |
| 53 | `splash/splash:water:toon:basic` | water rank 18 |
| 54 | `weather/rain:water:realistic:idle` | weather rank 19 |
| 55 | `weather/snow:ice:toon:idle` | rank 19 |
| 56 | `sky_strike/meteor:fire:toon:ultimate` | meteor rank 20 (70K views); bundle/meteor_strike |
| 57 | `dash/dash:wind:toon:basic` | movement trails rank 21 |
| 58 | `movement/land:earth:toon:basic` | rank 21 |
| 59 | `telegraph/circle:neutral:toon:idle` | rank 24; needed by bundle/meteor_strike |
| 60 | `level_up/ring:holy:toon:damage` | in rank 15 group |

Not in the first 60, next candidates: blood splatter (rank 23, age-rating dependent), fireworks (rank 25), screen
effects (rank 26, often code), reactions (genre-specific), low_poly and pixel_3d style passes of the top 10 cells.
