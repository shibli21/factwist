// 028 place: ROCHESTER CASTLE from outside, at golden hour. Three flights:
//   s2  from the Medway over the bailey wall to the keep, then round to the king's camp to the south   ("You see, in 1215...")
//   s4  stones bounce off the keep; up the south face to the rebel knight at the battlements           ("But the defenders still had...")
//   s7  the knight looks out again and jokes; the camera pulls back and the south-east corner falls    ("The knight looked out again...")
// The keep is at the origin (keep.js): south face +z, east face +x. The camp is to the south (+z), the river to the west.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, forestHill, grassTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, sparks, smoke } from '@kit/toy/fx.js';
import { makeSea } from '@kit/toy/water.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeKeep, stoneMat } from '../keep.js';
import { flag, rebelTex, lionsTex, tent, trebuchet, curtain, house, cathedral, rubble, stoneBall, barrel, cart, sack, mantlet, stonePile, spear, helm, coif, woodStack, DARKW } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const COLLAPSE = W.corner + 0.45; // the corner starts to go on "corner of the tower"
const SUN2 = sunAt(MOOD.GOLDEN, -125, 24), SUN4 = sunAt(MOOD.GOLDEN, 16, 30), SUN7 = sunAt(MOOD.GOLDEN, 34, 26);
export const KNIGHT_AT = [-2.1, 24, 6.95]; // in the crenel at the middle of the west half of the south wall
export const KNIGHT = { costume: { kind: 'mail', surcoat: '#2c4f9e', emblem: 'bar', mark: '#f2c54e', trim: '#f2c54e' }, moustache: true, hair: 'short', hairColor: '#5a3a24' };
export const REBEL = (c = '#2c4f9e') => ({ costume: { kind: 'mail', surcoat: c, emblem: 'bar', mark: '#f2c54e' }, hair: 'short', hairColor: '#2a1d18' });
const between = (t, a, b) => t >= a && t < b;

