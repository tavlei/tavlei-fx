# Arrow · Telegraph / AoE indicator | Tavlei FX

Arrow · Telegraph / AoE indicator · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/arrow/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/arrow

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/arrow/events.json)

## Toon

neutral

three.js

```js
fx.play('telegraph/arrow:neutral', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("telegraph/arrow", from: transform, to: target, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/arrow/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/arrow/toon.fx.json)

Длительность  2.35 s
Фазы  telegraph → impact → dissipation

## Похожие эффекты

- [telegraph/charge_path · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/charge_path/index.md)
- [telegraph/circle · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/circle/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/cone/index.md)
- [telegraph/cross · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/cross/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
