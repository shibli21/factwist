// Prototype place 2: the car. A driver walks up beside a parked toy car, opens the door (it swings out and bounces on
// its stop), backs onto the seat and swivels his legs in (the car dips under him), pulls the door shut (the car rocks),
// takes the wheel, honks twice and drives off round a corner: the body squats, rolls out of the turn, the driver leans,
// the dice swing. One camera rides inside the car. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD } from '../../kit/toy/env.js';
import { paint, matte } from '../../kit/toy/mat.js';
import { M, rbox } from '../../kit/toy/parts.js';
import { makeCast, makeStickman, ease, back } from '../../kit/actor/index.js';
import { makeDriveCar, makeDrive, spring, CAR } from '../../kit/toy/car.js';
import { facade, planter, hydrant, mailbox, streetLamp, paving, tree } from '../../kit/toy/town.js';

// times on the video clock
export const ST = {
  from: 7.0, arrive: 8.75, grab: 8.85, open: 9.1, step: 9.55, getIn: 10.45, sit: 11.1, inDone: 12.15,
  closeReach: 12.2, close: 12.45, shut: 12.75, honk1: 13.55, honk2: 13.85, go: 14.35, turnOut: 18.75, end: 20.5,
};
const OPEN = 0.62; // how far the door opens (k), about 41 degrees: wide enough to step round, near enough to pull shut

