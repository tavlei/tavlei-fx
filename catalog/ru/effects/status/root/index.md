# Root · Status effect | Tavlei FX

Root · Status effect · Toon · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/root/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/root

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

nature

```js
const handle = fx.loop('status/root:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.json)

Длительность  3.2 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/regen/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
