# Blink · Teleport in / out | Tavlei FX

Blink · Teleport in / out · Toon · Arcane · Dark · Lightning · Void · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/blink/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/blink

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, dark, lightning, void

```js
fx.play('teleport/blink:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/blink/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/blink/toon.fx.json)

Длительность  1.3 s
Фазы  anticipation → release → impact → dissipation

## Похожие эффекты

- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/recall/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
