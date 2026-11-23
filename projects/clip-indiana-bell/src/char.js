// 2D flat cartoon people built from painted flat shapes, standing inside the 3D world.
// One base design; variants only by palette, hat and glasses.
import * as THREE from 'three';
import { INK, rng, shade } from './kit.js';

const PX = 520; // canvas pixels per metre
const L1 = 0.3, L2 = 0.3; // upper arm, forearm
const SHOULDER_X = 0.155, SHOULDER_Y = 1.04, HIP_Y = 0.6, NECK_Y = 1.12;

function canvas(wm, hm) {
  const c = document.createElement('canvas');
  c.width = Math.round(wm * PX);
  c.height = Math.round(hm * PX);
  return c;
}
function part(c, ax, ay) {
  const w = c.width / PX, h = c.height / PX;
  const g = new THREE.PlaneGeometry(w, h);
  g.translate(w / 2 - ax, ay - h / 2, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  return new THREE.Mesh(g, m);
}
function path(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
}
// hand-drawn ink band of varying thickness, then the flat fill on top
function inkPoly(ctx, pts, fill, r, inkW) {
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const n = pts.length, ph = r() * 6.283, f = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    ctx.lineWidth = inkW * (1 + 0.38 * Math.sin((i / n) * 6.283 * f + ph) + (r() - 0.5) * 0.22);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  path(ctx, pts);
  ctx.fill();
}
function blob(cx, cy, rx, ry, n, wob, r, a0 = 0, a1 = 6.283) {
  const pts = [], p1 = r() * 6.283, p2 = r() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (a1 - a0 > 6.2 ? n : n - 1);
    const k = 1 + wob * Math.sin(3 * a + p1) + wob * 0.6 * Math.sin(5 * a + p2);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
function inkLine(ctx, pts, w) {
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
}

function drawHead(o, r) {
  const c = canvas(1.0, 1.1), ctx = c.getContext('2d');
  const cx = 0.5 * PX, cy = 0.62 * PX, R = 0.3 * PX, ink = 0.021 * PX, u = PX;
  const head = blob(cx, cy, R, R * 0.97, 72, 0.01, r);
  inkPoly(ctx, head, o.skin, r, ink);
  const dx = o.look * 0.04 * u;
  // hair fringe, clipped to the head
  ctx.save();
  path(ctx, head);
  ctx.clip();
  ctx.fillStyle = o.hair;
  const yb = cy - 0.135 * u, n = 5, s = (2 * R + 20) / n;
  ctx.beginPath();
  ctx.moveTo(cx - R - 10, cy - R - 10);
  ctx.lineTo(cx + R + 10, cy - R - 10);
  ctx.lineTo(cx + R + 10, yb);
  const fr = [[cx + R + 10, yb]];
  for (let i = 0; i < n; i++) {
    const x1 = cx + R + 10 - (i + 1) * s, xm = x1 + s / 2, y1 = yb + (r() - 0.5) * 0.03 * u + (i === n - 1 ? -0.02 * u : 0);
    ctx.quadraticCurveTo(xm + dx * 0.5, yb + 0.085 * u, x1, y1);
    fr.push([xm + dx * 0.5, yb + 0.085 * u, x1, y1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = ink * 0.6;
  ctx.beginPath();
  ctx.moveTo(fr[0][0], fr[0][1]);
  for (let i = 1; i < fr.length; i++) ctx.quadraticCurveTo(fr[i][0], fr[i][1], fr[i][2], fr[i][3]);
  ctx.stroke();
  ctx.restore();
  // cheeks
  ctx.fillStyle = 'rgba(226,120,96,0.28)';
  for (const sg of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sg * 0.17 * u, cy + 0.085 * u, 0.045 * u, 0.03 * u, 0, 0, 6.283);
    ctx.fill();
  }
  // calm half-lidded eyes
  const ey = cy + 0.005 * u, rx = 0.052 * u, ry = 0.046 * u;
  for (const sg of [-1, 1]) {
    const ex = cx + dx + sg * 0.108 * u;
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, 0, 0, 6.283);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, 0, 0, 6.283);
    ctx.clip();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + o.look * 0.012 * u, ey + (o.eyesUp ? -0.008 : 0.014) * u, 0.021 * u, 0, 6.283);
    ctx.fill();
    const lid = o.eyesUp ? ey - ry * 0.55 : ey - ry * 0.08;
    ctx.fillStyle = shade(o.skin, -0.05);
    ctx.fillRect(ex - rx - 2, ey - ry - 2, 2 * rx + 4, lid - (ey - ry) + 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.011 * u;
    ctx.beginPath();
    ctx.moveTo(ex - rx, lid);
    ctx.lineTo(ex + rx, lid);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.0115 * u;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, 0, 0, 6.283);
    ctx.stroke();
    if (o.glasses) {
      ctx.lineWidth = 0.012 * u;
      ctx.beginPath();
      ctx.arc(ex, ey, 0.075 * u, 0, 6.283);
      ctx.stroke();
    }
  }
  if (o.glasses) inkLine(ctx, [[cx + dx - 0.033 * u, ey], [cx + dx + 0.033 * u, ey]], 0.012 * u);
  // tiny smile
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.012 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx + dx, cy + 0.1 * u, 0.045 * u, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // hats
  if (o.hat === 'bowler') {
    const hy = cy - 0.17 * u;
    const dome = blob(cx, hy, 0.255 * u, 0.225 * u, 30, 0.008, r, Math.PI, 2 * Math.PI);
    inkPoly(ctx, dome, o.hatColor, r, ink);
    ctx.fillStyle = shade(o.hatColor, 0.12);
    ctx.fillRect(cx - 0.25 * u, hy - 0.06 * u, 0.5 * u, 0.045 * u);
    inkPoly(ctx, blob(cx, hy, 0.36 * u, 0.045 * u, 40, 0.01, r), o.hatColor, r, ink * 0.9);
  } else if (o.hat === 'cap') {
    const hy = cy - 0.16 * u;
    inkPoly(ctx, blob(cx + o.look * 0.16 * u, hy + 0.005 * u, 0.22 * u, 0.04 * u, 30, 0.01, r), shade(o.hatColor, -0.06), r, ink * 0.9);
    const dome = blob(cx, hy, 0.3 * u, 0.17 * u, 30, 0.01, r, Math.PI, 2 * Math.PI);
    inkPoly(ctx, dome, o.hatColor, r, ink);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx, hy - 0.17 * u, 0.022 * u, 0, 6.283);
    ctx.fill();
  }
  return part(c, 0.5, 0.89);
}

