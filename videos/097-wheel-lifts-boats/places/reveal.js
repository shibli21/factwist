// 097 place: THE REVEAL. A bright studio where two scale-model gondolas hang from a balance beam (timing.json CUT.reveal, one flight):
//   27.7  "a boat weighs tons": a crane lowers a toy boat into the left gondola
//   29-30 "that side should drop like a stone": a red x-ray ghost of the beam tips, and the pill says where it should go
//   30.7  "It doesn't": the ghost vanishes and the real beam stays level (green tick)
//   31.8  "pushes aside exactly its own weight in water": a cyan x-ray boat of displaced water lifts out of the water
//   35.0  "The water it displaces flows out": the water level stays put and the drops spill over the weir into a tray
//         (the drops are baked with Rapier: they rest on the water, are pushed over the lip and tumble into the tray)
//   37.9  "the same": both sides weigh the same; "=" lights up
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { bakePhysics } from '@kit/physics';
import { makeBoat } from '../boat.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const STAGE = {
  sunDir: dir(18, 52), sun: '#fff1dc', sunI: 2.6,
  top: '#7fa8d4', hor: '#cfe2f2', gnd: '#8fa6bb', glow: 1.0, disc: 0, envI: 1.15,
  haze: '#dbe8f2', hazeD: 0.0032, charTint: '#fff8ec', charShadow: [0.66, 0.7, 0.8],
  bloom: 0.55, exposure: 1.0, sat: 1.08,
};
const GX = 8, GLEN = 6, GWID = 2.4, GH = 2.6, GY = 1.5, WATER_H = 1.75; // gondola centres at x = +-8; sizes; water depth
const BEAM_Y = 9.2, SURF = GY + 0.12 + WATER_H; // the water surface height
const T_DROP = W.displaces + 0.2;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor and backdrop
  g.add(M(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#b4cadb'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,150,180,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 40] }), roughness: 0.18, metalness: 0.25 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(300, 80), new THREE.MeshBasicMaterial({ color: '#9ec3e2', fog: false }), { at: [0, 30, -40], cast: false }));

  // plinth and column
  g.add(M(lathe([[0, 0], [3.6, 0], [3.6, 0.35], [3.0, 0.6], [0.9, 0.9], [0.6, 1.6], [0, 1.6]], 48), paint('#27406b', { roughness: 0.25 })));
  g.add(M(new THREE.TorusGeometry(3.6, 0.09, 10, 64), brass(0.18), { at: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.55, BEAM_Y - 1.6, 28, 0.8), steel(0.25), { at: [0, (BEAM_Y + 1.6) / 2 - 0.4, 0] }));
  g.add(M(rbox(1.6, 1.2, 1.6, 0.2), paint('#27406b'), { at: [0, BEAM_Y - 0.9, 0] }));
  g.add(M(cyl(0.7, 0.9, 30), brass(0.2), { at: [0, BEAM_Y, 0.0], rot: [Math.PI / 2, 0, 0] }));
  // a dial behind the pivot: a green LEVEL zone and a needle
  const dial = canvasTex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#10182e'; c.beginPath(); c.arc(w / 2, h, h - 6, Math.PI, 0); c.fill();
    c.strokeStyle = '#ff6b5a'; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h, h - 36, Math.PI * 1.02, Math.PI * 1.36); c.stroke();
    c.beginPath(); c.arc(w / 2, h, h - 36, Math.PI * 1.64, Math.PI * 1.98); c.stroke();
    c.strokeStyle = '#49d67c'; c.lineWidth = 18; c.beginPath(); c.arc(w / 2, h, h - 36, Math.PI * 1.44, Math.PI * 1.56); c.stroke();
    c.fillStyle = '#ffffff'; c.font = '800 34px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillText('LEVEL', w / 2, h - 28);
  }, { aniso: 4 });
  const dialM = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: dial, transparent: true, fog: false }));
  dialM.position.set(0, BEAM_Y + 2.3, -0.3);
  g.add(dialM);
  const needle = M(rbox(0.12, 1.7, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), { cast: false });
  const needleG = G(needle); needle.position.y = 0.85; needleG.position.set(0, BEAM_Y + 1.25, -0.2);
  g.add(needleG);

  // the real beam, with a gondola hung from each end (they stay level for the whole shot)
  const beam = G();
  beam.position.set(0, BEAM_Y, 0);
  g.add(beam);
  beam.add(M(rbox(2 * GX + 3.4, 0.55, 0.7, 0.1), steel(0.25), { at: [0, 0, 0] }), M(rbox(2 * GX + 3.0, 0.14, 0.78, 0.04), paint('#e8742a'), { at: [0, 0.34, 0] }));
  for (const s of [-1, 1]) beam.add(M(cyl(0.32, 1.0, 18), brass(0.2), { at: [s * (GX + 1.2), 0, 0], rot: [Math.PI / 2, 0, 0] }));
  const gondolas = [];
  function gondola(sx, withWeir) {
    const gd = G();
    gd.position.set(sx * GX, GY, 0);
    gd.add(M(rbox(GLEN, 0.24, GWID, 0.05), paint('#1f9aa8'), { at: [0, 0.12, 0] }));
    const gl = glass('#cfe8f4', 0.26);
    for (const z of [-1, 1]) gd.add(M(rbox(GLEN, GH, 0.08, 0.02), gl, { at: [0, GH / 2 + 0.12, z * (GWID / 2 - 0.04)], cast: false }), M(rbox(GLEN + 0.1, 0.1, 0.22, 0.03), brass(0.22), { at: [0, GH + 0.14, z * (GWID / 2 - 0.04)] }));
    for (const x of [-1, 1]) {
      if (withWeir && x === sx) { // the spout end: two tall pieces and a low weir in the middle (the lip the water spills over)
        for (const z of [-1, 1]) gd.add(M(rbox(0.08, GH, 0.8, 0.02), gl, { at: [x * (GLEN / 2 - 0.04), GH / 2 + 0.12, z * 0.8] }), M(rbox(0.1, 0.1, 0.84, 0.03), brass(0.22), { at: [x * (GLEN / 2 - 0.04), GH + 0.14, z * 0.8] }));
        gd.add(M(rbox(0.1, WATER_H + 0.12, 0.8, 0.02), paint('#1f9aa8'), { at: [x * (GLEN / 2 - 0.05), (WATER_H + 0.12) / 2 + 0.12, 0] }));
      } else gd.add(M(rbox(0.08, GH, GWID - 0.1, 0.02), gl, { at: [x * (GLEN / 2 - 0.04), GH / 2 + 0.12, 0], cast: false }), M(rbox(0.1, 0.1, GWID, 0.03), brass(0.22), { at: [x * (GLEN / 2 - 0.04), GH + 0.14, 0] }));
    }
    const wat = M(rbox(GLEN - 0.3, WATER_H, GWID - 0.3, 0.04), new THREE.MeshStandardMaterial({ color: '#3fb8e0', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.8, envMapIntensity: 1.6 }), { at: [0, 0.12 + WATER_H / 2, 0], cast: false });
    gd.add(wat);
    // four hanger rods up to the beam end
    for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const top = new THREE.Vector3(sx * (GX + 1.2) * 0.98, BEAM_Y - 0.1, 0), bot = new THREE.Vector3(sx * GX + x * (GLEN / 2 - 0.3), GY + GH + 0.15, z * (GWID / 2 - 0.2));
      const L = top.distanceTo(bot), r = M(cyl(0.045, L, 8), steel(0.3), { cast: false });
      r.position.copy(top).add(bot).multiplyScalar(0.5).sub(gd.position);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().sub(top).normalize());
      gd.add(r);
    }
    g.add(gd);
    gondolas.push(gd);
    return gd;
  }
  const gL = gondola(-1, true), gR = gondola(1, false);

  // the red x-ray ghost of the beam, tipping to where the heavy side "should" go (it vanishes on "It doesn't")
  const ghost = G();
  ghost.position.set(0, BEAM_Y, 0);
  ghost.add(M(rbox(2 * GX + 3.4, 0.55, 0.7, 0.1), steel(0.25)));
  for (const s of [-1, 1]) {
    const gb = G(M(rbox(GLEN, GH, GWID, 0.05), steel(0.3), { at: [0, -(BEAM_Y - GY) + GH / 2 + 0.12, 0] }));
    gb.position.set(s * GX, 0, 0);
    ghost.add(gb);
  }
  const gmat = xray(ghost, '#ff4a3a', { gain: 3.2, fill: 0.22 });
  g.add(ghost);
  const gneedle = M(rbox(0.12, 1.7, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: '#ff6b5a', fog: false }), { cast: false });
  const gneedleG = G(gneedle); gneedle.position.y = 0.85; gneedleG.position.set(0, BEAM_Y + 1.25, -0.1);
  g.add(gneedleG);
  const TILT0 = W.stone - 1.2, TILT1 = W.stone + 0.5, TILT = -0.34; // the ghost drops over 1.7 s
  timed.push((t) => {
    const k = t < TILT0 ? 0 : Math.pow(Math.min(1, (t - TILT0) / (TILT1 - TILT0)), 2); // accelerating, like a fall
    const phi = TILT * k * (t >= W.doesnt ? 0 : 1);
    ghost.rotation.z = phi;
    ghost.children.forEach((c) => { if (c !== ghost.children[0]) c.rotation.z = -phi; }); // the gondolas hang level as the beam tips
    gmat.uniforms.uOpacity.value = t >= W.doesnt ? Math.max(0, 1 - (t - W.doesnt) / 0.25) : sm((t - TILT0 + 0.9) / 0.5);
    ghost.visible = gneedleG.visible = gmat.uniforms.uOpacity.value > 0.01 && t >= TILT0 - 1;
    gneedleG.rotation.z = -phi * 1.8;
  });

  // the crane that lowers the boat
  const crane = G(M(cyl(0.3, 14, 14), iron(0.4), { at: [-20, 7, -1.6] }), M(rbox(14, 0.4, 0.5, 0.05), paint('#f0b83a'), { at: [-13.6, 14, -1.6] }), M(rbox(1.6, 1.0, 1.6, 0.1), paint('#c93a35'), { at: [-20, 1.5, -1.6] }));
  g.add(crane);
  const cable = M(cyl(0.05, 1, 8), steel(0.3), { cast: false }), hook = M(new THREE.TorusGeometry(0.28, 0.07, 8, 16, Math.PI * 1.5), brass(0.25));
  g.add(cable, hook);
  const boat = makeBoat();
  boat.scale.setScalar(0.42);
  g.add(boat);
  const disp = makeBoat(); // the displaced water: a cyan x-ray boat-shaped volume
  disp.scale.setScalar(0.42);
  const dmat = xray(disp, '#59d8ff', { gain: 1.3, fill: 0.14 });
  g.add(disp);
  const BX = -GX;
  const LOW0 = W.weighs - 0.2, LOW1 = W.weighs + 1.3;
  timed.push((t) => {
    const k = sm((t - LOW0) / (LOW1 - LOW0));
    const hang = 9.2 - (9.2 - (SURF + 0.28)) * k; // y of the hull's waterline, lowered from the jib to the water
    const bx = t < LOW0 ? -GX - 12 + 12 * sm((t - (LOW0 - 1.6)) / 1.6) : BX;
    boat.position.set(bx, Math.max(SURF, hang), 0);
    boat.rotation.y = 0;
    cable.visible = hook.visible = k < 0.999;
    const top = 13.7, y0 = boat.position.y + 1.7;
    cable.scale.set(1, Math.max(0.01, top - y0), 1);
    cable.position.set(bx, (top + y0) / 2, -0.2);
    hook.position.set(bx, y0 - 0.12, -0.2);
    // the displaced water: a cyan boat-shaped block that lifts out of the water, slides to the weir end and melts away
    const a = sm((t - (W.pushes + 0.1)) / 1.5), fade = 1 - sm((t - (W.displaces)) / 0.7);
    dmat.uniforms.uOpacity.value = t < W.pushes ? 0 : fade;
    disp.visible = dmat.uniforms.uOpacity.value > 0.01;
    disp.position.set(BX - 4.2 * a, SURF + 0.28 + 2.6 * Math.sin(a * Math.PI * 0.5) * (1 - 0.3 * a), 0);
  });

  // the catch tray, and the water drops baked with Rapier
  const trayX = -GX - GLEN / 2 - 2.6;
  g.add(M(rbox(4.2, 0.35, 3.8, 0.06), paint('#27406b'), { at: [trayX, 0.18, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(4.2, 0.9, 0.12, 0.03), glass('#cfe8f4', 0.3), { at: [trayX, 0.7, s * 1.84], cast: false }), M(rbox(0.12, 0.9, 3.8, 0.03), glass('#cfe8f4', 0.3), { at: [trayX + s * 2.04, 0.7, 0], cast: false }));
  const trayW = M(rbox(3.9, 1, 3.5, 0.04), new THREE.MeshStandardMaterial({ color: '#3fb8e0', roughness: 0.06, transparent: true, opacity: 0.8, envMapIntensity: 1.6 }), { at: [trayX, 0.36, 0], cast: false });
  g.add(trayW);
  timed.push((t) => { const k = sm((t - (T_DROP + 0.7)) / 3.0); trayW.scale.y = Math.max(0.001, 0.05 + 0.65 * k); trayW.position.y = 0.36 + (trayW.scale.y - 1) * 0.5 + 0.5; trayW.visible = t > T_DROP + 0.5; });
  const drops = [], bodies = [], impulses = [];
  const dropMat = new THREE.MeshStandardMaterial({ color: '#5ed2f4', roughness: 0.05, metalness: 0, envMapIntensity: 1.8 });
  const lipX = -GX - GLEN / 2 + 0.12; // the lip of the weir
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 60; i++) {
    const r = 0.13 + rnd() * 0.09;
    const m = M(new THREE.SphereGeometry(r, 12, 9), dropMat, { cast: false });
    const px = lipX + 0.2 + rnd() * 1.3, pz = (rnd() - 0.5) * 0.8, py = SURF + r + 0.01 + (i % 3) * 0.02;
    m.position.set(px, py, pz); m.visible = false;
    m.userData.floats = true; // baked water drops: in the air while they fall
    g.add(m); drops.push(m);
    bodies.push({ id: 'd' + i, mesh: m, shape: 'sphere', radius: r, at: [px, py, pz], mass: 0.05, friction: 0.02, restitution: 0.25, linearDamping: 0.3, angularDamping: 0.5 });
    impulses.push({ t: 0.025 * i, body: 'd' + i, impulse: [-(0.09 + rnd() * 0.08), 0.015, (rnd() - 0.5) * 0.03] });
  }
  const colliders = [
    { shape: 'box', size: [GLEN, 0.3, GWID], at: [-GX, SURF - 0.15, 0], friction: 0.02 }, // the water surface the drops rest on
    { shape: 'box', size: [4.2, 0.3, 3.8], at: [trayX, 0.5, 0], friction: 0.1, restitution: 0.2 }, // the tray floor
    { shape: 'box', size: [0.2, 3, 3.8], at: [trayX - 2.1, 1.5, 0] }, { shape: 'box', size: [4.2, 3, 0.2], at: [trayX, 1.5, 1.9] }, { shape: 'box', size: [4.2, 3, 0.2], at: [trayX, 1.5, -1.9] },
    { shape: 'box', size: [100, 0.2, 100], at: [0, -0.1, 0] },
  ];
  const sim = bakePhysics({ duration: CUT.kettles - T_DROP + 0.2, fps: 60, colliders, bodies, impulses });
  timed.push((t) => {
    const on = t >= T_DROP - 0.15;
    drops.forEach((m) => { m.visible = on; });
    if (on) sim.apply(Math.max(0, t - T_DROP));
  });

  // the equals sign that lights up on "the same"
  const eq = G(M(rbox(2.6, 0.42, 0.3, 0.1), glow('#49d67c', 2.6), { at: [0, 0.4, 0], cast: false }), M(rbox(2.6, 0.42, 0.3, 0.1), glow('#49d67c', 2.6), { at: [0, -0.4, 0], cast: false }));
  eq.position.set(0, BEAM_Y + 4.6, 0.2);
  g.add(eq);
  timed.push((t) => { const k = sm((t - (W.same - 0.3)) / 0.35); eq.scale.setScalar(Math.max(0.001, k)); eq.visible = k > 0.01; });

  // ---- one flight round the model ----
  const shots = [
    { name: 'reveal: the boat lowered in; the ghost tips; it does not; the displaced water; the drops; the same', from: CUT.reveal, to: CUT.kettles, in: 'cut', mood: STAGE, shadow: 24, hazeD: 0.0032,
      T: [CUT.reveal, 32.4, 34.2, 36.6, 38.5, CUT.kettles],
      pos: [[0, 9, 40], [-1, 9, 38], [-5, 6.5, 30], [-12, 4.2, 17], [-9, 5.2, 31], [-1, 8, 42]],
      look: [[0, 6.4, 0], [0, 6.4, 0], [-8, 4.6, 0], [-12, 2.8, 0], [-9, 4.0, 0], [-1, 6.0, 0]],
      fov: [46, 46, 38, 32, 40, 54], focus: [40, 38, 30, 17, 31, 42], K: 50, band: 0.02, pace: 'push', drift: 0.25 },
  ];
  const labels = [
    ['A BOAT WEIGHS TONS', { at: [-9, 7.2, 0], from: W.weighs, to: W.stone - 1.3, size: 0.055 }],
    ['SHOULD DROP', { at: [-8, 4.0, 0], from: W.stone - 0.6, to: W.doesnt, size: 0.062, icon: 'x', rim: '#ff6b5a' }],
    ['LEVEL', { at: [0, 13.2, 0], from: W.doesnt + 0.1, to: W.pushes - 0.3, size: 0.062, icon: 'tick', rim: '#49d67c' }],
    ['ITS OWN WEIGHT IN WATER', { at: [-9, 7.5, 0], from: W.weight - 0.5, to: W.displaces, size: 0.05, rim: '#59d8ff' }],
    ['WATER OUT', { at: [-14, 3.2, 0], from: W.displaces, to: W.same - 0.6, size: 0.062, rim: '#59d8ff' }],
    ['SAME WEIGHT', { at: [0, 12.8, 0], from: W.same, to: CUT.kettles - 0.05, size: 0.07, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
