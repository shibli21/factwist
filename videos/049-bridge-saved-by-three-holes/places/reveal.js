// 049 place: the REVEAL. A dark studio with a glossy model of the arch (1:8.3) on a plinth, in ONE flight (CUT.reveal):
//   "An arch stands when its weight is balanced"   glowing weight arrows come down on the two sides and the middle
//   "sides too heavy ... middle too light"          the side arrows grow fat and red, the middle one thin and blue
//   "pressed down, squeezed the top stones up"      the sides sink and squeeze inward; the crown stones rise and tip out
//   "The holes took weight out of the sides"        everything settles back; the stone plugs slide out of the six holes
//   "sides and middle balanced, the arch held"      the arrows even out, green; a glow runs round the ring
// The model is built at full size in a group scaled by S, so it shares the arch's numbers with the river (props.js).
import * as THREE from 'three';
import { paint, matte, mapped, brass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { xray } from '@kit/toy/labels.js';
import { ease, back } from '@kit/actor';
import { BW, HALF, END, RC, YC, RING, deck, intr, extr, HOLES, ALL_HOLES, slab, stoneTex, stoneMats, screenPin } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(55, 48), sun: '#fff0dc', sunI: 2.6,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.08, sat: 1.1,
};
const S = 0.12, PLINTH = 0.9;
const CROWN_Z = 3.6;
const sm = (a, b, t) => ease((t - a) / (b - a));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // dark glossy floor panels, a navy backdrop, warm spots over the plinth
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#1c2752', 1), { at: [-10, 15, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const z of [-2, 2]) { const pl = new THREE.PointLight('#ffe2b8', 16, 10, 2); pl.position.set(2.6, 3.8, z); g.add(pl); }
  const fill = new THREE.PointLight('#cfe0ff', 6, 9, 2); fill.position.set(4, 1.6, 0); g.add(fill);
  // the plinth, its brass trim and a name plate
  const PL = [1.8, PLINTH, 7.4];
  g.add(M(rbox(PL[0], PLINTH, PL[2], 0.06), paint('#22346a', { roughness: 0.2 }), { at: [0, PLINTH / 2, 0] }));
  g.add(M(rbox(PL[0] + 0.06, 0.05, PL[2] + 0.06, 0.02), brass(0.2), { at: [0, PLINTH, 0] }), M(rbox(PL[0] + 0.1, 0.06, PL[2] + 0.1, 0.02), brass(0.2), { at: [0, 0.03, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.0, 0.24), mapped(canvasTex(512, 120, (c, w, h) => { c.fillStyle = '#d9b25a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1c10'; c.font = 'bold 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PONTYPRIDD', w / 2, h / 2 + 2); }), 0.4, { metalness: 0.5 }), { at: [PL[0] / 2 + 0.005, PLINTH * 0.55, 0], rot: [0, Math.PI / 2, 0], cast: false }));

  // ---- the model, full size inside a scaled group; its base (the river bed) at y = -1 ----
  const model = new THREE.Group();
  model.scale.setScalar(S);
  model.position.set(0, PLINTH + S * 1.0 + 0.002, 0);
  g.add(model);
  const SM = stoneMats();
  const body = mapped(stoneTex(21, '#b9a688', { repeat: [0.25, 0.25] }), 0.55);
  // the river under the arch: glossy blue water, banks of grass
  model.add(M(new THREE.BoxGeometry(BW + 6, 1.0, 2 * HALF), paint('#4a9ac4', { roughness: 0.15 }), { at: [0, -0.5, 0] }));
  const low = new THREE.PointLight('#ffe8c8', 4, 6, 2); low.position.set(2.2, 1.2, 0); g.add(low);
  for (const s of [-1, 1]) model.add(M(new THREE.BoxGeometry(BW + 6, 4.0 + 1.0, END + 3 - HALF), paint('#5f8a48', { roughness: 0.5 }), { at: [0, 1.5, s * (HALF + (END + 3 - HALF) / 2)] }));
  // the static ends over the banks
  for (const s of [-1, 1]) {
    const o = [];
    for (let z = HALF; z <= END + 1e-6; z += 0.5) o.push([s * z, deck(z)]);
    o.push([s * END, 4.0], [s * HALF, 4.0], [s * HALF, 0.6]);
    model.add(M(slab(s < 0 ? o.reverse() : o), body));
  }
  // the ring: 24 voussoirs; the ones within CROWN_Z of the middle belong to the crown, the rest to their side
  const crownG = new THREE.Group(), sideG = [new THREE.Group(), new THREE.Group()];
  model.add(crownG, ...sideG);
  const N = 25, TH = Math.asin(HALF / RC);
  for (let i = 0; i < N; i++) {
    const a0 = -TH + (2 * TH * i) / N, a1 = -TH + (2 * TH * (i + 1)) / N, pts = [];
    for (let k = 0; k <= 6; k++) { const a = a0 + ((a1 - a0) * k) / 6; pts.push([(RC + 0.01) * Math.sin(a), YC + (RC + 0.01) * Math.cos(a)]); }
    for (let k = 6; k >= 0; k--) { const a = a0 + ((a1 - a0) * k) / 6; pts.push([(RC + RING - 0.08) * Math.sin(a), YC + (RC + RING - 0.08) * Math.cos(a)]); }
    const mid = (a0 + a1) / 2, z = RC * Math.sin(mid);
    const m = M(slab(pts, BW + 0.3), i === (N - 1) / 2 ? SM.key : i % 2 ? SM.voussA : SM.voussB);
    (Math.abs(z) < CROWN_Z ? crownG : sideG[z < 0 ? 0 : 1]).add(m);
  }
  // the fill above the ring: the crown's thin middle, and each side's heavy haunch (with the six holes cut through)
  const fillOut = (a, b, holes) => {
    const o = [];
    for (let z = a; z <= b + 1e-6; z += (b - a) / 40) o.push([z, deck(z)]);
    for (let z = b; z >= a - 1e-6; z -= (b - a) / 40) o.push([z, extr(z) - 0.06]);
    return slab(o, BW, holes);
  };
  crownG.add(M(fillOut(-CROWN_Z, CROWN_Z, []), body));
  sideG[0].add(M(fillOut(-HALF, -CROWN_Z, ALL_HOLES.filter((h) => h[0] < 0)), body));
  sideG[1].add(M(fillOut(CROWN_Z, HALF, ALL_HOLES.filter((h) => h[0] > 0)), body));
  // parapet copings follow each part
  const cope = (a, b) => { const o = []; for (let z = a; z <= b + 1e-6; z += (b - a) / 30) o.push([z, deck(z) + 0.9]); for (let z = b; z >= a - 1e-6; z -= (b - a) / 30) o.push([z, deck(z)]); return slab(o, 0.4); };
  for (const s of [-1, 1]) {
    crownG.add(M(cope(-CROWN_Z, CROWN_Z).translate(s * (BW / 2 - 0.2), 0, 0), SM.coping));
    sideG[0].add(M(cope(-HALF, -CROWN_Z).translate(s * (BW / 2 - 0.2), 0, 0), SM.coping));
    sideG[1].add(M(cope(CROWN_Z, HALF).translate(s * (BW / 2 - 0.2), 0, 0), SM.coping));
  }
  // the plugs that fill the holes until "the holes took weight out": stone cylinders that slide out toward us
  const plugs = ALL_HOLES.map(([z, y, r], i) => {
    const p = M(cyl(r - 0.02, BW + 0.04, 32).rotateZ(Math.PI / 2), body, {});
    p.userData.rest = [0, y, z];
    p.userData.k = i;
    sideG[z < 0 ? 0 : 1].add(p);
    return p;
  });
  // a glowing outline of the ring for "the arch held"
  const ringGlow = new THREE.Group();
  for (const m of [...crownG.children, ...sideG[0].children, ...sideG[1].children]) if (m.material === SM.voussA || m.material === SM.voussB || m.material === SM.key) { const c = m.clone(); ringGlow.add(c); }
  const gm = xray(ringGlow, '#8fffc0', { gain: 1.4, fill: 0.08 });
  ringGlow.scale.setScalar(1.002);
  model.add(ringGlow);

  // ---- the weight arrows (full-size units): down arrows over each side and over the middle ----
  const arrowMat = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.2), fog: false });
  const mkArrow = () => {
    const mat = arrowMat('#ffb03c'), a = new THREE.Group();
    const shaft = M(cyl(1, 1, 16), mat, { cast: false }); shaft.geometry.translate(0, 0.5, 0);
    const head = M(new THREE.ConeGeometry(1, 1, 20), mat, { cast: false });
    head.geometry.rotateX(Math.PI); head.geometry.translate(0, 0.5, 0); // the cone's tip at y = 0, pointing down
    a.add(shaft, head);
    a.userData = { mat, shaft, head };
    return a;
  };
  const setArrow = (a, { w, len, color, tip }) => {
    const { shaft, head, mat } = a.userData;
    shaft.scale.set(w * 0.45, len, w * 0.45); shaft.position.y = w * 1.6;
    head.scale.set(w, w * 1.6, w); head.position.y = 0;
    mat.color.copy(color).multiplyScalar(2.2);
    a.position.set(BW / 2 + 0.2, tip[1], tip[0]);
  };
  // (the side arrows over the inner haunches, so they stay in the frame: QA round 2)
  const arrows = [{ z: -11 }, { z: 0 }, { z: 11 }].map((o) => { const a = mkArrow(); model.add(a); return { ...o, a }; });
  // inward squeeze arrows at the haunches, and an up arrow over the crown while it rises
  const sq = [-1, 1].map((s) => { const a = mkArrow(); a.rotation.x = s * Math.PI / 2; model.add(a); return { s, a }; });
  const C = { amber: new THREE.Color('#ffb03c'), red: new THREE.Color('#ff4a3a'), blue: new THREE.Color('#5ab4ff'), green: new THREE.Color('#49d67c') };
  const col = new THREE.Color();
  const dust = puffs();
  g.add(dust.g);
  for (let k = 0; k < 4; k++) dust.burst(W.up - 0.3 + k * 0.08, [0.3, PLINTH + S * (1 + deck(0)), (k - 1.5) * 0.25], { count: 5, size: 0.12, color: ['#e8dcc4', '#c9b898'], life: 1.0, spread: 0.22, rise: 0.3, opacity: 0.7, seed: 500 + k });

  timed.push((t) => {
    // the arch's motion: sides sink and squeeze in, the crown rises and tips out; then back, before the holes open
    const press = sm(W.pressed - 0.25, W.down + 0.5, t) * (1 - sm(W.holes3 - 0.45, W.holes3 + 0.15, t));
    const lift = back((t - (W.squeezed2 - 0.1)) / 0.9) * (1 - sm(W.holes3 - 0.45, W.holes3 + 0.15, t));
    const outK = sm(W.up - 0.1, W.out3 + 0.3, t) * (1 - sm(W.holes3 - 0.45, W.holes3 + 0.15, t));
    sideG[0].position.set(0, -0.55 * press, 0.35 * press);
    sideG[1].position.set(0, -0.55 * press, -0.35 * press);
    crownG.position.set(1.4 * outK, 2.4 * lift, 0);
    crownG.rotation.set(0, 0, -0.12 * outK);
    crownG.children.forEach((m, i) => { m.position.y = 0.25 * lift * Math.sin(i * 1.7); });
    // the plugs slide out of the holes toward us and shrink away
    for (const p of plugs) {
      const k = sm(W.took - 0.05 + 0.1 * p.userData.k, W.weight2 + 0.45 + 0.1 * p.userData.k, t);
      p.position.set(p.userData.rest[0] + 7 * k, p.userData.rest[1], p.userData.rest[2]);
      p.scale.setScalar(Math.max(0.001, 1 - ease((k - 0.45) / 0.55)));
      p.visible = k < 0.999;
    }
    // the weight arrows: in on "stands"; sides fat and red, middle thin and blue; even and green when balanced
    const on = sm(W.stands - 0.2, W.weight + 0.1, t);
    const heavy = sm(W.heavy - 0.3, W.heavy + 0.2, t), light = sm(W.light - 0.4, W.light + 0.1, t);
    const holes = sm(W.took, W.sides3 + 0.2, t), bal = sm(W.sides4 - 0.3, W.balanced2 + 0.2, t);
    for (const o of arrows) {
      const side = o.z !== 0;
      let w = 1.1, len = 7, c = col.copy(C.amber);
      if (side) { w += 1.2 * heavy - 1.2 * holes; len += 4 * heavy - 4 * holes; c.lerp(C.red, heavy * (1 - holes)); }
      else { w -= 0.65 * light - 0.65 * bal; len -= 2 * light - 2 * bal; c.lerp(C.blue, light * (1 - bal)); }
      c.lerp(C.green, bal);
      const s = on * (1 + 0.06 * Math.sin(t * 6) * (side ? heavy * (1 - holes) : 0));
      const zz = o.z + (side ? Math.sign(o.z) * 0 : 0);
      const tipY = deck(zz) + 1.6 + (side ? -0.55 * press : 2.4 * lift);
      setArrow(o.a, { w: Math.max(0.05, w * s), len: Math.max(0.01, len * s), color: c, tip: [zz, tipY] });
      o.a.visible = on > 0.01;
    }
    const sqK = sm(W.pressed - 0.1, W.squeezed2 + 0.2, t) * (1 - sm(W.out3 + 0.2, W.holes3, t));
    for (const o of sq) {
      setArrow(o.a, { w: Math.max(0.01, 0.9 * sqK), len: Math.max(0.01, 4 * sqK), color: C.red, tip: [o.s * 7.5, extr(7.5) + 1.2] });
      o.a.position.x = BW / 2 + 0.3;
      o.a.visible = sqK > 0.01;
    }
    // "the arch held": a glow runs round the ring
    const gk = sm(W.held - 0.4, W.held, t) * (1 - sm(W.held + 0.5, CUT.back, t) * 0.6);
    ringGlow.visible = gk > 0.01;
    gm.uniforms.uOpacity.value = gk;
    dust.update(t);
  });

  const mp = (x, y, z) => [x * S, PLINTH + S * (1 + y), z * S];
  const shots = [
    { name: 'reveal: the arch, its weights, the squeeze and the holes', from: CUT.reveal, to: CUT.back, in: 'cut', mood: STAGE, shadow: 10, hazeD: 0.01,
      T: [CUT.reveal, W.stands, W.heavy, W.pressed, W.up - 0.2, W.weight2, W.sides3 + 0.4, W.balanced2, W.held, CUT.back],
      pos: [[9.8, 2.6, 2.2], [8.8, 2.45, 1.8], [9.0, 2.4, 1.2], [7.2, 2.3, 0.9], [4.4, 2.2, 0.5], [4.6, 2.15, 1.6], [5.0, 2.05, 1.9], [7.4, 2.25, 1.4], [8.0, 2.3, 1.2], [8.2, 2.3, 1.1]],
      look: [mp(0, 9, 0), mp(0, 10, 0), mp(0, 10.5, 0), mp(0, 12, 0), mp(0, 13.5, 0), mp(0, 9.5, 11), mp(0, 9.0, 13), mp(0, 10.5, 2), mp(0, 10.5, 0), mp(0, 10.5, 0)],
      fov: [40, 40, 44, 40, 34, 36, 36, 40, 40, 40], focusOn: mp(BW / 2, 9, 0), K: 40, band: 0.08 },
  ];
  // (every pill held at one place in the upper middle of the frame: QA round 2 found them clipped at the top edge)
  const pin = (sx, sy) => screenPin(shots[0], sx, sy);
  const labels = [
    ['BALANCED WEIGHT = IT STANDS', { at: pin(0, 0.6), from: W.balanced - 0.05, to: W.sides2 - 0.1, size: 0.045, icon: 'tick' }],
    ['HEAVY SIDES', { at: pin(0, 0.66), from: W.heavy, to: W.pressed - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['LIGHT MIDDLE', { at: pin(0, 0.5), from: W.light - 0.1, to: W.pressed - 0.1, size: 0.05, rim: '#5ab4ff' }],
    ['SQUEEZED UP', { at: pin(0, 0.62), from: W.squeezed2 + 0.1, to: W.holes3 - 0.15, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['HOLES = LESS WEIGHT', { at: pin(0, 0.62), from: W.took, to: W.sides4 - 0.1, size: 0.045, icon: 'dot' }],
    ['BALANCED', { at: pin(0, 0.62), from: W.balanced2 - 0.05, to: CUT.back - 0.05, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
