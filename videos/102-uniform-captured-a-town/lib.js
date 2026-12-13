// 102's own kit: the cast's looks, the Prussian rifle, the empty uniform, the price tag and a few textures.
// Every place imports from here so Voigt, the soldiers and their rifles look the same in every place.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, glow, canvasTex, inkMat, ink } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, rng, signTex } from '@kit/toy/parts.js';
import { makeStickman } from '@kit/actor';

export const BLUE = '#24407e', RED = '#c8262e', BLACK = '#17151b', WHITE_HAIR = '#ebe7df';
const L = 0.012; // the world's thin ink line
export const inked = (m, w = L) => ink(m, w);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const ease = (x) => x * x * (3 - 2 * x);
export const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---- the cast ----
const voigtHead = { hair: 'balding', hairColor: WHITE_HAIR, moustache: { style: 'walrus', color: '#a39c92' }, wrinkles: true };
export const LOOK = {
  // the captain: Prussian blue coat, red collar and band, a peaked cap with NO badge (the planted detail)
  voigt: { ...voigtHead, costume: { kind: 'uniform', cloth: BLUE, tabs: RED, shirt: RED, tie: BLUE, belt: BLACK, ribbons: false }, hat: 'peaked', hatOpt: { color: BLUE, band: RED, piping: RED, badge: false }, boots: BLACK },
  // the shoemaker in prison: a grey shirt under a leather apron
  prison: { ...voigtHead, costume: { kind: 'overalls', denim: '#7a5236', shirt: '#9aa0ab' }, shoes: '#3a2a20' },
  // the shoemaker out of prison: a shabby waistcoat and a flat cap
  civil: { ...voigtHead, costume: { kind: 'waistcoat', vest: '#5c4a3a', shirt: '#d8d0bf', tie: '#3a3440' }, hat: 'flat', hatOpt: { color: '#5a5560' }, shoes: '#3a2a20' },
  // the man under the uniform: an undershirt, bare arms and socks (the uniform's boots stay with the uniform)
  vest: { ...voigtHead, costume: { kind: 'plain', color: '#efe9dc' }, sleeves: false, shoes: false },
  soldier: (i) => ({
    costume: { kind: 'uniform', cloth: BLUE, tabs: RED, shirt: RED, tie: BLUE, belt: BLACK, ribbons: false },
    hat: 'pickelhaube', boots: BLACK, hair: 'short', hairColor: ['#4a3426', '#2a2228', '#7a5a34', '#3a2a22', '#5a4636', '#2e2a30'][i % 6],
    moustache: [{ style: 'chevron', color: '#3a2a22' }, undefined, { style: 'pencil', color: '#2a2228' }, { style: 'handlebar', color: '#5a3a22' }, undefined, { style: 'chevron', color: '#4a3426' }][i % 6],
  }),
  mayor: { costume: { kind: 'suit', jacket: '#2b2a38', shirt: '#f4efe2', tie: '#7a2030' }, hair: 'side', hairColor: '#8c8a88', moustache: { style: 'handlebar', color: '#6a6866' }, glasses: true, wrinkles: true },
  treasurer: { costume: { kind: 'waistcoat', vest: '#3f5a4c', shirt: '#f2ecdc', tie: '#2a2430' }, hair: 'balding', hairColor: '#4a3a2e', glasses: true, moustache: { style: 'pencil', color: '#3a2a22' } },
};
for (const k of Object.keys(LOOK)) if (typeof LOOK[k] === 'object' && LOOK[k].moustache === undefined) delete LOOK[k].moustache;
export const soldierLook = (i) => { const o = LOOK.soldier(i); if (!o.moustache) delete o.moustache; return o; };

// The uniform with nobody in it: coat, sleeves, cap and boots of the captain, no head, hands or legs. It stands by
// itself. Built to fit over the man in the vest (LOOK.vest): its coat is a little wider, its sleeves follow the same
// arms, so the two can share one pose until he steps out of it.
export function makeEmptyUniform() {
  const o = { ...LOOK.voigt, hair: 'bald' };
  delete o.moustache; delete o.wrinkles;
  const a = makeStickman(o);
  a.g.traverse((m) => { if (m.isMesh && m.material === inkMat) m.visible = false; }); // limbs, hands, feet
  const hat = a.skin.hat;
  for (const c of a.head.children) if (c !== hat) c.visible = false; // skull, face, hair
  const R = a.spec.headR;
  const lining = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 40), matte('#1b1820', 0.9));
  lining.rotation.x = Math.PI / 2; // (faces down: the inside of the cap, seen from below once the head is gone)
  lining.position.y = R * 0.34;
  hat.add(lining);
  a.skin.torso.scale.set(1.08, 1.02, 1.08);
  return a;
}

