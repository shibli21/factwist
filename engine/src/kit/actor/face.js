// Faces: ink features drawn on a patch of the head sphere. The patch turns with the head, so features slide toward
// the facing side and squash as the head turns. Expressions swap in one frame (no blend), as measured.
import * as THREE from 'three';
import { INK, canvasTex } from '../toy/mat.js';

const SPAN = (120 * Math.PI) / 180; // the patch covers 120 degrees each way
const PX = 512;
const S = (2 * PX) / SPAN; // canvas pixels per head diameter of arc (the head radius is 0.5 D, so an offset x spans 2x radians)
const cx = (x) => PX / 2 + x * S; // x, y in head diameters from the face centre; +x = viewer's right, +y = up
const cy = (y) => PX / 2 - y * S;

// Named expressions. eyes | brows | mouth
export const EXPR = {
  calm: ['half', 'none', 'smirk'],
  deadpan: ['half', 'none', 'flat'],
  smug: ['half', 'one', 'smirk'],
  stern: ['angry', 'none', 'flat'],
  angry: ['angry', 'angry', 'grit'],
  shock: ['shock', 'up', 'o'],
  wide: ['wide', 'none', 'flat'],
  happy: ['happy', 'none', 'smile'],
  laugh: ['happy', 'up', 'laugh'],
  worried: ['wide', 'worried', 'wavy'],
  sad: ['sad', 'worried', 'frown'],
  talk: ['half', 'none', 'open'],
  think: ['side', 'one', 'flat'],
  whistle: ['happy', 'up', 'o'], // added for 001: lips pursed, eyes smiling
};

function eye(c, kind, x, y, side) {
  // side: -1 = viewer's left eye, +1 = viewer's right eye
  const X = cx(x), Y = cy(y), w = 0.18 * S, lw = 0.034 * S;
  c.lineWidth = lw;
  const lid = (tilt, pupil = 0, drop = 0) => {
    const dy = tilt * w * 0.5;
    c.beginPath();
    c.moveTo(X - w / 2, Y + dy * side);
    c.lineTo(X + w / 2, Y - dy * side);
    c.stroke();
    c.beginPath();
    c.arc(X + pupil * w * 0.22, Y + lw * 0.2 + drop, w * 0.3, 0, Math.PI);
    c.fill();
  };
  if (kind === 'half') lid(0);
  else if (kind === 'side') lid(0, 1);
  else if (kind === 'angry') lid(0.42);
  else if (kind === 'sad') lid(-0.36);
  else if (kind === 'happy') {
    c.beginPath();
    c.arc(X, Y + w * 0.2, w * 0.42, Math.PI * 1.12, Math.PI * 1.88);
    c.stroke();
  } else if (kind === 'closed') {
    c.beginPath();
    c.moveTo(X - w / 2, Y + lw * 0.3);
    c.lineTo(X + w / 2, Y + lw * 0.3);
    c.stroke();
  } else if (kind === 'wide' || kind === 'shock') {
    const r = (kind === 'shock' ? 0.105 : 0.085) * S;
    c.lineWidth = lw * 0.85;
    c.beginPath();
    c.arc(X, Y, r, 0, 6.2832);
    c.stroke();
    c.beginPath();
    c.arc(X, Y, r * (kind === 'shock' ? 0.24 : 0.34), 0, 6.2832);
    c.fill();
  }
}

function brow(c, kind, x, y, side) {
  if (kind === 'none') return;
  const X = cx(x), Y = cy(y), w = 0.17 * S;
  c.lineWidth = 0.03 * S;
  let a = 0, lift = 0;
  if (kind === 'up') lift = 0.045 * S;
  if (kind === 'angry') a = 0.38;
  if (kind === 'worried') a = -0.34;
  if (kind === 'one') { lift = side > 0 ? 0.06 * S : 0; a = side > 0 ? -0.12 : 0.1; }
  const dy = a * w * 0.5;
  c.beginPath();
  c.moveTo(X - w / 2, Y - lift + dy * side);
  c.lineTo(X + w / 2, Y - lift - dy * side);
  c.stroke();
}

