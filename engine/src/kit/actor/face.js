// Faces: ink features drawn on a patch of the head sphere. The patch turns with the head, so features slide toward
// the facing side and squash as the head turns. Expressions swap in one frame (no blend), as measured.
// The drawing is close to Segment Zero's close-ups (approved 2026-11-27): brows are always drawn (they carry the
// attitude), lids are thick and slightly curved with the pupil tucked under them, open mouths have a dark red inside
// with teeth and tongue, round eyes get a coloured iris and a highlight, and worry or shock adds a blue sweat drop.
// Feature coordinates: x, y in head diameters from the face centre, +x = viewer's right, +y = up; `P` maps them to
// canvas pixels.
import * as THREE from 'three';
import { INK, canvasTex, charMat } from '../toy/mat.js';

const SPAN = (120 * Math.PI) / 180; // the patch covers 120 degrees each way
const PX = 512; // (drawn at twice this)
const S = (2 * PX) / SPAN; // canvas pixels per head diameter of arc (the head radius is 0.5 D, so an offset x spans 2x radians)
const cx = (x) => PX / 2 + x * S;
const cy = (y) => PX / 2 - y * S;

const MOUTH_IN = '#6a1b28', TONGUE = '#e2626e', TEETH = '#fbf7ee', SCLERA = '#fdfaf0', SWEAT = '#8fd0f4';

// Named expressions: [eyes, brows, mouth, extra]. A role can also be given such an array (face(['closed', 'one', 'smirk'])).
//   eyes: half, side, angry, sad, happy, closed, iris (wide, round), shock
//   brows: rest, flat, up, angry, worried, one (one raised), none
//   mouth: smile, smirk, flat, side, frown, wavy, o, open, grin, laugh, grit, none
//   extra: sweat, or null
export const EXPR = {
  calm: ['half', 'rest', 'smile', null],
  deadpan: ['half', 'flat', 'flat', null],
  smug: ['half', 'one', 'smirk', null],
  stern: ['angry', 'angry', 'flat', null],
  angry: ['angry', 'angry', 'grit', null],
  shock: ['shock', 'up', 'o', 'sweat'],
  wide: ['iris', 'up', 'o', null], // (wide-eyed surprise: a flat mouth left it unreadable)
  happy: ['happy', 'up', 'grin', null],
  laugh: ['happy', 'up', 'laugh', null],
  worried: ['iris', 'worried', 'wavy', 'sweat'],
  sad: ['sad', 'worried', 'frown', null],
  talk: ['half', 'rest', 'open', null],
  think: ['side', 'one', 'side', null],
  whistle: ['happy', 'up', 'o', null],
};

