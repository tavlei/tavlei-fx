# Ricochet · Impact / hit | Tavlei FX

Ricochet · Impact / hit · Toon / Realistic · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/ricochet/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/ricochet

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

physical

```js
fx.play('impact/ricochet:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/ricochet/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/ricochet/toon.fx.json)

Duration  0.4 s
Phases  impact → dissipation

## Realistic

neutral, physical

```js
fx.play('impact/ricochet:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/ricochet/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/ricochet/realistic.fx.json)

Duration  1 s
Phases  impact → hold → linger → dissipation

## More in this family

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/block/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
