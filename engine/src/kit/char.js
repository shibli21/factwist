// 2D flat cartoon people built from painted flat shapes, standing inside the 3D world.
// One base design; variants only by palette, hat and glasses. Art sets are shared between instances.
import * as THREE from 'three';
import { INK, rng, shade } from './kit.js';

const PX = 440; // canvas pixels per metre
export const L1 = 0.3, L2 = 0.3; // upper arm, forearm
export const T1 = 0.31, T2 = 0.31; // thigh, shin
export const SHOULDER_X = 0.155, SHOULDER_Y = 1.04, HIP_Y = 0.62, NECK_Y = 1.12, HEAD_Y = 0.27;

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

const HCX = 0.5, HCY = 0.7; // head centre on the head / hat canvases (1.0 x 1.2 m)
function drawHead(o, r) {
  const c = canvas(1.0, 1.2), ctx = c.getContext('2d'), u = PX;
  const cx = HCX * u, cy = HCY * u, R = 0.3 * u, ink = 0.021 * u;
  const head = blob(cx, cy, R, R * 0.97, 72, 0.01, r);
  inkPoly(ctx, head, o.skin, r, ink);
  const dx = o.look * 0.04 * u;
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
  ctx.fillStyle = 'rgba(226,120,96,0.28)';
  for (const sg of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sg * 0.17 * u, cy + 0.085 * u, 0.045 * u, 0.03 * u, 0, 0, 6.283);
    ctx.fill();
  }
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
    ctx.arc(ex + o.look * 0.012 * u, ey + 0.014 * u, 0.021 * u, 0, 6.283);
    ctx.fill();
    const lid = ey - ry * 0.08;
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
  if (o.glasses) {
    ctx.lineWidth = 0.012 * u;
    ctx.beginPath();
    ctx.moveTo(cx + dx - 0.033 * u, ey);
    ctx.lineTo(cx + dx + 0.033 * u, ey);
    ctx.stroke();
  }
  return part(c, HCX, HCY + HEAD_Y);
}

// closed eyelids for blinks
function drawLid(o) {
  const c = canvas(0.4, 0.16), ctx = c.getContext('2d'), u = PX;
  for (const sg of [-1, 1]) {
    const ex = (0.2 + sg * 0.108) * u, ey = 0.08 * u;
    ctx.fillStyle = shade(o.skin, -0.05);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.0115 * u;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 0.054 * u, 0.048 * u, 0, 0, 6.283);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex - 0.05 * u, ey + 0.02 * u);
    ctx.quadraticCurveTo(ex, ey + 0.04 * u, ex + 0.05 * u, ey + 0.02 * u);
    ctx.stroke();
  }
  return part(c, 0.2, 0.08);
}

