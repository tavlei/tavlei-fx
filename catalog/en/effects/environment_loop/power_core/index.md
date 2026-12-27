# Power core · Environment loop | Tavlei FX

Power core · Environment loop · Toon · Fire · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/power_core/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/power_core

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, lightning

```js
const handle = fx.loop('environment_loop/power_core:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/power_core/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/power_core/toon.fx.json)

Duration  2.4 s
Phases  loop

### Asset provenance

- [textures/toon/bolt_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_out.png.provenance.json)
- [textures/toon/bolt_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_body.png.provenance.json)
- [textures/toon/bolt_b_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_core.png.provenance.json)

## More in this family

- [environment_loop/broken_wire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/broken_wire/index.md)
- [environment_loop/sparks · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/sparks/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
