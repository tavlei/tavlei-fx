# Stomp · Ground slam / cracks | Tavlei FX

Stomp · Ground slam / cracks · Toon · Earth · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/stomp/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/stomp

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/stomp/events.json)

## Toon

earth, ice

three.js

```js
fx.play('ground_slam/stomp:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/stomp", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/stomp/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/stomp/toon.fx.json)

Duration  1.1 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/crack_sharp_lip_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s2.png.provenance.json)
- [textures/toon/crack_sharp_rim_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s2.png.provenance.json)

## More in this family

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/index.md)
- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