function mouth(c, kind, x, y) {
  const X = cx(x), Y = cy(y);
  c.lineWidth = 0.03 * S;
  const w = 0.14 * S;
  c.beginPath();
  if (kind === 'smirk') {
    c.moveTo(X - w * 0.45, Y - w * 0.02);
    c.quadraticCurveTo(X + w * 0.05, Y + w * 0.36, X + w * 0.55, Y - w * 0.2);
    c.stroke();
  } else if (kind === 'flat') {
    c.moveTo(X - w * 0.5, Y);
    c.lineTo(X + w * 0.5, Y);
    c.stroke();
  } else if (kind === 'smile') {
    c.moveTo(X - w * 0.7, Y - w * 0.12);
    c.quadraticCurveTo(X, Y + w * 0.6, X + w * 0.7, Y - w * 0.12);
    c.stroke();
  } else if (kind === 'frown') {
    c.moveTo(X - w * 0.6, Y + w * 0.2);
    c.quadraticCurveTo(X, Y - w * 0.4, X + w * 0.6, Y + w * 0.2);
    c.stroke();
  } else if (kind === 'wavy') {
    c.moveTo(X - w * 0.7, Y);
    c.bezierCurveTo(X - w * 0.35, Y - w * 0.35, X - w * 0.1, Y + w * 0.35, X + w * 0.15, Y);
    c.bezierCurveTo(X + w * 0.35, Y - w * 0.3, X + w * 0.55, Y + w * 0.2, X + w * 0.7, Y);
    c.stroke();
  } else if (kind === 'o') {
    c.ellipse(X, Y + w * 0.1, w * 0.26, w * 0.34, 0, 0, 6.2832);
    c.fill();
  } else if (kind === 'open') {
    c.ellipse(X, Y + w * 0.05, w * 0.4, w * 0.24, 0, 0, 6.2832);
    c.fill();
  } else if (kind === 'laugh') {
    const W = w * 1.25, H = w * 0.95;
    c.moveTo(X - W / 2, Y - H * 0.25);
    c.lineTo(X + W / 2, Y - H * 0.25);
    c.quadraticCurveTo(X + W * 0.42, Y + H * 0.75, X, Y + H * 0.75);
    c.quadraticCurveTo(X - W * 0.42, Y + H * 0.75, X - W / 2, Y - H * 0.25);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#fbf7ee'; // upper teeth
    c.fillRect(X - W / 2, Y - H * 0.25, W, H * 0.24);
    c.fillStyle = '#e8616c'; // tongue
    c.beginPath();
    c.ellipse(X, Y + H * 0.72, W * 0.3, H * 0.3, 0, 0, 6.2832);
    c.fill();
    c.restore();
    c.fillStyle = INK;
    c.beginPath();
    c.moveTo(X - W / 2, Y - H * 0.25);
    c.lineTo(X + W / 2, Y - H * 0.25);
    c.quadraticCurveTo(X + W * 0.42, Y + H * 0.75, X, Y + H * 0.75);
    c.quadraticCurveTo(X - W * 0.42, Y + H * 0.75, X - W / 2, Y - H * 0.25);
    c.closePath();
    c.stroke();
  } else if (kind === 'grit') {
    const W = w * 1.2, H = w * 0.5;
    c.fillStyle = '#fbf7ee';
    c.beginPath();
    c.roundRect(X - W / 2, Y - H / 2, W, H, H * 0.35);
    c.fill();
    c.stroke();
    c.lineWidth = 0.016 * S;
    c.beginPath();
    c.moveTo(X - W / 2, Y);
    c.lineTo(X + W / 2, Y);
    for (let i = 1; i < 5; i++) {
      c.moveTo(X - W / 2 + (W * i) / 5, Y - H / 2);
      c.lineTo(X - W / 2 + (W * i) / 5, Y + H / 2);
    }
    c.stroke();
    c.fillStyle = INK;
  }
}

