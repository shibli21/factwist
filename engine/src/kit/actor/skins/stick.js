// Skin: the inked stickman. Ball head with a sliding face, bean torso with a drawn costume, thin ink limbs (one sharp
// elbow, knee-less legs that bow into one arc), ball hands, dash feet, modelled hats.
// Proportions are the measured ones (research/SegmentZero/style-study.md, section A), in head diameters D:
// head 1.0, torso 0.8 tall by 0.77 wide, legs 1.0, arms 1.0, no neck, line 0.03.
import * as THREE from 'three';
import { INK, charMat, inkMat, ink, hullMat, hullGeo } from '../../toy/mat.js';
import { makeActor, legArc } from '../core.js';
import { makeFace } from '../face.js';
import { makeGlasses } from '../wardrobe.js';
import { costumeTex, makeHair, makeHat, makeBeard, sleevesFor } from '../outfit.js';
import { validateStickmanOpt } from '../validate.js';

const PROP = {
  LEG: 1.0, TORSO_H: 0.8, ARM_UP: 0.5, ARM_LO: 0.5,
  LINE: 0.015, // limb radius (line thickness 0.03 D)
  OUT: 0.032, // ink outline on head, torso, hats
  HAND: 0.062, GLOVE: 0.095,
  SHOULDER: [0.3, 0.66, -0.03], // at the body's side and a little behind its middle: an arm comes out from behind the body's line, and a sleeve's rounded end is hidden in the body
  HIP: [0.14, 0.03, 0.0],
  HEAD: [0, 1.225, 0.05], // head centre above the pelvis, a little forward so the chin line shows over the collar
  STANCE: 0.15, ANKLE: 0.03,
};
// torso profile [radius, height] in D
const BEAN = [[0, 0], [0.17, 0.004], [0.285, 0.05], [0.355, 0.14], [0.385, 0.27], [0.375, 0.42], [0.335, 0.55], [0.275, 0.67], [0.215, 0.75], [0.15, 0.795], [0, 0.8]];
// drawn through as one smooth curve (the eleven points alone show as corners)
const BEAN_SMOOTH = [[0, 0], ...new THREE.SplineCurve(BEAN.slice(1, -1).map(([r, y]) => new THREE.Vector2(r, y))).getPoints(44).map((p) => [Math.max(p.x, 0), Math.min(0.8, Math.max(0, p.y))]), [0, 0.8]];

const NLEG_ = 7;
const SHOES = '#2a2018'; // dark brown, unless a figure is given its own
const Y = new THREE.Vector3(0, 1, 0);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const BALL = new THREE.SphereGeometry(1, 14, 10);
const ROUND_HAND = new THREE.SphereGeometry(1, 32, 24);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _f = new THREE.Vector3();
// A sleeve, cuff or boot is a closed tube. Its ink line is a second closed tube round it, a line's width wider and
// longer and seen from inside (setTube). A hull will not do: the tube is stretched along the arm, and a hull grown
// along its normals would stretch with it, a line's width sideways and the arm's length endways.
const SLEEVE = new THREE.CylinderGeometry(1, 1, 1, 16, 1, false);
const TUBE_INK = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
// A tube's ink closes an end only where the tube really ends (a cuff, a short sleeve's opening). Where a ball rounds
// the end off (shoulder, elbow) or it runs into another part, the ink is left open there: a closed end's rim would
// stand out past the ball and draw a line across the joint.
const NO_INK = new THREE.MeshBasicMaterial({ visible: false });
// (bias: the line is drawn that much nearer the camera, so where the tube lies against the body its far edge is not
// hidden inside the body: a sleeve hanging at the side then keeps its outline in profile)
function inkTube(mk, tube, line, capA, capB, bias = 0) {
  const im = bias ? hullMat(0.0001, bias) : TUBE_INK;
  const k = mk(SLEEVE, [im, capB ? im : NO_INK, capA ? im : NO_INK]); // (a cylinder's groups: side, top = end b, bottom = end a)
  k.castShadow = false;
  k.userData.hull = true; // (an ink line, like a hull: a scene that hides the ink lines hides it too)
  Object.assign(tube.userData, { ink: k, line, capA, capB });
  return tube;
}
function setTube(m, a, b, r) {
  setSeg(m, a, b, r);
  const { ink: k, line: t, capA, capB } = m.userData;
  if (!k) return;
  _t.subVectors(b, a).normalize().multiplyScalar(t);
  // (at a rounded joint it stops a little short: the ball's own outline carries on, and the ink's open end no longer shows as a ring across a bent elbow)
  const s = 0; // (stopping short showed the ink's open end as spurs beside the joint)
  setSeg(k, capA ? _u.subVectors(a, _t) : _u.copy(a).addScaledVector(_t, s), capB ? _v.addVectors(b, _t) : _v.copy(b).addScaledVector(_t, -s), r + t);
}
const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _v = new THREE.Vector3();
function setSeg(m, a, b, r) {
  _a.subVectors(b, a);
  const len = _a.length() || 1e-6;
  m.position.addVectors(a, b).multiplyScalar(0.5);
  m.scale.set(r, len, r);
  m.quaternion.setFromUnitVectors(Y, _a.multiplyScalar(1 / len));
}

