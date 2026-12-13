// 103 place: the front of the grand hotel, late afternoon (CUT.arrive to CUT.suite), ONE flight:
//   low on the pavement as three scrap dealers in bowler hats walk in from the right ("dealers"), the doorman salutes,
//   then the camera rises to the canopy's gold letters GRAND HOTEL ("grand hotel").
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, lathe, pebbles, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { paverTex } from '@kit/toy/town.js';
import { makeCast, makeStickman } from '@kit/actor';
import { POISSON, DEALERS, BELLBOY, parisLamp, morrisColumn, poster } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HOTEL = { ...sunAt(MOOD.GOLDEN, -38, 24), hazeD: 0.006 };
const ZF = -4; // the facade

function facadeTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#ecdcbc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,120,90,0.3)'; c.lineWidth = 2;
    for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    // one floor: two tall windows with shutters, a balcony rail, a cornice
    for (const x of [64, 320]) {
      c.fillStyle = '#d8c39c'; c.fillRect(x - 14, 60, 156, 330);
      const lit = r() < 0.4;
      c.fillStyle = lit ? '#f2c880' : '#55627a'; c.fillRect(x, 80, 128, 280);
      c.fillStyle = '#ecdcbc'; c.fillRect(x + 60, 80, 8, 280); c.fillRect(x, 200, 128, 6);
      c.fillStyle = '#2a2e34'; c.fillRect(x - 16, 330, 160, 8); for (let i = 0; i < 13; i++) c.fillRect(x - 12 + i * 12, 338, 4, 50); c.fillRect(x - 16, 384, 160, 6);
    }
    c.fillStyle = '#d2bd94'; c.fillRect(0, 470, w, 22); c.fillStyle = '#c4ad82'; c.fillRect(0, 492, w, 8);
  }, { repeat: [5, 3] });
}

