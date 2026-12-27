# Bullet · Surface impact | Tavlei FX

Bullet · Surface impact · Toon / Realistic · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/bullet/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/bullet

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

physical

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/bullet/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/bullet/toon.fx.json)

Duration  0.9 s
Phases  impact → linger → dissipation

## Realistic

physical

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/bullet/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/bullet/realistic.fx.json)

Duration  1.5 s
Phases  impact → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## More in this family

- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/concrete/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/flesh/index.md)
- [impact_surface/footstep · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/footstep/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
