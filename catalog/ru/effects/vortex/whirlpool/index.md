# Whirlpool · Vortex / tornado | Tavlei FX

Whirlpool · Vortex / tornado · Realistic / Toon · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlpool/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlpool

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Realistic

water

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.json)

Длительность  3.7 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/swirl_surface_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_water.png.provenance.json)
- [textures/procedural/swirl_funnel_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_water.png.provenance.json)
- [textures/procedural/swirl_funnel_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_foam.png.provenance.json)
- [textures/procedural/swirl_surface_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_foam.png.provenance.json)
- [textures/procedural/swirl_rim_spray.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_rim_spray.png.provenance.json)

## Toon

water

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Похожие эффекты

- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/black_hole/index.md)
- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/tornado/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
