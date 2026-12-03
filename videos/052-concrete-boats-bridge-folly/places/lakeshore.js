// 052 place: the LAKESHORE, 1921 (the hook, CUT.s1, and the loop, CUT.back to the end).
// Homer Hadley kneels at the end of a low stone landing that runs out into Lake Washington, his right hand on the
// hatch of a grey concrete model boat floating beside it. Behind him: the calm lake, a wooden jetty with a rowing boat,
// Mercer Island and the far shore.
//   near   the model boat on the water (the camera is low over the lake)
//   middle Hadley kneeling, three-quarter to the camera
//   far    the lake, the jetty, the island, the far shore's forest
// The closing shot (loopBack) flies into the opening pose; the place plays at t - LENGTH there, so the boat bobs and the
// water moves exactly as just before frame 0.
// Space: the water at y = 0; the landing's top at y = 0.1, from z = +14 (the shore) out to z = -2.2.
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex, pebbles, tufts, forestHill, tree, crate } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { HADLEY, modelBoat } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
// a clear morning: the golden low sun, a blue sky for the lake to mirror
const SUN = { ...sunAt(MOOD.GOLDEN, 70, 22), top: '#6f92c6', hor: '#d6d2d2', gnd: '#a9b4bc', haze: '#b4b8c4', sat: 1.1 };
const TOP = 0.1; // the landing's top
const BOAT = [1.62, -0.1, -1.05], BOAT_YAW = 0.35; // the model boat: its bottom 0.1 under water, its length along the landing

export function stoneTex(seed = 2, base = '#9a948a') {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5e5852'; c.fillRect(0, 0, w, h);
    const rows = 8;
    for (let j = 0; j < rows; j++) {
      let x = -r() * 60;
      while (x < w) {
        const bw = 50 + r() * 60, y = (j * h) / rows, col = new THREE.Color(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.12);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 2, y + 2, bw - 4, h / rows - 4);
        c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 2, y + 2, bw - 4, 4);
        x += bw;
      }
    }
  }, { repeat: [1, 1] });
}