function drawFace(c, P, S, [eyes, brows, mth, extra], o) {
  const X = (x) => P(x, 0)[0], Yp = (y) => P(0, y)[1];
  const ink = () => { c.strokeStyle = INK; c.fillStyle = INK; };
  ink();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const EY = -0.04, EX = 0.14, MY = -0.225, BY = o.glasses ? 0.15 : o.hat ? 0.078 : 0.1; // brows sit clear of the lids, above a pair of glasses, and under a hat's brim

  // ---- eyes
  for (const s of [-1, 1]) {
    const x = X(s * EX), y = Yp(EY), w = 0.19 * S, lw = 0.03 * S; // the lid is the thinner line and the brow the thicker, so they do not read as two brows
    c.lineWidth = lw;
    const lid = (tilt, look = 0, droop = 0) => {
      // a slightly arched lid line; tilt > 0 raises the inner end (angry), < 0 drops it (sad)
      const yi = y - tilt * w * 0.32, yo = y + tilt * w * 0.32; // inner / outer end
      const xi = x - s * w / 2, xo = x + s * w / 2;
      c.beginPath();
      c.moveTo(xi, yi);
      c.quadraticCurveTo(x, Math.min(yi, yo) - w * 0.1, xo, yo);
      c.stroke();
      // the pupil: a filled half-disc tucked under the lid
      const px = x + look * w * 0.24, py = (yi + yo) / 2 + lw * 0.1 + droop;
      c.beginPath();
      c.arc(px, py, w * 0.27, 0, Math.PI);
      c.closePath();
      c.fill();
    };
    if (eyes === 'half') lid(0, 0.15 * -s * 0); // straight ahead
    else if (eyes === 'side') lid(0, 1);
    else if (eyes === 'angry') lid(-0.55);
    else if (eyes === 'sad') lid(0.5);
    else if (eyes === 'happy') {
      c.beginPath();
      c.arc(x, y + w * 0.22, w * 0.44, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else if (eyes === 'closed') {
      c.beginPath();
      c.moveTo(x - w / 2, y + lw * 0.3);
      c.quadraticCurveTo(x, y + w * 0.12, x + w / 2, y + lw * 0.3);
      c.stroke();
    } else if (eyes === 'shock' || eyes === 'iris') {
      const r = (eyes === 'shock' ? 0.105 : 0.095) * S;
      c.fillStyle = SCLERA;
      c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
      c.lineWidth = lw * 0.8; c.stroke();
      if (eyes === 'shock') {
        ink(); c.beginPath(); c.arc(x, y, r * 0.26, 0, 6.2832); c.fill();
      } else {
        c.fillStyle = o.eyeColor || '#3f7cc4';
        c.beginPath(); c.arc(x, y - r * 0.08, r * 0.6, 0, 6.2832); c.fill();
        ink(); c.beginPath(); c.arc(x, y - r * 0.08, r * 0.32, 0, 6.2832); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(x + r * 0.22, y - r * 0.3, r * 0.17, 0, 6.2832); c.fill();
        c.beginPath(); c.arc(x - r * 0.2, y + r * 0.12, r * 0.07, 0, 6.2832); c.fill();
      }
      ink();
    }
  }

  // ---- brows: short thick strokes, slightly curved (lifted clear of a round eye)
  const round = eyes === 'iris' || eyes === 'shock' ? 0.02 : 0;
  for (const s of [-1, 1]) {
    if (brows === 'none') break;
    let lift = 0, a = 0, bend = 0.05; // a > 0 drops the inner end (angry)
    if (brows === 'rest') { a = 0.12; }
    if (brows === 'flat') { lift = -0.03; a = 0; bend = 0; }
    if (brows === 'up') { lift = o.hat ? 0.02 : 0.04; a = -0.05; bend = 0.08; }
    if (brows === 'angry') { lift = -0.02; a = 0.55; bend = -0.02; }
    if (brows === 'worried') { lift = 0.03; a = -0.5; bend = 0.02; }
    if (brows === 'one') { lift = s > 0 ? (o.hat ? 0.028 : 0.045) : -0.01; a = s > 0 ? -0.15 : 0.2; bend = s > 0 ? 0.08 : 0; }
    const w = 0.16, xi = s * (EX - w / 2 + 0.01), xo = s * (EX + w / 2);
    const yi = BY + round + lift - a * w * 0.5, yo = BY + round + lift + a * w * 0.5;
    c.lineWidth = 0.044 * S;
    c.beginPath();
    c.moveTo(X(xi), Yp(yi));
    c.quadraticCurveTo(X((xi + xo) / 2), Yp((yi + yo) / 2 + bend * 0.5), X(xo), Yp(yo));
    c.stroke();
  }

  // ---- mouth, then the moustache over it (an open mouth drops below a moustache)
  const mo = moustacheOf(o.moustache);
  const style = mo && MOUSTACHE[mo.style] ? mo.style : 'handlebar';
  const closed = mth === 'smile' || mth === 'smirk' || mth === 'flat' || mth === 'side' || mth === 'frown' || mth === 'wavy';
  const hide = mo && closed && style !== 'pencil'; // a closed mouth sits behind the moustache
  const drop = o.glasses ? MOUSTACHE_DROP : 0; // under a pair of glasses the moustache sits lower, clear of the rims
  if (!hide) drawMouth(c, X, Yp, S, mth, (!mo ? MY : style === 'pencil' ? MY - 0.05 : style === 'walrus' ? MY - 0.075 : MY - 0.045) - (mo ? drop : 0));
  if (mo && !o.lit) drawMoustache(c, X, (y) => Yp(y - drop), S, style, mo.color || INK); // (a coloured one is drawn on its own lit patch: makeFace)

  if (extra === 'sweat') {
    // a blue drop on the viewer's right temple
    const x = X(0.33), y = Yp(0.07), r = 0.05 * S;
    c.fillStyle = SWEAT;
    c.beginPath();
    c.moveTo(x, y - r * 1.9);
    c.quadraticCurveTo(x + r * 1.05, y - r * 0.2, x, y + r);
    c.quadraticCurveTo(x - r * 1.05, y - r * 0.2, x, y - r * 1.9);
    c.fill();
    c.lineWidth = 0.018 * S; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x - r * 0.3, y - r * 0.05, r * 0.22, 0, 6.2832); c.fill();
    ink();
  }
  if (o.freckles) {
    c.fillStyle = '#c98a62';
    for (const s of [-1, 1]) for (const [dx, dy] of [[0.21, -0.17], [0.26, -0.2], [0.255, -0.145]]) { c.beginPath(); c.arc(X(s * dx), Yp(dy), 0.012 * S, 0, 6.2832); c.fill(); }
    ink();
  }
  if (o.wrinkles) { // an old face: crow's feet at the outer eye corners, soft smile lines and a line on the brow (added for 017)
    c.save();
    c.strokeStyle = 'rgba(19,12,16,0.62)';
    c.lineWidth = 0.014 * S;
    for (const s of [-1, 1]) {
      for (const [dy, len] of [[0.025, 0.055], [-0.012, 0.06], [-0.05, 0.045]]) {
        c.beginPath(); c.moveTo(X(s * 0.25), Yp(EY + dy * 0.4)); c.lineTo(X(s * (0.25 + len)), Yp(EY + dy)); c.stroke();
      }
      if (!mo) { c.beginPath(); c.moveTo(X(s * 0.15), Yp(-0.13)); c.quadraticCurveTo(X(s * 0.22), Yp(-0.2), X(s * 0.19), Yp(-0.27)); c.stroke(); } // (beside a wide grin, and hidden by a moustache)
      if (!o.hat) { c.beginPath(); c.moveTo(X(s * 0.07), Yp(BY + 0.085)); c.lineTo(X(s * 0.2), Yp(BY + 0.09)); c.stroke(); } // (above the brows; under a brim it would not show)
    }
    c.restore();
    ink();
  }
  if (o.blush || (eyes === 'happy' && !mo)) { // (a moustache covers the cheeks where a smile's blush would go)
    c.fillStyle = 'rgba(240,120,120,0.28)';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X(s * 0.22), Yp(-0.13), 0.05 * S, 0.028 * S, 0, 0, 6.2832); c.fill(); }
    ink();
  }
}

