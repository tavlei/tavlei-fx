# Splatter · Liquid splash | Tavlei FX

Splatter · Liquid splash · Toon / Realistic · Blood · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/splatter/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splatter

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splatter/events.json)

## Toon

blood, neutral, poison

three.js

```js
fx.play('splash/splatter:blood', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "blood", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.json)

Длительность  1.4 s
Фазы  anticipation → impact → linger → dissipation

## Realistic

poison

three.js

```js
fx.play('splash/splatter:poison', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "poison", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.json)

Длительность  2.6 s
Фазы  anticipation → impact → linger → dissipation

## Похожие эффекты

- [splash/splash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/splash/index.md)
- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/foam_crash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
