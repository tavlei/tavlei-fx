# Whirl · Cast / charge-up | Tavlei FX

Whirl · Cast / charge-up · Toon · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/whirl/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/whirl

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

water, wind

```js
const handle = fx.loop('cast/whirl:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/whirl/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/whirl/toon.fx.json)

Длительность  2.29 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/whirl_wide_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_down.png.provenance.json)
- [textures/procedural/whirl_thin_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_down.png.provenance.json)

## Похожие эффекты

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
