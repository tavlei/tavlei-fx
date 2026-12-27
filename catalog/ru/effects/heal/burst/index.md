# Burst · Heal | Tavlei FX

Burst · Heal · Toon / Realistic · Holy · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/burst/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/burst

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

holy

```js
fx.play('heal/burst:holy', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/toon.fx.json)

Длительность  1.8 s
Фазы  impact → dissipation

## Realistic

nature

```js
fx.play('heal/burst:nature', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/realistic.fx.json)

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
