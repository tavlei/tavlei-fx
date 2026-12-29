# Absorb · Shield / barrier | Tavlei FX

Absorb · Shield / barrier · Toon · Arcane · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/absorb/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/absorb

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/absorb/events.json)

## Toon

arcane, neutral, water

three.js

```js
fx.play('shield/absorb:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("shield/absorb", transform.position, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/absorb/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/absorb/toon.fx.json)

Длительность  1.4 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/dome/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/break/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/bubble/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
