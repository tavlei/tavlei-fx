# Chop · Slash / melee swing | Tavlei FX

Chop · Slash / melee swing · Toon / Realistic · Earth · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/chop/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/chop

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/chop/events.json)

## Toon

earth, physical

three.js

```js
fx.play('slash/chop:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/chop", from: transform, to: target, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/chop/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/chop/toon.fx.json)

Длительность  0.8 s
Фазы  anticipation → impact → dissipation

## Realistic

earth, physical

three.js

```js
fx.play('slash/chop:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/chop", transform.position, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/chop/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/chop/realistic.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/slash_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_band.png.provenance.json)
- [textures/procedural/slash_taper_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_taper_body.png.provenance.json)
- [textures/procedural/slash_taper.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_taper.png.provenance.json)
- [textures/procedural/lash_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/lash_band.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## Похожие эффекты

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/arc/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
