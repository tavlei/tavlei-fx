# tavlei-fx taxonomy research 02: what games actually need (demand side)

Scope: abilities, damage types, delivery shapes, status effects, non-combat feedback, genre needs, taken from the design of real games.
Date: 2026-12-04. Research only.

## Method and confidence

- **[V]** = verified against a page fetched/seen via search snippets in this session (URL given).
- **[K]** = from the author's general knowledge of the game, not re-checked online. Treat as unverified.
- Counts in sections 1-3 are the author's tally over a fixed sample of games. They are for ranking only, not exact statistics. Borderline cases are marked "partial".
- Sample of 14 "games": WoW (World of Warcraft), Dota 2, League of Legends (LoL), Path of Exile (PoE), Diablo IV (D4), Genshin Impact, Pokemon, Elden Ring/Dark Souls (ER/DS), Baldur's Gate 3 / D&D 5e (BG3/5e), Hades, Vampire Survivors-likes (VS), shooters (generic), survival/crafting (generic), platformers/casual (generic).
- The last three are genres, not a single game, so they are only used for shapes, statuses and non-combat (sections 2-5), not for the element table.

## Sources

Verified [V] (searched in this session):
- PoE ailments: https://poewiki.net/wiki/Elemental_ailments , https://pathofexile.gamepedia.com/Ailment , https://pathofexile.gamepedia.com/Damage_type
- Genshin reactions: https://genshin-impact.fandom.com/wiki/Elemental_Reaction , https://eurogamer.net/genshin-impact-elemental-reactions-chart-guide-how-make-9326 , https://dotesports.com/genshin-impact/guides/elemental-reactions-explainer
- D&D 5e damage types: https://5thsrd.org/combat/damage_and_healing , https://dndbeyond.com/sources/dnd/br-2024/rules-glossary , https://scrollforinitiative.com/2023/08/19/a-complete-guide-to-the-13-damage-types-in-dd-part-one
- Elden Ring status buildup: https://tarnishedsaga.com/guides/status-effects , https://game8.co/games/Elden-Ring/archives/351969 , https://eldenring.fandom.com/wiki/Status_Effects
- LoL crowd control: https://wiki.leagueoflegends.com/en-us/Types_of_Crowd_Control , https://strafe.com/articles/read/lol-crowd-control-status-guide , https://lol.gamepedia.com/Crowd_control
- Dota 2 ability behaviors: https://moddota.com/abilities/ability-keyvalues , https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Scripting/Abilities_Data_Driven , https://dota2.fandom.com/wiki/Abilities

Not fetched [K] (WoW, D4, Pokemon, Hades, VS, shooters, survival, platformers): candidate URLs to verify later, unverified:
- https://warcraft.wiki.gg/wiki/Spell_schools (WoW schools), https://www.icy-veins.com/d4/ (D4), https://bulbapedia.bulbagarden.net/wiki/Type (Pokemon), https://hades.fandom.com/wiki/Boons (Hades), https://vampire-survivors.fandom.com/wiki/Weapons (VS).

---

## 1. Element / damage-type lists per game, and merged list

### 1.1 Per game