// Extras drawn on the same patch: moustache, round glasses, freckles.
function extras(c, o) {
  if (o.moustache) {
    const X = cx(0), Y = cy(-0.185), w = 0.3 * S;
    c.beginPath();
    c.moveTo(X, Y - w * 0.07);
    c.bezierCurveTo(X + w * 0.2, Y - w * 0.2, X + w * 0.5, Y - w * 0.02, X + w * 0.56, Y + w * 0.16);
    c.bezierCurveTo(X + w * 0.36, Y + w * 0.12, X + w * 0.16, Y + w * 0.14, X, Y + w * 0.05);
    c.bezierCurveTo(X - w * 0.16, Y + w * 0.14, X - w * 0.36, Y + w * 0.12, X - w * 0.56, Y + w * 0.16);
    c.bezierCurveTo(X - w * 0.5, Y - w * 0.02, X - w * 0.2, Y - w * 0.2, X, Y - w * 0.07);
    c.fillStyle = o.moustache === true ? INK : o.moustache;
    c.fill();
    c.fillStyle = INK;
  }
  if (o.freckles) {
    c.fillStyle = '#c98a62';
    for (const s of [-1, 1]) for (const [dx, dy] of [[0.2, -0.14], [0.25, -0.17], [0.23, -0.11]]) {
      c.beginPath();
      c.arc(cx(s * dx), cy(dy), 0.011 * S, 0, 6.2832);
      c.fill();
    }
    c.fillStyle = INK;
  }
  if (o.wrinkles) { // an old face: crow's feet at the outer eye corners and soft smile lines (added for 017)
    c.save();
    c.strokeStyle = 'rgba(19,12,16,0.62)';
    c.lineWidth = 0.014 * S;
    c.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (const [dy, len] of [[0.025, 0.06], [-0.012, 0.065], [-0.05, 0.05]]) {
        c.beginPath(); c.moveTo(cx(s * 0.255), cy(-0.045 + dy * 0.4)); c.lineTo(cx(s * (0.255 + len)), cy(-0.045 + dy)); c.stroke();
      }
      c.beginPath(); c.moveTo(cx(s * 0.11), cy(-0.13)); c.quadraticCurveTo(cx(s * 0.17), cy(-0.2), cx(s * 0.135), cy(-0.27)); c.stroke();
      c.beginPath(); c.moveTo(cx(s * 0.08), cy(0.13)); c.lineTo(cx(s * 0.2), cy(0.135)); c.stroke(); // a line on the brow
    }
    c.restore();
  }
}

const cache = new Map();
function faceTex(eyes, brows, mth, o) {
  const k = [eyes, brows, mth, o.moustache || '', o.freckles ? 1 : 0].join('|') + (o.wrinkles ? '|w' : '');
  if (!cache.has(k)) {
    cache.set(k, canvasTex(PX, PX, (c) => {
      c.clearRect(0, 0, PX, PX);
      c.strokeStyle = INK;
      c.fillStyle = INK;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (const s of [-1, 1]) {
        eye(c, eyes, s * 0.145, -0.045, s);
        brow(c, brows, s * 0.145, 0.075, s);
      }
      extras(c, o);
      mouth(c, o.moustache && (mth === 'smirk' || mth === 'flat') ? 'none' : mth, 0.01, -0.25);
    }));
  }
  return cache.get(k);
}

// A face for a head of radius r. Returns { mesh, set(name | [eyes, brows, mouth]), blink(on) }.
export function makeFace(r, o = {}) {
  const geo = new THREE.SphereGeometry(r * 1.004, 28, 28, Math.PI / 2 - SPAN / 2, SPAN, Math.PI / 2 - SPAN / 2, SPAN);
  const mat = new THREE.MeshBasicMaterial({ map: faceTex('half', 'none', 'smirk', o), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
  let cur = ['half', 'none', 'smirk'], blinking = false;
  const apply = () => {
    mat.map = faceTex(blinking && cur[0] !== 'happy' ? 'closed' : cur[0], cur[1], cur[2], o);
  };
  return {
    mesh,
    set(e) {
      cur = typeof e === 'string' ? EXPR[e] || EXPR.calm : e;
      apply();
    },
    blink(on) {
      if (on === blinking) return;
      blinking = on;
      apply();
    },
  };
}
