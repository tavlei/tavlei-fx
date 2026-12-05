# Quality audit: 7.0-7.3 passes in b006, b007, b010, b011 (toon)

Date: 2026-12-06. Auditor: a fresh critic with no part in authoring or reviewing these effects. Scope: every variant in batches b006, b007, b010 and b011 whose last Opus critic round passed with a mean of 7.0-7.3 (34 variants). Rubric: `docs/style/critic-rubric.md` and `docs/style/toon.md`, the same as the critic brief in the factory plan. Effects and reviews are unchanged; this report is the only output.

## Method

- Frames: the web renders the critic saw (`out/factory/<batch>/web/...` in the `fx-b007/b010/b011-toon` worktrees; b006 re-rendered from `origin/main` with `render:all --engine web` in the `quality-audit` worktree). For every variant the `.fx.json` hash equals the `fxHash` in the last Opus review, so these are the passed versions.
- Per variant I looked at the 12-frame dark sheet and the light-background sheet of the default element, plus the peak frame of every other element, and wrote my six scores, verdict and notes before opening the old review JSON.
- Blind limit: to pick the scope I had to read each review's mean (7.0-7.3) and verdict; the per-axis scores, notes and fixes I read only after all 34 of mine were written.
- Verdicts: **KEEP** = truly good, ship as is; **FIX** = worth keeping after the listed 1-3 changes; **DROP** = weak, better left out (fewer and better).

## Summary