// ---- props ----
// The Gewehr with its bayonet fixed: along +y, the butt at y = 0, the barrel's side toward +z. About 1.42 m.
export function rifle({ bayonet = true, seed = 1 } = {}) {
  const g = new THREE.Group();
  const wood = paint(['#7a4a26', '#6e4222', '#84522c'][seed % 3], { roughness: 0.38 }), st = steel(0.25), dark = metal('#2a2a32', 0.35);
  g.add(inked(M(rbox(0.045, 0.3, 0.12, 0.015), wood, { at: [0, 0.15, -0.01] })));
  g.add(M(rbox(0.05, 0.02, 0.125, 0.006), st, { at: [0, 0.01, -0.01] })); // butt plate
  g.add(inked(M(rbox(0.035, 0.22, 0.055, 0.012), wood, { at: [0, 0.4, 0.0] })));
  g.add(inked(M(rbox(0.04, 0.52, 0.05, 0.012), wood, { at: [0, 0.76, 0.0] })));
  g.add(inked(M(cyl(0.011, 0.58, 10), dark, { at: [0, 0.98, 0.022] })));
  for (const y of [0.66, 0.92]) g.add(M(cyl(0.028, 0.025, 14), st, { at: [0, y, 0.006] }));
  g.add(M(new THREE.SphereGeometry(0.016, 10, 8), st, { at: [0.035, 0.53, 0.02] })); // bolt knob
  g.add(M(rbox(0.04, 0.012, 0.012, 0.004), st, { at: [0.018, 0.53, 0.02] }));
  const guard = M(new THREE.TorusGeometry(0.022, 0.004, 6, 14, Math.PI), st, { at: [0, 0.46, -0.03], rot: [0, Math.PI / 2, Math.PI] });
  g.add(guard);
  g.add(M(rbox(0.006, 0.56, 0.02, 0.003), matte('#4a2e1c', 0.7), { at: [0.0, 0.62, -0.042] })); // sling
  if (bayonet) {
    g.add(M(rbox(0.05, 0.012, 0.016, 0.004), st, { at: [0, 1.27, 0.022] })); // crossguard
    const blade = new THREE.CylinderGeometry(0.003, 0.016, 0.34, 4);
    blade.scale(1, 1, 0.35);
    g.add(inked(M(blade, metal('#e6ecef', 0.12), { at: [0, 1.45, 0.022] }), 0.006));
  }
  g.userData.floats = true; // (always in a hand, on a back or held across a door)
  return g;
}

// The captain's sabre in its scabbard, hanging from the hip: the hilt at the origin, the scabbard down along -y.
export function sabre() {
  const g = new THREE.Group(), br = metal('#f2c14a', 0.2);
  g.add(inked(M(cyl(0.02, 0.58, 10, 0.014), metal('#2a2a34', 0.3), { at: [0, -0.33, 0] }), 0.006));
  g.add(M(cyl(0.024, 0.05, 10), br, { at: [0, -0.06, 0] }));
  g.add(M(cyl(0.017, 0.04, 10), br, { at: [0, -0.6, 0] }));
  g.add(inked(M(cyl(0.016, 0.13, 8), matte('#2a1a14', 0.6), { at: [0, 0.07, 0] }), 0.005));
  g.add(inked(M(new THREE.TorusGeometry(0.05, 0.007, 6, 16, Math.PI * 1.2), br, { at: [0, 0.07, 0.035], rot: [0, Math.PI / 2, 0] }), 0.004));
  g.add(M(new THREE.SphereGeometry(0.02, 10, 8), br, { at: [0, 0.145, 0] }));
  g.userData.floats = true;
  return g;
}
// Dress a captain (a role in LOOK.voigt): the sabre at his left hip, and price tags if asked (where: 'sleeve', 'cap', 'sabre').
export function dressCaptain(cast, role, g, tags = []) {
  const sb = sabre();
  g.add(sb);
  cast.attach(sb, -100, role.actor.sockets.body, { pos: [0.21, 0.02, -0.02], rot: [0.62, 0, 0.12] });
  const out = { sabre: sb, tags: {} };
  for (const [where, lines] of tags) {
    const tg = priceTag(lines);
    g.add(tg);
    const R = role.actor.spec.headR;
    if (where === 'sleeve') cast.attach(tg, -100, role.actor.sockets.handR, { pos: [0.03, -0.16, 0], rot: [0, 0, 0] });
    if (where === 'cap') cast.attach(tg, -100, role.actor.sockets.head, { pos: [-R * 1.12, R * 0.95, R * 0.2], rot: [Math.PI, 0, 0.1] });
    if (where === 'sabre') { sb.add(tg); tg.position.set(0, -0.02, 0.03); tg.rotation.set(Math.PI, 0, 0); }
    out.tags[where] = tg;
  }
  return out;
}