| Game | Damage types / elements | Conf. |
|---|---|---|
| WoW | 7 schools: Physical, Holy, Fire, Nature, Frost, Shadow, Arcane. Multi-school combos exist (e.g. Frostfire, Shadowflame, Spellstrike; Fel/Chaos as extra flavor) | [K] |
| Dota 2 | 3 damage types: Physical, Magical, Pure. Elements are only thematic per hero (fire Lina, ice Crystal Maiden, lightning Zeus, poison Venomancer, void, nature, dark) | [K] |
| LoL | 3 damage types: Physical, Magic, True. Themes per champion (fire Brand, ice Anivia/Ashe, lightning Ezreal-less e.g. Zeri/Kennen, shadow, light, poison, void) | [K]; CC part [V] |
| PoE | 5: Physical, Fire, Cold, Lightning, Chaos. Ailments tied to each | [V] |
| Diablo IV | 6: Physical, Fire, Lightning, Cold, Poison, Shadow | [K] |
| Genshin | 8: Pyro, Hydro, Anemo, Electro, Dendro, Cryo, Geo, Physical | [V] |
| Pokemon | 18 types: Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy | [K] |
| Elden Ring / Dark Souls | ER: Physical (Standard, Slash, Strike, Pierce), Magic, Fire, Lightning, Holy. DS adds Dark. Buildup statuses are separate (see 3) | ER statuses [V]; types [K] |
| BG3 / D&D 5e | 13: Acid, Bludgeoning, Cold, Fire, Force, Lightning, Necrotic, Piercing, Poison, Psychic, Radiant, Slashing, Thunder | [V] |
| Hades | No damage types. 9 god boon themes: Zeus (lightning/jolt), Poseidon (water/knockback), Athena (deflect/gold), Ares (blades/doom), Aphrodite (hearts/weak), Artemis (crit/arrows), Dionysus (wine/hangover), Demeter (cold/chill), Hermes (speed). Visual identity = a color + a signature status | [K] |
| Vampire Survivors-likes | No types. Weapons are themed: whip, wand (magic bolt), knife, axe, cross/boomerang, bible (orbit), fire wand, garlic (aura), holy water (ground puddle), runetracer (bouncing), lightning ring, pentagram (screen wipe), laurel (shield), death spiral. Themes = physical, fire, holy, lightning, arcane | [K] |
| Shooters | Not typed. Needs: bullet/kinetic, explosive, incendiary (fire), electric (stun/EMP), plasma/energy, cryo/frost (sci-fi), acid/toxic (gas), shock | [K] |
| Survival/crafting | Fire, cold, heat, wet, poison/toxic, radiation, electric (traps), blunt/slash/pierce. Environment-driven rather than ability-driven | [K] |
| Platformers/casual | Fire (fireball), ice (ice flower), electric, water; mostly cosmetic | [K] |

### 1.2 Merged element list with counts

Count A = formal damage/element systems (7 games with a real typed system: WoW, PoE, D4, Genshin, Pokemon, ER/DS, 5e/BG3).
Count B = thematic presence (the element is clearly used as an ability theme) in the other 7 sampled games (Dota 2, LoL, Hades, VS, shooters, survival, platformers).

| Element family | Count A (of 7) | Count B (of 7) | Notes |
|---|---|---|---|
| Fire / heat | 7 | 7 | Universal. Pyro, Fire |
| Cold / ice / frost | 6 | 6 | ER has Frostbite as a status only. Pokemon "Ice" |
| Lightning / electric | 6 | 5 | WoW has no separate school (lightning lives under Nature) |
| Physical (slash/pierce/blunt) | 6 (Pokemon only partial via Normal/Fighting) | 7 | Sub-types matter for impact FX: slash arcs, stab, blunt shockwave |
| Shadow / dark / necrotic | 4 | 4 | WoW Shadow, D4 Shadow, Pokemon Dark/Ghost, 5e Necrotic. DS Dark |
| Arcane / force / magic / psychic | 5 (WoW Arcane, ER Magic, 5e Force+Psychic, Pokemon Psychic, D4 no) | 5 | The generic "magic" violet/blue family |
| Holy / radiant / light | 3 (+ Pokemon Fairy partial) | 4 | WoW Holy, ER Holy, 5e Radiant |
| Poison / toxic / acid | 3 as damage (D4, Pokemon, 5e); more as status | 5 | 5e also has Acid. PoE Chaos is near this |
| Nature / earth / rock | 3 (WoW Nature, Genshin Geo+Dendro, Pokemon Grass/Ground/Rock) | 4 | Roots, vines, rocks, crystals |
| Water / hydro | 2 (Genshin, Pokemon) | 4 | Mostly as "wet" environment/status elsewhere |
| Wind / air | 2 (Genshin Anemo, Pokemon Flying) | 3 | Swirl, gust, tornado |
| Chaos / void / fel | 2 (PoE Chaos, WoW Fel) | 3 | |
| Thunder / sound / sonic | 1 (5e Thunder) | 2 | Shockwave rings |
| Pure / true / untyped | 2 (Dota, LoL) | n/a | No special visual; mostly white |

Key takeaway: **fire, cold, lightning, physical are the tier-1 set (all games).** Then shadow, arcane, holy, poison/acid, nature, wind, water, chaos/void.
A library covering ~10 element palettes (fire, ice, lightning, poison/acid, holy, shadow/void, arcane, nature, water, wind, plus physical impact) covers essentially every sampled game.