// opt: { D, costume: 'suit' | { kind, ...colours }, hair, hairColor, hairAccent, hat, hatOpt, glasses, freckles, wrinkles,
//        blush, eyeColor, gloves, skin,
//        moustache: true | colour | { style: 'handlebar' | 'walrus' | 'chevron' | 'pencil', color },
//        beard: 'full' | 'long' | 'goatee', beardColor, sideburns,
//        sleeves: (default: the costume's own, outfit.js sleevesFor) false | { color, cuff, short },
//        shoes: (default dark brown) colour | false, boots: colour (instead of shoes),
//        scarf: colour (two tails at the back of the neck that trail behind the actor's motion and flutter) }
export function stickSkin(opt = {}, style = null) {
  validateStickmanOpt(opt);
  const d = opt.D || 0.6;
  const R = (0.5 - PROP.OUT / 2) * d, lw = PROP.OUT * d, lr = (style ? 0.028 : PROP.LINE) * d;
  const spec = {
    D: d, hipY: PROP.LEG * d, legLen: PROP.LEG * d, ankle: PROP.ANKLE * d, armUp: PROP.ARM_UP * d, armLo: PROP.ARM_LO * d,
    shoulder: (style?.shoulder ?? PROP.SHOULDER).map((v) => v * d), hip: PROP.HIP.map((v) => v * d), head: (style ? [0, 1.21, 0.19] : PROP.HEAD).map((v) => v * d), stance: PROP.STANCE * d,
    height: (PROP.LEG + PROP.HEAD[1] + 0.5) * d, headR: R,
    // where a hand rests to stroke the chin, from the head's centre: on the chin, or on the front of a beard
    chin: opt.beard === 'full' || opt.beard === 'long' ? [0, -1.0 * R, 1.22 * R] : // (far enough out that the forearm clears the beard on its way to it)
       opt.beard === 'goatee' ? [0, -0.9 * R, 0.92 * R] : [0, -0.74 * R, 0.9 * R],
    hangOut: style ? 0.205 : 0.3, // a hanging arm clears the belly, so it is seen to start at the shoulder
    torso: { r: (style?.width ?? 0.39) * d, h: (style ? 0.87 : 0.8) * d, // belly bounds in body space, so arm IK keeps the elbow outside the torso
      profile: BEAN.slice(1, -1).map(([r, y]) => [r * d * 0.9, y * d]) }, // its outline, [depth radius, height] (actions.js lyingPose)
    kneeless: true, legN: NLEG_, // the leg is drawn as core.legArc with this many segments (contact.js tests the same line)
    handR: (style ? 0.072 : PROP.HAND) * d,
  };
  const NLEG = NLEG_;
  const arms = {}, legs = {};
  let updatePortrait = null, face = null, lastFace = null, hat = null, torso = null, skullMesh = null, glasses = null, sleeve = null, shoe = null, beard = null;
  const tails = [];

  function build({ g, body, head }) {
    const tg = style ? style.torso(d) : new THREE.LatheGeometry(BEAN_SMOOTH.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4) * d, y * d)), 64, Math.PI, Math.PI * 2);
    if (!style) {
    const uv = tg.attributes.uv, pos = tg.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / (PROP.TORSO_H * d));
    tg.scale(1, 1, 0.9);
    tg.computeVertexNormals();
    }
    const cos = typeof opt.costume === 'string' ? { kind: opt.costume } : opt.costume || { kind: 'plain' };
    const { kind, ...cosOpt } = cos;
    torso = new THREE.Mesh(tg, charMat({ map: style && !opt.costume ? style.costume() : costumeTex(kind, cosOpt), tone: 0.9, spec: 1.15 }));
    torso.castShadow = torso.receiveShadow = true;
    ink(torso, lw);
    body.add(torso);

    const skull = new THREE.Mesh(style ? style.head(R) : new THREE.SphereGeometry(R, 96, 64), charMat({ map: style?.portrait(), color: opt.skin || '#ffffff', tone: 0.93, edge: -0.35, spec: 0.55 }));
    skull.castShadow = skull.receiveShadow = true;
    skullMesh = skull;
    // the head's line comes forward over the collar only: not over hair, sideburns or a hat
    // (under a beard it is pulled forward less: the chin's line must stay behind the beard, and still show over the collar)
    const chinPull = opt.beard === 'full' || opt.beard === 'long' ? 0 : opt.beard ? 0.1 * d : 0.24 * d; // (none under a full beard, which covers the chin: its line must stay behind it)
    const hh = new THREE.Mesh(hullGeo(skull.geometry), hullMat(lw, chinPull, [-0.95 * R, -0.8 * R]));
    hh.userData.hull = true;
    skull.add(hh);
    head.add(skull);
    if (style) updatePortrait = style.animate(skull);
    else {
    face = makeFace(R, { moustache: opt.moustache, freckles: opt.freckles, wrinkles: opt.wrinkles, eyeColor: opt.eyeColor, blush: opt.blush, glasses: !!opt.glasses, hat: !!opt.hat && opt.hat !== 'none' });
    head.add(face.mesh);
    }
    hat = makeHat(R, opt.hat, opt.hatOpt, lw * 0.8);
    // under a hat only the sides and back of the hair show
    const hairStyle = hat && (opt.hair === undefined || opt.hair === 'side') ? 'short' : opt.hair || 'side';
    if (!style || opt.hair) head.add(makeHair(R, hairStyle, opt.hairColor, lw * 0.8, opt.hairAccent, { sideburns: opt.sideburns, hat: !!hat, beard: opt.beard === 'full' || opt.beard === 'long' }));
    if (opt.beard) head.add((beard = makeBeard(R, opt.beard, opt.beardColor || opt.hairColor, lw * 0.8)));
    if (hat) head.add(hat);
    if (opt.glasses) {
      const go = opt.glasses === true ? {} : opt.glasses;
      glasses = makeGlasses(R, go);
      head.add(glasses);
    }
    // the head with everything on it, in the head's own space (actions.js lyingPose rests it on the floor, not in it)
    {
      const bx = new THREE.Box3(), tb = new THREE.Box3(), inv = new THREE.Matrix4();
      head.updateWorldMatrix(true, true);
      inv.copy(head.matrixWorld).invert();
      head.traverse((m) => { if (m.isMesh && !m.userData.hull && (m.renderOrder ?? 0) < 2 && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tb.copy(m.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); bx.union(tb); } });
      const c = bx.getCenter(new THREE.Vector3()), h = bx.getSize(new THREE.Vector3()).multiplyScalar(0.5);
      spec.headBox = { c: c.toArray(), h: [Math.max(h.x, R), Math.max(h.y, R), Math.max(h.z, R)] };
    }

    if (opt.scarf) {
      const tg2 = new THREE.BoxGeometry(0.085 * d, 0.36 * d, 0.014 * d);
      tg2.translate(0, -0.18 * d, 0);
      for (const s of [-1, 1]) {
        const tail = new THREE.Mesh(tg2, charMat({ color: opt.scarf, tone: 0.86 }));
        tail.castShadow = true;
        ink(tail, lw * 0.6);
        tail.position.set(s * 0.05 * d, 0.74 * d, -0.17 * d);
        tail.userData.s = s;
        body.add(tail);
        tails.push(tail);
      }
    }

    // limbs: unlit ink, drawn in the actor's space so planted feet and held props stay put when the body leans
    const limbs = new THREE.Group();
    g.add(limbs);
    const mk = (geo, mat = inkMat) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      limbs.add(m);
      return m;
    };
    const gloveMat = opt.gloves ? charMat({ color: opt.gloves === true ? '#ffffff' : opt.gloves }) : null;
    for (const s of ['L', 'R']) {
      const hand = mk(style ? ROUND_HAND : BALL, gloveMat || inkMat);
      // (in sleeves a hand is a little larger, so it covers the end of the cuff and that end's ink)
      const hr = (gloveMat ? PROP.GLOVE : opt.sleeves !== false ? 0.078 : style ? 0.072 : PROP.HAND) * d;
      hand.scale.setScalar(hr);
      if (gloveMat) { hand.receiveShadow = true; ink(hand, (lw * 0.8) / hr, 0); }
      const thumb = mk(BALL, gloveMat || inkMat);
      thumb.visible = false;
      if (gloveMat) ink(thumb, (lw * 0.8) / (hr * 0.5), 0);
      arms[s] = { up: mk(CYL), lo: mk(CYL), elbow: mk(BALL), hand, thumb, hr };
      arms[s].elbow.scale.setScalar(lr);
      if (style && opt.sleeves === false) {
        // Smooth the visible bend only. The solver still owns the wrist and shoulder.
        const curve = new THREE.QuadraticBezierCurve3();
        const joints = [arms[s].elbow, ...Array.from({length: 12}, () => mk(BALL))];
        for (const joint of joints) joint.scale.setScalar(lr);
        arms[s].bend = { curve, joints, links: joints.slice(1).map(() => mk(CYL)) };
      }
      const footGeo = new THREE.CapsuleGeometry(0.024 * d, 0.13 * d, 8, 16);
      footGeo.rotateX(Math.PI / 2);
      legs[s] = { segs: Array.from({ length: NLEG }, () => mk(CYL)), joints: Array.from({ length: NLEG - 1 }, () => mk(BALL)), foot: mk(footGeo), pts: Array.from({ length: NLEG + 1 }, () => new THREE.Vector3()) };
      for (const j of legs[s].joints) j.scale.setScalar(lr);
    }

    // sleeves (an inked tube in the garment's colour over the arm line) and shoes or boots
    if (opt.sleeves !== false) {
      const so = opt.sleeves === undefined || opt.sleeves === true ? sleevesFor(kind, cosOpt) : opt.sleeves;
      // (a short sleeve is a shade darker than the shirt, so it reads as a part of its own against a shirt of the same cloth)
      const sh = so.short ? 0.86 : 1, sr = 0.043 * d, mat = so.map ? charMat({ map: so.map, color: new THREE.Color(sh, sh, sh), tone: 0.88 }) : charMat({ color: new THREE.Color(so.color).multiplyScalar(sh), tone: 0.88 }), cuffMat = so.cuff ? charMat({ color: so.cuff, tone: 0.9 }) : null;
      const tube = (m, capA, capB) => { const t = mk(SLEEVE, m); t.receiveShadow = true; return inkTube(mk, t, lw * 0.8, capA, capB, sr * 0.9); };
      const knob = (r) => { const b = mk(BALL, mat); b.scale.setScalar(r); ink(b, (lw * 0.8) / r, 0); return b; };
      sleeve = { sr, short: !!so.short };
      for (const s of ['L', 'R']) sleeve[s] = { sh: knob(sr), up: tube(mat, false, false), el: knob(sr), // (a ball rounds the sleeve off at the elbow, or at a short sleeve's end)
         lo: so.short ? null : tube(mat, false, false), cuff: cuffMat && !so.short ? mk(SLEEVE, cuffMat) : null };
      // (a cuff is the end of the forearm in another colour, inside the forearm's own ink line: a wider cuff with a line of
      // its own shows rings and steps when the arm points at the camera)
    }
    if (opt.boots || opt.shoes !== false) {
      const mat = charMat({ color: opt.boots || opt.shoes || SHOES, tone: 0.85 });
      const geo = new THREE.CapsuleGeometry(0.043 * d, 0.12 * d, 8, 20);
      geo.rotateX(Math.PI / 2);
      geo.scale(1, 0.78, 1);
      geo.computeVertexNormals();
      shoe = { boots: !!opt.boots, br: 0.04 * d };
      for (const s of ['L', 'R']) {
        legs[s].foot.visible = false;
        const f = mk(geo, mat);
        ink(f, lw * 0.7, 0);
        const shaft = opt.boots ? mk(SLEEVE, mat) : null;
        if (shaft) inkTube(mk, shaft, lw * 0.7, false, true);
        shoe[s] = { f, shaft };
      }
    }
  }

  function draw(J, p) {
    // face: expression swaps in one frame; the patch slides a little with the eye direction
    const name = p.talk > 0.5 && (p.face === 'calm' || p.face === 'deadpan' || p.face === 'smug') ? 'talk' : p.face;
    const lk = p.look || [0, 0];
    if (updatePortrait) updatePortrait(name, p.blink > 0.5, lk);
    else {
    if (name !== lastFace) { face.set(name); lastFace = name; }
    face.blink(p.blink > 0.5);
    // (the slide is limited: looking far down slid the eyes, and the glasses with them, onto the cheek; 027 QA)
    const cl = (x, m) => Math.max(-m, Math.min(m, x));
    face.mesh.rotation.set(cl(lk[1], 0.2), cl(lk[0], 0.35), 0);
    }
    // a beard's tail turns back against the head's turn, so it keeps hanging in front of the chest
    if (beard && beard.userData.twist) beard.userData.twist.uniform.value.x = -(p.head ? p.head[0] : 0) * beard.userData.twist.k;
    if (glasses) glasses.rotation.copy((face?.mesh ?? skullMesh).rotation); // the glasses stay on the eyes when they look aside

    // scarf tails: hang down the back, trail away from the direction of travel, flutter with speed
    if (tails.length) {
      const v = p.vel || [0, 0, 0], sp = Math.min(1, Math.hypot(v[0], v[2]) / 1.2), tm = p.time || 0;
      for (const tail of tails) {
        const s = tail.userData.s;
        tail.rotation.x = -0.3 - Math.max(-0.3, Math.min(1.25, v[2] * 0.42)) - 0.35 * Math.max(-1, Math.min(1, v[1] * 0.3)) + 0.14 * sp * Math.sin(tm * 12 + s);
        tail.rotation.z = s * 0.14 + Math.max(-0.9, Math.min(0.9, v[0] * 0.4)) + 0.12 * sp * Math.sin(tm * 9.5 + s * 2);
      }
    }
    for (const s of ['L', 'R']) {
      const A = arms[s];
      if (A.bend) {
        const { curve, joints, links } = A.bend;
        curve.v0.lerpVectors(J.E[s], J.S[s], 0.72);
        curve.v1.copy(J.E[s]);
        curve.v2.lerpVectors(J.E[s], J.H[s], 0.72);
        setSeg(A.up, J.S[s], curve.v0, lr);
        setSeg(A.lo, curve.v2, J.H[s], lr);
        for (let i = 0; i < joints.length; i++) {
          curve.getPoint(i / links.length, joints[i].position);
          if (i) setSeg(links[i - 1], joints[i - 1].position, joints[i].position, lr);
        }
      } else {
        setSeg(A.up, J.S[s], J.E[s], lr);
        setSeg(A.lo, J.E[s], J.H[s], lr);
        A.elbow.position.copy(J.E[s]);
      }
      A.hand.position.copy(J.H[s]);
      if (sleeve) {
        const Sv = sleeve[s];
        // a sleeve is a capsule along the arm: a ball rounds it off at the shoulder and another at the elbow
        Sv.sh.position.copy(J.S[s]);
        if (sleeve.short) { setTube(Sv.up, J.S[s], _d.lerpVectors(J.S[s], J.E[s], 0.62), sleeve.sr); Sv.el.position.copy(_d); }
        else {
          setTube(Sv.up, J.S[s], J.E[s], sleeve.sr);
          Sv.el.position.copy(J.E[s]);
          setTube(Sv.lo, J.E[s], J.H[s], sleeve.sr); // (it ends at the middle of the hand, which is big enough to cover that end)
          if (Sv.cuff) setSeg(Sv.cuff, _d.lerpVectors(J.H[s], J.E[s], 0.3), J.H[s], sleeve.sr * 1.012);
        }
      }
      const grip = p['grip' + s] > 0.5;
      A.thumb.visible = grip;
      if (grip) {
        _c.subVectors(J.H[s], J.E[s]).normalize();
        _b.set(0, 1, 0).addScaledVector(_c, -_c.y).normalize(); // the thumb sits on the upper side of the hand
        A.thumb.scale.setScalar(A.hr * 0.5);
        A.thumb.position.copy(J.H[s]).addScaledVector(_b, A.hr * 0.8);
      }

      // leg: no knee. Straight when it reaches, one smooth arc of the leg's length when it does not.
      const Lg = legs[s], ank = J.ank[s], N = NLEG;
      legArc(J.hip[s], ank, J.bow[s], spec.legLen, Lg.pts);
      for (let i = 0; i < N; i++) {
        setSeg(Lg.segs[i], Lg.pts[i], Lg.pts[i + 1], lr);
        if (i) Lg.joints[i - 1].position.copy(Lg.pts[i]);
      }
      const toe = J.toe[s];
      Lg.foot.position.set(ank.x + Math.sin(toe) * 0.055 * d, ank.y - 0.006 * d, ank.z + Math.cos(toe) * 0.055 * d);
      Lg.foot.rotation.set(0, toe, 0);
      if (shoe) {
        const Sh = shoe[s];
        Sh.f.position.set(ank.x + Math.sin(toe) * 0.05 * d, ank.y + 0.004 * d + lw * 0.7, ank.z + Math.cos(toe) * 0.05 * d); // lifted so its ink line stands on the ground
        Sh.f.rotation.set(0, toe, 0);
        if (Sh.shaft) setTube(Sh.shaft, ank, _d.copy(Lg.pts[N - 1]).sub(ank).setLength(0.17 * d).add(ank), shoe.br);
      }
    }
  }

  return { spec, build, draw, get hat() { return hat; }, get torso() { return torso; }, get skull() { return skullMesh; } };
}

// The usual way to make one.
export const makeStickman = (opt) => makeActor(stickSkin(opt));
