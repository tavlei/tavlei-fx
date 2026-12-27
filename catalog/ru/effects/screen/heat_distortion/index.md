# Heat distortion · Screen effect | Tavlei FX

Heat distortion · Screen effect · Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/heat_distortion/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/heat_distortion

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire

```js
const handle = fx.loop('screen/heat_distortion:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/heat_distortion/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/heat_distortion/toon.fx.json)

Длительность  4.5 s
Фазы  intro → loop → outro

## Похожие эффекты

- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/low_health/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
