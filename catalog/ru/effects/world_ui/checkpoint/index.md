# Checkpoint · In-world UI | Tavlei FX

Checkpoint · In-world UI · Toon · Fire · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/checkpoint/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/checkpoint

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, neutral

```js
fx.play('world_ui/checkpoint:fire', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/capture_point/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
