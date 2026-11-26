// Skin: the inked stickman. Ball head with a sliding face, bean torso with a drawn costume, thin ink limbs (one sharp
// elbow, knee-less legs that bow into one arc), ball hands, dash feet, modelled hats.
// Proportions are the measured ones (research/SegmentZero/style-study.md, section A), in head diameters D:
// head 1.0, torso 0.8 tall by 0.77 wide, legs 1.0, arms 1.0, no neck, line 0.03.
import * as THREE from 'three';
import { charMat, inkMat, ink } from '../../toy/mat.js';
import { makeActor } from '../core.js';
import { makeFace } from '../face.js';
import { costumeTex, makeHair, makeHat, makeGlasses } from '../wardrobe.js';

const PROP = {
  LEG: 1.0, TORSO_H: 0.8, ARM_UP: 0.5, ARM_LO: 0.5,
  LINE: 0.015, // limb radius (line thickness 0.03 D)
  OUT: 0.032, // ink outline on head, torso, hats
  HAND: 0.062, GLOVE: 0.095,
  SHOULDER: [0.275, 0.63, 0.0], HIP: [0.14, 0.03, 0.0],
  HEAD: [0, 1.225, 0.05], // head centre above the pelvis, a little forward so the chin line shows over the collar
  STANCE: 0.15, ANKLE: 0.03,
};
// torso profile [radius, height] in D
const BEAN = [[0, 0], [0.17, 0.004], [0.285, 0.05], [0.355, 0.14], [0.385, 0.27], [0.375, 0.42], [0.335, 0.55], [0.275, 0.67], [0.215, 0.75], [0.15, 0.795], [0, 0.8]];

const Y = new THREE.Vector3(0, 1, 0);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const BALL = new THREE.SphereGeometry(1, 14, 10);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
function setSeg(m, a, b, r) {
  _a.subVectors(b, a);
  const len = _a.length() || 1e-6;
  m.position.addVectors(a, b).multiplyScalar(0.5);
  m.scale.set(r, len, r);
  m.quaternion.setFromUnitVectors(Y, _a.multiplyScalar(1 / len));
}