### 1.3 Reaction/combination systems (important for design)

[V] Genshin: 7 elements, reactions (Vaporize, Melt, Overloaded, Superconduct, Electro-Charged, Frozen, Shatter, Swirl, Crystallize, Burning, Bloom, Hyperbloom, Burgeon, Quicken/Aggravate/Spread, plus newer Lunar/Stellar variants). Each reaction has its own distinct VFX: explosion with knockback (Overloaded), crystal shard (Crystallize), dendro cores (Bloom), etc. Source: Genshin Elemental Reaction wiki above.
[V] PoE: hit of physical + fire can inflict bleed, poison, ignite at once. Ailments are tied to damage types.
[K] BG3: surfaces (oil + fire = burning surface, water + lightning = electrified, water + cold = ice surface, etc.). Surface + element interaction is the main VFX multiplier.
Implication: libraries need **element tint parameters + "reaction burst" effects**, not just a flat list of spells.

---

## 2. Delivery / shape types, merged with counts

Count is out of 14 sampled games/genres (author tally, approximate).

| Delivery / shape | Count /14 | Examples | Notes |
|---|---|---|---|
| Projectile (straight, skillshot) | 14 | LoL skillshots (Ashe arrow), Dota Magic Missile (homing), D4 Firebolt | Core primitive: trail + head + impact |
| Homing / target-locked projectile | 11 | Dota unit-target spells [V], WoW Frostbolt | Dota "Unit Target" [V] |
| Melee swing / slash arc | 13 | Soulslike weapon arcs, VS whip, Hades attack | Trail ribbon + impact |
| AoE circle at ground point (telegraphed) | 13 | Dota "AOE" behavior with radius indicator [V], Fireball, Meteor | Telegraph decal + burst + lingering |
| Nova / PBAoE around caster | 12 | Frost Nova, Slithereen Crush, VS garlic | Expanding ring |
| Dash / charge / leap / blink | 12 | LoL dashes [V], WoW Charge, Misty Step | Trail, afterimage, ground dust |
| Heal / restore | 11 | Omniknight Heavenly Grace | Rising particles, green/gold |
| Shield / barrier / ward | 11 | Pokemon Protect, Hades Athena Deflect, D4 barriers, Genshin Crystallize shield | Dome / bubble / hex shell |
| Trap / mine / persistent ground hazard | 11 | Techies mines, Caitlyn traps, Pokemon Spikes, VS holy water | Pulsing decal + trigger burst |
| Knockback / pull / knock-up (displacement) | 11 | LoL airborne types [V], Overloaded | Shockwave + dust |
| Channel / charge-up (hold) | 10 | Dota channeled [V], Solar Beam | Charge buildup particles |
| Beam / ray / laser (continuous) | 10 | Eldritch Blast, Lina Laguna Blade, Hyper Beam | Needs tiling beam + muzzle + hit spark |
| Cone / breath | 10 | Burning Hands, Flamethrower, Dragon Breath | Particle cone |
| Summon / minion / totem / turret | 10 | WoW totems, PoE minions, ER spirit ashes | Spawn portal/circle + idle FX |
| Curse / mark / debuff on target | 10 | Dota/LoL marks, PoE curses | Floating sigil above target |
| Zone / terrain surface (fire, ice, oil, poison) | 10 | BG3 surfaces, PoE ground effects | Decal + particles + interaction |
| Line / wave / rectangle | 10 | Dota Dragon Slave, LoL Lux, Hades | Wave sweeping forward |
| Aura / persistent buff around caster | 9 | Dota aura [V], PoE auras, VS garlic, BG3 Spirit Guardians | Ring + ambient motes |
| Chain / bounce | 9 | Chain Lightning, Chain Frost, Hades Zeus | Segmented bolt between targets |
| Stealth / transform / polymorph | 8 | WoW Polymorph, Wild Shape | Shimmer/dissolve |
| Orbiting projectiles | 5 | VS King Bible, PoE orbiting skills | Rotating group |
| Bouncing/boomerang/ricochet | 6 | VS Cross/Runetracer, Dota Boomerang-like | Path memory |
| Hitscan / tracer | 3 (shooters, survival guns, some sci-fi) | | Tracer line + impact |
| Toggle (on/off persistent mode) | 3 | Dota Toggle [V] | Ongoing aura state |
| Global / screen-wide ultimate | 6 | VS Pentagram, Genshin burst, Z-moves | Screen shake + vignette + cinematic |
| Meteor / orbital strike from sky | 8 | Meteor spells | Falling object + impact |

