# Flashbang · Nova / shockwave ring | Tavlei FX

Flashbang · Nova / shockwave ring · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/flashbang/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/flashbang

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

neutral

three.js

```js
fx.play('nova/flashbang:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/flashbang", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/flashbang/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/flashbang/toon.fx.json)

Длительность  1.7 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [nova/sonic · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/sonic/index.md)
- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/ring/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/nova/shard/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
