// 014 place: the REVEAL, a dark showroom. Two flights, the second one five years earlier in the story (1878):
//   flight 6 (CUT.s6)  a glowing model of the bridge with a toy elephant on its deck: the load runs up into the four
//                      main cables and down the towers; then the cut end of one giant cable, packed with wires; then a
//                      stack of six blocks beside it: one is what was needed, six is what was built
//   flight 7 (CUT.s7)  1878: a supplier rolls in a reel of bad wire and is caught; red wires show in the cable's end;
//                      a ring of 150 new wires clicks in round every cable
// Local space: the model lies along x at the origin; the cable section's cut face is at x = 9, facing +x.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, steel, glow, canvasTex, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { sparks, glint } from '@kit/toy/fx.js';
import { makeElephant } from '@kit/toy/animals.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { makeBrooklynBridge, TX, TD, TOP, WATER, ZI, ZO } from '../bridge.js';
import { HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const STAGE = {
  sunDir: dir(40, 50), sun: '#e2eaff', sunI: 3.0,
  top: '#0e1838', hor: '#33498e', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.35,
  haze: '#0d1430', hazeD: 0.01, charTint: '#eef2ff', charShadow: [0.66, 0.68, 0.84],
  bloom: 0.95, exposure: 1.32, sat: 1.1,
};
const MS = 0.022, MY = 1.42;              // the model's scale and the height of its deck
const FACE = [9, 1.6, 0], R = 1.2;        // the cable section's cut face
const BLOCKS = [11.2, 0, 1.6];            // the stack of six, in the cable assembly's own space (below)
// The cable assembly (cut cable end, cradles, ring of new wires, six blocks) is turned half a round (group `sg`) so its
// cut face looks back toward -x: the camera pushes along +x over the x-ray model and on to the cable end, which stands
// in the same line of the lens (flight 6 used to truck 9 m sideways from the model to the cable). sw: a point of the
// assembly's own space -> the place's space.
const SA = 22;
const sw = ([x, y, z]) => [SA - x, y, -z];
const TAB = [12.6, 0, -3.4];              // the 1878 tableau, in the tableau group's own space (below)
// The tableau group is turned a quarter so that its +z (where the supplier walks, facing us) is the room's -x (toward the camera): the
// supplier, the inspector and the reel stand on the same line as the cut cable end, and one push down that line finds
// them and then the cable (flight 7 used to swing 90 degrees from one to the other).
const TG = [4.1, -12.1];                  // the group's place so that TAB lands at (7.5, 0, 0.5)
const tw = ([x, y, z]) => [TG[0] - z, y, TG[1] + x];   // a point of the group's space in the place's space
const T_BLOCK1 = W.designer + 0.25, T_SIX = W.six - 0.05;
const T_BAD = W.bad - 0.05, T_RING = [W.added - 0.05, W.every + 0.1];

// the cut end of a main cable: 19 strands, each a hex pack of steel wires (about 5,300 in all)
function cableSection() {
  const g = new THREE.Group();
  const rs = R / 5.02, rw = 0.0137;
  const strands = [[0, 0]];
  for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6; strands.push([2 * rs * Math.cos(a), 2 * rs * Math.sin(a)]); }
  for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12 + (k % 2 ? 0 : 0); const d = k % 2 ? 2 * rs * Math.sqrt(3) : 4 * rs; const aa = k % 2 ? (k * TAU) / 12 : (k * TAU) / 12; strands.push([d * Math.cos(aa), d * Math.sin(aa)]); }
  const wires = [];
  strands.forEach(([cy, cz], si) => {
    const dx = 2 * rw, dy = dx * Math.sqrt(3) / 2;
    for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
      const y = j * dy, z = i * dx + (j % 2 ? rw : 0);
      if (Math.hypot(y, z) > rs - rw * 1.1) continue;
      wires.push([cy + y, cz + z, si]);
    }
  });
  const LEN = 5;
  const geo = cyl(rw * 0.92, LEN, 6);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, metalness: 0.85, emissive: '#2a3240', emissiveIntensity: 0.35 });
  const im = new THREE.InstancedMesh(geo, mat, wires.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color('#d9e2ea');
  wires.forEach(([y, z], i) => { im.setMatrixAt(i, m4.makeTranslation(-LEN / 2, y, z)); im.setColorAt(i, col); });
  im.castShadow = false;
  g.add(im);
  // the wrapping, the strand gaps (dark), a cable band
  g.add(M(new THREE.CylinderGeometry(R + 0.035, R + 0.035, LEN - 0.12, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: '#8f989e', roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide }), { at: [-LEN / 2 - 0.06, 0, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(new THREE.CircleGeometry(R + 0.02, 64), matte('#0a0c14', 0.9), { at: [-0.01, 0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const [cy, cz] of strands) g.add(M(new THREE.TorusGeometry(rs - 0.004, 0.006, 6, 40), matte('#1a1d28', 0.7), { at: [0.002, cy, cz], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.5, 48, 1, true), brass(0.25), { at: [-1.6, 0, 0], rot: [0, 0, Math.PI / 2] }));
  for (let k = 0; k < 2; k++) g.add(M(rbox(0.5, 0.18, 0.3, 0.04), brass(0.25), { at: [-1.6, (R + 0.15) * (k ? 1 : -1), 0] }));
  return { g, im, wires, strands, rs, rw, col };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels; a far dark wall
  g.add(M(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18224a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [60, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [10, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 40), matte('#0b1024', 1), { at: [10, 20, -16], cast: false }));

  // ================= the model =================
  // a long plinth with a brass edge, a glassy blue "river" on top
  g.add(M(rbox(10.4, 1.05, 2.6, 0.08), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.525, 0] }));
  g.add(M(new THREE.BoxGeometry(10.5, 0.05, 2.7), brass(0.2), { at: [0, 1.07, 0] }));
  g.add(M(new THREE.PlaneGeometry(5.2, 2.5), new THREE.MeshPhysicalMaterial({ color: '#1f4a7a', roughness: 0.1, clearcoat: 1, emissive: '#0c2a4a', emissiveIntensity: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 1.1, 0], cast: false }));
  const plaque = M(new THREE.PlaneGeometry(2.2, 0.34), mapped(signTex(['BROOKLYN BRIDGE 1883'], { w: 1024, h: 158, bg: '#141a33', fg: '#f6c35a', border: '#f6c35a', font: HEAVY }), 0.4), { at: [1.5, 0.6, 1.31], cast: false });
  g.add(plaque);
  const model = makeBrooklynBridge({ seed: 6, flags: false });
  model.g.scale.setScalar(MS);
  model.g.position.set(0, MY, 0);
  g.add(model.g);
  const body = xrayMat('#59d8ff', { gain: 0.85, fill: 0.05 }), wiresMat = glow('#4fb8e8', 1.6);
  const cableMats = model.cables.map(() => glow('#ffd27a', 1.2));
  model.g.traverse((o) => {
    if (o.isInstancedMesh) { o.material = wiresMat; o.castShadow = false; return; }
    if (!o.isMesh) return;
    const ci = model.cables.indexOf(o);
    o.material = ci >= 0 ? cableMats[ci] : body;
    o.castShadow = false;
  });
  // the toy load: an elephant standing on the middle of the deck
  const toy = makeElephant({ size: 0.3, seed: 4, blanket: '#b8323a', cap: true });
  toy.g.position.set(0, MY + 0.01, 0);
  toy.g.rotation.y = Math.PI / 2 - 0.4;
  g.add(toy.g);
  // the load running from the deck up into the cables, along them to the towers and down to the river bed
  const paths = [];
  for (const z of [-ZO, -ZI, ZI, ZO]) for (const s of [-1, 1]) {
    const pts = [[0, 0, z]];
    for (let k = 0; k <= 16; k++) { const x = s * (k / 16) * (TX - TD - 1); pts.push([x, model.cableY(x, z), z]); }
    pts.push([s * TX, TOP - 1, z], [s * TX, WATER + 2, z]);
    paths.push(new THREE.CatmullRomCurve3(pts.map(([x, y, zz]) => new THREE.Vector3(x * MS, MY + y * MS, zz * MS)), false, 'catmullrom', 0.1));
  }
  const NP = 4, pulseGeo = new THREE.SphereGeometry(0.045, 12, 8), pulseMat = glow('#fff1c2', 4);
  const pulses = new THREE.InstancedMesh(pulseGeo, pulseMat, paths.length * NP);
  pulses.frustumCulled = false;
  g.add(pulses);
  const LOAD0 = W.hangs - 0.1, _m = new THREE.Matrix4(), _v = new THREE.Vector3();
  timed.push((t) => {
    // the four cables light up one after another on "four", and glow while the load runs
    cableMats.forEach((m, i) => { const k = smooth((t - (W.four - 0.1 + i * 0.16)) / 0.25); m.color.set('#ffd27a').multiplyScalar(0.9 + 2.2 * k * (1 + 0.15 * Math.sin(t * 6 + i))); });
    let n = 0;
    paths.forEach((p, i) => {
      for (let k = 0; k < NP; k++) {
        const u = (t - LOAD0) / 1.7 - k / NP;
        if (u < 0 || t < LOAD0) { _m.makeScale(0, 0, 0); pulses.setMatrixAt(n++, _m); continue; }
        p.getPointAt(u - Math.floor(u), _v);
        const s = 0.6 + 0.4 * Math.sin(Math.PI * (u - Math.floor(u)));
        pulses.setMatrixAt(n++, _m.makeScale(s, s, s).setPosition(_v));
      }
    });
    pulses.instanceMatrix.needsUpdate = true;
    toy.pose({ walk: 0, t, trunk: t > W.hangs && t < W.hangs + 1.2 ? Math.sin(Math.PI * (t - W.hangs) / 1.2) : 0 });
  });

  // ================= the cable section =================
  const sec = cableSection();
  const sg = new THREE.Group();
  sg.position.set(SA, 0, 0);
  sg.rotation.y = Math.PI;
  g.add(sg);
  sec.g.position.set(...FACE);
  sg.add(sec.g);
  // a cradle under it
  for (const x of [5.4, 7.6]) sg.add(M(rbox(0.5, 0.5, 2.0, 0.05), paint('#22346a', { roughness: 0.25 }), { at: [x, 0.25, 0] }), M(new THREE.TorusGeometry(R + 0.06, 0.08, 8, 32, Math.PI), brass(0.2), { at: [x, FACE[1], 0], rot: [0, Math.PI / 2, Math.PI] }));
  // bad wires: about 140 wires in four strands, which turn red; the ring of 150 new wires round the outside
  const r = rng(77), bad = [];
  sec.wires.forEach((w, i) => { if ([3, 8, 11, 16].includes(w[2]) && r() < 0.13) bad.push(i); });
  const RING = 150, ringGeo = cyl(sec.rw * 1.3, 0.4, 8);
  ringGeo.rotateZ(Math.PI / 2);
  const ring = new THREE.InstancedMesh(ringGeo, glow('#fff0b8', 3.2), RING);
  ring.frustumCulled = false;
  ring.position.set(...FACE);
  sg.add(ring);
  const red = new THREE.Color('#ff3a2a'), _c = new THREE.Color();
  timed.push((t) => {
    const k = smooth((t - T_BAD) / 0.5);
    for (let j = 0; j < bad.length; j++) {
      const kk = smooth((t - T_BAD - (j % 12) * 0.03) / 0.4);
      sec.im.setColorAt(bad[j], _c.copy(sec.col).lerp(red, kk));
    }
    sec.im.instanceColor.needsUpdate = true;
    sec.im.material.emissiveIntensity = 0.35;
    for (let i = 0; i < RING; i++) {
      const a = (i / RING) * TAU, ti = T_RING[0] + (i / RING) * (T_RING[1] - T_RING[0]), s = back((t - ti) / 0.18);
      _m.makeScale(s, s, s).setPosition(-0.2 + 0.18 * (1 - Math.min(1, Math.max(0, (t - ti) / 0.18))), Math.cos(a) * (R + 0.075), Math.sin(a) * (R + 0.075));
      ring.setMatrixAt(i, s > 0 ? _m : _m.makeScale(0, 0, 0));
    }
    ring.instanceMatrix.needsUpdate = true;
    void k;
  });

  // ================= six blocks: what was needed, what was built =================
  const blocks = [];
  for (let i = 0; i < 6; i++) {
    const b = M(rbox(0.62, 0.3, 0.62, 0.05), i === 0 ? paint('#59d8ff', { roughness: 0.2 }) : paint('#ffd27a', { roughness: 0.2 }), {});
    b.position.set(BLOCKS[0], 0.17 + i * 0.32, BLOCKS[2]);
    sg.add(b);
    blocks.push(b);
  }
  sg.add(M(cyl(0.5, 0.04, 32), brass(0.2), { at: [BLOCKS[0], 0.02, BLOCKS[2]] }));
  timed.push((t) => blocks.forEach((b, i) => { const t0 = i === 0 ? T_BLOCK1 : T_SIX + (i - 1) * 0.12; const s = back((t - t0) / 0.2); b.visible = s > 0; b.scale.setScalar(Math.max(0.001, s)); b.position.y = 0.17 + i * 0.32 + 0.25 * (1 - Math.min(1, Math.max(0, (t - t0) / 0.2))); }));

  // ================= 1878: the supplier and the inspector =================
  const tg = new THREE.Group();
  tg.position.set(TG[0], 0, TG[1]);
  tg.rotation.y = -Math.PI / 2;
  g.add(tg);
  const cast = makeCast(tg);
  const reel = new THREE.Group();
  const coil = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#7a4a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,16,16,0.5)'; for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, h); c.stroke(); } }, { repeat: [4, 1] });
  reel.add(M(cyl(0.42, 0.62, 28), mapped(coil, 0.5), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) reel.add(M(cyl(0.62, 0.05, 28), paint('#8a5a34', { roughness: 0.5 }), { at: [0, 0, s * 0.33], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.08, 0.06, 12), steel(0.3), { at: [0, 0, s * 0.37], rot: [Math.PI / 2, 0, 0] }));
  const tag = M(new THREE.PlaneGeometry(0.42, 0.22), mapped(signTex(['WIRE'], { w: 256, h: 134, bg: '#efe6cf', font: HEAVY }), 0.6), { at: [0, 0, 0.365], cast: false });
  reel.add(tag);
  const reelG = new THREE.Group(), reelRot = new THREE.Group();
  reelRot.rotation.y = Math.PI / 2; // its axle across the way it rolls (+z)
  tg.add(reelG);
  reelG.add(reelRot);
  reelRot.add(reel);
  reel.scale.setScalar(0.75);
  const sup = cast.add('supplier', makeStickman({ costume: { kind: 'suit', jacket: '#6b4a2e', tie: '#c9a24a' }, hat: 'fedora', hatOpt: { color: '#3a3430' }, moustache: true, hairColor: '#22201e' }), { at: [TAB[0], 0, TAB[2] - 2.0], yaw: 0, face: 'smug' });
  const ins = cast.add('inspector', makeStickman({ costume: { kind: 'labcoat' }, hat: 'cap', hatOpt: { color: '#3d4a66', band: '#2a2a30' }, glasses: true, hairColor: '#8a5a2e' }), { at: [TAB[0] - 2.7, 0, TAB[2] - 1.5], yaw: 0.7, face: 'calm' });
  sup.at(CUT.s7 - 0.3).walkTo([TAB[0], 0, TAB[2]], { speed: 0.9, yaw: -0.25 });
  sup.at(CUT.s7 - 0.3).reach(() => { const p = reelG.position; return [p.x, 0.9, p.z]; }, { hand: 'R', dur: 1.5 });
  ins.at(CUT.s7).lookAt(() => reelG.position.toArray(), { dur: 1.0 });
  ins.at(W.caught - 0.3).point(sup, { hand: 'L', hold: 1.6 }).lookAt(sup, { dur: 2 }).face('stern');
  ins.at(W.caught - 0.2).says(1.0);
  ins.at(W.caught + 0.6).shakeHead(3);
  sup.at(W.caught - 0.05).flinch(1.3);
  sup.at(W.caught + 0.4).lookAt(ins, { dur: 2 }).face('worried');
  timed.push((t) => {
    // the reel rolls ahead of the supplier until he stops
    const p = sup.rootAt(t);
    reelG.position.set(p.x + 0.9, 0.46, p.z + 0.55);   // beside him, so he stays in view
    reel.rotation.z = (p.z - (TAB[2] - 2.0)) / 0.46;
  });

  const stars = glint([{ at: sw([FACE[0] + 0.05, FACE[1] + R + 0.08, 0.3]), size: 0.5, t0: W.every - 0.3 }, { at: [0.0, MY + 0.75, 0.1], size: 0.5, t0: W.four }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- cameras ----
  const FW = sw([FACE[0], FACE[1], 0.05]);   // the cut face in the place's space: (13, 1.6, 0.05), looking back along -x
  const shots = [
    // flight 6 is one push along +x: over the x-ray model (aim on its deck), on over the end of the model to the cut end of
    // the cable, then a pull back along the same line to take in the cut face and the six blocks together
    { name: 'reveal: four main cables, 5,000+ wires each, about six times as strong', from: CUT.s6, to: CUT.s7, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s6, W.four + 0.3, W.bundle + 0.2, W.fiveThousand + 0.3, W.designer - 0.4, W.six + 0.05, W.needed, CUT.s7],
      pos: [[-4.0, 3.2, 0.6], [-3.4, 3.0, 0.5], [4.8, 3.2, 0.8], [8.7, 2.4, 0.9], [6.2, 2.3, 0.4], [5.0, 2.2, 0.2], [4.8, 2.2, 0.2], [4.6, 2.2, 0.2]],
      look: [[0.2, 1.55, -0.1], [0.2, 1.6, -0.1], [10.0, 1.8, 0.0], FW, [12.0, 1.45, -0.6], [11.6, 1.2, -1.1], [11.6, 1.2, -1.1], [11.6, 1.2, -1.1]],
      fov: [36, 35, 36, 34, 42, 44, 44, 44], focus: [4.6, 3.8, 5.4, 4.4, 6.4, 7.1, 7.3, 7.5], K: 55, band: 0.06 },
    { name: 'reveal: 1878, a supplier is caught slipping in bad wire; 150 wires added to every cable', from: CUT.s7, to: CUT.s8, in: 'cut', mood: STAGE, shadow: 12, hazeD: 0.01,
      // one push down the room's +x line: the supplier and inspector (7.5, 0.5) first, the cut cable end (13, 0) behind them
      T: [CUT.s7, W.caught + 0.2, W.bad + 0.15, W.builders, W.hundredFifty + 0.6, CUT.s8],
      pos: [[2.4, 1.6, 3.6], [4.0, 1.7, 3.4], [7.8, 1.9, 3.0], [8.6, 2.0, 1.9], [9.0, 1.9, 1.1], [9.3, 1.85, 0.7]],
      look: [[7.5, 1.2, 0.0], [9.4, 1.4, -0.1], [FW[0], FW[1] - 0.1, 0.1], FW, [FW[0], FW[1], 0], [FW[0], FW[1], 0]],
      fov: [40, 42, 36, 36, 35, 34], focus: [6.2, 6.0, 5.2, 4.6, 4.2, 3.9], K: 60, band: 0.06 },
  ];
  const labels = [
    ['4 MAIN CABLES', { at: [-0.6, MY + 1.5, -0.4], from: W.four, to: W.bundle - 0.6, size: 0.06, rim: '#ffd27a' }],
    ['5,000+ STEEL WIRES', { at: sw([FACE[0], FACE[1] + R + 0.45, 0]), from: W.fiveThousand, to: W.designer - 0.4, size: 0.055 }],
    ['JOHN ROEBLING', { at: sw([BLOCKS[0], 2.6, BLOCKS[2] - 0.3]), from: W.designer, to: W.six - 0.1, size: 0.05, rim: '#ffd27a' }],
    ['NEEDED', { at: sw([BLOCKS[0] + 0.1, 0.17, BLOCKS[2] - 0.75]), from: T_BLOCK1 + 0.15, to: CUT.s7 - 0.05, size: 0.04, rim: '#59d8ff' }],
    ['ABOUT 6x', { at: sw([BLOCKS[0], 2.45, BLOCKS[2] - 0.2]), from: W.six, to: CUT.s7 - 0.05, size: 0.07, rim: '#ffd27a', icon: 'tri' }],
    ['1878', { at: tw([TAB[0] + 0.3, 3.3, TAB[2]]), from: CUT.s7 + 0.1, to: W.bad - 0.1, size: 0.065, rim: '#ffd27a' }],
    ['BAD WIRE', { at: (t) => { const p = sup.rootAt(t); return tw([p.x + 0.9, 1.25, p.z + 0.55]); }, from: W.supplier + 0.5, to: W.bad - 0.2, size: 0.05, rim: '#ff6b5a', icon: 'x' }],
    ['BAD WIRE', { at: sw([FACE[0], FACE[1] - 0.55, 0.3]), from: W.bad, to: W.builders, size: 0.05, rim: '#ff6b5a', icon: 'x' }],
    ['+150 WIRES', { at: sw([FACE[0], FACE[1] + R + 0.35, 0]), from: W.hundredFifty, to: CUT.s8 - 0.05, size: 0.06, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      sup.actor.g.visible = ins.actor.g.visible = reelG.visible = t >= CUT.s7;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