function openShape(c, X, Yp, S, x0, y0, W, H, curveUp = 0) {
  // a D-shape: straight-ish top edge, round bottom
  c.beginPath();
  c.moveTo(X(x0 - W / 2), Yp(y0 + curveUp));
  c.quadraticCurveTo(X(x0), Yp(y0 - curveUp * 0.3), X(x0 + W / 2), Yp(y0 + curveUp));
  c.bezierCurveTo(X(x0 + W * 0.45), Yp(y0 - H), X(x0 - W * 0.45), Yp(y0 - H), X(x0 - W / 2), Yp(y0 + curveUp));
  c.closePath();
}

function drawMouth(c, X, Yp, S, kind, y) {
  c.lineWidth = 0.034 * S;
  c.strokeStyle = INK;
  if (kind === 'smile') {
    c.beginPath(); c.moveTo(X(-0.07), Yp(y + 0.015)); c.quadraticCurveTo(X(0), Yp(y - 0.05), X(0.07), Yp(y + 0.015)); c.stroke();
  } else if (kind === 'smirk') {
    c.beginPath(); c.moveTo(X(-0.06), Yp(y)); c.quadraticCurveTo(X(0.02), Yp(y - 0.05), X(0.09), Yp(y + 0.03)); c.stroke();
  } else if (kind === 'flat') {
    c.beginPath(); c.moveTo(X(-0.06), Yp(y)); c.lineTo(X(0.06), Yp(y)); c.stroke();
  } else if (kind === 'side') {
    c.beginPath(); c.moveTo(X(0.0), Yp(y + 0.005)); c.lineTo(X(0.1), Yp(y - 0.01)); c.stroke();
  } else if (kind === 'frown') {
    c.beginPath(); c.moveTo(X(-0.08), Yp(y - 0.02)); c.quadraticCurveTo(X(0), Yp(y + 0.05), X(0.08), Yp(y - 0.02)); c.stroke();
  } else if (kind === 'wavy') {
    c.beginPath(); c.moveTo(X(-0.1), Yp(y));
    c.bezierCurveTo(X(-0.06), Yp(y + 0.04), X(-0.03), Yp(y - 0.04), X(0), Yp(y));
    c.bezierCurveTo(X(0.03), Yp(y + 0.04), X(0.06), Yp(y - 0.04), X(0.1), Yp(y));
    c.stroke();
  } else if (kind === 'o') {
    c.fillStyle = MOUTH_IN;
    c.beginPath(); c.ellipse(X(0), Yp(y - 0.01), 0.04 * S, 0.055 * S, 0, 0, 6.2832); c.fill(); c.stroke();
  } else if (kind === 'open' || kind === 'grin' || kind === 'laugh') {
    const W = kind === 'laugh' ? 0.3 : kind === 'grin' ? 0.22 : 0.14, H = kind === 'laugh' ? 0.22 : kind === 'grin' ? 0.13 : 0.1;
    const up = kind === 'open' ? 0 : 0.02;
    openShape(c, X, Yp, S, 0, y + 0.03, W, H, up);
    c.fillStyle = MOUTH_IN; c.fill();
    c.save(); c.clip();
    c.fillStyle = TEETH; c.fillRect(X(-W / 2), Yp(y + 0.07), W * S, (0.045 + up) * S); // upper teeth
    if (kind !== 'grin') { c.fillStyle = TONGUE; c.beginPath(); c.ellipse(X(0.01), Yp(y + 0.03 - H * 0.82), W * 0.3 * S, H * 0.38 * S, 0, 0, 6.2832); c.fill(); }
    c.restore();
    openShape(c, X, Yp, S, 0, y + 0.03, W, H, up);
    c.lineWidth = 0.034 * S; c.stroke();
  } else if (kind === 'grit') {
    const W = 0.19, H = 0.075;
    c.fillStyle = TEETH;
    c.beginPath(); c.roundRect(X(-W / 2), Yp(y + H / 2), W * S, H * S, H * S * 0.35); c.fill(); c.stroke();
    c.lineWidth = 0.016 * S; c.beginPath();
    c.moveTo(X(-W / 2), Yp(y)); c.lineTo(X(W / 2), Yp(y));
    for (let i = 1; i < 5; i++) { c.moveTo(X(-W / 2 + (W * i) / 5), Yp(y + H / 2)); c.lineTo(X(-W / 2 + (W * i) / 5), Yp(y - H / 2)); }
    c.stroke();
  }
  c.fillStyle = INK;
}

