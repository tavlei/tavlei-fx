# Harbor defense

A playable three.js example for [Tavlei FX](https://github.com/tavlei/tavlei-fx). Hold the lighthouse for five waves of clockwork toys. The inspector shows the actual world coordinates for each effect and gives the equivalent Unity C# call. The playable version uses WebGL 2. Unity 6 URP support is in preview, with visual parity under review.

[Play in the browser](https://tavlei.github.io/tavlei-fx/harbor/) · [Game and source ZIP](https://tavlei.github.io/tavlei-fx/harbor/Tavlei-FX-Harbor.zip)

## Play

Extract the ZIP and open `Play.html`. The game works offline. There is no login, score upload, audio or tracking. The catalog and source links go online. During play, untick **Follow play** to keep an event's coordinates. Choose another effect and click **Replay here** to compare both at the same position. Replaying changes no combat state.

- You start with one koi and nine coins. Pick a tower. Hover or focus a plus to see its range. The yellow dots show the parts of the route it can target. Click to build. On a touchscreen, tap different pads to compare them and tap the checkmark to buy. Koi splash, prisms slow and belfries chain hits to two more enemies.
- The percentage shows how much of the route is in range. It excludes secondary splash and chain hits. An ice ring means a speed reduction of 61%. The timer shows when the last slow effect on the pier will expire.
- Start each wave when ready. Tap a tower to inspect its range or upgrade it. A new tower needs 0.81 seconds to arm. Between waves you can sell for 75% of the total cost, rounded down.
- After the first wave the beacon upgrades. Pulse deals three damage to every enemy on the road and slows them for 2.5 seconds. It takes 13 seconds to recharge and resets between waves.
- The last ram costs four health if it reaches the beacon.

Choose a tower with 1, 2 or 3. Press Space to start or pause, P to pulse, F to change speed. Enter or Space activates a focused button. The expand control fills the viewport. Narrow layouts turn the camera by 90 degrees.

## Reuse a hit

Damage belongs to `harbor.mjs`. When a shot lands, `signals.mjs` samples the target before hit recoil and plays the corresponding entry from `cues.mjs`. An attack already in flight can miss if another tower destroys the target. It cannot pay out twice.

```js
// Run on confirmed contact. The GLB is already attached to the scene.
const at = target.getObjectByName('bullseye').getWorldPosition(new THREE.Vector3()).toArray()
fx.play('impact_surface/liquid:water', { at, style: 'toon' })
```

Use an existing `fx` instance and call `fx.update(dt)` once each frame with seconds. The game loads a small effect registry from `pack.mjs`. To change the feedback without rebalancing combat, try swapping the hit references in `cues.mjs`. For a different palette, check the effect definition for supported elements first.

- `motion.mjs` samples the animated `muzzle` node at `Fire` release. The three launch times in `harbor.mjs` are in clip seconds. They scale with the firing period as the tower levels up.
- `islands.mjs` builds the causeway from the same distance function that advances the enemies. Change the route in one place.
- `stage.js` projects the build sites into the UI. The simulation uses a fixed 60 Hz clock. Particles and the camera never award hits.

[Inspect the models](https://tavlei.github.io/tavlei-fx/models/) · [Learn to lead a shot](https://tavlei.github.io/tavlei-fx/guides/lead-shot/) · [Preview the beacon upgrade](https://tavlei.github.io/tavlei-fx/preview/?set=Upgrades)

## Edit the extracted project

Use a current Node.js LTS. In the extracted `Tavlei-FX-Harbor` folder run

```sh
npm install
npm test
npm run dev
```

Open the Vite address. The editable version reads `public/models/*.glb`. Edit those files and the modules next to `index.html`. The standalone `Play.html` is a frozen copy of the release. Use `npm run build` to produce your own web build in `dist/`.

## Rebuild from the repository

Run from the root of the main repository with dependencies installed via `npm ci`. The builder reads a local copy of the public Pages files. Download only the eight inputs if you do not already have them.

```sh
mkdir -p out/arena-pages/models/glb out/arena-pages/preview
base=https://tavlei.github.io/tavlei-fx
for id in koi-spout prism-spire storm-belfry clack-crab copper-snail puffer-blimp spring-ram
do
  file=models/glb/tavlei-$id.glb.gz
  curl -fsSL "$base/$file" -o "out/arena-pages/$file"
done
curl -fsSL "$base/preview/Tavlei-FX-Upgrades.zip" -o out/arena-pages/preview/Tavlei-FX-Upgrades.zip
node scripts/build-harbor.mjs out/arena-pages
node --test examples/harbor/harbor.test.mjs
```

The builder checks all eight GLB hashes before writing the game and source archive to `out/harbor/`. All meshes and textures in these models are original CC0 inputs. The animation and code are MIT. These are preview models in review. Keep the bundled license notices when redistributing the game.
