# Meteor · Sky strike / meteor | Tavlei FX

Meteor · Sky strike / meteor · Toon / Realistic · Fire · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/meteor/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/meteor

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, ice

```js
fx.play('sky_strike/meteor:fire', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/toon.fx.json)

Длительность  2.8 s
Фазы  telegraph → travel → impact → linger → dissipation

## Realistic

fire, ice

```js
fx.play('sky_strike/meteor:fire', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/realistic.fx.json)

Длительность  4.3 s
Фазы  telegraph → travel → impact → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Похожие эффекты

- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/artillery/index.md)
- [sky_strike/barrage · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/barrage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
