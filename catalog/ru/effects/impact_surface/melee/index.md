# Melee · Surface impact | Tavlei FX

Melee · Surface impact · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/melee/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/melee

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/melee/events.json)

## Toon

physical

three.js

```js
fx.play('impact_surface/melee:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/melee", transform.position, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/melee/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/melee/toon.fx.json)

Длительность  1.1 s
Фазы  impact → linger → dissipation

## Realistic

neutral, physical

three.js

```js
fx.play('impact_surface/melee:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/melee", transform.position, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/melee/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/melee/realistic.fx.json)

Длительность  1.5 s
Фазы  impact → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## Похожие эффекты

- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/bullet/index.md)
- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/concrete/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/flesh/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
