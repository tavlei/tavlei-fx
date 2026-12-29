# Ground · Portal | Tavlei FX

Ground · Portal · Realistic / Toon · Arcane · Dark · Holy · Tech · Void · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/ground/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/ground

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/ground/events.json)

## Realistic

arcane

three.js

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/ground", transform, element: "arcane", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/ground/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/ground/realistic.fx.json)

Длительность  5.6 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/portal_swirl_violet_s633.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_violet_s633.png.provenance.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/ground", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/ground/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/ground/toon.fx.json)

Длительность  3.5 s
Фазы  intro → loop → outro

## Похожие эффекты

- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
