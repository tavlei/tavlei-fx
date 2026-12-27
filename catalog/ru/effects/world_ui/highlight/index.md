# Highlight · In-world UI | Tavlei FX

Highlight · In-world UI · Toon · Holy · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/highlight/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/highlight

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

holy, neutral

```js
const handle = fx.loop('world_ui/highlight:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/highlight/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/highlight/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

## Похожие эффекты

- [world_ui/ping · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/ping/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/quest_marker/index.md)
- [world_ui/selection_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/selection_ring/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
