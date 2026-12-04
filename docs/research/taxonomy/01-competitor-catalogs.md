# 01. Competitor catalogs: what existing 3D game VFX packs and libraries contain

Research date: 2026-12-04. Method: Keenable search + page fetch only. Counts come from store listings, READMEs and
search snippets; marked **unverified** where I could not open the primary page or where figures conflict.
Scope: supply side only (what exists). Taxonomy design is out of scope here.

Source codes used in the merged section (14 "catalog-bearing" sources, N = 14):
PD = Pixel Dreamer, PX = pixelfx, RS = rollshade, ET = Epic Toon FX (Archanor), HV = Hovl Studio, GA = Gabriel Aguiar,
CF = Cartoon FX Remaster (JMO), SY = Synty POLYGON Particle FX, FB = Fab/Niagara packs (aggregate of several listings),
EM = Ember VFX 3D, RW = Raw Signal FX, LP = Low Poly VFX Kit (EH98), VT = EpicToon VFX (volthera), TP = Particle VFX Complete (Taproot).

---

## 1. Per-source catalogs

### 1.1 Pixel Dreamer VFX Collection (Godot 4)  [PD]
- URL: https://pixeldreamerstudio.com/p/vfxcol ; https://pixeldreamerstudio.itch.io/vfx-collection-godot4
- Effect count: 1,489 effects / 42 packs (site, Nov 2026); itch page later says 1,636 effects / 44 packs (grew from 566 in weeks). Count is a moving target.
- Style: "Stylized" + "Retro PSX" + "Modern" looks per pack; Pixel Art 3D pack (4-colour palette, dithering); 2D scenes (214 ready-made, 108 pixel art). Not realistic-first.
- Price: $24.99+ for the collection (the 39-40 packs sold separately total ~$181.61 per page; itch page says $87.60, conflicting, **unverified**). Every pack is also sold alone (~$3-6 on itch).
- Delivery: each effect is a `.tscn` scene; "resize, tilt, aim, tone down with one line of code"; effect browser + editor dock; `catalog.json` + `AGENTS.md` in some packs (Pixel Art 3D) so coding assistants can place effects.
- Pack list verbatim (name: count), from the product page:
  Essentials 30; Arcane 14 (later +25 more in 5 colours); Holy & Light 38; Xianxia 37; Japanese 37; Water 60; Dark & Shadow 36; Projectiles 36; Cozy 29; Elemental 3D 10; Elemental 2D 10; FPS Gun 39; Pixel Art 40; Telegraphs (AoE) 35; Horror 45; Status Effects 30; Movement 31; Nature & Druid 31; Combat Defense 29; Racing & Kart 28; City Builder 31; Dungeon Traps 27; Fishing 25; Naval & Pirate 24; Zombie & Survival 25; Festival & Fireworks 27; Tower Defense 29; Crafting & Gathering 28; Cooking & Kitchen 23; Farming & Harvest 23; Emote Bubbles 21; Medieval Siege 33; Sports & Ball 32; Stealth & Detection 30; Winter & Christmas 32; Underwater 25; Modern Battlefield 29; Sci-Fi & Energy 33; Spawn, Death & Respawn 34; Weather & Storms 29; Ice, Wind & Earth 36. Later additions: Explosions & Ground 46, Rewards & Progress 39, Card Game VFX & Shaders, Underwater Action, vfx60 presets.
- Type/role tags seen: ONE-SHOT (`play()`) vs LOOPING (Dark & Shadow pack); three-beat projectile **CAST -> FLY -> HIT** (Projectile & Cast pack, `fx.launch(target)`); `apply()` / `remove()` + duration + glowing outline on character (Status); `trigger()` + `triggered` signal, "warns, fires, then rests" (Dungeon Traps, Telegraphs); `modern / retro PSX` look switch.
- Element/colour variants verbatim (examples): Fireball (Orange, Blue, Green); Ice Shard (Ice, Crystal); Lightning Bolt (Storm, Yellow, Violet); Arcane Missile (Violet, Cyan, Pink); Holy Lance (Gold, White); Shadow Bolt (Void, Crimson, Necro); Slash Wave (Fire, Frost, Storm, Void, Holy). Holy pack: "gold, white, azure and emerald".
- Sample sub-lists: Ice/Wind/Earth = ICE (Frost Bolt, Ice Nova, Ice Wall, Ice Spike Line, Frost Breath Cone, Ice Armor, Ground Freeze, Ice Crystal Burst, Ice Needle Rain, Freeze Encase), WIND (Wind Slash Arc, Gust Push Cone, Cyclone, Wind Wall, Levitate, Blade Storm, Air Jump, Air Ball Shot, Wind Dash Line), EARTH (Fissure Line, Rock Wall Rise, Stone Fist, Earthquake Ring, Orbiting Rocks, Quicksand, Meteor Rock, Stone Armor, Amber Crystal Burst).
- Verified: product page fetched. Gumroad/ArtStation/itch pages agree on structure. Counts differ across pages (see above).

