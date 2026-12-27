# Vanish · Teleport in / out | Tavlei FX

Vanish · Teleport in / out · Toon · Dark · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/vanish/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/vanish

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

dark, neutral

```js
fx.play('teleport/vanish:dark', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/vanish/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/vanish/toon.fx.json)

Длительность  1.35 s
Фазы  anticipation → release → impact → dissipation

## Похожие эффекты

- [teleport/blink · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/blink/index.md)
- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/recall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
