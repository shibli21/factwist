// 048 props: the football ground (pitch, goals with nets that bulge, the flip scoreboard, stands with a crowd, floodlight
// pylons, palms, dugout, advertising boards in plain colour stripes), the ball and its flight, and the two teams.
// No real kits, crests, brands or tournament logos: plain team colours only (script.md, "Wording to watch").
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, scatter, signTex, rng, pipe } from '@kit/toy/parts.js';
import { ease } from '@kit/actor';

// ---- the ground: a toy pitch 60 x 40 m, goals 7.32 m wide (x = -30 is goal A, Barbados defend it; x = +30 goal B) ----
export const PL = 30, PW = 20, GW = 7.32, GH = 2.44, BR = 0.13; // half length, half width, goal, ball radius
export const GA = -PL, GB = PL;

// ---- the teams (skin tones of a Caribbean side; plain colours; numbers on the back only, tied to nobody) ----
const SKINS = ['#7a4a2e', '#8a5a3a', '#6a3f28', '#9a6a46', '#5e3a26', '#83533a'];
const HAIRS = ['short', 'short', 'bald', 'curly', 'short', 'tuft'];
export const BAR = { shirt: '#2457c8', trim: '#f2c230', shorts: '#f2c230' };
export const GRE = { shirt: '#1f9a4a', trim: '#f6d23a', shorts: '#c8302c' };
export const player = (team, i, o = {}) => ({
  costume: { kind: 'kit', shirt: team.shirt, trim: team.trim, shorts: team.shorts, number: o.number ?? [4, 7, 9, 3, 6, 11, 8, 5][i % 8] },
  sleeves: { color: team.shirt, cuff: team.trim, short: true },
  boots: o.boots || (i % 3 ? '#1b1a1e' : '#f4efe2'),
  skin: SKINS[i % SKINS.length], hair: o.hair || HAIRS[i % HAIRS.length], hairColor: '#17120f',
  ...(o.moustache ? { moustache: true } : {}),
});
export const KEEPER_B = { costume: { kind: 'kit', shirt: '#ef8a2a', trim: '#1b1a1e', shorts: '#1b1a1e', number: 1 }, sleeves: { color: '#ef8a2a', cuff: '#1b1a1e' }, gloves: true, boots: '#1b1a1e', skin: '#6a3f28', hair: 'short', hairColor: '#17120f' };
export const KEEPER_G = { costume: { kind: 'kit', shirt: '#8a4ab8', trim: '#f6d23a', shorts: '#1b1a1e', number: 1 }, sleeves: { color: '#8a4ab8', cuff: '#f6d23a' }, gloves: true, boots: '#1b1a1e', skin: '#7a4a2e', hair: 'bald' };
export const REF = { costume: { kind: 'kit', shirt: '#1d1c22', trim: '#f2d23a', shorts: '#1d1c22', number: '' }, sleeves: { color: '#1d1c22', cuff: '#f2d23a', short: true }, boots: '#1b1a1e', skin: '#8a5a3a', hair: 'balding', hairColor: '#2a2420' };
// the Grenada staff: green tracksuits; the coach with a moustache; a reporter in a short-sleeved shirt and slacks
export const COACH = { costume: { kind: 'worker', shirt: '#1f8a44', braces: '#1f8a44', check: false, belt: '#1b1a1e', trousers: '#1d4a2e' }, sleeves: { color: '#1f8a44', cuff: '#f6d23a' }, skin: '#6a3f28', hair: 'short', hairColor: '#2a2420', moustache: { style: 'chevron', color: '#1b1612' }, wrinkles: true, shoes: '#1b1a1e' };
export const ASST = { costume: { kind: 'worker', shirt: '#1f8a44', braces: '#1f8a44', check: false, belt: '#1b1a1e', trousers: '#1d4a2e' }, sleeves: { color: '#1f8a44', cuff: '#f6d23a' }, skin: '#8a5a3a', hair: 'bald', shoes: '#1b1a1e' };
export const SUBS = [0, 1, 2].map((i) => ({ ...player(GRE, i + 3, { number: [12, 14, 16][i] }), sleeves: { color: '#f6d23a', cuff: '#1f8a44' } }));
export const REPORTER = { costume: { kind: 'plain', color: '#e9dcc2', button: '#6a5a44' }, skin: '#9a6a46', hair: 'side', hairColor: '#1d1612', glasses: true, shoes: '#3a2a20' };

