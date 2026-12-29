# Tether · Beam / laser | Tavlei FX

Tether · Beam / laser · Toon / Realistic · Arcane · Dark · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/tether/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/tether

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/tether/events.json)

## Toon

arcane, dark, nature

three.js

```js
fx.play('beam/tether:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.json)

Длительность  2.3 s
Фазы  anticipation → release → impact → hold → dissipation

## Realistic

nature

three.js

```js
fx.play('beam/tether:nature', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "nature", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.json)

Длительность  3.2 s
Фазы  anticipation → release → impact → hold → dissipation → linger

### Происхождение ресурсов

- [textures/procedural/tether_leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/tether_leaf.png.provenance.json)

## Похожие эффекты

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/ray/index.md)
- [beam/spiral · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/spiral/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
