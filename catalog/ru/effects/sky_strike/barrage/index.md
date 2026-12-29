# Barrage · Sky strike / meteor | Tavlei FX

Barrage · Sky strike / meteor · Toon / Realistic · Arcane · Fire · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/barrage/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/barrage

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/barrage/events.json)

## Toon

arcane, fire, ice

three.js

```js
fx.play('sky_strike/barrage:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/barrage", transform.position, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/barrage/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/barrage/toon.fx.json)

Длительность  3 s
Фазы  telegraph → travel → impact → linger → dissipation

## Realistic

fire, ice

three.js

```js
fx.play('sky_strike/barrage:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/barrage", transform.position, element: "fire", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/barrage/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/barrage/realistic.fx.json)

Длительность  5 s
Фазы  telegraph → impact → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)

## Похожие эффекты

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/artillery/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
