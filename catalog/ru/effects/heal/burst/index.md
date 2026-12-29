# Burst · Heal | Tavlei FX

Burst · Heal · Toon / Realistic · Holy · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/burst/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/burst

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/events.json)

## Toon

holy

three.js

```js
fx.play('heal/burst:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/burst", transform.position, element: "holy", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/toon.fx.json)

Длительность  1.8 s
Фазы  impact → dissipation

## Realistic

nature

three.js

```js
fx.play('heal/burst:nature', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/burst", transform.position, element: "nature", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/realistic.fx.json)

Длительность  2 s
Фазы  anticipation → impact → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## Похожие эффекты

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/bloom/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/ring/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
