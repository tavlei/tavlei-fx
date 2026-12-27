# Silence · Status effect | Tavlei FX

Silence · Status effect · Toon · Arcane · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/silence/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/silence

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane

```js
const handle = fx.loop('status/silence:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/silence/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/silence/toon.fx.json)

Длительность  2.6 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/charm/index.md)
- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/shrink/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
