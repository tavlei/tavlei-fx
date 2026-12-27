# Vignette · Screen effect | Tavlei FX

Vignette · Screen effect · Toon · Blood · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/vignette/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/vignette

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

blood, neutral

```js
const handle = fx.loop('screen/vignette:blood', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/vignette/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/vignette/toon.fx.json)

Длительность  2.97 s
Фазы  intro → loop → outro

## Похожие эффекты

- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/flash/index.md)
- [screen/frost_edge · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/frost_edge/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
