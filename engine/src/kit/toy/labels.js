// "Glossy toy" look, part 7: overlays that live in the picture. Navy pill labels that pop up beside things, and the
// cyan x-ray version of a prop for the mechanism reveal. Both are pure functions of time.
import * as THREE from 'three';
import { canvasTex } from './mat.js';

export const PILL_FONT = '800 {s}px Poppins, "Arial Black", sans-serif';
const back = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.7, y = x - 1;
  return 1 + (c + 1) * y * y * y + c * y * y;
};

// icon: 'x' (red cross), 'tick' (green tick), 'dot' (red dot), 'tri' (gold heap), or none
function pillTex(text, { rim, bg, fg, icon }) {
  const H = 160, pad = 46, fs = 92;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = PILL_FONT.replace('{s}', fs);
  const tw = probe.measureText(text).width, iw = icon ? 104 : 0, W = Math.ceil(tw + pad * 2 + iw + 16);
  const t = canvasTex(W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(8,10,22,0.35)';
    c.beginPath(); c.roundRect(10, 16, W - 16, H - 20, (H - 20) / 2); c.fill();
    c.fillStyle = bg;
    c.beginPath(); c.roundRect(8, 8, W - 16, H - 20, (H - 20) / 2); c.fill();
    c.lineWidth = 9; c.strokeStyle = rim; c.stroke();
    let x = pad + 8;
    const cy = 8 + (H - 20) / 2;
    if (icon) {
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 17;
      if (icon === 'x') { c.strokeStyle = '#ff5a4a'; c.beginPath(); c.moveTo(x + 14, cy - 30); c.lineTo(x + 70, cy + 30); c.moveTo(x + 70, cy - 30); c.lineTo(x + 14, cy + 30); c.stroke(); }
      if (icon === 'tick') { c.strokeStyle = '#49d67c'; c.beginPath(); c.moveTo(x + 10, cy + 2); c.lineTo(x + 34, cy + 28); c.lineTo(x + 76, cy - 30); c.stroke(); }
      if (icon === 'dot') { c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(x + 42, cy, 30, 0, 6.283); c.fill(); }
      if (icon === 'tri') { c.fillStyle = '#f6c35a'; c.beginPath(); c.moveTo(x + 4, cy + 30); c.quadraticCurveTo(x + 42, cy - 62, x + 80, cy + 30); c.closePath(); c.fill(); }
      x += iw;
    }
    c.font = PILL_FONT.replace('{s}', fs);
    c.textBaseline = 'middle';
    c.fillStyle = fg;
    c.fillText(text, x, cy + 6);
  }, { aniso: 4 });
  t.userData = { aspect: W / H };
  return t;
}

// Pill labels. They are anchored to a point in the world but drawn at a fixed size on screen, facing the camera,
// placed at the focus distance so they are always sharp.
//   const labels = makeLabels();  scene.add(labels.g)
//   labels.add('TOO HEAVY', { at: [x, y, z] | Object3D | (t) => [x,y,z], from: 10.48, to: 11.9, size: 0.05, rim: '#ff6b5a', icon: 'x', lean: -0.05 })
//   labels.update(t, camera, focus)
export function makeLabels() {
  const g = new THREE.Group(), items = [];
  const v = new THREE.Vector3(), d = new THREE.Vector3(), p = new THREE.Vector3();
  return {
    g,
    add(text, o = {}) {
      const tex = pillTex(text, { rim: o.rim || '#7fc4f0', bg: o.bg || '#141a33', fg: o.fg || '#ffffff', icon: o.icon });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(tex.userData.aspect, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, depthFunc: THREE.AlwaysDepth, depthWrite: true, fog: false })); // it writes its depth, so the depth-of-field pass keeps it sharp
      m.renderOrder = 50;
      m.visible = false;
      m.frustumCulled = false;
      g.add(m);
      const it = { m, o, from: o.from ?? 0, to: o.to ?? Infinity, size: o.size ?? 0.05 };
      items.push(it);
      return it;
    },
    // ref: { t, camera } of the frame itself. Under motion blur the scene is drawn at several moments in a frame; each pill
    // is put at the screen place it has at the frame's own time in every one of them, so labels stay sharp (stage.jsx).
    update(t1, camera, focus = 8, ref = null) {
      const t = ref?.t ?? t1, cam0 = ref?.camera ?? camera;
      const k = 2 * Math.tan((camera.fov * Math.PI) / 360);
      for (const it of items) {
        const lt = t - it.from, on = lt >= 0 && t < it.to;
        it.m.visible = on;
        if (!on) continue;
        let a = it.o.at || [0, 0, 0];
        if (typeof a === 'function') a = a(t);
        if (a.isObject3D) { a.updateWorldMatrix(true, false); a.getWorldPosition(v); } else v.set(a[0], a[1], a[2]);
        d.subVectors(v, camera.position);
        // always at the focus distance (drawn on top, at a fixed size on screen): an anchor nearer than the focus put the
        // pill in front of the sharp band, and depth of field blurred it (027 QA, 2026-11-27)
        const dist = Math.max(0.5, focus);
        // keep the whole pill on screen (a 4% margin) and off the caption band (69% down): slide it, never cut it
        // (labels half outside the frame in the 027 QA, 2026-11-27)
        p.copy(v).project(cam0);
        if (p.z > 1) p.set(-p.x, -p.y, 0.5); // behind the camera: mirror it in front, then clamp to the nearer edge
        const hy = it.size, hx = (it.size * it.m.geometry.parameters.width) / camera.aspect, mx = 0.08, my = 0.08 * camera.aspect;
        p.x = Math.max(-1 + mx + hx, Math.min(1 - mx - hx, p.x));
        p.y = Math.max(-1 + my + hy, Math.min(1 - my - hy, p.y));
        const capY = 1 - 2 * 0.69, capH = 0.07;
        if (Math.abs(p.y - capY) < capH + hy) p.y = p.y > capY ? capY + capH + hy : capY - capH - hy;
        p.z = 0.5;
        p.unproject(camera);
        d.subVectors(p, camera.position).normalize();
        it.m.position.copy(camera.position).addScaledVector(d, dist);
        it.m.quaternion.copy(camera.quaternion);
        it.m.rotateZ(it.o.lean ?? -0.04);
        const out = it.to - t < 0.1 ? Math.max(0, (it.to - t) / 0.1) : 1;
        it.m.scale.setScalar(dist * k * it.size * back(lt / 0.16) * out);
      }
    },
  };
}

// X-ray: a see-through glowing copy of a prop (rim light on every surface, bright enough for the bloom).
const xrayVert = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const xrayFrag = /* glsl */ `
uniform vec3 uColor; uniform float uGain, uFill, uOpacity;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float a = (uFill + pow(f, 3.0) * 1.5) * uOpacity;
  gl_FragColor = vec4(uColor * uGain * a, a);
}`;
export function xrayMat(color = '#59d8ff', { gain = 1.5, fill = 0.07 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uGain: { value: gain }, uFill: { value: fill }, uOpacity: { value: 1 } },
    vertexShader: xrayVert, fragmentShader: xrayFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}
// Turn every mesh under `root` into its x-ray. Returns the material, so its uOpacity or uColor can be driven by time.
export function xray(root, color, opt) {
  const mat = xrayMat(color, opt);
  root.traverse((o) => {
    if (!o.isMesh && !o.isInstancedMesh) return;
    if (o.isInstancedMesh) { o.visible = false; return; } // rivets would only add noise
    o.material = mat;
    o.castShadow = false;
    o.receiveShadow = false;
  });
  return mat;
}
