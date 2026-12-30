# Effect previews

[Browse the current studies](https://tavlei.github.io/tavlei-fx/preview/). Each card plays an FXIR definition directly with the three.js WebGL runtime. Drag to orbit, choose the light background to inspect edges, or scrub to pause. Press Hit for a shield response or pickup burst. Arrow keys switch effects and Space toggles playback when focus is outside the controls.

**Studio** shows the effect in isolation. Switch to **Harbor** to see it against a sky, a town and a stone pier. **Mage** adds a character at the centre. **Duel** puts the caster and target at opposite ends of the shot. Try [an aurora above the mage](https://tavlei.github.io/tavlei-fx/preview/?fx=weather%2Faurora%2Frealistic&stage=mage). The environment stays in the gallery and the copied iframe. Single-effect downloads contain only the chosen effect and its assets.

## Bring one study into a game

[Try a homing launch](https://tavlei.github.io/tavlei-fx/preview/?set=Seekers&fx=projectile%2Ftide_ray%2Ftoon&event=launch). Select a palette, then choose the game event beside **three.js**. The link keeps that choice. **Code** shows the import, the call and the task before you download anything.

Use **Download .mjs** to get one file with the effect, meshes, textures, credits and runtime. Save it with your game code and send it with **Copy task for agent**. The task names the exact file. The game supplies [three.js](../../skills/tavlei-fx/references/threejs.md#use-one-downloaded-module). These studies can still change during review. Their IDs may be absent from the installed runtime.

For the ray, use two live objects so the shot can follow a moving target.

```js
fx.play('projectile/tide_ray:water', { from: wand, to: target, style: 'toon' })
```

Test a sidestep and a target that leaves the scene. Keep damage in the game. For a [compound shield](https://tavlei.github.io/tavlei-fx/preview/?fx=shield%2Fhandheld%2Frealistic&event=equip), keep the original loop and call `handle.proc()` on a block. Stop the loop on unequip.

New offline collections include the same event controls and single-file exporter. Existing archives retain the version they shipped with. On a device without WebGL, the gallery shows the default palette and exports that selection.

## Share a set

Open a set such as [Wonders](https://tavlei.github.io/tavlei-fx/preview/?set=Wonders), [Guardians](https://tavlei.github.io/tavlei-fx/preview/?set=Guardians) or [Crossfire](https://tavlei.github.io/tavlei-fx/preview/?set=Crossfire). Use the arrows to stay within the set. **Copy link** includes the active set, study, element and scene. The text you type in the search box stays local. You can search for translated names where available, including `пагода` and `медный дракончик`. Select **All sets** to search the whole gallery.

Use **RU** or **EN** to switch languages without interrupting playback or changing the filter. The gallery loads Russian descriptions on demand and keeps original text for any untranslated study. The integration task stays in English.

[Открыть русскую версию](https://tavlei.github.io/tavlei-fx/preview/?lang=ru). Поиск понимает русские и английские названия, стихии и описания. Например, выберите [след на снегу](https://tavlei.github.io/tavlei-fx/preview/?lang=ru&set=Footfalls&fx=movement%2Fsnow_print%2Ftoon&event=step) и откройте «Код». Вызов привязан к шагу персонажа.

## Traps

[Fire the forge press](https://tavlei.github.io/tavlei-fx/preview/?set=Traps&fx=ground_slam%2Fforge_press%2Ftoon&event=trap) or [take all four traps](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Traps.zip). The alert ring closes before the hit. Each mechanism resets after one impact.

Use the three.js module for the full effect. Pass the fixed floor position in `trapPoint` even if the player has already stepped away. In the game, test who is still in range at impact. A visual hit alone does not confirm damage.

Each GLB includes a node named `contact`. These are two ways to run the same mechanism.

| Action | Clips | Timing |
| --- | --- | --- |
| Run one cycle | `Trigger` | One `hit` after 1.4 seconds. |
| Wait for a decision | `Arm`, then `Strike` or `Cancel` | Hold the last frame of `Arm`. Only `Strike` emits `hit`, 0.4 seconds into the clip. |

Read times from `clip.userData.events`. Fire a cue when the previous time was below its value and the current time has reached or passed it. Read the world position of `contact` after updating the mixer. The node follows the press face, the tallest thorn, the left ram or the owl's feet. The GLB carries the mechanism and clips. Open `Open.html` in the ZIP to see the particles too.

## Transit

[Lower the drawbridge](https://tavlei.github.io/tavlei-fx/preview/?set=Transit&fx=spawn%2Fmaple_drawbridge%2Ftoon) or [download the four models](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Transit.zip). Each GLB has two clips and a `landing` node. Sample `landing` in world space after updating the animation mixer.

| Model | Outbound and return | When to change gameplay |
| --- | --- | --- |
| Maple drawbridge | `Deploy` and `Retract` | Allow travel once both leaves lock. |
| Sun turntable | `Deploy` and `Retract` | Wait for the rail links to rise and the signal arms to clear. |
| Pine tram | `Ride` and `Return` | Attach the rider to the cabin floor and wait for the swing to end. |
| Quarry lift | `Ride` and `Return` | Move cargo with the platform. The counterweight travels the other way. |

Read seconds from `clip.userData.events` in three.js. Close a route at `signal` before retracting a bridge. Only reopen it at `ready` on deployment. For the lift and tram, attach at `depart`, detach at `arrive`, and keep the clip's last pose until you reverse. The return clip has its own times. If a frame crosses two markers, process them in order.

The source VFX includes highlights, steam or snow. The exported GLBs carry the mechanical animation. Use `Open.html` in the ZIP to see each effect with particles.

## Upgrades

[Raise the harbour light](https://tavlei.github.io/tavlei-fx/preview/?set=Upgrades&fx=level_up%2Fharbor_beacon%2Ftoon) or [download four building upgrades](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Upgrades.zip). Each GLB opens at the first tier. Play `Build` at placement if you want the building to appear. Play `Upgrade` once and clamp its final pose.

| Building | What moves | Parent of `power_socket` |
| --- | --- | --- |
| Harbour beacon | The gallery rises and the lantern sweeps the pier. | `lens` |
| Lily spring | Six petals open while four streams feed the fountain. | `pearl` |
| Clock hall | Both hands reach noon and two bells swing. | `minute` |
| Sky harbour | The terminal lifts, unfolds its wings and starts its propeller. | `rotor` |

In the GLB, the `Upgrade` clock starts from zero after `Build`. Read `clip.userData.events` in three.js. Use `ready` (1.161 s) to change the gameplay tier, then read the world position of `power_socket` at `power` (1.433 s) for the flash. If one update crosses both cues, process them in order and emit each once. In the complete VFX preview, these same moments are 1.634 s and 1.906 s from placement. The archive includes both the preview with particles and the standalone models.

## Festival

[Serve a tray of buns](https://tavlei.github.io/tavlei-fx/preview/?set=Festival&fx=spawn%2Fpanda_steamer%2Ftoon) or [download four animated food stalls](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Festival.zip). Each GLB starts with a built stall and an empty counter. Play `Build` if the building should appear, `Cook` for one order, then `Serve` when a customer takes it. Hold the end of `Cook` while you wait. The last pose of `Serve` is the starting pose of `Cook`.

Use the local clip times in `clip.userData.events` in three.js or `animations[].extras.events` in the file. Play each clip once. When the clock crosses `collect`, sample the `pickup` child's world position at that instant. Award the order once even if a frame also crosses `reset`. Keep the inventory update in the game.

| Stall | `cook` cue in Cook | Part carrying pickup |
| --- | ---: | --- |
| Waffle roost | 0.399 s | Waffle |
| Snow cone | 0.669 s | Sliding cup |
| Panda steamer | 0.323 s | Jade tray |
| Popcorn parade | 0.608 s | Paper carton |

For all four stalls, `Cook` is ready at 1.629 s. `Serve` marks collection at 0.587 s and reset at 1.103 s. The gallery and `Open.html` in the ZIP add steam, shavings and sparks to the animated models.

## Patrol

[Line up a shot](https://tavlei.github.io/tavlei-fx/guides/lead-shot/) between any Sentries tower and any Patrol target. The [three.js example](../range) samples the moving muzzle and the painted center at different times. [Download the editable scene](https://tavlei.github.io/tavlei-fx/guides/lead-shot/Tavlei-FX-Lead-Shot.zip) to try all 16 pairs offline.

[Hit the clockwork crab](https://tavlei.github.io/tavlei-fx/preview/?set=Patrol&fx=impact%2Fclack_crab%2Ftoon) or [get four targets](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Patrol.zip). Each GLB includes a child named `bullseye`. After updating the animation, read its world position to aim at the painted center. Translate the scene root to move the target through the level.

Loop `Patrol` for the gait. On collision, play `Hit` once. Read `clip.userData.events` in three.js or `animations[].extras.events` in the GLB. `contact` is at zero. `accent` marks the second beat, such as the crab closing its claws. At `recovered` the target is back at the start of `Patrol`. For a hit midway through a stride, blend into `Hit` over a few frames. Let the game decide hits and damage.

| Target | Accent | Motion |
| --- | ---: | --- |
| Tin crab | 0.217 s | Closes both claws over its target |
| Puffer blimp | 0.301 s | Inflates and spreads its spines |
| Spring ram | 0.443 s | Snaps its helmet forward |
| Copper snail | 0.526 s | Scatters seeds before peeking out |

The web effect starts with the collision, then plays one patrol cycle. Use the GLB for the separate clips or the gallery module for the full effect with particles.

## Sentries

[Fire the koi cannon](https://tavlei.github.io/tavlei-fx/preview/?set=Sentries&fx=summon%2Fkoi_spout%2Ftoon) or [download the four towers](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Sentries.zip). The four GLBs in `Models/` start armed. Play `Build` once if you want to assemble a tower. Play `Fire` once per shot. Its last pose matches the first, so another shot can start immediately.

| Tower | `Fire` release in seconds | Where to launch |
| --- | ---: | --- |
| Koi spout | 0.641 | Center of the brass mouth |
| Acorn sling | 0.723 | Seed as it leaves the cup |
| Prism spire | 0.914 | Tip of the rising crystal |
| Storm belfry | 0.836 | Point where the clapper touches the bell |

Times are relative to each clip. In three.js, read `fire.userData.events.release` on the `Fire` clip. Other glTF readers can use `animations[].extras.events`. If a frame crosses the release time, sample the pose at release, read `muzzle.getWorldPosition(point)` and `muzzle.getWorldDirection(direction)`, launch once, then advance through the rest of the frame. The child node points along local +Z. Rotating the tower also rotates the launch direction.

The oak GLB includes a flying seed. To replace it, hide the `acorn` mesh until the reload. To keep the water, sparks and other particles in three.js, use **Download .mjs** in the gallery. Its one-shot timeline includes the 0.81 second build.

## Switches

[Use all four in one puzzle](https://tavlei.github.io/tavlei-fx/guides/owl-gate/). The [three.js helper](../gate) samples each `Activate` clip from one clock. [Stop at the gate cue](https://tavlei.github.io/tavlei-fx/guides/owl-gate/?at=3.505) and compare it with the fully open pose.

[Open the owl door](https://tavlei.github.io/tavlei-fx/preview/?set=Switches&fx=spawn%2Fowl_door%2Ftoon) or [download all four mechanisms](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Switches.zip). The `Models/` folder has one GLB per puzzle piece. Place its origin on the floor. Play `Activate` once, hold the final pose and play `Reset` to reverse it. Both clips last 2.9 seconds. The full FXIR playback in `Open.html` adds sparks and clears at three seconds.

| Mechanism | Touch | Trigger | Ready |
| --- | --- | --- | --- |
| Finch lever | Handle takes up tension | Latch trips | Signal flag rises |
| Lily plate | Plate descends | Plate bottoms out | Seed floats above the petals |
| Sun mirror | Disk begins to turn | Mirror faces forward | Rim reaches its stop |
| Owl door | Seal rises | Hinges release | Passage is clear |

Read the seconds from `clip.userData.events` after loading the GLB with three.js GLTFLoader. Test the interval `previous < event && event <= current` so a long frame cannot skip an event. When the player reverses mid-move, start the other clip at `duration - elapsed`. Reset has `retract`, `release` and `idle` markers. Keep the game in charge of collisions. Wait for `ready` before allowing passage and check the doorway is empty before closing it.

## Caravan

[Deploy a fruit cart](https://tavlei.github.io/tavlei-fx/preview/?set=Caravan&fx=spawn%2Forchard_cart%2Ftoon) or [download all four buildings](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Caravan.zip). The GLBs in `Models/` have two 2.9 s clips each. Place the origin on the ground. Play `Deploy` once and hold the final frame until the player folds the building with `Pack`.

| Building | Release | Brace | Ready |
| --- | --- | --- | --- |
| Tent | Roof slides in | Feet reach their stops | Pennant stands upright |
| Fruit cart | Awning lifts | Corner posts extend | Counter opens and sign rises |
| Clock tower | Upper tier rises | Clock house seats | Cuckoo comes out |
| Puppet theatre | Stage rises | Arch locks | Curtains part |

Read the times in seconds from `animations[i].extras.events` in the glTF JSON. Enable interaction on `ready`. The reverse clip marks `close`, `fold` and `packed`. If the player interrupts deployment at time `t`, start `Pack` at `2.9 - t` and skip markers that already passed. Use the current game state to decide whether the shop can open. Scrubbing the animation must never sell an item.

The gallery plays the forward effect with sparks and light rings. The GLBs contain the rigid parts, materials and animation. Art selection and a Unity comparison are still pending.

## Reveals

[Open a treasure chest](https://tavlei.github.io/tavlei-fx/preview/?set=Reveals&fx=spawn%2Fcoin_coffer%2Ftoon) or [download the four props](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Reveals.zip). Each comes with an animated GLB in `Models/`. Play `Open` once at ground level and hold the final pose. Open `Open.html` for the particles and a scrubber.

| Prop | Unlock | Release | Accent |
| --- | --- | --- | --- |
| Coin coffer | Lid swings back | Coins launch | Gold afterglow |
| Mimic | Eye opens | Jaws open | Teeth snap shut |
| Jade lotus | First petals unfurl | Pollen rises | Stone reaches its upper position |
| Sun shrine | Doors part | Disc rises | Feathers fan out |

Read `animations[0].extras.events` in the glTF JSON for the three event times in seconds. On each update, process every marker crossed since the previous frame. Keep rewards in game state so replaying the animation cannot grant an item twice. The models are studies awaiting art selection and Unity comparison.

## Woodcut

[Fell an apple tree](https://tavlei.github.io/tavlei-fx/preview/?set=Woodcut&fx=death%2Fapple_fall%2Ftoon) or [download the four trees](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Woodcut.zip). These studies are still under review.

[Aim the fall](https://tavlei.github.io/tavlei-fx/guides/tree-fall/) and freeze the frame when the first branch hits the ground. The [three.js example](../timber) plays both contacts even when a single frame spans them.

Open `Open.html` to compare wood chips, apples, powder and petals. The files in `Models/` contain the rigid pieces and their textures. The trunk and lower branch pivot separately. The apple tree also has three moving fruits.

In a game, place the model at the base of the tree and turn local +X toward the landing. Play `Fell` once and hold the last frame. Read `animations[0].extras.events` in the glTF JSON for three times in seconds. `cut` is the first spray of chips, `brush` is when the low branch touches down and `land` is when the crown strikes the ground. Leave the `root` node visible to keep the stump.

## Footfalls

[Draw a trail](https://tavlei.github.io/tavlei-fx/guides/footfalls/) with a boot, paw or horseshoe. Compare powder, clay, moss and gravel. Place each print at a fixed contact point. Aim from behind the foot towards that point to align the toe with the direction of travel.

[Inspect one print](https://tavlei.github.io/tavlei-fx/preview/?set=Footfalls&fx=movement%2Fsnow_print%2Ftoon) or [download all four](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Footfalls.zip) for offline playback.

## Animated models

[Walk the town](https://tavlei.github.io/tavlei-fx/town/) or download [96 animated GLBs](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Dioramas.zip). Choose [GLB models](https://tavlei.github.io/tavlei-fx/preview/?set=Models) from the set menu for all downloadable 3D models. **Download GLB** is available for the Guilds, Wonders, Outpost, Crossings and Highlands sets. The town map and 96-model ZIP include the original four districts. Each file contains a base, a moving mesh and one looping animation. Smoke, lights and other particle layers are part of **Download ZIP**. [Model details](../town).

### A flock or a single animal

Open [Wildflight](https://tavlei.github.io/tavlei-fx/preview/?set=Wildflight&fx=spawn%2Fmeadow_wake%2Ftoon) or [download the collection](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Wildflight.zip). Choose swallows, cranes, long-eared bats or monarch butterflies. Each **Download GLB** contains two animation clips and one embedded texture.

* Play **Takeoff** once when a player crosses a trigger. The group appears, spreads out and vanishes. Stop or hide the model after playback.
* Loop **Fly** on its own for a single animal facing +Z. Move the model root along a path in your game. The clip uses one complete wingbeat from the lead animal, with its body travel removed.

The offline ZIP includes the four files under `Models/`. Open `Open.html` to see the effect with feathers, spray or pollen. **Scene ZIP** in the viewer exports a single editable three.js example. These are review builds. The four IDs are not in the released runtime catalog.

### Paired buildings

[Build a whale boathouse](https://tavlei.github.io/tavlei-fx/preview/?set=Seafront&fx=spawn%2Fraise_whale_dock%2Ftoon) or [download Seafront](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Seafront.zip). The other three buildings are a shell opera house, a crab cannery and a tide clock. Each building has a construction effect and a destruction effect. **Download GLB** gives the same model from either one.

Use **Build** and **Break** beside the name in the gallery to switch between the two previews at the same camera angle. For a game, start **Build** on the quay at ground level. Loop **Idle** while the building stands. Play **Break** at the end of an idle cycle or blend to its first pose if the game interrupts the cycle. The clips share the same rest pose at their boundaries. Read the event times from each animation’s `extras.events` in seconds.

| Clip | Markers |
| --- | --- |
| Build | `seal` marks the last flash. `ready` marks the settled pose. |
| Break | `crack` marks the impact. `clear` marks the end of the rigid motion. |

Trigger a marker once when play time crosses its timestamp, including when the game skips over it in one update. The archive also includes the full particle effects, which have a short tail after each rigid clip.

Open [Landmarks](https://tavlei.github.io/tavlei-fx/preview/?set=Landmarks&fx=spawn%2Fraise_tea_house%2Ftoon) and choose **Download GLB** on either half of a pair. Each file has one node per moving part and three clips. Play **Build** once, repeat **Idle** and finish with **Break**. The four [downloadable buildings](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Landmarks.zip) include a flour mill, a gatehouse, an observatory and a tea house. Extract the archive and open `Open.html` for the particle versions. The GLBs live in `Models/`.

The exporter reads the shared poses from the two FXIR definitions. The four-second idle animation is included in the GLB only. The full effects use the bundled web runtime with phase offsets and solid meshes. Earlier runtime packages may reject those fields. Unity Editor images still need review.

## Take the collection offline

The [100-study supplement](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-100-Extras.zip) includes Treasury, Bastions, Filaments and Highlands. It works independently of the original archive. Extract the two archives to different directories so that their local players each keep their own index.

[Download the 1,000-study snapshot](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-1000-Studies.zip). Extract all files and open `Open.html`. Keep the folders next to it. This snapshot contains 1,112 element choices. A study with several palettes has a selector next to its description. The player, search and individual project downloads work offline. **Copy link** gives you the hosted version of the selected effect and element.

New archives keep the initial page small. The gallery reads a study and its assets from `assets/parts/` when you select it. Leave this directory next to the rest of the extracted gallery, even if you only plan to use the individual ZIP exports.

[Waterworks](https://tavlei.github.io/tavlei-fx/preview/?set=Waterworks&fx=splash%2Fkoi_breach%2Frealistic) adds five looping water features and five short events. Its [separate offline archive](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.2/Tavlei-FX-Waterworks.zip) includes all ten. Each gallery card frames an existing render for readability. The player, reference GIF and exported effect keep their original framing.

[Seekers](https://tavlei.github.io/tavlei-fx/preview/?set=Seekers&fx=projectile%2Ftide_ray%2Ftoon) follows a clockwork swift, an unfurling seed, a manta ray, a silk lantern, an ice pinwheel and an orbital dial. Pause during flight to see the wings and fins move around their pivots. Choose **Duel** for the arrival. The [offline gallery](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.2/Tavlei-FX-Seekers.zip) bundles a three.js player with phase rotation support. Extract everything and open `Open.html`. For a project with a single study, choose **Download ZIP** in the gallery and keep the included runtime. The older preview.2 engine packages lack the rotation tracks.

## Save or edit a recording

**Reference GIF** downloads the short render from the review pass with its default palette and camera. To change the color, timing or angle, pick an element and open **Edit in mixer**. The mixer starts with the selected effect, palette and stage. Orbit the camera, then choose **Sprites + GIF** to make a square GIF or a transparent PNG atlas. These exports isolate your effect from the stage.

## Take one study into a game

Choose an effect and an available element, then click **Scene ZIP**. The browser packages that study locally. Extract the ZIP, then open `Play.html` in a WebGL 2 browser. The snapshot works without a server, an internet connection or npm. It includes a palette selector for studies with multiple authored elements.

To change the effect, use Node.js 22.23 in the extracted folder. Run `npm install` and `npm run dev`. Edit `effect.json` or `scene.js` and run `npm run build` to produce `dist/`. The snapshot in `Play.html` keeps the original downloaded version. The player loads referenced meshes before the first frame. The ZIP includes each mesh and texture with its provenance file. See the included README for the three.js calls and texture paths.

## Build and check a collection

To build a collection, use a worktree with committed sources and existing factory renders. From the repository root pass a display name, a pull request number and the path to the batch manifest. Repeat the triple for more batches. All named effects must have current passing checks. In this example, replace the paths with the locations of your rendered batches.

```sh
npm ci
npm run previews -- Celestial 485 ../spellbook/factory/batches/b068-toon-sky.yaml Woodland 485 ../spellbook/factory/batches/b069-toon-garden.yaml
node scripts/check-previews.mjs
node scripts/check-preview-download.mjs
node --import tsx scripts/check-preview-integration.mjs out/preview
node --import tsx scripts/check-preview-integration.mjs out/preview --webkit
npm run previews:archive
node scripts/check-collection.mjs out/Tavlei-FX-Studies.zip out/preview --all
python3 -m http.server --directory out --bind 127.0.0.1 8197
```

Open [the local preview](http://127.0.0.1:8197/preview/). The checks visit every card and download a sample of ZIPs in headless Chromium. Each extracted player must work from a local file without making a network request. Serve the files under `out/preview/` together. Each entry points to the specific source revision from its worktree. Push every input revision to the project before deploying a public preview.

To add a single batch to an existing gallery, pass `--extend path/to/preview` before the collection triples. The command leaves the existing gallery in place. It writes only the new studies, a combined index and the current player to `out/preview-patch/`. Overlay that directory on a copy of the original gallery and test the combined result. Duplicate slugs and conflicting assets stop the build. Use a clean output directory for a new patch. To keep a previous build, pass `--out out/new-studies` before `--extend` or before the first collection name. Choose a new directory directly under `out/`.

To refresh the viewer after a runtime fix, run `npm run previews -- --out out/viewer-update --player-only`. Choose a new folder for each build. Overlay its contents on a copy of the gallery and run `node scripts/check-previews.mjs <copy>` before publishing. This command rebuilds the page, scripts, licenses and download kit. It leaves the study index, effects, images and source links alone. Previously packaged offline ZIPs keep the runtime they shipped with.

The archive command creates a new file and refuses to overwrite an existing ZIP. To specify an output path, run `npm run previews:archive -- out/preview out/my-studies.zip`. The archive bundles only the effects named in the current index and their dependencies. The offline test extracts that ZIP into a temporary directory, opens it in a fresh browser with the network disabled, and exports and opens a project from inside the collection. The `--all` flag exercises all available palettes.

The build includes the default element's reference image, GIF, definition, referenced PNGs, mesh files and provenance records. New gallery meshes can share vertices when the GLB writer can restore the original corner order exactly. It excludes unrelated files, editor notes, absolute paths and credentials. Upload a clean build when changing the batch selection. The gallery is for visual feedback. These studies still need review before release. The recorded reference is the fallback when WebGL 2 is unavailable. With reduced motion enabled the player starts paused and the fallback uses a still.