function drawMouth(kind) {
  const c = canvas(0.3, 0.22), ctx = c.getContext('2d'), u = PX, cx = 0.15 * u, cy = 0.09 * u;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.013 * u;
  if (kind === 'smile') {
    ctx.beginPath();
    ctx.arc(cx, cy - 0.02 * u, 0.048 * u, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (kind === 'grin') {
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(cx - 0.085 * u, cy - 0.01 * u);
    ctx.quadraticCurveTo(cx, cy + 0.015 * u, cx + 0.085 * u, cy - 0.01 * u);
    ctx.quadraticCurveTo(cx, cy + 0.125 * u, cx - 0.085 * u, cy - 0.01 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'o') {
    ctx.fillStyle = '#5a2a2a';
    ctx.lineWidth = 0.016 * u;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.02 * u, 0.03 * u, 0.034 * u, 0, 0, 6.283);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5a2a2a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.03 * u, 0.055 * u, 0.068 * u, 0, 0, 6.283);
    ctx.fill();
    ctx.stroke();
  }
  return part(c, 0.15, 0.09);
}

function drawHat(o, r) {
  const c = canvas(1.0, 1.2), ctx = c.getContext('2d'), u = PX;
  const cx = HCX * u, cy = HCY * u, ink = 0.021 * u, col = o.hatColor;
  if (o.hat === 'shako') {
    const by = cy - 0.19 * u, ty = cy - 0.56 * u;
    inkPoly(ctx, blob(cx + o.look * 0.2 * u, by + 0.012 * u, 0.2 * u, 0.04 * u, 26, 0.01, r), shade(col, 0.05), r, ink * 0.9); // visor
    inkPoly(ctx, [[cx - 0.215 * u, by], [cx - 0.24 * u, ty], [cx + 0.24 * u, ty], [cx + 0.215 * u, by]], col, r, ink);
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(cx - 0.214 * u, by - 0.05 * u, 0.428 * u, 0.035 * u);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.01 * u;
    ctx.beginPath();
    ctx.moveTo(cx + o.look * 0.05 * u, by - 0.2 * u);
    ctx.lineTo(cx + o.look * 0.05 * u + 0.055 * u, by - 0.13 * u);
    ctx.lineTo(cx + o.look * 0.05 * u, by - 0.07 * u);
    ctx.lineTo(cx + o.look * 0.05 * u - 0.055 * u, by - 0.13 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    inkPoly(ctx, blob(cx + o.look * 0.05 * u, ty - 0.055 * u, 0.055 * u, 0.065 * u, 20, 0.03, r), o.plume || '#f3ead6', r, ink * 0.8);
  } else if (o.hat === 'bicorne') {
    const by = cy - 0.17 * u, pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (Math.PI * i) / 24;
      pts.push([cx + Math.cos(a) * 0.47 * u, by + Math.sin(a) * 0.3 * u]);
    }
    for (let i = 24; i >= 0; i--) {
      const a = Math.PI + (Math.PI * i) / 24;
      pts.push([cx + Math.cos(a) * 0.47 * u, by + 0.05 * u + Math.sin(a) * 0.09 * u]);
    }
    inkPoly(ctx, pts, col, r, ink);
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 0.02 * u;
    ctx.beginPath();
    ctx.arc(cx, by, 0.1 * u, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    inkPoly(ctx, blob(cx + 0.02 * u, by - 0.2 * u, 0.045 * u, 0.045 * u, 18, 0.03, r), '#c23b2e', r, ink * 0.7);
  } else if (o.hat === 'bowler' || o.hat === 'top') {
    const hy = cy - 0.17 * u;
    if (o.hat === 'top') inkPoly(ctx, [[cx - 0.2 * u, hy], [cx - 0.215 * u, hy - 0.4 * u], [cx + 0.215 * u, hy - 0.4 * u], [cx + 0.2 * u, hy]], col, r, ink);
    else inkPoly(ctx, blob(cx, hy, 0.25 * u, 0.26 * u, 30, 0.01, r, Math.PI, 2 * Math.PI), col, r, ink);
    ctx.fillStyle = o.band || '#8a3b2e';
    ctx.fillRect(cx - 0.2 * u, hy - 0.085 * u, 0.4 * u, 0.045 * u);
    inkPoly(ctx, blob(cx, hy, 0.36 * u, 0.045 * u, 30, 0.01, r), shade(col, -0.04), r, ink * 0.9); // brim
  } else if (o.hat === 'cap') {
    const hy = cy - 0.16 * u;
    inkPoly(ctx, blob(cx + o.look * 0.16 * u, hy + 0.005 * u, 0.22 * u, 0.04 * u, 30, 0.01, r), shade(col, -0.06), r, ink * 0.9);
    inkPoly(ctx, blob(cx, hy, 0.3 * u, 0.17 * u, 30, 0.01, r, Math.PI, 2 * Math.PI), col, r, ink);
  } else return null;
  return part(c, HCX, HCY + HEAD_Y);
}

function drawTorso(o, r) {
  const c = canvas(0.7, 0.72), ctx = c.getContext('2d'), u = PX;
  const cx = 0.35 * u, cy = 0.36 * u, pts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * 6.283, k = 1 + 0.012 * Math.sin(3 * a + 1.3);
    pts.push([cx + (0.172 + 0.062 * Math.sin(a)) * u * Math.cos(a) * k, cy + 0.285 * u * Math.sin(a) * k]);
  }
  inkPoly(ctx, pts, o.jacket, r, 0.021 * u);
  ctx.save();
  path(ctx, pts);
  ctx.clip();
  ctx.fillStyle = o.trousers;
  ctx.fillRect(0, cy + 0.125 * u, c.width, c.height);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.012 * u;
  ctx.beginPath();
  ctx.moveTo(cx - 0.3 * u, cy + 0.125 * u);
  ctx.lineTo(cx + 0.3 * u, cy + 0.125 * u);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = shade(o.jacket, 0.09);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.01 * u;
  ctx.beginPath();
  ctx.rect(cx + 0.055 * u, cy - 0.045 * u, 0.075 * u, 0.065 * u);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  path(ctx, [[cx - 0.1 * u, cy - 0.262 * u], [cx - 0.012 * u, cy - 0.125 * u], [cx, cy - 0.2 * u], [cx + 0.012 * u, cy - 0.125 * u], [cx + 0.1 * u, cy - 0.262 * u], [cx, cy - 0.29 * u]]);
  ctx.fill();
  ctx.lineWidth = 0.011 * u;
  ctx.stroke();
  ctx.fillStyle = o.tie;
  path(ctx, [[cx - 0.022 * u, cy - 0.2 * u], [cx + 0.022 * u, cy - 0.2 * u], [cx + 0.012 * u, cy - 0.165 * u], [cx + 0.034 * u, cy - 0.01 * u], [cx, cy + 0.035 * u], [cx - 0.034 * u, cy - 0.01 * u], [cx - 0.012 * u, cy - 0.165 * u]]);
  ctx.fill();
  ctx.lineWidth = 0.01 * u;
  ctx.stroke();
  return part(c, 0.35, 0.36);
}

function drawLimb(len, w1, w2, color, r, end) {
  const c = canvas(0.26, len + 0.16), ctx = c.getContext('2d'), u = PX;
  const cx = 0.12 * u, y0 = 0.05 * u, y1 = (0.05 + len) * u;
  const pts = [[cx - (w1 / 2) * u, y0], [cx + (w1 / 2) * u, y0], [cx + (w2 / 2) * u, (y0 + y1) / 2 + r() * 3], [cx + (w2 / 2) * u, y1], [cx - (w2 / 2) * u, y1], [cx - (w2 / 2) * u, (y0 + y1) / 2 + r() * 3]];
  inkPoly(ctx, pts, color, r, 0.017 * u);
  if (end === 'hand') inkPoly(ctx, blob(cx, y1, 0.05 * u, 0.05 * u, 22, 0.02, r), '#2b1c1e', r, 0.014 * u);
  if (end === 'shoe') inkPoly(ctx, blob(cx + 0.03 * u, y1 + 0.012 * u, 0.082 * u, 0.04 * u, 22, 0.02, r), '#2b1c1e', r, 0.014 * u);
  return part(c, 0.12, 0.05);
}

const DEF = { skin: '#f6e1c8', hair: '#4a2f22', jacket: '#c23b2e', trousers: '#8a8d92', tie: '#2f3a44', limb: '#40292c', hat: 'none', hatColor: '#2b2a30', glasses: false, look: 0.9, seed: 1 };

// the painted parts of one variant; instances clone these (shared textures)
export function makeSet(o) {
  o = { ...DEF, ...o };
  const r = rng(o.seed);
  return {
    o,
    head: drawHead(o, r), hat: drawHat(o, r), lid: drawLid(o), torso: drawTorso(o, r),
    upper: drawLimb(L1, 0.062, 0.05, o.limb, r, null), fore: drawLimb(L2, 0.05, 0.04, o.limb, r, 'hand'),
    thigh: drawLimb(T1, 0.075, 0.058, o.leg || o.limb, r, null), shin: drawLimb(T2, 0.058, 0.046, o.leg || o.limb, r, 'shoe'),
    mouths: { smile: drawMouth('smile'), grin: drawMouth('grin'), o: drawMouth('o'), open: drawMouth('open') },
  };
}

function ik(sx, sy, px, py, la, lb, bend) {
  const dx = px - sx, dy = py - sy, dist = Math.hypot(dx, dy) || 1e-6;
  const d = Math.min(dist, (la + lb) * 0.998);
  const phi = Math.atan2(dx, -dy);
  const al = Math.acos(Math.min(1, Math.max(-1, (la * la + d * d - lb * lb) / (2 * la * d))));
  const t1 = phi + bend * al;
  const ex = sx + la * Math.sin(t1), ey = sy - la * Math.cos(t1), k = d / dist;
  const t2 = Math.atan2(sx + dx * k - ex, -(sy + dy * k - ey));
  return [t1, t2];
}

export function makeCharacter(set, opt = {}) {
  const o = set.o;
  const g = new THREE.Group(); // world placement
  const root = new THREE.Group(); // billboard yaw / pitch
  root.rotation.order = 'YXZ';
  const body = new THREE.Group(); // hip height, lean
  g.add(root);
  root.add(body);
  let blobM = null;
  if (opt.blob !== false) {
    blobM = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshBasicMaterial({ color: '#2a1718', transparent: true, opacity: 0.28, depthWrite: false }));
    blobM.rotation.x = -Math.PI / 2;
    blobM.scale.set(1, 0.55, 1);
    blobM.position.y = 0.014;
    g.add(blobM);
  }
  const legs = {};
  for (const s of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(s * 0.085, HIP_Y, s > 0 ? -0.004 : -0.008);
    hip.add(set.thigh.clone());
    const knee = new THREE.Group();
    knee.position.set(0, -T1, 0.001);
    knee.add(set.shin.clone());
    hip.add(knee);
    body.add(hip);
    legs[s] = { hip, knee, s };
  }
  const torso = set.torso.clone();
  torso.position.set(0, 0.86, 0);
  body.add(torso);
  const arms = {};
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * SHOULDER_X, SHOULDER_Y, s > 0 ? 0.03 : -0.012);
    sh.add(set.upper.clone());
    const el = new THREE.Group();
    el.position.set(0, -L1, 0.002);
    el.add(set.fore.clone());
    const hand = new THREE.Group();
    hand.position.set(0, -L2, 0.003);
    el.add(hand);
    sh.add(el);
    body.add(sh);
    arms[s] = { sh, el, hand, s };
  }
  const neck = new THREE.Group();
  neck.position.set(0, NECK_Y, 0.02);
  neck.add(set.head.clone());
  let hat = null;
  if (set.hat) {
    hat = set.hat.clone();
    hat.position.z = 0.006;
    neck.add(hat);
  }
  const mouths = {};
  for (const k of Object.keys(set.mouths)) {
    const m = set.mouths[k].clone();
    m.position.set(o.look * 0.04, HEAD_Y - 0.1, 0.003);
    m.visible = k === 'smile';
    neck.add(m);
    mouths[k] = m;
  }
  const lid = set.lid.clone();
  lid.position.set(o.look * 0.04, HEAD_Y - 0.005, 0.004);
  lid.visible = false;
  neck.add(lid);
  body.add(neck);

  function setArm(a, p) {
    if (!p) p = { hang: 0 };
    if (p.hang !== undefined) {
      a.sh.rotation.z = p.hang;
      a.el.rotation.z = p.bendHang || 0;
      return;
    }
    const [t1, t2] = ik(a.s * SHOULDER_X, SHOULDER_Y, p.x, p.y, L1, L2, p.bend || 1);
    a.sh.rotation.z = t1;
    a.el.rotation.z = t2 - t1;
  }
  const _v = new THREE.Vector3();
  return {
    g, root, body, arms, legs, neck, hat, mouths, lid, blob: blobM, set,
    // p: {hip, lean, head, armR, armL, legs:{L:{x,y},R:{x,y}}, mouth, blink}
    pose(p) {
      const hipDy = p.hip || 0;
      body.position.y = hipDy;
      body.rotation.z = p.lean || 0;
      neck.rotation.z = p.head || 0;
      setArm(arms[1], p.armR);
      setArm(arms[-1], p.armL);
      for (const s of [-1, 1]) {
        const L = legs[s], f = p.legs ? (s < 0 ? p.legs.L : p.legs.R) : null;
        if (!f) {
          L.hip.position.x = s * 0.085;
          L.hip.rotation.z = p.legHang ? p.legHang[s < 0 ? 0 : 1] : 0;
          L.knee.rotation.z = p.kneeHang ? p.kneeHang[s < 0 ? 0 : 1] : 0;
        } else {
          const hx = s * 0.03;
          L.hip.position.x = hx;
          const [t1, t2] = ik(hx, HIP_Y, f.x, f.y - hipDy + 0.03, T1, T2, 1);
          L.hip.rotation.z = t1;
          L.knee.rotation.z = t2 - t1;
        }
      }
      if (p.mouth) for (const k of Object.keys(mouths)) mouths[k].visible = k === p.mouth;
      lid.visible = !!p.blink;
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

// in-plane march cycle with planted feet. phase: cycles (left boot lands at integers).
const DUTY = 0.55, HALF_STRIDE = 0.275;
export function footAt(f) {
  f -= Math.floor(f);
  if (f < DUTY) return { x: HALF_STRIDE - (2 * HALF_STRIDE * f) / DUTY, y: 0, f };
  const u = (f - DUTY) / (1 - DUTY);
  return { x: -HALF_STRIDE + 2 * HALF_STRIDE * (0.5 - 0.5 * Math.cos(Math.PI * u)), y: 0.14 * Math.sin(Math.PI * u), f };
}
export function walkPose(phase, k = 1) {
  const L = footAt(phase), R = footAt(phase + 0.5), sw = Math.sin(phase * 6.283);
  return {
    hip: -0.04 - 0.022 * Math.cos(phase * 12.566),
    lean: -0.03,
    legs: { L, R },
    armR: { hang: 0.5 * sw * k, bendHang: 0.25 },
    armL: { hang: -0.5 * sw * k, bendHang: 0.25 },
  };
}
