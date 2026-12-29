# Square · Telegraph / AoE indicator | Tavlei FX

Square · Telegraph / AoE indicator · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/square/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/square

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/square/events.json)

## Toon

neutral

three.js

```js
fx.play('telegraph/square:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("telegraph/square", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/square/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/square/toon.fx.json)

Длительность  2.4 s
Фазы  telegraph → impact → dissipation

## Похожие эффекты

- [telegraph/arrow · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/arrow/index.md)
- [telegraph/charge_path · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/charge_path/index.md)
- [telegraph/circle · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/circle/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/telegraph/cone/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
