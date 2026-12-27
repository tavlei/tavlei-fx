# Quake · Ground slam / cracks | Tavlei FX

Quake · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/quake/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/quake

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.json)

Duration  1.3 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.json)

Duration  3.6 s
Phases  anticipation → impact → hold → linger → dissipation

### Asset provenance

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure.png.provenance.json)
- [textures/procedural/ground_fissure_seam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_seam.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)

## More in this family

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