// a small river boat: a planked hull, a mast and a furled sail
function boat(seed = 1) {
  const g = new THREE.Group(), hull = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  g.add(M(hull, paint(seed % 2 ? '#7a4a2a' : '#5e3e26', { roughness: 0.5, side: THREE.DoubleSide }), { scale: [3.2, 0.8, 1.1] }));
  g.add(M(rbox(6.2, 0.1, 2.0, 0.02), DARKW(), { at: [0, -0.02, 0] }));
  g.add(M(cyl(0.07, 5, 8), DARKW(), { at: [0.4, 2.4, 0] }), M(cyl(0.18, 2.6, 10), matte('#e9dfc6', 0.8), { at: [0.4, 3.8, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}

export function buildCastle() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- ground: grass, a worn bailey, the road to the camp, the river bank ----
  g.add(M(new THREE.PlaneGeometry(1400, 1400), mapped(grassTex(4, '#74894a', [340, 340]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  const dirtT = canvasTex(256, 256, (c, w, h) => { const r = rng(5); c.fillStyle = '#8e7a5c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const v = 100 + r() * 60; c.fillStyle = `rgba(${v},${v * 0.86},${v * 0.66},0.35)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); } }, { repeat: [1, 1] });
  const dirt = (w, d, x, z, ry = 0, rep = 0.25) => { const t = dirtT.clone(); t.needsUpdate = true; t.repeat.set(w * rep, d * rep); const m = M(new THREE.PlaneGeometry(w, d), mapped(t, 0.95), { rot: [-Math.PI / 2, 0, ry], at: [x, 0.004, z], cast: false }); g.add(m); return m; };
  const bail = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mapped(grassTex(6, '#7d8a52', [40, 40]), 1));
  bail.rotation.x = -Math.PI / 2; bail.position.y = 0.002; bail.receiveShadow = true;
  g.add(bail);
  dirt(5, 180, -6, 150); dirt(4, 26, 8, 22, 0.5); dirt(26, 3.5, 0, 12);
  g.add(tufts([-60, -40, 60, 140], 9000, 3), pebbles([-12, 9, 12, 24], 2400, 4), tufts([-20, 9, 20, 30], 3000, 8));
  // the river Medway to the west, below a bank
  const sea = makeSea({ size: 500, color: '#2b6873', seed: 3 });
  sea.mesh.position.set(-300, -0.6, 0);
  g.add(sea.mesh);
  g.add(M(new THREE.PlaneGeometry(10, 600), mapped(grassTex(9, '#6a7c46', [4, 200]), 1), { at: [-45, -0.3, 0], rot: [-Math.PI / 2, -0.12, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3, 600), matte('#7d6a50', 0.95), { at: [-50.4, -0.55, 0], rot: [-Math.PI / 2, -0.5, 0], cast: false }));
  const boats = [[-62, 18, 0.2, 1], [-74, -10, -0.4, 2], [-90, 30, 0.9, 3]].map(([x, z, ry, s]) => { const b = at(boat(s), x, -0.3, z, ry); g.add(b); return b; });
  timed.push((t) => { sea.update(t); boats.forEach((b, i) => { b.position.y = -0.35 + 0.06 * Math.sin(t * 1.3 + i * 2); b.rotation.z = 0.03 * Math.sin(t * 1.1 + i); }); });

  // ---- the keep ----
  const keep = makeKeep({ corner: 'square', collapse: { t0: COLLAPSE } });
  g.add(keep.g);
  const banner = flag({ w: 2.8, h: 1.9, tex: rebelTex(), pole: 5, seed: 2 });
  at(banner.g, -6.3, 28, 6.3, -0.3);
  g.add(banner.g);
  timed.push((t) => banner.update(t));

  // ---- the bailey wall: towers at the corners; the south-east stretch is breached after the first assault ----
  const P = [[-30, -26], [2, -34], [30, -22], [34, 8], [22, 30], [-8, 34], [-32, 18]];
  g.add(curtain(P, { gaps: [3], seed: 3 }));
  const whole = curtain([P[3], P[4]], { closed: false, towers: false, seed: 3 });
  const broken = G(curtain([P[3], [30.4, 14.6]], { closed: false, towers: false, seed: 3 }), curtain([[25.6, 23.4], P[4]], { closed: false, towers: false, seed: 3 }), rubble([24.5, 14.5, 31.5, 23.5], 260, 6, { heap: 2.2, size: [0.25, 0.8] }));
  g.add(whole, broken);
  // inside the bailey: timber halls, a well, carts and stores
  g.add(at(house({ w: 9, d: 5, h: 4, seed: 2, roof: '#6a4a3a' }), -18, 0, -14, 0.5), at(house({ w: 7, d: 5, h: 3.6, seed: 3, roof: '#8a4a36' }), 15, 0, -20, -0.4), at(house({ w: 6, d: 4, h: 3.2, seed: 4 }), -20, 0, 8, 1.4));
  g.add(at(cart({ load: 'hay' }), 12, 0, 16, 0.4), at(woodStack(10, 2), -12, 0, 16, 0.2), at(barrel(), 10.5, 0, 19), at(barrel(0.95, 0.34, '#7a4a2a', 2), 11.2, 0, 19.7), at(sack(), -10.5, 0, 19), at(sack(1.1), -11.2, 0, 19.5, 0.6));
  const well = G(M(cyl(1.0, 0.9, 20), stoneMat('#9b8d76', 4), { at: [0, 0.45, 0] }), M(cyl(0.8, 0.02, 20), matte('#1c2430', 0.2), { at: [0, 0.91, 0] }));
  for (const s of [-1, 1]) well.add(M(rbox(0.12, 1.8, 0.12, 0.02), DARKW(), { at: [s * 0.9, 1.3, 0] }));
  well.add(M(cyl(0.08, 2.0, 8), DARKW(), { at: [0, 2.1, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(well, -16, 0, -2));
  // rebels on the west wall, watching the river (before they fall back into the keep)
  const onWall = [[-30.4, 9, -4], [-30.7, 9, 3], [-30.9, 9, 9]].map((p, i) => {
    const a = makeStickman(REBEL(i === 1 ? '#7a2f8a' : '#2c4f9e'));
    helm(a);
    const r = cast.add('w' + i, a, { at: p, yaw: -Math.PI / 2 + (i - 1) * 0.25, face: 'stern' });
    const sp = spear(2.2, { inked: true });
    g.add(sp);
    cast.attach(sp, -10, a.sockets.handR, { pos: [0, -0.6, 0], rot: [0, 0, 0] });
    r.at(1 + i * 0.6).lookAt([-80, 4, p[2] + 10], { dur: 6 });
    return r;
  });
  void onWall;

  // ---- the town and the cathedral to the east, the king's camp to the south ----
  const town = new THREE.Group();
  const tr = rng(9);
  for (let i = 0; i < 16; i++) town.add(at(house({ w: 4 + tr() * 4, d: 4 + tr() * 2, h: 3 + tr() * 2.5, seed: 10 + i, roof: ['#8a4a36', '#6a4a3a', '#9a5a40'][i % 3] }), 44 + (i % 4) * 11 + tr() * 4, 0, -50 + Math.floor(i / 4) * 16 + tr() * 4, tr() * 0.6 - 0.3));
  town.add(at(cathedral(), 78, 0, -40));
  g.add(town);
  const camp = new THREE.Group();
  const cr = rng(4);
  const cols = [['#c23a34', '#f1e6cc'], ['#2c5aa0', '#f1e6cc'], ['#2e7a4a', '#f1e6cc'], ['#c9902e', '#7a2a26']];
  for (let i = 0; i < 18; i++) { const [a, b] = cols[i % 4]; camp.add(at(tent({ r: 2.2 + cr() * 1.2, h: 1.9, roof: 2.0 + cr(), a, b, seed: i }), -40 + (i % 6) * 15 + cr() * 5, 0, 68 + Math.floor(i / 6) * 18 + cr() * 6, cr() * 6)); }
  const lions = [[-12, 62], [10, 64], [30, 70]].map(([x, z], i) => { const f = flag({ w: 2.6, h: 1.8, tex: lionsTex(), pole: 7, seed: 5 + i }); at(f.g, x, 0, z, 0.4); camp.add(f.g); return f; });
  timed.push((t) => lions.forEach((f) => f.update(t)));
  const engines = [[-20, 54, [2.7, 12.5]], [5, 58, [W.takeBack - 0.6]], [28, 52, [10.0]]].map(([x, z, fires], i) => { const tb = trebuchet({ fires, seed: i + 1 }); at(tb.g, x, 0, z, Math.PI - 0.1 * (i - 1)); camp.add(tb.g); return tb; });
  timed.push((t) => engines.forEach((e) => e.update(t)));
  for (const [x, z] of [[-14, 47], [0, 49], [16, 47], [30, 45]]) camp.add(at(mantlet(), x, 0, z, Math.PI + (x / 100)));
  for (const [x, z] of [[-16, 58], [9, 61], [24, 56]]) camp.add(at(stonePile(16, x), x, 0, z));
  g.add(camp);

  // ---- the far layer: a forested ridge behind whichever way the camera looks ----
  const hills = [[0, -300, 0], [330, 20, -Math.PI / 2], [-240, -240, Math.PI / 4]].map(([x, z, ry], i) => { const h = forestHill({ w: 360, h: 70, d: 150, trees: 20000, seed: 20 + i, size: 0.4 }); at(h, x, -6, z, ry); g.add(h); return h; });

  // ---- the knight and two rebels on the keep top ----
  const kn = makeStickman(KNIGHT);
  coif(kn); helm(kn);
  const knight = cast.add('knight', kn, { at: KNIGHT_AT, yaw: 0, face: 'calm' });
  const turretMen = [[-7.1, 28, 6.2, 0.2], [-5.5, 28, 7.3, -0.3]].map(([x, y, z, yaw], i) => {
    const a = makeStickman(REBEL(i ? '#7a2f8a' : '#2c4f9e'));
    coif(a); helm(a, { band: '#c9c9c9' });
    const r = cast.add('t' + i, a, { at: [x, y, z], yaw, face: 'stern' });
    const sp = spear(2.4, { inked: true });
    g.add(sp);
    cast.attach(sp, -10, a.sockets.handR, { pos: [0, -0.7, 0] });
    return r;
  });
  // s4: looks down at the stones, waves at the camp, slaps the merlon
  knight.at(CUT.s4).lookAt([-2, 19, 40], { dur: 4.0 });
  knight.at(W.knight - 0.1).lookAt([-2.1, 21.8, 19], { dur: 1.4 }).face('smug');
  knight.at(W.throw - 0.12).point([4, 10, 60], { hand: 'R', hold: 0.95 }).says(1.0);
  knight.at(W.thisTower - 0.3).tap([-1.48, 25.95, 7.7], [W.thisTower + 0.05, W.thisTower + 0.42], { hand: 'L' }).says(1.15);
  knight.at(W.anywhere - 0.1).nod(1).face('smug');
  turretMen[0].at(W.knight + 0.6).laugh(1.2);
  turretMen[1].at(W.throw + 0.2).nod(2);
  // s7: back to the crenel, looks out, jokes, laughs, and the corner goes
  knight.at(CUT.s7 - 0.4).stand({ at: [-2.1, 24, 5.95], yaw: 0 });
  knight.at(CUT.s7 + 0.12).walkTo([-2.1, 24, 6.95], { speed: 1.4, yaw: 0 });
  knight.at(W.lookedOut - 0.2).lookAt([3, 4, 80], { dur: 1.0 }).face('think');
  knight.at(W.runOut - 0.45).shrug(1.0).says(1.3).face('smug');
  knight.at(W.sending - 0.4).says(1.0);
  knight.at(W.supper - 0.05).laugh(1.3);
  knight.at(COLLAPSE + 0.35).flinch(1.2);
  turretMen[0].at(W.supper + 0.1).laugh(1.0);
  turretMen.forEach((r, i) => r.at(COLLAPSE + 0.4 + i * 0.1).gasp(1.4));

  // ---- s4: stones from the camp strike the keep and bounce off ----
  const IMPACT = [[W.defenders + 0.05, [-2.9, 9.4, 8.36]], [W.tower + 0.05, [-3.4, 15.2, 8.36]], [W.strong + 0.25, [-1.6, 5.2, 8.36]]];
  const balls = IMPACT.map(() => { const b = stoneBall(0.35); g.add(b); return b; });
  const dust = puffs(), chips = sparks({ gain: 1.4 });
  g.add(dust.g, chips.g);
  const ballAt = ([ti, p], t, out) => {
    const dt = t - ti;
    if (dt < 0) return out.set(p[0] + 0.6 * dt, p[1] - 5 * dt - 4.9 * dt * dt, p[2] - 36 * dt);
    const vy = 3.2, land = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (p[1] - 0.35))) / 9.8, s = Math.min(dt, land), roll = Math.max(0, dt - land);
    return out.set(p[0] + 0.3 * s, p[1] + vy * s - 4.9 * s * s, p[2] + 2.6 * s + 0.8 * (1 - Math.exp(-roll * 2)));
  };
  IMPACT.forEach(([ti, p], i) => {
    dust.burst(ti, [p[0], p[1], p[2] - 0.1], { count: 9, size: 1.3, spread: 1.6, life: 1.6, rise: 0.2, color: ['#e2d6bc', '#a89c86'], opacity: 0.7, seed: 30 + i });
    chips.burst(ti, p, { count: 16, speed: 5, life: 0.8, gravity: 9.8, color: ['#efe4c8', '#8f8470'], streak: 0.03, width: 0.04, dir: [0, 0.3, 1], cone: 0.7, seed: 40 + i });
    const ip = new THREE.Vector3();
    const vy = 3.2, land = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (p[1] - 0.35))) / 9.8;
    ballAt([ti, p], ti + land, ip);
    dust.burst(ti + land, [ip.x, 0.3, ip.z], { count: 5, size: 0.9, spread: 0.9, life: 1.2, color: ['#cbbd9f', '#9d917e'], opacity: 0.55, seed: 60 + i });
  });
  timed.push((t) => {
    IMPACT.forEach((im, i) => { const b = balls[i]; b.visible = between(t, im[0] - 1.6, CUT.s5); ballAt(im, t, b.position); b.rotation.set(t * 3 + i, t * 2, 0); });
    dust.update(t); chips.update(t);
  });
  // a little smoke from camp fires to the south
  const fires = [[-30, 80], [14, 90], [36, 76]].map(([x, z], i) => { const s = smoke({ at: [x, 0.5, z], rate: 3, life: 7, rise: 1.4, drift: [0.6, -0.3], size: [1, 6], color: ['#cfc8cc', '#a9a2ae'], opacity: 0.3, seed: 70 + i }); g.add(s.g); return s; });
  timed.push((t) => fires.forEach((s) => s.update(t)));

  // ---- flights ----
  const shots = [
    { name: 'castle: from the Medway to the keep, then round to the king\'s camp', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN2, shadow: 60,
      T: [CUT.s2, 4.48, 5.58, 6.68, 7.6, CUT.s3],
      pos: [[-80, 5, 10], [-70, 6, 12], [-60, 8.5, 16], [-52, 15, 23], [-42, 14, 36], [-36, 12.5, 41]],
      look: [[-28, 11, 2], [-22, 12, 1], [-15, 12, 3], [-12, 8, 24], [-10, 5, 52], [-9, 4.5, 60]],
      fov: [34, 34, 34, 36, 36, 36], focus: [52, 48, 46, 42, 26, 24], K: 60, band: 0.03, hazeD: 0.006 },
    { name: 'castle: stones bounce off; up the face to the knight', from: CUT.s4, to: CUT.s5, in: 'whip', dir: -1, mood: SUN4, shadow: 30,
      T: [CUT.s4, 10.4, 11.4, 12.4, 13.3, 14.1, 15.6, CUT.s5],
      pos: [[-13, 5, 32], [-11, 6.5, 28], [-8, 10, 24], [-6, 15.5, 20], [-3.8, 22.5, 14.5], [-2.4, 25.6, 11.8], [-1.9, 25.4, 11.2], [-1.3, 25.1, 10.9]],
      look: [[-2.6, 8.5, 8], [-2.4, 10, 8], [-2.0, 13.5, 8], [-2.1, 17, 8], [-2.1, 22.5, 7.5], [-2.1, 25.35, 7], [-2.1, 25.3, 7], [-2.1, 25.25, 7]],
      fov: [32, 32, 32, 31, 30, 30, 30, 30], focus: [25, 21, 17, 13.5, 8, 4.8, 4.2, 3.95], K: 70, band: 0.04 },
    { name: 'castle: the knight jokes; pull back; the corner falls', from: CUT.s7, to: CUT.s8, in: 'flash', mood: SUN7, shadow: 36,
      T: [CUT.s7, 27.6, 28.4, 29.9, 30.6, 31.1, 31.6, CUT.s8],
      pos: [[-1.2, 25.9, 11.4], [-1.7, 25.5, 10.9], [-2.1, 25.3, 10.7], [-2.0, 25.3, 10.5], [-1.4, 25.9, 13.2], [14, 23.5, 28], [32, 22, 38], [40, 21, 42]],
      look: [[-2.1, 25.0, 7], [-2.1, 25.1, 7], [-2.1, 25.2, 7], [-2.1, 25.2, 7], [-2.0, 25.0, 7], [1, 18, 5], [5, 13, 5], [6, 12, 5.5]],
      fov: [31, 30, 30, 30, 31, 34, 36, 36], focus: [4.6, 4.1, 3.75, 3.55, 7.6, 30, 46, 52], K: 70, band: 0.04 },
  ];
  const labels = [
    ['ROCHESTER, 1215', { at: [0, 34, 0], from: W.y1215, to: CUT.s3 - 0.5, size: 0.056 }],
    ['REBELS', { at: [-31, 12.6, 3], from: W.rebels, to: W.king1, size: 0.05, rim: '#8fb4ff' }],
    ['GREAT TOWER', { at: [-2.4, 21, 10], from: W.tower, to: W.hope + 0.4, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels, keep,
    update(t) {
      const s2 = t < CUT.s3;
      whole.visible = s2; broken.visible = !s2;
      hills.forEach((h, i) => { h.visible = i === (s2 ? 1 : t < CUT.s5 ? 0 : 2); });
      for (const r of cast.roles) r.actor.g.visible = r.name.startsWith('w') ? s2 : true;
      keep.update(t);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
