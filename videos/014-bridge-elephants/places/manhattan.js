// 014 place: the bridge by day in 1883, seen from the Manhattan side. Two visits, six days apart:
//   flight 2 (CUT.s2)  24 May 1883, opening: the Manhattan tower, the long sweep of the main span, then down to the
//                      deck of a Fulton ferry where the passengers look back at the bridge and do not trust it
//   flight 3 (CUT.s3)  30 May 1883, Decoration Day: the packed wooden stairs at the Manhattan end; a woman falls,
//                      a man screams that the bridge is falling, the crush; up past the crowd to the tower, standing
//                      as it was; two people at the top of the stairs, afraid
// Bridge space = this place's space (bridge.js). The stairs go down toward -x from the end of the approach.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, pebbles, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { END, LAND, WATER, PW, steamer } from '../bridge.js';
import { riverSet, makeStairs, castCrowd, farCrowd, townLook, looseHat, banner, posterTex, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const S2 = sunAt(MOOD.GOLDEN, 25, 30), S3 = sunAt(MOOD.GOLDEN, -62, 32);

// ---- plaza dressing ----
function barrel(seed = 1) {
  const m = new THREE.MeshPhysicalMaterial({ color: ['#9a6a3c', '#8a5a34', '#a87a48'][seed % 3], roughness: 0.55, clearcoat: 0.3 });
  const g = G(M(lathe([[0, 0], [0.26, 0], [0.31, 0.2], [0.33, 0.42], [0.31, 0.64], [0.26, 0.84], [0, 0.84]], 18), m));
  for (const y of [0.1, 0.32, 0.52, 0.74]) g.add(M(new THREE.TorusGeometry(y < 0.2 || y > 0.7 ? 0.29 : 0.325, 0.014, 6, 24), iron(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
function gasLamp(h = 3.6) {
  const g = new THREE.Group(), ir = paint('#2f3b3a', { roughness: 0.45 });
  g.add(M(lathe([[0.18, 0], [0.18, 0.3], [0.1, 0.45], [0.07, 0.6], [0.06, h - 0.4], [0.09, h - 0.3], [0, h - 0.3]], 14), ir));
  g.add(M(new THREE.BoxGeometry(0.5, 0.05, 0.05), ir, { at: [0, h - 0.6, 0] }));
  g.add(M(lathe([[0.12, 0], [0.2, 0.42], [0.06, 0.6], [0, 0.62]], 4), glass(), { at: [0, h - 0.3, 0] }));
  g.add(M(new THREE.ConeGeometry(0.24, 0.2, 4), ir, { at: [0, h + 0.38, 0], rot: [0, Math.PI / 4, 0] }));
  return g;
}
const glass = () => new THREE.MeshPhysicalMaterial({ color: '#f6ecd0', roughness: 0.1, transmission: 0, transparent: true, opacity: 0.7, clearcoat: 1 });
function hydrant() {
  const r = paint('#b8323a', { roughness: 0.35 });
  return G(M(cyl(0.13, 0.6, 14), r, { at: [0, 0.3, 0] }), M(new THREE.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), r, { at: [0, 0.6, 0] }), M(cyl(0.05, 0.36, 8), r, { at: [0, 0.42, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.17, 0.06, 14), brass(0.3), { at: [0, 0.03, 0] }));
}
function kiosk() {
  const g = new THREE.Group();
  g.add(M(rbox(1.6, 1.9, 1.2, 0.05), paint('#2f5d50', { roughness: 0.4 }), { at: [0, 0.95, 0] }));
  g.add(M(rbox(1.9, 0.12, 1.5, 0.04), paint('#b8323a', { roughness: 0.4 }), { at: [0, 2.0, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.4), mapped(signTex(['NEWS'], { w: 512, h: 146, bg: '#f2e6c4', font: HEAVY }), 0.6), { at: [0, 1.62, 0.61], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.BoxGeometry(0.32, 0.03, 0.42), matte(['#efe8d6', '#e8dcc0'][i % 2], 0.8), { at: [-0.5 + i * 0.33, 1.0, 0.75], rot: [-0.5, 0, 0], cast: false }));
  return g;
}
function cart(seed = 1) {
  const g = new THREE.Group(), w = paint(['#b8323a', '#2f4f8a'][seed % 2], { roughness: 0.4 });
  g.add(M(rbox(1.6, 0.6, 0.9, 0.04), w, { at: [0, 0.75, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.TorusGeometry(0.42, 0.04, 8, 24), matte('#3a2a22', 0.7), { at: [0.2, 0.44, s * 0.5] }));
    for (let k = 0; k < 6; k++) g.add(M(cyl(0.015, 0.84, 5), matte('#c9a46a', 0.7), { at: [0.2, 0.44, s * 0.5], rot: [0, 0, (k * Math.PI) / 6] }));
  }
  g.add(M(cyl(0.03, 1.4, 6), matte('#7a5a3a', 0.7), { at: [-1.2, 0.7, 0], rot: [0, 0, 1.2] }));
  g.add(M(new THREE.ConeGeometry(0.9, 0.5, 4, 1, true), new THREE.MeshStandardMaterial({ color: '#f0e2c0', roughness: 0.8, side: THREE.DoubleSide }), { at: [0, 1.95, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(cyl(0.025, 0.9, 6), matte('#7a5a3a', 0.7), { at: [0, 1.5, 0] }));
  return g;
}

export function buildManhattan() {
  const g = new THREE.Group(), timed = [];
  const set = riverSet({ seed: 3, night: false, flags: true });
  g.add(set.g);

  // ---- the Fulton ferry (flight 2): a steamer passing under the bridge, three passengers at the bow ----
  const FERRY = [-42, WATER + 0.6, 30], FSPEED = 0.3;
  const ferry = steamer({ hull: '#f2ede2', band: '#2f4f8a', seed: 4 });
  at(ferry.g, ...FERRY, 0.12);
  g.add(ferry.g);
  const fsign = M(new THREE.PlaneGeometry(5, 0.7), mapped(signTex(['FULTON FERRY'], { w: 1024, h: 144, bg: '#2f4f8a', fg: '#f6e7b4', border: '#f2b24a', font: HEAVY }), 0.5), { at: [-1, 3.25, 1.84], cast: false });
  ferry.g.add(fsign);
  for (let i = 0; i < 7; i++) ferry.g.add(M(cyl(0.04, 1.0, 6), iron(0.4), { at: [6 + i * 0.75, 1.5, 2.05] }));
  ferry.g.add(M(new THREE.BoxGeometry(5.3, 0.05, 0.06), iron(0.4), { at: [8.25, 2.0, 2.05] }));
  const fsmoke = smoke({ at: (tb) => [FERRY[0] + FSPEED * (tb - CUT.s2) + 0.5 * Math.cos(0.12), FERRY[1] + 9, FERRY[2] - 0.5 * Math.sin(0.12)], rate: 6, life: 4, rise: 1.6, drift: [-1.2, 0.3], size: [0.8, 3.6], color: ['#e8e2e0', '#b9b3bf'], opacity: 0.4, seed: 5 });
  g.add(fsmoke.g);
  const cast = makeCast(g);
  // the passengers stand at the bow in the ferry's own space, so they ride the boat
  const pcast = makeCast(ferry.g);
  const deckY = 1.0;
  const pa = pcast.add('pa', makeStickman({ costume: { kind: 'suit', jacket: '#5a4636', tie: '#2f6a4e' }, hat: 'fedora', hatOpt: { color: '#3a3430' }, moustache: true, hairColor: '#4a3020' }), { at: [8.2, deckY, 0.9], yaw: 0.55, face: 'stern' });
  const pb = pcast.add('pb', makeStickman({ costume: { kind: 'dress', color: '#8a6a9a', cardigan: false }, hair: 'bun', hairColor: '#6a4428' }), { at: [7.0, deckY, 1.35], yaw: 0.25, face: 'worried' });
  const pc = pcast.add('pc', makeStickman({ costume: { kind: 'suit', jacket: '#3d4a66', tie: '#c9a24a' }, hat: 'topper', hatOpt: { color: '#1d1c24' }, hairColor: '#22201e', glasses: true }), { at: [9.3, deckY, 0.2], yaw: 0.9, face: 'calm' });
  const BRIDGE_UP = [30, 18, -30]; // in the ferry's space: up and behind them, where the bridge is
  pb.at(CUT.s2).lookAt(BRIDGE_UP, { dur: 4.5 });
  pa.at(W.many - 0.4).point(BRIDGE_UP, { hand: 'L', hold: 1.0 }).after(0.5).shakeHead(3);
  pa.at(W.many - 0.2).says(1.5);
  pc.at(W.trust - 0.3).shrug(1.0).face('smug');
  pb.at(W.trust - 0.2).gasp(0.9);

  // ---- the stairs (flight 3) ----
  const st = makeStairs({ x0: -END, y0: 0, seed: 4 });
  g.add(st.g);
  const [bx, by] = st.bottom;
  // the arch over the foot of the stairs with the holiday banner, flags, a policeman's post
  const archM = paint('#2f3b3a', { roughness: 0.45 });
  for (const s of [-1, 1]) g.add(M(cyl(0.1, 4.6, 10), archM, { at: [bx - 0.8, LAND + 2.3, s * 3.0] }), M(new THREE.SphereGeometry(0.16, 10, 8), brass(0.25), { at: [bx - 0.8, LAND + 4.66, s * 3.0] }));
  const ban = banner(['DECORATION DAY'], 5.6, 0.9, { bg: '#28386a', fg: '#f6efdc', border: '#b8323a' });
  ban.position.set(bx - 0.8, LAND + 4.0, 0);
  ban.rotation.y = -Math.PI / 2;
  g.add(ban);
  const flagTex = canvasTex(128, 80, (c, w, h) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#b8323a'; c.fillRect(0, (i * h) / 7, w, h / 7 + 1); } c.fillStyle = '#28386a'; c.fillRect(0, 0, w * 0.42, h * 0.55); });
  for (const s of [-1, 1]) { const f = M(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.7, side: THREE.DoubleSide }), { at: [bx - 0.8, LAND + 4.2, s * 3.55], rot: [0, -Math.PI / 2, 0], cast: false }); g.add(f); }
  // plaza props: lamps, a kiosk, carts, barrels, crates, a hydrant, a poster wall, benches, cobbles
  const P = (o, x, z, ry = 0) => { at(o, x, LAND, z, ry); g.add(o); return o; };
  P(gasLamp(), bx - 4, -6.8); P(gasLamp(), bx - 4, 6.8); P(gasLamp(), bx - 11, 5.5); P(gasLamp(), bx - 12, -6);
  P(kiosk(), bx - 8.5, 7.6, -1.9);
  P(cart(1), bx - 9, -7.4, 0.5); P(cart(2), bx - 15, 8.5, -0.8);
  P(barrel(1), bx - 2.6, 5.2); P(barrel(2), bx - 3.3, 5.6); P(barrel(3), bx - 2.9, 6.2);
  P(crate(0.7, 3), bx - 2.6, -5.6, 0.3); P(crate(0.55, 4), bx - 3.3, -5.9, -0.2);
  P(hydrant(), bx - 6, -3.6);
  for (const [x, z] of [[bx - 14, -3.5], [bx - 14, 3.5]]) { const bench = G(M(rbox(1.6, 0.08, 0.45, 0.02), paint('#8a5a34', { roughness: 0.5 }), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.4, 0.06, 0.02), paint('#8a5a34', { roughness: 0.5 }), { at: [0, 0.7, -0.22] })); for (const dx of [-0.7, 0.7]) bench.add(M(new THREE.BoxGeometry(0.06, 0.45, 0.4), iron(0.4), { at: [dx, 0.22, 0] })); P(bench, x, z, z > 0 ? Math.PI : 0); }
  // a wall of posters on the viaduct's end beside the stairs
  for (let i = 0; i < 3; i++) g.add(M(new THREE.PlaneGeometry(1.0, 1.4), mapped(i === 1 ? posterTex('CIRCUS', 'COMING SOON') : signTex(i ? ['FERRY', '2 CENTS'] : ['OYSTERS', 'FULTON ST'], { w: 256, h: 360, bg: ['#efe2c0', '#f3d9a8', '#e2ead2'][i], font: HEAVY }), 0.7), { at: [-END + 0.02 - 0.05, LAND + 2.2, 4.6 + i * 1.2], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(pebbles([bx - 20, -12, bx, 12], 900, 7, ['#6b6672', '#7d7884', '#8a8590']).translateY(LAND));

  // ---- the crowd on the stairs: they face down the stairs (-x) ----
  const spots = [], hash = (i, k) => { const x = Math.sin(i * 51.3 + k * 17.9) * 43758.5; return x - Math.floor(x); };
  const WOMAN_STEP = 29, SCREAM_STEP = 27;
  const rows = [];
  for (let i = 1; i < st.steps.length; i += 2) rows.push(i);
  rows.push(WOMAN_STEP - 1 + 1);
  for (const i of rows) {
    const s = st.steps[i];
    for (const [k, z] of [[0, -1.7], [1, 0], [2, 1.65]]) {
      if (i === WOMAN_STEP && k !== 1) continue;
      spots.push([s.x + (hash(i, k) - 0.5) * 0.12, s.y, z + (hash(i, k + 3) - 0.5) * 0.3, -Math.PI / 2 + (hash(i, k + 6) - 0.5) * 0.5, i, k]);
    }
  }
  const dupe = new Set();
  const uniq = spots.filter((p) => { const key = p[4] + ':' + p[5]; if (dupe.has(key)) return false; dupe.add(key); return true; });
  const crowd = castCrowd(cast, 's', uniq.map((p) => p.slice(0, 4)), { seed: 7 });
  const woman = cast.add('woman', makeStickman({ costume: { kind: 'dress', color: '#3f6a8a', cardigan: '#efe4cc' }, hair: 'bun', hairColor: '#7a4a2a' }), { at: [st.steps[WOMAN_STEP].x, st.steps[WOMAN_STEP].y, 0.1], yaw: -Math.PI / 2 - 0.1, face: 'calm' });
  const sc = st.steps[SCREAM_STEP];
  const screamer = cast.add('screamer', makeStickman({ costume: { kind: 'suit', jacket: '#6b4a2e', tie: '#b5342c' }, hat: 'cap', hatOpt: { color: '#4a4a52' }, hairColor: '#22201e', moustache: true }), { at: [sc.x, sc.y, 0.15], yaw: -Math.PI / 2 + 0.3, face: 'calm' });
  // the crowd: chatting, then turning at the scream, then the crush down the stairs
  const ups = [];
  crowd.forEach((r, n) => {
    const [x, y, z, , i, k] = uniq[n];
    if ((i === WOMAN_STEP || i === WOMAN_STEP + 2 || i === WOMAN_STEP + 4 || i === SCREAM_STEP) && k === 1) { r.actor.g.visible = false; ups.push(r); return; } // the woman's and the screamer's places
    r.at(CUT.s3).face(hash(n, 1) > 0.5 ? 'happy' : 'calm');
    if (hash(n, 2) > 0.7) r.at(CUT.s3 + 0.2 + hash(n, 3) * 1.5).wave({ hand: 'R', dur: 1.0 });
    r.at(W.screamed + 0.15 + hash(n, 4) * 0.3).lookAt([sc.x, sc.y + 1.6, 0.15], { dur: 1.3 }).face('shock');
    if (hash(n, 5) > 0.5) r.at(W.screamed + 0.25 + hash(n, 6) * 0.3).gasp(0.9);
    // the crush: everyone below the woman's column moves down a little and flinches
    const below = x < st.steps[WOMAN_STEP].x + 0.1;
    if (!(Math.abs(z) < 0.6 && !below)) {
      const d = 0.5 + hash(n, 7) * 0.5, nx = x - d;
      r.at(W.crush - 0.4 + hash(n, 8) * 0.3).walkTo([nx, st.stepTop(nx), z + (hash(n, 9) - 0.5) * 0.3], { speed: 0.9, yaw: -Math.PI / 2 + (hash(n, 10) - 0.5) * 0.5 });
    }
    r.at(W.crush - 0.1 + hash(n, 11) * 0.4).flinch(1.2).face('worried');
    r.at(W.died).face(hash(n, 12) > 0.5 ? 'sad' : 'worried');
  });
  woman.at(W.woman - 0.1).fall({ dur: 0.5, face: 'worried' });
  screamer.at(W.woman + 0.1).lookAt([st.steps[WOMAN_STEP].x, st.steps[WOMAN_STEP].y, 0.1], { dur: 0.7 });
  screamer.at(W.screamed - 0.15).flinch(1.7).face('shock');
  screamer.at(W.screamed - 0.05).says(1.6);
  screamer.at(W.screamed + 0.5).lookAt([-200, 20, 0], { dur: 1.2 });
  screamer.at(W.crush - 0.3).walkTo([sc.x - 0.7, st.stepTop(sc.x - 0.7), 0.7], { speed: 0.9, yaw: -Math.PI / 2 + 0.3 });
  // two people at the top of the stairs, afraid of the bridge they stand on
  const fa = cast.add('fa', makeStickman({ costume: { kind: 'suit', jacket: '#4a5a48', tie: '#c9a24a' }, hat: 'fedora', hatOpt: { color: '#5a4a3a' }, hairColor: '#8a5a2e' }), { at: [-245.4, 0, 1.05], yaw: -Math.PI / 2 + 0.55, face: 'worried' });
  const fb = cast.add('fb', makeStickman({ costume: { kind: 'dress', color: '#a3485a', cardigan: false }, hair: 'bun', hairColor: '#3a2a20' }), { at: [-245.0, 0, -0.55], yaw: -Math.PI / 2 + 0.25, face: 'worried' });
  fa.at(CUT.s3).lookAt([-262, -2, 0]);
  fb.at(CUT.s3).lookAt([-262, -4, 0]);
  fb.at(W.fear - 0.2).gasp(1.0);
  fa.at(W.fear).shakeHead(2);
  // the queue up on the approach, and the crowd on the plaza below
  const far = [];
  for (let i = 0; i < 140; i++) far.push([-243 + hash(i, 20) * 36, 0, (hash(i, 21) - 0.5) * 5.6, -Math.PI / 2 + (hash(i, 22) - 0.5) * 0.8]);
  for (let i = 0; i < 70; i++) far.push([bx - 6 - hash(i, 23) * 18, LAND, (hash(i, 24) - 0.5) * 30, Math.PI / 2 + (hash(i, 25) - 0.5) * 1.2]);
  const farG = farCrowd(far, { seed: 9, mood: 'worried' });   // the day of the crush: nobody on the stairs or the plaza smiles
  g.add(farG);

  // three hats knocked off in the crush tumble down the steps
  const hats = [looseHat('bowler', '#2a2622'), looseHat('topper', '#1d1c24'), looseHat('bowler', '#5a4a3a')];
  hats.forEach((h) => g.add(h));
  const HAT0 = [[sc.x + 0.6, 1.6, -1.4, W.crush + 0.1], [sc.x + 1.4, 1.7, 1.6, W.crush + 0.35], [sc.x - 0.4, 1.6, -0.9, W.crush + 0.6]];
  timed.push((t) => {
    hats.forEach((h, i) => {
      const [x0, dy, z, t0] = HAT0[i], s = t - t0;
      h.visible = t >= CUT.s3 && t < CUT.s4 && s > 0;
      if (s <= 0) return;
      const x = x0 - Math.min(s, 1.6) * 2.4, base = st.stepTop(x);
      const bounce = Math.abs(Math.sin(s * 7)) * 0.35 * Math.exp(-s * 1.2);
      const y = s < 0.3 ? st.stepTop(x0) + dy * (1 - s / 0.3) + base * 0 : base + bounce;
      h.position.set(x, Math.max(base, y), z + 0.2 * Math.sin(s * 3));
      h.rotation.set(s * 6 * (i % 2 ? 1 : -1), s * 2, s * 4);
    });
  });

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.2, color: '#c9bba6', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  dust.burst(W.fell, [st.steps[WOMAN_STEP].x - 0.8, st.steps[WOMAN_STEP].y - 0.2, 0.1], { count: 6, size: 0.4, color: '#c9bba6', life: 0.9, spread: 0.5, opacity: 0.35, seed: 3 });
  const stars = glint([{ at: [-110, 33.9, 12.8], size: 2.4, t0: W.itself }, { at: [bx - 0.8, LAND + 4.66, 3.0], size: 0.6, t0: CUT.s3 + 0.5 }]);
  g.add(stars.g);

  // ---- cameras ----
  // a point in the ferry's own space -> place space at time t (the ferry steams along +x, turned 0.12)
  const ferryAt = ([x, y, z], t) => [FERRY[0] + FSPEED * (t - CUT.s2) + x * Math.cos(0.12) + z * Math.sin(0.12), FERRY[1] + y, FERRY[2] - x * Math.sin(0.12) + z * Math.cos(0.12)];
  const W29 = st.steps[WOMAN_STEP];
  // flight 2 is one push along a line: the camera starts far out on the water behind the ferry, the Manhattan tower and
  // the span dead ahead beyond it, and slides in over the water to the bow, where the passengers look back at the bridge
  const T2 = [CUT.s2, W.opened + 0.2, W.many - 0.5, CUT.s3];
  const TOWER = [-110, 12, 0];
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const shots = [
    { name: 'manhattan: May 1883, the longest suspension bridge, the ferry passengers do not trust it', from: CUT.s2, to: CUT.s3, in: 'cut', mood: S2, shadow: 60, hazeD: 0.0028,
      T: T2,
      pos: [ferryAt([71, 12, 35.5], CUT.s2), ferryAt([48, 8, 24], T2[1]), ferryAt([19.5, 3.6, 10.2], T2[2]), ferryAt([17, 3.2, 8.4], CUT.s3)],
      look: [TOWER, mix3(TOWER, ferryAt([7.6, 2.4, 0.7], T2[1]), 0.9), ferryAt([7.6, 2.4, 0.7], T2[2]), ferryAt([7.8, 2.2, 0.8], CUT.s3)],
      fov: [36, 36, 36, 35], focus: [190, 125, 13.5, 11], K: [20, 25, 70, 80], band: 0.04 },
    { name: 'manhattan: the stairs, a woman falls, the scream, the crush; the bridge was fine', from: CUT.s3, to: CUT.s4, in: 'cut', mood: S3, shadow: 26, hazeD: 0.004,
      T: [CUT.s3, W.packed, W.fell - 0.15, W.falling - 0.2, W.crush + 0.2, W.died - 0.1, W.itself + 0.1, W.fear + 0.1, CUT.s4],
      pos: [[-286, -8.6, 9], [-279, -4.2, 6.0], [-271, -4.2, 3.6], [-271.4, -3.6, 4.2], [-277, -2.2, 7.6], [-274, 0.3, 7.4], [-266, 3.0, 5.6], [-253.5, 2.6, 1.9], [-253.0, 2.5, 1.7]],
      look: [[-262, -5.4, 0], [-262, -5.0, 0], [W29.x - 0.3, W29.y + 0.2, 0.1], [W29.x + 0.5, W29.y + 0.8, 0.2], [-263.5, -5.6, 0], [-258, -3, 0.2], [-246, 2.2, 0.3], [-241, 3.6, 0.1], [-241, 3.6, 0.1]],
      fov: [36, 35, 34, 34, 36, 36, 36, 34, 33], focus: [24, 18, 7.0, 7.4, 15, 15, 22, 12.5, 12.0], K: [60, 70, 80, 80, 70, 60, 30, 75, 80], band: 0.04 },
  ];
  const labels = [
    ['MAY 1883', { at: [-110, 40, 0], from: W.may1883, to: W.opened + 0.2, size: 0.07, rim: '#ffd27a' }],
    ['LONGEST IN THE WORLD', { at: [-76, 22, 0], from: W.longest, to: W.world + 0.3, size: 0.05, rim: '#ffd27a', icon: 'tri' }],
    ['MAY 30, 1883', { at: [-258, 1.2, 0], from: W.sixDays, to: W.packed, size: 0.065, rim: '#ffd27a' }],
    ["IT'S FALLING!", { at: [sc.x + 0.2, sc.y + 2.35, 0.2], from: W.screamed + 0.25, to: W.crush - 0.1, size: 0.06, rim: '#ff6b5a', icon: 'x' }],
    ['12 DIED', { at: [-258, 1.2, 2.0], from: W.twelve, to: W.itself - 0.15, size: 0.065, rim: '#b9c2d6' }],
    ['THE BRIDGE: FINE', { at: [-112, 36, -7], from: W.itself, to: W.fear - 0.1, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const f2 = t < CUT.s3, f3 = !f2;
      ferry.g.visible = f2;
      st.g.visible = true;
      for (const r of crowd) if (!ups.includes(r)) r.actor.g.visible = f3;
      woman.actor.g.visible = screamer.actor.g.visible = fa.actor.g.visible = fb.actor.g.visible = f3;
      farG.visible = f3;
      // the ferry steams slowly upstream under the bridge
      ferry.g.position.x = FERRY[0] + FSPEED * (t - CUT.s2);
      for (const f of timed) f(t);
      set.update(t);
      fsmoke.update(t);
      dust.update(t);
      stars.update(t);
      cast.update(t);
      pcast.update(t);
    },
  };
}