// ---- the ball ----
function ballTex() {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h);
    const r = rng(3);
    c.fillStyle = '#1b1a20';
    const pent = (x, y, s) => { c.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 - 1.57; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } c.closePath(); c.fill(); };
    for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) { const x = (k + (row % 2) * 0.5) * (w / 6), y = 40 + row * 88; pent(x, y, 22 + r() * 4); pent(x - w, y, 24); pent(x + w, y, 24); }
    c.strokeStyle = 'rgba(40,40,50,0.35)'; c.lineWidth = 2;
    for (let x = 0; x < w; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 20, h); c.stroke(); }
  });
}
let _ballMat = null;
export function football(r = BR) {
  _ballMat ??= new THREE.MeshPhysicalMaterial({ map: ballTex(), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(r, 28, 18), _ballMat));
  return g;
}
// Where a struck ball is: a closed-form flight, so it is a pure function of t (frames render out of order).
// seg: { t0, p0, p1, dur } flies from p0 at t0 to p1 at t0 + dur under gravity; { t0, p0, v0, roll: T } rolls along the
// ground from p0 and stops after T seconds; { t0, p0, drop: [vx, vz], e } falls from p0 with bounces of restitution e.
const G9 = 9.8;
export function flight(seg, t) {
  const tau = Math.max(0, t - seg.t0);
  if (seg.p1) {
    const d = seg.dur, u = Math.min(tau, d);
    const v = [(seg.p1[0] - seg.p0[0]) / d, (seg.p1[1] - seg.p0[1] + 0.5 * G9 * d * d) / d, (seg.p1[2] - seg.p0[2]) / d];
    return [seg.p0[0] + v[0] * u, seg.p0[1] + v[1] * u - 0.5 * G9 * u * u, seg.p0[2] + v[2] * u];
  }
  if (seg.roll) {
    const T = seg.roll, u = Math.min(tau, T), k = u - (u * u) / (2 * T); // decelerates evenly to a stop at T
    return [seg.p0[0] + seg.v0[0] * k, seg.p0[1], seg.p0[2] + seg.v0[1] * k];
  }
  if (seg.drop) { // fall to the ground (y = BR), bounce a few times, then roll to rest
    let y0 = seg.p0[1] - BR, vy = 0, s = tau, x = seg.p0[0], z = seg.p0[2];
    const [vx, vz] = seg.drop, slow = 1.6;
    const sx = (tt) => (1 - Math.exp(-slow * tt)) / slow;
    x += vx * sx(tau); z += vz * sx(tau);
    for (let b = 0; b < 5; b++) {
      const tf = (vy + Math.sqrt(vy * vy + 2 * G9 * y0)) / G9; // time to hit the ground
      if (s < tf) return [x, BR + y0 + vy * s - 0.5 * G9 * s * s, z];
      s -= tf;
      vy = (vy - G9 * tf) * -(seg.e ?? 0.45);
      y0 = 0;
      if (vy < 0.25) break;
    }
    return [x, BR, z];
  }
  return seg.p0;
}
// a ball's whole path: a list of segments, each from its own t0 (the last one that has started wins)
export const pathAt = (segs, t) => { let s = segs[0]; for (const x of segs) if (t >= x.t0) s = x; return flight(s, t); };
// spin the ball by the distance it has travelled (rolling without slipping, about an axis across its path)
export function spinBall(ball, segs, t) {
  const p = pathAt(segs, t), q = pathAt(segs, t - 1 / 30);
  const dx = p[0] - q[0], dz = p[2] - q[2], d = Math.hypot(dx, dz);
  const ang = (pathLen(segs, t) / BR) % (Math.PI * 2);
  ball.position.set(...p);
  if (d > 1e-5) ball.rotation.set(0, Math.atan2(dx, dz), 0);
  ball.children[0].rotation.x = ang;
}
function pathLen(segs, t) { // distance along the ground covered so far, sampled (pure: same t, same answer)
  let L = 0, prev = pathAt(segs, segs[0].t0);
  const n = Math.min(240, Math.max(1, Math.ceil((t - segs[0].t0) * 30)));
  for (let i = 1; i <= n; i++) { const p = pathAt(segs, segs[0].t0 + ((t - segs[0].t0) * i) / n); L += Math.hypot(p[0] - prev[0], p[2] - prev[2]); prev = p; }
  return L;
}

