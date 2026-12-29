# Crack · Ground slam / cracks | Tavlei FX

Crack · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/crack

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/events.json)

## Toon

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.json)

Duration  1.5 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/crack_sharp_lip_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s1.png.provenance.json)
- [textures/toon/crack_sharp_rim_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s1.png.provenance.json)
- [textures/toon/crack_sharp_core_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s1.png.provenance.json)
- [textures/toon/crack_sharp_lip_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s2.png.provenance.json)
- [textures/toon/crack_sharp_rim_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s2.png.provenance.json)
- [textures/toon/crack_sharp_core_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s2.png.provenance.json)
- [textures/toon/crack_sharp_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip.png.provenance.json)
- [textures/toon/crack_sharp_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim.png.provenance.json)
- [textures/toon/crack_sharp_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.json)

Duration  2.6 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure_tile_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_lip.png.provenance.json)
- [textures/procedural/ground_fissure_tile_depth.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_depth.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)

## More in this family

- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
