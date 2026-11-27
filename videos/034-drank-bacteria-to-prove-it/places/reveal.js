// 034 place: the REVEAL. A dark showroom with an x-ray stomach full of glowing acid and, beside it, a giant cut-away
// block of the stomach wall: muscle, the folded lining, the mucus layer, the acid above. Spiral bacteria corkscrew in the
// mucus close to the lining; drops of acid fall and stop on the mucus; then the lining reddens and swells (inflammation,
// no crater). ONE flight (CUT.s8): from the x-ray stomach to the block, in among the bacteria, back for the inflamed lining.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { puffs } from '@kit/toy/fx.js';
import { M, G, at, rbox, cyl, lathe, TAU, sweepGeo, STOMACH, FUNDUS, spiralBug, seg, sm, lerp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(25, 52), sun: '#e6ecff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.0, sat: 1.1,
};
const BX = 7.2, BW = 5.0, BD = 2.4; // the block's centre x, width, depth
const Y0 = 0.3, YL = 1.4, YM = 1.85, YA = 2.75; // tops of: plinth, lining, mucus, acid
const ZF = BD / 2; // the block's front face
const S = 3; // the x-ray stomach's scale
const T_RED = W.inflame - 0.25;

function frontTex() {
  return canvasTex(1024, 220, (c, w, h) => {
    const r = rng(31), split = h * 0.45; // above: lining with glands; below: muscle
    c.fillStyle = '#ef8f9c'; c.fillRect(0, 0, w, split);
    for (let i = 0; i < 40; i++) { const x = 8 + i * 25.5; c.fillStyle = '#f9c9d2'; c.beginPath(); c.ellipse(x, split * 0.45, 7, split * 0.42, 0, 0, TAU); c.fill(); c.strokeStyle = '#c95f78'; c.lineWidth = 3; c.stroke(); }
    for (let i = 0; i < 120; i++) { c.fillStyle = '#9a4a8a'; c.beginPath(); c.arc(r() * w, r() * split, 2 + r() * 2, 0, TAU); c.fill(); }
    c.fillStyle = '#b8443e'; c.fillRect(0, split, w, h - split);
    c.strokeStyle = 'rgba(120,24,30,0.55)'; c.lineWidth = 3;
    for (let y = split + 6; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + y) * 3); c.stroke(); }
    c.fillStyle = '#f4d8c8'; c.fillRect(0, split - 3, w, 6);
  });
}
function liningTex() {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    const r = rng(41);
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(150,60,90,${0.12 + r() * 0.18})`; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 3, 0, TAU); c.fill(); } // the pits
  }, { repeat: [3, 1.5] });
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor and back wall
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [4, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [4, 15, -9], cast: false }));
  for (let i = 0; i < 12; i++) g.add(M(cyl(0.05, 2.4, 10), glow('#5f8ae6', 1.4), { at: [-6 + i * 2.2, 1.2, -6], cast: false }));

  // ---- the x-ray stomach on its plinth ----
  const plinth = G(M(lathe([[0, 0], [1.6, 0], [1.6, 0.14], [1.4, 0.24], [0, 0.26]], 48), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(1.6, 0.05, 10, 64), brass(0.18), { at: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(plinth);
  const spin = new THREE.Group();
  spin.position.y = 0.1;
  plinth.add(spin);
  const body = new THREE.Group();
  body.position.set(-0.1 * S, 0, 0);
  spin.add(body);
  body.add(M(sweepGeo(STOMACH.pts, STOMACH.r, { scale: S }), paint('#e48aa6'), { cast: false }), M(new THREE.SphereGeometry(FUNDUS.r * S, 28, 18), paint('#e48aa6'), { at: [FUNDUS.at[0] * S, FUNDUS.at[1] * S, 0], cast: false }));
  const skin = xray(body, '#ff8fb8', { gain: 0.9, fill: 0.04 });
  const acidM = xrayMat('#d6ff5a', { gain: 1.0, fill: 0.12 });
  body.add(M(sweepGeo(STOMACH.pts, (u) => STOMACH.r(u) * 0.8, { scale: S, tubular: 60, radial: 24 }), acidM, { cast: false }), M(new THREE.SphereGeometry(FUNDUS.r * S * 0.8, 24, 16), acidM, { at: [FUNDUS.at[0] * S, FUNDUS.at[1] * S, 0], cast: false }));
  // the spot on the wall that the block magnifies: a glowing ring, and a faint beam across to the block
  const spot = new THREE.Vector3(0.18 * S - 0.1 * S, 0.18 * S - STOMACH.r(0.62) * S * 0.95 + 0.1, 0.25);
  g.add(M(new THREE.TorusGeometry(0.22, 0.025, 8, 36), glow('#ffe08a', 2.2), { at: [spot.x, spot.y, spot.z + 0.6], cast: false }));
  const beamGeo = new THREE.CylinderGeometry(0.05, 1.0, 1, 24, 1, true);
  beamGeo.translate(0, 0.5, 0);
  const beam = M(beamGeo, new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), { cast: false });
  const A = new THREE.Vector3(spot.x, spot.y, spot.z + 0.6), B = new THREE.Vector3(BX - BW / 2, (Y0 + YM) / 2, 0);
  beam.position.copy(A);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  beam.scale.set(1, A.distanceTo(B), 1);
  g.add(beam);
  timed.push((t) => { spin.rotation.y = 0.25 * Math.sin((t - CUT.s8) * 0.35); });

  // ---- the wall block ----
  const blk = new THREE.Group();
  blk.position.x = BX;
  g.add(blk);
  blk.add(M(rbox(BW + 0.4, Y0, BD + 0.4, 0.05), paint('#22346a', { roughness: 0.2 }), { at: [0, Y0 / 2, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) blk.add(M(rbox(0.08, YA - Y0 + 0.1, 0.08, 0.02), brass(0.2), { at: [sx * (BW / 2 + 0.04), (YA + Y0) / 2, sz * (BD / 2 + 0.04)] }));
  blk.add(M(rbox(BW + 0.2, 0.06, 0.08, 0.02), brass(0.2), { at: [0, YA + 0.05, ZF + 0.04] }), M(rbox(BW + 0.2, 0.06, 0.08, 0.02), brass(0.2), { at: [0, YA + 0.05, -ZF - 0.04] }));
  // muscle and the lining's body, with the cut face in front
  blk.add(M(new THREE.BoxGeometry(BW, YL - 0.04 - Y0, BD), matte('#b8443e', 0.6), { at: [0, (YL - 0.04 + Y0) / 2, 0] }));
  blk.add(M(new THREE.PlaneGeometry(BW, YL - 0.02 - Y0), mapped(frontTex(), 0.45), { at: [0, (YL - 0.02 + Y0) / 2, ZF + 0.002], cast: false }));
  // a pale lit panel behind the tank, so the acid reads as a glowing liquid and not a dark one
  blk.add(M(new THREE.PlaneGeometry(BW, YA - YL + 0.2), glow('#bcd6f0', 0.55), { at: [0, (YA + YL) / 2, -BD / 2 - 0.02], cast: false }));
  // the lining's folded top
  const sheet = new THREE.PlaneGeometry(BW, BD, 140, 60);
  sheet.rotateX(-Math.PI / 2);
  const p = sheet.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.06 * Math.sin(x * 3.1 + z * 0.8) + 0.04 * Math.sin(x * 7.3 - z * 2.1) + 0.03 * Math.sin(z * 5 + x)); }
  sheet.computeVertexNormals();
  const liningM = new THREE.MeshPhysicalMaterial({ color: '#ef8f9c', map: liningTex(), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, emissive: '#ff2a1a', emissiveIntensity: 0 });
  const top = M(sheet, liningM, { cast: false });
  top.position.y = YL;
  blk.add(top);
  // mucus: a clear pale-blue gel; acid: a glowing yellow-green liquid above it
  const mucusM = new THREE.MeshPhysicalMaterial({ color: '#bfe8f4', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.32, emissive: '#5fb8d8', emissiveIntensity: 0.12, depthWrite: false });
  const mucus = M(new THREE.BoxGeometry(BW, YM - YL + 0.06, BD), mucusM, { at: [0, (YM + YL - 0.06) / 2, 0], cast: false });
  mucus.renderOrder = 3;
  blk.add(mucus);
  const mtop = new THREE.PlaneGeometry(BW, BD, 60, 24);
  mtop.rotateX(-Math.PI / 2);
  const mp = mtop.attributes.position;
  for (let i = 0; i < mp.count; i++) mp.setY(i, 0.025 * Math.sin(mp.getX(i) * 2.3 + mp.getZ(i)));
  mtop.computeVertexNormals();
  const msurf = M(mtop, new THREE.MeshPhysicalMaterial({ color: '#d8f4fa', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false, envMapIntensity: 2 }), { at: [0, YM, 0], cast: false });
  msurf.renderOrder = 4;
  blk.add(msurf);
  const acidM2 = new THREE.MeshPhysicalMaterial({ color: '#d6f26a', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.3, emissive: '#c8f050', emissiveIntensity: 0.75, depthWrite: false });
  const acid = M(new THREE.BoxGeometry(BW, YA - YM, BD), acidM2, { at: [0, (YA + YM) / 2, 0], cast: false });
  acid.renderOrder = 5;
  blk.add(acid);
  // the bacteria: in the mucus, close to the lining; each corkscrews as it drifts
  const r = rng(7), bugs = [];
  for (let i = 0; i < 11; i++) {
    const b = spiralBug({ L: 0.42 });
    const o = { b, x: -2.1 + (i / 10) * 4.2 + (r() - 0.5) * 0.25, y: YL + 0.16 + r() * 0.14, z: i % 3 === 0 ? 0.95 : -0.6 + r() * 1.5, yaw: (r() - 0.5) * 1.2, ph: r() * TAU, sp: 0.06 + r() * 0.06 };
    blk.add(b);
    bugs.push(o);
  }
  // acid drops: fall from the top and stop flat on the mucus, again and again
  const drops = [];
  for (let i = 0; i < 9; i++) {
    const m = M(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#e4ff6a', roughness: 0.05, clearcoat: 1, emissive: '#c8f040', emissiveIntensity: 0.9, transparent: true, opacity: 0.9 }), { cast: false });
    blk.add(m);
    drops.push({ m, x: -2 + (i / 8) * 4 + (r() - 0.5) * 0.3, z: 0.4 + r() * 0.6, ph: r(), per: 1.3 + r() * 0.5 });
  }
  const splash = puffs();
  blk.add(splash.g);
  const H = YA - 0.1 - YM;
  for (const d of drops) for (let n = 0; n < 12; n++) { const t0 = CUT.s8 + (n - d.ph) * d.per + Math.sqrt((2 * H) / 4); if (t0 > CUT.s8 - 1 && t0 < CUT.s9 + 1) splash.burst(t0, [d.x, YM + 0.03, d.z], { count: 4, size: 0.12, color: '#e4ff8a', life: 0.45, spread: 0.18, rise: 0.05, opacity: 0.5, seed: Math.round(t0 * 37 + d.x * 11) }); }
  // swollen red spots that rise on the lining as it inflames
  const swell = [];
  for (let i = 0; i < 16; i++) { const m = M(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#d63a30', roughness: 0.25, clearcoat: 1, emissive: '#ff3a20', emissiveIntensity: 0.4 }), { cast: false }); m.scale.set(1.6, 0.4, 1.2); blk.add(m); swell.push({ m, x: -2.2 + r() * 4.4, z: -0.9 + r() * 2.0, d: r() * 0.5 }); }
  const pink = new THREE.Color('#ef8f9c'), red = new THREE.Color('#d8322c');
  timed.push((t) => {
    for (const o of bugs) {
      const x = o.x + 0.25 * Math.sin((t - CUT.s8) * o.sp * 3 + o.ph);
      o.b.position.set(x, o.y + 0.03 * Math.sin(t * 1.3 + o.ph), o.z);
      o.b.rotation.set(t * 7 + o.ph, o.yaw + 0.2 * Math.sin(t * 0.7 + o.ph), 0.15 * Math.sin(t + o.ph), 'YXZ');
      o.b.rotation.order = 'YXZ';
    }
    for (const d of drops) {
      const u = ((t - CUT.s8) / d.per + d.ph) % 1, fall = u * d.per, y = YA - 0.1 - 0.5 * 4 * fall * fall;
      const landed = y <= YM + 0.04;
      d.m.position.set(d.x, Math.max(YM + 0.03, y), d.z);
      d.m.scale.set(landed ? 1.6 : 0.85, landed ? 0.25 : 1.25, landed ? 1.6 : 0.85);
      d.m.visible = !landed || fall < Math.sqrt((2 * H) / 4) + 0.25;
    }
    const k = sm(seg(t, T_RED, T_RED + 0.9));
    liningM.color.copy(pink).lerp(red, k);
    liningM.emissiveIntensity = 0.35 * k * (0.8 + 0.2 * Math.sin(t * 6));
    top.scale.y = 1 + 0.8 * k;
    for (const s of swell) { const kk = sm(seg(t, T_RED + s.d, T_RED + s.d + 0.6)); s.m.visible = kk > 0.01; s.m.position.set(s.x, YL + 0.02, s.z); s.m.scale.set(1.6 * kk, 0.4 * kk, 1.2 * kk); }
    skin.uniforms.uGain.value = 0.9 + 0.3 * Math.sin(t * 2);
    splash.update(t);
  });

  const shots = [{
    name: 'reveal: the stomach wall, the mucus, the spirals, the acid', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 16, hazeD: 0.01,
    T: [CUT.s8, W.trick + 0.2, W.mucus, W.lining2, W.acid3, W.inflame + 0.3, CUT.s9],
    pos: [[0.2, 2.2, 10.8], [0.8, 2.3, 10.2], [5.6, 2.7, 6.0], [6.4, 1.95, 3.7], [6.9, 2.45, 3.9], [7.5, 2.9, 5.6], [7.6, 3.0, 5.9]],
    look: [[-0.45, 1.7, 0], [0.0, 1.7, 0], [6.6, 1.6, 0.6], [6.9, 1.55, 0.9], [7.1, 1.95, 0.7], [7.1, 1.4, 0.3], [7.1, 1.4, 0.3]],
    fov: [34, 34, 33, 31, 31, 33, 33], focus: [10.8, 10.2, 5.6, 2.9, 3.3, 5.6, 5.8], K: 60, band: 0.06,
  }];
  const labels = [
    ['STOMACH ACID', { at: [0.2, 3.5, 0.5], from: CUT.s8 + 0.25, to: W.trick + 0.3, size: 0.05, rim: '#d6ff5a' }],
    ['MUCUS', { at: [BX - 0.4, YM + 0.02, ZF], from: W.mucus, to: W.lining2 - 0.2, size: 0.06, rim: '#7fd4f0' }],
    ['SPIRAL BACTERIA', { at: [BX - 0.1, YM + 0.42, ZF], from: W.bacteria5, to: W.protected - 0.1, size: 0.052, icon: 'dot', rim: '#59c46a' }],
    ['LINING', { at: [BX - 0.1, YL - 0.3, ZF + 0.05], from: W.lining2, to: W.harshest - 0.1, size: 0.05, rim: '#ef8f9c' }],
    ['SHIELDED FROM ACID', { at: [BX, YA + 0.05, ZF], from: W.protected, to: W.inflame - 0.15, size: 0.048, icon: 'tick', rim: '#d6ff5a' }],
    ['INFLAMED', { at: [BX, YM + 0.4, ZF], from: W.inflame, to: CUT.s9 - 0.05, size: 0.065, rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
