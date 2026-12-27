# Mana restore · Heal | Tavlei FX

Mana restore · Heal · Toon · Arcane · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/mana_restore/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/mana_restore

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, neutral, water

```js
fx.play('heal/mana_restore:arcane', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/mana_restore/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/mana_restore/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/ring/index.md)
- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/burst/index.md)
- [heal/potion · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/potion/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
