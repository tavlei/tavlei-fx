# Bounce · Chain / bounce | Tavlei FX

Bounce · Chain / bounce · Toon · Arcane · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/bounce/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/bounce

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/bounce/events.json)

## Toon

arcane, lightning

three.js

```js
fx.play('chain/bounce:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("chain/bounce", from: transform, to: target, element: "lightning", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/bounce/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/bounce/toon.fx.json)

Длительность  0.78 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/lightning/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/link/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
