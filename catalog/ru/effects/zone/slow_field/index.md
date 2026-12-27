# Slow field · Zone / ground hazard | Tavlei FX

Slow field · Zone / ground hazard · Toon · Ice · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/slow_field/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/slow_field

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

ice, wind

```js
const handle = fx.loop('zone/slow_field:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.json)

Длительность  2.8500000000000005 s
Фазы  intro → loop → outro

## Похожие эффекты

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/trap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
