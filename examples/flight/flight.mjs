// One authored effect, two styles, three palettes used in the example.
export const looks = [
  { key: 'fire', label: 'Fire', element: 'fire', style: 'toon' },
  { key: 'holy', label: 'Gold', element: 'holy', style: 'toon' },
  { key: 'flame', label: 'Realistic', element: 'fire', style: 'realistic' },
];

export const defaultHeight = 1.35;
export const maxHeight = 1.8;
export function sceneOptions(search) {
  const q = new URLSearchParams(search);
  const raw = q.get('height');
  const height =
    raw && /^\d(?:\.\d{1,2})?$/.test(raw) && Number(raw) <= maxHeight
      ? Math.round(Number(raw) * 20) / 20
      : defaultHeight;
  return {
    height,
    look: looks.find((x) => x.key === q.get('look')) || looks[0],
    engine: q.get('engine') === 'unity' ? 'unity' : 'three',
    frozen: q.get('still') === '1',
  };
}

// Calling takeOff twice must not leave a second set of wings behind.
export function mount(fx, target, look) {
  if (!looks.includes(look)) throw Error('Unknown wings');
  let wings;
  return {
    takeOff() {
      if (wings && !wings.done) return;
      wings = fx.loop('aura/wings:' + look.element, target, { style: look.style });
    },
    land() {
      wings?.stop();
      wings = undefined;
    },
  };
}

export function snippet(look, engine) {
  if (!looks.includes(look) || !['unity', 'three'].includes(engine)) throw Error('Unknown example');
  const { element, style } = look;
  if (engine === 'unity')
    return `using UnityEngine;
using Tavlei.Fx;

public sealed class FlightWings : MonoBehaviour
{
    [SerializeField] Transform back = null;
    FxLoop wings;

    public void TakeOff()
    {
        if (!back || (wings != null && !wings.Done))
            return;
        wings = Fx.Loop("aura/wings", back,
            element: "${element}", style: "${style}");
    }

    public void Land()
    {
        wings?.Stop();
        wings = null;
    }

    void OnDisable() => Land();
}`;

  return `// back is an Object3D on the player.
function flightWings(fx, back) {
  let wings
  return {
    takeOff() {
      if (wings && !wings.done) return
      wings = fx.loop('aura/wings:${element}', back, {
        style: '${style}'
      })
    },
    land() {
      wings?.stop()
      wings = undefined
    }
  }
}

const flight = flightWings(fx, back)`;
}

export function task(look, engine) {
  const unity = engine === 'unity';
  return [
    'Give the player wings during flight in this ' + (unity ? 'Unity 6 URP' : 'three.js') + ' game.',
    'Read https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx for setup.',
    'Use the existing flight events. Keep movement, collision and damage rules intact.',
    unity
      ? 'Assign a child Transform at the player’s back. Call TakeOff on flight start and Land on landing or cancellation.'
      : 'Use a child Object3D on the player’s back. Call flight.takeOff() on flight start and flight.land() on landing, cancellation or despawn. Keep one fx.update(dt) per frame, with dt in seconds.',
    snippet(look, engine),
    'Test two flights, a duplicate takeoff event and a cancellation. Check in the engine that the wings move with the player and disappear after landing.',
  ].join('\n');
}
