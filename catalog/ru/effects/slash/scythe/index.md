# Scythe · Slash / melee swing | Tavlei FX

Scythe · Slash / melee swing · Toon / Realistic · Dark · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/scythe/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/scythe

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

dark, physical

```js
fx.play('slash/scythe:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/toon.fx.json)

Длительность  0.9 s
Фазы  anticipation → impact → dissipation

## Realistic

physical

```js
fx.play('slash/scythe:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/realistic.fx.json)

Длительность  1.5 s
Фазы  anticipation → impact → dissipation

### Происхождение ресурсов

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## Похожие эффекты

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
