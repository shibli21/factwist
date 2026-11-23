// The world of this video: every location in one scene (put locations at different x offsets),
// built once in buildWorld() and animated from the time t (seconds) in update(). Never use wall-clock time.
// A complete worked example is videos/001-break-step/scene.js.
import * as THREE from 'three';
import { toonMap, mudTex, signTex, Batch, building, barrel } from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';
import { W } from './camera.js';

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export function buildWorld() {
  const g = new THREE.Group();

  // Static models go into a Batch: one draw call, ink hull and edge lines added for you.
  const B = new Batch();
  B.box(toonMap(mudTex('#c2a476', 1, [8, 8])), 60, 1, 60, 0, -0.5, 0, { hull: 0.04 }); // ground
  barrel(B, 2.2, 0, 1.2);
  g.add(B.build());

  const house = building({ W: 8, D: 7, floors: 3, seed: 3 });
  house.position.set(-1, 0, -6); // building() returns a THREE.Group
  g.add(house);

  // Labels live inside the world: a painted sign, never a floating caption.
  const S = new Batch();
  S.box(toonMap(mudTex('#6b4a32', 5, [1, 1])), 0.12, 2.2, 0.12, 0, 1.1, 0);
  S.plane(toonMap(signTex(['SIGN', 'TEXT'], { w: 1024, h: 520, seed: 4 })), 2.0, 1.0, 0, 2.3, 0.08);
  const sign = S.build();
  sign.position.set(-1.6, 0, 0.5);
  g.add(sign);

  // People: one base design; vary palette, hat and glasses only.
  const hero = makeCharacter(makeSet({ seed: 7, jacket: '#2f7d74', tie: '#f2b632', hat: 'bowler' }));
  hero.g.position.set(0.9, 0, 0.6);
  g.add(hero.g);

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    sign.scale.setScalar(0.6 + 0.4 * smooth((t - W.sign + 0.3) / 0.3)); // an event tied to a word
    hero.pose({ hip: 0.012 * Math.sin(t * 3.1), head: 0.05 * Math.sin(t * 1.3), mouth: 'smile', blink: (t / 2.7) % 1 < 0.05,
      armL: { hang: -0.1 }, armR: { hang: 0.12 } });
    hero.face(camV); // turn to the camera, clamped so the flat figure is never edge-on
  }
  return { g, update };
}
