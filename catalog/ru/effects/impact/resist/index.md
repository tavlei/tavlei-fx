# Resist · Impact / hit | Tavlei FX

Resist · Impact / hit · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/resist/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/resist

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/resist/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/resist:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/resist", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.json)

Длительность  0.41 s
Фазы  impact → dissipation

## Похожие эффекты

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/blunt/index.md)
- [impact/critical · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/critical/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/flash/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
