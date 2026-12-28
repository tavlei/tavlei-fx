# Capture point · In-world UI | Tavlei FX

Capture point · In-world UI · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/capture_point/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/capture_point

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

neutral

three.js

```js
const handle = fx.loop('world_ui/capture_point:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("world_ui/capture_point", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/capture_point/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/capture_point/toon.fx.json)

Длительность  2.4 s
Фазы  loop

## Похожие эффекты

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/alert/index.md)
- [world_ui/checkpoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/checkpoint/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
