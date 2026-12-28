# Link · Chain / bounce | Tavlei FX

Link · Chain / bounce · Toon · Lightning · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/link/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/link

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

lightning, poison

three.js

```js
fx.play('chain/link:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("chain/link", from: transform, to: target, element: "lightning", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/link/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/link/toon.fx.json)

Длительность  1.4 s
Фазы  anticipation → travel → impact → hold → linger → dissipation

## Похожие эффекты

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/bounce/index.md)
- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/lightning/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
