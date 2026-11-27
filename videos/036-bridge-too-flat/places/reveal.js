// 036 place: the REVEAL. A dark showroom with a glossy toy model of one flat arch, cut open so each brick of its ring
// stands alone between two masonry end blocks; a see-through glowing copy of the spandrel and deck above it. ONE flight
// (CUT.s8), orbiting:
//   "the bricks squeeze against each other"   a glow runs through every joint from the crown outward, the line of
//                                              thrust lights up inside the ring
//   "pushes out hard at the ends"              big red arrows push outward at both springings; the end blocks shudder
//   "the masonry at the ends pushes back"      the end blocks light up and cyan arrows push back in: it balances
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { back } from '@kit/actor';
import { brickTex } from '../bridge.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(30, 50), sun: '#ffe9d0', sunI: 3.5,
  top: '#16224a', hor: '#3a5096', gnd: '#141a36', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.12, sat: 1.08,
};
const SP = 3.6, RS = SP * (7.4 / 39), Y0 = 1.0, DEP = 0.34, ZD = 1.1, N = 25; // span, rise, springing, ring depth, width, bricks
const EB = 0.95; // end block width
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const pulse = (t, t0, w = 0.35) => (t < t0 ? 0 : Math.exp(-(t - t0) / w));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor and back wall
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#26346e'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,190,245,0.55)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1024'); gr.addColorStop(0.75, '#22346e'); gr.addColorStop(1, '#3a5096'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false }), { at: [0, 15, -12], cast: false }));
  // plinth: a long glossy base with a brass edge and a little name plate
  g.add(M(rbox(SP + 2 * EB + 1.2, 0.3, ZD + 1.0, 0.06), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.15, 0] }));
  g.add(M(rbox(SP + 2 * EB + 1.25, 0.04, ZD + 1.05, 0.02), brass(0.18), { at: [0, 0.3, 0] }));
  // the water under the arch, a strip of glossy blue
  g.add(M(rbox(SP, 0.04, ZD + 0.6, 0.02), paint('#2f6fa0', { roughness: 0.08 }), { at: [0, 0.33, 0] }));

  // end blocks (the masonry at the ends), brick, with stone caps; they glow on "pushes back"
  const bt = brickTex(41, '#b65a3c', 0.6).clone(); bt.repeat.set(1.6, 2.4); bt.needsUpdate = true;
  const blocks = [-1, 1].map((s) => {
    const h = Y0 + RS + DEP + 0.25 - 0.32;
    const mat = new THREE.MeshPhysicalMaterial({ map: bt, roughness: 0.45, clearcoat: 0.6, emissive: new THREE.Color('#3fc8ff'), emissiveIntensity: 0 });
    const b = G(M(rbox(EB, h, ZD + 0.1, 0.04), mat, { at: [0, 0.32 + h / 2, 0] }), M(rbox(EB + 0.1, 0.1, ZD + 0.2, 0.03), matte('#d9ccb1', 0.5), { at: [0, 0.32 + h + 0.05, 0] }));
    at(b, s * (SP / 2 + EB / 2), 0, 0);
    g.add(b);
    return { b, mat, s };
  });
  // the voussoirs: one glossy brick each, with its own material so the squeeze can travel through them
  const P = (th, r = 0) => new THREE.Vector3((SP / 2 + r) * Math.cos(th), Y0 + (RS + r) * Math.sin(th), 0);
  const vous = [];
  for (let i = 0; i < N; i++) {
    const th = Math.PI - (Math.PI * (i + 0.5)) / N, th0 = Math.PI - (Math.PI * i) / N, th1 = Math.PI - (Math.PI * (i + 1)) / N;
    const n = new THREE.Vector3(RS * Math.cos(th), (SP / 2) * Math.sin(th), 0).normalize();
    const wdt = P(th0).distanceTo(P(th1));
    const mat = new THREE.MeshPhysicalMaterial({ color: i % 2 ? '#c4583a' : '#b44c32', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1, emissive: new THREE.Color('#ff9a3c'), emissiveIntensity: 0 });
    const m = M(rbox(wdt - 0.025, DEP, ZD, 0.025), mat);
    m.position.copy(P(th)).addScaledVector(n, DEP / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    g.add(m);
    vous.push({ m, mat, i, home: m.position.clone(), n });
  }
  // the joints between them: thin slabs that flash as the squeeze passes
  const joints = [];
  for (let i = 1; i < N; i++) {
    const th = Math.PI - (Math.PI * i) / N, n = new THREE.Vector3(RS * Math.cos(th), (SP / 2) * Math.sin(th), 0).normalize();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, DEP * 0.96, ZD + 0.04), glow('#ffb45a', 3));
    m.position.copy(P(th)).addScaledVector(n, DEP / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    m.visible = false;
    g.add(m);
    joints.push({ m, i });
  }
  const mid = N / 2;
  const jT = (i) => W.squeeze - 0.1 + Math.abs(i - mid) * 0.045;
  // the line of thrust inside the ring, drawn from the crown outward to each end
  const thrust = [-1, 1].map((s) => {
    const pts = [];
    for (let k = 0; k <= 30; k++) { const th = Math.PI / 2 + s * (Math.PI / 2) * (k / 30) * -1; pts.push(P(th, DEP * 0.5).setZ(ZD / 2 + 0.03)); }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.035, 8, false);
    const m = new THREE.Mesh(geo, glow('#ff8a3a', 3.2));
    g.add(m);
    return { m, n: geo.index.count };
  });
  // a see-through glowing spandrel and deck over the ring
  const sh = new THREE.Shape();
  sh.moveTo(-SP / 2 - EB, Y0 + RS + DEP + 0.25);
  sh.lineTo(-SP / 2, Y0 + RS + DEP + 0.25);
  for (let k = 0; k <= 24; k++) { const p = P(Math.PI - (Math.PI * k) / 24, DEP); if (p.y > Y0 + RS + DEP + 0.25) continue; sh.lineTo(p.x, p.y); }
  sh.lineTo(SP / 2 + EB, Y0 + RS + DEP + 0.25);
  sh.lineTo(SP / 2 + EB, Y0 + RS + DEP + 0.65); sh.lineTo(-SP / 2 - EB, Y0 + RS + DEP + 0.65); sh.lineTo(-SP / 2 - EB, Y0 + RS + DEP + 0.25);
  const ghostGeo = new THREE.ExtrudeGeometry(sh, { depth: ZD, bevelEnabled: false });
  ghostGeo.translate(0, 0, -ZD / 2);
  const ghostMat = xrayMat('#59d8ff', { gain: 0.7, fill: 0.04 });
  g.add(new THREE.Mesh(ghostGeo, ghostMat));
  // arrows: out (red) at both springings, back (cyan) from the end blocks
  const arrow = (color, len) => {
    const a = new THREE.Group(), mat = glow(color, 2.6);
    a.add(M(cyl(0.07, len, 12), mat, { at: [0, len / 2, 0], cast: false }), M(new THREE.ConeGeometry(0.18, 0.34, 16), mat, { at: [0, len + 0.17, 0], cast: false }));
    return a;
  };
  const outs = [-1, 1].map((s) => { const a = arrow('#ff4a3a', 0.9); a.position.set(s * (SP / 2 - 0.25), Y0 + DEP * 0.6, ZD / 2 + 0.35); a.rotation.z = -s * Math.PI / 2; g.add(a); return { a, s }; });
  const backs = [-1, 1].map((s) => { const a = arrow('#3fd8ff', 0.75); a.position.set(s * (SP / 2 + EB + 0.75), Y0 + DEP * 0.6, ZD / 2 + 0.35); a.rotation.z = s * Math.PI / 2; g.add(a); return { a, s }; });

  timed.push((t) => {
    // squeeze: each joint flashes, each brick warms, as the wave passes from the crown outward
    for (const j of joints) { const p = pulse(t, jT(j.i), 0.5); j.m.visible = t >= jT(j.i); j.m.scale.set(1 + 2 * p, 1, 1); }
    for (const v of vous) {
      const p = Math.max(pulse(t, jT(v.i), 0.6), pulse(t, jT(v.i + 1), 0.6));
      const hold = t > W.squeeze ? 0.18 : 0;
      v.mat.emissiveIntensity = Math.min(1.2, hold + 1.1 * p);
      v.m.position.copy(v.home).addScaledVector(v.n, -0.02 * p); // a small push inward as it is squeezed
    }
    for (const th of thrust) th.m.geometry.setDrawRange(0, Math.floor(th.n * ease((t - (W.squeeze + 0.1)) / 0.7)));
    // out: grows on "pushes", throbs on "hard"
    for (const o of outs) { const k = back((t - W.pushes) / 0.3), thr = 1 + 0.25 * pulse(t, W.hard, 0.3); o.a.scale.set(k * thr, k * thr, k * thr); o.a.visible = k > 0.01; }
    // the end blocks shudder on "hard", light up on "masonry", and push back on "pushes back"
    for (const b of blocks) {
      const sh2 = 0.02 * Math.sin((t - W.hard) * 40) * pulse(t, W.hard, 0.25);
      b.b.position.x = b.s * (SP / 2 + EB / 2) + b.s * sh2;
      b.mat.emissiveIntensity = 0.55 * ease((t - W.masonry) / 0.4) + 0.4 * pulse(t, W.pushes2, 0.4);
    }
    for (const o of backs) { const k = back((t - W.pushes2) / 0.3); o.a.scale.setScalar(k); o.a.visible = k > 0.01; }
    ghostMat.uniforms.uGain.value = 0.7 + 0.3 * Math.sin(t * 2.0);
  });

  const C = [0, 1.45, 0];
  const shots = [
    { name: 'reveal: the bricks squeeze, the ends push out, the masonry pushes back', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.008,
      T: [CUT.s8, W.bricks, W.other, W.pushes, W.ends, W.pushes2, CUT.s9],
      pos: [[7.5, 4.2, 15.5], [5.0, 3.4, 13.8], [2.0, 3.0, 13.0], [-3.6, 2.3, 10.4], [-4.4, 2.5, 11.4], [1.6, 3.4, 15.4], [2.6, 3.6, 16.0]],
      look: [C, [0, 1.5, 0], [0, 1.45, 0], [-1.3, 1.25, 0.3], [-1.1, 1.3, 0.3], [0.3, 1.35, 0], [0.4, 1.35, 0]],
      fov: [32, 32, 32, 32, 32, 32, 32], focus: [17.3, 14.6, 13.3, 10.3, 11.6, 15.5, 16.2], K: 55, band: 0.06 },
  ];
  const labels = [
    ['SQUEEZE', { at: [0, Y0 + RS + DEP + 1.2, 0.5], from: W.squeeze, to: W.pushes - 0.2, size: 0.06, rim: '#ffb45a' }],
    ['PUSHES OUT', { at: [-SP / 2 - 0.4, Y0 - 0.55, ZD / 2 + 0.5], from: W.out, to: W.masonry - 0.1, size: 0.055, rim: '#ff6b5a' }],
    ['PUSHES BACK', { at: [0.5, Y0 + RS + DEP + 1.1, 0.5], from: W.pushes2, to: CUT.s9 - 0.05, size: 0.055, icon: 'tick' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
