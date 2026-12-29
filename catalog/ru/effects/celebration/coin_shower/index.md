# Coin shower · Celebration / fireworks | Tavlei FX

Coin shower · Celebration / fireworks · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/celebration/coin_shower/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  celebration/coin_shower

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/coin_shower/events.json)

## Toon

neutral

three.js

```js
fx.play('celebration/coin_shower:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("celebration/coin_shower", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/coin_shower/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/coin_shower/toon.fx.json)

Длительность  2 s
Фазы  anticipation → impact → linger

## Похожие эффекты

- [celebration/balloons · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/celebration/balloons/index.md)
- [celebration/confetti · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/celebration/confetti/index.md)
- [celebration/fireworks · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/celebration/fireworks/index.md)
- [celebration/star_burst · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/celebration/star_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