### 1.2 pixelfx (2D pixel art, JS code)  [PX]
- URL: https://github.com/patch-gg/pixelfx ; catalog https://github.com/patch-gg/pixelfx/blob/main/docs/CATALOG.md ; https://pixelfx.io/effects
- Effect count: 232 effects / 20 categories at the 30 Oct 2026 announcement; 244 / 21 categories in the README by 7 Nov 2026 (the 21st is "moves", 12 full character moves; ~61 other effects pair with moves).
- Style: pixel art, 2D, code-drawn (no images); palette ramp option (27 palettes in the gallery); exports sprite sheets for Godot/Unity/GameMaker etc. MIT. Free. Included here as a **taxonomy** reference, not a 3D competitor.
- Categories verbatim (count: members), from CATALOG.md:
  moves 12 (Arrow shot, Dash strike, Earth stomp, Fireball throw, Ground pound, Holy smite, Ice lance throw, Lightning call, Meteor call, Pistol shots, Rocket launcher, Sword combo);
  fire 12 (Brazier, Campfire, Candle, Fire breath, Fire ring, Fire tornado, Fireball, Flame pillar, Flamethrower, Meteor, Spirit flame, Torch);
  explosions 12 (Barrel explosion, Big explosion, Cartoon POW, Dirt explosion, Firework burst, Firework rocket, Grenade, Implosion, Nuke, Plasma explosion, Explosion, Smoke bomb);
  water 12 (Bubbles, Drip, Fountain, Geyser, Rain splash, Ripples, Splash, Water jet, Water orb, Waterfall, Wave crash, Whirlpool);
  ice 10 (Blizzard vortex, Freeze, Frost breath, Frost nova, Ice crystal, Ice lance, Ice shatter, Ice spikes, Icicle fall, Snowflake burst);
  lightning 11 (Ball lightning, Chain lightning, Charge up, Electrified, Lightning strike, Plasma ball, Spark arc, Storm cloud, Tesla coil, Thunderclap, Zap hit);
  sci-fi 12 (EMP blast, Energy core, Force field, Glitch, Hologram, Jetpack, Laser grid, Scanner, Teleporter pad, Tractor beam, Warp in, Warp out);
  melee 12 (Claw swipe, Dagger flurry, Double slash, Hammer smash, Heavy cleave, Scythe reap, Spear sweep, Spin slash, Sword slash, Thrust, Uppercut, Whip crack);
  impacts 11 (Blunt hit, Bullet impact, Critical hit, Ground slam, Heavy landing, Hit flash, Hit spark, Impact frame, Parry, Ricochet, Shield block);
  projectiles 13 (Arrow, Bullet tracer, Cannon shot, Energy disc, Signal flare, Homing missile, Laser bolt, Magic missile, Pistol shot, Shotgun blast, SMG burst, Plasma shot, Rocket);
  spawn & death 10 (Coin drop, Disintegrate, Dissolve burn, Egg hatch, Poof, Respawn beam, Shatter death, Soul rise, Spawn portal, Summon rise);
  arcane 12 (Arcane beam, Arcane missiles, Arcane orb, Blink in, Blink out, Magic circle cast, Mana burst, Portal, Rune circle, Spell charge, Star fall, Time stop);
  holy 10 (Blessing, Divine shield, Feather burst, Halo, Heal, Healing ring, Holy pillar, Resurrection, Smite, Sunburst);
  shadow 12 (Black hole, Curse, Dark explosion, Eclipse, Grasping hands, Hex sigil, Life steal, Necro skulls, Shadow flames, Shadow tendrils, Soul drain, Void orb);
  status 13 (Bleeding, Burning, Charmed, Confused, Cursed, Frozen, Haste, Petrified, Poisoned, Rage, Sleep, Slowed, Stunned);
  nature 13 (Acid splash, Boulder, Earth spike, Healing bloom, Leaf storm, Poison cloud, Quake, Root snare, Spore burst, Thorns, Tornado, Toxic puddle, Vine whip);
  weather 12 (Aurora, Blizzard, Cherry blossoms, Clouds, Falling leaves, Fireflies, Fog, God rays, Rain, Shooting stars, Snow, Storm);
  ui 12 (Achievement, Coin collect, Combo counter, Confetti, Countdown, Crit number, Damage number, Exclamation, Health bar hit, Heart lost, Level up, Quest complete);
  pickups 11 (Chest open, Coin spin, Collect burst, Crystal shard, Gem spin, Heart pickup, Key glint, Loot beam, Potion, Power star, XP orb);
  transitions 10 (Blinds, Burn away, CRT off, Diamond wipe, Glitch wipe, Iris, Pixel dissolve, Shatter wipe, Slash wipe, Star iris);
  critters 12 (Bat, Bird, Butterfly, Eyeball, Fish school, Flying skull, Frog, Ghost, Jellyfish, Slime, Snake, Wisp).
- Implementation taxonomy: "pure" effects `draw(p, t, o)` (loops tile seamlessly) vs "simulated" effects `create(o)` stepped at 120 Hz; two buffers (color + additive light); seeded randomness; palette ramp; faces right by default; stand-in character 24x38 px for hits/auras/status.
- Verified: CATALOG.md fetched in full.

### 1.3 rollshade (three.js, WebGPU/TSL)  [RS]
- URL: https://github.com/tsuyatt/rollshade ; https://www.npmjs.com/package/rollshade ; https://rollshade.tsuyatt.com/ (guide, gallery, llms.txt)
- Count: 46 moves x 11 elements (each with seeded variations) + 11 status effects + 9 placeable loops. Exports CC0 per site; package MIT.
- Style: stylized spell VFX with bloom + camera shake; `plain` element = metal sparks/dust for no-magic games. Free.
- Elements verbatim (11): plain, fire, ice, thunder, wind, earth, water, light, dark, poison, arcane. Any element accepts custom `color`.
- Move recipes verbatim (46), grouped by "kind":
  - magic (21): projectile, lance, beam, explosion, pillar, meteor, nova, barrier, shockwave, summon, missiles, tornado, storm, drill, torrent, pillars, nine, chain, bind, prison, pyramid
  - blade (13): slash, swipe, rising, cleave, combo, wave, dash, flurry, thrust, spin, cross, smash, iaido
  - fists and kicks (8): strike, rush, uppercut, kick, heel, palm, tackle, pound
  - support (3): heal, buff, warp; event (1): finale
