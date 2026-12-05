// "Glossy toy" look, part 2: moods. A mood is the sun, the sky the metal reflects, the haze and the
// colour stick people take. Values for GOLDEN come from the measured frames (style-study.md, sections C and D).
import * as THREE from 'three';
import { MeshBasicNodeMaterial, PMREMGenerator } from 'three/webgpu';
import { uniform, mix, clamp, smoothstep, max, dot, positionLocal } from 'three/tsl';

export const dir = (azDeg, elDeg) => {
  const a = (azDeg * Math.PI) / 180, e = (elDeg * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
};

// az: compass angle of the sun seen from the set (0 = +z, toward the default camera side; 90 = +x). el: height above the horizon.
export const MOOD = {
  // Low warm sun, lilac-grey sky, violet-blue shadows at about 45% of the lit value.
  GOLDEN: {
    sunDir: dir(62, 21), sun: '#ffd49a', sunI: 3.3,
    top: '#8d90b6', hor: '#d8cdd0', gnd: '#5e5866', glow: 3.4, disc: 30, envI: 0.62,
    haze: '#a9a6b4', hazeD: 0.0105, charTint: '#fff8e4', charShadow: [0.6, 0.6, 0.76],
    bloom: 0.55, exposure: 1.0, sat: 1.06,
  },
  // Bright noon: blue sky, neutral shadows.
  DAY: {
    sunDir: dir(40, 52), sun: '#fff1d8', sunI: 2.1,
    top: '#5d9ad6', hor: '#cfe3f2', gnd: '#6f6a5c', glow: 1.2, disc: 20, envI: 1.0,
    haze: '#c5d9e8', hazeD: 0.005, charTint: '#fffdf2', charShadow: [0.6, 0.62, 0.7],
    bloom: 0.4, exposure: 1.0, sat: 1.08,
  },
  // Grey overcast: soft, flat, cool.
  OVERCAST: {
    sunDir: dir(30, 60), sun: '#e6e8f0', sunI: 0.9,
    top: '#8c8e98', hor: '#b4b5bd', gnd: '#55565e', glow: 0.4, disc: 0, envI: 1.25,
    haze: '#9a9ca6', hazeD: 0.011, charTint: '#eef0f4', charShadow: [0.72, 0.73, 0.8],
    bloom: 0.45, exposure: 1.0, sat: 1.0,
  },
  // Dusk: orange key, deep violet fill.
  DUSK: {
    sunDir: dir(75, 9), sun: '#ff9c58', sunI: 1.8,
    top: '#4a4470', hor: '#e9a37a', gnd: '#3a3040', glow: 3.2, disc: 40, envI: 0.8,
    haze: '#a2788a', hazeD: 0.008, charTint: '#fecfa0', charShadow: [0.55, 0.52, 0.72],
    bloom: 0.65, exposure: 1.0, sat: 1.05,
  },
  // Night: moonlight key, lamps do the rest.
  NIGHT: {
    sunDir: dir(-40, 48), sun: '#8fa6dc', sunI: 0.75,
    top: '#0b1430', hor: '#22335c', gnd: '#0d1020', glow: 0.3, disc: 6, envI: 0.55,
    haze: '#14203c', hazeD: 0.01, charTint: '#a6b4dc', charShadow: [0.5, 0.52, 0.7],
    bloom: 0.9, exposure: 1.0, sat: 1.0,
  },
  // ---- The Ricks Clips render (2026-12-05, research/RicksClips3000/top5.md section 2): saturated colour worlds,
  // strong bloom, a vignette, and the world's ink line (`outline`, 0..1). Pick one per place; tune per shot with
  // `sat`, `bloom`, `vig`, `outline` on the shot. ----
  // Saturated day: deep blue sky, a warm hard sun, crisp shadows.
  R_DAY: {
    sunDir: dir(50, 38), sun: '#fff0d2', sunI: 2.7,
    top: '#2e6ce0', hor: '#9fcbf6', gnd: '#4f6a3c', glow: 1.4, disc: 22, envI: 0.95,
    haze: '#d2e2f2', hazeD: 0.0016, charTint: '#fffaf0', charShadow: [0.58, 0.6, 0.78],
    bloom: 0.85, exposure: 1.04, sat: 1.32, vig: 0.12, outline: 0.8, gloss: 1,
  },
  // Violet night: a moon key, deep blue-violet sky; practical lamps make the pools of light.
  R_NIGHT: {
    sunDir: dir(-40, 45), sun: '#8494e6', sunI: 0.65,
    top: '#0c1450', hor: '#3b2b7c', gnd: '#120c24', glow: 0.5, disc: 8, envI: 0.6,
    haze: '#251a52', hazeD: 0.011, charTint: '#b4bcf2', charShadow: [0.45, 0.45, 0.76],
    bloom: 1.1, exposure: 1.05, sat: 1.3, vig: 0.26, outline: 0.6, gloss: 1,
  },
  // Warm amber interior (an office, a galley, a cafe) under lamps.
  R_ROOM: {
    sunDir: dir(35, 50), sun: '#ffc98c', sunI: 1.9,
    top: '#7a4a2c', hor: '#f0b87a', gnd: '#3d2618', glow: 0.8, disc: 0, envI: 0.95,
    haze: '#c28c5a', hazeD: 0.005, charTint: '#fff0d2', charShadow: [0.62, 0.52, 0.56],
    bloom: 0.95, exposure: 1.02, sat: 1.28, vig: 0.18, outline: 0.7, gloss: 1,
  },
  // Cold frost: pale ice-blue light, for freezing, winter, a lab.
  R_COLD: {
    sunDir: dir(30, 35), sun: '#e2f2ff', sunI: 1.7,
    top: '#3a6cba', hor: '#c2e4f6', gnd: '#5a7090', glow: 1.0, disc: 10, envI: 1.0,
    haze: '#b9d9f1', hazeD: 0.009, charTint: '#eef6ff', charShadow: [0.55, 0.62, 0.88],
    bloom: 0.9, exposure: 1.02, sat: 1.25, vig: 0.15, outline: 0.7, gloss: 1,
  },
  // Warm lamp-lit room.
  ROOM: {
    sunDir: dir(35, 50), sun: '#ffd9a6', sunI: 1.7,
    top: '#8a6a50', hor: '#e2c49a', gnd: '#4d3a2e', glow: 0.8, disc: 0, envI: 0.95,
    haze: '#c9a57c', hazeD: 0.004, charTint: '#fff0d4', charShadow: [0.62, 0.58, 0.62],
    bloom: 0.6, exposure: 1.0, sat: 1.05,
  },
};

// The sky: a gradient from the horizon up, the ground colour below it, and a glow and disc round the sun.
function skyMat(m, forEnv) {
  const u = {
    uTop: uniform(new THREE.Color(m.top)), uHor: uniform(new THREE.Color(m.hor)), uGnd: uniform(new THREE.Color(m.gnd)),
    uSun: uniform(new THREE.Color(m.sun)), uSunDir: uniform(m.sunDir.clone()),
    uGlow: uniform(forEnv ? m.glow : m.glow * 0.3), uDisc: uniform(forEnv ? m.disc : m.disc * 0.2), uGain: uniform(forEnv ? 1 : 0.72), // the dome you see is a little darker than what the metal reflects
  };
  const mat = new MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
  mat.uniforms = u;
  const d = positionLocal.normalize(), h = d.y;
  let c = mix(u.uHor, u.uTop, clamp(h, 0, 1).pow(0.5));
  c = mix(c, u.uGnd, smoothstep(0.03, -0.14, h));
  const s = max(dot(d, u.uSunDir.normalize()), 0);
  c = c.add(u.uSun.mul(u.uGlow.mul(s.pow(9)).mul(0.35).add(u.uGlow.mul(s.pow(60))).add(u.uDisc.mul(s.pow(900)))));
  mat.colorNode = c.mul(u.uGain);
  return mat;
}

// The same mood with the sun somewhere else (each shot can turn the sun to suit its camera). The same mood and angles
// always give the same object, so the stage bakes its reflection map once. Works for a video's own moods too.
const turned = new WeakMap();
export function sunAt(m, az, el) {
  let per = turned.get(m);
  if (!per) turned.set(m, (per = new Map()));
  const k = az + '|' + el;
  if (!per.has(k)) per.set(k, { ...m, sunDir: dir(az, el) });
  return per.get(k);
}

// The dome the camera sees. It follows the camera.
export function makeSky() {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), skyMat(MOOD.GOLDEN, false));
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  let cur = null;
  return {
    mesh,
    set(m) {
      if (cur === m) return;
      cur = m;
      const u = mesh.material.uniforms;
      u.uTop.value.set(m.top); u.uHor.value.set(m.hor); u.uGnd.value.set(m.gnd); u.uSun.value.set(m.sun);
      u.uSunDir.value.copy(m.sunDir); u.uGlow.value = m.glow * 0.3; u.uDisc.value = m.disc * 0.2;
    },
  };
}

// What polished paint and brass reflect: the same sky, brighter round the sun, baked to a reflection map once per mood.
const envCache = new WeakMap();
export function envFor(gl, m) {
  let per = envCache.get(gl);
  if (!per) envCache.set(gl, (per = new Map()));
  if (!per.has(m)) {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), skyMat(m, true)));
    // a broad soft "softbox" opposite the sun so the shaded side of a boiler still shows a highlight
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(m.hor).multiplyScalar(1.6), side: THREE.DoubleSide }));
    fill.position.copy(m.sunDir).multiplyScalar(-40).setY(16);
    fill.lookAt(0, 0, 0);
    s.add(fill);
    const pm = new PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.015);
    pm.dispose();
    per.set(m, rt.texture);
  }
  return per.get(m);
}
