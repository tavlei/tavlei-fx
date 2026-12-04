# 03 - VFX craft vocabulary (how real-time VFX artists structure and describe effects)

Research slice for the tavlei-fx taxonomy. Date: 2026-12-04. Method: web search + snippets only (Keenable); most pages were
not fetched in full. Marking: **[V]** = stated in a cited source; **[S]** = secondary/blog/marketplace source, single
source; **[U]** = unverified / my synthesis or general craft knowledge, treat as a hypothesis. Numbers marked **[guess]**
are starting points, not goals (studio rule: never tune toward invented targets).

Primary sources used:
- Riot, League's VFX Style Guide (2017): https://lol.garena.com/news/general/league%E2%80%99s-vfx-style-guide , PDF mirror https://web.archive.org/web/20260831223740id_/https:/nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf
- Riot, Clarity in League (2021): https://leagueoflegends.com/en-us/news/dev/clarity-in-league
- VFX Apprentice, 10 design tips from the LoL guide: https://vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips
- gdad.wiki summaries of the Riot guide: https://gdad.wiki/wiki/game-art/vfx-design-principles , https://gdad.wiki/wiki/game-art/vfx-value-and-colour , https://gdad.wiki/wiki/sources/source-lol-vfx-style-guide
- realtimevfx.com threads: Overwatch-style frag launcher breakdown https://realtimevfx.com/t/stylized-frag-launcher-explosion-overwatch-inspiration-breakdown-posted/1894/21 ; explosion feedback https://realtimevfx.com/t/looking-for-feedback-on-explosion-vfx/29528 ; https://realtimevfx.com/t/explosion-effect-help-needed/16021 ; timing https://realtimevfx.com/t/rhythm-learning/32085 , https://realtimevfx.com/t/hey-yall-long-time-3d-artist-trying-to-transition-to-vfx-heres-one-of-my-first-solo-ones/30295/2 , https://realtimevfx.com/t/shackmans-vfx-learning-adventure/26212/1 , https://realtimevfx.com/t/vfx-spike-attack-riot-style-using-popcorn-fx/802/13
- Timing guide: https://particlefx.studio/guides/2d-vfx-timing ; layer table: https://slotvfx.com/blog/explosions-in-layers (both 2D-oriented, adapt with care)
- Perf: https://learn.unity.com/tutorial/optimizing-particle-effects-for-mobile-applications?version=2019.4 ; https://bugnet.io/blog/debugging-particle-system-performance-issues ; https://pocketgamer.biz/vfx-optimisation-in-midcore-games-commonly-overlooked-techniques-and-advanced-methods ; https://github.com/scenario-labs/skills/blob/main/skills/game-engines/unity/scenario-unity-vfx/SKILL.md ; https://gdu.one/forums/topic/14075-repost-unity-particle-system-optimization-how-to-optimize-the-special-effects-of-skills
- Camera: https://youtube.com/watch?v=o7wFPkGmWdI (Elementary Particles, Dishonored 2 vs DMC VFX) ; https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite
- Textures: https://particlefx.studio/guides/make-particle-sprites ; marketplace pack contents (Willosuna, DAVFX, ArtStation 60-pack) listed in section 6.
- NPR/stylized: https://tothecut.com/atlas/npr-2d-in-3d ; https://github.com/VelkinaStudio/inkwell ; https://nhance-school.com/articles/blender-grease-pencil

---

## 1. Anatomy of an effect: layers / components

Artists decompose an effect into **layers (emitters / elements)**, each short-lived and with its own timing, speed,
blend mode and size. A single stylized explosion can have ~18 layers grouped into ~6 families [V: realtimevfx frag-launcher
breakdown: Shockwave, Smoke, Instant Flash, Burst Ring, Burst Core, Sparks]. Riot adds the **primary / secondary**
split: primary = the gameplay signal; secondary = theme and richness [V].

