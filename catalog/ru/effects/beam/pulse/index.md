# Pulse · Beam / laser | Tavlei FX

Pulse · Beam / laser · Toon · Fire · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pulse/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pulse

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pulse/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('beam/pulse:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pulse", from: transform, to: target, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pulse/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pulse/toon.fx.json)

Длительность  1.92 s
Фазы  anticipation → release → hold → dissipation

## Похожие эффекты

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pillar/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
