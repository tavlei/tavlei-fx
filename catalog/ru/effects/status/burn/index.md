# Burn · Status effect | Tavlei FX

Burn · Status effect · Toon / Realistic / Stylized realistic · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/burn/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/burn

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/burn/events.json)

## Toon

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Realistic

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "realistic");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/realistic.fx.json)

Длительность  5 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Stylized realistic

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'stylized_realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "stylized_realistic");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/stylized_realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/stylized_realistic.fx.json)

Длительность  5 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/flipbooks/k6lite/toon_fire_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_a_s702.png.provenance.json)

## Похожие эффекты

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/dissolve/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/madness/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