| Layer | What it does | Typical traits |
|---|---|---|
| Anticipation cue (charge-in specks, glint, shrinking glow, telegraph) | Tells the player something is about to happen; stores energy for the release | particles pulled inward, shrinking glow/shape, then an "empty frame" before the hit [V: realtimevfx Riot-style thread; slotvfx] |
| Flash (instant flash / muzzle flash) | Initial blast; brightest, largest, shortest element | 1-3 frames, additive, near-white; often a real light too [V] |
| Core (burst core / fireball / orb) | The "body" of the effect; hot centre | high value, high opacity; fiery or energy texture; high initial velocity + heavy drag [V] |
| Glow / halo / bloom sprite | Softens edges, adds energy, supports the core | additive, low opacity; must not exceed the hitbox read for gameplay elements (keep brightest part collider-sized) [V: gdad.wiki] |
| Shockwave / ring | Shows force and area, sells scale | ring mesh or sprite; expands fast, thins out; a second ground-aligned ring adds volume [V]; in realistic style a visible ring "looks very gamey", prefer an expanding spawn radius that kicks up dust [V: opinion of one artist] |
| Sparks / embers | Small high-frequency crisp detail, energy, motion direction | stretched (velocity-aligned) sprites or trailed particles; best in "jets/spears" from 3-7 invisible emitters rather than uniform sphere [V]; a leader spark can emit short secondary sparks [V]; embers = slower sparks that fall [S] |
| Smoke / dust | Aftermath, mass, a material read (dark bomb smoke vs brown ground dust vs thin bluish wisps) | normal (alpha) blend, not additive; flipbook or noise-eroded sprites; lit with normal/curvature map or sky tint in realistic style [V] |
| Debris / chunks | Physicality, material identity (rock vs metal vs ice) | mesh or sprite particles, gravity differs by material (sparks light, rocks heavy) [V: slotvfx]; emitted in clumps/cones, mostly up at ~45 deg for ground blasts [V] ; let them settle before fading [V] |
| Trails / ribbons | Show path and speed of projectiles/slashes | trail time ~0.15-0.2 s for a fast projectile [S: scenario skills, citing a creator] |
| Mesh shapes (slash arcs, cones, shells, domes, vortex) | Strong readable silhouette; cheap on mobile; texture scrolls over mesh | texture-over-mesh is ~90% of one mobile studio's shipped effects [S: Nordeus via scenario skills] |
| Distortion / heat haze / refraction | Air disturbance, heat, magic warp | screen-space refractive material; subtle in isolation, missed when absent [V/S] |
| Ground decal / scorch | Leaves a lasting mark; grounds effect to the surface | should match power: spiky/radial for blast, not a round burn mark [V]; two stacked marks (large scorch + hot core) [S] |
| Dynamic light | Illuminates surroundings; "use an actual light, not a texture" | flash 1-2 frames, radius ~2-3x fireball, desaturated yellow-orange (blackbody values) rather than saturated orange [V: one artist] |
| Lingering / secondary (embers, wisps, decal, snow flurries) | Tells player "something happened"; dissipation content | low value/saturation/opacity [V: Riot outros] |
| Environment interaction (dust ring, bending grass, camera shake) | Integrates effect into scene | triggered as the shockwave passes [V] |

Principles on layers:
- Differentiate layer speeds: fast ring reads as explosion; mismatched ring speeds read as a countdown [V: realtimevfx]. "Speed equals the feeling of power" [V].
- Different layers die at different times; do not fade everything simultaneously [V].
- Additive for light-emitting layers (flash, rings, sparks, embers, light); normal blend for fire/smoke/dust/debris, otherwise additive fire turns into a white blob [V: slotvfx].
- Camera-facing sprites look flat in 3D; orient sprites to velocity or fixed vectors, and "double up" with a few billboards so something is visible from any angle [V: Elementary Particles talk].
- Combine 2-4 explosion flipbooks (top-view and side-view renders) for variety [V: one artist].