- Variants: 34. **KEEP 3, FIX 25, DROP 6.**
- Mean of the six-criterion means: **audit 6.59 vs critic 7.10 (gap 0.51)**. I scored lower on 31 of 34, the same on 1, higher on 2.
- Per criterion (audit vs critic): readability 6.97 vs 7.35, value_colour 6.21 vs 7.00, timing_weight 6.68 vs 7.03, layering_richness 5.97 vs 6.97, style_fidelity 6.91 vs 7.21, technical 6.79 vs 7.00. The largest gaps are layering/richness and value/colour.
- Under the same pass rule, 7 of 34 would pass on my scores; 4 of those 7 (bouncing, missile, tracer, barrage) I still mark FIX, because reaching the threshold is not "truly good".
- **Self-review inflated scores: yes.** 16 of the 34 critic reviews give exactly 7 on all six criteria, the minimum that passes, and 12 of those 16 are round 2-3 passes after "revise" rounds. A flat 7/7/7/7/7/7 is not a judgement of the frames; it is the threshold. My scores on the same frames spread from 4 to 8 and sit 0.5 lower on average. Recommendation: the critic must not be the author (or the author's session); a re-review by a fresh critic should gate any pass at 7.0-7.3.

Recurring problems across the set (worth fixing in the style guide or the recipes, not per effect):
- Opaque dark-red fills inside discs and panels (magic_circle/vertical, shield/hex, shield/wall, zone/mine, zone/trap, zone/surface, sky_strike/barrage telegraph, aura/buff): they read as plates, coins or badges, not light, and turn into pink or grey tiles on the light background.
- Outros and smoke as saturated as the primary (muzzle/cannon, projectile/missile, projectile/lob), against the toon guide's "outros lower value, saturation and opacity".
- Near-black spurs, holes and smoke that read as dirt (cast/channel, death/ash, cone/flamethrower).
- Peak moments without the hottest value (cast/hand_flash, projectile/lob, projectile/disc).
- b006 projectiles share one impact template (star, ring, puff), so bouncing, disc, lance, orbiting and tracer look alike after the hit.

## Worst six

![worst six](2026-12-06-quality-audit-worst6.png)

Frames 2, 4, 6, 8, 10, 12 of the default element. All six are DROP.

## Table

Scores: R readability, V value/colour, T timing/weight, L layering/richness, S style fidelity, Tc technical. "Audit" = mine, "critic" = the last Opus round (round number in brackets).

| Variant | Batch | Audit R/V/T/L/S/Tc | Audit mean | Critic R/V/T/L/S/Tc | Critic mean | Verdict |
|---|---|---|---|---|---|---|
| environment_loop/crystals | b010 | 6/5/4/4/7/5 | 5.2 | 8/7/6/6/8/7 | 7.0 (r1) | **DROP** |
| shield/wall | b007 | 6/6/6/5/5/7 | 5.8 | 7/7/7/7/7/7 | 7.0 (r3) | **DROP** |
| aura/flame | b007 | 6/6/6/5/6/7 | 6.0 | 7/7/7/7/7/7 | 7.0 (r2) | **DROP** |
| weapon_trail/glow | b010 | 6/6/7/5/5/7 | 6.0 | 7/7/7/7/7/7 | 7.0 (r3) | **DROP** |
| cone/flamethrower | b011 | 6/6/6/6/7/7 | 6.3 | 7/7/7/7/7/7 | 7.0 (r1) | **DROP** |
| zone/surface | b011 | 7/5/6/6/7/7 | 6.3 | 7/7/7/7/7/7 | 7.0 (r1) | **DROP** |
| cast/hand_flash | b010 | 7/5/7/6/7/6 | 6.3 | 7/7/7/6/8/7 | 7.0 (r2) | **FIX** |
| muzzle/cannon | b006 | 7/5/7/5/7/7 | 6.3 | 7/7/7/7/7/7 | 7.0 (r3) | **FIX** |
| shield/hex | b007 | 7/6/6/6/6/7 | 6.3 | 8/7/7/7/7/7 | 7.2 (r2) | **FIX** |
| zone/mine | b011 | 7/6/6/5/7/7 | 6.3 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| zone/trap | b011 | 7/6/6/6/7/6 | 6.3 | 7/7/7/7/7/7 | 7.0 (r1) | **FIX** |
| aura/buff | b007 | 7/6/6/6/7/7 | 6.5 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| cast/precast | b011 | 7/7/6/5/7/7 | 6.5 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| cone/breath | b011 | 7/6/6/5/8/7 | 6.5 | 8/7/7/7/7/7 | 7.2 (r1) | **FIX** |
| cone/spray | b011 | 6/6/7/7/6/7 | 6.5 | 7/7/7/7/7/7 | 7.0 (r1) | **FIX** |
| muzzle/gun | b006 | 6/7/7/5/7/7 | 6.5 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| vortex/whirlwind | b011 | 8/6/6/6/7/6 | 6.5 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| cast/channel | b010 | 7/6/7/7/7/6 | 6.7 | 7/7/7/7/7/7 | 7.0 (r2) | **FIX** |
| impact_surface/footstep | b010 | 7/6/7/6/7/7 | 6.7 | 7/7/7/6/8/7 | 7.0 (r1) | **FIX** |
| magic_circle/vertical | b007 | 8/6/6/6/7/7 | 6.7 | 8/7/7/7/8/7 | 7.3 (r2) | **FIX** |
| projectile/lob | b006 | 7/6/7/6/7/7 | 6.7 | 7/7/7/7/7/7 | 7.0 (r3) | **FIX** |
| weapon_trail/enchant | b010 | 6/7/7/6/7/7 | 6.7 | 7/7/7/7/7/7 | 7.0 (r3) | **FIX** |
| weapon_trail/ribbon | b010 | 7/7/7/5/7/7 | 6.7 | 8/7/7/6/8/7 | 7.2 (r1) | **FIX** |
| projectile/disc | b006 | 7/6/7/7/7/7 | 6.8 | 8/7/7/7/7/7 | 7.2 (r1) | **FIX** |
| projectile/orbiting | b006 | 7/7/7/6/7/7 | 6.8 | 8/7/7/7/7/7 | 7.2 (r2) | **FIX** |
| zone/puddle | b011 | 8/6/6/6/8/7 | 6.8 | 8/7/7/7/7/7 | 7.2 (r1) | **FIX** |
| death/ash | b007 | 7/7/8/7/7/6 | 7.0 | 7/7/8/8/7/7 | 7.3 (r1) | **FIX** |
| projectile/bouncing | b006 | 7/7/7/7/7/7 | 7.0 | 8/7/7/7/7/7 | 7.2 (r2) | **FIX** |
| projectile/missile | b006 | 8/6/7/7/7/7 | 7.0 | 8/7/7/8/7/7 | 7.3 (r2) | **FIX** |
| projectile/tracer | b006 | 8/7/8/6/6/7 | 7.0 | 8/7/7/7/7/7 | 7.2 (r1) | **FIX** |
| sky_strike/barrage | b011 | 7/6/8/8/7/7 | 7.2 | 7/7/8/8/7/7 | 7.3 (r1) | **FIX** |
| cast/charge | b010 | 8/7/7/6/8/7 | 7.2 | 7/7/7/7/8/7 | 7.2 (r2) | **KEEP** |
| impact_surface/bullet | b010 | 7/7/8/7/8/7 | 7.3 | 7/7/7/7/8/7 | 7.2 (r1) | **KEEP** |
| projectile/lance | b006 | 8/7/8/7/8/7 | 7.5 | 8/7/7/7/7/7 | 7.2 (r1) | **KEEP** |

## Notes and fixes per variant

### DROP

**environment_loop/crystals** (b010, audit 5.2 / critic 7.0). A static purple spike cluster on a black lumpy blob (f2-f11): almost nothing moves, the black blob is the largest mass and reads as a stain on both backgrounds, and f1/f12 show a smaller cluster, so the loop visibly grows and shrinks.

**shield/wall** (b007, audit 5.8 / critic 7.0). Nested square frames with an opaque dark-red fill and a few sparkles (f2-f10) read as a picture frame or UI panel, not a barrier; the f11 break is a flat full-yellow square and f12 scatters plain squares; nothing in the hold says energy or shield.

**aura/flame** (b007, audit 6.0 / critic 7.0). Flame is a heap of flat triangles (f2-f10): reads as crystal spikes, not fire licks; no lobed or teardrop shape, no core-to-tip value order; grey smoke puffs on light bg (f12) look like dirt.

**weapon_trail/glow** (b010, audit 6.0 / critic 7.0). The trail is a rounded, constant-width tube with a soft halo (f3-f10): it reads as a sausage or worm, not a blade trail; no taper, no crisp crescent edge, and the soft glow edge breaks toon; ribbon covers the same need better.

**cone/flamethrower** (b011, audit 6.3 / critic 7.0). A thin needle jet with clumps of puffs at the tip (f3-f10): reads as rocket exhaust or a lance, not a flamethrower cone; the tip smoke goes near-black on the light bg (f4-f11 light); overlaps cone/breath, which is the better base.

**zone/surface** (b011, audit 6.3 / critic 7.0). An opaque disc with a thick bright rim and a star decal inside (f2-f10) reads as a plate or a pizza, not burning ground: the brightest value is the rim, not the fire; the puffs and drips inside are small and lost; zone/puddle already covers this need better.

### FIX

**cast/hand_flash** (b010, audit 6.3 / critic 7.0). The flash itself (f5) is a flat mid-orange four-point star with no hot core, so the brightest moment is not the brightest value; the centre then fills with a maroon blob (f7-f11) that reads as mud; f4 is a garbled scribble frame.
1. Give the f5 star a near-white core band and a 1-frame white flash
2. Lift the centre smoke to a lighter, smaller puff that dies before the ring
3. Clean the f4 transition frame

**muzzle/cannon** (b006, audit 6.3 / critic 7.0). Flash star (f1) and short flame cone (f2-f3) read, but for a cannon it is small and light; the smoke (f4-f10) stays as saturated as the flame, so outros are not lower in saturation, and it reads as an orange cloud, not smoke.
1. Desaturate and darken the smoke to warm grey with an orange underside only in f4-f5
2. Scale the flash and add a short expanding ring for weight
3. Add 4-6 sparks out of the barrel

**shield/hex** (b007, audit 6.3 / critic 7.2). Clear hex shield with a nice shatter into hex outlines (f11-f12), but during the hold (f2-f10) it is an opaque dark-red plaque with concentric hex lines and a few drifting hex outlines: no rim-bright fresnel read, nothing reacts, and on the light bg it is a pink tile.
1. Make the face mostly transparent with a 2-band bright rim (fresnel-like) instead of an opaque fill
2. Add one hit-ripple hex ring during the hold
3. Keep the f11-f12 shatter

**zone/mine** (b011, audit 6.3 / critic 7.0). Readable armed-mine marker with a blink (f3, f7), but it is an opaque orange plate with a flower blob in the middle that reads as a button or badge; the hold (f4-f10) is static apart from the blink, and it ends by dropping to a bare ring (f11-f12).
1. Make the plate interior transparent with a hazard ring and spokes
2. Pulse the outer ring outward on each blink
3. Fade the whole marker instead of popping to a ring at f11

**zone/trap** (b011, audit 6.3 / critic 7.0). The spiked rim reads as a trap telegraph (f3-f10) and the inner ring pulses (f3, f7), but the interior is an opaque dark-red disc with a brown star (grey-brown on the light bg), the hold is the same frame four times, and it ends by popping to a bare ring (f11) with nothing at f12.
1. Make the interior transparent with only the star lines
2. Snap the spikes inward on each pulse
3. Fade or shrink the marker over f10-f12 instead of the f11 ring pop

**aura/buff** (b007, audit 6.5 / critic 7.0). Rings + rising triangles read as a buff at f3-f10, but the triangles look like generic shards, the inner disc is an opaque dark plate, and the dark element is near-invisible.
1. Swap rising triangles for chevrons/stars with a scale pop
2. Make the inner disc a thin translucent band, not an opaque plate
3. Raise value of the dark element's rim

**cast/precast** (b011, audit 6.5 / critic 7.0). Clean small hand glow with ring and tear sparks (f2-f11), but thin: one ring and a dot, and the ring pulses in and out at random (f5-f8) instead of building toward the cast.
1. Make the ring tighten steadily (anticipation build) instead of pulsing
2. Add a faint inward-drawn spark layer
3. End on a clear release pop rather than a lone ring (f11)

**cone/breath** (b011, audit 6.5 / critic 7.2). Good lobed toon puffs with a hot mouth (f3-f10), but it reads as a rolling cloud, not a cone: the plume never widens with distance, and the dark-red outer band is most of the area so the mass looks heavy (f4, f9).
1. Spread the plume into a widening cone (scale and spread up with distance)
2. Shrink the dark outer band so mid orange dominates
3. Add a sparse ember/streak layer along the cone edge

**cone/spray** (b011, audit 6.5 / critic 7.0). Spray of streaks and small puffs (f3-f10) is lively, but small and ragged; no clear cone silhouette, and the scratchy streaks look painterly rather than hard-edged toon; dark streaks on light bg (f4-f11 light).
1. Give the spray a clear wedge silhouette (bigger spread angle, consistent outer edge)
2. Fewer, fatter streaks with hard ends
3. Lift the darkest streak band off near-black

**muzzle/gun** (b006, audit 6.5 / critic 7.0). Correct order (flash f1, flame tongue f2, puff f3-f8) but tiny: the peak (f2) is a few dozen pixels, the flash is a thin star without a side cross, and half the sheet is empty (f9-f12), so there is little to look at.
1. Scale the f1-f2 flash about 1.5-2x with a short side-cross
2. Add 2-4 hot sparks
3. Let the puff drift and fade over f6-f10 instead of ending at f8

**vortex/whirlwind** (b011, audit 6.5 / critic 7.0). Strong funnel silhouette (f2-f10), but the inside is camouflage-like blobs that change shape at random between frames, so it does not read as spinning; black gaps punch through the body (f2, f6, f10).
1. Replace the blob bands with diagonal swirl strips that scroll steadily around the cone
2. Fill the black gaps with the darkest band
3. Add a few debris bits lifting at the base

**cast/channel** (b010, audit 6.7 / critic 7.0). Readable hand-orb with orbiting crescents (f5-f9), but the dark-red tear spurs read as dirt and turn grey-black on light bg (f5-f9 light); earth element jumps to a different square-star shape at its peak; release f11 square star pops in on one frame.
1. Lift the dark spurs to a mid-value element hue (no near-black drops)
2. Match the earth element to the shared shape family
3. Add one anticipation frame before the f11 release star

**impact_surface/footstep** (b010, audit 6.7 / critic 7.0). Dust ring kicks out and settles (f2-f7), but the f2-f3 puffs are bright cream, too loud for a footstep tier, and the lingering decal is a flat brown flower shape held unchanged for five frames (f8-f12).
1. Drop the puff value and saturation to a low-tier dust (no cream highlight)
2. Shrink the decal and fade it out by f12 instead of holding it

**magic_circle/vertical** (b007, audit 6.7 / critic 7.3). Clear hexagram circle that opens (f1-f2), holds and bursts to sparks (f11-f12); but the disc is filled with opaque dark red, so it reads as a medallion or coin, not a glyph of light (pale plate on light bg f2-f10); the hold barely changes f5-f10; dark element collapses to a flat purple disc.
1. Make the disc interior transparent so the glyph lines carry the shape
2. Counter-rotate the outer crescent ring and inner star during the hold
3. Give the dark element a lighter rim band

**projectile/lob** (b006, audit 6.7 / critic 7.0). Lobed fireball with an arcing puff trail reads as a lobbed shot (f2-f7), but the impact (f8) is a flat mid-yellow disc with four small spikes and no hot core, so the hit is the dullest frame; f9 ring has scattered dots inside rather than a burst.
1. Give the f8 impact a near-white core and a 2-band lobed fireball with scale pop
2. Turn the f9 dots into a spiky decal or sparks thrown outward
3. Desaturate the trail puffs toward the tail

**weapon_trail/enchant** (b010, audit 6.7 / critic 7.0). A star-tipped arc sweeps across (f3-f9) with flame licks, but the licks hang straight down along the whole arc like drips on a comb (f5-f8), so the swing direction is hard to read; no continuous swoosh band ties the licks together.
1. Add a continuous tapered swoosh ribbon under the licks
2. Bend the licks to trail opposite the swing direction instead of hanging down
3. Fade the tail licks earlier than the tip

**weapon_trail/ribbon** (b010, audit 6.7 / critic 7.2). The banded ribbon sweeps and tapers into a crescent as it dies (f3-f10), with the hot band at the leading edge; but the head is a fat rounded capsule (f3-f6), not a sharp tip, and the trail is the only layer (no sparks, no flash at the swing peak).
1. Sharpen the leading end into a pointed crescent tip
2. Add 3-6 short sparks shed from the tip at f5-f8
3. Thin the ribbon width toward the tail from the first frame

**projectile/disc** (b006, audit 6.8 / critic 7.2). Spawn ring, flight, crescent impact and smoke all present (f1-f12), but the projectile does not read as a disc: it is a spiked ball with a pill-shaped trail (f3-f7), and its centre is the darkest value (dark red dot), inverting the value order the impact (f8) gets right.
1. Make the projectile a flat spinning saw/disc shape (ellipse with notched rim, spin visible frame to frame)
2. Put the hot value in the centre, dark only on the rim
3. Replace the pill trail with a short tapered arc trail

**projectile/orbiting** (b006, audit 6.8 / critic 7.2). Readable but generic: the orb sits inside a thick ring like a target (f3-f7), the "orbiting" satellites are two plain dots that do not read as orbiting in stills, and the impact (f8-f12) reuses the same star/ring/puff template as bouncing, disc and lance.
1. Drop the thick ring around the core
2. Give the satellites short curved trails so the orbit reads in a single frame
3. Vary the impact so the satellites scatter outward on hit

**zone/puddle** (b011, audit 6.8 / critic 7.2). Reads instantly as a lava puddle in toon bands with bubble rings (f2-f10), and shrinks away cleanly (f11-f12); but the dark outer band is most of the area, the bubbles are thin outlines that never pop, and the hold has almost no motion beyond them.
1. Make bubbles filled domes that pop into a small ring and a 2-frame splash
2. Add a slow edge wobble to the outer lobes
3. Narrow the dark outer band

**death/ash** (b007, audit 7.0 / critic 7.3). Best idea in the set: the body burns orange, chars and crumbles into ash puffs and a ground smudge (f1-f12), with layers dying in order. But the burn holes in f1-f2 are opaque near-black fills, not cut-outs (black spots also on the light bg), and the plain oval reads as a placeholder egg.
1. Make the burn holes alpha cut-outs with a glowing orange edge
2. Break the f1 silhouette with a stepped dissolve edge so it reads as a body, not an egg

**projectile/bouncing** (b006, audit 7.0 / critic 7.2). Orb, bounce marks and a final ring burst all read (f3-f10), but the trail is a stack of offset discs (f4, f6, f8), not a tapered ribbon, and the bounce marks are small flat squares that look like debris.
1. Replace the disc-stack trail with a tapered 3-band ribbon
2. Make each bounce a small squash-and-ring pop instead of a square
3. Keep the f9 ring burst as is

**projectile/missile** (b006, audit 7.0 / critic 7.3). Launch flash (f1), curving missile with puff trail (f3-f6) and a strong white impact star (f7) read well; but the f8 explosion is a lumpy beige "brain" blob inside a ring, and the smoke trail stays saturated red instead of cooling to grey.
1. Replace the f8 lumpy blob with a lobed 2-3 band fireball
2. Cool the trail puffs from orange to warm grey along their life
3. Keep f7 as is

**projectile/tracer** (b006, audit 7.0 / critic 7.2). Very readable shot (muzzle star f1-f2, fast streak f3-f5, white impact star f6, ring and puff f7-f12) with good timing, but the streak body is a smooth soft gradient ellipse with a blurred halo (f3-f5), which is a realistic tracer, not toon.
1. Rebuild the streak as a hard 3-band tapered ribbon (white core, amber mid, dark rim) with no soft halo
2. Add 2-3 short sparks off the f6 impact

**sky_strike/barrage** (b011, audit 7.2 / critic 7.3). Good structure: telegraph (f2-f4), falling shells (f4-f6), star impacts (f6-f7), smoke and a spiky decal (f8-f12). But the telegraph is a huge opaque disc with a dark-red fill that hides the ground, and its rim turns cream at f5/f7, brighter than the impacts it frames.
1. Make the telegraph a ring plus a translucent low-value fill (or hatch) instead of an opaque plate
2. Keep the rim below the impact value
3. Let the impacts land at staggered times across f5-f8

### KEEP

**cast/charge** (b010, audit 7.2 / critic 7.2). Clean toon charge: ring contracts f1-f3, spiked core builds f4-f10, four-point release star f11, low-value outro ring f12; scribbly white swirl inside the core (f4-f10) is the only noisy part.

**impact_surface/bullet** (b010, audit 7.3 / critic 7.2). Small, correct bullet hit: 1-frame flash star (f1), spiky burst and tan dust puff (f2-f6) that cools to grey, then a cracked decal star that lingers (f8-f12); scale fits the role.

**projectile/lance** (b006, audit 7.5 / critic 7.2). Clean read: launch ring (f1), sharp lance with banded trail (f3-f6), bright four-point impact star with the hottest value at contact (f7), ring (f8) and cooling smoke (f9-f12). Dark element swaps the star for a dimmer ring at peak, still fine.

## Reproduce

```
git worktree add .claude/worktrees/quality-audit -b quality-audit origin/main
npm run render:all -- --engine web --only <role>/<variant> --checks --out out/factory/b006-toon/web
npm run factory -- check out/factory/b006-toon/web
```
b007, b010 and b011 frames: `out/factory/<batch>/web/<role>/<variant>/toon/<element>/` in the `fx-<batch>` worktrees.