// ---- the pitch: mown stripes and the white lines, drawn once (68 x 48 m with the margin round it) ----
export function pitchTex() {
  const S = 40, w = 68 * S, h = 48 * S; // 40 px a metre
  return canvasTex(w, h, (c) => {
    const X = (x) => (x + 34) * S, Z = (z) => (z + 24) * S;
    c.fillStyle = '#5f8f3c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#6b9a44' : '#5a8838'; c.fillRect(X(-30 + i * 5), Z(-20), 5 * S, 40 * S); }
    // wear in the goalmouths and down the middle
    const wear = (x, z, rx, rz, a) => { const gr = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), rx * S); gr.addColorStop(0, `rgba(150,130,80,${a})`); gr.addColorStop(1, 'rgba(150,130,80,0)'); c.save(); c.translate(X(x), Z(z)); c.scale(1, rz / rx); c.translate(-X(x), -Z(z)); c.fillStyle = gr; c.fillRect(X(x - rx), Z(z - rx), 2 * rx * S, 2 * rx * S); c.restore(); };
    wear(-28.5, 0, 3.5, 2.2, 0.55); wear(28.5, 0, 3.5, 2.2, 0.55); wear(0, 0, 14, 3, 0.18);
    // a fine grain of grass
    const r = rng(5);
    for (let i = 0; i < 60000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(40,70,30,0.10)' : 'rgba(150,190,90,0.08)'; c.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); }
    c.strokeStyle = '#f4f2ea'; c.lineWidth = 0.12 * S; c.lineCap = 'butt';
    c.strokeRect(X(-30), Z(-20), 60 * S, 40 * S);
    c.beginPath(); c.moveTo(X(0), Z(-20)); c.lineTo(X(0), Z(20)); c.stroke();
    c.beginPath(); c.arc(X(0), Z(0), 5.5 * S, 0, 6.283); c.stroke();
    for (const s of [-1, 1]) {
      const gx = s * 30;
      c.strokeRect(Math.min(X(gx), X(gx - s * 12)), Z(-13), 12 * S, 26 * S); // the box
      c.strokeRect(Math.min(X(gx), X(gx - s * 4)), Z(-5.5), 4 * S, 11 * S); // the six-yard box
      c.beginPath(); c.arc(X(gx - s * 8.5), Z(0), 5.5 * S, s > 0 ? Math.PI - 0.93 : -0.93, s > 0 ? Math.PI + 0.93 : 0.93); c.stroke(); // the D
      c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(X(gx - s * 8.5), Z(0), 0.16 * S, 0, 6.283); c.fill();
      for (const z of [-20, 20]) { c.beginPath(); c.arc(X(gx), Z(z), 1 * S, 0, 6.283); c.stroke(); } // corner arcs
    }
    c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(X(0), Z(0), 0.18 * S, 0, 6.283); c.fill();
  }, { aniso: 16 });
}

// ---- a goal: mouth facing +x from the line at x = 0; posts, bar, stanchions, pegs and a net that bulges ----
function netTex(rep) {
  return canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#f4f4f0'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w / 2, 0); c.lineTo(w, h / 2); c.lineTo(w / 2, h); c.closePath(); c.stroke(); // diamond mesh
  }, { repeat: rep, srgb: true, aniso: 8 });
}
const netMat = (rep) => new THREE.MeshStandardMaterial({ map: netTex(rep), alphaTest: 0.35, transparent: true, depthWrite: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0 });
export function goal({ depthTop = 1.0, depthBottom = 2.0 } = {}) {
  const g = new THREE.Group(), white = paint('#f6f4ee', { roughness: 0.3 });
  const half = GW / 2;
  for (const z of [-half, half]) {
    g.add(M(cyl(0.06, GH, 18), white, { at: [0, GH / 2, z] }));
    g.add(M(cyl(0.075, 0.06, 18), brass(0.25), { at: [0, 0.03, z] })); // brass ground sockets
  }
  g.add(M(cyl(0.06, GW + 0.12, 18).rotateX(Math.PI / 2), white, { at: [0, GH, 0] }));
  for (const z of [-half, half]) g.add(M(new THREE.SphereGeometry(0.061, 14, 10), white, { at: [0, GH, z] })); // rounded corners
  // the back frame: stanchions down from the bar corners, a ground bar along the back, struts
  const steelW = steel(0.35);
  for (const z of [-half, half]) {
    g.add(M(pipe([[-0.05, GH, z], [-depthTop, GH - 0.06, z], [-depthBottom, 0.04, z]], 0.028, 8, 16), steelW));
    g.add(M(pipe([[-0.05, 0.03, z], [-depthBottom, 0.03, z]], 0.026, 8, 4), steelW));
  }
  g.add(M(cyl(0.026, GW, 10).rotateX(Math.PI / 2), steelW, { at: [-depthBottom, 0.03, 0] }));
  g.add(M(cyl(0.024, GW, 10).rotateX(Math.PI / 2), steelW, { at: [-depthTop, GH - 0.06, 0] }));
  // net hooks along the bar and the posts, and pegs along the back on the grass
  const hooks = [];
  for (let i = 0; i <= 18; i++) hooks.push([-0.07, GH - 0.03, -half + (i / 18) * GW]);
  for (const z of [-half, half]) for (let i = 1; i < 7; i++) hooks.push([-0.07, (i / 7) * GH, z]);
  g.add(scatter(new THREE.TorusGeometry(0.022, 0.007, 6, 10), steel(0.3), hooks.length, (i, d) => { d.position.set(...hooks[i]); d.rotation.y = Math.PI / 2; }));
  g.add(scatter(new THREE.CylinderGeometry(0.012, 0.004, 0.12, 6), matte('#e2dccb', 0.6), 15, (i, d) => { d.position.set(-depthBottom - 0.05, 0.04, -half + (i / 14) * GW); d.rotation.z = 0.5; }));
  // the net: back panel (a grid that bulges), roof and side panels
  const back = new THREE.PlaneGeometry(GW, Math.hypot(GH, depthBottom - depthTop), 36, 14);
  const backMesh = M(back, netMat([GW / 0.12, Math.hypot(GH, depthBottom - depthTop) / 0.12]), { cast: false });
  const tilt = Math.atan2(depthBottom - depthTop, GH);
  backMesh.rotation.set(-tilt, -Math.PI / 2, 0, 'YXZ');
  backMesh.position.set(-(depthTop + depthBottom) / 2, GH / 2, 0);
  backMesh.userData.noCollide = true;
  g.add(backMesh);
  const base = back.attributes.position.array.slice();
  const roof = M(new THREE.PlaneGeometry(GW, depthTop), netMat([GW / 0.12, depthTop / 0.12]), { cast: false, rot: [-Math.PI / 2, 0, Math.PI / 2], at: [-depthTop / 2, GH - 0.03, 0] });
  roof.userData.noCollide = true;
  g.add(roof);
  for (const z of [-half, half]) {
    const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(depthBottom, 0), new THREE.Vector2(depthTop, GH), new THREE.Vector2(0, GH)]);
    const geo = new THREE.ShapeGeometry(sh);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.12, uv.getY(i) / 0.12);
    const side = M(geo, netMat([1, 1]), { cast: false, rot: [0, Math.PI, 0], at: [0, 0, z] });
    side.userData.noCollide = true;
    g.add(side);
  }
  // bulge(y, z, amount): push the back net outward (-x) round the point the ball hits, by `amount` metres
  g.userData.bulge = (y, z, amount) => {
    const p = back.attributes.position.array;
    // the panel's own space: x along the goal (z in goal space, flipped by the turn), y up the panel
    const L = Math.hypot(GH, depthBottom - depthTop);
    const py = (y / GH - 0.5) * L;
    for (let i = 0; i < p.length; i += 3) {
      const dx = base[i] - z, dy = base[i + 1] - py, f = amount * Math.exp(-(dx * dx) / 1.1 - (dy * dy) / 0.7);
      const edge = Math.min(1, (GW / 2 - Math.abs(base[i])) / 0.6, (L / 2 - Math.abs(base[i + 1])) / 0.4);
      p[i + 2] = base[i + 2] + f * Math.max(0, edge);
    }
    back.attributes.position.needsUpdate = true;
  };
  return g;
}

