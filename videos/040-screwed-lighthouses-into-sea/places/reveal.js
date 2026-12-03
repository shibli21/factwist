// 040 place: the REVEAL (flight CUT.reveal to CUT.back). A glossy half-size model of the Wyre light standing in a block
// of see-through sand under a slab of glass water, on a plinth in a dark studio:
//   down to the foot of the front pile: the broad screw blade, three feet wide ("each screw was a broad iron blade")
//   the column of sand above it lights up ("buried in the sand")
//   a red arrow pulls up on the pile and the lit sand widens into an upside-down cone, the mass the blade has to lift
//   ("pull on a leg, and that blade has to lift the whole cone of sand above it", after Mitchell's 1848 paper)
//   up and back: a cone of sand under every pile ("became the anchor"); then the lamp and the cones fade and only the
//   seven blades glow ("and Mitchell never saw any of it")
// Model space: the sand surface at y = 0, the model at scale S of the real light.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { back, ease } from '@kit/actor';
import { makeScrewLight, pileXZ, BUR, PILE_R, BLADE_R } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(30, 50), sun: '#fff0dc', sunI: 3.1,
  top: '#1c2448', hor: '#4a5ca0', gnd: '#141a34', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#0e1430', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.85, exposure: 1.16, sat: 1.1,
};
const S = 0.5, HX = 4.4, DEPTH = 2.5, WATER = 1.2;
const P1 = pileXZ(1).map((v) => v * S); // the front pile
const BLADE_Y = (-BUR + PILE_R * 1.5 + 0.16) * S; // about the middle of the blade's turn
const sm = (a, b, t) => ease((t - a) / (b - a));
const fade = (t) => sm(W.never - 0.1, W.saw + 0.45, t); // "and Mitchell never saw any of it": the lamp goes down, the blades glow

function strataTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(9), bands = ['#c9a46c', '#d8b47c', '#b58a58', '#e2c48e', '#cfae76', '#a77a4c', '#dcbc84'];
    let y = 0;
    while (y < h) { const bh = 20 + r() * 46; c.fillStyle = bands[Math.floor(r() * bands.length)]; c.fillRect(0, y, w, bh + 1); y += bh; }
    for (let i = 0; i < 5000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(90,60,35,0.35)' : 'rgba(255,240,210,0.45)'; c.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2); }
  }, { repeat: [2, 1] });
}
// An open frustum whose top and bottom radii are set every frame (a lit body of sand).
function frustum(h, color) {
  const geo = new THREE.CylinderGeometry(1, 1, h, 40, 6, true);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 4;
  const p = geo.attributes.position;
  m.userData.set = (rBottom, rTop) => {
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], u = y / h + 0.5, r = rBottom + (rTop - rBottom) * u;
      p.setXYZ(i, x * r, y, z * r);
    }
    p.needsUpdate = true;
  };
  return m;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // the studio: a glossy dark floor with a grid, a curved back wall, posts with glowing caps
  const FY = -DEPTH - 1.2;
  g.add(M(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [60, 60] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [0, FY, 0], cast: false }));
  g.add(M(new THREE.CylinderGeometry(22, 22, 30, 48, 1, true, Math.PI * 0.55, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: '#10173a', roughness: 0.9, side: THREE.BackSide }), { at: [0, FY + 15, 0], cast: false }));
  for (let k = 0; k < 12; k++) { const a = Math.PI * 0.7 + (k / 11) * Math.PI * 1.2, x = Math.sin(a) * 13, z = Math.cos(a) * 13; g.add(M(cyl(0.07, 3.4, 8), brass(0.25), { at: [x, FY + 1.7, z] }), M(new THREE.SphereGeometry(0.18, 12, 8), glow('#ffd27a', 3), { at: [x, FY + 3.5, z], cast: false })); }
  // the plinth: deep blue with a brass ring and a name plate
  g.add(M(lathe([[0, FY], [7.4, FY], [7.4, FY + 0.18], [7.0, FY + 0.36], [6.7, -DEPTH - 0.02], [0, -DEPTH - 0.02]], 64), paint('#22346a', { roughness: 0.2 })));
  g.add(M(new THREE.TorusGeometry(7.2, 0.06, 10, 96), brass(0.18), { at: [0, FY + 0.27, 0], rot: [Math.PI / 2, 0, 0] }));
  const plate = M(new THREE.PlaneGeometry(2.4, 0.42), mapped(canvasTex(640, 112, (c, w, h) => { c.fillStyle = '#f2b24a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2016'; c.font = '800 58px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WYRE LIGHT, 1840', w / 2, h / 2 + 3); }), 0.3, { metalness: 0.6 }), { at: [3.2, FY + 0.75, 6.1], rot: [-0.35, 0.48, 0], cast: false });
  g.add(plate);

  // ---- the model ----
  const model = makeScrewLight();
  model.scale.setScalar(S);
  g.add(model);
  model.userData.setLit(1);
  timed.push((t) => model.userData.setLit(1 - 0.92 * fade(t)));
  // the sand: a see-through block with strata on its sides; the face toward the camera is the clearest
  const strata = strataTex();
  const side = (op) => new THREE.MeshPhysicalMaterial({ map: strata, color: '#ffffff', roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
  const block = new THREE.Mesh(new THREE.BoxGeometry(HX * 2, DEPTH, HX * 2), [side(0.5), side(0.5), new THREE.MeshPhysicalMaterial({ color: '#d8bc88', roughness: 0.6, transparent: true, opacity: 0.3, depthWrite: false }), side(0.5), side(0.2), side(0.5)]);
  block.position.y = -DEPTH / 2;
  block.renderOrder = 2;
  g.add(block);
  // brass edges on the block and on the water above it
  const edge = brass(0.2);
  for (const [y, len, rotZ, x, z] of [[0, HX * 2, 0, 0, HX], [0, HX * 2, 0, 0, -HX], [-DEPTH, HX * 2, 0, 0, HX], [-DEPTH, HX * 2, 0, 0, -HX]]) g.add(M(cyl(0.035, len, 8).rotateZ(Math.PI / 2), edge, { at: [x, y, z], rot: [0, 0, rotZ] }));
  for (const [x, z] of [[HX, 0], [-HX, 0]]) for (const y of [0, -DEPTH]) g.add(M(cyl(0.035, HX * 2, 8).rotateX(Math.PI / 2), edge, { at: [x, y, z] }));
  for (const [x, z] of [[HX, HX], [-HX, HX], [HX, -HX], [-HX, -HX]]) g.add(M(cyl(0.035, DEPTH + WATER, 8), edge, { at: [x, (WATER - DEPTH) / 2, z] }));
  // the water: a glass slab, its top rippled by the sea's moving normal maps
  const water = makeSea({ size: HX * 2, color: '#2a8a9a', seed: 4, swell: 2.6, ripple: 0.7, chop: 0.8, patches: 0 });
  water.mat.transparent = true; water.mat.opacity = 0.55; water.mat.depthWrite = false;
  water.mesh.position.y = WATER;
  water.mesh.renderOrder = 5;
  g.add(water.mesh);
  const slab = M(new THREE.BoxGeometry(HX * 2, WATER, HX * 2), new THREE.MeshPhysicalMaterial({ color: '#4fb0c0', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false }), { at: [0, WATER / 2, 0], cast: false });
  slab.renderOrder = 3;
  g.add(slab);
  timed.push((t) => water.update(t));

  // ---- the lit sand: a column over the front blade, then the cone; then one under every pile ----
  const H = -BLADE_Y; // from the blade to the surface
  const cones = [];
  for (let i = 0; i < 7; i++) {
    const [x, z] = pileXZ(i).map((v) => v * S);
    const c = frustum(H, i === 1 ? '#ffb347' : '#ffa94a');
    c.position.set(x, BLADE_Y + H / 2, z);
    g.add(c);
    const rim = M(new THREE.TorusGeometry(1, 0.025, 6, 48), glow('#ffcf7a', 2.4), { rot: [Math.PI / 2, 0, 0], at: [x, -0.01, z], cast: false });
    g.add(rim);
    cones.push({ c, rim, i });
  }
  const RB = BLADE_R * S, RT = 1.05; // blade radius, and the cone's top radius at the surface
  timed.push((t) => {
    for (const { c, rim, i } of cones) {
      let op = 0, top = RB;
      if (i === 1) {
        const col = sm(W.buried - 0.1, W.buried + 0.5, t), cone = sm(W.lift - 0.1, W.sandAbove + 0.2, t);
        op = 0.22 * col + 0.2 * cone + 0.08 * cone * Math.sin(t * 9) ** 2;
        top = RB + (RT - RB) * cone;
      } else {
        const k = sm(W.became - 0.1 + (i % 6) * 0.08, W.became + 0.6 + (i % 6) * 0.08, t);
        op = 0.34 * k;
        top = RB + (RT - RB) * k;
      }
      c.material.opacity = op * (1 - 0.75 * fade(t));
      c.visible = op > 0.005;
      c.userData.set(RB, top);
      rim.visible = c.visible;
      rim.scale.setScalar(top);
    }
  });
  // the blade glints when the camera reaches it; small bright grains swirl in the lit cone
  const grains = new THREE.Group();
  const r = rng(3), gm = glow('#ffe2a0', 2.2), gg = new THREE.SphereGeometry(0.018, 6, 4), gl = [];
  for (let i = 0; i < 90; i++) {
    const u = r(), a = r() * Math.PI * 2, y = BLADE_Y + u * H, rr = (RB + (RT - RB) * u) * Math.sqrt(r()) * 0.95;
    const m = M(gg, gm, { at: [P1[0] + rr * Math.cos(a), y, P1[1] + rr * Math.sin(a)], cast: false });
    grains.add(m); gl.push({ m, y, ph: r() * 6 });
  }
  g.add(grains);
  // the pull: a glossy red arrow beside the front pile, above the water, tugging upward
  const arrow = G(M(cyl(0.09, 1.2, 14), paint('#e2443a', { roughness: 0.2 }), { at: [0, 0.6, 0] }), M(new THREE.ConeGeometry(0.24, 0.45, 18), paint('#e2443a', { roughness: 0.2 }), { at: [0, 1.4, 0] }), M(new THREE.TorusGeometry(0.1, 0.025, 6, 16), brass(0.2), { at: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  arrow.position.set(P1[0] + 0.42, 0.25, P1[1] + 0.1);
  g.add(arrow);
  timed.push((t) => {
    const on = sm(W.pull - 0.1, W.pull + 0.15, t);
    arrow.visible = t > W.pull - 0.1 && t < W.became + 0.3;
    const out = 1 - sm(W.became - 0.2, W.became + 0.3, t);
    arrow.scale.setScalar(Math.max(0.001, 0.75 * back((t - (W.pull - 0.1)) / 0.3) * out));
    arrow.position.y = 0.25 + 0.12 * on * Math.abs(Math.sin((t - W.pull) * 5));
    // the pile strains upward a hair (and so does the model), then is held
    model.position.y = 0.012 * on * Math.abs(Math.sin((t - W.pull) * 5)) * (1 - sm(W.sandAbove, W.became, t));
    grains.visible = t > W.pull + 0.2;
    for (const q of gl) q.m.position.y = q.y + 0.04 * Math.sin(t * 3 + q.ph);
    gm.color.set('#ffe2a0').multiplyScalar((1.4 + 1.4 * sm(W.lift, W.cone + 0.4, t)) * (1 - 0.8 * fade(t)));
  });

  // the seven blades glow as the rest fades
  const bladeGlow = new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halos = [];
  for (let i = 0; i < 7; i++) {
    const [x, z] = pileXZ(i).map((v) => v * S);
    const h = M(new THREE.TorusGeometry(RB * 0.92, 0.035, 8, 40), bladeGlow, { rot: [Math.PI / 2, 0, 0], at: [x, BLADE_Y, z], cast: false });
    h.renderOrder = 6;
    g.add(h); halos.push(h);
  }
  timed.push((t) => { const f = fade(t); bladeGlow.opacity = 0.95 * f; halos.forEach((h, i) => { h.visible = f > 0.005; h.scale.setScalar(1 + 0.06 * Math.sin(t * 4 + i)); }); });

  const shots = [
    { name: 'reveal: the broad screw blade, buried; the pull, the cone of sand; every pile anchored; the light fades', from: CUT.reveal, to: CUT.back, in: 'push', mood: STAGE, shadow: 16, hazeD: 0.01,
      pace: 'push',
      T: [CUT.reveal, W.broad, W.threeFeet, W.pull, W.cone, W.became, CUT.back],
      pos: [[3.1, 1.9, 18.2], [0.9, -0.4, 7.0], [0.6, -0.9, 5.6], [0.9, 0.3, 7.6], [1.1, 0.5, 8.4], [3.2, 4.2, 14.5], [3.8, 5.2, 16.6]],
      look: [[0, -0.9, 2.5], [0, -1.3, 2.5], [0, -1.4, 2.5], [0, -0.4, 2.5], [0, -0.5, 2.4], [0, 1.0, 0.5], [0, 1.6, 0.4]],
      fov: [34, 32, 30, 33, 33, 35, 36], focus: [10.5, 4.7, 3.3, 5.2, 6.1, 14.5, 16.6], K: [50, 70, 80, 70, 70, 45, 40], band: 0.05 },
  ];
  const labels = [
    ['SCREW BLADE', { at: [P1[0] + 0.05, BLADE_Y + 0.32, P1[1] + 0.35], from: W.broad, to: W.threeFeet - 0.1, size: 0.05 }],
    ['3 FEET WIDE', { at: [P1[0] + 0.05, BLADE_Y + 0.32, P1[1] + 0.35], from: W.threeFeet, to: W.pull - 0.15, size: 0.05 }],
    ['PULL', { at: [P1[0] + 0.85, 0.45, P1[1] + 0.15], from: W.pull + 0.05, to: W.cone - 0.1, size: 0.055, rim: '#ff6b5a' }],
    ['CONE OF SAND', { at: [P1[0] + 1.2, 0.6, P1[1] + 0.3], from: W.cone, to: W.became - 0.1, size: 0.05, icon: 'tri' }],
    ['THE ANCHOR', { at: [2.0, -0.5, HX + 0.2], from: W.anchor - 0.1, to: W.never - 0.05, size: 0.06, icon: 'tick' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
    },
  };
}
void matte; void rbox;
