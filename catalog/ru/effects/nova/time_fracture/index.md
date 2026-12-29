# Time fracture · Nova / shockwave ring | Tavlei FX

Time fracture · Nova / shockwave ring · Toon · Arcane · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/time_fracture/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/time_fracture

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/time_fracture/events.json)

## Toon

arcane

three.js

```js
fx.play('nova/time_fracture:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/time_fracture", transform.position, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/time_fracture/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/time_fracture/toon.fx.json)

Длительность  1.88 s
Фазы  anticipation → impact → hold

### Происхождение ресурсов

- [textures/toon/dial.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/dial.png.provenance.json)

## Похожие эффекты

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
