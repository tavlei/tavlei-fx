# Blind · Status effect | Tavlei FX

Blind · Status effect · Toon · Dark · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/blind/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/blind

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

dark

```js
const handle = fx.loop('status/blind:dark', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/blind/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/blind/toon.fx.json)

Duration  2.25 s
Phases  intro → loop → outro → proc

## More in this family

- [status/curse · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/curse/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/doom/index.md)
- [status/fear · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/fear/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