export function buildStreet(origin = [0, 0, 0]) {
  const g = new THREE.Group();
  // the road along x, a pavement on the -z side, a side street turning off to +z at x = 14
  g.add(M(new THREE.PlaneGeometry(90, 90), matte('#3b3f52', 0.9), { at: [5, 0, 15], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let x = -20; x < 30; x += 2.6) g.add(M(rbox(1.3, 0.012, 0.12, 0.004), paint('#ffd23a'), { at: [x, 0.006, 2.2], cast: false }));
  // (the kerb is 1.8 m out from the car's middle: the driver stands on the road beside the open door, not in the kerb)
  const pave = paving(60, 4.5, '#c9b49a', 7);
  pave.position.set(0, 0.14, -4.25);
  g.add(pave);
  g.add(M(rbox(60, 0.14, 0.25, 0.02), paint('#e9e1d2', { roughness: 0.5 }), { at: [0, 0.07, -1.9] }));
  g.add(M(rbox(60, 0.14, 4.5, 0.02), matte('#a99682', 0.9), { at: [0, 0.065, -4.25], cast: false }));
  const fronts = ['#ff6f61', '#ffc531', '#3fb6c9', '#8e6be0', '#5ec27a', '#f29a3a', '#e85d8a'];
  fronts.forEach((c, i) => { const f = facade({ color: c, w: 5, h: 6 + (i % 3) * 1.1, seed: 20 + i, sign: ['GARAGE', null, 'DINER', null, 'BOOKS', null, 'TOYS'][i], awning: [['#e8452c', '#fff4dc'], ['#2a5fd0', '#fff4dc'], ['#ffd23a', '#e8452c']][i % 3] }); f.position.set(-12 + i * 5.05, 0.14, -6.5); g.add(f); });
  // across the road and down the side street, lower blocks so the turn reads
  for (let i = 0; i < 4; i++) { const f = facade({ color: ['#f2d34a', '#3fb6c9', '#ff8f5a', '#7c6be0'][i], w: 5, h: 5, seed: 40 + i }); f.position.set(-10 + i * 5.05, 0, 7.5); f.rotation.y = Math.PI; g.add(f); }
  for (let i = 0; i < 6; i++) { const f = facade({ color: ['#5ec27a', '#ff6f61', '#ffc531', '#3fb6c9', '#e85d8a', '#f2d34a'][i], w: 5, h: 6 + (i % 2), seed: 50 + i, sign: i === 1 ? 'MOTEL' : null }); f.position.set(20.5, 0, 6 + i * 5.05); f.rotation.y = -Math.PI / 2; g.add(f); }
  for (let i = 0; i < 5; i++) { const f = facade({ color: ['#8e6be0', '#ffc531', '#ff6f61', '#5ec27a', '#3fb6c9'][i], w: 5, h: 5.5 + (i % 2), seed: 60 + i }); f.position.set(10.3, 0, 11 + i * 5.05); f.rotation.y = Math.PI / 2; g.add(f); }
  const put = (o, x, z, ry = 0, y = 0.14) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  put(streetLamp(), -5.5, -2.5); put(streetLamp(), 4.5, -2.5); put(streetLamp(), 13, -2.5);
  put(planter('#e8452c', 4), -7.0, -2.4); put(planter('#2a5fd0', 5), 2.2, -2.4); put(hydrant(), 6.8, -2.4); put(mailbox(), -7.8, -2.4);
  put(tree(5, 7, ['#3fa34d', '#52b85a', '#6cc86a']), 9.5, -3.2); put(tree(5.5, 8, ['#3fa34d', '#52b85a', '#6cc86a']), -10, -3.0);

  // the car, parked by the kerb; it later drives off down the road and turns right into the side street
  const car = makeDriveCar({ color: '#e8452c', roof: '#fff4dc', plate: 'TWIST' });
  g.add(car);
  const R = car.userData.rig;
  const drive = makeDrive({ path: [[0, 0], [4, 0], [8, 0], [11, 0.25], [13.2, 1.6], [14.6, 3.8], [15.2, 6.5], [15.4, 10], [15.5, 18]], speed: [[ST.go, 0], [ST.go + 1.6, 4.0], [ST.go + 3.2, 4.6], [ST.end, 4.6]] });
  // the door: opens with a fling and bounces on its stop, then is pulled shut with a slam
  const doorK = (t) => {
    if (t < ST.open) return 0;
    if (t < ST.close) { const u = (t - ST.open) / 0.55; return OPEN * (u >= 1 ? 1 + 0.06 * Math.exp(-(t - ST.open - 0.55) * 7) * Math.sin((t - ST.open - 0.55) * 22) : back(u)); }
    return OPEN * (1 - ease(Math.min(1, (t - ST.close) / (ST.shut - ST.close))));
  };
  // the body on its springs: a dip when the driver sits, a rock when the door slams, a squat when the car pulls away,
  // a roll out of the turn
  const st = (t) => drive.at(t);
  const dipIn = (t) => (t > ST.sit ? -0.035 : 0) + (t > ST.shut && t < ST.shut + 0.06 ? -0.04 : 0);
  const rockIn = (t) => (t > ST.shut && t < ST.shut + 0.06 ? 0.05 : 0);
  const body = (t) => ({
    dip: spring(dipIn, t, { f: 2.2, z: 0.3, t0: ST.sit - 0.5 }),
    roll: spring((u) => st(u).lat * 0.014 + rockIn(u), t, { f: 1.8, z: 0.35, t0: ST.go - 1.5 }),
    pitch: spring((u) => st(u).a * 0.011, t, { f: 1.6, z: 0.4, t0: ST.go - 0.5 }),
  });
  const sway = (t) => [spring((u) => st(u).a * 0.45, t, { f: 1.3, z: 0.45, t0: ST.go - 0.5 }), spring((u) => st(u).lat * 0.32, t, { f: 1.2, z: 0.45, t0: ST.go - 0.5 })];

  // the driver: a young man in a teal jacket, flat cap, scarf
  const cast = makeCast(R.cabin);
  const d = cast.add('driver', makeStickman({ costume: { kind: 'suit', jacket: '#1f9e8f', shirt: '#ffffff', tie: '#ffd23a' }, hat: 'flat', hatOpt: { color: '#5a3a28' }, hairColor: '#3a2416', scarf: '#ffd23a' }), { at: [-2.9, 0, -1.3], yaw: Math.PI / 2 });
  const stand = [-0.95, 0, -1.3]; // (clear of the door's swing and of the trunk's side, the handle within the right arm's reach)
  d.at(ST.from + 0.2).face('calm').walkTo(stand, { speed: 1.2 });
  d.at(ST.step).walkTo([R.outside[0], 0, R.outside[2]], { speed: 0.9, yaw: Math.PI }); // (once the door is open)
  d.at(ST.grab).reach(R.handleOut, { hand: 'R', hold: ST.open + 0.04 - ST.grab, in: 0.22 }); // (lets go as the door is flung: a held handle runs away from the hand)
  d.at(ST.getIn).getIn({ car, dur: ST.inDone - ST.getIn }).then.drive({ car, sway, steer: (t) => st(t).steer, look: (t) => (t > ST.honk1 - 0.3 && t < ST.go ? -0.5 : 0) });
  d.at(ST.closeReach).reach(R.handleIn, { hand: 'L', hold: ST.shut + 0.1 - ST.closeReach, in: 0.2 });
  d.at(ST.honk1 - 0.25).honk({ car, hand: 'R', presses: [ST.honk1, ST.honk2] });
  d.at(ST.honk1 - 0.3).face('happy');
  d.at(ST.honk1).gag('alert', { dur: 0.7 });
  d.at(ST.go + 0.2).face('smug');

  const place = (t) => {
    const s = st(t);
    car.position.set(s.x, 0, s.z);
    car.rotation.set(0, s.yaw, 0);
    R.roll(s.dist);
    R.steer(Math.max(-0.5, Math.min(0.5, s.steer)));
    R.door(doorK(t));
    R.suspend(body(t));
    R.dice(-spring((u) => st(u).lat * 0.09, t, { f: 1.1, z: 0.12, t0: ST.go - 0.5 }) + 0.05 * Math.sin(t * 2.1), -spring((u) => st(u).a * 0.12, t, { f: 1.1, z: 0.12, t0: ST.go - 0.5 }) + spring(rockIn, t, { f: 1.1, z: 0.1, t0: ST.shut - 0.2 }) * 3);
    R.brake(t < ST.go ? 1 : 0);
  };

  // a camera that rides in the car: pos / look written in the car's own space (relative to the place)
  const ride = (origin) => (t, pos, look) => {
    const s = st(t), c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
    for (const v of [pos, look]) {
      const x = v.x - origin[0], y = v.y - origin[1], z = v.z - origin[2];
      v.set(origin[0] + s.x + x * c + z * sn, origin[1] + y, origin[2] + s.z - x * sn + z * c);
    }
  };
  const M_ = MOOD.R_DAY;
  const shots = [
    { name: 'street: he walks up and flings the door open', from: ST.from, to: ST.getIn, in: 'dissolve', mood: M_, shadow: 16,
      T: [ST.from, ST.grab, ST.getIn], pos: [[-3.3, 1.8, -6.4], [-2.6, 1.6, -5.2], [-2.4, 1.55, -4.8]], look: [[-1.5, 0.95, -0.95], [-1.4, 0.95, -0.95], [-1.35, 0.95, -0.95]],
      fov: [44, 42, 41], focusOn: [-1.0, 1.0, -1.0], K: [50, 60, 70], band: 0.03, pace: 'push' },
    { name: 'street: he backs onto the seat, swings his legs in and slams the door', from: ST.getIn, to: ST.honk1 - 0.55, in: 'dissolve', mood: M_, shadow: 12,
      T: [ST.getIn, ST.sit, ST.honk1 - 0.55], pos: [[-2.6, 1.6, -4.6], [-2.1, 1.5, -4.0], [-1.9, 1.45, -3.7]], look: [[-0.45, 0.85, -0.7], [-0.4, 0.88, -0.6], [-0.35, 0.9, -0.55]],
      fov: [38, 37, 36], focusOn: [-0.35, 1.0, -0.42], K: [70, 80, 90], band: 0.03, pace: 'push' },
    { name: 'street: inside the car, he honks, drives off and takes the corner', from: ST.honk1 - 0.55, to: ST.turnOut, in: 'dissolve', mood: M_, shadow: 10, ride: true,
      T: [ST.honk1 - 0.55, ST.go, ST.turnOut], pos: [[3.05, 1.5, -0.3], [2.85, 1.47, -0.36], [2.65, 1.45, -0.38]], look: [[-0.3, 0.88, -0.42], [-0.3, 0.88, -0.42], [-0.3, 0.9, -0.42]],
      fov: [54, 52, 51], focus: [3.4, 3.2, 3.0], K: [40, 40, 40], band: 0.03, pace: 'push', adjust: ride(origin) },
    { name: 'street: out of the corner, he drives up to the lens', from: ST.turnOut, to: ST.end, in: 'dissolve', mood: M_, shadow: 22,
      T: [ST.turnOut, ST.end], pos: [[16.9, 1.5, 17.5], [16.8, 1.45, 16.6]], look: [[15.3, 0.9, 7.0], [15.35, 0.9, 7.6]],
      fov: [40, 38], focus: [8, 5.5], K: [40, 50], band: 0.03, pace: 'push', subject: car },
  ];
  return { g, origin, cast, car, drive, shots, update(t) { place(t); cast.update(t); } };
}