// ---- the scoreboard: a tall toy flip board (team rows, flip cards, the clock, a ring of bulbs, a ladder) ----
const DIG = '900 200px Poppins, "Arial Black", sans-serif';
const cardTex = (txt, bg = '#16182a', fg = '#ffd25a') => canvasTex(200, 260, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, 0, w, h / 2);
  c.font = DIG.replace('200', txt.length > 1 ? '150' : '200'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg;
  c.fillText(txt, w / 2, h / 2 + 10);
  c.fillStyle = '#05060c'; c.fillRect(0, h / 2 - 3, w, 6); // the split of the flip card
});
const _cards = new Map();
const card = (txt, fg) => { const k = txt + (fg || ''); if (!_cards.has(k)) _cards.set(k, cardTex(txt, '#16182a', fg)); return _cards.get(k); };
export function scoreboard({ legs = 1.5 } = {}) {
  const g = new THREE.Group();
  const W = 8.4, H = 7.2, navy = paint('#1d2a5e', { roughness: 0.3 });
  // two lattice legs, the panel, a brass trim round it
  for (const x of [-3.2, 3.2]) {
    g.add(M(rbox(0.5, legs + 1, 0.5, 0.05), paint('#c9ccd2', { roughness: 0.35 }), { at: [x, (legs + 1) / 2, 0.45] }));
    for (let y = 0.2; y < legs; y += 1.1) g.add(M(cyl(0.04, 1.2, 6).rotateZ(0.8), steel(0.3), { at: [x, y + 0.5, 0.3] }));
  }
  g.add(M(rbox(W, H, 0.5, 0.12), navy, { at: [0, legs + H / 2, 0] }));
  for (const [w, h, x, y] of [[W + 0.2, 0.16, 0, legs], [W + 0.2, 0.16, 0, legs + H], [0.16, H, -W / 2 - 0.05, legs + H / 2], [0.16, H, W / 2 + 0.05, legs + H / 2]]) g.add(M(rbox(w, h, 0.56, 0.05), brass(0.22), { at: [x, y, 0] }));
  // the header: a light sign with the competition's name in plain letters
  g.add(M(new THREE.PlaneGeometry(W - 0.8, 1.1), mapped(signTex(['CARIBBEAN CUP'], { w: 1024, h: 150, bg: '#f2ead6', fg: '#1d2a5e', border: null }), 0.5), { at: [0, legs + H - 0.85, 0.27], cast: false }));
  // two team rows: a name plate and a flip card each; the clock row below
  // each card is a set of meshes, one per value it can show; show(field, before, after, t0, t) flips from one to the other
  const cards = {};
  const addCard = (field, values, x, y, w, h, fg) => {
    cards[field] = {};
    for (const v of values) {
      const m = M(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: card(v, fg) }), { at: [x, y, 0.34], cast: false });
      m.visible = false;
      g.add(m);
      cards[field][v] = m;
    }
  };
  [['BARBADOS', legs + H - 2.35, 'b', ['0', '1', '2', '4']], ['GRENADA', legs + H - 3.95, 'gr', ['0', '1', '2']]].forEach(([name, y, f, vals]) => {
    g.add(M(new THREE.PlaneGeometry(4.8, 1.15), mapped(signTex([name], { w: 1024, h: 240, bg: '#f2ead6', fg: '#1d2a5e', border: '#1d2a5e' }), 0.5), { at: [-1.25, y, 0.27], cast: false }));
    g.add(M(rbox(1.5, 1.6, 0.2, 0.05), iron(), { at: [2.85, y, 0.22] }));
    addCard(f, vals, 2.85, y, 1.25, 1.45);
  });
  g.add(M(rbox(3.2, 1.25, 0.2, 0.05), iron(), { at: [0, legs + 1.0, 0.22] }));
  addCard('c', ["52'", "75'", "83'", "87'", "90'", 'ET'], 0, legs + 1.0, 3.0, 1.05, '#ff8a5a');
  g.userData.show = (field, before, after, t0, t) => {
    const u = Math.min(1, Math.max(0, (t - t0) / 0.32));
    for (const [v, m] of Object.entries(cards[field])) m.visible = v === (u < 0.5 ? before : after);
    const m = cards[field][u < 0.5 ? before : after];
    m.scale.y = Math.max(0.03, Math.abs(Math.cos(Math.PI * u)));
  };
  // a ring of bulbs, speaker horns on top, a ladder up the back, a roof cap
  const bulbs = [];
  for (let i = 0; i < 26; i++) bulbs.push([-W / 2 + 0.25 + (i / 25) * (W - 0.5), legs + H + 0.22, 0.12]);
  for (let i = 0; i < 26; i++) bulbs.push([-W / 2 + 0.25 + (i / 25) * (W - 0.5), legs - 0.22, 0.12]);
  g.add(scatter(new THREE.SphereGeometry(0.09, 10, 8), glow('#ffe3a0', 2.2), bulbs.length, (i, d) => d.position.set(...bulbs[i])));
  g.add(M(rbox(W + 0.6, 0.25, 1.0, 0.05), paint('#c44140'), { at: [0, legs + H + 0.45, -0.1] }));
  for (const x of [-2.5, 2.5]) g.add(M(new THREE.CylinderGeometry(0.35, 0.08, 0.7, 14, 1, true), paint('#d8d4c8', { side: THREE.DoubleSide }), { at: [x, legs + H + 0.95, 0], rot: [-1.2, 0, 0] }));
  const lad = new THREE.Group();
  for (const x of [-0.25, 0.25]) lad.add(M(cyl(0.03, H, 6), steel(0.3), { at: [x, H / 2, 0] }));
  for (let y = 0.3; y < H; y += 0.35) lad.add(M(cyl(0.02, 0.5, 6).rotateZ(Math.PI / 2), steel(0.3), { at: [0, y, 0] }));
  g.add(at(lad, 3.6, legs, -0.4));
  g.userData.card = card;
  return g;
}

