# Cooldown ring · In-world UI | Tavlei FX

Cooldown ring · In-world UI · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/cooldown_ring/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/cooldown_ring

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/cooldown_ring/events.json)

## Toon

neutral

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('world_ui/cooldown_ring:neutral', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("world_ui/cooldown_ring", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/cooldown_ring/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/cooldown_ring/toon.fx.json)

Длительность  2.4 s
Фазы  loop

## Похожие эффекты

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/capture_point/index.md)
- [world_ui/checkpoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/checkpoint/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