- Status effects verbatim (11, default element): burn (fire), freeze (ice), shock (thunder), poison (poison), petrify (earth), dissolve (fire), appear (arcane), bless (light), curse (dark), shield (water), stun (light). Some follow a `progress` value (creep up from feet); some shatter/crumble on stop.
- Placed loops verbatim (9, default element): torch (fire), campfire (fire), candles (fire), portal (arcane), sigil (arcane), savepoint (light), barrier (light), aura (fire; follows an Object3D), beacon (light).
- Three effect "kinds" with different APIs: Moves (one-shot, `fx.play`), Status on a character (`fx.status`, handle `.stop()`), Placed loops (`fx.loop`, handle `.stop()`).
- Anchors/events: `from`/`to` accept Vector3 or Object3D (tracked each frame; some recipes lock the target at cast); hit events carry `power`, `role`, suggested shake and hit-stop; warps emit `vanish`/`appear`; positions in metres, characters assumed 1.8 m. Recipe table columns: recipe, kind, from (caster's hand / chest), to (target / direction), what happens.
- Gallery also lists 27 looping TSL shaders: Sparkle, Dark aura, Fire, Ice, Electric, Holy, Poison, Hologram, Dissolve, Water, Shield, Cosmic, Lava, Glitch, Toon, Iridescent, Heal, Shadow, Arcane, Petrify, Explosion, Thruster, Smoke & dust, Tornado, Sparks (25 names seen in snippet; count of 27 **unverified**).
- Ships `llms.txt` / `llms-full.txt` (agent-oriented docs). Verified via search snippets of README, guide, llms.txt.

### 1.4 three.quarks (three.js particle engine)  [not counted in N]
- URL: https://github.com/Alchemist0823/three.quarks ; docs https://docs.quarks.art/docs ; editor https://quarks.art/create ; demo https://demo.quarks.art/
- It is an engine plus editor, **not a content catalog**: no fixed effect list found. Examples live in `packages/quarks.examples` (vanilla.html WebGL, vanilla-webgpu.html, benchmark.html); individual example names **unverified** (could not open the folder). Doc examples named: fire, explosion, smoke, rain, magical auras, sparks.
- Taxonomy-relevant facts: emitter shapes (Point, Circle, Sphere, Cone, Rectangle, Grid, Hemisphere, Donut, Mesh Surface); render modes (BillBoard, StretchedBillBoard, Mesh, Trail); 20+ behaviours (SizeOverLife, ColorOverLife, ApplyForce, Noise...); `looping` + `duration` + `emissionBursts` (loop vs burst); sub-emitters; sprite-sheet animation; JSON serialization; Unity Shuriken import; packages quarks.core, quarks.r3f, quarks.nodes (WebGPU compute, experimental). MIT.

### 1.5 Epic Toon FX (Archanor VFX, Unity)  [ET]
- URL: Unity Asset Store `epic-toon-fx-57772`; list at https://assets-1.gitbook.io/assets/epic-toon-fx.md (mirror)
- Count: 1,213 cartoony effects (each type may have colour variations). Style: cartoon/toon. Price: ~$40 (listing shows $40 at -50%; **unverified** current). 6,660 favourites on listing.
- Categories verbatim (type counts in brackets):
  - Combat: Blood (13), BombFuse (2), Brawling (10), Death (10), Decals (8), Explosions (39), Explosions Misc (18), Explosions Text (24), Flamethrower (3), Giblets (6), Magic (12), Missiles (29), Muzzleflash (26), Nova (4), Shield (1), Sword (12)
  - Environment: Bubbles (3), Confetti (3), Dust (4), Fire (22), Fireflies (1), Fireworks (2), Fog (4), Lightning (5), Smoke (10), Sparks (3), Stars (5), Underwater (4), Water (15), Weather (20)
  - Interactive: Cards (4), Emojis (51), Feathers (2), Flares (2), Healing (10), Hearts (5), Level Up (2), Loot (9), Money (12), Portals (6), Powerups (9), Sparkle (3), Stars (5), Trails (5), Warning (4), Zone (4)
- Interesting: 3-level hierarchy (Combat / Environment / Interactive) = role-based top level.
- Related (same publisher): Polygon Arsenal ("over 1,300" low-poly effects, ~$40), Pixel Arsenal (528 cartoon particle effects), Magic Arsenal ($30), Toon FX ($10), Hyperbit Arsenal ($25).

### 1.6 Hovl Studio (Unity, Fab/Unreal ports)  [HV]
- URLs: publisher https://assetstore.unity.com/publishers/28391 ; Epic Toon VFX 4 https://assetstore.unity.com/packages/vfx/particles/epic-toon-vfx-4-fire-and-water-effects-279952 ; bundle list https://mightyassetdeals.com/asset/376434-vfx-master-library-complete-10-years-collection
- Style: mostly toon/stylized, plus realistic lines (realistic explosions, Realistic Lightning VFX $39, Nuclear explosion, realistic water splash). Prices: Epic Toon VFX $18, VFX 2 $30, VFX 3 $22, VFX 4 $23 (12 effects / 17 prefabs); Stylized Spells packs ~$39 (27 spells with SFX; Poison Spells 20 spells). "VFX Master Library - Complete 10 Years Collection": $650 (50% off $1,300).
- Library content groups (store-page "what you get", verbatim): Projectiles (AAA, Toon, MOBA, Sci-fi); Explosions (Realistic, Stylized, Nuclear); Magic effects (circles, spells, hits, shields); Auras and character effects; Portals and environment effects; UI / fullscreen / scanner effects; Lasers, beams, impacts; Weather effects (snow, sand, wind); Stylized and realistic shaders.
- Pack names in the Master Library (verbatim, ~90): 3D Explosions for VR; 3D Fire and Explosions; 3D Lasers Pack; 3D Toon Lasers; AAA Projectiles Vol 1/2; Anime effects pack; AOE Magic spells Vol.1; Archer skills pack; Auras pack 1/2/3; Background VFX 1/2; Better glowing orbs 1/2; Black mage spells; Butterflies; Chain spell; Chinese cultivators auras; Confetti; Dungeon Traps; Edge Detection; Epic Toon VFX 1-4; Farming effects pack; Flammable spider web; Fullscreen effects; Glowing orbs Vol 1-4; HQ Crystals; HQ mass effects; HQ Portals; HQ skills and spells; IceAndSnow; Jet engine effects; Liquid potion shader; Liquid toon VFX; Magic circles Vol 1-4; Magic hits; Magic Shields Pack; Magic swords VFX; Map scanner VFX; Map Track Markers; MOBA projectiles; MOBA Spells 1/2; MoonSwords; Muzzle flashes; Nuclear explosion; PBR Fantasy staff; Portal effects; Realistic diamond shader; Realistic water splash; Root effects; RPG VFX Bundle; Sand Effects pack; Sci-fi effects 1/2; Snow VFX; Sword slash VFX; Target projectiles; Targets pack; Toon nuclear explosion; Toon portals; Toon projectiles 1/2; Ultimate Aura VFX Pack; Way points; Weapon and character effects; White mage spells; Wind Tornado; Wizard spells pack.
- "Spells Pack 2" split by element, verbatim: Fire Spells, Ice Spells, Arcane Spells, Storm Spells, Light Spells, Dark Spells, Nature Spells, Shadow Spells, Water Spells, Sand Spells, Astral Spells, Wind Spells, Projectiles.
- Typical triple per projectile pack (Fab "Niagara Projectiles" bundle): projectile + hit effect + flash effect (246 VFX = 82 x 3).
- Pipeline support: Built-in, URP, HDRP; many packs include SFX. Verified: store-page snippets only; per-pack counts for Epic Toon VFX 1-3 **unverified**.

### 1.7 Gabriel Aguiar Prod (Unity VFX Graph / Shader Graph)  [GA]
- URLs: https://gabrielaguiarprod.com/product-page/unity-vfx-graph-ultra-mega-pack-v1 ; https://assetstore.unity.com/packages/slug/251038 ; Mega Pack V1 https://gabrielaguiarprod.com/product-page/unity-vfx-graph-mega-pack-v1
- Count: "+480 effects" (store mirror) / "+620 effects" (author site) for the Ultra Mega Pack (Mega Packs Vol 1-4); another mirror says +360. Conflicting; **unverified**. Mega Pack V1 alone: +130. Price: Ultra Mega $95 (from $190); Mega Pack V1 $60. HDRP/URP only. Style: stylized/toon, VFX Graph.
- Categories verbatim: Stylized Fire, Stylized Smoke, Stylized Tornados, Meteor Rain, Electric Orbs, Ice Attack, Toon Blood/Liquids, Magic Orbs, Weapon Effects, Portal Effects, Loot Drop Effects, Lightning Strikes, Muzzle Effects, Hits & Impacts, Ground Slashes, Sci-Fi Shields, Orb Explosion, Sword Slashes, Stylized Laser Beams, Procedural Electricity, Flamethrower, Earthbender, Fire Attack, Stylized Slashes, Summon Creatures, Tsunami Waves, Sci-Fi Barrier, Level Up Effects, Stylized Orbs, Vertical Portals, Hits & Impacts V2, Fireworks.
- Counts per type (Ultra Mega, partial): 12 Stylized Fires; 33 Smokes; 15 Tornados; 13 Meteor Rain; 5 Electric Loops + 5 Electric Bursts; 9 Ice Attacks; 16 Toon Liquid Loops (5 Blood, 3 Water, 3 DarkOil, 2 Radioactive Waste, 3 Molten Steel) + 26 Liquid Bursts; 10 Magic Orbs; 19 Weapon Effects; 10 Portal Effects; 25 Loot Drop (levels 1-5); 12 Lightning + 18 Lightning Strikes; 10 Muzzle; 33 Hits & Impacts; 11 Ground Slashes; 8+4 Sci-Fi Shields; 19 Earthbender; 12 Fire Attacks; 12 Level Up; 12+6 Sci-Fi Barriers; 12 Stylized Slashes.
- Taxonomy-relevant: explicit **loop vs burst** split (Electric Loops / Bursts, Liquid Loops / Bursts), liquid x material matrix (Blood, Water, DarkOil, Radioactive Waste, Molten Steel), "customizable VFX Graphs" count per type (few graphs, many presets).

### 1.8 Cartoon FX Remaster (Jean Moreno / JMO Assets, Unity)  [CF]
- URLs: https://jeanmoreno.com/unity/cartoonfx ; gallery https://jeanmoreno.com/unity/cartoonfxremaster_gallery ; Free https://assetstore.unity.com/packages/vfx/particles/cartoon-fx-remaster-free-109565
- Count: 4 paid packs (CFXR 1-4), "50+ unique effects, dozens of variants" each; gallery shows 285 effects total across CFXR, CFXR2, CFXR3, CFXR4. Cartoon FX Remaster Free: 50 effects, $0. CFXR3 price $30 (third-party price site; **unverified** for others); 4-pack bundle at 20% off.
- Style: stylized/cartoon; 2D and 3D; Built-in + URP; mobile OK; HDR for bloom, camera shake, animated lights, shadow-casting smoke.
- Categories (only vague text): CFXR1 "explosions, smoke, fire, water splashes, magic, electricity, fireworks"; CFXR3 "explosions, smoke, fire, ice, light, magic, nature, electricity". Individual naming pattern seen: "CFXR Lightning Impact (Green)", "CFXR2 Enemy Explosion (Lit)", "CFXR2 Magic Explosion (Lit, Blue)", "CFXR4 Laser Impact (Orange)". So **colour and lit/unlit are name suffix variants**. No formal category list found (**unverified**).
- Tool: "Cartoon FX Easy Editor" (scale, tint, speed).

### 1.9 Synty POLYGON Particle FX Pack (Unity + Unreal + Godot/FBX)  [SY]
- URL: https://syntystore.com/products/polygon-particle-fx-pack
- Count: 120+ (store text) / 180 (older Unity description). Style: low poly. Price: $24.99 on sale ($49.99 list).
- Content list verbatim (type xN): Bubble FX x2, Gore FX x2, Cartoony FX x5, Confetti FX x2, UI FX x3, Dust FX x3, Electricity FX x2, Explosion FX x4, Fireworks FX x5, Fire FX x16, Bug FX x3, Fog FX x2, Ground FX x1, Lazer FX x1, Lightning FX x1, Impact FX x8, Nature FX x2, Loot FX x6, Pickup FX x6, Poison FX x2, Magic FX x26, Rain FX x2, Shard FX x8, Weapon FX x22, Slash FX x4, Smoke FX x8, Snow x2, Spark FX x6, Stunned FX x2, Steam FX x5, Light FX x4, Swirl FX x4, Trail FX x4, Water FX x2, Wind FX x3, Nuke FX x2.
- Note: a flat list of ~36 types ("X FX" naming); mixes material (Smoke), role (Impact, Pickup), element (Fire, Water) and shape (Swirl, Shard, Trail) in one axis. Good evidence that the market has no clean taxonomy.

### 1.10 Kripto289 (KriptoFX) Realistic Effects Pack 4 and siblings (Unity)  [not counted in N: no list]
- URLs: https://assetstore.unity.com/packages/vfx/particles/spells/realistic-effects-pack-4-85675 ; publisher https://assetstore-fallback.unity.com/publishers/5224
- Realistic Effects Pack 4: 27 effects with SFX, $42, ~7,200 favourites. Style: realistic. Features: physical projectile motion (collisions, gravity, air drag), screen-space decals, instanced rendering, "any colour in one click". Effect-name list **unverified** (not on fetched page).
- Siblings: Realistic Effects Pack 3 ($28), Mesh Effects ($23), Realistic Explosions Pack ($25), Pseudo-Volume Blood Effects, Impacts and Muzzle Flashes ($18), Magic Effects Pack 1, KWS Water System. These show kripto289's pack-by-type split: spells/projectiles, explosions, blood, impacts+muzzle flashes, mesh effects, water.
- Not "Epic Toon FX": that is Archanor VFX (see 1.5). Hovl's "Epic Toon VFX 1-4" is a different product line.

### 1.11 Fab / Unreal Niagara packs (sampled; no authoritative "top" ranking available)  [FB]
Fab store pages are JS-rendered; I could not fetch sales rankings. "Top" here = packs surfaced by search. Ranking **unverified**.
- Hovl Studio Niagara line: Niagara Projectiles Vol.1 (27 projectiles + 27 hits + 27 flashes), Vol.2 (25x3), Toon Projectiles (15x3), Toon Projectiles 2 (15x3): https://fab.com/bundles/14fd44c1-e288-4a52-875d-c9d512243811
- Gabriel Aguiar Niagara Mega Pack Vol.2: 98 effects (13 Stylized Fires, 25 Stylized Smokes, 20+8+8 Tornados, 12 Meteor Rain): https://fab.com/listings/a73d1bc2-6a91-4b8e-8954-a0851bddba98
- Combat VFX Bundle: 8 packs / 190+ effects: Bullet Impact 15, Energy Ball 25, Explosion 15, Muzzle Flash 30, Powerups 40, Reactive Shield 10, Shield 35, Sword Slash 40: https://fab.com/listings/408d22c2-2b08-4cdf-b9bf-d9dad5cb3d99
- Big Pack Magic Effects Niagara: 337 effects, split by element (Earth, Air, Ice, Fire Magic ...): https://fab.com/listings/2cca01c7-e3d0-4343-bf73-9b92b74e1fae
- Niagara Magic Projectiles VFX: 59 projectiles/casts/impacts; elements Arcane, Blood & Gore, Fire & Fireball, Heal, Ice & Ice Spike, Laser, Lava & Lava Spike, Light, Lightning, Smoke & Wind, Mud/Rock/Rock Spike/Sand, Nature & Venom, Piercing, Shadow & Void, Water & Water Spike; Casting & Impacts for Earth, Fire, Generic, Healing, Ice, Lightning, Rock, Shadow, Water: https://fab.com/listings/6a3efa41-0b13-4e9e-8c22-abc48d4d5159
- Fire and Ice Magic VFX (36 fire effects, role-structured, verbatim): Projectiles and impacts (6), Casts (5), Weapon enchantments (3), Armour enchantments (3), Weapon attacks (2), Area spells (8), Status effects (2), Looping effects (7: fire wall, ring of fire, fire tornado, fire portal, fire aura, fire shield, phoenix wings): https://fab.com/bundles/dac50db1-01b6-4dc2-8ca3-a6c1c0d56df1
- Shadowflame Fantasy (18 spells in 6 categories, verbatim): Ranged, Melee, Area, Support, Mobility, Ultimate; each spell has a timeline "anticipation, cast, impact, dissipation" and user params EffectScale, EffectDuration, ColorIntensity, ImpactIntensity: https://fab.com/listings/4c27e450-abf7-40d9-9a8a-a36ccc18f7d0
- Stylized Elemental Slash & Sword Trail: 13 elements (Fire, Ice, Lightning, Poison, Blood, Water, Wind, Smoke, Nature, Gold, Radioactive, Sci-Fi, Blue Magic): https://fab.com/listings/cec6571e-8dfc-4f7c-8acf-905f2084e447
- Realistic Fire VFX: 40 Niagara systems (realistic + magical colour variants): https://fab.com/listings/4b5f0d45-aaac-4a2e-a5b5-2d9d93523eff
- UEDEV line: Ultimate Action Niagara VFX 35+, Niagara Energy Beam Pack V2, Ultimate Scan & Screen Effects; "Niagara VFX Packs" index lists 21 products: https://uedevlabs.github.io/unreal-engine-niagara-vfx
- Seasonal/ambient: Snow, Sakura Petals, Autumn Leaves, Steam (5 systems, $20.99): https://fab.com/listings/9414ee6b-ea8d-4de3-a469-18570f50129b ; Fantasy Flower Mega Bundle: 750 Niagara systems = 15 families x 51 meshes ($99.99; family list BlackMist, BloomingMotes, Bubbles, Constellation, Crystalline, FireflySwarm, GildedBloom, Holographic, LumenLight, Mist, PixelVoxel, ProjectedGlyph, SteampunkGears, UnfoldingBloom, VineGrow): https://fab.com/listings/f555fe3a-8dd5-435e-8fb4-54a6d9949e08
- Pattern: packs are sold by *role* (projectile, shield, muzzle flash, slash, powerups) or by *element* (fire magic, ice magic), with role x element grids inside. Prices seen $9.99-$100.

### 1.12 Godot-ecosystem packs (itch.io, Godot Asset Store, Godot Asset Library)  [EM, RW, LP counted]
Godot Asset Library (godotengine.org/asset-library) itself holds **no large VFX packs**: found only YParticles3D (CPU particle GDExtension, Unlicense), Flipbook Particles (19 flipbook effects, AGPLv3), Kenney Particle Pack (80 sprites, CC0), Godot Blood Effect (MIT), PopcornFX plugin (proprietary), REEBOO free sample (3 effects, MIT). The new Godot Asset Store (store.godotengine.org, `#vfx`) carries Vefects free packs (Zap VFX 7 lightning strikes in 7 colours; Render Particles Always On Top 22; Money VFX 13; Poo VFX 20), heyheythere 2D (VFX 2D Free 4, Weather FX Free 3), Juicee (117 game-feel effects, MIT), Rokojori Action Library. Commercial packs are mostly on itch.io:
- Ember VFX 3D [EM]: 36 effects, https://inkharbor.itch.io/ember-vfx-3d. Categories verbatim: Fire (4: campfire, torch, blaze, flamethrower), Explosions (3), Smoke (2), Sparks (2), Magic (7: arcane burst, heal aura, shield bubble, portal, charge-up, orbiting orbs, teleport beam), Elemental (8: ice shatter, frost nova, lightning arc, lightning strike, poison cloud, water splash, dust cloud, steam), Hit impacts (4: sword, bullet, ground slam, muzzle flash), Pickups (1), Ambient (5: fireflies, magic sparkles, snow, leaves, ash fall). Root script params `intensity`, `tint`, `speed`, `play()/stop()`, `finished` signal; `EmberCatalog` lists effects by id. Vol. 2: 20 effects (4 fire, 5 earth, 3 water & ice, 2 air & storm, 6 magic), min price $5.40.
- Raw Signal FX [RW]: 30 effects with matched SFX, https://hopefulsham.itch.io/raw-signal-fx. Combat (7: impact hit, sword slash arc, block/parry sparks, critical burst, arrow hit, punch shock, hurt flash), Explosions (5), Magic (9: heal, buff up, debuff down, fire spell hit, ice shards, portal open, sparkle, shield bubble, teleport), Sci-fi (4), Pickups and movement (5). Each effect = particles + light flash + sound, max 220 particles / 3.5 s.
- Low Poly VFX Kit [LP]: 33 effects, https://eh98.itch.io/low-poly-vfx-kit-godot-4-33-effects. Fire 6, Smoke 5, Explosions 6, Magic 8, Hits 8. Faceted mesh particles, no textures.
- Stylized VFX Pack (REEBOO Labs): 25 effects, https://reeboolabs.itch.io/stylized-vfx-godot. Combat 8, Projectiles 2, Magic 9, World and pickups 6.
- Crisp Juice Particles (Anipixels): 41 effects as 2D + 3D scenes (82 scenes), https://anipixels.itch.io/crisp-juice-particles; "21 one-shot effects and 20 loops"; min $4.79.
- Flipbook VFX Godot (Vefects): 189 scenes with looping and one-shot versions, https://vefects.itch.io/flipbook-vfx-godot (blood, dust, fire/magic/poison explosions, impacts, lightning, muzzle flashes, slashes, water...). 
- Also: QZForge Pixel Fire 52-55 effects (Everyday fires 19, Classic pixel fire 19, Fireballs 4, Fire shields 4, Fire zones 4, Flame jets 3, extras) https://qzforge.itch.io/godot-pixel-fire-vfx ; QZForge Movement VFX 34 (footsteps on 12 surfaces: dust, stone, gravel, grass, leaves, sand, snow, mud, water, wood, metal, lava; dashes, running, sliding) https://qzforge.itch.io/godot-3d-movement-vfx-pack ; FULGUR lightning; Berry Flame VFX 20 flame themes; Pixel Dreamer 60 VFX Textures + 20 scenes.
- Style across these: mostly stylized/low-poly/pixel; realistic is rare. Price $3-6 per pack typical (itch minimums $2.99-$5.40).

### 1.13 EpicToon VFX (volthera.studio, Unity URP, itch.io)  [VT]
- URL: https://voltherastudio.itch.io/epictoon-vfx-199-cartoon-effects
- 199 effects; "117 effect types in 5 categories"; $9.99. Style: toon, hard colour bands, dissolve-style erosion.
- Categories verbatim: Combat (58), Spell (69), Status (26), Gameplay (28), Environment (18).
- Combat detail: slashes (arc, cross, spin, thrust, upper, combo, ground), claws, hits (punch, critical, blunt, magic, blood), parry, dodge, dash, muzzle flash, bullet impacts, weapon enchant and trail, ground slam, shockwave, whirlwind, counter, execute, taunt. Spell detail: projectiles and impacts, big/small/nuke/ice/electric explosions, meteor, tornado, ice and earth spikes, thunder strike, black hole, laser, holy beam, summon circle, nova, fire wall, poison cloud, healing/frost/lava areas, water wave, chain lightning, shield bubble, barrier, charge-up, cast, teleport, portal, whirlpool.

### 1.14 Particle VFX Complete (Taproot Solutions, Unity + Unreal)  [TP]
- URL: https://taproot-solutions-llc.itch.io/particle-vfx-complete
- 200 effects = 10 packs x 20: Fire & Flame, Sparkle & Pickup, Smoke & Steam Vol 1, Smoke & Steam Vol 2, Dust & Debris, Impact & Hit, Magic Vortex, Electric & Energy, Explosion & Blast, Weather & Ambient. Real ParticleSystem prefabs and Niagara systems (not baked flipbooks); Built-in/URP/HDRP via own shader; particles dissolve through noise on death. Price **unverified**.

### 1.15 Other large Unity bundles seen (not counted in N)
- Piloto Studio "Super Magic FX - 1700+ Unique VFX": ~20 starter kits by theme; "categorized into 22 different elements": Arcane, Crimson, Dark, Fairy, Fire, Frost, Holy, Light, Mist, Nature, Shock, Yellow Shock, Blue Shock, Universe, Void, Water, Wind, Tech, Music, Poison, Circus, Arcade, Honey Bee. Included types: AOE, Explosion, Aura, Beam, Elemental Sword Slash, Enchanted Ground, Impact, Impales, Mesh FX, Muzzle Flash, Orb, Projectile, Sky Flurries, Wings, Shield FX, Attacks, Spells. Source: https://gamepackage.net/categories/vfx-particles
- Toony Particles Remastered 41 VFX (explosions, weather, water, environment, player interactions, projectiles); Toon Fire VFX Pack 100 fire effects; Cartoon Casual VFX Pack 75 prefabs (magic circles, hit effects, buffs, explosions, healing, whirlwind, smoke, level up). The Unity Asset Store's own "top" ranking pages are JS-rendered; I could not extract a real top-N list (**unverified**).

---

## 2. Merged section

### 2.1 Axes seen (how many of 14 sources use it)
Counts reflect whether the source *exposes* the axis (in names, categories, variant lists or API), not whether it is perfect. Approximate (+-1) because several sources were read through snippets.

| Axis | Values seen | Sources using (of 14) | Notes |
|---|---|---|---|
| Effect role / type (projectile, impact, explosion, aura, ...) | see 2.2 | 14 / 14 | universal; always the main grouping |
| Element / theme (fire, ice, lightning, water, earth, wind, light, dark/shadow, poison, arcane/magic, nature) | RS 11 elements; Hovl 12 spell elements; Piloto 22 elements; PD packs per element | ~11 / 14 (PD, PX, RS, ET, HV, GA, SY, FB, EM, TP, LP) | RS and Piloto make element a true orthogonal axis (element x recipe); PD, FB, Hovl sell element packs with the same roles repeated |
| Colour variant / recolour knob | Orange/Blue/Green; `color`; palette ramp; ColorIntensity; Easy Editor tint | ~10 / 14 (PD, PX, RS, ET, HV, GA, CF, EM, FB, VT) | mostly a runtime param (tint), sometimes baked variants in names |
| Style / look | stylized/toon, low-poly, pixel, retro PSX, modern/realistic, anime, "Japanese", "Xianxia" | 14 / 14 (implicit); explicit multi-style switch inside one pack: PD (modern / retro PSX), HV (toon vs realistic as separate lines), FB (stylized vs realistic) = 3 | style is nearly always a *separate product*, not a switch; only PD ships a per-effect look switch |
| Genre / setting packs (FPS, tower defense, farming, fishing, racing, sports, stealth, siege, horror, sci-fi, cozy) | PD 40+; HV (Farming, Dungeon Traps, MOBA, Map markers); TP | 3 / 14 strongly (PD, HV, GA partly), ~5 with some | PD is the outlier: genre-first packaging |
| Lifecycle: one-shot vs loop (vs persistent/placed) | PD (one-shot/looping), RS (move / status / placed loop), GA (loops vs bursts), Crisp Juice 21 one-shot/20 loops, Vefects (loop + one-shot versions), PX (pure loop-tiling vs simulated), EM (one-shot frees itself), FB Fire&Ice (looping effects group) | 8 / 14 explicit (PD, PX, RS, GA, EM, FB, RW, TP) | three.quarks also has `looping`/`duration`/bursts |
| Phase structure (charge/cast -> travel -> impact -> dissipate) | PD (CAST-FLY-HIT), RS (charge-up, travel, impact), HV/FB (projectile + hit + flash triple), Shadowflame (anticipation, cast, impact, dissipation), TP none | 4-5 / 14 (PD, RS, HV, FB, ~EM) | the "projectile + hit + flash" triple is the Hovl/Fab default |
| Attach mode / anchor (world position, follow object, at caster's hand/chest, on target, on character as status, ground-placed, direction/cone, weapon/armour enchant) | RS (from/to, `status`, `loop`, follows Object3D), PD (apply/remove status with outline; aim; cone; ground telegraph), FB Fire&Ice (weapon enchant, armour enchant), QZ Movement (world-space particles), PX (face-right, character stand-in) | 4 / 14 explicit (PD, RS, FB, PX) | almost nobody names attach mode as a category; it is implicit in role names ("aura", "status", "enchant", "cast", "ground") |
| Trigger/state events or API | `hit` events with power/role/shake (RS); `triggered`, `trigger()` (PD); `finished` signal (EM); `play()/stop()` (EM, PD); `apply()/remove()` (PD) | 3 / 14 (RS, PD, EM) + RW (`finished`) = 4 | very rare in the Unity/Unreal market where prefabs are just "instantiate" |
| Runtime knobs (scale, speed, intensity, tint, seed, palette) | EM `intensity/tint/speed`; PD resize/tilt/aim/tone-down; RS `params/seed/color`; PX seed + palette; FB EffectScale/EffectDuration/ColorIntensity/ImpactIntensity; CF Easy Editor | 7 / 14 (PD, PX, RS, EM, FB, CF, RW) | the Unity prefab norm is "scale the transform, edit the particle system" |
| Implementation technique | prefab particle system; VFX Graph; Niagara; GPUParticles3D; flipbook; mesh FX; shader/TSL; JS draw function | 14 / 14 | not a user-facing category, but sources advertise it (GA "VFX Graph", FB "Niagara", RS "TSL", PX "code") |
| Render pipeline / target | Built-in/URP/HDRP; Forward+/Mobile/Compatibility; WebGL/WebGPU; mobile-friendly | ~10 / 14 | purely a compatibility tag |
| Dimension 2D vs 3D | PD (3D + 2D scenes), Crisp Juice (2D+3D), CF (2D and 3D), PX (2D only) | 4 / 14 | |
| Companion SFX / light | RW (sound + light flash per effect), HV (SFX), kripto289 (SFX), PD (real lights) | ~5 / 14 | light is shipped inside the effect in PD, RW, EM |
| Machine-readable catalog / agent docs | PD (`catalog.json`, `AGENTS.md`), PX (CATALOG.md + Claude Code skill), RS (llms.txt, llms-full.txt), EM (`EmberCatalog`) | 4 / 14 | all new (Oct-Nov 2026) code-first libraries; none of the Unity/Fab incumbents |
| Intensity/size tier (small/medium/large; level 1-5) | RW (small/medium/large explosion), GA (Loot Drop lvl 1-5), PD (Red-hot variants "Large"), PX (heavy vs small hits) | ~4 / 14 | low |
| Gameplay-hook role (telegraph, warning, damage number, health bar, level up) | PD (Telegraphs 35, Rewards & Progress), PX (ui 12), ET (Warning, Zone, Level Up), HV (Targets pack, Map markers), SY (UI FX), GA (Level Up, Loot Drop) | 6 / 14 | clear "gameplay feedback" family distinct from pure visuals |

Observations on axes:
- No source separates cleanly **role**, **element**, **attach mode**, **lifecycle** as independent axes. RS comes closest (recipe x element, plus the 3-kind split move/status/loop). PD mixes genre packs, element packs and role packs.
- Synty and Epic Toon FX mix materials, roles and shapes in one flat list.
- Realistic-style catalogs (kripto289, Hovl realistic lines, UE Realistic Fire) are small and split by *type* (explosions, blood, impacts+muzzle, fire), never by element.

### 2.2 Frequency of effect types (strict reading of provided lists; N = 14)
Counted only where a dedicated category, pack, or named effects of that type appear. "Partial" cases excluded.

| Effect type | Count | Sources |
|---|---|---|
| Explosion / blast / nuke | 14/14 | all |
| Lightning / electric / shock | 13/14 | all except FB (unverified) |
| Fire / flame / torch / campfire | 12/14 | PD, PX, RS, ET, HV, GA, CF, SY, FB, EM, LP, TP |
| Hit / impact / spark on contact | 12/14 | PD, PX, HV, GA, CF, SY, FB, EM, RW, LP, VT, TP |
| Slash / melee swing / sword trail | 11/14 | PD, PX, RS, ET, HV, GA, SY, FB, RW, LP, VT |
| Shield / barrier / force field | 11/14 | PD, PX, RS, ET, HV, GA, FB, EM, RW, LP, VT |
| Portal / teleport / warp | 11/14 | PD, PX, RS, ET, HV, GA, FB, EM, RW, LP, VT |
| Heal / buff / debuff / status effect | 11/14 | PD, PX, RS, ET, HV, SY, FB, EM, RW, LP, VT |
| Ice / frost / freeze | 11/14 | PD, PX, RS, HV, GA, CF, FB, EM, RW, LP, VT |
| Water / splash / wave | 11/14 | PD, PX, RS, ET, HV, GA, CF, SY, EM, LP, VT |
| Pickup / loot / coin / level-up / reward | 10/14 | PD, PX, ET, GA, SY, FB, EM, RW, VT, TP |
| Smoke / dust / steam | 9/14 | PD, ET, GA, CF, SY, FB, EM, LP, TP |
| Beam / laser | 9/14 | PD, PX, RS, HV, GA, SY, FB, VT, CF |
| Projectile (bolt, orb, missile, arrow) | 7/14 | PD, PX, RS, ET, HV, FB, VT (note: GA, SY, CF have "orbs"/"weapon"/"laser" items I did not count) |
| Muzzle flash | 8/14 | PD, ET, HV, GA, FB, EM, VT, LP |
| Magic circle / sigil / rune / summon circle | 7/14 | PD, PX, RS, HV, FB, VT, TP |
| Weather / ambient (rain, snow, fog, leaves, fireflies) | 8/14 | PD, PX, ET, HV, SY, FB, EM, TP |
| Tornado / wind / vortex | 8/14 | PD, PX, RS, HV, GA, SY, FB, VT |
| Fireworks / confetti / celebration | 8/14 | PD, PX, ET, HV, GA, CF, SY, LP |
| Aura / character overlay | 6/14 | PD, RS, HV, FB, EM, LP |
| Spawn / death / summon / dissolve | 5/14 | PD, PX, RS, ET, GA |
| Blood / gore | 5/14 | PD, ET, GA, SY, FB |
| Trail (weapon / movement / ribbon) | 5/14 | PD, ET, SY, FB, VT |
| Ground AoE telegraph / decal / target marker | 4/14 | PD, ET, HV, FB |
| Meteor / falling-sky strike | 4/14 | PD, PX, RS, GA (also PD, HV Master Library "meteor") |
| UI / fullscreen / screen transition | 3/14 | PX (ui, transitions), HV (fullscreen), SY (UI FX) |
| Critters / props / ambient creatures | 2/14 | PX (critters), HV (Butterflies), SY (Bug FX x3) |
| Footsteps / movement (dust, dash, jump, slide) | 3/14 | PD (Movement 31), RW (dash streaks, landing dust), TP (footstep dust) ; QZForge dedicated pack |
| Weapon/ballistic specifics (shell eject, tracers, bullet holes, grenade) | 3/14 | PD (FPS Gun 39), PX (projectiles), ET (Missiles) |

Caveat: counts depend on how liberal "dedicated category" is, and on snippet-level evidence. A re-count with primary pages could move individual cells by 1-3.

### 2.3 Supply-side findings
1. Universal core (>=11/14): explosion, lightning, fire, hit/impact, slash, shield, portal, heal/buff/status, ice, water. These are the "must-ship" set.
2. Mid band (7-10/14): pickup/reward, smoke/dust, beam, projectile, muzzle flash, magic circle, weather, tornado, fireworks.
3. Long tail (<=5/14): aura, spawn/death, blood, trail, telegraph, meteor, UI/transitions, critters, movement. PD is the only one going deep on genre tail (stealth, fishing, cooking, sports...).
4. Element list in practice: fire, ice/frost, lightning/storm/thunder, water, earth/rock, wind/air, light/holy, dark/shadow/void, poison/acid/nature, arcane/magic; extras: blood, plain/metal (RS), sci-fi/energy/plasma, cosmic/universe, music, honey, circus, arcade (Piloto).
5. Size of catalogs: breadth leaders are quantity plays (Epic Toon FX 1,213; Piloto 1,700+; PD 1,489-1,636; Polygon Arsenal 1,300+; Fab Fantasy Flower 750, mostly variants x meshes). Quality-focused packs are 12-60 effects.
6. Price band: free (CFXR Free, pixelfx, rollshade, Vefects freebies) / $3-6 (itch Godot packs) / $10-40 (Unity single packs) / $60-95 (GA mega) / $650 (Hovl library) / $25 for PD's 1,489 on Godot.
7. Style: toon/stylized dominates (ET, CF, VT, GA, HV, SY low poly, most itch packs). Realistic exists as thinner lines (kripto289, Hovl realistic, Fab Realistic Fire, Piloto no). Anime and regional (Xianxia, Japanese, Chinese cultivators) appear as theme packs (PD, HV).
8. Gap candidates (observed absence): no source exposes attach mode as a first-class axis; almost none ship trigger/event APIs (only RS, PD, EM); a single pack rarely offers both stylized and realistic of the same effect (PD offers modern vs retro PSX, not toon vs realistic); machine-readable catalogs exist only in new Oct-Nov 2026 code-first libraries (PD, PX, RS, EM).

---

## 3. Not verified / gaps
- Unity Asset Store top-seller ranking, Fab top-seller ranking and itch.io top-3D-VFX ranking: pages are JS-rendered or blocked; used search-surfaced packs and favourite counts instead. Treat "top" as **unverified**.
- three.quarks example names (examples folder not opened).
- Kripto289 Realistic Effects Pack 4 effect list; Epic Toon VFX 1-3 counts (Hovl); Cartoon FX Remaster category list and per-pack prices (except CFXR3 $30 from a third-party site).
- Conflicting counts: Pixel Dreamer 1,489 vs 1,636; pixelfx 232 vs 244; GA Ultra Mega +360 / +480 / +620; Synty 120+ vs 180; PD standalone price sum $181.61 vs $87.60.
- rollshade gallery shader count (27) vs the 25 names seen.
- Godot Asset Library category pages could not be enumerated; only individual entries seen.
