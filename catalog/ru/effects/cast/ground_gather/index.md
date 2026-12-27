# Ground gather · Cast / charge-up | Tavlei FX

Ground gather · Cast / charge-up · Toon · Earth · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/ground_gather/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/ground_gather

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

earth, fire, neutral

```js
fx.play('cast/ground_gather:earth', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/ground_gather/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/ground_gather/toon.fx.json)

Длительность  1.8 s
Фазы  anticipation → release → dissipation

## Похожие эффекты

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/hand_flash/index.md)
- [cast/precast · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/precast/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
