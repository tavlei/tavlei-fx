# Lightning · Chain / bounce | Tavlei FX

Lightning · Chain / bounce · Toon · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/lightning/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/lightning

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/lightning/events.json)

## Toon

lightning

three.js

```js
fx.play('chain/lightning:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("chain/lightning", from: transform, to: target, element: "lightning", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/lightning/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/lightning/toon.fx.json)

Длительность  1 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/bounce/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/link/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