// A paper price tag on a string (the joke prop for "second-hand"). The string's top is the origin; the tag hangs along +y.
export function priceTag(lines = ['USED', '3 M'], color = '#ffd23a') {
  const g = new THREE.Group();
  g.add(M(cyl(0.0025, 0.07, 5), matte('#d8cfb4'), { at: [0, 0.035, 0], cast: false }));
  const tag = inked(M(rbox(0.17, 0.11, 0.004, 0.002), paint(color, { roughness: 0.7, clearcoat: 0 }), { at: [0, 0.125, 0] }), 0.004);
  g.add(tag);
  const face = mapped(signTex(lines, { w: 256, h: 160, bg: color, fg: '#b5262c', border: null, pad: 0.1 }), 0.7);
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.16, 0.1), face, { at: [0, 0.125, s * 0.0025], rot: [0, s < 0 ? Math.PI : 0, Math.PI], cast: false }));
  g.userData.floats = true;
  return g;
}

// a round tin plate with a sausage and potatoes (lunch)
export function lunchPlate(seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(inked(M(cyl(0.13, 0.018, 24, 0.1), paint('#f2f0ea', { roughness: 0.2 }), { at: [0, 0.009, 0] }), 0.005));
  for (let i = 0; i < 2; i++) {
    const s = M(new THREE.CapsuleGeometry(0.022, 0.12, 6, 12), paint('#b5502a', { roughness: 0.3 }), { at: [-0.02 + i * 0.045, 0.04, 0], rot: [0, 0.3 + r() * 0.3, Math.PI / 2] });
    g.add(s);
  }
  for (let i = 0; i < 3; i++) g.add(M(new THREE.SphereGeometry(0.025, 10, 8), paint('#e8c060', { roughness: 0.5 }), { at: [0.06 - i * 0.02, 0.035, 0.06 - i * 0.03] }));
  g.add(M(new THREE.SphereGeometry(0.02, 8, 6), paint('#e6b52a', { roughness: 0.4 }), { at: [-0.07, 0.03, -0.05], scale: [1, 0.4, 1] })); // mustard
  return g;
}
// a one-mark coin: a silver disc with a raised rim, standing a little proud of the table
export function coin() {
  const g = new THREE.Group();
  g.add(M(cyl(0.024, 0.005, 24), metal('#e2e4e8', 0.18), { at: [0, 0.0025, 0] }));
  g.add(M(new THREE.TorusGeometry(0.022, 0.0016, 6, 24), metal('#f2f2f4', 0.15), { at: [0, 0.005, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---- textures ----
export function brickTex(base = '#b5452c', seed = 1, repeat = [4, 4], mortar = '#e6d3bc') {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) {
      const x = i * bw + (j % 2 ? bw / 2 : 0), col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
      c.fillStyle = 'rgba(255,230,210,0.14)'; c.fillRect(x + 3, j * bh + 3, bw - 6, 4);
    }
  }, { repeat });
}
export function cobbleTex(seed = 1, repeat = [12, 12], base = '#8a7c70') {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3e3630'; c.fillRect(0, 0, w, h);
    const n = 10, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n + 1; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0) - s / 2, y = j * s, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.06, (r() - 0.5) * 0.15, (r() - 0.5) * 0.16);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.ellipse(x + s / 2, y + s / 2, s * 0.44, s * 0.4, r() * 0.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,245,230,0.16)'; c.beginPath(); c.ellipse(x + s / 2 - 3, y + s / 2 - 5, s * 0.28, s * 0.2, 0, 0, Math.PI * 2); c.fill();
    }
  }, { repeat });
}
export function plasterTex(base = '#8fa0b4', seed = 1, repeat = [2, 2]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '20,20,40'},${r() * 0.05})`; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 40, 0, 6.3); c.fill(); }
  }, { repeat });
}
// a sign with dark lettering on a cream plate (facts on props)
export const plate = (lines, o = {}) => signTex(lines, { w: 512, h: 256, bg: '#f3ead2', fg: '#26202a', border: '#26202a', ...o });
export function signBoard(lines, w, h, o = {}) {
  const g = new THREE.Group();
  g.add(inked(M(rbox(w + 0.06, h + 0.06, 0.04, 0.01), paint(o.frame || '#3a2a22', { roughness: 0.4 }), { at: [0, 0, -0.02] }), 0.008));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(plate(lines, o), 0.6), { at: [0, 0, 0.002], cast: false }));
  return g;
}
export { G, M, rbox, cyl, rng, glow };