// ---- stands: concrete steps with a crowd on them, a front wall, a rail; roof optional ----
const SHIRTS = ['#2457c8', '#f2c230', '#2457c8', '#f4efe2', '#c8302c', '#1f9a4a', '#2457c8', '#f2c230', '#e9dcc2', '#6a3f8a', '#e2862c', '#2457c8'];
const FACES = ['#7a4a2e', '#8a5a3a', '#6a3f28', '#9a6a46', '#5e3a26', '#c99a74'];
export function stand({ len = 70, rows = 9, step = 0.55, rise = 0.42, seed = 1, roof = false, gap = null, fill = 0.82 } = {}) {
  // built along x, the front at z = 0, rising toward -z (turn it to face the pitch)
  const g = new THREE.Group(), r = rng(seed);
  const conc = matte('#b9b2a6', 0.92);
  for (let i = 0; i < rows; i++) g.add(M(new THREE.BoxGeometry(len, rise * (i + 1) + 1.2, step), conc, { at: [0, (rise * (i + 1) + 1.2) / 2, -i * step - step / 2], cast: false }));
  g.add(M(new THREE.BoxGeometry(len, 1.3, 0.25), paint('#e6e0d2', { roughness: 0.5 }), { at: [0, 0.65, 0.12] })); // the front wall
  g.add(M(cyl(0.035, len, 8).rotateZ(Math.PI / 2), steel(0.3), { at: [0, 1.95, 0.1] }));
  for (let x = -len / 2; x <= len / 2; x += 2.5) g.add(M(cyl(0.03, 0.7, 6), steel(0.3), { at: [x, 1.6, 0.1] }));
  // the crowd: a body and a head per seat, colour by colour
  const spots = [];
  for (let i = 0; i < rows; i++) for (let x = -len / 2 + 0.4; x < len / 2 - 0.4; x += 0.62) {
    if (gap && x > gap[0] && x < gap[1]) continue;
    if (r() > fill) continue;
    spots.push([x + (r() - 0.5) * 0.18, rise * (i + 1) + 1.2, -i * step - step * 0.5, r()]);
  }
  const body = new THREE.CapsuleGeometry(0.17, 0.26, 4, 8);
  g.add(scatter(body, new THREE.MeshStandardMaterial({ roughness: 0.7 }), spots.length, (i, d) => { const s = spots[i]; d.position.set(s[0], s[1] + 0.32, s[2]); d.scale.set(1, 1, 0.8); return SHIRTS[Math.floor(s[3] * SHIRTS.length)]; }, { colors: SHIRTS }));
  g.add(scatter(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.6 }), spots.length, (i, d) => { const s = spots[i]; d.position.set(s[0], s[1] + 0.72, s[2]); return FACES[Math.floor((s[3] * 7.3 % 1) * FACES.length)]; }, { colors: FACES }));
  // a few flags in the crowd: plain stripes
  for (let k = 0; k < Math.round(len / 14); k++) {
    const x = -len / 2 + 4 + r() * (len - 8), row = 1 + Math.floor(r() * (rows - 2)), y = rise * (row + 1) + 1.2;
    const cols = r() < 0.6 ? ['#2457c8', '#f2c230', '#2457c8'] : ['#c8302c', '#f6d23a', '#1f9a4a'];
    g.add(M(cyl(0.02, 1.8, 5), matte('#5a4a3a'), { at: [x, y + 0.9, -row * step] }));
    g.add(M(new THREE.PlaneGeometry(1.1, 0.7), mapped(canvasTex(96, 64, (c) => cols.forEach((col, j) => { c.fillStyle = col; c.fillRect(j * 32, 0, 32, 64); })), 0.8, { side: THREE.DoubleSide }), { at: [x + 0.56, y + 1.45, -row * step], cast: false }));
  }
  const top = rise * rows + 1.2;
  g.add(M(new THREE.BoxGeometry(len, 2.2, 0.4), matte('#a59e92', 0.9), { at: [0, top + 1.1, -rows * step - 0.2] })); // back wall
  if (roof) {
    const rh = top + 4.6;
    g.add(M(rbox(len + 1, 0.35, rows * step + 2.4, 0.06), paint('#c44140', { roughness: 0.35 }), { at: [0, rh, -rows * step / 2 + 0.6], rot: [-0.06, 0, 0] }));
    for (let x = -len / 2 + 2; x <= len / 2 - 2; x += 10) g.add(M(cyl(0.16, rh - top + 2, 10), paint('#d8d8dc', { roughness: 0.3 }), { at: [x, (rh + top - 2) / 2, -rows * step + 0.2] }));
  }
  g.userData.top = top;
  return g;
}