// opt: { D, costume: 'suit' | { kind, ...colours }, hair, hairColor, hat, hatOpt, glasses, moustache, freckles, gloves, skin,
//        scarf: colour (two tails at the back of the neck that trail behind the actor's motion and flutter) }
export function stickSkin(opt = {}) {
  const d = opt.D || 0.6;
  const R = (0.5 - PROP.OUT / 2) * d, lw = PROP.OUT * d, lr = PROP.LINE * d;
  const spec = {
    D: d, hipY: PROP.LEG * d, legLen: PROP.LEG * d, ankle: PROP.ANKLE * d, armUp: PROP.ARM_UP * d, armLo: PROP.ARM_LO * d,
    shoulder: PROP.SHOULDER.map((v) => v * d), hip: PROP.HIP.map((v) => v * d), head: PROP.HEAD.map((v) => v * d), stance: PROP.STANCE * d,
    height: (PROP.LEG + PROP.HEAD[1] + 0.5) * d, headR: R,
  };
  const NLEG = 7;
  const arms = {}, legs = {};
  let face = null, lastFace = null, hat = null, torso = null;
  const tails = [];

  function build({ g, body, head }) {
    const tg = new THREE.LatheGeometry(BEAN.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4) * d, y * d)), 44, Math.PI, Math.PI * 2);
    const uv = tg.attributes.uv, pos = tg.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / (PROP.TORSO_H * d));
    tg.scale(1, 1, 0.9);
    tg.computeVertexNormals();
    const cos = typeof opt.costume === 'string' ? { kind: opt.costume } : opt.costume || { kind: 'plain' };
    const { kind, ...cosOpt } = cos;
    torso = new THREE.Mesh(tg, charMat({ map: costumeTex(kind, cosOpt), tone: 0.9 }));
    torso.castShadow = torso.receiveShadow = true;
    ink(torso, lw);
    body.add(torso);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), charMat({ color: opt.skin || '#ffffff', tone: 0.93, edge: -0.35 }));
    skull.castShadow = skull.receiveShadow = true;
    ink(skull, lw, 0.24 * d);
    head.add(skull);
    face = makeFace(R, { moustache: opt.moustache, freckles: opt.freckles, wrinkles: opt.wrinkles });
    head.add(face.mesh);
    hat = makeHat(R, opt.hat, opt.hatOpt, lw * 0.8);
    // under a hat only the sides and back of the hair show
    head.add(makeHair(R, hat && (opt.hair === undefined || opt.hair === 'side') ? 'short' : opt.hair || 'side', opt.hairColor, lw * 0.8, opt.hairAccent));
    if (hat) head.add(hat);
    if (opt.glasses) head.add(makeGlasses(R, opt.glasses === true ? {} : opt.glasses));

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
      const hand = mk(BALL, gloveMat || inkMat);
      const hr = (gloveMat ? PROP.GLOVE : PROP.HAND) * d;
      hand.scale.setScalar(hr);
      if (gloveMat) { hand.receiveShadow = true; ink(hand, (lw * 0.8) / hr, 0); }
      const thumb = mk(BALL, gloveMat || inkMat);
      thumb.visible = false;
      if (gloveMat) ink(thumb, (lw * 0.8) / (hr * 0.5), 0);
      arms[s] = { up: mk(CYL), lo: mk(CYL), elbow: mk(BALL), hand, thumb, hr };
      arms[s].elbow.scale.setScalar(lr);
      const footGeo = new THREE.CapsuleGeometry(0.024 * d, 0.13 * d, 4, 8);
      footGeo.rotateX(Math.PI / 2);
      legs[s] = { segs: Array.from({ length: NLEG }, () => mk(CYL)), joints: Array.from({ length: NLEG - 1 }, () => mk(BALL)), foot: mk(footGeo), pts: Array.from({ length: NLEG + 1 }, () => new THREE.Vector3()) };
      for (const j of legs[s].joints) j.scale.setScalar(lr);
    }
  }

  function draw(J, p) {
    // face: expression swaps in one frame; the patch slides a little with the eye direction
    const name = p.talk > 0.5 && (p.face === 'calm' || p.face === 'deadpan' || p.face === 'smug') ? 'talk' : p.face;
    if (name !== lastFace) { face.set(name); lastFace = name; }
    face.blink(p.blink > 0.5);
    face.mesh.rotation.set(p.look ? p.look[1] : 0, p.look ? p.look[0] : 0, 0);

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
      setSeg(A.up, J.S[s], J.E[s], lr);
      setSeg(A.lo, J.E[s], J.H[s], lr);
      A.elbow.position.copy(J.E[s]);
      A.hand.position.copy(J.H[s]);
      const grip = p['grip' + s] > 0.5;
      A.thumb.visible = grip;
      if (grip) {
        _c.subVectors(J.H[s], J.E[s]).normalize();
        _b.set(0, 1, 0).addScaledVector(_c, -_c.y).normalize(); // the thumb sits on the upper side of the hand
        A.thumb.scale.setScalar(A.hr * 0.5);
        A.thumb.position.copy(J.H[s]).addScaledVector(_b, A.hr * 0.8);
      }

      // leg: no knee. Straight when it reaches, one smooth arc of the leg's length when it does not.
      const Lg = legs[s], hp = J.hip[s], ank = J.ank[s], N = NLEG, L = spec.legLen;
      const c = hp.distanceTo(ank);
      if (c >= L * 0.998) for (let i = 0; i <= N; i++) Lg.pts[i].lerpVectors(hp, ank, i / N);
      else {
        const hgt = Math.sqrt((3 * c * (L - c)) / 8);
        _a.subVectors(ank, hp).multiplyScalar(1 / (c || 1e-6));
        _c.copy(J.bow[s]).addScaledVector(_a, -J.bow[s].dot(_a));
        if (_c.lengthSq() < 1e-8) _c.set(0, 0, 1);
        _c.normalize();
        _b.addVectors(hp, ank).multiplyScalar(0.5).addScaledVector(_c, hgt * 2);
        for (let i = 0; i <= N; i++) {
          const t = i / N, u = 1 - t;
          Lg.pts[i].set(0, 0, 0).addScaledVector(hp, u * u).addScaledVector(_b, 2 * u * t).addScaledVector(ank, t * t);
        }
      }
      for (let i = 0; i < N; i++) {
        setSeg(Lg.segs[i], Lg.pts[i], Lg.pts[i + 1], lr);
        if (i) Lg.joints[i - 1].position.copy(Lg.pts[i]);
      }
      const toe = J.toe[s];
      Lg.foot.position.set(ank.x + Math.sin(toe) * 0.055 * d, ank.y - 0.006 * d, ank.z + Math.cos(toe) * 0.055 * d);
      Lg.foot.rotation.set(0, toe, 0);
    }
  }

  return { spec, build, draw, get hat() { return hat; }, get torso() { return torso; } };
}

// The usual way to make one.
export const makeStickman = (opt) => makeActor(stickSkin(opt));
