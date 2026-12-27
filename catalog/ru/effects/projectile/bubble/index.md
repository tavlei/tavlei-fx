# Bubble · Projectile | Tavlei FX

Bubble · Projectile · Toon · Poison · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bubble/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bubble

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

poison, water

```js
fx.play('projectile/bubble:poison', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bubble/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bubble/toon.fx.json)

Длительность  1.7 s
Фазы  anticipation → travel → impact → linger

## Похожие эффекты

- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/lance/index.md)
- [projectile/lob · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/lob/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
