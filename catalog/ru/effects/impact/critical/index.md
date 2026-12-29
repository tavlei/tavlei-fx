# Critical · Impact / hit | Tavlei FX

Critical · Impact / hit · Toon / Realistic · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/critical/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/critical

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/critical/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.json)

Длительность  0.6 s
Фазы  impact → dissipation

## Realistic

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.json)

Длительность  1.5 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)

## Похожие эффекты

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/blunt/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/flash/index.md)
- [impact/resist · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/resist/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
