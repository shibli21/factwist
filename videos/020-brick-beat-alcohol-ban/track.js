// 020: props moved by key poses, a pure function of t. A prop rests somewhere, or rides in an actor's hand; each key
// blends in from the pose before it over `blend` seconds, so a pick-up or a put-down never snaps.
//   const tr = track(prop, [
//     { t: -1, at: [x, y, z], rot: [rx, ry, rz] },                         at rest (place space)
//     { t: 1.2, hand: role, side: 'R', off: [x, y, z], rot: [rx, ry, rz] }, in the hand: offset and turn in the actor's
//                                                                            facing frame (yaw only), added to the hand
//     { t: 2.4, at: [...], rot: [...], blend: 0.3 },                        put down again
//   ]);
//   ...in update(t), after cast.update(t):  tr(t)
// handAt(role, side) gives the hand's position in place space right now (after cast.update).
import * as THREE from 'three';

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _Y = new THREE.Vector3(0, 1, 0);
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function handAt(role, side = 'R', out = new THREE.Vector3()) {
  const a = role.actor;
  return out.copy(a.J.H[side]).applyAxisAngle(_Y, a.g.rotation.y).add(a.g.position);
}

function keyPose(k, pos, quat) {
  _e.set(...(k.rot || [0, 0, 0]), k.order || 'YXZ');
  if (k.hand) {
    const yaw = k.hand.actor.g.rotation.y;
    handAt(k.hand, k.side || 'R', pos);
    if (k.off) pos.add(_v.set(...k.off).applyAxisAngle(_Y, yaw));
    quat.setFromAxisAngle(_Y, yaw).multiply(_q.setFromEuler(_e));
  } else {
    pos.set(...(typeof k.at === 'function' ? k.at() : k.at));
    quat.setFromEuler(_e);
  }
}

export function track(prop, keys) {
  keys = [...keys].sort((a, b) => a.t - b.t);
  const pa = new THREE.Vector3(), qa = new THREE.Quaternion(), pb = new THREE.Vector3(), qb = new THREE.Quaternion();
  return (t) => {
    let i = 0;
    while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
    const k = keys[i];
    keyPose(k, pb, qb);
    const w = i > 0 ? sm((t - k.t) / (k.blend ?? 0.22)) : 1;
    if (w < 1) {
      keyPose(keys[i - 1], pa, qa);
      pb.lerpVectors(pa, pb, w);
      if (k.lift) pb.y += k.lift * Math.sin(Math.PI * w);
      qb.slerpQuaternions(qa, qb, w);
    }
    prop.position.copy(pb);
    prop.quaternion.copy(qb);
  };
}
