# Heal · Chain / bounce | Tavlei FX

Heal · Chain / bounce · Toon · Nature · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/heal/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/heal

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/heal/events.json)

## Toon

nature, water

three.js

```js
fx.play('chain/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("chain/heal", from: transform, to: target, element: "nature", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/heal/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/heal/toon.fx.json)

Длительность  1.2 s
Фазы  anticipation → travel → impact → linger

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/bounce/index.md)
- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/lightning/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/chain/link/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
