# Mud · Surface impact | Tavlei FX

Mud · Surface impact · Toon · Earth · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/mud/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/mud

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/mud/events.json)

## Toon

earth, water

three.js

```js
fx.play('impact_surface/mud:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/mud", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/mud/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/mud/toon.fx.json)

Длительность  1.4 s
Фазы  impact → linger → dissipation

### Происхождение ресурсов

- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)

## Похожие эффекты

- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/dirt/index.md)
- [impact_surface/sand · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/sand/index.md)
- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/bullet/index.md)
- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/concrete/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