function drawTorso(o, r) {
  const c = canvas(0.7, 0.72), ctx = c.getContext('2d'), u = PX;
  const cx = 0.35 * u, cy = 0.36 * u, pts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * 6.283;
    const k = 1 + 0.012 * Math.sin(3 * a + 1.3);
    pts.push([cx + (0.172 + 0.062 * Math.sin(a)) * u * Math.cos(a) * k, cy + 0.285 * u * Math.sin(a) * k]);
  }
  inkPoly(ctx, pts, o.jacket, r, 0.021 * u);
  ctx.save();
  path(ctx, pts);
  ctx.clip();
  ctx.fillStyle = o.trousers;
  ctx.fillRect(0, cy + 0.125 * u, c.width, c.height);
  inkLine(ctx, [[cx - 0.3 * u, cy + 0.125 * u], [cx, cy + 0.133 * u], [cx + 0.3 * u, cy + 0.125 * u]], 0.012 * u);
  ctx.restore();
  // pocket patch
  ctx.fillStyle = shade(o.jacket, 0.09);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.01 * u;
  ctx.beginPath();
  ctx.rect(cx + 0.055 * u, cy - 0.045 * u, 0.075 * u, 0.065 * u);
  ctx.fill();
  ctx.stroke();
  // white collar
  ctx.fillStyle = '#fffaf0';
  const col = [[cx - 0.1 * u, cy - 0.262 * u], [cx - 0.012 * u, cy - 0.125 * u], [cx, cy - 0.2 * u], [cx + 0.012 * u, cy - 0.125 * u], [cx + 0.1 * u, cy - 0.262 * u], [cx, cy - 0.29 * u]];
  path(ctx, col);
  ctx.fill();
  ctx.lineWidth = 0.011 * u;
  ctx.stroke();
  // tie
  ctx.fillStyle = o.tie;
  const tie = [[cx - 0.022 * u, cy - 0.2 * u], [cx + 0.022 * u, cy - 0.2 * u], [cx + 0.012 * u, cy - 0.165 * u], [cx + 0.034 * u, cy - 0.01 * u], [cx, cy + 0.035 * u], [cx - 0.034 * u, cy - 0.01 * u], [cx - 0.012 * u, cy - 0.165 * u]];
  path(ctx, tie);
  ctx.fill();
  ctx.lineWidth = 0.01 * u;
  ctx.stroke();
  return part(c, 0.35, 0.36);
}

function drawLimb(len, w1, w2, color, r, end) {
  const c = canvas(0.24, len + 0.16), ctx = c.getContext('2d'), u = PX;
  const cx = 0.12 * u, y0 = 0.05 * u, y1 = (0.05 + len) * u;
  const pts = [[cx - (w1 / 2) * u, y0], [cx + (w1 / 2) * u, y0], [cx + (w2 / 2) * u, (y0 + y1) / 2 + r() * 3], [cx + (w2 / 2) * u, y1], [cx - (w2 / 2) * u, y1], [cx - (w2 / 2) * u, (y0 + y1) / 2 + r() * 3]];
  inkPoly(ctx, pts, color, r, 0.017 * u);
  if (end === 'hand') inkPoly(ctx, blob(cx, y1, 0.05 * u, 0.05 * u, 22, 0.02, r), '#2b1c1e', r, 0.014 * u);
  if (end === 'shoe') inkPoly(ctx, blob(cx + 0.022 * u, y1 + 0.01 * u, 0.075 * u, 0.038 * u, 22, 0.02, r), '#2b1c1e', r, 0.014 * u);
  return part(c, 0.12, 0.05);
}

