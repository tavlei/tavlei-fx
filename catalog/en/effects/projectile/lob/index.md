# Lob · Projectile | Tavlei FX

Lob · Projectile · Toon / Realistic · Fire · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/lob/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/lob

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, poison, water

```js
fx.play('projectile/lob:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/toon.fx.json)

Duration  1.25 s
Phases  anticipation → travel → impact → linger

## Realistic

fire, poison, water

```js
fx.play('projectile/lob:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/realistic.fx.json)

Duration  1.9 s
Phases  anticipation → travel → impact → linger

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
