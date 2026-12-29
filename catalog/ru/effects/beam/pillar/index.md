# Pillar · Beam / laser | Tavlei FX

Pillar · Beam / laser · Toon / Realistic · Fire · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pillar/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pillar

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/events.json)

## Toon

holy, neutral

three.js

```js
fx.play('beam/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "holy", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.json)

Длительность  2 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## Realistic

fire

three.js

```js
fx.play('beam/pillar:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "fire", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.json)

Длительность  4.4 s
Фазы  anticipation → release → hold → dissipation → linger

## Похожие эффекты

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/ray/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/drain/index.md)
- [beam/heal · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