// Moustaches: solid painted shapes with a few lighter strands. Each style is the outline of the viewer's right half,
// from the top of the centre round to the bottom of the centre, as cubic segments [c1x, c1y, c2x, c2y, x, y]
// (or [x, y] for a straight edge), in head diameters from the face centre.
const MOUSTACHE = {
  // thick, sweeping down then curling up at the ends
  handlebar: { start: [0, -0.14], path: [[0.08, -0.105, 0.17, -0.145, 0.22, -0.18], [0.255, -0.205, 0.292, -0.195, 0.305, -0.135], [0.325, -0.215, 0.28, -0.266, 0.2, -0.266], [0.12, -0.266, 0.05, -0.23, 0, -0.21]], flow: [[0.03, -0.17, 0.14, -0.155, 0.24, -0.22], [0.03, -0.19, 0.12, -0.205, 0.2, -0.245], [0.2, -0.205, 0.285, -0.215, 0.298, -0.165]] },
  // bushy, hanging over the mouth with a ragged lower edge
  walrus: { start: [0, -0.125], path: [[0.07, -0.1, 0.16, -0.115, 0.21, -0.17], [0.25, -0.21, 0.258, -0.275, 0.228, -0.312], [0.2, -0.335, 0.165, -0.328, 0.15, -0.292], [0.13, -0.326, 0.09, -0.326, 0.075, -0.292], [0.055, -0.32, 0.02, -0.32, 0, -0.292]], flow: [[0.02, -0.16, 0.05, -0.22, 0.04, -0.28], [0.07, -0.15, 0.12, -0.22, 0.115, -0.285], [0.12, -0.15, 0.19, -0.2, 0.195, -0.285]] },
  // neat and thick, an inverted V
  chevron: { start: [0, -0.13], path: [[0.06, -0.112, 0.14, -0.13, 0.2, -0.2], [0.222, -0.215, 0.218, -0.24, 0.192, -0.236], [0.14, -0.222, 0.06, -0.215, 0, -0.205]], flow: [[0.02, -0.16, 0.08, -0.16, 0.15, -0.195], [0.02, -0.185, 0.07, -0.19, 0.11, -0.21]] },
  // a thin line
  // two slim wings that meet in a thread under the nose and flick up at the tips
  pencil: { start: [0, -0.176], path: [[0.03, -0.166, 0.08, -0.15, 0.12, -0.156], [0.16, -0.162, 0.19, -0.178, 0.215, -0.146], [0.205, -0.206, 0.15, -0.21, 0.11, -0.202], [0.07, -0.194, 0.03, -0.188, 0, -0.185]], flow: [] },
};
// A moustache option as { style, color }: true = an ink handlebar, a colour = a handlebar in that colour.
function moustacheOf(m) {
  const mo = !m ? null : typeof m === 'object' ? m : { color: m === true ? INK : m };
  return mo && { style: MOUSTACHE[mo.style] ? mo.style : 'handlebar', color: mo.color || INK };
}
// The moustache alone, on a clear canvas: for the lit patch a coloured moustache is drawn on.
const MOUSTACHE_DROP = 0.07;
function drawMoustacheAlone(c, P, S, m, glasses = false) {
  const mo = moustacheOf(m), drop = glasses ? MOUSTACHE_DROP : 0;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  drawMoustache(c, (x) => P(x, 0)[0], (y) => P(0, y - drop)[1], S, mo.style, mo.color);
}
function drawMoustache(c, X, Yp, S, style, col) {
  const M = MOUSTACHE[style];
  const half = (s) => {
    for (const q of M.path) {
      if (q.length === 2) c.lineTo(X(s * q[0]), Yp(q[1]));
      else c.bezierCurveTo(X(s * q[0]), Yp(q[1]), X(s * q[2]), Yp(q[3]), X(s * q[4]), Yp(q[5]));
    }
  };
  const back = (s) => { // the same half walked from the bottom of the centre back to the top
    const pts = [M.start, ...M.path.map((q) => q.slice(-2))];
    for (let i = M.path.length - 1; i >= 0; i--) {
      const q = M.path[i], to = pts[i];
      if (q.length === 2) c.lineTo(X(s * to[0]), Yp(to[1]));
      else c.bezierCurveTo(X(s * q[2]), Yp(q[3]), X(s * q[0]), Yp(q[1]), X(s * to[0]), Yp(to[1]));
    }
  };
  const trace = () => { c.beginPath(); c.moveTo(X(M.start[0]), Yp(M.start[1])); half(1); back(-1); c.closePath(); };
  trace();
  c.fillStyle = col;
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = col === INK ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.22)';
  c.lineWidth = 0.008 * S;
  for (const s of [-1, 1]) for (const f of M.flow) { c.beginPath(); c.moveTo(X(s * 0.012), Yp(f[1] + 0.005)); c.bezierCurveTo(X(s * f[0]), Yp(f[1]), X(s * f[2]), Yp(f[3]), X(s * f[4]), Yp(f[5])); c.stroke(); }
  c.restore();
  if (col !== INK) { trace(); c.strokeStyle = INK; c.lineWidth = 0.02 * S; c.stroke(); } // a coloured moustache gets an ink line round it
  c.strokeStyle = INK;
  c.fillStyle = INK;
}

