import { test } from 'node:test';
import assert from 'node:assert/strict';
import { looks, defaultHeight, mount, sceneOptions, snippet, task } from './flight.mjs';

test('links admit only known presets and heights on the slider', () => {
  assert.equal(sceneOptions('?height=0').height, 0);
  assert.equal(sceneOptions('?height=1.66').height, 1.65);
  for (const raw of ['', 'null', '5', '-.1', '0x1', 'Infinity']) {
    assert.equal(sceneOptions('?height=' + raw).height, defaultHeight);
  }
  assert.equal(sceneOptions('?look=flame&engine=unity').look.style, 'realistic');
  assert.deepEqual(sceneOptions('?look=bad&engine=other&still=1'), {
    height: defaultHeight,
    look: looks[0],
    engine: 'three',
    frozen: true,
  });
});

for (const look of looks) {
  test(look.label + ' code keeps one loop per flight and uses the live object', () => {
    const js = snippet(look, 'three');
    const sample = Function('fx', 'back', js + '\nreturn flight');
    for (const make of [mount, sample]) {
      const target = { position: [0, 1, 0] };
      const calls = [];
      let stops = 0;
      const fx = {
        loop(id, ref, options) {
          const handle = {
            done: false,
            stop() {
              stops++;
              this.done = true;
            },
          };
          calls.push({ id, ref, options, handle });
          return handle;
        },
      };
      const flight = make(fx, target, look);
      flight.land();
      flight.takeOff();
      flight.takeOff();
      assert.equal(calls.length, 1);
      target.position[1] = 2;
      const first = calls[0];
      assert.equal(first.ref, target);
      assert.equal(first.id, 'aura/wings:' + look.element);
      assert.deepEqual(first.options, { style: look.style });
      flight.land();
      flight.land();
      assert.equal(stops, 1);
      flight.takeOff();
      assert.equal(calls.length, 2);
      calls[1].handle.done = true;
      flight.takeOff();
      assert.equal(calls.length, 3);
      flight.land();
      assert.equal(stops, 2);
    }
    const cs = snippet(look, 'unity');
    assert.ok(cs.includes('element: "' + look.element + '", style: "' + look.style + '"'));
    assert.ok(cs.includes('OnDisable() => Land()'));
    assert.ok(task(look, 'three').includes(js));
    assert.ok(task(look, 'unity').includes(cs));
  });
}
