# Heal · Beam / laser | Tavlei FX

Heal · Beam / laser · Toon · Nature · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/heal/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/heal

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/events.json)

## Toon

nature, water

three.js

```js
fx.play('beam/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/heal", from: transform, to: target, element: "nature", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.json)

Длительность  3.28 s
Фазы  anticipation → release → impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/drain/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/laser/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
