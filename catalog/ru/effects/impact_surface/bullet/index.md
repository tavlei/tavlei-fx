# Bullet · Surface impact | Tavlei FX

Bullet · Surface impact · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/bullet/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/bullet

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/bullet/events.json)

## Toon

physical

three.js

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/bullet", transform.position, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/toon.fx.json)

Длительность  0.9 s
Фазы  impact → linger → dissipation

## Realistic

physical

three.js

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/bullet", transform.position, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/realistic.fx.json)

Длительность  1.5 s
Фазы  impact → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## Похожие эффекты

- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/concrete/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/flesh/index.md)
- [impact_surface/footstep · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/footstep/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
