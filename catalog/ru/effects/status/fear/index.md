# Fear · Status effect | Tavlei FX

Fear · Status effect · Toon · Dark · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/fear/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/fear

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

dark

```js
const handle = fx.loop('status/fear:dark', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/fear/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/fear/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/blind · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/blind/index.md)
- [status/curse · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/curse/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/doom/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
