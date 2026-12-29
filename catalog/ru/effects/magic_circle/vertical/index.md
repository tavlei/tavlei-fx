# Vertical · Magic circle / rune | Tavlei FX

Vertical · Magic circle / rune · Toon · Arcane · Dark · Fire · Holy · Ice · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/vertical/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/vertical

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/vertical/events.json)

## Toon

arcane, dark, fire, holy, ice, nature

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('magic_circle/vertical:arcane', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/vertical", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/vertical/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/vertical/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

## Похожие эффекты

- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/ground/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/sigil/index.md)
- [magic_circle/summon · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/summon/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