// ---- a floodlight pylon: a lattice mast with a bank of lamps ----
export function floodlight(h = 26, lit = false) {
  const g = new THREE.Group(), m = paint('#c9ccd2', { roughness: 0.35 });
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) g.add(M(cyl(0.07, h, 6), m, { at: [x * (1 - 0.0), h / 2, z] }));
  for (let y = 1; y < h; y += 1.6) for (const [a, b] of [[[-0.5, -0.5], [0.5, 0.5]], [[0.5, -0.5], [-0.5, 0.5]]]) g.add(M(pipe([[a[0], y, a[1]], [b[0], y + 1.6, b[1]]], 0.03, 5, 2), steel(0.4)));
  const head = new THREE.Group();
  head.add(M(rbox(4.2, 2.6, 0.4, 0.05), paint('#9aa0aa', { roughness: 0.3 }), { at: [0, 0, 0] }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    head.add(M(cyl(0.32, 0.3, 14).rotateX(Math.PI / 2), iron(), { at: [-1.5 + i, -0.8 + j * 0.8, 0.3] }));
    head.add(M(new THREE.CircleGeometry(0.27, 16), matte('#e8e6de', 0.2), { at: [-1.5 + i, -0.8 + j * 0.8, 0.46], cast: false }));
    const on = M(new THREE.CircleGeometry(0.27, 16), glow('#fff4dc', 3), { at: [-1.5 + i, -0.8 + j * 0.8, 0.47], cast: false });
    on.visible = lit; on.userData.lamp = true;
    head.add(on);
  }
  g.userData.setLit = (v) => head.traverse((o) => { if (o.userData.lamp) o.visible = v; });
  head.position.set(0, h + 1, 0.4);
  head.rotation.x = 0.35;
  g.add(head);
  return g;
}

