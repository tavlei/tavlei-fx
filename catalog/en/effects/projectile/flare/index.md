# Flare · Projectile | Tavlei FX

Flare · Projectile · Toon / Realistic · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/flare/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/flare

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire

```js
fx.play('projectile/flare:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/flare/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/flare/toon.fx.json)

Duration  1.8 s
Phases  anticipation → travel → impact → hold → linger

## Realistic

fire

```js
fx.play('projectile/flare:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/flare/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/flare/realistic.fx.json)

Duration  3.3 s
Phases  anticipation → travel → impact → hold → linger

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
