# Hex · Shield / barrier | Tavlei FX

Hex · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hex/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/hex

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/hex:tech', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/hex", transform, element: "tech", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/bubble/index.md)
- [shield/hit_ripple · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hit_ripple/index.md)
- [shield/recharge · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/recharge/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
