# Uppercut · Slash / melee swing | Tavlei FX

Uppercut · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/uppercut/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/uppercut

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

dark, fire, holy, ice, lightning, neutral, physical

```js
fx.play('slash/uppercut:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/uppercut/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/uppercut/toon.fx.json)

Длительность  1 s
Фазы  anticipation → impact → dissipation

## Realistic

fire, ice, lightning, physical

```js
fx.play('slash/uppercut:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/uppercut/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/uppercut/realistic.fx.json)

Длительность  1.3 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
