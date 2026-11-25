// Skin: a tin toy robot. It exists to prove the point of the core: a completely different character (boxy, glossy,
// with knees, no ink, lamp eyes) is animated by the very same timeline and actions as the inked stickman.
import * as THREE from 'three';
import { paint, brass, steel, glow, matte } from '../../toy/mat.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeActor } from '../core.js';

const Y = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3();
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12), BALL = new THREE.SphereGeometry(1, 14, 10);
function seg(m, a, b, r) {
  _a.subVectors(b, a);
  const len = _a.length() || 1e-6;
  m.position.addVectors(a, b).multiplyScalar(0.5);
  m.scale.set(r, len, r);
  m.quaternion.setFromUnitVectors(Y, _a.multiplyScalar(1 / len));
}

// opt: { h (height, default 1.5), color, trim }
export function tinSkin(opt = {}) {
  const h = opt.h || 1.5, color = opt.color || '#c44140', trim = opt.trim || '#1981a0';
  const spec = {
    hipY: h * 0.4, legLen: h * 0.4, ankle: h * 0.03, armUp: h * 0.19, armLo: h * 0.19,
    shoulder: [h * 0.2, h * 0.3, 0], hip: [h * 0.085, 0, 0], head: [0, h * 0.47, 0], stance: h * 0.1, height: h,
  };
  const P = {}, lamps = [];
  let mouth = null;
  function build({ g, body, head }) {
    const mk = (geo, mat, parent = g) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const torso = mk(new RoundedBoxGeometry(h * 0.34, h * 0.34, h * 0.22, 3, h * 0.04), paint(color), body);
    torso.position.y = h * 0.19;
    mk(new RoundedBoxGeometry(h * 0.2, h * 0.14, h * 0.02, 2, h * 0.008), paint(trim), body).position.set(0, h * 0.22, h * 0.115);
    for (let i = 0; i < 3; i++) mk(BALL, brass(0.2), body).position.set((i - 1) * h * 0.055, h * 0.22, h * 0.13), body.children[body.children.length - 1].scale.setScalar(h * 0.016);
    mk(new THREE.CylinderGeometry(h * 0.05, h * 0.05, h * 0.06, 16), steel(), body).position.y = h * 0.39;
    const skull = mk(new RoundedBoxGeometry(h * 0.26, h * 0.2, h * 0.2, 3, h * 0.04), paint(trim), head);
    void skull;
    for (const s of [-1, 1]) {
      const eye = mk(new THREE.CylinderGeometry(h * 0.032, h * 0.032, h * 0.02, 16), glow('#ffd28a', 3), head);
      eye.rotation.x = Math.PI / 2;
      eye.position.set(s * h * 0.06, h * 0.02, h * 0.1);
      eye.castShadow = false;
      lamps.push(eye);
      mk(new THREE.TorusGeometry(h * 0.034, h * 0.008, 8, 20), brass(0.2), head).position.set(s * h * 0.06, h * 0.02, h * 0.105);
    }
    mouth = mk(new RoundedBoxGeometry(h * 0.1, h * 0.016, h * 0.01, 1, h * 0.004), matte('#1a1820', 0.6), head);
    mouth.position.set(0, -h * 0.05, h * 0.1);
    const ant = mk(new THREE.CylinderGeometry(h * 0.006, h * 0.006, h * 0.1, 6), steel(), head);
    ant.position.y = h * 0.15;
    mk(BALL, glow('#ff5a4a', 2.5), head).position.y = h * 0.21;
    head.children[head.children.length - 1].scale.setScalar(h * 0.018);
    for (const s of ['L', 'R']) {
      P[s] = {
        up: mk(CYL, steel(0.3)), lo: mk(CYL, paint(color)), el: mk(BALL, brass(0.2)), sh: mk(BALL, brass(0.2)), hand: mk(new RoundedBoxGeometry(h * 0.07, h * 0.07, h * 0.05, 2, h * 0.012), paint(trim)),
        th: mk(CYL, steel(0.3)), shin: mk(CYL, paint(color)), kn: mk(BALL, brass(0.2)), foot: mk(new RoundedBoxGeometry(h * 0.1, h * 0.05, h * 0.17, 2, h * 0.014), paint(trim)),
      };
      P[s].el.scale.setScalar(h * 0.03);
      P[s].sh.scale.setScalar(h * 0.04);
      P[s].kn.scale.setScalar(h * 0.034);
    }
  }
  function draw(J, p) {
    for (const l of lamps) l.scale.set(1, 1, p.blink > 0.5 ? 0.12 : 1);
    mouth.scale.y = p.talk > 0.5 || p.face === 'laugh' || p.face === 'shock' ? 3 : 1;
    for (const s of ['L', 'R']) {
      const a = P[s];
      seg(a.up, J.S[s], J.E[s], h * 0.02);
      seg(a.lo, J.E[s], J.H[s], h * 0.028);
      a.el.position.copy(J.E[s]);
      a.sh.position.copy(J.S[s]);
      a.hand.position.copy(J.H[s]);
      a.hand.quaternion.setFromUnitVectors(Y, _a.subVectors(J.H[s], J.E[s]).normalize());
      seg(a.th, J.hip[s], J.knee[s], h * 0.024);
      seg(a.shin, J.knee[s], J.ank[s], h * 0.034);
      a.kn.position.copy(J.knee[s]);
      a.foot.position.set(J.ank[s].x + Math.sin(J.toe[s]) * h * 0.035, J.ank[s].y - h * 0.005, J.ank[s].z + Math.cos(J.toe[s]) * h * 0.035);
      a.foot.rotation.set(0, J.toe[s], 0);
    }
  }
  return { spec, build, draw };
}
export const makeTinRobot = (opt) => makeActor(tinSkin(opt));
