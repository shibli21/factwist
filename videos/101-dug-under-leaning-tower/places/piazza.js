// 101 place: the Campo dei Miracoli in Pisa, the tower inside its works fence. Most of the video happens here, in
// several flights and three colour worlds (bright Tuscan day, cold blue frost, violet night).
//
//   buildPiazza() -> { g, update(t), shots, cast }
//
// Local space: the tower's base centre at the origin, y up. The tower leans toward +x (south). The camera side is +z.
// The works sit on the north side (-x): the lead pile on its concrete collar, the lean gauge, the freezing pipes, the
// drill rig. The fence runs round the tower at 14 m with its gate at +z. Far behind: the cathedral, the town, the hills.
// The joke tower ("the Straight Tower of Pisa") and its ticket booth stand off to the east, at x = 90.
// Everything in update() is a pure function of t.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, metal, steel, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, rng, grassTex, signTex, drum, crate, sandbags, ladder, workStand, lampPole, pebbles, tufts, forestHill, tree } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, makeCrowd } from '@kit/actor';
import { makeTower } from '../tower.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- the colour worlds ----------------------------------------------------------
export const DAY = sunAt(MOOD.R_DAY, -38, 40); // a high sun from the south-east, lighting the tower's camera side
export const COLD = sunAt(MOOD.R_COLD, -30, 26);
export const NIGHT = sunAt(MOOD.R_NIGHT, -30, 40);

// ---- the story's numbers ---------------------------------------------------------
// The lean in degrees: 5.5 at the start; barely changes under the lead; a little further on Black September; back to
// about 4 as the drills take soil out (the real tower went from about 5.5 to just under 4 degrees, 1990 to 2001).
export function leanAt(t) {
  let a = 5.5;
  a -= 0.06 * ease(seg(t, W.barely - 0.3, W.moved + 0.2)); // "It barely moved"
  a += 0.5 * ease(seg(t, W.night + 0.8, W.further + 0.3)); // Black September (shown larger than life on the gauge)
  a -= 1.94 * ease(seg(t, W.slowly - 0.2, W.y2001 + 1.6)); // the drills: it stands up
  return a;
}
const PALLET_T = [W.stacked, W.stacked + 0.55, W.stacked + 1.1, W.lead - 0.2, W.lead + 0.35, W.high + 0.25]; // the crane lowers six pallets
const MORE_T = [W.piled - 0.2, W.piled + 0.45]; // and two more on Black September
const LEAD_GONE = CUT.cafe + 0.5; // the lead goes once the tower is safe (nobody sees the piazza from the cafe to "stopped")

