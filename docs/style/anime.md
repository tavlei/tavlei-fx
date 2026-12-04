# Style guide: anime (candidate style)

Status: unverified in research 03 (traits are synthesized). Sources actually seen: realtimevfx Genshin spear thread (exaggerated shape for 2-3 frames, then reshape; multiple layered elements) [S]; ArtStation Genshin-inspired fire slash (charge, impact frame, stylized slash + dissipation, shaders + flipbooks) [S]; Mona breakdown (bubbles, constellation lines, hot white dots) [S]. Everything else is [J] judgment.

Look: toon base plus drawn-looking swooshes, sharp tips, rim glow, bright saturated core-to-edge gradients, star glints, impact frames.

## Shape language
- Sharp-tipped swoosh arcs, tapered at both ends; speed lines; smear crescents; four-point star glints [S traits].
- Exaggerate on the first 2-3 frames, then thin and reshape [S].
- Element glyph rings or sigils on the ground for casts (aoe, buff) [J].

## Palette
- Bright, saturated, element-coded: one element hue + near-white core + a hue-shifted accent (fire: white > yellow > orange > magenta-red edge) [J].
- Gradients allowed (unlike toon) but with a visible mid step; rim/fresnel adds a brighter edge colour.
- Outros drop value, saturation, opacity [S Riot]. Impact flashes may hit near-white and full-screen tint for 1-2 frames [S].
- Cap: no more than 2 saturated hues per layer; keep the dark background value contrast high [J].

## Textures
- Hand-drawn-looking masks: swoosh, star, crescent, speed-line sheets; procedural versions made from stretched noise + threshold + taper [J].
- Scrolling noise through mesh_shape with sharp threshold and a bright edge ramp (dissolve-by-mask with glowing edge).
- Flipbooks: stylized smoke puffs and fire licks, 6-12 frames, on twos (12 fps) [S].
- Distortion: small, only around slashes and rings.

## Layer recipes (anatomy ids)
| Role | Primary | Secondary |
|---|---|---|
| projectile | core (glowing orb + rim), trail (tapered ribbon with sparkles) | glow, sparks (stars), fresnel_rim |
| slash | anticipation (charge glow), flash (impact frame), mesh_shape (swoosh, dissolve edge) | trail, sparks, smoke puffs, distortion |
| impact | flash (impact frame), ring, core (star burst) | sparks, linger (glints), dust |
| explosion | flash, core, ring x2, sparks | smoke (sharp-lobed), debris, glow, decal (glyph/spiky) |
| aoe/nova | anticipation (glyph circle), ring (expanding with sigils), core | rising particles, glow, decal |
| shield | fresnel_rim (strong), dissolve in/out, hex or glyph mask | hit ripple, sparkles |
| status overlay | fresnel_rim, rising motes | linger |
| environment loop | core (swirl), glow | sparkles, motes (constellation/bubble style [S Mona]) |

## Timing and motion
- Shares (J): anticipation 15-20% (charge reads clearly), impact 10%, rest 70%. Anticipation + impact <= ~1/3 [S].
- Impact frame: 1-2 frames of flash/ink [S traits]; hit-stop short.
- Fast-in slow-out; motion on twos; smears instead of motion blur.

## Common mistakes
- Slash without sharp tips (reads as blobby toon).
- No anticipation or no impact frame, so no punch.
- Too many glints everywhere; they must hit at the impact and fade.
- Saturated hues fighting (complementary at equal strength) [S].
- Treating it as toon with a different colour; missing rim glow and element glyph cues.
