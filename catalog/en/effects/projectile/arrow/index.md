# Arrow · Projectile | Tavlei FX

Arrow · Projectile · Toon / Realistic · Fire · Ice · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/arrow

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, ice, neutral, physical

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/toon.fx.json)

Duration  1 s
Phases  anticipation → travel → impact → linger

## Realistic

fire, ice, physical

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/realistic.fx.json)

Duration  1.6 s
Phases  anticipation → travel → impact → linger

## More in this family

- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/grenade/index.md)
- [projectile/missile · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/missile/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
