# Corrode · Status effect | Tavlei FX

Corrode · Status effect · Toon · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/corrode/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/corrode

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

poison

```js
const handle = fx.loop('status/corrode:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.json)

Длительность  2.0500000000000003 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
