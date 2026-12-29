# Whirl · Cast / charge-up | Tavlei FX

Whirl · Cast / charge-up · Toon · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/whirl/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/whirl

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/whirl/events.json)

## Toon

water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/whirl:water', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/whirl", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/whirl/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/whirl/toon.fx.json)

Длительность  2.29 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/whirl_wide_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_down.png.provenance.json)
- [textures/procedural/whirl_thin_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_down.png.provenance.json)

## Похожие эффекты

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
