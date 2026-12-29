# Break · Shield / barrier | Tavlei FX

Break · Shield / barrier · Toon · Arcane · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/break/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/break

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/break/events.json)

## Toon

arcane, ice

three.js

```js
fx.play('shield/break:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("shield/break", from: transform, to: target, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/break/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/break/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/absorb/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/bubble/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
