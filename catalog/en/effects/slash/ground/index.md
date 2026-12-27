# Ground · Slash / melee swing | Tavlei FX

Ground · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/ground/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/ground

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

dark, fire, holy, ice, lightning, neutral, physical

```js
fx.play('slash/ground:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/ground/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/ground/toon.fx.json)

Duration  1 s
Phases  anticipation → impact → dissipation

## Realistic

fire, ice, lightning, physical

```js
fx.play('slash/ground:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/ground/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/ground/realistic.fx.json)

Duration  1.8 s
Phases  anticipation → impact → dissipation

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