Dota 2's data model [V] is a clean reference list of targeting behaviors: No Target, Unit Target, Point, Passive, Channeled, Toggle, Aura, AutoCast, plus AoE (draws radius). LoL splits displacement into knock aside / knock back / knock up / pull [V].

Targeting modes (demand side for FX anchoring): self, unit, point, direction (skillshot), area (point + radius), line, cone, all-in-radius, global, projectile-with-path. FX must attach to caster, target, point, or travel between them.

---

## 3. Status / condition list, merged with counts and usual visuals

Count /14 as above (author tally, approximate).

| Status | Count | Seen in | Usual visual |
|---|---|---|---|
| Slow / chill | 13 | LoL slow [V], PoE Chill [V], WoW Frost slow, Hades Chill | Blue frost mist, icy feet, blue tint |
| Stun | 13 | LoL [V], Dota, WoW | Stars/orbit above head, flash on hit, hit-stop |
| Haste / speed buff | 13 | WoW, Dota, Hades Hermes | Speed lines, afterimages, wind swirl at feet |
| Burn / ignite DoT | 11 | PoE Ignite [V], Genshin Burning [V], BG3 | Flames on body, ember trail, orange glow |
| Poison DoT | 11 | PoE [V], ER [V], D4, Pokemon, BG3 | Green mist/bubbles, green tint, drip |
| Shield / barrier buff | 11 | many | Dome or hex, shimmer |
| Regen / heal over time | 11 | many | Slow green/gold motes, plus signs |
| Root / snare | 11 | LoL Root [V], WoW Entangling Roots | Vines/roots/ice from ground at feet |
| Weaken / vulnerable / armor break | 11 | PoE Shock [V] (take more damage), Hades Weak, ER Frostbite [V] | Cracked shield icon, red downward arrows, jagged tint |
| Freeze (full immobilize) | 9 | PoE Freeze [V], Genshin Frozen [V], Pokemon | Ice block / encase, blue, frozen shader, shatter on hit |
| Shock / paralysis | 8 | PoE Shock [V], Pokemon Paralysis, Genshin Electro-Charged [V] | Electric arcs crawling over body, yellow sparks |
| Charm / fear / taunt (forced action) | 8 | LoL [V], WoW, BG3 | Hearts (charm), shaking/dark purple (fear), red aura (taunt) |
| Curse / mark / doom | 8 | Hades Doom, WoW, PoE | Floating rune/sigil, purple smoke |
| Invulnerable / stasis | 8 | LoL Stasis [V], WoW Ice Block | Gold/white glow, bubble, desaturate |
| Bleed | 7 | PoE [V], ER Blood Loss [V], D4, WoW Rend | Red drips/splatter, burst at proc (ER burst) |
| Sleep / drowsy | 7 | LoL Drowsy/Sleep [V], ER Sleep [V], Pokemon | "Zzz", purple mist, head droop |
| Invisible / stealth | 7 | many | Fade/shimmer, noise distortion |
| Airborne / knock-up | 6 | LoL [V] | Dust ring, lift + shadow shrink |
| Silence | 6 | LoL Silence [V], WoW, BG3 | Mouth icon, X over caster icon |
| Blind / miss | 6 | LoL Blind, BG3 Blinded, Pokemon accuracy | Dark swirl at eyes, black tint |
| Petrify / stone | 4 | WoW, BG3 | Gray stone shader, cracks |
| Confusion | 4 | Pokemon, BG3, WoW | Spiral/stars, swirling |
| Wet (hydro) | 3 (but central in elemental systems) | Genshin Hydro aura [V], BG3 Wet | Water sheen, drips; prerequisite for lightning/frost |
| Madness / frenzy | 3 | ER Madness [V] (yellow flame), LoL Berserk [V] | Yellow flame, twisted veins |
| Death blight / instant-kill meter | 1 | ER [V] (black roots impale) | Rare, big spectacle |
| Hunger/Cold/Heat/Radiation/Infection | survival only | survival genre [K] | Screen-edge vignettes, breath fog, shiver |

