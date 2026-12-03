// 049 place: EDWARDS'S COTTAGE, after the third bridge fell. One flight (CUT.cottage, in on the white flash):
//   near   his desk with the unpaid bills (red seals), an empty money box, a candle, compasses and a rule    "deep in debt"
//   middle the drawing board on its easel: the arch of a fourth bridge; he inks three circles in each side  "round holes"
//   far    the open door in the back wall: an official steps in, laughs, points at the drawing, says his line
// The camera pushes from the bills past the board to the doorway, then settles back on Edwards: "He built it anyway."
// Room: floor y = 0, back wall z = -2.6, left wall x = -3.2; the front (+z) is open to the camera.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, fire } from '@kit/toy/fx.js';
import { makeCast, ease, back } from '@kit/actor';
import { EDWARDS, OFFICIAL_A, person, limewashTex, stoneTex, slateTex, deck, intr, END, ALL_HOLES, screenPin } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LAMP = { ...sunAt(MOOD.ROOM, 25, 52), sunI: 1.9 };
const BACK = -2.6, LEFT = -3.2, RIGHT = 3.6, DOOR_X = 1.9, DOOR_W = 1.0, DOOR_H = 2.05;

export function buildCottage() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- the room: plank floor, limewashed stone walls, oak beams ----
  const fl = plankTex('#8a6444', 3, 9, [3, 3]);
  g.add(M(new THREE.PlaneGeometry(14, 10), mapped(fl, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const lw = limewashTex(6, '#ece4d2'); lw.repeat.set(3, 1.5);
  const wallM = mapped(lw, 0.92);
  const WH = 3.0;
  // back wall in pieces round the window (x -1.9..-0.5, y 1.0..2.2) and the door (DOOR_X)
  const wall = (x0, x1, y0, y1) => g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.3), wallM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, BACK - 0.15] }));
  wall(LEFT, -1.9, 0, WH); wall(-1.9, -0.5, 0, 1.0); wall(-1.9, -0.5, 2.2, WH); wall(-0.5, DOOR_X - DOOR_W / 2, 0, WH);
  wall(DOOR_X - DOOR_W / 2, DOOR_X + DOOR_W / 2, DOOR_H, WH); wall(DOOR_X + DOOR_W / 2, RIGHT + 0.6, 0, WH);
  g.add(M(new THREE.BoxGeometry(0.3, WH, 5.5), wallM, { at: [LEFT - 0.15, WH / 2, BACK + 2.75] }));
  g.add(M(new THREE.BoxGeometry(0.3, WH, 5.5), wallM, { at: [RIGHT + 0.15, WH / 2, BACK + 2.75] }));
  const oak = paint('#5a3e28', { roughness: 0.6, clearcoat: 0.2 });
  for (const z of [-1.6, 0.2, 2.0]) g.add(M(rbox(7.2, 0.22, 0.2, 0.02), oak, { at: [0.2, WH - 0.11, z] }));
  g.add(M(rbox(7.2, 0.16, 0.16, 0.02), oak, { at: [0.2, WH - 0.08, BACK + 0.1] }));
  // the window: deep reveal, small panes, the river and hills outside (a bright painted backdrop)
  const outside = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bcd3e6'); gr.addColorStop(0.55, '#e8ecef'); gr.addColorStop(0.56, '#7a9a5a'); gr.addColorStop(0.75, '#5f8a8a'); gr.addColorStop(1, '#6f8a48');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5a7a4a'; c.beginPath(); c.moveTo(0, h * 0.58); c.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.5); c.quadraticCurveTo(w * 0.85, h * 0.36, w, h * 0.55); c.lineTo(w, h * 0.62); c.lineTo(0, h * 0.62); c.fill();
  });
  g.add(M(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ map: outside, fog: false }), { at: [-1.2, 1.6, BACK - 1.6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f4e6c8').multiplyScalar(1.15), fog: false }), { at: [DOOR_X, 1.6, BACK - 1.2], cast: false }));
  const frameM = paint('#d9d0bc', { roughness: 0.5, clearcoat: 0.3 });
  for (const x of [-1.9, -1.2, -0.5]) g.add(M(rbox(0.05, 1.2, 0.05, 0.01), frameM, { at: [x, 1.6, BACK + 0.02] }));
  for (const y of [1.0, 1.6, 2.2]) g.add(M(rbox(1.45, 0.05, 0.05, 0.01), frameM, { at: [-1.2, y, BACK + 0.02] }));
  g.add(M(rbox(1.6, 0.06, 0.26, 0.02), matte('#cfc6b4', 0.8), { at: [-1.2, 0.97, BACK + 0.08] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 1.2), matte('#cfe0ea', 0.1, { transparent: true, opacity: 0.18, depthWrite: false }), { at: [-1.2, 1.6, BACK - 0.05], cast: false }));
  // the door: a plank leaf swung into the room, iron strap hinges and a latch
  const leaf = new THREE.Group();
  leaf.add(M(rbox(DOOR_W - 0.04, DOOR_H - 0.03, 0.06, 0.01), mapped(plankTex('#6a4a30', 8, 5), 0.7), { at: [(DOOR_W - 0.04) / 2, (DOOR_H - 0.03) / 2, 0] }));
  for (const y of [0.4, 1.6]) leaf.add(M(rbox(0.75, 0.05, 0.02, 0.005), iron(), { at: [0.38, y, 0.04] }));
  leaf.add(M(rbox(0.12, 0.04, 0.03, 0.005), iron(), { at: [DOOR_W - 0.16, 1.0, 0.045] }));
  leaf.position.set(DOOR_X - DOOR_W / 2 + 0.02, 0, BACK + 0.05);
  leaf.rotation.y = 1.25;
  g.add(leaf);
  // ---- the fireplace on the left wall: stone surround, a low fire, a kettle on a crane ----
  const fpl = new THREE.Group();
  const st = stoneTex(8, '#a89a86', { repeat: [0.6, 0.6] });
  fpl.add(M(rbox(0.6, 1.6, 0.5, 0.03), mapped(st, 0.85), { at: [0, 0.8, -0.75] }), M(rbox(0.6, 1.6, 0.5, 0.03), mapped(st, 0.85), { at: [0, 0.8, 0.75] }));
  fpl.add(M(rbox(0.7, 0.4, 2.1, 0.03), mapped(st, 0.85), { at: [0, 1.8, 0] }), M(rbox(0.3, 0.12, 2.3, 0.02), oak, { at: [0.15, 2.05, 0] }));
  fpl.add(M(new THREE.BoxGeometry(0.1, 1.6, 1.0), matte('#1a1412', 1), { at: [-0.25, 0.8, 0] }));
  fpl.add(M(cyl(0.09, 0.5, 8).rotateX(Math.PI / 2), matte('#4a3020', 0.9), { at: [0, 0.12, -0.12] }), M(cyl(0.08, 0.5, 8).rotateX(Math.PI / 2 + 0.4), matte('#5a3a24', 0.9), { at: [0.02, 0.18, 0.1] }));
  const kettle = G(M(new THREE.SphereGeometry(0.14, 14, 10), iron(0.5), { at: [0, 0, 0], scale: [1, 0.8, 1] }), M(cyl(0.025, 0.14, 6).rotateZ(0.9), iron(0.5), { at: [0.13, 0.03, 0] }), M(new THREE.TorusGeometry(0.1, 0.012, 6, 12, Math.PI), iron(0.5), { at: [0, 0.1, 0] }));
  at(kettle, 0.1, 0.62, 0);
  kettle.userData.floats = true; // (it hangs from the crane)
  fpl.add(kettle, M(cyl(0.015, 0.5, 6), iron(), { at: [0.1, 0.98, 0] }));
  const fl1 = fire({ at: [0.05, 0.12, 0], size: 0.5, seed: 4, smoke: false });
  if (fl1?.g) { fpl.add(fl1.g); timed.push((t) => fl1.update(t)); }
  const fireLight = new THREE.PointLight('#ff9a4a', 5, 4.5, 2);
  fireLight.position.set(0.5, 0.6, 0);
  fpl.add(fireLight);
  timed.push((t) => { fireLight.intensity = 5 + 0.8 * Math.sin(t * 13) + 0.5 * Math.sin(t * 7.3); });
  at(fpl, LEFT + 0.3, 0, 0.4);
  g.add(fpl);
  // a shelf with a Bible and books, a framed text, a long-case clock, a stool, a coat hook with his hat
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.4, 0.05, 0.26, 0.01), oak, { at: [0, 0, 0] }));
  shelf.add(F.bookRow(-0.62, 0.3, { seed: 3, years: false }));
  const bible = G(M(rbox(0.2, 0.28, 0.07, 0.01), matte('#2a1c18', 0.6), { at: [0, 0.14, 0] }), M(new THREE.PlaneGeometry(0.06, 0.1), glow('#e9c46a', 1.1), { at: [0, 0.16, 0.036], cast: false }));
  at(bible, 0.46, 0.025, 0.02, -0.3); shelf.add(bible);
  shelf.position.set(-2.3, 1.9, BACK + 0.15);
  g.add(shelf);
  const sampler = F.framed(0.5, 0.6, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a2a2a'; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('FFYDD', w / 2, h * 0.45); c.fillStyle = '#3a6a3a'; for (let i = 0; i < 9; i++) c.fillRect(20 + i * 24, h * 0.7, 12, 12); }, { seed: 2 });
  at(sampler, 0.6, 1.75, BACK + 0.02);
  g.add(sampler);
  const clock = G(M(rbox(0.5, 2.1, 0.3, 0.03), oak, { at: [0, 1.05, 0] }), M(new THREE.CircleGeometry(0.17, 24), matte('#f2ead6', 0.5), { at: [0, 1.7, 0.155], cast: false }), M(rbox(0.02, 0.12, 0.01, 0.003), matte('#1a1412'), { at: [0, 1.74, 0.16] }), M(new THREE.CircleGeometry(0.06, 16), brass(0.2), { at: [0, 0.9, 0.155], cast: false }));
  at(clock, RIGHT - 0.4, 0, BACK + 0.25);
  g.add(clock);
  const stool = G(M(cyl(0.2, 0.05, 16), oak, { at: [0, 0.45, 0] }), ...[0, 2.1, 4.2].map((a) => M(cyl(0.025, 0.46, 6), oak, { at: [Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13], rot: [Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15] })));
  at(stool, -1.9, 0, -1.3);
  g.add(stool);
  g.add(at(F.rug(2.4, 1.6, { seed: 5, field: '#6a3a3a', border: '#2f3a5a' }), 0.2, 0.005, -0.4));
  const hook = G(M(rbox(0.5, 0.06, 0.06, 0.01), oak, { at: [0, 0, 0] }), M(cyl(0.012, 0.1, 6).rotateX(1.2), iron(), { at: [0.12, -0.03, 0.05] }));
  at(hook, RIGHT - 1.4, 1.7, BACK + 0.03);
  hook.userData.floats = true; // (screwed to the back wall)
  g.add(hook);

  // ---- near: the desk of debts ----
  const desk = F.desk({ w: 1.5, d: 0.75, h: 0.78, seed: 6 });
  at(desk, -0.35, 0, 1.8, 0.06);
  g.add(desk);
  const TOP = desk.userData.top;
  const bill = (seed, n) => {
    const s = new THREE.Group(), r = rng(seed);
    for (let i = 0; i < n; i++) {
      const tex = canvasTex(128, 170, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a2e'; c.font = 'bold 16px Georgia, serif'; c.textAlign = 'center'; c.fillText('OWED', w / 2, 28); c.fillStyle = 'rgba(60,40,40,0.5)'; for (let y = 44; y < 130; y += 12) c.fillRect(14, y, w - 28 - (y % 3) * 10, 3); c.fillStyle = '#b3262a'; c.fillText('£ ' + (20 + Math.round(r() * 80)), w / 2, 154); });
      const sh = M(new THREE.BoxGeometry(0.21, 0.004, 0.28), [matte('#e9e1cd'), matte('#e9e1cd'), mapped(tex, 0.8), matte('#e9e1cd'), matte('#e9e1cd'), matte('#e9e1cd')], { at: [(r() - 0.5) * 0.06, 0.002 + i * 0.006, (r() - 0.5) * 0.06], rot: [0, (r() - 0.5) * 0.5, 0] });
      s.add(sh);
      if (i % 2) s.add(M(cyl(0.022, 0.008, 12), paint('#b3262a'), { at: [sh.position.x + 0.05, sh.position.y + 0.006, sh.position.z + 0.08], cast: false }));
    }
    return s;
  };
  const deskG = new THREE.Group();
  deskG.position.copy(desk.position); deskG.rotation.y = desk.rotation.y; deskG.position.y = TOP;
  g.add(deskG);
  deskG.add(at(bill(3, 9), -0.4, 0, 0.05, 0.1), at(bill(5, 6), -0.12, 0, 0.18, -0.3), at(bill(7, 4), 0.1, 0, -0.08, 0.6));
  // an empty money box with its lid up, a candle in a brass stick, compasses and a rule, an inkpot and a quill
  const box = G(M(rbox(0.26, 0.12, 0.18, 0.01), paint('#3a2a20', { roughness: 0.4 }), { at: [0, 0.06, 0] }), M(new THREE.BoxGeometry(0.22, 0.01, 0.14), matte('#6a2e24', 0.9), { at: [0, 0.115, 0] }));
  const lid = M(rbox(0.26, 0.02, 0.18, 0.008), paint('#3a2a20', { roughness: 0.4 }), { at: [0, 0.09, -0.09] });
  lid.geometry.translate(0, 0, 0.09); lid.rotation.x = -1.9;
  box.add(lid, M(cyl(0.012, 0.02, 8), brass(0.2), { at: [0, 0.07, 0.092], rot: [Math.PI / 2, 0, 0] }));
  deskG.add(at(box, 0.45, 0, 0.12, -0.4));
  const candle = G(M(cyl(0.06, 0.02, 16), brass(0.2), { at: [0, 0.01, 0] }), M(cyl(0.015, 0.08, 8), brass(0.2), { at: [0, 0.05, 0] }), M(cyl(0.022, 0.16, 12), matte('#f2ead6', 0.5), { at: [0, 0.17, 0] }), M(new THREE.SphereGeometry(0.018, 8, 8), glow('#ffcf70', 3), { at: [0, 0.27, 0], scale: [0.7, 1.6, 0.7], cast: false }));
  deskG.add(at(candle, 0.62, 0, -0.22));
  const cl = new THREE.PointLight('#ffc070', 1.6, 3, 2); cl.position.set(0.62, 0.3, -0.22); deskG.add(cl);
  const compass = G(M(cyl(0.006, 0.16, 6).rotateZ(0.35), steel(), { at: [-0.028, 0.006, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.006, 0.16, 6).rotateZ(-0.35), steel(), { at: [0.028, 0.006, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.012, 0.02, 8), brass(0.2), { at: [0, 0.008, -0.075], rot: [Math.PI / 2, 0, 0] }));
  deskG.add(at(compass, 0.25, 0, -0.25, 0.4));
  deskG.add(M(rbox(0.45, 0.008, 0.04, 0.003), matte('#d9c08a', 0.6), { at: [0.05, 0.004, -0.28], rot: [0, 0.2, 0] }));
  deskG.add(at(F.inkwell(), -0.6, 0, -0.22));
  const chair = F.sideChair({ seat: 0.45 }); at(chair, 0.75, 0, 2.2, Math.PI - 0.7); g.add(chair);

  // ---- middle: the drawing board ----
  const easel = F.easel({ w: 1.15, h: 0.85, bottom: 0.95, lean: 0.18 });
  at(easel, -0.35, 0, -0.6, 0.1);
  g.add(easel);
  const board = easel.userData.board;
  // the plan: a sheet with the arch of the fourth bridge drawn on it (side view); the circles are inked on "round holes"
  const PW = 0.98, PH = 0.66, SC = 0.4 / (2 * END), PY = -0.06; // drawing scale: bridge metres -> sheet metres
  const plan = canvasTex(512, 345, (c, w, h) => {
    c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,110,150,0.25)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const X = (z) => w / 2 + (z * SC * w) / PW, Y = (y) => h / 2 - ((y * SC + PY) * h) / PH;
    c.strokeStyle = '#1f2a44'; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); for (let z = -END; z <= END; z += 0.5) (z === -END ? c.moveTo : c.lineTo).call(c, X(z), Y(deck(z))); c.stroke();
    c.beginPath(); for (let z = -21.35; z <= 21.35; z += 0.5) (z === -21.35 ? c.moveTo : c.lineTo).call(c, X(z), Y(intr(z))); c.stroke();
    c.beginPath(); c.moveTo(X(-END), Y(0)); c.lineTo(X(END), Y(0)); c.stroke();
    c.fillStyle = '#1f2a44'; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('BRIDGE No. 4', w / 2, 34);
    c.font = 'italic 16px Georgia, serif'; c.fillText('W. Edwards', w - 70, h - 16);
  });
  const sheet = M(new THREE.PlaneGeometry(PW, PH), mapped(plan, 0.8), { at: [0, 0, 0.013], cast: false });
  board.add(sheet);
  for (const [x, y] of [[-0.45, 0.3], [0.45, 0.3]]) board.add(M(new THREE.SphereGeometry(0.012, 8, 6), paint('#b3262a'), { at: [x, y, 0.02] }));
  // the six circles, ink rings that draw themselves round (thetaLength grows), right side first then left
  const rings = [];
  ALL_HOLES.forEach(([z, y, rr], i) => {
    const order = [0, 3, 1, 4, 2, 5][i];
    // (the ring is drawn in full once; drawRange shows the part inked so far, 6 indices per segment)
    const m = M(new THREE.RingGeometry(rr * SC - 0.0022, rr * SC + 0.0022, 40, 1, Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({ color: '#1f2a44', side: THREE.DoubleSide }), { at: [z * SC, y * SC + PY, 0.015], cast: false });
    m.geometry.computeBoundingSphere();
    board.add(m);
    rings.push({ m, rr: rr * SC, t0: W.round - 0.1 + order * 0.22 });
  });
  timed.push((t) => {
    for (const o of rings) {
      const k = ease((t - o.t0) / 0.3);
      o.m.visible = k > 0.01;
      o.m.geometry.setDrawRange(0, 6 * Math.max(1, Math.round(40 * k)));
    }
  });
  const toG = (x, y) => { board.updateWorldMatrix(true, false); return board.localToWorld(new THREE.Vector3(x, y, 0.03)).sub(g.getWorldPosition(new THREE.Vector3())).toArray(); };
  const penAt = (t) => {
    // where his pen is on the sheet: along the arch while he draws it, then round each circle as it is inked
    // (he traces the half of the arch nearest his hand)
    if (t < rings[0].t0) { const z = END - END * ease((t - W.drew) / (W.round - 0.15 - W.drew)); return toG(z * SC, deck(z) * SC + PY + 0.004); }
    const ring = rings.find((o) => t < o.t0 + 0.3) || rings[rings.length - 1];
    const k = ease((t - ring.t0) / 0.3), a = Math.PI / 2 + Math.PI * 2 * k;
    return toG(ring.m.position.x + ring.rr * Math.cos(a), ring.m.position.y + ring.rr * Math.sin(a));
  };

  // ---- the people: Edwards at his board; the official at the door ----
  const ED = [0.0, 0, -0.33];
  const ed = cast.add('ed', person(EDWARDS), { at: ED, yaw: -1.35, face: 'sad' }); // (faces -x: from the camera at front left he shows his face)
  const boardPt = (x, y) => () => { board.updateWorldMatrix(true, false); return board.localToWorld(new THREE.Vector3(x, y, 0.03)).sub(g.getWorldPosition(new THREE.Vector3())).toArray(); };
  ed.at(-10).lookAt([-0.4, 0.9, 1.5], { dur: 31.3 - (-10) });
  ed.at(W.still - 0.1).face('stern');
  ed.at(W.drew - 0.3).lookAt([-0.75, 1.45, 0.55], { dur: W.built2 - W.drew + 0.2 }); // (toward the board's front edge: his face stays to the camera)
  ed.at(W.drew - 0.25).reach(penAt, { hand: 'R', hold: W.official - W.drew + 0.1, in: 0.25 });
  // (he does not turn to the door: from the lens it put the back of his head in the frame, QA round 2; he keeps his eyes
  // on his drawing while the official mocks it)
  ed.at(W.official - 0.05).face('worried');
  ed.at(W.now + 0.2).face('stern');
  ed.at(W.built2 - 0.1).lookAt([-0.8, 1.5, 0.9], { dur: 2 }).face('stern');
  ed.at(W.built2).tap(boardPt(0.15, -0.05), [W.anyway, W.anyway + 0.28], { hand: 'R' });
  // the official appears at the open door (outside it until he steps in), laughs, points, says his line
  const off = cast.add('official', person(OFFICIAL_A), { at: [DOOR_X + 0.05, 0, BACK - 0.8], yaw: -0.15, face: 'smug' });
  off.at(W.official - 0.75).walkTo([DOOR_X - 0.05, 0, BACK + 0.55], { speed: 1.4, yaw: -0.25 });
  off.at(W.official - 0.1).lookAt(boardPt(0, 0), { dur: 1.2 });
  off.at(W.laughed - 0.05).laugh(0.85).face('laugh');
  off.at(W.itfell - 0.1).point(boardPt(0, 0), { hand: 'R', hold: 1.2 }).lookAt(ed, { dur: 2.8 }).face('smug');
  off.at(W.itfell).says(1.35);
  off.at(W.now - 0.05).handsUp(1.0, { face: 'smug', high: 0 });
  off.at(W.now).says(1.15);
  off.at(W.built2).shakeHead(1.0);

  const shots = [
    { name: 'cottage: the debts, the drawing, the official at the door', from: CUT.cottage, to: CUT.built, in: 'flash', mood: LAMP, shadow: 8,
      T: [CUT.cottage, W.debt - 0.5, W.fourth + 0.2, W.round + 0.6, W.official - 0.4, W.laughed + 0.2, W.out2, W.built2 + 0.3, CUT.built],
      // (stacked in depth: the desk near, the board and Edwards in the middle (seen from his left, so he shows his face),
      // the door far right. QA round 2: the start is aimed higher so his whole head is above the bills, and the camera no
      // longer steps right past him to the door: from beside the board it eases a few degrees right, so the doorway joins
      // the frame with Edwards still in it, and back)
      pos: [[-0.4, 1.55, 3.4], [-0.45, 1.56, 3.15], [-0.85, 1.66, 2.1], [-0.82, 1.65, 1.9], [-0.86, 1.66, 1.95], [-0.95, 1.68, 2.15], [-0.95, 1.68, 2.05], [-0.85, 1.66, 1.85], [-0.83, 1.66, 1.8]],
      look: [[-0.3, 1.1, 1.4], [-0.3, 1.06, 1.3], [-0.15, 1.35, -0.5], [-0.12, 1.35, -0.5], [-0.02, 1.37, -0.6], [0.75, 1.4, -1.3], [0.8, 1.4, -1.35], [0.1, 1.35, -0.5], [0.05, 1.35, -0.5]],
      fov: [42, 42, 40, 38, 40, 44, 44, 40, 40], focus: [2.0, 1.9, 2.8, 2.5, 2.6, 3.3, 3.3, 2.6, 2.6], K: [45, 45, 45, 45, 40, 22, 22, 45, 45], band: 0.06 },
  ];
  // (BRIDGE No. 4 and ROUND HOLES held inside the frame: QA round 2 found ROUND HOLES clipped at the top edge)
  const labels = [
    ['IN DEBT', { at: [-0.4, 1.3, 1.85], from: W.debt - 0.1, to: W.still + 0.3, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['BRIDGE No. 4', { at: screenPin(shots[0], -0.1, 0.58), from: W.fourth, to: W.round - 0.1, size: 0.05 }],
    ['ROUND HOLES', { at: screenPin(shots[0], -0.1, 0.58), from: W.round + 0.1, to: W.official - 0.1, size: 0.05, icon: 'dot' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
