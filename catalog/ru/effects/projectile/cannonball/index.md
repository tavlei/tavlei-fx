# Cannonball · Projectile | Tavlei FX

Cannonball · Projectile · Toon / Realistic · Fire · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/cannonball/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/cannonball

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, physical

```js
fx.play('projectile/cannonball:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/cannonball/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/cannonball/toon.fx.json)

Длительность  1.25 s
Фазы  anticipation → travel → impact → linger

## Realistic

fire, physical

```js
fx.play('projectile/cannonball:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/cannonball/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/cannonball/realistic.fx.json)

Длительность  2.4 s
Фазы  anticipation → travel → impact → linger

### Происхождение ресурсов

- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## Похожие эффекты

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bouncing/index.md)
- [projectile/comet · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/comet/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