### 3.1 Notes about statuses that matter for tooling

- [V] ER, PoE use **buildup meters** (hidden meter fills, effect pops when full). VFX needs a "proc burst" separate from the "ongoing" look. ER examples: Poison green mist, Scarlet Rot red mist, Frostbite blue-white mist, Sleep purple mist, Madness yellow flame, Death Blight black root (game8 page).
- [V] LoL categorizes CC as: airborne (knock aside / back / up / pull), blind, cripple, disarm, disrupt, drowsy/sleep, forced action (berserk, charm, flee, taunt), ground, kinematics, knockdown, nearsight, root, silence, polymorph, slow, stasis, stun, suspension, suppression. Many are icon-only in practice. The ones needing VFX are stun, slow, root, charm, fear, sleep, suppression, airborne, stasis, polymorph.
- [V] PoE separates **damaging ailments** (ignite, bleed, poison) from **non-damaging** (chill, freeze, shock, scorch, brittle, sap). Non-damaging ones need clear readable marks.
- Status icon + body FX + ground FX + sound is the standard 4-layer pattern. Duration and stacks should be shown (stack count, fading).

---

## 4. Non-combat game needs

| Group | Items | Source / frequency |
|---|---|---|
| Pickups & collectibles | Coins, gems, XP orbs (magnet to player), health/mana orbs, ammo, keys, power-ups, crates/loot drops | VS, Hades, platformers, Diablo, shooters: every sampled game |
| Rarity tiers | Typical color ladder: gray, white, green, blue, purple, orange/gold, (red/cyan mythic). WoW: Poor/Common/Uncommon/Rare/Epic/Legendary. D4: Normal/Magic/Rare/Legendary/Unique/Mythic. PoE: Normal/Magic/Rare/Unique. Genshin: 1-5 stars. Needs beams of light, drop glow, pillar, sparkle, sound by tier | [K] |
| Level-up / progression | Level-up burst/ring, stat gain popups, achievement unlocked, quest complete | Every RPG, VS, platformers |
| Interaction feedback (in-world UI) | Interactable highlight/outline, "press E" glow, selection ring/decal, target reticle, quest marker beam, ping, waypoint, cooldown/ability ring | Dota/LoL selection and range rings [K], Genshin quest markers |
| Damage feedback | Floating damage numbers, crit pop, block/parry spark, hit flash, hit-stop, screen shake, vignette on low HP | All combat games |
| Death / spawn / respawn | Death dissolve/ash, ragdoll, soul, respawn portal, checkpoint/save bonfire | ER bonfire, Hades, shooters |
| Teleport / portals / doors | Portal swirl, waypoint, fast travel, door open dust | WoW, D4, Genshin |
| Environment: fire & light | Campfire, torch, brazier, candle, lantern, fireflies, glowing mushrooms/crystals | Survival, ER, Hades, platformers |
| Environment: weather | Rain, snow, fog, storm/lightning, wind, dust, sandstorm, ash, leaf fall | Survival, open-world, Pokemon weather moves |
| Environment: ambient/destruction | Water splash/ripples, smoke, steam vent, sparks, dust, debris, falling rocks, destructible props, blood decals, scorch decals | Shooters (impacts per surface), survival |
| Impact per surface (shooters) | Bullet hit decals + particles for concrete, metal sparks, wood chips, dirt, water, flesh, glass shards, sand | Shooters [K] |
| Weapon feedback (shooters) | Muzzle flash, shell ejection, tracer, smoke trail, rocket trail, explosions (small/medium/large), grenade, flashbang, shockwave | Shooters |
| Resource gathering (survival/crafting) | Tree chop chips, rock mining sparks, harvest pop, crafting complete, build placement ghost, cooking steam | Survival |
| Movement polish | Footstep dust, jump/land dust, slide, sprint trail, water splash, swim bubbles, ledge grab | Platformers, all 3D |
| Buffs seen in world | Power-up glow/aura (Mario star sparkle), mount summon, food buff | Platformers/casual |

