# Melt · Death / disintegrate | Tavlei FX

Melt · Death / disintegrate · Toon / Realistic · Fire · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/melt/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/melt

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/melt/events.json)

## Toon

fire, poison

three.js

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/melt", transform.position, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → linger → dissipation

## Realistic

fire, poison

three.js

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/melt", transform.position, element: "fire", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/realistic.fx.json)

Длительность  3.6 s
Фазы  anticipation → impact → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/zone_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_bubble.png.provenance.json)

## Похожие эффекты

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/burn_away/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/disintegrate/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/dissolve_out/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
