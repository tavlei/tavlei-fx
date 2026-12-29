# Respawn · Spawn / appear | Tavlei FX

Respawn · Spawn / appear · Toon · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/respawn/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/respawn

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/respawn/events.json)

## Toon

holy

three.js

```js
fx.play('spawn/respawn:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/respawn", transform.position, element: "holy", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/respawn/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/respawn/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/beam_in/index.md)
- [spawn/dig_out · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/dig_out/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/dissolve_in/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/drop_pod/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
