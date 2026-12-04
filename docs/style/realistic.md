# Style guide: realistic

Source tags: [S] = research 03 / realtimevfx threads (several are one artist's opinion); [J] = judgment of this guide. No number is a target.

Look: physically plausible fire, smoke, sparks and dust from simulation flipbooks; lit and depth-faded; no "gamey" rings.

## Shape language
- Natural irregular forms, turbulent edges, asymmetry between sprites. No clean circles, stars or crescents [S].
- Mass reads through thick dark smoke and heat; sparks as short streaks, not dots.
- Orient sprites to velocity or fixed axes and add a few camera-facing ones as insurance; pure billboards look flat [S].

## Palette
- Fire follows blackbody: white-yellow core, orange, deep red, then dark. Saturation moderate, never neon [S].
- Smoke is desaturated (grey-brown, blue-grey for thin wisps), tinted by the sky/light; thick smoke darker, thin smoke lighter [S].
- Value structure: flash near white for 1-2 frames only; fireball bright but not clipped; smoke mid-dark.
- Element palettes act as a restrained tint: ice = cold blue-white vapour, poison = sickly green smoke, magic = a light hue shift. Do not leave natural value order (hot = bright) [J].
- Dynamic light colour is desaturated blackbody, radius ~2-3x fireball [S, one artist].

## Textures
- Flipbooks from Blender/fluid sims are the base: 8x8 (64 frames) typical, one-shots end on full black, loops seamless [S]. Combine 2-4 flipbooks (top and side view) for variety [S].
- Fire flipbook alpha-blended or blended on a ramp, not purely additive (else white blob) [S]. Smoke: alpha, lit with normal or curvature map, brighter on the top side [S].
- Procedural nodes supply what flipbooks do not: noise-eroded fade, UV distortion for variation, heat haze as one large panning noise quad, depth-fade soft particles on all smoke and fire [S].
- Sparks: pre-stretched spark texture or velocity-stretched additive sprites; in jets from 3-7 emitters, not a uniform sphere [S].

## Layer recipes (anatomy ids)
| Role | Primary | Secondary |
|---|---|---|
| projectile | core (flame/tracer flipbook), trail (smoke ribbon) | sparks, distortion, light (follows) |
| slash | mesh_shape (blade streak + air distortion), flash | sparks on contact, dust, light 1-2 frames |
| impact | flash, core (small burst flipbook), sparks | dust, smoke, debris, decal, light |
| explosion | flash, core (fireball), smoke (longest), sparks | dust, debris (gravity), distortion, light, decal (scorch), environment_interaction (dust ring instead of visible ring) |
| aoe/nova | distortion + dust ring from expanding spawn radius, core | smoke, debris, light, decal |
| shield | fresnel_rim kept subtle, distortion shell, dissolve in/out | sparks at hit, light flicker |
| status overlay | shader on target (heat shimmer, frost crust, wet), few particles | linger (wisps), light |
| environment loop | core (fire/portal flipbook loop), smoke | sparks/embers, distortion, light flicker |

## Timing and motion
- Shares (J, based on [S] frame notes): flash 1-5 frames, fireball 0.5-2 s, smoke overtakes and lives >= ~5 s on PC [S one artist], decal outlives everything. Anticipation is small (0.1-0.25 s) or absent for explosions, longer for charged weapons.
- Fast burst, heavy drag, slow fade; energy slows with distance [S]. Debris: up at ~45 deg, gravity by material, settle before fade [S].
- Layers start at few different times with different lifetimes [S].
- Feel events help: camera shake and bloom kick on big impacts; keep subtle for small.

## Common mistakes
- Visible gamey rings and perfect symmetry [S].
- Fully additive fire and smoke; unlit smoke (flat AO look) [S].
- Hard intersection with floors and walls: forgot soft particles / depth fade.
- Saturated orange everywhere; light that is not desaturated.
- Smoke dies with the fireball; no linger, no decal.
- Refraction too strong or on many moving sprites [S]; use one large subtle quad.
- Flipbook frame snapping visible (no frame blending) or loop pop.