---

## 5. Genre to most needed effect types

| Genre | Highest-demand effect types (ordered) |
|---|---|
| MOBA (Dota, LoL) | Projectiles with skillshot telegraph, AoE circle and indicator, CC marks (stun, slow, root, taunt), dashes, shields, summons, auras, global ultimates, ping and selection decals |
| ARPG (Diablo, PoE, Hades) | Elemental projectiles, AoE novas, chain lightning, ground zones, DoT overlays (burn, poison, bleed, chill), loot beams by rarity, crit/hit-flash, minion summons, buff auras, level-up |
| Action RPG / soulslike (Elden Ring) | Weapon trails/slash arcs, parry/block sparks, status procs (rot, frost, bleed burst, madness flame), bonfire/checkpoint, boss telegraphs, magic casts (comet, glintstone), death FX |
| Gacha / element RPG (Genshin) | Element auras, reaction bursts, elemental skill + ultimate cinematics, shards/shields, swirl, quest markers |
| Tactical / CRPG (BG3, 5e) | 13 damage-type spells (each cone/AoE/ray/bolt), surfaces (oil, ice, fire, poison), conditions overlays, concentration markers, buffs, healing, summons |
| Monster-battle (Pokemon) | 18-type attack animations (hit, projectile, beam), weather, status icons and small overlays, stat up/down arrows, faint FX |
| Survivors-like (VS) | Many cheap, low-cost-per-instance effects: orbiting, bouncing, projectiles, auras, puddles, screen wipe, pickups (XP gems, magnet), damage numbers, evolution flash. **Heavy instancing / pooling is the key requirement** |
| MMORPG (WoW) | School-colored spells (7), buffs/debuffs on bodies, auras, totems, class abilities, mounts, level-up, loot rarity glows, portals |
| Shooter (FPS/TPS) | Muzzle flash, tracers, per-surface impacts and decals, explosions, shell casings, blood, smoke, hit markers, grenade/fire |
| Survival / crafting | Campfire/torch/lantern, weather, water interaction, harvesting chips, cooking steam, build placement, hunger/cold overlays, animal hits, smoke, gather sparkle |
| Platformer / casual | Pickup sparkle and coin burst, power-up glow, jump/land dust, checkpoint, level complete confetti, simple fire/ice/electric hazards, UI burst |
| Co-op / puzzle / adventure (relevant to studio's unplug) | Interaction highlight, door/portal, electric sparks/short-circuit, smoke, steam, sparkle, simple dissolves |

---

## 6. Summary of what a taxonomy needs (for the next step)

Suggested axes, based on the above (author synthesis):
1. **Element/theme** (palette + particle flavor): fire, ice, lightning, poison/acid, holy, shadow/void, arcane, nature, water, wind, physical, plus neutral.
2. **Delivery/shape** (section 2): projectile, beam, cone, AoE circle, nova, line, chain, dash, summon, shield, aura, trap, zone, channel, displacement.
3. **Phase**: telegraph, cast/charge, travel, impact, linger/residual, end.
4. **Status overlay on a body**: ongoing look + proc burst + stack indicator (section 3).
5. **Non-combat**: pickup, rarity, level-up, interaction, environment, weather, surface impact.
6. **Anchor**: caster, target, point, between two, screen-space.

Highest-priority first set (covers most sampled games): fire/ice/lightning/poison/holy/shadow/arcane/physical x {projectile, impact burst, AoE circle, nova, beam, chain, cone, aura, DoT overlay, buff/heal, shield} + pickups/rarity/level-up + hit sparks + muzzle/impact/explosion + campfire/torch/weather.

## Unverified / caveats

- All [K] items above (WoW, D4, Pokemon, Hades, VS, shooters, survival, platformers rows; rarity ladders; BG3 surfaces; Dota/LoL element themes) come from memory, not checked online.
- D4 damage list (6 types) and its lack of Holy damage should be rechecked.
- Counts in sections 1.2, 2, 3 are rough author tallies; use them for ordering only.
- Genshin wiki snippets mention newer reaction families (Lunar-Charged, Stellar-Conduct etc.) that I could not confirm in detail; treat as version-dependent.
