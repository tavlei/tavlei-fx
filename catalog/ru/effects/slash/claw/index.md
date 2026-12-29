# Claw · Slash / melee swing | Tavlei FX

Claw · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/claw/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/claw

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/events.json)

## Toon

dark, fire, holy, ice, lightning, neutral, physical

three.js

```js
fx.play('slash/claw:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/claw", from: transform, to: target, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/claw/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/claw/toon.fx.json)

Длительность  0.9 s
Фазы  anticipation → impact → dissipation

## Realistic

physical

three.js

```js
fx.play('slash/claw:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/claw", from: transform, to: target, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/claw/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/claw/realistic.fx.json)

Длительность  0.9 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/chop/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
