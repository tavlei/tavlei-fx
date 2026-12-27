# Boomerang · Projectile | Tavlei FX

Boomerang · Projectile · Toon / Realistic · Physical · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/boomerang/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/boomerang

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

physical, wind

```js
fx.play('projectile/boomerang:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boomerang/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boomerang/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → travel → impact → linger

## Realistic

physical, wind

```js
fx.play('projectile/boomerang:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boomerang/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boomerang/realistic.fx.json)

Длительность  2.4 s
Фазы  anticipation → travel → impact → linger

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/leaf_torn.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_torn.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## Похожие эффекты

- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/arrow/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/grenade/index.md)
- [projectile/missile · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/missile/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
