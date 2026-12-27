# Mirror · Portal | Tavlei FX

Mirror · Portal · Toon · Ice · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/mirror/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/mirror

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

ice, water

```js
const handle = fx.loop('portal/mirror:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/mirror/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/mirror/toon.fx.json)

Длительность  3.6 s
Фазы  intro → loop → outro

## Похожие эффекты

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/vertical/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
