# Selection ring · In-world UI | Tavlei FX

Selection ring · In-world UI · Toon · Holy · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/selection_ring/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/selection_ring

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

holy, neutral

three.js

```js
const handle = fx.loop('world_ui/selection_ring:holy', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("world_ui/selection_ring", transform, element: "holy", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/selection_ring/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/selection_ring/toon.fx.json)

Длительность  1.6 s
Фазы  loop

## Похожие эффекты

- [world_ui/highlight · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/highlight/index.md)
- [world_ui/ping · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/ping/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/quest_marker/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