function drawCup(r) {
  const c = canvas(0.3, 0.26), ctx = c.getContext('2d'), u = PX;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.022 * u;
  ctx.beginPath();
  ctx.arc(0.215 * u, 0.13 * u, 0.045 * u, -1.4, 1.4);
  ctx.stroke();
  inkPoly(ctx, [[0.07 * u, 0.05 * u], [0.21 * u, 0.05 * u], [0.195 * u, 0.2 * u], [0.085 * u, 0.2 * u]], '#f6efe0', r, 0.016 * u);
  ctx.fillStyle = '#c8553d';
  ctx.fillRect(0.078 * u, 0.1 * u, 0.125 * u, 0.03 * u);
  return part(c, 0.14, 0.19);
}

export function makeCharacter(o) {
  o = { skin: '#f6e1c8', hair: '#4a2f22', jacket: '#3f7f86', trousers: '#5a4636', tie: '#c8553d', limb: '#40292c', hat: 'none', hatColor: '#3a3438', glasses: false, look: 0.6, eyesUp: false, seed: 1, cup: false, blob: true, ...o };
  const r = rng(o.seed);
  const g = new THREE.Group(); // world placement
  const root = new THREE.Group(); // billboard yaw / pitch
  root.rotation.order = 'YXZ';
  const body = new THREE.Group(); // bob, lean
  g.add(root);
  root.add(body);
  if (o.blob) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: '#2a1718', transparent: true, opacity: 0.3, depthWrite: false }));
    b.rotation.x = -Math.PI / 2;
    b.scale.set(1, 0.55, 1);
    b.position.y = 0.012;
    g.add(b);
  }
  for (const s of [-1, 1]) {
    const leg = drawLimb(0.6, 0.07, 0.048, o.limb, r, 'shoe');
    leg.position.set(s * 0.085, HIP_Y, -0.006);
    if (s < 0) leg.scale.x = -1;
    body.add(leg);
  }
  const torso = drawTorso(o, r);
  torso.position.set(0, 0.86, 0);
  body.add(torso);
  const arms = {};
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * SHOULDER_X, SHOULDER_Y, s > 0 ? 0.03 : -0.012);
    sh.add(drawLimb(L1, 0.062, 0.05, o.limb, r, null));
    const el = new THREE.Group();
    el.position.set(0, -L1, 0.002);
    el.add(drawLimb(L2, 0.05, 0.04, o.limb, r, 'hand'));
    const hand = new THREE.Group();
    hand.position.set(0, -L2, 0.003);
    el.add(hand);
    sh.add(el);
    body.add(sh);
    arms[s] = { sh, el, hand, s };
  }
  let cup = null;
  if (o.cup) {
    cup = drawCup(r);
    arms[1].hand.add(cup);
  }
  const neck = new THREE.Group();
  neck.position.set(0, NECK_Y, 0.02);
  neck.add(drawHead(o, r));
  body.add(neck);

  function setArm(a, p) {
    if (!p) p = { hang: 0 };
    if (p.hang !== undefined) {
      a.sh.rotation.z = p.hang;
      a.el.rotation.z = p.bendHang || 0;
      return;
    }
    const sx = a.s * SHOULDER_X, dx = p.x - sx, dy = p.y - SHOULDER_Y;
    const d = Math.min(Math.hypot(dx, dy), (L1 + L2) * 0.998);
    const phi = Math.atan2(dx, -dy);
    const al = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const t1 = phi + (p.bend || 1) * al;
    const ex = sx + L1 * Math.sin(t1), eyy = SHOULDER_Y - L1 * Math.cos(t1);
    const k = d / Math.hypot(dx, dy);
    const t2 = Math.atan2(sx + dx * k - ex, -(SHOULDER_Y + dy * k - eyy));
    a.sh.rotation.z = t1;
    a.el.rotation.z = t2 - t1;
    a.total = t2;
  }
  const _v = new THREE.Vector3();
  return {
    g, root, body, arms, cup, neck,
    // p: {bob, lean, head, armR, armL, cupTilt}
    pose(p) {
      body.position.y = p.bob || 0;
      body.rotation.z = p.lean || 0;
      neck.rotation.z = p.head || 0;
      setArm(arms[1], p.armR);
      setArm(arms[-1], p.armL);
      if (cup) cup.rotation.z = -(arms[1].total || 0) + (p.cupTilt || 0);
    },
    // turn toward the camera, clamped so the flat figure is never edge-on
    face(cam, baseYaw = 0, yawClamp = 0.7, pitchClamp = 0.5) {
      g.getWorldPosition(_v);
      const dx = cam.x - _v.x, dz = cam.z - _v.z, dy = cam.y - (_v.y + 1.0);
      let yaw = Math.atan2(dx, dz) - baseYaw;
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      root.rotation.y = baseYaw + Math.max(-yawClamp, Math.min(yawClamp, yaw));
      root.rotation.x = -Math.max(0, Math.min(pitchClamp, Math.atan2(dy, Math.hypot(dx, dz))));
    },
  };
}
