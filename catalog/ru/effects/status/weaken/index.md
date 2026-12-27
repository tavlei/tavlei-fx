# Weaken · Status effect | Tavlei FX

Weaken · Status effect · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/weaken/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/weaken

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral

```js
const handle = fx.loop('status/weaken:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/weaken/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/weaken/toon.fx.json)

Длительность  2.4 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/empower · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/empower/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/focus/index.md)
- [status/invisible · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/invisible/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