const cache = new Map();
function faceTex(eyes, brows, mth, o) {
  const k = [eyes, brows, mth, o.extra, JSON.stringify(o.moustache || 0), o.freckles ? 1 : 0, o.wrinkles ? 1 : 0, o.eyeColor, o.blush ? 1 : 0, o.glasses ? 1 : 0, o.lit ? 1 : 0, o.hat ? 1 : 0].join('|');
  if (!cache.has(k)) {
    cache.set(k, canvasTex(PX * 2, PX * 2, (c) => {
      c.clearRect(0, 0, PX * 2, PX * 2);
      drawFace(c, (x, y) => [cx(x) * 2, cy(y) * 2], S * 2, [eyes, brows, mth, o.extra], o);
    }));
  }
  return cache.get(k);
}

// A face for a head of radius r. Returns { mesh, set(name | [eyes, brows, mouth]), blink(on) }.
export function makeFace(r, o = {}) {
  const geo = new THREE.SphereGeometry(r * 1.004, 28, 28, Math.PI / 2 - SPAN / 2, SPAN, Math.PI / 2 - SPAN / 2, SPAN);
  const mat = new THREE.MeshBasicMaterial({ map: null, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
  // A coloured moustache is hair, so it takes the scene's light like the hair and beard do (the ink face does not).
  // It is painted on a clear patch of its own, just above the face, cut out along its edge.
  let lit = null;
  if (o.moustache && moustacheOf(o.moustache).color !== INK) {
    const tex = canvasTex(PX * 2, PX * 2, (c) => { c.clearRect(0, 0, PX * 2, PX * 2); drawMoustacheAlone(c, (x, y) => [cx(x) * 2, cy(y) * 2], S * 2, o.moustache, !!o.glasses); });
    lit = new THREE.Mesh(new THREE.SphereGeometry(r * 1.009, 28, 28, Math.PI / 2 - SPAN / 2, SPAN, Math.PI / 2 - SPAN / 2, SPAN), charMat({ map: tex, tone: 1, cutout: true }));
    Object.assign(lit.material, { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); // nearer than the face patch (which has an offset of its own)
    mesh.add(lit);
  }
  let cur = EXPR.calm, blinking = false;
  const apply = () => {
    mat.map = faceTex(blinking && cur[0] !== 'happy' ? 'closed' : cur[0], cur[1], cur[2], { ...o, extra: cur[3], lit: !!lit });
  };
  apply();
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
