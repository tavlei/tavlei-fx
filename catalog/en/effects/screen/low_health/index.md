# Low health · Screen effect | Tavlei FX

Low health · Screen effect · Toon · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/low_health/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/low_health

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, neutral

```js
const handle = fx.loop('screen/low_health:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/low_health/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/low_health/toon.fx.json)

Duration  2.6 s
Phases  intro → loop → outro

## More in this family

- [screen/heat_distortion · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/heat_distortion/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