export function buildLakeshore() {
  const g = new THREE.Group(), timed = [];
  const END = CUT.end;

  // ---- the lake ----
  const sea = makeSea({ size: 1400, color: '#24707e', swell: 90, ripple: 8, chop: 0.14, patches: 0.04, rough: 0.28 });
  sea.mat.clearcoat = 0.35; sea.mat.envMapIntensity = 0.6; // (a calm lake seen low: less sky glare, more of its own blue)
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  // the shore behind the camera (land at z > 14) and a gravel beach
  g.add(M(new THREE.PlaneGeometry(400, 200), matte('#7d8a54', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.12, 114], cast: false }));

  // ---- the stone landing ----
  const st = stoneTex(2); st.repeat.set(2, 6);
  g.add(M(new THREE.BoxGeometry(2.4, 1.2, 16.2), new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), { at: [0, TOP - 0.6, 5.9] }));
  g.add(M(new THREE.BoxGeometry(2.42, 0.12, 16.22), matte('#3f5a3a', 0.9), { at: [0, 0.01, 5.9], cast: false })); // weed at the water line
  g.add(pebbles([-1.1, -2.0, 1.1, 6], 160, 7, ['#8a8478', '#7a7468', '#9a9488', '#6a645c']));
  // an iron mooring ring and a bollard at the landing's end
  g.add(M(cyl(0.12, 0.35, 12), iron(0.4), { at: [-0.8, TOP + 0.175, -1.8] }), M(cyl(0.16, 0.06, 12), iron(0.4), { at: [-0.8, TOP + 0.36, -1.8] }));
  g.add(M(new THREE.TorusGeometry(0.12, 0.022, 8, 18), iron(0.4), { at: [1.21, TOP - 0.12, 0.4], rot: [0, Math.PI / 2, 0] }));
  // Hadley's things on the landing: a leather tool bag, rolled plans tied with string, a lantern, a bucket, a crate
  const bag = G(M(rbox(0.42, 0.24, 0.2, 0.06), paint('#6a3a22', { roughness: 0.5 }), { at: [0, 0.12, 0] }), M(new THREE.TorusGeometry(0.12, 0.015, 6, 16, Math.PI), matte('#4a2a18', 0.6), { at: [0, 0.24, 0] }), M(rbox(0.06, 0.04, 0.04, 0.01), paint('#d9a640'), { at: [0, 0.2, 0.105] }));
  g.add(at(bag, -0.55, TOP, -0.4, 0.4));
  const plans = G(M(cyl(0.045, 0.7, 14).rotateZ(Math.PI / 2), matte('#e9e1cc', 0.8), { at: [0, 0.045, 0] }), M(cyl(0.047, 0.012, 14).rotateZ(Math.PI / 2), matte('#8a3a2a'), { at: [0.12, 0.045, 0] }), M(cyl(0.047, 0.012, 14).rotateZ(Math.PI / 2), matte('#8a3a2a'), { at: [-0.15, 0.045, 0] }));
  g.add(at(plans, -0.35, TOP, 0.35, 0.3));
  const lantern = G(M(cyl(0.07, 0.04, 12), iron(0.4), { at: [0, 0.02, 0] }), M(cyl(0.06, 0.16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffe9b8', roughness: 0.05, transparent: true, opacity: 0.6, emissive: '#ffb04a', emissiveIntensity: 0.5 }), { at: [0, 0.12, 0] }), M(new THREE.ConeGeometry(0.08, 0.07, 12), iron(0.4), { at: [0, 0.235, 0] }), M(new THREE.TorusGeometry(0.04, 0.006, 6, 12), iron(0.4), { at: [0, 0.29, 0] }));
  g.add(at(lantern, -0.85, TOP, 0.9));
  const bucket = G(M(cyl(0.13, 0.24, 16, 0.1), steel(0.35), { at: [0, 0.12, 0] }), M(new THREE.TorusGeometry(0.13, 0.008, 6, 16, Math.PI), steel(0.3), { at: [0, 0.24, 0], rot: [0, 0, 0] }));
  g.add(at(bucket, 0.6, TOP, 1.4));
  g.add(at(crate(0.5, 4), -0.6, TOP, 2.2, 0.3));

  // ---- the wooden jetty to the left, a rowing boat tied to it ----
  const jx = -6.5, plank = mapped(plankTex('#8a6a48', 11, 10, [1, 8]), 0.8);
  g.add(M(rbox(1.8, 0.1, 18, 0.02), plank, { at: [jx, 0.75, 4] }));
  for (let z = -5; z <= 12; z += 2.2) for (const s of [-1, 1]) g.add(M(cyl(0.1, 2.4, 10), matte('#5a4434', 0.9), { at: [jx + s * 0.85, 0.0, z] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.08, 0.08, 18, 0.01), matte('#6a503a', 0.85), { at: [jx + s * 0.85, 1.25, 4] }));
  const row = G(M(rbox(3.4, 0.45, 1.1, 0.2), paint('#2f6a8a', { roughness: 0.35 }), { at: [0, 0.12, 0] }), M(rbox(3.2, 0.06, 0.95, 0.03), mapped(plankTex('#c9a874', 7, 5), 0.7), { at: [0, 0.31, 0] }), M(rbox(0.25, 0.05, 0.95, 0.02), mapped(plankTex('#b08a58', 8, 2), 0.7), { at: [0.2, 0.42, 0] }), M(new THREE.BoxGeometry(3.42, 0.06, 1.12), paint('#e9e1cf'), { at: [0, 0.32, 0] }));
  for (const s of [-1, 1]) row.add(M(cyl(0.025, 2.6, 6).rotateZ(Math.PI / 2 - 0.25), matte('#b88a52', 0.7), { at: [0.2, 0.5, s * 0.6], rot: [s * 0.25, 0, 0] }));
  row.userData.floats = true;
  g.add(row);
  const rope = M(cyl(0.012, 1.4, 4).rotateZ(1.1), matte('#c9b48a', 0.8), { at: [jx + 1.6, 0.6, -1.2] });
  rope.userData.floats = true; // (a mooring line from the jetty to the boat)
  g.add(rope);
  timed.push((t) => { const b = bob(t, 4, 0.8); row.position.set(jx + 2.4, b.y - 0.05, -1.4); row.rotation.set(b.roll, 1.45, b.pitch); });
  // reeds round the landing's root and along the shore
  const reed = new THREE.MeshStandardMaterial({ color: '#7a8a4a', roughness: 0.9 }), rr = rng(5);
  for (let i = 0; i < 70; i++) {
    const x = (rr() < 0.5 ? -1 : 1) * (1.6 + rr() * 6), z = 9 + rr() * 5, h = 0.8 + rr() * 0.9;
    g.add(M(cyl(0.012, h, 4, 0.02), reed, { at: [x, h / 2 - 0.1, z], rot: [(rr() - 0.5) * 0.3, 0, (rr() - 0.5) * 0.3], cast: false }));
  }
  g.add(tufts([-12, 13.5, 12, 20], 700, 3));
  for (const [x, z, h, s] of [[-9, 17, 8, 2], [5, 19, 9, 3], [11, 16, 7, 4], [-15, 21, 10, 5]]) g.add(at(tree(h, s), x, 0.1, z));

  // ---- far: Mercer Island and the far shore, a sailing boat ----
  g.add(at(forestHill({ w: 200, h: 16, d: 60, trees: 3000, seed: 3, size: 1.1 }), -100, -3, -175));
  g.add(at(forestHill({ w: 600, h: 34, d: 80, trees: 5000, seed: 8, size: 1.4, base: '#3a5a3a' }), 60, -5, -260));
  const sail = G(M(rbox(3, 0.6, 1, 0.2), paint('#e9e1cf'), { at: [0, 0.2, 0] }), M(cyl(0.05, 5, 6), matte('#6a503a'), { at: [0, 2.8, 0] }), M(new THREE.ConeGeometry(1.4, 4.2, 3), matte('#f4efe4', 0.7), { at: [0.6, 2.9, 0], scale: [1, 1, 0.08] }));
  g.add(sail);
  timed.push((t) => { const b = bob(t, 11, 0.8); sail.position.set(-30 + t * 0.3, b.y, -95); sail.rotation.set(b.roll, 0.2, b.pitch); });

  // ---- the model boat, bobbing ----
  const boat = modelBoat({ L: 1.0, Wd: 0.46, H: 0.32, number: '7' });
  boat.userData.floats = true;
  g.add(boat);
  const boatAt = (t) => { const b = bob(t, 2, 0.3); return { y: BOAT[1] + b.y, roll: b.roll * 0.6, pitch: b.pitch * 0.6 }; };
  const hatch = (t) => {
    const b = boatAt(t), [hx, hy] = boat.userData.hatch;
    // (the hatch's place in the landing's space: the boat turned by BOAT_YAW about y)
    return [BOAT[0] + Math.cos(BOAT_YAW) * hx, b.y + hy + 0.01, BOAT[2] - Math.sin(BOAT_YAW) * hx];
  };
  timed.push((t) => { const b = boatAt(t); boat.position.set(BOAT[0], b.y, BOAT[2]); boat.rotation.set(b.roll, BOAT_YAW, b.pitch); });
  // rings on the water round the boat as it bobs (two slow expanding circles, on a loop of 2.4 s)
  const ringM = new THREE.MeshBasicMaterial({ color: '#e8f0f0', transparent: true, opacity: 0.5, depthWrite: false });
  const rings = [0, 1].map(() => { const m = M(new THREE.RingGeometry(0.95, 1.0, 48), ringM.clone(), { rot: [-Math.PI / 2, 0, 0], cast: false }); m.userData.floats = true; g.add(m); return m; });
  timed.push((t) => rings.forEach((m, k) => { const u = (((t / 2.4 + k * 0.5) % 1) + 1) % 1; m.position.set(BOAT[0], 0.012 + k * 0.001, BOAT[2]); m.scale.setScalar(0.55 + u * 0.9); m.material.opacity = 0.45 * (1 - u); }));

  // ---- Hadley, kneeling at the edge, his right hand on the hatch ----
  const cast = makeCast(g, { ground: () => TOP + 0.08 }); // (2 cm up: the kneeling shin stays on the stone)
  const H = [0.95, TOP, -1.2];
  const had = cast.add('hadley', makeStickman(HADLEY), { at: H, yaw: 1.05, face: 'calm' });
  had.at(-12).kneel({ at: H, yaw: 1.05 });
  had.at(-11).reach(hatch, { hand: 'R' });
  // he looks up at us from his boat (the same pose at both ends of the loop), smug on "concrete boats"
  had.at(-11).lookAt([4.2, 1.05, 2.3], { dur: 12 }).face('calm');
  had.at(W.boats - 0.3).face('smug');

  // ---- the flight ----
  const open = { name: 'lakeshore: Hadley sets his concrete boat on the lake', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 6, pace: 'push',
    T: [CUT.s1, W.boats, CUT.s2],
    pos: [[4.6, 1.05, 2.7], [3.85, 0.95, 1.95], [3.7, 0.93, 1.8]],
    look: [[0.95, 0.78, -1.3], [0.98, 0.74, -1.3], [0.98, 0.74, -1.3]],
    fov: [36, 36, 36], focusOn: [1.1, 0.7, -1.15], K: 30, band: 0.06, hazeD: 0.0045 };
  const shots = [open, loopBack(open, CUT.back, END - 1 / 30, { lead: 0.6, name: 'loop: back to the lakeshore, frame 0' })];

  return {
    g, cast, shots, labels: [],
    update(gt) {
      const t = gt >= CUT.back ? gt - END : gt; // the loop shot shows this place just before frame 0
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