export function buildPiazza() {
  const g = new THREE.Group();
  const onGravel = (x, z) => { const r = Math.hypot(x, z); return (r > 9.2 && r < 16.5) || (Math.abs(x) < 2.25 && z > 14 && z < 74) || (Math.abs(z - 30) < 2.25 && x > 3 && x < 93); };
  const groundY = (x, z) => (onGravel(x, z) ? 0.012 : 0);
  const cast = makeCast(g, { ground: groundY });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const R = rng(101);

  // ---- ground: lawn, gravel paths, a stone kerb round the tower ----
  const lawn = mapped(grassTex(7, '#5f9a3e', [70, 70]), 0.9);
  const ground = M(new THREE.PlaneGeometry(520, 520), lawn, { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(ground);
  const gravel = mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d9cdb4'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) { c.fillStyle = ['#c7b99c', '#e8dfca', '#b8a98c', '#efe7d6'][i % 4]; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }, { repeat: [14, 14] }), 0.95);
  g.add(M(new THREE.RingGeometry(9.2, 16.5, 96), gravel, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4.5, 60), gravel, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.011, 44], cast: false })); // the path to the gate
  g.add(M(new THREE.PlaneGeometry(90, 4.5), gravel, { rot: [-Math.PI / 2, 0, 0], at: [48, 0.011, 30], cast: false })); // the path east
  g.add(M(new THREE.TorusGeometry(9.15, 0.18, 6, 96), matte('#cfc6b6', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.05, 0] }));

  // ---- the tower ----
  const tower = makeTower();
  g.add(tower.g);

  // ---- the cathedral behind (west), the town, the hills ----
  const stripes = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#efe7da'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) { c.fillStyle = (y / 22) % 2 ? '#e9e1d3' : '#9aa79a'; c.fillRect(0, y, w, 7); }
    c.fillStyle = '#3a3140';
    for (let i = 0; i < 14; i++) { const x = 30 + i * 70; c.beginPath(); c.moveTo(x, 330); c.lineTo(x, 200); c.arc(x + 18, 200, 18, Math.PI, 0); c.lineTo(x + 36, 330); c.fill(); }
  });
  const duomo = G(
    M(new THREE.BoxGeometry(84, 26, 24), mapped(stripes, 0.6), { at: [0, 13, 0] }),
    M(new THREE.BoxGeometry(30, 22, 52), mapped(stripes, 0.6), { at: [10, 11, 0] }), // the transept
    M(new THREE.CylinderGeometry(8, 9, 8, 24), paint('#eee6d8', { roughness: 0.5, clearcoat: 0.2 }), { at: [10, 30, 0] }),
    M(new THREE.SphereGeometry(8.4, 24, 12, 0, TAU, 0, Math.PI / 2), paint('#b9703f', { roughness: 0.45, clearcoat: 0.4 }), { at: [10, 34, 0] }),
    M(new THREE.CylinderGeometry(0.6, 1.6, 4, 12), paint('#eee6d8'), { at: [10, 44, 0] }),
  );
  [[-42, 32], [-42, -12], [-42, 12]].forEach(([x, z]) => duomo.add(M(new THREE.BoxGeometry(1.2, 30, 1.2), paint('#efe7da'), { at: [x, 15, z] })));
  // roofs: low red gables over the nave
  const roof = new THREE.CylinderGeometry(0.01, 13, 6, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 6);
  duomo.add(M(roof.clone().scale(14, 1, 1), matte('#a85a3a', 0.7), { at: [0, 28.5, 0] }));
  at(duomo, -74, 0, -64);
  g.add(duomo);
  // the town: rows of ochre, cream and pink houses with terracotta roofs
  const houseCols = ['#e3c08a', '#efdcb8', '#d99a7a', '#e8cf9a', '#c98f62', '#f0e2c2'];
  const winTex = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5b4a40';
    for (let y = 18; y < h; y += 42) for (let x = 14; x < w; x += 36) c.fillRect(x, y, 14, 22);
  }, { repeat: [1, 1] });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
    const w = 9 + R() * 8, h = 8 + R() * 10, d = 9;
    const x = -190 + i * 15 + R() * 4, z = -128 - row * 16 + R() * 3;
    const hm = new THREE.MeshStandardMaterial({ map: winTex, color: houseCols[(i + row) % houseCols.length], roughness: 0.85 });
    g.add(M(new THREE.BoxGeometry(w, h, d), hm, { at: [x, h / 2, z], cast: false }));
    g.add(M(new THREE.CylinderGeometry(0.01, d * 0.62, w, 4, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.45, 1), matte('#b5552f', 0.7), { at: [x, h + 1.4, z], cast: false }));
  }
  // the old city wall along the north side, and cypresses
  g.add(M(new THREE.BoxGeometry(420, 7, 3), matte('#c9a874', 0.85), { at: [0, 3.5, -104], cast: false }));
  for (let i = 0; i < 40; i++) g.add(M(new THREE.BoxGeometry(1.6, 1.2, 3.2), matte('#c9a874', 0.85), { at: [-200 + i * 10.4, 7.6, -104], cast: false }));
  const cypress = (x, z, h = 12) => G(M(new THREE.ConeGeometry(1.5, h, 10), matte('#2f5a33', 0.8), { at: [x, h / 2 + 1, z] }), M(cyl(0.25, 1.2, 8), matte('#5a4030'), { at: [x, 0.6, z] }));
  [[60, -60], [68, -64], [76, -58], [-30, -88], [-22, -92], [110, -40], [118, -48], [-120, 30], [-112, 36]].forEach(([x, z]) => g.add(cypress(x, z, 10 + R() * 5)));
  const hills = forestHill({ w: 520, h: 40, d: 80, trees: 900, seed: 5, base: '#4f7a45' });
  at(hills, 0, 0, -260);
  g.add(hills);

  // ---- the works fence round the tower, and its gate at +z ----
  const fenceMat = paint('#2f6b4f', { roughness: 0.4, clearcoat: 0.5 });
  const FR = 14;
  const posts = [], rails = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU;
    if (Math.abs(a - Math.PI / 2) < 0.12) continue; // the gate opening
    posts.push(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 8).translate(Math.cos(a) * FR, 0.95, Math.sin(a) * FR));
    const a2 = ((i + 1) / 44) * TAU;
    if (Math.abs(a2 - Math.PI / 2) < 0.12 || Math.abs((a + a2) / 2 - Math.PI / 2) < 0.12) continue;
    const p0 = V(Math.cos(a) * FR, 0, Math.sin(a) * FR), p1 = V(Math.cos(a2) * FR, 0, Math.sin(a2) * FR);
    for (const y of [0.45, 1.75]) {
      const len = p0.distanceTo(p1);
      const r = new THREE.BoxGeometry(len, 0.07, 0.05);
      r.rotateY(-Math.atan2(p1.z - p0.z, p1.x - p0.x));
      r.translate((p0.x + p1.x) / 2, y, (p0.z + p1.z) / 2);
      rails.push(r);
    }
    // mesh panel between posts
    const pn = new THREE.PlaneGeometry(p0.distanceTo(p1), 1.3);
    pn.rotateY(-Math.atan2(p1.z - p0.z, p1.x - p0.x));
    pn.translate((p0.x + p1.x) / 2, 1.1, (p0.z + p1.z) / 2);
    rails.push(pn);
  }
  g.add(M(mergeGeometries(posts), fenceMat));
  const meshTex = canvasTex(64, 64, (c, w, h) => { c.strokeStyle = '#2f6b4f'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [10, 6] });
  g.add(M(mergeGeometries(rails.slice(0, rails.length)), new THREE.MeshStandardMaterial({ color: '#2f6b4f', map: meshTex, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, roughness: 0.5 })));
  // gate: two leaves hinged at x = -1.6 and +1.6, z = 14; the left one carries the CLOSED sign
  const gate = { L: new THREE.Group(), Rr: new THREE.Group() };
  const leaf = (sign) => {
    const lg = new THREE.Group();
    lg.add(M(rbox(1.55, 0.08, 0.06, 0.02), fenceMat, { at: [sign * 0.8, 0.4, 0] }));
    lg.add(M(rbox(1.55, 0.08, 0.06, 0.02), fenceMat, { at: [sign * 0.8, 1.8, 0] }));
    for (let k = 0; k < 7; k++) lg.add(M(cyl(0.025, 1.45, 6), fenceMat, { at: [sign * (0.1 + k * 0.23), 1.1, 0] }));
    return lg;
  };
  gate.L.add(leaf(1)); gate.Rr.add(leaf(-1));
  gate.L.position.set(-1.6, 0, FR); gate.Rr.position.set(1.6, 0, FR);
  const closedSign = M(new THREE.PlaneGeometry(1.25, 0.62), mapped(signTex(['TORRE CHIUSA', { t: 'CLOSED', size: 1.2 }], { w: 512, h: 256, bg: '#f3e9cf', fg: '#b3261e', border: '#b3261e' }), 0.6), { at: [0.8, 1.15, 0.05] });
  gate.L.add(closedSign);
  const openSign = M(new THREE.PlaneGeometry(1.25, 0.62), mapped(signTex(['TORRE APERTA', { t: 'OPEN', size: 1.2 }], { w: 512, h: 256, bg: '#eaf4e0', fg: '#2f7a3a', border: '#2f7a3a' }), 0.6), { at: [0.8, 1.15, 0.05] });
  gate.L.add(openSign);
  gate.L.userData.floats = gate.Rr.userData.floats = true; // (hung on their posts)
  g.add(gate.L, gate.Rr);
  for (const x of [-1.75, 1.75]) g.add(M(cyl(0.11, 2.2, 10), fenceMat, { at: [x, 1.1, FR] }), M(new THREE.SphereGeometry(0.15, 10, 8), brass(0.25), { at: [x, 2.28, FR] }));
  // the ticket kiosk and a notice board outside the gate
  const kiosk = G(
    M(rbox(2.2, 2.4, 1.6, 0.06), paint('#d8a23a', { roughness: 0.35 }), { at: [0, 1.2, 0] }),
    M(rbox(2.5, 0.2, 1.9, 0.05), paint('#9c2a22'), { at: [0, 2.5, 0] }),
    M(new THREE.PlaneGeometry(1.4, 0.5), mapped(signTex(['BIGLIETTI', 'TICKETS'], { w: 512, h: 180, bg: '#f6efdd' }), 0.6), { at: [0, 1.95, 0.81] }),
    M(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshPhysicalMaterial({ color: '#9ec7d8', roughness: 0.05, transmission: 0, clearcoat: 1 }), { at: [0, 1.25, 0.81] }),
  );
  at(kiosk, 6.5, 0, 19.5, -0.3);
  g.add(kiosk);

  // ---- the lean gauge: a plumb line from the tower's first gallery into a dial on a stand ----
  // (Ricks Clips shows a mechanism with instruments in the world. The real tower was watched with plumb lines and
  // inclinometers; this dial makes the change readable.)
  const ATTACH = V(-5.9, 11.6, 5.05); // on the tower's north-east face, in the tower's own frame
  const dialTex = canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    const cx = w / 2, cy = h * 0.86, r = h * 0.66;
    // the red zone
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -Math.PI * 0.42, -Math.PI * 0.08); c.closePath(); c.fillStyle = '#d8453a'; c.fill();
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -Math.PI * 0.92, -Math.PI * 0.58); c.closePath(); c.fillStyle = '#5aa05a'; c.fill();
    c.beginPath(); c.arc(cx, cy, r * 0.8, -Math.PI, 0); c.fillStyle = '#f4ecd8'; c.fill();
    c.strokeStyle = '#2a2430'; c.lineWidth = 6;
    for (let i = 0; i <= 20; i++) {
      const a = -Math.PI + (i / 20) * Math.PI, l = i % 5 ? 0.9 : 0.8;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke();
    }
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = `900 ${h * 0.13}px Poppins, Arial Black, sans-serif`;
    c.fillText('LEAN', cx, h * 0.62);
    c.font = `900 ${h * 0.08}px Poppins, Arial Black, sans-serif`;
    c.fillText('SAFE', cx - r * 0.62, h * 0.27);
    c.fillStyle = '#b3261e';
    c.fillText('DANGER', cx + r * 0.58, h * 0.27);
  });
  const gaugeG = new THREE.Group();
  const dialW = 2.6, dialH = dialW * (640 / 1024);
  gaugeG.add(M(rbox(dialW + 0.2, dialH + 0.2, 0.16, 0.05), paint('#2f3a4a', { roughness: 0.3 }), { at: [0, 0, -0.1] }));
  gaugeG.add(M(new THREE.PlaneGeometry(dialW, dialH), mapped(dialTex, 0.5), { at: [0, 0, 0.0] }));
  for (const x of [-1.1, 1.1]) gaugeG.add(M(cyl(0.07, 2.2, 8), steel(0.3), { at: [x, -1.2, -0.12] }));
  const needle = new THREE.Group();
  needle.add(M(new THREE.BoxGeometry(0.06, dialH * 0.64, 0.03), paint('#1d1a22'), { at: [0, dialH * 0.32, 0.03] }));
  needle.add(M(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16).rotateX(Math.PI / 2), brass(0.2), { at: [0, 0, 0.04] }));
  needle.position.set(0, -dialH * 0.36, 0.02);
  gaugeG.add(needle);
  const gaugeAt = V(-9.6, 2.25, 9.4);
  gaugeG.position.copy(gaugeAt);
  gaugeG.rotation.y = 0.35;
  g.add(gaugeG);
  // the plumb line: from the attach point straight down to a brass bob above the gauge's pulley
  const line = M(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), metal('#d8d2c4', 0.3), { cast: false });
  const bob = M(lathe([[0, 0], [0.12, 0.2], [0.09, 0.32], [0, 0.36]], 16), brass(0.18));
  g.add(line, bob);
  const needleAngle = (lean) => THREE.MathUtils.degToRad(THREE.MathUtils.clamp((lean - 4.7) * 70, -85, 85)); // 4.0 safe (left), 6.0 danger (right)

  // ---- the concrete collar on the north side and the lead pile on it ----
  const collar = M(new THREE.CylinderGeometry(11.6, 11.6, 0.9, 48, 1, false, Math.PI * 0.62, Math.PI * 0.76), matte('#a9a49a', 0.85), { at: [0, 0.45, 0] });
  g.add(collar);
  const leadMat = metal('#6c7078', 0.46, { metalness: 0.75 });
  const pallets = [];
  const palletSpots = [[-10.3, -2.4], [-10.3, -0.3], [-10.3, 1.8], [-10.3, 3.9], [-10.1, -4.5], [-9.9, 6.0], [-10.4, 8.0], [-10.4, -6.6]];
  palletSpots.forEach(([x, z], i) => {
    const pg = new THREE.Group();
    pg.add(M(rbox(1.5, 0.14, 1.5, 0.02), matte('#a07a4c', 0.8), { at: [0, 0.07, 0] }));
    for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) {
      const ingot = M(rbox(l % 2 ? 1.36 : 0.32, 0.16, l % 2 ? 0.32 : 1.36, 0.03), leadMat);
      ingot.position.set(l % 2 ? 0 : -0.52 + k * 0.35, 0.22 + l * 0.17, l % 2 ? -0.52 + k * 0.35 : 0);
      pg.add(ingot);
    }
    pg.add(M(new THREE.PlaneGeometry(0.9, 0.36), mapped(signTex([i < 6 ? '100 T' : '+150 T'], { w: 256, h: 100, bg: '#f2d23c', fg: '#1d1a22', border: null }), 0.6), { at: [0, 0.5, 0.76] }));
    pg.rotation.y = Math.atan2(-x, -z) + Math.PI / 2;
    pg.userData.home = V(x, 0.9, z);
    pg.userData.floats = true; // (lowered on the crane's hook, then resting on the collar)
    pg.userData.t0 = i < 6 ? PALLET_T[i] : MORE_T[i - 6];
    g.add(pg);
    pallets.push(pg);
  });
  // the mobile crane that lowers them: a yellow truck with a boom and a hook
  const crane = new THREE.Group();
  const yellow = paint('#f0b323', { roughness: 0.3 });
  crane.add(M(rbox(6, 1.4, 2.6, 0.12), yellow, { at: [0, 1.4, 0] }));
  crane.add(M(rbox(1.8, 1.6, 2.4, 0.12), yellow, { at: [3.6, 2.4, 0] }));
  crane.add(M(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshPhysicalMaterial({ color: '#8fc0d8', roughness: 0.05, clearcoat: 1 }), { at: [4.51, 2.6, 0], rot: [0, Math.PI / 2, 0] }));
  for (const x of [-2, 0, 2.2]) for (const z of [-1.35, 1.35]) crane.add(M(cyl(0.55, 0.45, 18).rotateX(Math.PI / 2), matte('#1d1a22', 0.7), { at: [x, 0.55, z] }));
  const boom = new THREE.Group();
  boom.add(M(rbox(0.6, 0.6, 14, 0.06), yellow, { at: [0, 0, 7] }));
  for (let k = 0; k < 7; k++) boom.add(M(new THREE.BoxGeometry(0.64, 0.05, 0.05), steel(), { at: [0, 0.31, 1 + k * 2] }));
  boom.position.set(-1.5, 2.3, 0);
  crane.add(boom);
  at(crane, -24, 0, 4, 0);
  crane.rotation.y = -Math.PI / 2 + 0.25;
  g.add(crane);
  const hookLine = M(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), steel(0.4), { cast: false });
  const hook = M(lathe([[0, 0], [0.18, 0.05], [0.18, 0.3], [0, 0.35]], 12), metal('#c9372c', 0.35));
  hook.userData.floats = hookLine.userData.floats = true;
  g.add(hookLine, hook);

  // ---- the freezing: pipes round the north foot, frost spreading, cold fog ----
  const pipeMat = steel(0.22);
  const frostPipes = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.7 + (i / 8) * 0.6);
    const r = 10.4;
    frostPipes.add(M(cyl(0.1, 1.6, 10), pipeMat, { at: [Math.cos(a) * r, 0.8, Math.sin(a) * r] }));
    frostPipes.add(M(new THREE.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), pipeMat, { at: [Math.cos(a) * r + 0.22, 1.6, Math.sin(a) * r] }));
  }
  frostPipes.add(M(new THREE.TorusGeometry(10.4, 0.08, 6, 64, Math.PI * 0.62), pipeMat, { at: [0, 1.82, 0], rot: [Math.PI / 2, 0, Math.PI * 0.69] }));
  g.add(frostPipes);
  const tank = G(M(cyl(0.9, 3.2, 20), paint('#d9e6ef', { roughness: 0.2 }), { at: [0, 1.6, 0] }), M(new THREE.PlaneGeometry(1.0, 1.3), mapped(signTex(['N₂', 'LIQUID', 'NITROGEN'], { w: 256, h: 320, bg: '#2a6fb3', fg: '#ffffff', border: null }), 0.5), { at: [0, 1.9, 0.91] }));
  at(tank, -13.6, 0, -6.4, -0.97);
  g.add(tank);
  const frostMat = paint('#e4f6ff', { roughness: 0.2, clearcoat: 1, emissive: '#a8dcff', emissiveIntensity: 0.35, envMapIntensity: 1.2 });
  const frost = [];
  // frost on the lawn beyond the tank (on the pale gravel it read as blobs; on the green it reads), spreading out from it
  const FROST = [[-15, -11, 2.2], [-13.2, -12.2, 1.8], [-17, -8.4, 2.0], [-16.2, -13, 1.6], [-18.4, -10.6, 1.9], [-14.2, -14.2, 1.5], [-12, -13.6, 1.4], [-19.6, -7.6, 1.6], [-11.4, -11.2, 1.2]];
  for (let i = 0; i < FROST.length; i++) {
    const [x, z, rad] = FROST[i];
    const f = M(new THREE.SphereGeometry(rad, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), frostMat, { scale: [1, 0.03, 1], at: [x, 0.004 + i * 0.0015, z], cast: false });
    f.userData.d = Math.hypot(x + 13.6, z + 6.4) * 1.4; // farther from the tank, later
    g.add(f);
    frost.push(f);
  }
  const fog = smoke({ at: (b) => [-15 + 2.2 * Math.sin(b * 7.1), 0.3, -10.5 + 2.6 * Math.sin(b * 3.3)], rate: 14, life: 3.4, rise: 0.22, drift: [0.35, 0.2], size: [1.0, 3.4], color: '#eef8ff', opacity: 0.5, spread: 1.2, seed: 11, from: W.froze - 0.4, to: CUT.drills, soft: true });
  g.add(fog.g);
  const frostAmount = (t) => (t >= CUT.night - 0.01 ? 0 : ease(seg(t, W.froze - 0.2, W.down + 0.3))); // thawed by the night (a cut)

  // ---- the drill rig on the north side: a tracked base, a mast, the drill tube angled in under the tower ----
  const rig = new THREE.Group();
  const orange = paint('#e2652a', { roughness: 0.3 });
  rig.add(M(rbox(3.4, 0.8, 2.4, 0.1), matte('#2b2a30', 0.6), { at: [0, 0.4, 0] }));
  for (const z of [-1.1, 1.1]) rig.add(M(rbox(3.8, 0.7, 0.5, 0.25), matte('#1d1c22', 0.6), { at: [0, 0.35, z] }));
  rig.add(M(rbox(2.4, 1.3, 2.0, 0.1), orange, { at: [-0.3, 1.45, 0] }));
  rig.add(M(rbox(0.9, 1.1, 0.9, 0.08), new THREE.MeshPhysicalMaterial({ color: '#2b3e4a', roughness: 0.1, clearcoat: 1 }), { at: [-0.9, 2.6, 0.5] }));
  rig.add(M(new THREE.PlaneGeometry(1.4, 0.4), mapped(signTex(['SOTTOSCAVO'], { w: 512, h: 140, bg: '#f2d23c', fg: '#1d1a22', border: null }), 0.6), { at: [-0.3, 1.5, 1.01] }));
  // the mast and the tube, tilted down toward the tower (+x)
  const mast = new THREE.Group();
  mast.add(M(rbox(0.36, 7.5, 0.36, 0.04), orange, { at: [0, 3.75, 0] }));
  for (let k = 0; k < 6; k++) mast.add(M(new THREE.BoxGeometry(0.4, 0.06, 0.4), steel(), { at: [0, 0.6 + k * 1.2, 0] }));
  const tube = new THREE.Group(); // slides along the mast's axis (local -y = into the ground)
  tube.add(M(cyl(0.14, 7.8, 14), steel(0.18), { at: [0, 3.9, 0.3] }));
  tube.add(M(cyl(0.2, 0.5, 14), brass(0.22), { at: [0, 7.6, 0.3] }));
  const core = M(cyl(0.17, 1.3, 12), matte('#6e4a2a', 0.95), { at: [0, -0.65, 0.3] }); // the soil core, at the tube's lower end
  tube.add(core);
  mast.add(tube);
  mast.position.set(1.6, 0.8, 0);
  mast.rotation.z = 0.62; // about 35 degrees off vertical, down toward the tower
  rig.add(mast);
  const RIG = V(-17.2, 0, 6.6);
  at(rig, RIG.x, 0, RIG.z, 0.12);
  g.add(rig);
  // the bucket that takes the soil
  const bucket = new THREE.Group();
  bucket.add(M(lathe([[0, 0], [0.24, 0], [0.3, 0.42], [0.31, 0.44], [0, 0.44]], 20), paint('#2a7ab8', { roughness: 0.3 })));
  const soil = M(cyl(0.27, 0.06, 16), matte('#6e5034', 0.95), { at: [0, 0.05, 0] });
  bucket.add(soil);
  bucket.add(M(new THREE.TorusGeometry(0.28, 0.012, 6, 16, Math.PI), steel(), { at: [0, 0.44, 0] }));
  at(bucket, -15.0, 0, 9.3);
  g.add(bucket);
  const DRILL_IN = [W.slid - 0.1, W.highSide + 0.3]; // the tube slides in
  const DRILL_OUT = [W.pulling - 0.05, W.bucket - 0.05]; // and back out with its core
  const HOOK_IN = [W.under - 0.9, W.under + 0.05]; // in the hook, a core comes out on "under it"

  // ---- the site table, the floodlight, the BLACK SEPTEMBER board ----
  const table = F.smallTable({ w: 1.3, d: 0.7, h: 0.78, shelf: false });
  at(table, -15.2, 0, 11.2, 0.3);
  g.add(table);
  const cupObj = F.cup('#c43a2f');
  at(cupObj, -15.3, 0.78, 11.15);
  g.add(cupObj);
  const papers = F.paperStack({ w: 0.32, d: 0.42, h: 0.03, seed: 4 });
  at(papers, -14.85, 0.78, 11.35, 0.4);
  g.add(papers);
  const flood = lampPole(5.2, true);
  at(flood, -19.6, 0, 6.0);
  g.add(flood);
  const lamp = new THREE.PointLight('#ffd49a', 0, 22, 1.6);
  lamp.position.set(-18.8, 4.6, 7.4);
  g.add(lamp);
  const board = new THREE.Group();
  const bTex = canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#f6ecd2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#9aa0a8'; c.lineWidth = 22; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#16141c'; c.textAlign = 'center';
    c.font = `900 ${h * 0.2}px Poppins, Arial Black, sans-serif`;
    c.fillText('BLACK', w / 2, h * 0.38);
    c.fillText('SEPTEMBER', w / 2, h * 0.62);
    c.font = `800 ${h * 0.09}px Poppins, Arial Black, sans-serif`;
    c.fillStyle = '#b3261e';
    c.fillText('1995', w / 2, h * 0.84);
  });
  board.add(M(new THREE.PlaneGeometry(1.9, 1.19), mapped(bTex, 0.5), { at: [0, 1.6, 0.03] }));
  board.add(M(rbox(2.0, 1.29, 0.05, 0.02), metal('#b8bcc2', 0.3), { at: [0, 1.6, 0] }));
  for (const x of [-0.9, 0.9]) board.add(M(cyl(0.03, 2.1, 6), metal('#b8bcc2', 0.3), { at: [x, 1.05, -0.1], rot: [0.12, 0, 0] }));
  at(board, -18.0, 0, 9.6, 0.8);
  g.add(board);
  // a work lamp over the board that switches on on "Black September", and a lamp on the gauge at night (QA 2026-12-06)
  const boardBulb = M(new THREE.SphereGeometry(0.09, 12, 10), glow('#ffe2b0', 3), { at: [0, 2.45, 0.32] });
  board.add(boardBulb, M(cyl(0.02, 0.5, 6), metal('#b8bcc2', 0.3), { at: [0, 2.3, 0.15], rot: [1.2, 0, 0] }));
  const boardLamp = new THREE.PointLight('#ffe2b0', 0, 7, 1.6);
  boardLamp.position.set(-17.1, 2.9, 10.4);
  g.add(boardLamp);
  const gaugeLamp = new THREE.PointLight('#ffe8c0', 0, 6, 1.6);
  gaugeLamp.position.set(-9.2, 3.1, 10.6);
  g.add(gaugeLamp);

  // ---- dressing: barriers, cones, crates, drums, sandbags, a ladder, tool boxes, the site hut ----
  const cone = () => G(M(new THREE.ConeGeometry(0.22, 0.6, 14), paint('#f2662a'), { at: [0, 0.32, 0] }), M(cyl(0.16, 0.1, 14), paint('#ffffff'), { at: [0, 0.36, 0] }), M(rbox(0.46, 0.04, 0.46, 0.02), matte('#1d1a22'), { at: [0, 0.02, 0] }));
  [[-6.0, 15.2], [-6.8, 15.6], [-22.4, -4.2], [-7.6, 15.0]].forEach(([x, z]) => g.add(at(cone(), x, 0, z)));
  [[-20.8, 6.2], [-21.6, 7.2]].forEach(([x, z], i) => g.add(at(crate(0.9, 3 + i), x, 0, z, 0.3 * i)));
  [[-22.0, -8.6], [-22.8, -7.8]].forEach(([x, z], i) => g.add(at(drum(['#c44140', '#2f6fb3'][i], 0.9, 0.3), x, 0, z)));
  const sb = sandbags(5, 2, 7); at(sb, -20.0, 0, 11.0, 0.5); g.add(sb);
  const ld = ladder(3.2, 0.45, 10); at(ld, -21.2, 0, 2.4, 1.2); ld.rotation.z = 0.18; g.add(ld);
  const ws = workStand(1.1, 1.4, 0.8, '#e2a52c'); at(ws, -21.5, 0, -6.5, 0.2); g.add(ws);
  const hut = G(
    M(rbox(5, 2.8, 3, 0.08), paint('#e8e2d2', { roughness: 0.5 }), { at: [0, 1.4, 0] }),
    M(rbox(5.3, 0.2, 3.3, 0.06), paint('#3c4a5a'), { at: [0, 2.9, 0] }),
    M(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshPhysicalMaterial({ color: '#ffd28a', emissive: '#ffb060', emissiveIntensity: 0.8, roughness: 0.2 }), { at: [1.2, 1.7, 1.51] }),
    M(new THREE.PlaneGeometry(0.9, 2.0), matte('#5a4a3c'), { at: [-1.2, 1.0, 1.51] }),
  );
  at(hut, -26, 0, 13.5, 0.2);
  g.add(hut);
  g.add(pebbles([-25, -8, -12, 16], 900, 3));
  g.add(tufts([-60, -60, 60, 60], 2600, 5, (x, z) => Math.hypot(x, z) > 16.8 && Math.abs(x) > 2.6));
  // benches and lamp posts along the path east
  for (let i = 0; i < 6; i++) {
    const lp = lampPole(4.2, true); at(lp, 10 + i * 14, 0, 33); g.add(lp);
  }

  // ---- the joke: the Straight Tower of Pisa and its empty ticket booth, off to the east ----
  const st = new THREE.Group();
  const stWin = canvasTex(512, 1024, (c, w, h) => {
    c.fillStyle = '#d9d2c4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a4250';
    for (let y = 60; y < h; y += 110) for (let x = 40; x < w; x += 120) c.fillRect(x, y, 40, 60);
  });
  st.add(M(cyl(5, 34, 32), new THREE.MeshStandardMaterial({ map: stWin, roughness: 0.8 }), { at: [0, 17, 0] }));
  st.add(M(cyl(5.4, 0.6, 32), matte('#bcb3a4'), { at: [0, 34.3, 0] }));
  st.add(M(new THREE.ConeGeometry(5.6, 4, 32), matte('#8f8a80'), { at: [0, 36.6, 0] }));
  st.add(M(new THREE.PlaneGeometry(6, 1.3), mapped(signTex(['THE STRAIGHT TOWER OF PISA'], { w: 1024, h: 220, bg: '#efe6d0' }), 0.6), { at: [0, 4.2, 5.02] }));
  at(st, 96, 0, -8);
  g.add(st);
  const booth = G(
    M(rbox(2.4, 2.3, 1.7, 0.06), paint('#7aa0c4', { roughness: 0.4 }), { at: [0, 1.15, 0] }),
    M(rbox(2.7, 0.18, 2.0, 0.05), paint('#e8e2d2'), { at: [0, 2.4, 0] }),
    M(new THREE.PlaneGeometry(2.0, 0.55), mapped(signTex(['TICKETS', { t: 'NO QUEUE!', color: '#b3261e' }], { w: 512, h: 150, bg: '#f6efdd' }), 0.6), { at: [0, 1.95, 0.86] }),
  );
  at(booth, 87.5, 0, 9.5, -0.25);
  g.add(booth);
  const stool = F.sideChair({ seat: 0.5 });
  at(stool, 87.4, 0, 10.85, Math.PI - 0.25);
  g.add(stool);
  // "Z"s float up from the sleeping clerk
  const zTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.font = `900 ${h * 0.8}px Poppins, Arial Black, sans-serif`; c.textAlign = 'center'; c.fillText('Z', w / 2, h * 0.8); c.strokeStyle = '#1d1a22'; c.lineWidth = 6; c.strokeText('Z', w / 2, h * 0.8); }, { srgb: true });
  const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false })); s.userData.floats = true; g.add(s); return s; });
  const tumble = new THREE.Group(); // a tumbleweed of thin twigs rolling across the empty path
  for (let i = 0; i < 18; i++) {
    const tw = M(new THREE.TorusGeometry(0.35 + R() * 0.1, 0.015, 4, 18), matte('#a88a5a', 0.9));
    tw.rotation.set(R() * TAU, R() * TAU, 0);
    tumble.add(tw);
  }
  tumble.userData.floats = true; // (it bounces as it rolls)
  g.add(tumble);

  // ---- the people ----
  const ground0 = () => 0;
  const guard = add('guard', { costume: { kind: 'uniform', jacket: '#2b3a5a' }, hat: 'peaked', hair: 'short', moustache: true }, { at: [0.6, 0.012, 13.45], yaw: -0.1, face: 'stern' });
  guard.at(W.shut - 0.6).reach([0.6, 1.1, FR - 0.05], { hand: 'R', hold: 1.2 }).lookAt([0, 1.4, 22]);
  guard.at(W.visitors + 0.2).handsOnHips().face('stern');
  guard.at(W.opened - 0.6).reach([0.6, 1.1, FR - 0.05], { hand: 'R', hold: 0.7 }).face('happy');
  guard.at(W.opened + 0.5).wave({ hand: 'L', dur: 1.6 });
  guard.at(CUT.still + 0.3).walkTo([2.2, 0.012, 11.3], { speed: 1.4 }); // (aside once the camera has flown on, clear of the tourists)
  // tourists outside the gate: sad when it shuts, cheering when it opens
  const crowd = makeCrowd(g, { count: 9, area: [3.2, 9.0, 16.2, 23.0], lookAt: [0, 1.6, 14], seed: 12, avoid: [[6.5, 19.5, 1.8]], ground: groundY });
  crowd.react(W.shut + 0.1, 'shrug', { stagger: 0.12, face: 'sad' });
  crowd.react(W.opened + 0.1, 'laugh', { stagger: 0.12, face: 'happy' });
  const tourists = [
    add('t1', { costume: { kind: 'plain', shirt: '#e0503a' }, hat: 'cap', hair: 'tuft', glasses: true }, { at: [2.6, 0, 16.4], yaw: -2.3, face: 'calm' }),
    add('t2', { costume: { kind: 'dress', dress: '#3a8fd0' }, hair: 'bun', hairColor: '#5a3a22' }, { at: [3.0, 0, 17.6], yaw: -2.1, face: 'calm' }),
    add('t3', { costume: { kind: 'plain', shirt: '#f2c23a' }, hat: 'straw', hair: 'curly' }, { at: [2.4, 0, 18.8], yaw: -1.9, face: 'calm' }),
  ];
  tourists.forEach((p, i) => {
    p.at(W.shut + 0.05 + i * 0.1).gasp(0.9).face('sad');
    if (i === 0) p.at(W.opened + 0.15).walkTo([-1.0, 0, 13.0]).face('happy'); // (wide of the guard at his leaf)
    else if (i === 1) p.at(W.opened + 0.35).walkTo([-2.2, 0, 13.4]).face('happy');
    else p.at(W.opened + 0.1).wave({ dur: 1.4 }).face('happy');
  });
  // the engineers at night
  const eng1 = add('eng1', { costume: { kind: 'worker', shirt: '#e8e2d2' }, hat: 'helmet', hatOpt: { color: '#f2d23c' }, hair: 'short', glasses: true }, { at: [-15.9, 0, 10.4], yaw: 0.55, face: 'calm' });
  const eng2 = add('eng2', { costume: { kind: 'overalls', denim: '#2f5f9a' }, hat: 'helmet', hatOpt: { color: '#ffffff' }, hair: 'side', moustache: true }, { at: [-14.5, 0, 10.5], yaw: 0.3, face: 'calm' });
  eng1.at(W.night).lookAt(gaugeAt.toArray(), { dur: 3 });
  eng2.at(W.night).lookAt(gaugeAt.toArray(), { dur: 3 });
  eng1.at(W.lean - 0.1).gasp(1.1).face('shock');
  eng2.at(W.further - 0.05).flinch(0.8).face('worried');
  // the drill hand
  const driller = add('driller', { costume: { kind: 'overalls', denim: '#d8692a' }, hat: 'helmet', hatOpt: { color: '#ffffff' }, hair: 'short', beard: 'goatee' }, { at: [-17.0, 0, 8.6], yaw: 0.7, face: 'calm' });
  driller.at(0).lookAt([-15.4, 1.0, 7.4], { dur: 3 });
  driller.at(W.dug - 0.25).point([-15.4, 0.7, 7.3], { hand: 'R', hold: 0.9 }).face('happy'); // the core comes out
  driller.at(W.bucket - 0.3).point(bucket, { hand: 'R', hold: 1.0 }).face('happy');
  driller.at(W.stand - 0.2).lookAt([-2, 20, 0], { dur: 2.5 }).face('wide');
  driller.at(W.up + 0.2).wave({ dur: 1.2 }).face('happy');
  // the posing tourists, "holding up" the tower
  const posers = [
    add('pose1', { costume: { kind: 'plain', shirt: '#ffffff' }, hat: 'cap', hatOpt: { color: '#d8453a' }, hair: 'short', glasses: true }, { at: [24.3, 0, 39.4], yaw: 0.5, face: 'happy' }),
    add('pose2', { costume: { kind: 'dress', dress: '#f08aa8' }, hair: 'long', hairColor: '#2a1d16' }, { at: [26.1, 0, 40.0], yaw: 0.2, face: 'laugh' }),
  ];
  posers[0].at(CUT.still - 1).point([14, 14, 16], { hand: 'R', hold: 20 }).point([15, 15, 17], { hand: 'L', hold: 20 });
  posers[1].at(CUT.still - 1).point([14, 12, 16], { hand: 'L', hold: 20 }).point([13, 13, 15], { hand: 'R', hold: 20 });
  // the sleeping ticket clerk
  const clerk = add('clerk', { costume: { kind: 'waistcoat', vest: '#5a3a2c' }, hat: 'flat', hair: 'balding', moustache: { style: 'walrus', color: '#6e6a68' }, wrinkles: true }, { at: [87.4, 0, 10.85], yaw: -0.25, face: 'deadpan' });
  clerk.at(-5).sit({ seat: 0.5, lean: -0.12 });

  // ---- the flights (v2, 2026-12-06: the travelling camera, research/RicksClips3000/camera-v2.md) ----
  // Seven long takes instead of eighteen short shots. Each take lands on its words (pace 'push', T on the word) and
  // travels between them: swoops, cranes and flights across the square. The last two fly in from the take before
  // (in: 'fly'): 38 m across the square to the posing tourists, then 60 m on to the Straight Tower's empty booth.
  const shots = [
    // 1. HOOK: from ground level far out on the lawn, up at the whole leaning tower ("Pisa"), then a swoop down over
    // the fence to the drill rig at its north foot as a core comes out ("digging under it")
    { name: 'piazza: he saved the Leaning Tower of Pisa by digging under it', from: CUT.hook, to: CUT.closed, in: 'cut', mood: DAY, shadow: 40,
      T: [0, W.pisa, W.under, CUT.closed],
      pos: [[-21, 1.0, 46], [-17, 2.2, 34], [-12.6, 2.2, 18.4], [-11.6, 2.0, 15.0]],
      look: [[-5, 20, 9], [-5.5, 14, 9], [-14.8, 2.0, 8.6], [-16.2, 1.05, 8.2]],
      fov: [56, 52, 44, 42], focus: [48, 38, 10.4, 8.1], K: [20, 25, 55, 65], band: 0.05, pace: 'push', drift: 0.04 },
    // 2. 1990: from among the tourists, a push to the gate as the guard shuts it ("doors"); then up and over the
    // works, round to the lead coming down on the high side ("lead"), and down to the gauge whose needle stays put
    { name: 'piazza: 1990, the doors shut; 600 tonnes of lead; it barely moved', from: CUT.closed, to: CUT.frost, in: 'dissolve', mood: DAY, shadow: 30,
      T: [CUT.closed, W.tower, W.shut + 0.3, W.stacked + 0.5, W.lead, 9.95, W.barely, CUT.frost],
      pos: [[-0.6, 2.6, 33], [-0.5, 2.1, 27], [-0.3, 1.7, 21.4], [-9, 7.5, 26], [-25, 9.0, 17.5], [-15.0, 5.2, 19.0], [-10.4, 2.6, 15.0], [-10.3, 2.55, 14.7]],
      look: [[0.4, 15, 4], [0.5, 1.9, 12.5], [0.5, 0.85, 14.3], [-6, 3, 10], [-10.4, 1.6, 2], [-9.3, 2.0, 11.5], [-9.5, 2.2, 9.6], [-9.5, 2.2, 9.62]],
      fov: [50, 46, 40, 44, 44, 40, 37, 36], focus: [31, 19, 7.4, 17, 17, 9, 6.6, 6.2], K: [30, 50, 90, 50, 50, 70, 110, 115], band: 0.04, pace: 'push' },
    // 3. FROST: low through the cold fog to the nitrogen tank ("nitrogen"), then a crane up the frozen pipes to the
    // tower ("bolt it down")
    { name: 'piazza: they froze the ground with liquid nitrogen, to bolt it down', from: CUT.frost, to: CUT.night, in: 'dissolve', mood: COLD, shadow: 30, hazeD: 0.008,
      T: [CUT.frost, W.froze + 0.4, W.nitrogen, W.down, CUT.night],
      pos: [[-25.5, 1.6, 3.5], [-19.6, 1.3, -2.2], [-19.6, 1.7, -9.8], [-17.6, 2.5, -12.6], [-17.3, 2.5, -12.5]],
      look: [[-13.6, 1.5, -6.2], [-13.6, 1.7, -6.3], [-14.2, 0.3, -10.4], [-8.4, 2.2, -6.1], [-8.2, 2.2, -6.0]], // (over the fence's mesh, onto the pipe ring) // (the frosted lawn, then the pipes at the base)
      fov: [46, 40, 46, 44, 44], focus: [13, 7, 5.2, 11, 11], K: [60, 90, 60, 40, 40], band: 0.05, pace: 'push', drift: 0.04 },
    // 4. NIGHT: the engineers at their table ("1995"), on to the gauge as the needle swings into the red ("further"),
    // round to the BLACK SEPTEMBER board ("Black September"), and up as the engineers run and more lead drops
    { name: 'piazza: one night in September 1995, the tower leaned even further', from: CUT.night, to: CUT.black, in: 'dissolve', mood: NIGHT, shadow: 24,
      T: [CUT.night, W.y1995, W.further, CUT.black],
      pos: [[-17.2, 2.6, 17.0], [-14.8, 2.3, 14.6], [-11.9, 2.5, 13.9], [-11.7, 2.5, 13.7]],
      look: [[-15.2, 1.3, 10.6], [-15.0, 1.4, 10.6], [-9.4, 3.0, 9.4], [-9.3, 3.1, 9.3]],
      fov: [44, 40, 44, 44], focus: [7, 4.6, 4.8, 4.7], K: [80, 100, 90, 90], band: 0.05, pace: 'push', drift: 0.04 },
    { name: 'piazza: they called it Black September', from: CUT.black, to: CUT.office, in: 'dissolve', mood: NIGHT, shadow: 24,
      T: [CUT.black, W.black + 0.1, CUT.office],
      pos: [[-17.8, 2.2, 15.0], [-18.7, 1.95, 13.6], [-18.75, 1.93, 13.4]],
      look: [[-18.0, 1.3, 9.6], [-18.0, 1.25, 9.6], [-18.0, 1.25, 9.6]], // (low, so 1995 sits above the captions)
      fov: [42, 38, 38], focus: [5.4, 4.0, 3.8], K: [100, 120, 120], band: 0.04, pace: 'push', drift: 0.04 },
    // 5. THE DRILLS: down along the tube as it slides in under the high side ("high side"), to the bucket ("bucket"),
    // then a long pull back and up to the whole tower easing upright ("stand up")
    { name: 'piazza: the drills, a bucket at a time; it began to stand up', from: CUT.drills, to: CUT.cafe, in: 'dissolve', mood: DAY, shadow: 34,
      T: [CUT.drills, W.drills, W.highSide, W.bucket, 36.55, W.slowly + 0.6, W.stand, CUT.cafe],
      pos: [[-8.0, 3.0, 19], [-9.6, 2.2, 14.8], [-11.2, 1.0, 11.2], [-10.6, 1.9, 11.8], [-11.2, 2.6, 18.6], [-17, 4.2, 25], [-27, 6, 31], [-27.4, 6.2, 32.6]],
      look: [[-15, 1.8, 6.8], [-15.4, 1.3, 6.8], [-15.2, 0.4, 7.0], [-15.8, 0.9, 9.0], [-10.5, 2.6, 9.6], [-9, 9, 1], [-4, 19, -1], [-3.8, 20, -1]],
      fov: [44, 40, 38, 38, 42, 46, 50, 50], focus: [13, 10, 5, 4.9, 12, 26, 38, 40], K: [60, 70, 100, 110, 60, 40, 20, 20], band: 0.05, pace: 'push', drift: 0.04 },
    // 6. 2001: up at the top, back half a metre ("half a metre"), then a crane down to the gate as it opens and the
    // tourists stream in ("opened")
    { name: 'piazza: by 2001 the top came back half a metre; the doors opened', from: CUT.reopen, to: CUT.still, in: 'dissolve', mood: DAY, shadow: 28, foreground: true, // (over the walkers at the gate)
      T: [CUT.reopen, W.back, W.half + 0.25, W.opened + 0.2, CUT.still],
      pos: [[-0.8, 2.4, 36], [-0.7, 2.6, 30.5], [-0.6, 3.2, 27.5], [-0.45, 2.0, 23.6], [-0.4, 1.9, 22.8]],
      look: [[2, 44, -4], [1.5, 40, -3], [1.0, 16, 4], [0.6, 1.6, 13], [0.6, 1.6, 12.6]],
      fov: [52, 48, 46, 44, 44], focus: [45, 45, 25, 10.4, 10], K: [30, 30, 40, 80, 80], band: 0.06, pace: 'push', drift: 0.04 },
    // 7. STILL LEANING: a flight across the square to the tourists "holding it up", the tower still leaning behind them
    { name: 'piazza: they stopped on purpose, with the lean still there', from: CUT.still, to: CUT.straight, in: 'fly', w: 0.9, mood: DAY, shadow: 40,
      T: [CUT.still, W.purpose, W.still, CUT.straight],
      pos: [[30.0, 1.4, 50.0], [29.0, 1.3, 48.0], [27.6, 1.15, 45.0], [27.4, 1.12, 44.6]],
      look: [[16.5, 13, 19], [16, 13, 18], [14.6, 13, 16], [14.5, 13, 15.8]],
      fov: [50, 48, 46, 46], focusOn: [25, 1.5, 39.7], K: [40, 50, 60, 60], band: 0.08, pace: 'push' },
    // 8. THE PUNCHLINE: a flight east to the empty booth and its sleeping clerk ("ticket"), then back and up to the
    // dead-straight tower ("Straight Tower of Pisa")
    { name: 'piazza: nobody buys a ticket to the Straight Tower of Pisa', from: CUT.straight, to: CUT.end, in: 'fly', w: 0.8, drift: 0.04, mood: DAY, shadow: 30,
      T: [CUT.straight, W.ticket, W.pisa2, CUT.end],
      pos: [[83.8, 1.55, 16.8], [84.2, 1.5, 16.0], [80.0, 2.5, 26.6], [79.8, 2.6, 27.0]],
      look: [[87.4, 1.0, 11.0], [87.4, 0.9, 11.0], [94.3, 16.5, -7], [94.4, 17, -7]], // (low on the booth, so the clerk sits above the captions)
      fov: [42, 38, 52, 52], focus: [9.5, 7.3, 36, 36], K: [80, 100, 30, 30], band: 0.04, pace: 'push' },
  ];

  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  function update(t) {
    // the tower and the gauge
    const lean = leanAt(t);
    tower.setLean(lean);
    tower.g.updateMatrixWorld(true);
    _a.copy(ATTACH);
    const tg = tower.g.children[0].children[0];
    tg.localToWorld(_a);
    g.worldToLocal(_a);
    const bobY = 3.55;
    line.position.set(_a.x, (_a.y + bobY) / 2, _a.z);
    line.scale.set(1, _a.y - bobY, 1);
    bob.position.set(_a.x, bobY - 0.36, _a.z);
    needle.rotation.z = -needleAngle(lean) + 0.02 * Math.sin(t * 9) * seg(t, W.night + 0.8, W.further + 0.3) * (1 - seg(t, W.further + 0.4, W.further + 1.6));

    // the gate: open, shut on "shut", open again on "opened"
    const shut = ease(seg(t, W.shut - 0.45, W.shut + 0.35)) * (1 - ease(seg(t, W.opened - 0.5, W.opened + 0.4)));
    gate.L.rotation.y = lerp(-1.45, 0, shut);
    gate.Rr.rotation.y = lerp(1.45, 0, shut);
    openSign.visible = t > W.opened - 0.5;
    closedSign.visible = !openSign.visible;

    // the lead: each pallet is lowered from the hook onto its spot
    let busy = null;
    for (const p of pallets) {
      const k = seg(t, p.userData.t0 - 0.9, p.userData.t0);
      const h = p.userData.home;
      p.visible = t > p.userData.t0 - 0.9 && t < LEAD_GONE;
      p.position.set(h.x, h.y + (1 - ease(k)) * 7, h.z);
      if (k > 0 && k < 1) busy = p;
    }
    const hk = busy ? busy.position.clone().add(V(0, 1.4, 0)) : V(-16, 9, 5);
    hook.position.copy(hk);
    const tip = V(-17.6, 11.2, 4.6);
    hookLine.position.set((tip.x + hk.x) / 2, (tip.y + hk.y + 0.35) / 2, (tip.z + hk.z) / 2);
    hookLine.scale.set(1, Math.max(0.1, tip.distanceTo(hk)), 1);
    hookLine.lookAt(tip.x, tip.y, tip.z); hookLine.rotateX(Math.PI / 2);
    boom.rotation.x = -0.72;

    // frost
    const fa = frostAmount(t);
    for (const f of frost) {
      const k = clamp01(fa * 1.8 - f.userData.d / 12);
      f.visible = k > 0.001;
      const fs = Math.max(0.001, ease(k));
      f.scale.set(fs, 0.03 * fs, fs); // (flat: a uniform scale made each patch a dome)
    }
    fog.update(t);
    fog.g.visible = fa > 0.02;
    frostPipes.visible = t < CUT.drills - 0.05;
    tank.visible = t < CUT.drills - 0.05;

    // who and what is there in which year (each change happens while the piazza is off screen or behind a cut)
    const night = t >= CUT.night - 0.01 && t < CUT.office + 0.3;
    board.visible = night && t >= CUT.black - 0.2; // (it appears for its own take, off screen of the one before)
    const lit = night && t >= W.black - 0.1;
    boardLamp.intensity = lit ? 16 : 0;
    boardBulb.visible = lit;
    gaugeLamp.intensity = night ? 10 : 0;
    eng1.actor.g.visible = eng2.actor.g.visible = night;
    const rigYears = t < CUT.closed + 0.3 || t > CUT.drills - 0.3;
    rig.visible = rigYears;
    driller.actor.g.visible = rigYears;
    bucket.visible = rigYears;
    // the floodlight's pool of light at night
    lamp.intensity = t > CUT.night - 0.1 && t < CUT.office + 0.1 ? 60 : 0;
    // the coffee cup rattles as the tower moves
    const rattle = seg(t, W.lean - 0.3, W.further + 0.6) * (1 - seg(t, W.further + 0.6, W.further + 1.2));
    cupObj.position.set(-15.3 + 0.004 * Math.sin(t * 53) * rattle, 0.78, 11.15 + 0.004 * Math.cos(t * 47) * rattle);
    cupObj.rotation.z = 0.05 * Math.sin(t * 41) * rattle;

    // the drill: in the hook a core comes out; later the tube slides in and back out with its core
    let slide = 0, coreOut = 0;
    if (t < CUT.closed) { slide = 1 - ease(seg(t, HOOK_IN[0], HOOK_IN[1])); coreOut = 1 - slide; }
    else {
      slide = ease(seg(t, DRILL_IN[0], DRILL_IN[1])) * (1 - ease(seg(t, DRILL_OUT[0], DRILL_OUT[1])));
      coreOut = seg(t, DRILL_OUT[0], DRILL_OUT[1]);
    }
    tube.position.y = 1.0 - 3.8 * slide;
    core.visible = coreOut > 0.05 && coreOut < 0.999;
    soil.scale.set(1, 1 + 5 * ease(seg(t, W.pulling - 0.1, W.pulling + 0.3)) * (t > CUT.drills ? 1 : 0), 1);
    soil.position.y = 0.05 + 0.15 * ease(seg(t, W.pulling - 0.1, W.pulling + 0.3)) * (t > CUT.drills ? 1 : 0);

    // the sleeping clerk's Zs and the tumbleweed
    zs.forEach((z, i) => {
      const ph = ((t * 0.55 + i / 3) % 1);
      z.position.set(87.2 + 0.4 * ph + 0.12 * Math.sin(ph * 9), 1.75 + ph * 1.2, 11.1 + 0.2 * ph);
      z.scale.setScalar(0.18 + ph * 0.22);
      z.material.opacity = Math.sin(ph * Math.PI);
    });
    const tw = seg(t, CUT.straight - 0.5, CUT.end + 0.5);
    tumble.position.set(lerp(78, 92, tw), 0.42 + 0.12 * Math.abs(Math.sin(tw * 22)), lerp(15.5, 13.4, tw));
    tumble.rotation.z = -tw * 22;

    clerk.actor.g.visible = t >= CUT.still - 0.5; // (only for the closing takes)
    crowd.update(t);
    cast.update(t);
  }

  // the one number no prop can carry, at the top of the tower: it came back about half a metre (QA 2026-12-06)
  const labels = [['BACK 50 CM', { at: [1.5, 42, -1], from: W.back - 0.2, to: W.half + 0.9, size: 0.07 }]];
  return { g, update, shots, labels, cast, tower, leanAt };
}