export function buildHotel() {
  const g = new THREE.Group(), timed = [];
  // ---- pavement, kerb, street ----
  g.add(M(new THREE.PlaneGeometry(40, 8), mapped(paverTex('#c2b6a2', 9, [26, 6]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -0.5], cast: false }));
  g.add(M(rbox(40, 0.16, 0.3, 0.02), matte('#a49e92', 0.8), { at: [0, 0.0, 3.5] }));
  g.add(M(new THREE.PlaneGeometry(40, 20), matte('#4e4a48', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.04, 13.6], cast: false }));
  g.add(pebbles([-8, -3, 8, 3], 300, 5, ['#a09684', '#8a8070', '#c2b8a4']));

  // ---- the hotel front ----
  g.add(M(new THREE.BoxGeometry(26, 14, 1), mapped(facadeTex(3), 0.8), { at: [0, 7, ZF - 0.5] }));
  g.add(M(rbox(26, 3.6, 0.3, 0.04), paint('#d8c49c', { roughness: 0.5 }), { at: [0, 1.8, ZF + 0.12] })); // the rusticated ground floor
  for (let x = -12; x <= 12; x += 2.4) if (Math.abs(x) > 2) g.add(M(rbox(0.2, 3.6, 0.1, 0.02), paint('#c9b48a', { roughness: 0.5 }), { at: [x, 1.8, ZF + 0.3] }));
  // windows of the restaurant either side, lit
  const warm = new THREE.MeshStandardMaterial({ color: '#f6d29a', emissive: '#f0b060', emissiveIntensity: 0.45, roughness: 0.1 });
  for (const x of [-4.8, -7.2, 4.8, 7.2]) {
    g.add(M(new THREE.PlaneGeometry(1.6, 2.4), warm, { at: [x, 1.65, ZF + 0.29], cast: false }));
    g.add(M(rbox(1.8, 0.12, 0.16, 0.02), brass(0.3), { at: [x, 2.92, ZF + 0.34] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.36, 2.5, 0.06, 0.02), paint('#7a2e2a', { roughness: 0.6 }), { at: [x + s * 0.92, 1.65, ZF + 0.33] })); // curtains
  }
  // the entrance: an arch with glazed doors and a fanlight
  g.add(M(rbox(3.0, 3.4, 0.2, 0.04), paint('#3a2a22', { roughness: 0.35 }), { at: [0, 1.7, ZF + 0.3] }));
  for (const x of [-0.65, 0.65]) {
    g.add(M(new THREE.PlaneGeometry(1.1, 2.6), warm, { at: [x, 1.35, ZF + 0.42], cast: false }));
    g.add(M(rbox(0.05, 1.2, 0.05, 0.02), brass(0.2), { at: [x + (x < 0 ? 0.45 : -0.45), 1.2, ZF + 0.47] }));
  }
  g.add(M(new THREE.CircleGeometry(1.25, 24, 0, Math.PI), warm, { at: [0, 2.75, ZF + 0.41], cast: false }));
  // the canopy: an iron frame with glass, on two brass-capped columns, GRAND HOTEL in gold on its front edge
  const iron = paint('#22262a', { roughness: 0.35 });
  g.add(M(rbox(3.6, 0.12, 2.6, 0.02), iron, { at: [0, 3.5, ZF + 1.3] }));
  g.add(M(new THREE.PlaneGeometry(3.4, 2.4), glass('#e8f0f4', 0.5), { at: [0, 3.57, ZF + 1.3], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-1.6, 1.6]) {
    g.add(M(cyl(0.07, 3.5, 12), iron, { at: [x, 1.75, ZF + 2.5] }));
    g.add(M(new THREE.SphereGeometry(0.1, 12, 8), brass(0.2), { at: [x, 3.62, ZF + 2.5] }));
  }
  const letters = canvasTex(1024, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f2c060'; c.font = `bold 118px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRAND HÔTEL', w / 2, h / 2 + 6); });
  g.add(M(new THREE.PlaneGeometry(2.9, 0.55), new THREE.MeshStandardMaterial({ map: letters, transparent: true, roughness: 0.25, metalness: 0.7, emissive: '#f0b050', emissiveIntensity: 0.25, emissiveMap: letters }), { at: [0, 3.92, ZF + 2.62], cast: false }));
  g.add(M(rbox(3.6, 0.06, 0.06, 0.01), brass(0.2), { at: [0, 3.6, ZF + 2.62] }));
  // the red carpet with brass rods, two bay trees in tubs, lamps, a poster column
  g.add(M(new THREE.PlaneGeometry(1.7, 7.0), matte('#a3262a', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, ZF + 3.5], cast: false }));
  for (const x of [-1.25, 1.25]) {
    g.add(M(rbox(0.55, 0.55, 0.55, 0.04), paint('#2f4a3e', { roughness: 0.3 }), { at: [x, 0.275, ZF + 0.75] }));
    g.add(M(cyl(0.025, 0.8, 8), matte('#5a3a22'), { at: [x, 0.9, ZF + 0.75] }));
    g.add(M(new THREE.SphereGeometry(0.42, 16, 12), paint('#4f7a3a', { roughness: 0.6 }), { at: [x, 1.6, ZF + 0.75] }));
  }
  for (const x of [-3.2, 3.2]) g.add(at(parisLamp(3.8, true), x, 0, 2.6));
  const column = morrisColumn([
    poster('#c23a34', '#fbf3e0', [{ t: 'FOLIES', s: 44, y: 0.3 }, { t: 'BERGÈRE', s: 34, y: 0.45 }]),
    poster('#f2e6c8', '#1d1c24', [{ t: 'EXPOSITION', s: 32, y: 0.3 }, { t: '1925', s: 54, y: 0.46 }]),
    poster('#2f6aa0', '#fbf3e0', [{ t: 'BAL', s: 50, y: 0.3 }, { t: 'MUSETTE', s: 34, y: 0.45 }]),
  ]);
  g.add(at(column, -6.0, 0, 1.6, 0.6));
  // a luggage trolley by the door
  const trolley = new THREE.Group();
  trolley.add(M(rbox(0.9, 0.06, 0.55, 0.02), brass(0.25), { at: [0, 0.32, 0] }));
  for (const s of [-1, 1]) trolley.add(M(cyl(0.02, 1.1, 8), brass(0.25), { at: [s * 0.42, 0.85, 0] }), M(cyl(0.09, 0.04, 14), matte('#1d1c22'), { at: [s * 0.36, 0.09, 0], rot: [Math.PI / 2, 0, 0] }));
  trolley.add(M(new THREE.TorusGeometry(0.42, 0.02, 8, 24, Math.PI), brass(0.25), { at: [0, 1.4, 0] }));
  trolley.add(M(rbox(0.6, 0.36, 0.4, 0.03), paint('#8a5a34', { roughness: 0.4 }), { at: [-0.05, 0.53, 0] }), M(rbox(0.46, 0.26, 0.32, 0.03), paint('#2f5a46', { roughness: 0.4 }), { at: [0.02, 0.84, 0] }));
  g.add(at(trolley, -2.3, 0, ZF + 0.9, 0.2));

  // ---- the cast ----
  const cast = makeCast(g);
  const go = (name, look, start, mid, end, t0) => {
    const r = cast.add(name, makeStickman(look), { at: start, yaw: -Math.PI / 2, face: 'happy' });
    r.at(t0).walkTo(mid, { speed: 1.3 });
    if (end) r.at(t0 + Math.hypot(mid[0] - start[0], mid[2] - start[2]) / 1.3 + 0.15).walkTo(end, { speed: 1.2 });
    return r;
  };
  const d1 = go('dealer1', DEALERS[0], [5.6, 0, 0.35], [0.75, 0, 0.35], [0.45, 0, -2.6], 10.6);
  const d2 = go('dealer2', DEALERS[1], [6.9, 0, 0.6], [2.3, 0, 0.6], null, 10.6);
  const ps = go('poisson', POISSON, [8.2, 0, 0.3], [3.6, 0, 0.3], null, 10.6);
  d1.at(W.dealers).lookAt([0, 3.9, -1.4], { dur: 1.2 }).face('smug');
  d2.at(W.grand).face('wide');
  ps.at(W.hotel - 0.3).lookAt([0, 3.9, -1.4], { dur: 1.0 }).face('wide');
  const boy = cast.add('bellboy', makeStickman(BELLBOY), { at: [-1.0, 0, ZF + 1.5], yaw: 0.7, face: 'happy' });
  boy.at(W.dealers - 0.2).salute(1.6, { hand: 'R' });

  timed.push((t) => cast.update(t));
  const shots = [
    { name: 'hotel: the dealers arrive, the canopy says GRAND HOTEL', from: CUT.arrive, to: CUT.suite, in: 'cut', mood: HOTEL, shadow: 14, pace: 'push', drift: 0.04,
      T: [CUT.arrive, W.dealers, W.hotel, CUT.suite],
      pos: [[-1.7, 1.3, 4.6], [-1.35, 1.35, 4.15], [-0.7, 1.4, 6.2], [-0.66, 1.4, 6.4]],
      look: [[2.8, 1.4, 0.3], [1.6, 1.5, 0.0], [0.0, 3.15, -1.4], [0.0, 3.2, -1.4]],
      fov: [44, 42, 50, 50], focus: [5.6, 5.0, 8.3, 8.5], K: 40, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