// ---- a palm tree ----
export function palm(h = 9, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), lean = (r() - 0.5) * 0.3;
  const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([lean * h * k * k, h * k, 0]); }
  g.add(M(pipe(pts, 0.22, 8, 24), matte('#8a6e52', 0.95)));
  for (let i = 1; i < 8; i++) g.add(M(new THREE.TorusGeometry(0.23, 0.04, 6, 12), matte('#6e563e', 0.95), { at: [lean * h * (i / 8) ** 2, h * (i / 8), 0], rot: [Math.PI / 2, 0, 0] }));
  const leaf = new THREE.ConeGeometry(0.5, 4.2, 4, 1); leaf.translate(0, 2.1, 0); leaf.scale(1, 1, 0.25);
  const tip = [lean * h, h, 0];
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 6.283 + r(), droop = 0.9 + r() * 0.6;
    const m = M(leaf, matte(['#3f7a3a', '#4f8c3e', '#356a32'][k % 3], 0.8), { at: tip });
    m.rotation.order = 'YZX'; m.rotation.set(0, a, -droop);
    g.add(m);
  }
  g.add(M(new THREE.SphereGeometry(0.35, 10, 8), matte('#7a5a30', 0.8), { at: [tip[0], tip[1] - 0.2, 0] }));
  return g;
}

// ---- an advertising board along the touchline: plain colour stripes, no brands ----
export function adBoard(len = 6, i = 0) {
  const sets = [['#2457c8', '#f2c230', '#f4efe2'], ['#c8302c', '#f4efe2', '#1d2a5e'], ['#1f9a4a', '#f6d23a', '#1b1a1e'], ['#e2862c', '#f4efe2', '#2457c8']];
  const cols = sets[i % sets.length];
  const tex = canvasTex(512, 64, (c, w, h) => { c.fillStyle = cols[0]; c.fillRect(0, 0, w, h); c.fillStyle = cols[1]; c.fillRect(0, h * 0.62, w, h * 0.16); for (let x = 30; x < w; x += 120) { c.fillStyle = cols[2]; c.beginPath(); c.arc(x, h * 0.34, 14, 0, 6.283); c.fill(); c.fillRect(x + 24, h * 0.24, 60, h * 0.2); } });
  const g = new THREE.Group();
  g.add(M(rbox(len, 0.9, 0.12, 0.03), paint('#e6e0d2', { roughness: 0.4 }), { at: [0, 0.45, -0.07] }));
  g.add(M(new THREE.PlaneGeometry(len - 0.1, 0.8), mapped(tex, 0.5), { at: [0, 0.45, 0.002], cast: false }));
  for (const x of [-len / 2 + 0.3, len / 2 - 0.3]) g.add(M(rbox(0.06, 0.6, 0.5, 0.01), steel(0.4), { at: [x, 0.3, -0.35], rot: [-0.6, 0, 0] }));
  return g;
}