Typical layer set per "archetype" (starting taxonomy hints) [U: my synthesis from the above]:
- Explosion: flash, fireball core, shockwave ring(s), sparks, debris, smoke, dust, decal, light, distortion.
- Projectile: core, glow, trail, head sparks, muzzle flash, impact (burst + ring + decal).
- Melee slash: slash mesh/arc, smear, sparks on hit, hit flash, trail, ground dust.
- Aura/buff: base ring/decal, rising particles, rim/fresnel mesh, glow, loop.
- Beam/laser: core beam mesh, outer glow, scrolling noise, source flare, impact flare, sparks.
- Shield/barrier: fresnel dome, hex/pattern mask, hit ripple, dissolve in/out.
- Heal/pickup: gold/green sparkles rising, ring, glow, pop.

## 2. Timing / phase vocabulary and typical durations

Core triad (widely used): **anticipation -> impact (climax) -> dissipation** [V: realtimevfx, Riot "all effects should
have anticipation and dissipation"]. Extended vocabulary used by artists/tools:
- **Cast / charge / wind-up / telegraph** (anticipation; telegraph also = gameplay warning area).
- **Release / launch / travel** (projectile flight; the "looping" middle phase).
- **Impact / hit / burst / flash** (peak).
- **Hit-stop / hold / stasis** (short freeze for weight; "stasis" before a crash adds suspense) [V].
- **Linger / residue / outro / aftermath / decal** (secondary phase, lower value/saturation/opacity) [V Riot].
- **Dissipation / fade-out / dissolve / ease-out**.
- Loop types: **intro -> loop -> outro** for sustained effects (auras, beams, portals); one-shot vs looping [U common practice].
- Timing curves: fast-in/slow-out ("fast burst, longer hold, slower fade") [V: realtimevfx Rhythm learning]. Energy moving outward should slow with distance (do not keep constant speed) [V].
- Fading energy can be expressed by changing value, hue, saturation, opacity or size over time [V: Riot].
- "Graph of intensity over time; avoid flat lines and pure linear" [V: realtimevfx, Shackman].
- Remove visuals quickly when the gameplay effect ends, so players are not confused [V]; ~0.5 s tail after gameplay stop [S: scenario skills, marked [added] there so weakly sourced].

Typical durations (2D-oriented guide, adapt to 3D) [S: particlefx.studio]:
| Beat | Length |
|---|---|
| Anticipation (quick hit) | 0.1-0.25 s |
| Impact flash | 0.03-0.1 s (1-3 frames) |
| Hold / hit-stop | 0.05-0.15 s |
| Burst expanding | 0.1-0.3 s |
| Dissipation | 0.3-1 s |
Proportion rule: anticipation + impact <= ~1/3 of total; dissipation the rest; do not give every beat an equal share [S].

Other numbers [S unless noted]:
- Muzzle/flash life 0.1-0.2 s; fast-projectile trail 0.15-0.2 s; slash lifetime ~0.3 s (= the swing) [S: scenario skills citing creators].
- Realistic-ish explosion arc: flash frames 1-5, fireball 5-30, smoke overtakes 20-60 (film frame counts, ~24 fps) [S: vitrina.ai]; fireball 0.5-2 s; realtime smoke at minimum ~5 s for PC, shorter on mobile [V: one realtimevfx artist, opinion].
- Layer staggering example (2D explosion): charge-in 0 s (0.12 s life), flash at 0.12 s (0.09 s life), rings 0.12/0.16 s, fire 0.3-0.8 s, sparks 0.4 s, debris 1.6-2 s, smoke starts 0.24 s and lives 2.2 s [S: slotvfx]. Useful as a **layer-offset** model: few start times, differing lifetimes.
- Overall effect duration by intensity tier [U, **[guess]**]: small 0.2-0.6 s, medium 0.6-1.5 s, ultimate 2-5 s plus lingering; none of these are sourced targets.
- Frame-rate conventions in stylized work: FX animated at 12 fps ("on twos") against smooth camera for a hand-drawn snap [S: tothecut atlas, inkwell].

## 3. Style families and what makes each look its style

Mostly synthesized; sources are thin for exact per-family definitions. Treat trait lists as hypotheses to be validated
visually when building the library. Axes that define a style: **shape language, texture treatment, shading/lighting
model, color palette, motion/timing, edge quality, post-processing.**

| Family | Defining traits |
|---|---|
| Toon / cel | Flat color bands (hard-stop ramps, color-ramp "constant" stops, posterize), few colors, clear outlines or hard edges, hard-edged opacity (alpha-clipped/stepped dissolve), no soft gradients except glows; shading via ramp textures sampled by light/fresnel [V: toon shader description in Blender cel tutorials; U for VFX specifics]. |
| Anime (e.g. Genshin-like) | Cel base plus hand-drawn-looking shapes: swoosh slashes with sharp tips, speed lines, smear/streak arcs, star/sparkle glints, rim/fresnel glow, bright saturated gradients ramped from core to edge, stylized smoke "puffs" with sharp lobes, impact frames (1-2 frame flash/ink), color-coded element glyphs/rings [U; Genshin named in task but no VFX-specific source found]. |
| Hand-painted / painterly (LoL, WoW, Arcane) | Textures hand-painted (not photographic), mix of soft and sharp shapes, visible brush strokes, concise detail, directional blur/shapes for motion; Arcane adds 2D FX overlays on 3D, painted light, compositing passes (grain, chromatic offset), "on twos" [V: Riot guide, tothecut, nhance]. |
| Stylized-realistic (Overwatch, Diablo-like) | Realistic layer structure (flash, fireball, smoke, sparks, debris) but simplified, exaggerated shapes, clean silhouettes, saturated yet readable palettes, strong light/glow, smoke with stylized flipbook shading, short-lived layers (18 layers, most very short) [V: frag-launcher breakdown; U for general family]. |
| Realistic / physically-based | Flipbooks from fluid sims (EmberGen/Houdini), blackbody color, lit smoke (normals/curvature, sky tint), heat distortion, scene lights, depth-fade soft particles, debris physics, dust interaction, directional lighting on thick smoke fading as it thins [V: realtimevfx explosion feedback; vitrina.ai]. |
| Pixel-3D / low-res retro | Render at low res or snap to pixel grid, palette-limited, dithered alpha, few-frame sprite animation, posterization, point-filtered textures, nearest-neighbor upscaling [U; inkwell lists posterize/halftone for NPR]. |
| Low-poly / flat-shaded | Faceted mesh particles (shards, cubes, gems), flat/vertex colors, no textures or simple gradients, scale-pop animation, geometric rings/cones, hard-edged dissolve [U]. |
| Comic / halftone / ink | Halftone dots, ink outlines, misregistration, posterized bands, impact word-bursts, frame stepping [V: inkwell for the rendering recipe; U for particles]. |
| Sci-fi / holographic | Fresnel rim, scanlines, hex/grid masks, additive blend, scrolling noise, glitch/offset and chromatic split, cyan/magenta/blue palettes, flicker, dissolve edges, energy-line geometry [U; texture types consistent with ArtStation 60-pack: energy hex grid, hex shield]. |
| Magical / arcane | Runes and magic circles, sparkle fields, soft glows, theme palettes (see Riot theme palettes below), ribbons and swirls [V: texture packs contain magic circles, rune rings, sparkle fields]. |

Riot theme palettes (reusable color vocabulary) [V gdad.wiki summary of Riot guide]: Void (purple/black, sickly green), Poison
(toxic green/yellow), Heal (warm gold or green), Frost (cyan/white, low sat), Gunpowder (red-orange, grey smoke), Arcane
(purple/magenta, white core), Shadow Isle (desaturated teal/green/black), Nature (green/brown), Celestial (star blues/golds),
Wind (light cyan/white), Hextech (bright blue + gold), Water (blue + white foam). Element rules: healing greener, frost blue,
gunpowder orange-red [V: VFX Apprentice].

Style-switch parameters the library could expose [U]: ramp steps (smooth vs 2-4 bands), edge hardness (alpha clip vs soft),
outline on/off, texture source (painted vs noise vs sim flipbook), animation frame rate (12 vs 60), lighting (unlit vs
lit/normal), palette, post-process (bloom, grain, halftone).

## 4. Readability rules, intensity tiers, color coding

Riot's framework: **gameplay, value, color, shape, timing** [V]. Four goals in order: clarity, minimal clutter, theme,
surprise/delight [V].

Readability rules [V Riot unless noted]:
- Every effect = primary elements (high value range, strong contrast in value/saturation, clear silhouette, high opacity, strong shape, intense movement) + secondary (lower value range, small, blurry silhouette, low opacity, simple shape, subtle movement).
- Visual impact must represent gameplay impact; attention grabbed should match importance (hierarchy rules) [V: Clarity in League].
- Avoid pure 0% / 100% value and saturation in VFX: those extremes belong to UI/environment [V]. Short hit flashes (1-3 frames) are a deliberate exception [V: gdad.wiki].
- UI, character, VFX and environment each occupy their own value/saturation band [V gdad.wiki summary].
- Focus comes from contrast, not absolute brightness; put the highest value at the contact/centre point [V].
- Prefer analogous palettes; if complementary colors appear, one must be secondary or they fight for focus [V].
- Hand-painted textures with concise detail; no photographic textures or superfluous detail [V].
- Do not stack too many shapes or use contradictory shapes [V]. Blur/directional shapes show motion and direction [V].
- Established shape language per meaning (e.g. scrolling-down lines for spell shields) should be reused across skins [V: Clarity in League].
- Hitbox honesty: glow/bloom/trails make things read larger; keep the solid bright part at collider size, glow low opacity outside [V gdad.wiki].
- Skins/variants must be at least as clear as the base effect ("clarity parity") [V].
- Desaturate-the-screen audit: if the primary still reads brightest, value contrast works [V gdad.wiki].
- Team color coding: blue allies / red enemies for rings and telegraphs, paired with shape/pattern cues for color-blind players [V gdad.wiki; general industry convention].
- Element color coding (see palettes above) lets players learn a visual language.
- Danger telegraphs: unambiguous shape (ring, cone, line) at ground level, color-coded, shown before impact, fade right when the hit resolves [U general practice; partially V "remove visuals quickly when gameplay effect is gone"].
- Secondary phases (outros) must have lower value, saturation and opacity than the primary [V].

Intensity / scale tiers [V gdad.wiki summary of Riot guide]:
| Tier | Size | Saturation | Opacity | Value range | Silhouette |
|---|---|---|---|---|---|
| Idle particle | small | low | low | narrow | blurry |
| Basic attack | small | low | low | narrow | simple |
| Defensive spell | medium | low | low | medium | blurry |
| Damage spell | medium | high | high | medium | clear |
| Game changer | large | high | high | wide | clear |
| Ultimate | largest | highest | highest | widest | clear + impactful animation |

Draw-call budgets by spell level [S: Nordeus via scenario skills]: ~8-10 high-level, 5-6 low-level, 2-3 multi-target.
Three "effect pillars" per effect (Keyser) is mentioned in the same source [S, not verified further].

Suggested tier tags for the library: `tier: ambient | small | medium | large | ultimate` with defaults for duration, particle
budget, light radius and screen shake [U, all numbers **[guess]**].

## 5. Camera / perspective and performance tiers

### Camera
- **First person:** things pointing toward the camera are foreshortened; a 16 m spark line can look tiny; muzzle flashes and trails aimed at screen centre need compensation. Effects must be believable and layered (more detail), cover edge cases (carried objects, moving anchors), and avoid covering the screen with long-lasting trails [V: Elementary Particles talk, Dishonored 2 vs DMC].
- **Third person:** room for extravagant, readable effects; accuracy of area-of-effect visuals matters (DMC sword effect = gameplay area, must match data or feels unfair) [V same talk].
- **Top-down / isometric / MOBA:** tiny screen occupancy, so bold silhouettes, ground-plane flags/halos, thick shapes, fewer fine details; effects are viewed from above, so ground rings/decals dominate [V partially: Riot; U for rest]. True iso = orthographic (no size falloff); many "iso" games are perspective with a tilt, affecting effect sizing and billboarding [V: reddit r/godot thread, low authority].
- Billboard strategy: camera-facing flat sprites look flat from 3D camera; use velocity/axis-aligned sprites, plus a few camera-facing ones as insurance [V].
- Distance legibility: scale particle size with distance for gameplay markers (e.g. God of War Ragnarok fast-travel doors) while keeping close-up size reasonable [V: gamedeveloper.com].
- Effect size can encode area of influence [V same article].
- Camera shake and post-process (bloom, distortion) are effect-adjacent and differ per camera (strong in FPS, subtle in top-down) [U].

### Performance tiers
Rules [V/S]:
- Overdraw (fill-rate), not particle count alone, is the usual killer, especially on mobile/integrated GPUs; alpha-blended smoke is worst [S: bugnet; V: Unity docs, gamedev.stackexchange].
- Doubling quad width and height = 4x pixels; fewer, larger flipbook sprites beat many tiny overlapping puffs; crop transparent texture margins; use tight-fit/mesh particles for big flashes/shockwaves [V: pocketgamer.biz].
- Bake multi-layer effects to a single texture for small/frequent/secondary effects (30 particles -> 2) [V: pocketgamer.biz].
- Shorten lifetimes; add distance LOD; cap per-effect and global particle counts; use additive for glow (cheaper than alpha) [S: bugnet].
- Avoid Collision/Noise/Trails modules (Unity Shuriken) unless needed [V: pocketgamer.biz].
- Texture atlases and shared materials enable batching; particle systems batch dynamically if drawn consecutively [V: Unity discussions].
- Unity Learn: typical VFX budget ~2 ms of frame time (varies); unlit when possible; constant emission cheapest [V].
- Rendering particles at half resolution cuts fill cost to ~25% (possible via custom pass) [V: Unity forum answer].

Indicative budgets (single-source or opinionated; **[guess]**-level, validate before adopting):
| Tier | Per-effect particles | Total on screen | Other |
|---|---|---|---|
| Mobile | 50-200 [S: bugnet]; as low as 3-10 for crowd effects; ~100 max per emitter [S: Nordeus] | ~2,000 [S] | overdraw avg <= ~5 on low/mid devices [S: UWA]; <= ~50 playing particle systems peak on 1 GB devices [S: UWA]; textures 256 typical / 512 max [S: Nordeus]; mesh-first, no post on lowest tier |
| Steam Deck / handheld | 100-500 [S] | ~3,000 [S] | |
| Console | 200-1,000 [S] | ~5,000 [S] | |
| PC mid-range | 500-2,000 [S] | ~10,000 [S] | GPU particles for 100k+ rain/sparks |
| LOD | Near full; medium 50% rate; far 25% rate + simpler material; culled beyond ~100 m [S: bugnet; distances are examples] | | |

Library implication: each effect should declare a `perf_tier` (mobile / mid / high), `max_particles`, `overdraw_class`, and
alternative mesh-first / baked-texture variants [U].

## 6. Common texture types (feeds texture generation)

Texture families seen across marketplace packs and tutorials [S: Willosuna, DAVFX, ArtStation 60-pack, particlefx.studio guide, Unity docs]:

| Type | Content / conventions |
|---|---|
| Shape masks (grayscale, white-on-black) | soft and hot glows, orbs/halos, circles, rings, shockwave rings, 4/6/8-point stars/flares, lens streaks, sparks, glints, slash arcs, crescents, tileable beams, trail gradients, soft squares, droplets, magic circles, rune rings, hex shields, lightning bolts, petals, burst rays, vignette rings, noise orbs, crack bursts, splashes, sparkle fields |
| Seamless / tileable noise | Perlin, billow, ridged veins, Voronoi/cells, cracks, caustics, streaks, smoke wisps, turbulence, sparkle, dissolve, lava cracks, energy hex grid, clouds, scratches, swirl, ripples, electric, dust; 2048 px, tile both ways; used for scrolling, dissolve and distortion |
| Flipbooks / sprite sheets | 8x8 = 64 frames typical (4096 px sheet for 512 frames), also 4x4 / 6x6 / 8x4 [U]; one-shots end on black (fully faded), loops repeat without a jump; kinds: explosion ring, shockwave, smoke puff/rise, dust burst/impact, spark burst, impact flash, fire/flame/energy/portal/magic swirl loops, electric arc, lightning strike, heal sparkles, shield hit, ice shatter, ground crack, spirit flame |
| Trails / beams | tileable along U axis, soft-to-sharp falloff; noisy, wispy, soft variants; head-to-tail alpha gradient |
| Color ramps / gradient LUTs | 1D lookup strips (fire, ice, poison, magic, holy gold, electric, toxic, lava, plasma, frost, void, neon); clamped, uncompressed (LUT should not be block-compressed) [S: Nordeus]; used for age-over-life or intensity-to-color mapping, enable style switch (toon = few hard steps) |
| Masks for dissolve/erosion | noise + threshold with edge ramp |
| Distortion / normal textures | normal or flow/vector maps for refraction, heat haze, shockwave warp |
| Decals | scorch, spiky blast marks, cracks, magic circles on ground; alpha + optional normal/height |
| Flow / motion-vector maps | for smoke/fire flipbook interpolation [U] |
| Packed channel maps (RGBA = different masks/noises) | channel packing to save samples/memory [U common practice; mentioned as Willosuna "Mask, Color, Intensity" material only] |

Texture authoring conventions [V/S]:
- Everything fades to black before the border; no hard edges (no sprite edge visible) [S: Willosuna].
- Masks: grayscale compression, sRGB off; ramps clamped [S: Willosuna].
- Soft vs sharp mix; hand-painted look for LoL style; avoid photographic textures [V: Riot].
- Fit visible content to the texture to minimize transparent area (overdraw) [V: pocketgamer.biz].
- Sparks: author a pre-stretched spark texture with a shaped glow rather than stretching a round particle [V: realtimevfx].
- Sprites at 64-256 px for simple glows/puffs; flipbook per frame small; mobile 256 typical, 512 max [S].
- Procedural recipes (shape + gradient + noise + symmetry + glow layers; "Erode edges" for puffy smoke; ridged noise for veins/electric) are enough to make most of the base set deterministically (seeded) [S: particlefx.studio].

Generation implications [U]: a controlled vocabulary of texture roles (`mask.glow`, `mask.ring`, `noise.tile`, `flipbook.smoke`,
`ramp.fire`, `trail.beam`, `decal.scorch`, `distortion.normal`) with metadata fields: channels, tileability, frame grid,
loop/one-shot, color space, blend suitability (additive vs alpha), style tags.

---

## Gaps / not verified
- No Genshin, Hades/Supergiant, Overwatch GDC or Diablo VFX talk was actually fetched; the anime and stylized-realistic family descriptions in section 3 are synthesized [U]. Candidates to fetch next: realtimevfx wiki pages, Blizzard/Overwatch "VFX of Overwatch" GDC talk, Hades VFX talks, Unity/Unreal effect-anatomy docs.
- Particle-count and duration numbers come from blog/marketplace/single-artist sources; use only as ranges to be validated on target hardware.
- Fetch of full pages (not snippets) was not done; quotes were taken from search snippets.
- The Riot PDF itself was not opened; its content is taken from search snippets and the gdad.wiki summaries.
