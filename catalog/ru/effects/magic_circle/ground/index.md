# Ground · Magic circle / rune | Tavlei FX

Ground · Magic circle / rune · Toon · Arcane · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/ground/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/ground

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ground/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('magic_circle/ground:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/ground", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ground/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ground/toon.fx.json)

Длительность  2.35 s
Фазы  intro → loop → outro

## Похожие эффекты

- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/sigil/index.md)
- [magic_circle/summon · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/summon/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/vertical/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
