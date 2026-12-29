# Blink · Teleport in / out | Tavlei FX

Blink · Teleport in / out · Toon · Arcane · Dark · Lightning · Void · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/blink/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/blink

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/teleport/blink/events.json)

## Toon

arcane, dark, lightning, void

three.js

```js
fx.play('teleport/blink:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("teleport/blink", from: transform, to: target, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/blink/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/blink/toon.fx.json)

Длительность  1.3 s
Фазы  anticipation → release → impact → dissipation

## Похожие эффекты

- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/recall/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