// ---- a dugout: a shelter with a curved roof, a long bench, kit bags, a water crate (opens toward +z) ----
export function dugout(w = 6) {
  const g = new THREE.Group(), shell = paint('#1d2a5e', { roughness: 0.35 });
  g.add(M(rbox(w, 2.3, 0.15, 0.03), shell, { at: [0, 1.15, -1.0] }));
  for (const x of [-w / 2, w / 2]) g.add(M(rbox(0.15, 2.3, 2.0, 0.03), shell, { at: [x, 1.15, 0] }));
  g.add(M(rbox(w + 0.2, 0.12, 2.3, 0.05), paint('#e6e0d2', { roughness: 0.3 }), { at: [0, 2.32, 0.1], rot: [0.08, 0, 0] }));
  g.add(M(rbox(w - 0.3, 0.08, 0.32, 0.02), paint('#c44140'), { at: [0, 0.45, -0.76] }));
  for (const x of [-w / 2 + 0.5, 0, w / 2 - 0.5]) g.add(M(rbox(0.08, 0.41, 0.2, 0.01), steel(0.35), { at: [x, 0.205, -0.8] }));
  g.add(M(rbox(w - 0.3, 0.45, 0.06, 0.02), paint('#c44140'), { at: [0, 0.75, -0.92] }));
  // a kit bag and a crate of water bottles beside it
  g.add(M(new THREE.CapsuleGeometry(0.22, 0.6, 4, 10).rotateZ(Math.PI / 2), paint('#1f8a44', { roughness: 0.5 }), { at: [w / 2 + 0.7, 0.22, -0.2] }));
  const crateG = new THREE.Group();
  crateG.add(M(rbox(0.5, 0.3, 0.4, 0.02), paint('#e2862c'), { at: [0, 0.15, 0] }));
  for (let i = 0; i < 6; i++) crateG.add(M(cyl(0.04, 0.26, 10), new THREE.MeshPhysicalMaterial({ color: '#9fd2ee', roughness: 0.1, clearcoat: 1 }), { at: [-0.15 + (i % 3) * 0.15, 0.4, -0.08 + Math.floor(i / 3) * 0.16] }));
  g.add(at(crateG, -w / 2 - 0.6, 0, 0.1));
  return g;
}
export function cornerFlag(color = '#f2c230') {
  return G(M(cyl(0.025, 1.6, 8), paint('#f4efe2'), { at: [0, 0.8, 0] }), M(new THREE.PlaneGeometry(0.4, 0.3), matte(color, 0.7, { side: THREE.DoubleSide }), { at: [0.2, 1.45, 0], cast: false }));
}
// ---- the touchline props: a TV camera on its tripod, a reporter's microphone and tape recorder, a clipboard ----
export function tvCamera() {
  const g = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.283; g.add(M(pipe([[Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], [0, 1.25, 0]], 0.022, 6, 2), iron())); }
  g.add(M(rbox(0.32, 0.36, 0.7, 0.05), paint('#2a2c34', { roughness: 0.3 }), { at: [0, 1.45, 0] }));
  g.add(M(cyl(0.11, 0.3, 16).rotateX(Math.PI / 2), iron(), { at: [0, 1.48, 0.48] }));
  g.add(M(new THREE.CircleGeometry(0.09, 16), glass('#3a5a7a', 0.9), { at: [0, 1.48, 0.635], cast: false }));
  g.add(M(rbox(0.12, 0.14, 0.2, 0.02), paint('#c44140'), { at: [0, 1.7, -0.1] }));
  return g;
}
export function microphone() {
  return G(M(cyl(0.022, 0.22, 10), iron(), { at: [0, 0, 0] }), M(new THREE.SphereGeometry(0.045, 14, 10), steel(0.5), { at: [0, 0.14, 0] }), M(rbox(0.06, 0.05, 0.06, 0.01), paint('#c44140'), { at: [0, 0.07, 0] }));
}
export function clipboard() {
  const g = new THREE.Group();
  g.add(M(rbox(0.24, 0.33, 0.012, 0.004), matte('#8a6a44', 0.7)));
  g.add(M(new THREE.PlaneGeometry(0.2, 0.27), mapped(canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#f2eee2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3a4a'; c.lineWidth = 2; for (let y = 24; y < h; y += 14) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10 - (y % 3) * 8, y); c.stroke(); } c.strokeRect(20, 40, 40, 30); }), 0.7), { at: [0, -0.015, 0.008], cast: false }));
  g.add(M(rbox(0.1, 0.03, 0.02, 0.005), steel(0.25), { at: [0, 0.155, 0.012] }));
  return g;
}
export function tapeRecorder() {
  return G(M(rbox(0.3, 0.09, 0.2, 0.015), paint('#3a3a44', { roughness: 0.3 }), { at: [0, 0.045, 0] }), M(new THREE.CircleGeometry(0.04, 14), steel(0.3), { at: [-0.07, 0.091, 0], rot: [-Math.PI / 2, 0, 0], cast: false }), M(new THREE.CircleGeometry(0.04, 14), steel(0.3), { at: [0.07, 0.091, 0], rot: [-Math.PI / 2, 0, 0], cast: false }), M(rbox(0.26, 0.012, 0.02, 0.004), matte('#2a2a2a'), { at: [0, 0.1, -0.12] }));
}
// a glowing flat arrow on the ground (the board-game view), along +x from 0 to len; grow(k) shows the first k of it
export function arrow(len, color, w = 1.6) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -w * 0.3); sh.lineTo(len - w, -w * 0.3); sh.lineTo(len - w, -w * 0.7); sh.lineTo(len, 0); sh.lineTo(len - w, w * 0.7); sh.lineTo(len - w, w * 0.3); sh.lineTo(0, w * 0.3); sh.closePath();
  const m = M(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0.85, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  m.renderOrder = 3;
  const g = new THREE.Group(); g.add(m);
  g.userData.grow = (k) => { g.visible = k > 0.001; m.scale.x = Math.max(0.001, k); };
  return g;
}
export { ease };
