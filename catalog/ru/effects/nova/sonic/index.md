# Sonic · Nova / shockwave ring | Tavlei FX

Sonic · Nova / shockwave ring · Toon · Neutral · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/sonic/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/sonic

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/sonic/events.json)

## Toon

neutral, wind

three.js

```js
fx.play('nova/sonic:wind', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/sonic", transform.position, element: "wind", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/sonic/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/sonic/toon.fx.json)

Длительность  1.3 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/flashbang/index.md)
- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/ring/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/shard/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
