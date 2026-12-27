# Disarm · Status effect | Tavlei FX

Disarm · Status effect · Toon · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/disarm/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/disarm

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

physical

```js
const handle = fx.loop('status/disarm:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/disarm/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/disarm/toon.fx.json)

Длительность  1.6 s
Фазы  loop → proc

## Похожие эффекты

- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/bleed · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/bleed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
