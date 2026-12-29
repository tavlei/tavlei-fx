# Vertical · Portal | Tavlei FX

Vertical · Portal · Toon / Realistic · Arcane · Dark · Holy · Tech · Void · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/vertical/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/vertical

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/events.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/vertical:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.json)

Длительность  2.8 s
Фазы  intro → loop → outro

## Realistic

tech

three.js

```js
const handle = fx.loop('portal/vertical:tech', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "tech", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.json)

Длительность  5.6 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/portal_swirl_s621.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_s621.png.provenance.json)

## Похожие эффекты

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/rift/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
